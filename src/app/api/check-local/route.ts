import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const localUri = (process.env.MONGO_COMPASS_URI || '').trim();

  if (!localUri) {
    return NextResponse.json(
      {
        connected: false,
        error: 'MONGO_COMPASS_URI is not set in .env',
      },
      { status: 400 }
    );
  }

  let client: MongoClient | null = null;
  const startTime = Date.now();

  try {
    client = new MongoClient(localUri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();

    const db = client.db();
    const collections = await db.listCollections({ type: 'collection' }).toArray();
    const collectionNames = collections
      .map((c) => c.name)
      .filter((name) => !name.startsWith('system.'));

    const counts: Record<string, number> = {};
    for (const col of collectionNames) {
      counts[col] = await db.collection(col).countDocuments();
    }

    const latencyMs = Date.now() - startTime;

    return NextResponse.json({
      connected: true,
      databaseType: 'Local MongoDB Compass',
      database: db.databaseName,
      collections: collectionNames,
      counts,
      latencyMs,
      checkedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        connected: false,
        databaseType: 'Local MongoDB Compass',
        error: error.message || 'Failed to connect to Local MongoDB Compass.',
        checkedAt: new Date().toISOString(),
      },
      { status: 500 }
    );
  } finally {
    await client?.close();
  }
}
