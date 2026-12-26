import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

function formatUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/**
 * Register a new standard user account and issue a JWT.
 */
export async function registerUser({ name, email, password }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'user',
  });

  const token = signToken(user);
  return {
    user: formatUser(user),
    token,
  };
}

/**
 * Authenticate an existing user by email and password.
 */
export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user);
  return {
    user: formatUser(user),
    token,
  };
}

/**
 * Fetch the currently authenticated user's profile.
 */
export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }
  return formatUser(user);
}

/** Verify the current password before replacing it for any authenticated account. */
export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(401, 'User account not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect.');
  }
  if (currentPassword === newPassword) {
    throw new ApiError(400, 'Choose a new password that differs from your current one.');
  }

  user.password = newPassword;
  await user.save();
  return { message: 'Password updated successfully.' };
}

/**
 * Generate and hash a short-lived password reset token without leaking credentials.
 * Because email delivery is not configured on this server, reports emailSent: false honestly.
 */
export async function requestPasswordReset(email) {
  const user = await User.findOne({ email });
  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
  }

  return {
    emailSent: false,
    message:
      'Email delivery is not configured on this server. Signed-in users can change their password from Profile settings.',
  };
}

/**
 * Reset a user password using a valid, non-expired reset token.
 */
export async function resetPasswordWithToken({ token, newPassword }) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+password +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.password = newPassword;
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();

  return { message: 'Password reset successful. You can now sign in with your new password.' };
}
