import { MongoClient, Db } from 'mongodb';

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;

export async function connectMongoDB(): Promise<Db> {
  if (mongoDb) {
    return mongoDb;
  }

  const rawMongoUrl = process.env.MONGO_URI || process.env.MONGO_URL || process.env.MONGODB_URI;
  const mongoUrl = rawMongoUrl ? rawMongoUrl.trim() : null;

  if (!mongoUrl) {
    throw new Error('MONGO_URI, MONGO_URL, or MONGODB_URI environment variable is required.');
  }

  console.log('Connecting to MongoDB...');
  mongoClient = new MongoClient(mongoUrl);
  await mongoClient.connect();
  // Extract the database name from the URL path (e.g. mongodb://localhost:27017/TuitionTracks → 'TuitionTracks')
  const dbName = new URL(mongoUrl).pathname.replace(/^\//, '') || undefined;
  mongoDb = mongoClient.db(dbName);
  console.log(`✅ MongoDB connection established successfully. Database: "${mongoDb.databaseName}"`);
  return mongoDb;
}

export async function getMongoDb(): Promise<Db> {
  return connectMongoDB();
}
