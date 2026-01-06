import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { sendCarPickedUpEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    const db = await getDb();

    // Get order
    const order = await db.collection('orders').findOne({
      _id: new ObjectId(orderId),
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Create payment record
    const payment = {
      orderId: new ObjectId(orderId),
      userId: order.userId,
      amount: order.totalCost,
      currency: 'USD',
      paymentMethod: 'credit_card',
      paymentStatus: 'completed',
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      paymentDate: new Date(),
      refundedAt: null,
      refundAmount: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const paymentResult = await db.collection('payments').insertOne(payment);

    // Update order with payment ID
    await db.collection('orders').updateOne(
      { _id: new ObjectId(orderId) },
      {
        $set: {
          paymentId: paymentResult.insertedId,
          status: 'pending', // Will be updated to in-progress when service starts
          updatedAt: new Date(),
        },
      }
    );

    // Create status update for payment
    await db.collection('status_updates').insertOne({
      orderId: new ObjectId(orderId),
      step: 'payment_confirmed',
      stepLabel: 'Payment Confirmed',
      status: 'completed',
      description: `Payment of $${order.totalCost.toFixed(2)} has been confirmed`,
      updatedBy: 'system',
      technicianId: null,
      timestamp: new Date(),
      metadata: {
        paymentId: paymentResult.insertedId.toString(),
        amount: order.totalCost,
      },
    });

    // Create status update for car collection
    await db.collection('status_updates').insertOne({
      orderId: new ObjectId(orderId),
      step: 'car_collected',
      stepLabel: 'Car Has Been Collected for Service',
      status: 'completed',
      description: 'Your vehicle has been collected and is ready for service',
      updatedBy: 'system',
      technicianId: null,
      timestamp: new Date(),
      metadata: {},
    });

    // Update order status to indicate car is collected
    await db.collection('orders').updateOne(
      { _id: new ObjectId(orderId) },
      {
        $set: {
          status: 'car_collected',
          updatedAt: new Date(),
        },
      }
    );

    // Get customer information for email
    const customer = await db.collection('users').findOne({
      _id: order.userId,
    });

    // Get service names
    const serviceNames = order.services.map((s: any) => s.serviceName);

    // Send email notification
    if (customer?.email) {
      try {
        await sendCarPickedUpEmail(
          customer.email,
          customer.name || 'Valued Customer',
          order.orderNumber,
          serviceNames
        );
      } catch (emailError) {
        console.error('Failed to send pickup email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      success: true,
      paymentId: paymentResult.insertedId.toString(),
      transactionId: payment.transactionId,
    });
  } catch (error) {
    console.error('Payment error:', error);
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    );
  }
}

