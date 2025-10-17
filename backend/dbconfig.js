// dbconfig.js
import { MongoClient } from "mongodb";
import dotenv from "dotenv"; // Import dotenv

dotenv.config(); // Load environment variables from .env

// Use environment variables instead of hardcoded values
const url = process.env.MONGO_URI;
const dbName = process.env.DB_NAME;
export const collectionName = process.env.COLLECTION_NAME;

// Check if URL is loaded (good for debugging)
if (!url) {
  throw new Error("MONGO_URI is not defined in environment variables.");
}

const client = new MongoClient(url);
let dbConnection; // Store the connection promise

export const connection = async () => {
  try {
    if (!dbConnection) {
      // Cache the connection to avoid unnecessary reconnections
      dbConnection = client.connect().then(() => {
        console.log("Successfully connected to MongoDB.");
        return client.db(dbName);
      });
    }

    return await dbConnection;
  } catch (error) {
    console.error("Database connection failed:", error);
    // Exit process if connection fails to prevent app from running without a DB
    process.exit(1);
    throw error;
  }
};
