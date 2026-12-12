import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import jwt from 'jsonwebtoken';

const production = process.env.NODE_ENV === 'production';
const issuer = 'enrollment-api';
const verificationAudience = 'enrollment-email-verification';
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

function sessionAudience(admin) {
  return admin ? 'enrollment-admin' : 'enrollment-ui';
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

function signToken({ uid, tokenVersion }, audience, expiresIn, claims = {}) {
  return jwt.sign({ ...claims, tokenVersion }, secret, {
    issuer,
    audience,
    algorithm: 'HS256',
    subject: uid,
    jwtid: randomBytes(32).toString('hex'),
    expiresIn,
  });
}

function readToken(token, audience) {
  try {
    const claims = jwt.verify(token, secret, { issuer, audience, algorithms: ['HS256'] });
    const { sub: uid, tokenVersion, exp } = claims;
    if (typeof uid !== 'string' || !uid || Array.from(uid).length > 10
      || !Number.isSafeInteger(tokenVersion) || tokenVersion < 0 || !Number.isSafeInteger(exp)) return null;
    return claims;
  } catch {
    return null;
  }
}

export function signEmailVerification(user) {
  const emailHash = createHash('sha256').update(user.email).digest('hex');
  return signToken(user, verificationAudience, 30 * 60, { emailHash });
}

export function readEmailVerification(token) {
  const claims = readToken(token, verificationAudience);
  if (!claims || typeof claims.emailHash !== 'string' || !/^[a-f0-9]{64}$/.test(claims.emailHash)) return null;
  return { uid: claims.sub, tokenVersion: claims.tokenVersion, emailHash: claims.emailHash, expiresAt: claims.exp };
}

export function signSession(user, { admin = false } = {}) {
  return signToken(user, sessionAudience(admin), sessionDuration / 1000);
}

export function readSession(req, { admin = false } = {}) {
  const { name } = getSessionCookie(admin);
  const prefix = `${name}=`;
  const token = req.get('cookie')?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
  const claims = token && readToken(token, sessionAudience(admin));
  return claims ? { uid: claims.sub, tokenVersion: claims.tokenVersion } : null;
}
