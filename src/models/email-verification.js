import { activeUser } from './user.js';

export async function saveVerification(
  connection,
  userId,
  tokenHash,
  expiresAt
) {
  const [existing] = await connection.execute(
    'SELECT user_id FROM email_verifications WHERE user_id = ?',
    [userId]
  );

  if (existing.length) {
    await connection.execute(
      `UPDATE email_verifications
       SET token_hash = ?, expires_at = ?
       WHERE user_id = ?`,
      [tokenHash, expiresAt, userId]
    );
  } else {
    await connection.execute(
      `INSERT INTO email_verifications
       (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [userId, tokenHash, expiresAt]
    );
  }
}

export async function verifyUserEmail(connection, tokenHash) {
  const [matches] = await connection.execute(
    `SELECT user_id
     FROM email_verifications
     WHERE token_hash = ?
       AND expires_at > ?`,
    [tokenHash, Date.now()]
  );

  if (!matches.length) return false;

  const { user_id: userId } = matches[0];

  // Kiểm tra và khóa tài khoản chưa xác thực
  const [pendingUsers] = await connection.execute(
    `SELECT users.id
     FROM users
     JOIN info ON info.uid = users.uid
     WHERE users.id = ?
       AND users.is_verified = 0
       AND ${activeUser}
     FOR UPDATE`,
    [userId]
  );

  if (!pendingUsers.length) return false;

  const verifiedAt = Date.now();

  // Xóa token sau khi sử dụng
  const [usedToken] = await connection.execute(
    `DELETE FROM email_verifications
     WHERE user_id = ?
       AND token_hash = ?
       AND expires_at > ?`,
    [userId, tokenHash, verifiedAt]
  );

  if (!usedToken.affectedRows) return false;

  // Cập nhật trạng thái xác thực email
  await connection.execute(
    `UPDATE users
     SET is_verified = 1,
         email_verified_at = UTC_TIMESTAMP()
     WHERE id = ?`,
    [userId]
  );

  return true;
}