import { db } from '../config/database.js';
import { activeUser, profileColumns } from './user.js';

export async function findSessionUser({ uid, tokenVersion }) {
  const [rows] = await db.execute(`
    SELECT ${profileColumns}
    FROM users
    JOIN info ON info.uid = users.uid
    WHERE users.uid = ?
      AND users.session_token_version = ?
      AND users.is_verified = 1
      AND ${activeUser}
  `, [uid, tokenVersion]);

  return rows[0] ?? null;
}
