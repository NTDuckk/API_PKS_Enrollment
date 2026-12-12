import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import bcrypt from 'bcrypt';

export const maxBcryptPasswordBytes = 72;
const bcryptCost = 12;
const dummyBcryptHash = await bcrypt.hash(randomBytes(16), bcryptCost);
const deriveKey = promisify(scrypt);
const keyLength = 64;
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export function isLegacyPasswordHash(storedHash) {
  return typeof storedHash === 'string' && /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedHash);
}

export async function hashPassword(password) {
  if (Buffer.byteLength(password, 'utf8') > maxBcryptPasswordBytes) {
    throw new RangeError('Password exceeds the bcrypt input limit.');
  }
  return bcrypt.hash(password, bcryptCost);
}

export async function verifyPassword(password, storedHash) {
  if (isLegacyPasswordHash(storedHash)) {
    const [salt, expected] = storedHash.split(':');
    const actual = await deriveKey(password, Buffer.from(salt, 'hex'), keyLength, options);
    return timingSafeEqual(actual, Buffer.from(expected, 'hex'));
  }

  const isBcrypt = typeof storedHash === 'string' && /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(storedHash);
  const fitsBcrypt = Buffer.byteLength(password, 'utf8') <= maxBcryptPasswordBytes;
  // Keep the bcrypt work for unknown accounts and reject inputs bcrypt would truncate.
  const matches = await bcrypt.compare(password, isBcrypt && fitsBcrypt ? storedHash : dummyBcryptHash);
  return isBcrypt && fitsBcrypt && matches;
}
