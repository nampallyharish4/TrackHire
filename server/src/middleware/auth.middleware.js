const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { getJwtSecret } = require('../config/jwt');

const authMiddleware = (req, res, next) => {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return next(new AppError('Missing or invalid Authorization header', 401));
  }

  const token = authorizationHeader.split(' ')[1];

  if (!token) {
    return next(new AppError('Missing token', 401));
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = { id: decoded.id, userId: decoded.id };
    return next();
  } catch (error) {
    return next(new AppError('Invalid or expired token', 401));
  }
};

module.exports = authMiddleware;