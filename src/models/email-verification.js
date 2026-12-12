import { db } from '../config/database.js';
import { activeUser } from './user.js';

export async function verifyUserEmail({ uid, tokenVersion, emailHash, expiresAt }) {
  const [result] = await db.execute(`
    UPDATE users
    JOIN info ON info.uid = users.uid
    SET users.is_verified = 1, users.email_verified_at = UTC_TIMESTAMP()
    WHERE users.uid = ?
      AND users.session_token_version = ?
      AND SHA2(users.email, 256) = ?
      AND UNIX_TIMESTAMP() < ?
      AND users.is_verified = 0
      AND ${activeUser}
  `, [uid, tokenVersion, emailHash, expiresAt]);
  return result.affectedRows === 1;
}
