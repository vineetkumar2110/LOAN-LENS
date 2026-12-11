import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { COOKIE_NAME, cookieOptions, signToken, getUserId } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

function readCredentials(body, { needName }) {
  const errors = {};
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (needName && (name.length < 2 || name.length > 60)) errors.name = 'Name must be 2 to 60 characters';
  if (!EMAIL_PATTERN.test(email) || email.length > 254) errors.email = 'Enter a valid email address';
  // bcrypt only uses the first 72 bytes of a password, so we cap it there.
  if (needName && (password.length < 8 || password.length > 72)) errors.password = 'Password must be 8 to 72 characters';
  if (!needName && !password) errors.password = 'Enter your password';

  if (Object.keys(errors).length) throw new HttpError(400, 'Please check your details', errors);
  return { name, email, password };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = readCredentials(req.body, { needName: true });

  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  res.cookie(COOKIE_NAME, signToken(user._id), cookieOptions);
  res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = readCredentials(req.body, { needName: false });

  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new HttpError(401, 'Invalid email or password');

  res.cookie(COOKIE_NAME, signToken(user._id), cookieOptions);
  res.json({ user: publicUser(user) });
});

export function logout(req, res) {
  const { maxAge, ...clearOptions } = cookieOptions; // eslint-disable-line no-unused-vars
  res.clearCookie(COOKIE_NAME, clearOptions);
  res.json({ ok: true });
}

export const getCurrentUser = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const user = userId ? await User.findById(userId) : null;
  res.json({ user: user ? publicUser(user) : null });
});
