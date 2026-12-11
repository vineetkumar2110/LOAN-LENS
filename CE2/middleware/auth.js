import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export const COOKIE_NAME = 'token';

// The JWT lives in an httpOnly cookie: JavaScript on the page cannot read it,
// which protects it from being stolen by an XSS bug.
export const cookieOptions = {
  httpOnly: true,
  secure: env.isProduction, // HTTPS only in production
  sameSite: env.cookieSameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export function signToken(userId) {
  return jwt.sign({}, env.jwtSecret, { subject: String(userId), expiresIn: '7d' });
}

/** Returns the logged-in user's id, or null (bad/missing/expired token). Never throws. */
export function getUserId(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, env.jwtSecret).sub;
  } catch {
    return null;
  }
}

/** Put this before any route that needs a logged-in user. */
export function requireAuth(req, res, next) {
  const userId = getUserId(req);
  if (!userId) return next(new HttpError(401, 'Please log in to continue'));
  req.userId = userId;
  next();
}
