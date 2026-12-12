import { once } from 'node:events';
import express from 'express';
import { databaseName, db } from './config/database.js';
import { handleAuthError } from './middleware/auth.js';
import { authRouter } from './routes/auth.js';

const app = express();
app.disable('x-powered-by');
app.use('/api/auth', authRouter);
app.use(handleAuthError);

const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 5000);
try {
  await db.query(`
    SELECT users.phone, users.password, users.session_token_version, users.is_verified, users.email_verified_at,
           info.ho_ten, info.ngay_sinh, info.gioi_tinh
    FROM users JOIN info ON users.uid = info.uid LIMIT 0
  `);
} catch (error) {
  console.error(`Không thể mở MySQL database "${databaseName}" (${error.code || 'MYSQL_ERROR'}). Kiểm tra .env và chạy npm run migrate.`);
  await db.end();
  process.exit(1);
}

try {
  const server = app.listen(port, host);
  await once(server, 'listening');
  console.log(`Enrollment database: MySQL / ${databaseName}`);
  console.log(`Enrollment API: http://${host}:${server.address().port}/api/auth`);
} catch (error) {
  if (error.code === 'EADDRINUSE') {
    console.error(`Không thể khởi động Enrollment API: cổng ${port} đang được sử dụng (${error.code}).`);
  } else {
    console.error('Không thể khởi động Enrollment API.', error);
  }
  await db.end();
  process.exitCode = 1;
}
