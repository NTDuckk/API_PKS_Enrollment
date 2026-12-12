import { readFile } from 'node:fs/promises';
import { databaseName, db } from './config/database.js';

async function readUserColumns(connection) {
  const [columns] = await connection.execute(`
    SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, COLUMN_KEY AS columnKey, IS_NULLABLE AS nullable
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
  `);
  return new Map(columns.map((column) => [column.name, column]));
}

async function prepareLegacyUsers(connection) {
  await connection.query(`
    ALTER TABLE users
      ADD COLUMN uid VARCHAR(10) COLLATE utf8mb4_unicode_ci NULL,
      ADD COLUMN phone VARCHAR(20) COLLATE utf8mb4_unicode_ci NULL,
      CHANGE COLUMN name legacy_name VARCHAR(100) NULL,
      CHANGE COLUMN password_hash password VARCHAR(255) NOT NULL,
      CHANGE COLUMN email_verified_at legacy_email_verified_at BIGINT UNSIGNED NULL,
      ADD COLUMN email_verified_at DATETIME NULL,
      ADD COLUMN password_fast_hash CHAR(64) NULL,
      ADD COLUMN role VARCHAR(50) DEFAULT 'user',
      ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'active',
      ADD COLUMN last_login DATETIME NULL,
      ADD COLUMN session_token_version INT NOT NULL DEFAULT 0,
      ADD COLUMN created_at TIMESTAMP NULL,
      ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      ADD COLUMN deleted_at DATETIME NULL,
      ADD COLUMN is_verified TINYINT(1) NOT NULL DEFAULT 0,
      ADD UNIQUE KEY users_id_unique (id),
      ADD UNIQUE KEY users_phone_unique (phone),
      ADD KEY idx_users_uid_login (uid, status, is_verified)
  `);
}

async function migrateLegacyProfiles(connection) {
  const legacyUid = "CONCAT('L', LPAD(CONV(id, 10, 36), 9, '0'))";
  const [pending] = await connection.query('SELECT 1 FROM users WHERE uid IS NULL LIMIT 1');
  if (pending.length) {
    await connection.beginTransaction();
    try {
      await connection.query(`
        INSERT INTO info (uid, ho_ten, ngay_sinh)
        SELECT ${legacyUid}, legacy_name, NULL FROM users WHERE uid IS NULL
      `);
      await connection.query(`
        UPDATE users
        SET uid = ${legacyUid},
            email_verified_at = TIMESTAMPADD(SECOND, legacy_email_verified_at DIV 1000, '1970-01-01 00:00:00'),
            is_verified = legacy_email_verified_at IS NOT NULL
        WHERE uid IS NULL
      `);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  }

  await connection.query(`
    ALTER TABLE users
      DROP PRIMARY KEY,
      ADD PRIMARY KEY (uid),
      MODIFY COLUMN uid VARCHAR(10) COLLATE utf8mb4_unicode_ci NOT NULL,
      MODIFY COLUMN created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      ADD CONSTRAINT fk_users_uid FOREIGN KEY (uid) REFERENCES info (uid) ON DELETE CASCADE ON UPDATE CASCADE
  `);
}

async function migrate(connection) {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  const [infoTable, usersTable, ...enrollmentTables] = schema.split(';').map((sql) => sql.trim())
    .filter((sql) => sql.startsWith('CREATE TABLE IF NOT EXISTS '));

  await connection.query(infoTable);
  const [[birthDate]] = await connection.query("SHOW COLUMNS FROM info LIKE 'ngay_sinh'");
  if (birthDate?.Null === 'NO') {
    await connection.query('ALTER TABLE info MODIFY COLUMN ngay_sinh DATE NULL');
  }
  let columns = await readUserColumns(connection);
  if (!columns.size) await connection.query(usersTable);
  if (columns.has('name') && columns.has('password_hash') && !columns.has('uid')) {
    await prepareLegacyUsers(connection);
    columns = await readUserColumns(connection);
  }
  if (columns.has('legacy_name') && columns.get('uid')?.columnKey !== 'PRI') {
    await migrateLegacyProfiles(connection);
  }

  columns = await readUserColumns(connection);
  const idType = columns.get('id')?.type;
  if (!['int', 'int unsigned'].includes(idType) || !columns.has('uid') || !columns.has('password')) {
    throw new Error('Cấu trúc bảng users không tương thích với schema hồ sơ.');
  }
  if (columns.get('phone')?.nullable === 'NO') {
    await connection.query('ALTER TABLE users MODIFY COLUMN phone VARCHAR(20) COLLATE utf8mb4_unicode_ci NULL');
  }
  for (const sql of enrollmentTables) await connection.query(sql);
  const [courseColumns] = await connection.query('SHOW COLUMNS FROM courses');
  const courseColumnNames = new Set(courseColumns.map((column) => column.Field));
  if (!courseColumnNames.has('course_name')) {
    await connection.query('ALTER TABLE courses ADD COLUMN course_name VARCHAR(255) NULL AFTER course_id');
  }
  if (!courseColumnNames.has('is_hidden')) {
    await connection.query('ALTER TABLE courses ADD COLUMN is_hidden TINYINT(1) NOT NULL DEFAULT 0 AFTER status');
  }
  const enrollmentDates = [
    { column: 'start_enroll_date', previous: 'close_date' },
    { column: 'close_enroll_date', previous: 'start_enroll_date' },
  ];
  const datesToRequire = [];
  for (const { column, previous } of enrollmentDates) {
    const existing = courseColumns.find(({ Field }) => Field === column);
    if (!existing) {
      await connection.query('ALTER TABLE courses ADD COLUMN ?? DATETIME NULL AFTER ??', [column, previous]);
    }
    if (existing?.Null !== 'NO') datesToRequire.push(column);
  }
  if (datesToRequire.length) {
    await connection.query(`
      UPDATE courses
      SET start_enroll_date = COALESCE(start_enroll_date, LEAST(start_date, COALESCE(close_enroll_date, close_date))),
          close_enroll_date = COALESCE(close_enroll_date, GREATEST(close_date, start_enroll_date))
      WHERE start_enroll_date IS NULL OR close_enroll_date IS NULL
    `);
    for (const column of datesToRequire) {
      await connection.query('ALTER TABLE courses MODIFY COLUMN ?? DATETIME NOT NULL', [column]);
    }
  }
}

try {
  const connection = await db.getConnection();
  const lockName = `enrollment:${databaseName.toLowerCase()}:profile`;
  try {
    const [[{ acquired }]] = await connection.execute('SELECT GET_LOCK(?, 10) AS acquired', [lockName]);
    if (acquired !== 1) throw new Error('Đang có tiến trình cập nhật schema.');
    try {
      await migrate(connection);
    } finally {
      await connection.execute('SELECT RELEASE_LOCK(?)', [lockName]);
    }
  } finally {
    connection.release();
  }
  console.log(`Đã cập nhật schema Enrollment cho ${databaseName}.`);
} finally {
  await db.end();
}
