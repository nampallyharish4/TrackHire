require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const startServer = async () => {
  try {
    await connectDB();
    const port = process.env.PORT || 5000;
    const server = app.listen(port, () => {
      console.log(`TrackHire API listening on port ${port}`);
    });
    return server;
  } catch (error) {
    console.error(`Unable to start TrackHire API: ${error.message}`);
    process.exitCode = 1;
    return null;
  }
};

if (require.main === module) {
  startServer();
}

module.exports = startServer;

