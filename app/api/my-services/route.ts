import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    const db = await getDb();

    // For demo purposes, get all orders if no userId provided
    const query = userId && ObjectId.isValid(userId)
      ? { userId: new ObjectId(userId) }
      : {};

    const orders = await db.collection('orders')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    // Transform orders to match frontend format
    const transformedOrders = orders.map((order) => {
      // Get the first service name for display
      const serviceName = order.services && order.services.length > 0
        ? order.services[0].serviceName
        : 'Unknown Service';

      // Calculate overall progress
      const progress = order.services && order.services.length > 0
        ? Math.round(
            order.services.reduce((sum: number, s: any) => sum + (s.progress || 0), 0) /
            order.services.length
          )
        : order.progress || 0;

      return {
        id: order.orderNumber,
        serviceName,
        status: order.status === 'car_collected' ? 'pending' : 
                order.status === 'service_completed' ? 'completed' :
                order.status.includes('completed') ? 'completed' :
                order.status.includes('progress') || order.status === 'in-progress' ? 'in-progress' :
                'pending',
        orderDate: order.orderDate.toISOString().split('T')[0],
        completionDate: order.completedAt
          ? order.completedAt.toISOString().split('T')[0]
          : undefined,
        estimatedCompletion: order.completedAt
          ? 'Completed'
          : order.status === 'service_completed'
          ? 'Completed'
          : order.status === 'service_near_completion'
          ? 'Almost done'
          : order.status === 'service_in_progress'
          ? 'In progress'
          : order.status === 'service_started'
          ? 'Started'
          : 'Scheduled',
        cost: order.totalCost,
        technician: order.technicianName || 'Not assigned',
        progress,
      };
    });

    return NextResponse.json(transformedOrders);
  } catch (error) {
    console.error('Get my services error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

