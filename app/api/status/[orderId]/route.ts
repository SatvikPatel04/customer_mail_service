import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { sendServiceCompletedEmail } from '@/lib/email';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;

    if (!ObjectId.isValid(orderId)) {
      return NextResponse.json(
        { error: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const db = await getDb();

    const order = await db.collection('orders').findOne({
      _id: new ObjectId(orderId),
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Get all status updates sorted by timestamp
    const statusUpdates = await db.collection('status_updates')
      .find({ orderId: new ObjectId(orderId) })
      .sort({ timestamp: 1 })
      .toArray();

    // Get technician info if assigned
    let technician = null;
    if (order.technicianId) {
      technician = await db.collection('technicians').findOne({
        _id: order.technicianId,
      });
    }

    return NextResponse.json({
      order: {
        ...order,
        _id: order._id.toString(),
        userId: order.userId.toString(),
      },
      statusUpdates: statusUpdates.map((update) => ({
        ...update,
        _id: update._id.toString(),
        orderId: update.orderId.toString(),
      })),
      technician: technician
        ? {
            ...technician,
            _id: technician._id.toString(),
          }
        : null,
    });
  } catch (error) {
    console.error('Get status error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch status' },
      { status: 500 }
    );
  }
}

// Auto-progression endpoint - updates status every 10 seconds
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;

    if (!ObjectId.isValid(orderId)) {
      return NextResponse.json(
        { error: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const db = await getDb();

    const order = await db.collection('orders').findOne({
      _id: new ObjectId(orderId),
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Get services from order
    const services = order.services || [];
    const totalServices = services.length;

    if (totalServices === 0) {
      return NextResponse.json({
        success: false,
        error: 'No services found in order',
      }, { status: 400 });
    }

    // Find the first service that's not completed
    let currentServiceIndex = services.findIndex((s: any) => s.status !== 'completed');
    
    // If all services are completed, mark order as completed
    if (currentServiceIndex === -1) {
      // All services done, mark order as completed
      await db.collection('orders').updateOne(
        { _id: new ObjectId(orderId) },
        {
          $set: {
            status: 'service_completed',
            progress: 100,
            completedAt: new Date(),
            updatedAt: new Date(),
          },
        }
      );

      // Create final status update
      await db.collection('status_updates').insertOne({
        orderId: new ObjectId(orderId),
        step: 'service_completed',
        stepLabel: 'Car Service Completed',
        status: 'completed',
        description: 'All services have been completed',
        updatedBy: 'system',
        technicianId: order.technicianId || null,
        timestamp: new Date(),
        metadata: {},
      });

      // Update technician workload if assigned
      if (order.technicianId) {
        await db.collection('technicians').updateOne(
          { _id: order.technicianId },
          {
            $inc: {
              currentWorkload: -1,
              totalOrdersCompleted: 1,
            },
          }
        );
      }

      // Get customer information for email
      const customer = await db.collection('users').findOne({
        _id: order.userId,
      });

      // Get service names
      const serviceNames = order.services.map((s: any) => s.serviceName);

      // Send completion email notification
      if (customer?.email) {
        try {
          await sendServiceCompletedEmail(
            customer.email,
            customer.name || 'Valued Customer',
            order.orderNumber,
            serviceNames,
            order.totalCost
          );
        } catch (emailError) {
          console.error('Failed to send completion email:', emailError);
          // Don't fail the request if email fails
        }
      }

      return NextResponse.json({
        success: true,
        message: 'All services completed',
        status: 'service_completed',
        progress: 100,
      });
    }

    // Get current service
    const currentService = services[currentServiceIndex];
    
    // Assign technician if not assigned and this is the first service starting
    let technicianId = order.technicianId;
    if (!technicianId && currentServiceIndex === 0 && currentService.status === 'pending') {
      // Find available technician
      const technician = await db.collection('technicians').findOne({
        isActive: true,
        specialties: { $in: ['Maintenance', 'Repair', 'Diagnostics', 'Climate', 'Electrical'] },
        $expr: { $lt: ['$currentWorkload', '$maxWorkload'] },
      }, {
        sort: { currentWorkload: 1 },
      });

      if (technician) {
        technicianId = technician._id;
        // Update technician workload
        await db.collection('technicians').updateOne(
          { _id: technician._id },
          { $inc: { currentWorkload: 1 } }
        );
      }
    }

    // Calculate progress: (completed services / total services) * 100
    const completedCount = services.filter((s: any) => s.status === 'completed').length;
    const progress = Math.round(((completedCount + 1) / totalServices) * 100);

    // Mark current service as completed
    const updatedServices = [...services];
    updatedServices[currentServiceIndex] = {
      ...currentService,
      status: 'completed',
      progress: 100,
      completedAt: new Date(),
    };

    // Update order with completed service
    await db.collection('orders').updateOne(
      { _id: new ObjectId(orderId) },
      {
        $set: {
          services: updatedServices,
          progress: progress,
          status: progress === 100 ? 'service_completed' : 'in-progress',
          technicianId: technicianId || order.technicianId,
          technicianName: technicianId
            ? (await db.collection('technicians').findOne({ _id: technicianId }))?.name || order.technicianName
            : order.technicianName,
          updatedAt: new Date(),
          ...(progress === 100 && {
            completedAt: new Date(),
          }),
        },
      }
    );

    // If all services completed, send email notification
    if (progress === 100) {
      // Get customer information for email
      const customer = await db.collection('users').findOne({
        _id: order.userId,
      });

      // Get service names
      const serviceNames = order.services.map((s: any) => s.serviceName);

      // Send completion email notification
      if (customer?.email) {
        try {
          await sendServiceCompletedEmail(
            customer.email,
            customer.name || 'Valued Customer',
            order.orderNumber,
            serviceNames,
            order.totalCost
          );
        } catch (emailError) {
          console.error('Failed to send completion email:', emailError);
          // Don't fail the request if email fails
        }
      }
    }

    // Create status update for this service
    await db.collection('status_updates').insertOne({
      orderId: new ObjectId(orderId),
      step: `service_${currentServiceIndex}_completed`,
      stepLabel: currentService.serviceName,
      status: 'completed',
      description: `${currentService.serviceName} has been completed`,
      updatedBy: 'system',
      technicianId: technicianId || order.technicianId || null,
      timestamp: new Date(),
      metadata: {
        serviceIndex: currentServiceIndex,
        serviceName: currentService.serviceName,
        progress: progress,
      },
    });

    return NextResponse.json({
      success: true,
      status: progress === 100 ? 'service_completed' : 'in-progress',
      label: currentService.serviceName,
      progress: progress,
      completedService: currentService.serviceName,
      completedCount: completedCount + 1,
      totalServices: totalServices,
    });
  } catch (error) {
    console.error('Status progression error:', error);
    return NextResponse.json(
      { error: 'Failed to update status' },
      { status: 500 }
    );
  }
}

