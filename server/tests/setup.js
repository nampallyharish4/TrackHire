// Test setup: MongoDB connection management
// Uses environment variable MONGO_URI_TEST for dedicated test database

require('dotenv').config();

const { MongoMemoryServer } = require('mongodb-memory-server');
let mongoServer;

module.exports = async () => {
  // If MONGO_URI_TEST is set in .env, use it; otherwise start an in-memory server
  const testUri = process.env.MONGO_URI_TEST || null;

  if (testUri) {
    // User provided test URI - connect to it
    global.mongoose = global.mongoose || require('mongoose');
    if (!global.mongoose.connection.readyState) {
      await global.mongoose.connect(testUri);
    }
  } else {
    // Start in-memory MongoDB server for tests
    mongoServer = new MongoMemoryServer();
    const uri = await mongoServer.getUri();
    global.mongoose = global.mongoose || require('mongoose');
    await global.mongoose.connect(uri);
  }
};

module.exports.cleanup = async () => {
  const mongoose = global.mongoose || require('mongoose');
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
};
