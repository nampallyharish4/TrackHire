const path = require('path');
const dotenv = require('dotenv');

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');
const { validateJwtConfig } = require('./config/jwt');

const startServer = async () => {
  try {
    validateJwtConfig();
    await connectDB();
    const port = process.env.PORT || 3000;
    const host = '0.0.0.0';
    const server = app.listen(port, host, (error) => {
      if (error) {
        console.error(`Unable to start TrackHire API: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      console.log(`TrackHire server listening on http://${host}:${port}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}; shutting down gracefully...`);
      server.close(async () => {
        try {
          if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
          }
        } finally {
          process.exit(0);
        }
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));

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
