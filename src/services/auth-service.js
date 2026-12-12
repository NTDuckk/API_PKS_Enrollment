import { randomBytes } from 'node:crypto';
import { transaction } from '../config/database.js';
import { saveVerification, verifyUserEmail } from '../models/email-verification.js';
import { createSession, deleteExpiredSessions, deleteSession, findSessionUser } from '../models/session.js';
import { createUser, findPendingUser, findUser } from '../models/user.js';
import { hashToken, sessionDuration, signSession } from '../utils/jwt-session.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { sendVerificationEmail } from './verification-mail.js';

const verificationDuration = 30 * 60 * 1000;

function publicProfile({ id, name, email, phone, birthDate, gender }) {
  const characters = Array.from(email);
  const visible = Math.max(0, Math.min(4, characters.indexOf('@')));
  const maskedEmail = characters.slice(0, visible).join('') + '*'.repeat(characters.length - visible);
  return { id, name, email: maskedEmail, phone, birthDate, gender };
}

async function createVerificationToken(connection, userId) {
  const token = randomBytes(32).toString('hex');
  await saveVerification(connection, userId, hashToken(token), Date.now() + verificationDuration);
  return token;
}

export async function registerAccount({ name, email, password }) {
  const passwordHash = await hashPassword(password);
  let token;
  try {
    token = await transaction(async (connection) => {
      const userId = await createUser(connection, { name, email, passwordHash });
      return createVerificationToken(connection, userId);
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return false;
    throw error;
  }
  await sendVerificationEmail(email, token);
  return true;
}

export async function resendVerification(email) {
  const token = await transaction(async (connection) => {
    const user = await findPendingUser(connection, email);
    return user ? createVerificationToken(connection, user.id) : null;
  });
  if (token) await sendVerificationEmail(email, token);
}

export function verifyAccountEmail(token) {
  return transaction((connection) => verifyUserEmail(connection, hashToken(token)));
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

  if (admin && user.role !== 'admin') {
    return { error: 'admin-required' };
  }

  // Kiểm tra trạng thái xác thực email
  if (Number(user.is_verified) !== 1) {
    return { error: 'email-not-verified' };
  }

  const now = Date.now();
  const token = signSession(user.id, { admin });

  await deleteExpiredSessions(now);

  await transaction(async (connection) => {
    if (previousSession) {
      await deleteSession(
        previousSession.hash,
        connection
      );
    }

    await createSession(
      connection,
      hashToken(token),
      user.id,
      now + sessionDuration
    );
  });

  return {
    token,
    user: publicProfile(user),
  };
}

export async function getSessionUser(session, { admin = false } = {}) {
  if (!session) return null;
  const user = await findSessionUser(session, Date.now());
  if (!user || (admin && user.role !== 'admin')) return null;
  return publicProfile(user);
}

export async function logoutAccount(session) {
  if (session) await deleteSession(session.hash);
}
