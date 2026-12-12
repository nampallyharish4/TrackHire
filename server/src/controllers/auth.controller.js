const asyncHandler = require('../utils/asyncHandler');
const { registerUser, loginUser, getCurrentUser } = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { user, token } = await registerUser({ name, email, password });
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: { user, token },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await loginUser({ email, password });
  res.status(200).json({
    success: true,
    message: 'User logged in successfully',
    data: { user, token },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);
  res.status(200).json({
    success: true,
    message: 'User profile retrieved successfully',
    data: { user },
  });
});

module.exports = { register, login, getMe };