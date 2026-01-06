import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serviceIds } = body;

    // Validate service IDs
    if (!serviceIds || !Array.isArray(serviceIds) || serviceIds.length === 0) {
      return NextResponse.json(
        { error: 'Service IDs are required' },
        { status: 400 }
      );
    }

    const db = await getDb();

    // 🔹 Fetch the ONLY user from DB
    const user = await db.collection('users').findOne({});

    if (!user) {
      return NextResponse.json(
        { error: 'No user found in database' },
        { status: 404 }
      );
    }

    const finalUserId = user._id;

    // 🔹 Get service details
    const services = await db
      .collection('services')
      .find({ serviceId: { $in: serviceIds.map((id: number) => Number(id)) } })
      .toArray();

    if (services.length !== serviceIds.length) {
      return NextResponse.json(
        { error: 'One or more services not found' },
        { status: 404 }
      );
    }

    // 🔹 Calculate total cost
    const calculatedTotal = services.reduce(
      (sum, service) => sum + service.cost,
      0
    );

    // 🔹 Generate order number
    const orderCount = await db.collection('orders').countDocuments();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(3, '0')}`;

    // 🔹 Embed services in order
    const orderServices = services.map((service) => ({
      serviceId: new ObjectId(service._id),
      serviceName: service.title,
      cost: service.cost,
      status: 'pending',
      progress: 0,
      estimatedDuration: service.estimatedDuration,
      startedAt: null,
      completedAt: null,
    }));

    // 🔹 Create order
    const order = {
      orderNumber,
      userId: finalUserId,
      services: orderServices,
      totalCost: calculatedTotal,
      status: 'pending',
      technicianId: null,
      technicianName: null,
      orderDate: new Date(),
      scheduledDate: new Date(Date.now() + 60000),
      estimatedCompletion: null,
      completedAt: null,
      paymentId: null,
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('orders').insertOne(order);

    // 🔹 Create initial status update
    await db.collection('status_updates').insertOne({
      orderId: result.insertedId,
      step: 'order_created',
      stepLabel: 'Order Created',
      status: 'completed',
      description: `Order ${orderNumber} has been created`,
      updatedBy: 'system',
      technicianId: null,
      timestamp: new Date(),
      metadata: {},
    });

    return NextResponse.json({
      success: true,
      orderId: result.insertedId.toString(),
      orderNumber,
      totalCost: calculatedTotal,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
