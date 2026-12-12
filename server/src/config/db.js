const mongoose = require('mongoose');

mongoose.set('bufferCommands', false);

let dbConnected = false;

mongoose.connection.on('connected', () => {
  dbConnected = true;
});

mongoose.connection.on('disconnected', () => {
  dbConnected = false;
});

const isDbConnected = () => dbConnected && mongoose.connection.readyState === 1;

const connectDB = async () => {
  const { MONGO_URI, REQUIRE_DB } = process.env;
  const strictDb = REQUIRE_DB === 'true';

  if (!MONGO_URI) {
    if (strictDb) {
      throw new Error('MONGO_URI is required when REQUIRE_DB=true');
    }
    console.warn('[TrackHire] MONGO_URI not set — running with empty in-memory store');
    dbConnected = false;
    return null;
  }

  try {
    const connection = await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    dbConnected = true;
    console.log(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    dbConnected = false;
    if (strictDb) {
      throw error;
    }
    console.warn(`[TrackHire] MongoDB unavailable (${error.message}) — running with empty in-memory store`);
    return null;
  }
};

module.exports = connectDB;
module.exports.isDbConnected = isDbConnected;
