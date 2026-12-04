import { MongoClient } from 'mongodb'

const dbClient: MongoClient = await MongoClient.connect(process.env.DB_URI);
const signup_collection = dbClient.db(process.env.DB_NAME).collection('signups');
await signup_collection.deleteMany({});

console.log("Database reset");

process.exit(1);