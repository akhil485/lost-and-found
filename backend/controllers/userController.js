import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';

// @desc    Register a new user
// @route   POST /api/user/register
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const { full_name, email, password, phone_number, profile_image } = req.body;

  // 1. Input Validation (full_name, email, password are required)
  if (!full_name || !email || !password) {
    res.status(400);
    throw new Error('Please provide full_name, email, and password');
  }

  // 2. Check if user already exists
  const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  if (userCheck.rows.length > 0) {
    res.status(400);
    throw new Error('User with this email already exists');
  }

  // 3. Hash the password
  const hashedPassword = await hashPassword(password);

  // 4. Set profile image URL (Cloudinary file upload > body text URL > default UI Avatar)
  const avatarName = encodeURIComponent(full_name.trim());
  const defaultAvatar = `https://ui-avatars.com/api/?name=${avatarName}&background=e0e0e0&color=757575&size=256`;

  let imageUrl = defaultAvatar;
  if (req.file) {
    imageUrl = req.file.path && req.file.path.startsWith('http')
      ? req.file.path
      : `/uploads/${req.file.filename}`;
  } else if (profile_image && profile_image.trim() !== '') {
    imageUrl = profile_image;
  }

  // 5. Insert new user into PostgreSQL
  const newUserQuery = `
    INSERT INTO users (full_name, email, password, phone_number, profile_image)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, full_name, email, phone_number, profile_image, created_at, updated_at
  `;
  const newUserData = [
    full_name,
    email,
    hashedPassword,
    phone_number || null,
    imageUrl
  ];

  const result = await pool.query(newUserQuery, newUserData);
  const user = result.rows[0];//it will contian all info about the user(row[0] becasue there is only 1 row)

  // 6. Generate JWT Token
  const token = generateToken({ id: user.id, email: user.email });

  // 7. Send Response
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user
  });
});

// @desc    Authenticate user & get token
// @route   POST /api/user/login
// @access  Public
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // 1. Input Validation
  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  // 2. Check if user exists
  const userQuery = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  if (userQuery.rows.length === 0) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const user = userQuery.rows[0];

  // 3. Verify password
  const isPasswordMatch = await comparePassword(password, user.password);
  if (!isPasswordMatch) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // 4. Generate JWT Token
  const token = generateToken({ id: user.id, email: user.email });

  // 5. Omit password from response
  const { password: userPassword, ...userData } = user;

  // 6. Send Response
  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    token,
    user: userData
  });
});

// @desc    Get current logged-in user profile
// @route   GET /api/user/me
// @access  Private (Protected)
export const getUserProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});
