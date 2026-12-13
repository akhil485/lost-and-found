import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';

const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const GOOGLE_TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';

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
    RETURNING id, full_name, email, phone_number, profile_image, created_at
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

/**
 * Verify a Google OAuth access_token or ID token (credential) against Google's
 * tokeninfo/userinfo endpoints and ensure it was issued for this app's client ID.
 */
const verifyGoogleUser = async ({ access_token, credential }, expectedClientId) => {
  if (credential) {
    const tokenRes = await fetch(`${GOOGLE_TOKENINFO_URL}?id_token=${encodeURIComponent(credential)}`);
    if (!tokenRes.ok) {
      throw Object.assign(new Error('Invalid or expired Google credential'), { statusCode: 401 });
    }
    const payload = await tokenRes.json();
    const validIssuers = ['https://accounts.google.com', 'accounts.google.com'];
    if (payload.aud !== expectedClientId || !validIssuers.includes(payload.iss)) {
      throw Object.assign(new Error('Google credential audience mismatch'), { statusCode: 401 });
    }
    return {
      email: payload.email,
      emailVerified: payload.email_verified === true || payload.email_verified === 'true',
      name: payload.name,
      picture: payload.picture,
    };
  }

  const tokenInfoRes = await fetch(`${GOOGLE_TOKENINFO_URL}?access_token=${encodeURIComponent(access_token)}`);
  if (!tokenInfoRes.ok) {
    throw Object.assign(new Error('Invalid or expired Google access token'), { statusCode: 401 });
  }
  const tokenInfo = await tokenInfoRes.json();
  if (tokenInfo.aud !== expectedClientId && tokenInfo.azp !== expectedClientId) {
    throw Object.assign(new Error('Google token was not issued for this application'), { statusCode: 401 });
  }

  const userInfoRes = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!userInfoRes.ok) {
    throw Object.assign(new Error('Failed to fetch Google user profile'), { statusCode: 401 });
  }
  const userInfo = await userInfoRes.json();
  return {
    email: userInfo.email,
    emailVerified: userInfo.email_verified === true || userInfo.email_verified === 'true',
    name: userInfo.name,
    picture: userInfo.picture,
  };
};

// @desc    Expose public Google OAuth Client ID for frontend initialization
// @route   GET /api/user/google-config
// @access  Public
export const getGoogleAuthConfig = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    clientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  });
});

// @desc    Authenticate or register user via Google OAuth
// @route   POST /api/user/google
// @access  Public
export const googleLoginUser = asyncHandler(async (req, res) => {
  const { access_token, credential } = req.body;
  const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();

  if (!googleClientId) {
    res.status(503);
    throw new Error('Google Sign-In is not configured on the server. Set GOOGLE_CLIENT_ID in backend/.env.');
  }

  if (!access_token && !credential) {
    res.status(400);
    throw new Error('Google token is required');
  }

  let googleProfile;
  try {
    googleProfile = await verifyGoogleUser({ access_token, credential }, googleClientId);
  } catch (err) {
    res.status(err.statusCode || 401);
    throw new Error(err.message || 'Google authentication failed');
  }

  if (!googleProfile.email || !googleProfile.emailVerified) {
    res.status(401);
    throw new Error('Google account email is not verified');
  }

  const normalizedEmail = googleProfile.email.trim().toLowerCase();
  const displayName = (googleProfile.name || normalizedEmail.split('@')[0]).trim();
  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=e0e0e0&color=757575&size=256`;
  const googleAvatar = googleProfile.picture || fallbackAvatar;

  // Check if user already exists (case-insensitive email lookup)
  const existingQuery = await pool.query(
    'SELECT id, full_name, email, phone_number, profile_image, created_at, updated_at FROM users WHERE LOWER(email) = LOWER($1)',
    [normalizedEmail]
  );

  let user = existingQuery.rows[0];

  if (user) {
    // Only fill in Google picture if user currently has no image or uses default ui-avatars placeholder
    const hasDefaultOrEmptyAvatar = !user.profile_image || user.profile_image.includes('ui-avatars.com');
    if (googleProfile.picture && hasDefaultOrEmptyAvatar) {
      const updated = await pool.query(
        'UPDATE users SET profile_image = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, full_name, email, phone_number, profile_image, created_at, updated_at',
        [googleProfile.picture, user.id]
      );
      user = updated.rows[0];
    }
  } else {
    // Generate an unguessable random password hash to satisfy the NOT NULL password column
    const randomPasswordHash = await hashPassword(crypto.randomBytes(32).toString('hex'));
    try {
      const inserted = await pool.query(
        `INSERT INTO users (full_name, email, password, phone_number, profile_image)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, full_name, email, phone_number, profile_image, created_at, updated_at`,
        [displayName, normalizedEmail, randomPasswordHash, null, googleAvatar]
      );
      user = inserted.rows[0];
    } catch (err) {
      // Handle rare concurrent signup race on unique email constraint
      if (err.code === '23505') {
        const retry = await pool.query(
          'SELECT id, full_name, email, phone_number, profile_image, created_at, updated_at FROM users WHERE LOWER(email) = LOWER($1)',
          [normalizedEmail]
        );
        user = retry.rows[0];
      } else {
        throw err;
      }
    }
  }

  const token = generateToken({ id: user.id, email: user.email });

  res.status(200).json({
    success: true,
    message: 'Logged in with Google successfully',
    token,
    user,
  });
});
