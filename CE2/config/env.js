// Reads settings from the .env file and stops the server early if something is missing,
// which is much easier to debug than a confusing crash later.
import 'dotenv/config';

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('Missing environment variable MONGO_URI. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('Missing environment variable JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const rawClientUrls = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  jwtSecret: process.env.JWT_SECRET,
  clientUrl: rawClientUrls[0] || 'http://localhost:5173',
  allowedOrigins: rawClientUrls,
  cookieSameSite: process.env.COOKIE_SAMESITE || 'lax',
  isProduction: process.env.NODE_ENV === 'production',
};
