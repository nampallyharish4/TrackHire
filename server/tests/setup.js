require('dotenv').config();
const mongoose = require('mongoose');
const { state } = require('../src/config/memoryStore');

const connectTestDB = async () => {
  const testUri = process.env.MONGO_URI_TEST;
  if (testUri) {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(testUri, { serverSelectionTimeoutMS: 3000 });
    }
    return true;
  }
  state.users = [];
  state.applications = [];
  return false;
};

const clearTestDB = async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    await Promise.all(
      Object.values(collections).map((collection) => collection.deleteMany({}))
    );
  }
  state.users = [];
  state.applications = [];
};

const closeTestDB = async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
};

module.exports = {
  connectTestDB,
  clearTestDB,
  closeTestDB,
};
