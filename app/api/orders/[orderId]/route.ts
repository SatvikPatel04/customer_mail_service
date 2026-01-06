import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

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

    // Get status updates
    const statusUpdates = await db.collection('status_updates')
      .find({ orderId: new ObjectId(orderId) })
      .sort({ timestamp: 1 })
      .toArray();

    // Get payment if exists
    let payment = null;
    if (order.paymentId) {
      payment = await db.collection('payments').findOne({
        _id: order.paymentId,
      });
    }

    return NextResponse.json({
      ...order,
      _id: order._id.toString(),
      userId: order.userId.toString(),
      statusUpdates,
      payment,
    });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const body = await request.json();

    if (!ObjectId.isValid(orderId)) {
      return NextResponse.json(
        { error: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const db = await getDb();

    const updateData: any = {
      ...body,
      updatedAt: new Date(),
    };

    const result = await db.collection('orders').updateOne(
      { _id: new ObjectId(orderId) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // If status is being updated, create a status update record
    if (body.status) {
      const order = await db.collection('orders').findOne({
        _id: new ObjectId(orderId),
      });

      const stepMap: Record<string, { step: string; label: string }> = {
        'pending': { step: 'order_created', label: 'Order Created' },
        'in-progress': { step: 'work_in_progress', label: 'Work In Progress' },
        'completed': { step: 'service_completed', label: 'Service Completed' },
      };

      const stepInfo = stepMap[body.status] || { step: body.status, label: body.status };

      await db.collection('status_updates').insertOne({
        orderId: new ObjectId(orderId),
        step: stepInfo.step,
        stepLabel: stepInfo.label,
        status: body.status,
        description: `Order status updated to ${stepInfo.label}`,
        updatedBy: 'system',
        technicianId: order?.technicianId || null,
        timestamp: new Date(),
        metadata: {},
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}

