import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';

export async function GET() {
  try {
    const db = await getDb();
    
    // Test connection by counting collections
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    // Count documents in each collection
    const counts: Record<string, number> = {};
    for (const name of collectionNames) {
      counts[name] = await db.collection(name).countDocuments();
    }
    
    return NextResponse.json({
      connected: true,
      database: 'car_service_reminder',
      collections: collectionNames,
      documentCounts: counts,
      message: 'Successfully connected to MongoDB!',
    });
  } catch (error) {
    console.error('Connection test error:', error);
    return NextResponse.json(
      {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to connect to MongoDB',
      },
      { status: 500 }
    );
  }
}

