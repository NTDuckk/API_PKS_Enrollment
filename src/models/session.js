import { db } from '../config/database.js';
import { activeUser, profileColumns } from './user.js';

export async function createSession(
  connection,
  tokenHash,
  userId,
  expiresAt
) {
  await connection.execute(
    `INSERT INTO sessions
     (token_hash, user_id, expires_at)
     VALUES (?, ?, ?)`,
    [tokenHash, userId, expiresAt]
  );
}

export async function deleteExpiredSessions(now) {
  await db.execute(
    'DELETE FROM sessions WHERE expires_at <= ?',
    [now]
  );
}

export async function deleteSession(
  tokenHash,
  connection = db
) {
  await connection.execute(
    'DELETE FROM sessions WHERE token_hash = ?',
    [tokenHash]
  );
}

export async function findSessionUser(session, now) {
  const [rows] = await db.execute(`
    SELECT ${profileColumns}
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    JOIN info ON info.uid = users.uid
    WHERE sessions.token_hash = ?
      AND sessions.user_id = ?
      AND sessions.expires_at > ?
      AND users.is_verified = 1
      AND ${activeUser}
  `, [
    session.hash,
    session.userId,
    now,
  ]);

  return rows[0] ?? null;
}