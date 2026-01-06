import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export async function GET() {
  try {
    const db = await getDb();

    const services = await db.collection('services')
      .find({ isActive: true })
      .sort({ serviceId: 1 })
      .toArray();

    // Transform to match frontend format
    const transformedServices = services.map((service) => ({
      id: service.serviceId,
      title: service.title,
      description: service.description,
      cost: service.cost.toString(),
      category: service.category,
    }));

    return NextResponse.json(transformedServices);
  } catch (error) {
    console.error('Get services error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    );
  }
}

