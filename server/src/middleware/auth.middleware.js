const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authMiddleware = (req, res, next) => {
  // Extract Bearer token from Authorization header
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    throw new AppError('Missing or invalid Authorization header', 401);
  }

  const token = authorizationHeader.split(' ')[1];

  if (!token) {
    throw new AppError('Missing token', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-jwt-secret-key');
    req.user = { userId: decoded.id };
    next();
  } catch (error) {
    throw new AppError('Invalid or expired token', 401);
  }
};

module.exports = authMiddleware;