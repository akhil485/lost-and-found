import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';
import { verifyToken } from '../utils/jwt.js';

// Middleware to protect routes that require authentication
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with 'Bearer'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract token from header ("Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Verify and decode JWT token payload (contains user id)
      const decoded = verifyToken(token);

      // Fetch user from database excluding sensitive password field
      const userQuery = await pool.query(
        'SELECT id, full_name, email, phone_number, profile_image, created_at, updated_at FROM users WHERE id = $1',
        [decoded.id]
      );

      if (userQuery.rows.length === 0) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      // Attach user object to request
      req.user = userQuery.rows[0];

      // Proceed to the next middleware or controller
      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      res.status(401);
      throw new Error('Not authorized, token failed or expired');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }
});
