import mysql from 'mysql2/promise';

export const databaseName = process.env.DB_NAME || 'PKS_Enrollment';

export const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD ?? process.env.DB_PASS ?? '',
  database: databaseName,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
  connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT_MS || 5000),
  idleTimeout: Number(process.env.DB_IDLE_TIMEOUT_MS || 60_000),
  queueLimit: Number(process.env.DB_QUEUE_LIMIT || 100),
});

export async function transaction(operation) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    try {
      const result = await operation(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } finally {
    connection.release();
  }
}
