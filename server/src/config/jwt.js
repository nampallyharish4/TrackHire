const crypto = require('crypto');

const fallbackSecret = crypto.randomBytes(32).toString('hex');

const validateJwtConfig = () => {
  if (!process.env.JWT_SECRET) {
    if (process.env.REQUIRE_JWT_SECRET === 'true') {
      throw new Error('JWT_SECRET is required when REQUIRE_JWT_SECRET=true');
    }
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[TrackHire] JWT_SECRET not set — using an ephemeral runtime secret; configure JWT_SECRET so user sessions persist across restarts'
      );
    }
  }
};

const getJwtSecret = () => process.env.JWT_SECRET || fallbackSecret;
const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || '7d';

module.exports = { getJwtSecret, getJwtExpiresIn, validateJwtConfig };
