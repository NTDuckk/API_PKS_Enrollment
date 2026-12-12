import { randomBytes } from 'node:crypto';
import { db } from '../config/database.js';

export const profileColumns = `
  users.id,
  users.email,
  users.phone,
  users.role,
  info.ho_ten AS name,
  DATE_FORMAT(info.ngay_sinh, '%Y-%m-%d') AS birthDate,
  info.gioi_tinh AS gender
`;

export const activeUser = `
  users.status = 'active'
  AND users.deleted_at IS NULL
  AND info.deleted_at IS NULL
`;

async function createInfo(connection, name) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const uid = randomBytes(5).toString('hex');

    try {
      await connection.execute(
        'INSERT INTO info (uid, ho_ten) VALUES (?, ?)',
        [uid, name]
      );

      return uid;
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') throw error;
    }
  }

  throw new Error('Unable to allocate a unique user UID.');
}

export async function createUser(
  connection,
  { name, email, passwordHash }
) {
  const uid = await createInfo(connection, name);

  const [result] = await connection.execute(
    `INSERT INTO users (
       uid,
       email,
       password,
       is_verified,
       email_verified_at
     )
     VALUES (?, ?, ?, 0, NULL)`,
    [uid, email, passwordHash]
  );

  return result.insertId;
}

export async function findUser(email) {
  const [rows] = await db.execute(`
    SELECT
      ${profileColumns},
      users.password AS password_hash,
      users.is_verified,
      users.email_verified_at
    FROM users
    JOIN info ON info.uid = users.uid
    WHERE users.email = ?
      AND ${activeUser}
  `, [email]);

  return rows[0];
}

export async function findPendingUser(connection, email) {
  const [rows] = await connection.execute(
    `SELECT users.id
     FROM users
     JOIN info ON info.uid = users.uid
     WHERE users.email = ?
       AND users.is_verified = 0
       AND ${activeUser}
     FOR UPDATE`,
    [email]
  );

  return rows[0];
}
