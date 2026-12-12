import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import jwt from 'jsonwebtoken';

const production = process.env.NODE_ENV === 'production';
export const sessionDuration = 24 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: production,
  path: '/api/auth',
};

export function getSessionCookie(admin) {
  return admin
    ? { name: 'enrollment_admin_session', options: { ...cookieOptions, path: '/api/auth/admin' } }
    : { name: 'enrollment_session', options: cookieOptions };
}

function getSigningOptions(admin) {
  return { issuer: 'enrollment-api', audience: admin ? 'enrollment-admin' : 'enrollment-ui' };
}

function loadSecret() {
  const configured = process.env.JWT_SECRET;
  if (configured) {
    if (Buffer.byteLength(configured) < 32) throw new Error('JWT_SECRET must be at least 32 bytes.');
    return configured;
  }
  if (production) throw new Error('JWT_SECRET is required in production.');

  const directory = new URL('../../data/', import.meta.url);
  const secretFile = new URL('jwt-secret', directory);
  mkdirSync(directory, { recursive: true });
  if (writeFileIfAbsent(secretFile, randomBytes(32).toString('hex'))) {
    console.log('Created the local Enrollment JWT signing key.');
  }
  return readFileSync(secretFile, 'utf8');
}

function writeFileIfAbsent(path, contents) {
  try {
    writeFileSync(path, contents, { flag: 'wx', mode: 0o600 });
    return true;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return false;
  }
}

const secret = loadSecret();

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function signSession(userId, { admin = false } = {}) {
  return jwt.sign({}, secret, {
    ...getSigningOptions(admin),
    algorithm: 'HS256',
    subject: String(userId),
    jwtid: randomBytes(32).toString('hex'),
    expiresIn: sessionDuration / 1000,
  });
}

export function readSession(req, { admin = false } = {}) {
  const { name } = getSessionCookie(admin);
  const prefix = `${name}=`;
  const token = req.get('cookie')?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
  if (!token) return null;
  try {
    const claims = jwt.verify(token, secret, { ...getSigningOptions(admin), algorithms: ['HS256'] });
    const userId = Number(claims.sub);
    if (!Number.isSafeInteger(userId) || userId < 1 || typeof claims.jti !== 'string') return null;
    return { hash: hashToken(token), userId };
  } catch {
    return null;
  }
}
