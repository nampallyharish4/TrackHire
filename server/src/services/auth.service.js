const User = require('../models/User.model');
const AppError = require('../utils/AppError');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key';

const registerUser = async ({ name, email, password }) => {
  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email already in use', 409);
  }

  // Create user with hashed password
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    passwordHash: hashedPassword,
  });

  // Generate JWT
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });

  // Return user object without passwordHash (select: false handles this)
  const { passwordHash: _, ...userWithoutPassword } = user.toObject();

  return { user: userWithoutPassword, token };
};

const loginUser = async ({ email, password }) => {
  // Fetch user with passwordHash
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Compare password
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  // Generate JWT
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });

  // Return user object without passwordHash
  const { passwordHash: _, ...userWithoutPassword } = user.toObject();

  return { user: userWithoutPassword, token };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Return user object without passwordHash
  const { passwordHash: _, ...userWithoutPassword } = user.toObject();
  return userWithoutPassword;
};

module.exports = { registerUser, loginUser, getCurrentUser };