import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const keyLength = 64;
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const dummySalt = randomBytes(16);
const dummyHash = Buffer.alloc(keyLength);

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt, keyLength, options);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  // Do the same password work for an unknown email as for a registered email.
  const validHash = typeof storedHash === 'string' && /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedHash);
  const [storedSalt, storedKey] = validHash ? storedHash.split(':') : [];
  const salt = storedSalt ? Buffer.from(storedSalt, 'hex') : dummySalt;
  const expected = storedKey ? Buffer.from(storedKey, 'hex') : dummyHash;
  const actual = await deriveKey(password, salt, keyLength, options);
  return timingSafeEqual(actual, expected) && validHash;
}
