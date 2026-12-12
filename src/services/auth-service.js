import { transaction } from '../config/database.js';
import { verifyUserEmail } from '../models/email-verification.js';
import { findSessionUser } from '../models/session.js';
import { advanceTokenVersion, createUser, findPendingUser, findUser, replacePasswordHash } from '../models/user.js';
import { readEmailVerification, signEmailVerification, signSession } from '../utils/jwt-session.js';
import { hashPassword, isLegacyPasswordHash, maxBcryptPasswordBytes, verifyPassword } from '../utils/password.js';
import { sendVerificationEmail } from './verification-mail.js';

function publicProfile({ id, name, email, phone, birthDate, gender }) {
  const characters = Array.from(email);
  const visible = Math.max(0, Math.min(4, characters.indexOf('@')));
  const maskedEmail = characters.slice(0, visible).join('') + '*'.repeat(characters.length - visible);
  return { id, name, email: maskedEmail, phone, birthDate, gender };
}

const managementRoles = new Set(['admin', 'staff']);

export async function registerAccount({ name, email, password }) {
  const passwordHash = await hashPassword(password);
  let user;
  try {
    user = await transaction((connection) => createUser(connection, { name, email, passwordHash }));
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return false;
    throw error;
  }
  await sendVerificationEmail(user.email, signEmailVerification(user));
  return true;
}

export async function resendVerification(email) {
  const pendingUser = await transaction(async (connection) => {
    const user = await findPendingUser(connection, email);
    if (!user || !(await advanceTokenVersion(user, connection))) return null;
    return { ...user, tokenVersion: user.tokenVersion + 1 };
  });
  if (pendingUser) await sendVerificationEmail(pendingUser.email, signEmailVerification(pendingUser));
}

export async function verifyAccountEmail(token) {
  const verification = readEmailVerification(token);
  return verification ? verifyUserEmail(verification) : false;
}

export async function loginAccount(
  { email, password },
  previousSession,
  { admin = false } = {}
) {
  const user = await findUser(email);

  // Kiểm tra email và mật khẩu
  if (!(await verifyPassword(password, user?.password_hash))) {
    return { error: 'invalid-credentials' };
  }

  if (admin && !managementRoles.has(user.role)) {
    return { error: 'admin-required' };
  }

  // Kiểm tra trạng thái xác thực email
  if (Number(user.is_verified) !== 1) {
    return { error: 'email-not-verified' };
  }

  if (isLegacyPasswordHash(user.password_hash) && Buffer.byteLength(password, 'utf8') <= maxBcryptPasswordBytes) {
    await replacePasswordHash(user.uid, user.password_hash, await hashPassword(password));
  }

  let tokenVersion = user.tokenVersion;
  if (previousSession && await advanceTokenVersion(previousSession) && previousSession.uid === user.uid) {
    tokenVersion = previousSession.tokenVersion + 1;
  }

  return {
    token: signSession({ uid: user.uid, tokenVersion }, { admin }),
    user: publicProfile(user),
  };
}

export async function getSessionUser(session, { admin = false } = {}) {
  if (!session) return null;
  const user = await findSessionUser(session);
  if (!user || (admin && !managementRoles.has(user.role))) return null;
  return publicProfile(user);
}

export async function logoutAccount(session) {
  if (session) await advanceTokenVersion(session);
}
