const dns = require("dns");
const { MongoClient } = require("mongodb");
require("dotenv").config();

// On some Windows networks/hotspots, Node.js defaults DNS to 127.0.0.1,
// which causes mongodb+srv:// lookups to fail with querySrv ECONNREFUSED.
const currentDnsServers = dns.getServers();
if (
  currentDnsServers.length === 0 ||
  currentDnsServers.every((ip) => ip === "127.0.0.1" || ip === "::1")
) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

// Single shared MongoDB client and database reference for the entire application.
// Both Vulnerable and Hardened modes use this same database connection.
let client = null;
let database = null;

async function connectToDatabase() {
  if (database) {
    return database;
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || "secure_library_demo";

  if (!uri) {
    throw new Error("MONGODB_URI is missing in your .env file.");
  }

  client = new MongoClient(uri);
  await client.connect();

  database = client.db(dbName);
  console.log(`Connected to MongoDB database: ${dbName}`);
  return database;
}

function getDb() {
  if (!database) {
    throw new Error("Database not connected yet. Call connectToDatabase() first.");
  }
  return database;
}

async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}

module.exports = {
  connectToDatabase,
  getDb,
  closeDatabase,
};
