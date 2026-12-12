const User = require('../models/User.model');
const AppError = require('../utils/AppError');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isDbConnected } = require('../config/db');
const { getJwtSecret, getJwtExpiresIn } = require('../config/jwt');
const { state, generateId } = require('../config/memoryStore');

const formatPublicUser = (userObj) => ({
  _id: String(userObj._id),
  id: String(userObj._id),
  name: userObj.name,
  email: userObj.email,
  createdAt: userObj.createdAt,
  updatedAt: userObj.updatedAt,
});

const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isDbConnected()) {
    const existingUser = state.users.find((u) => u.email === normalizedEmail);
    if (existingUser) {
      throw new AppError('Email already in use', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();
    const user = {
      _id: generateId(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashedPassword,
      createdAt: now,
      updatedAt: now,
    };
    state.users.push(user);

    const token = jwt.sign({ id: String(user._id) }, getJwtSecret(), { expiresIn: getJwtExpiresIn() });
    return { user: formatPublicUser(user), token };
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email already in use', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashedPassword,
  });

  const token = jwt.sign({ id: String(user._id) }, getJwtSecret(), { expiresIn: getJwtExpiresIn() });
  return { user: formatPublicUser(user.toObject()), token };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isDbConnected()) {
    const user = state.users.find((u) => u.email === normalizedEmail);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = jwt.sign({ id: String(user._id) }, getJwtSecret(), { expiresIn: getJwtExpiresIn() });
    return { user: formatPublicUser(user), token };
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = jwt.sign({ id: String(user._id) }, getJwtSecret(), { expiresIn: getJwtExpiresIn() });
  return { user: formatPublicUser(user.toObject()), token };
};

const getCurrentUser = async (userId) => {
  if (!isDbConnected()) {
    const user = state.users.find((u) => String(u._id) === String(userId));
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return formatPublicUser(user);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return formatPublicUser(user.toObject());
};

module.exports = { registerUser, loginUser, getCurrentUser };