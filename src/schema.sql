CREATE DATABASE IF NOT EXISTS `PKS_Enrollment`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `PKS_Enrollment`;

CREATE TABLE IF NOT EXISTS info (
  uid VARCHAR(10) NOT NULL,
  ho_ten VARCHAR(255) NOT NULL,
  ngay_sinh DATE NULL,
  gioi_tinh VARCHAR(10) NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  PRIMARY KEY (uid)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  uid VARCHAR(10) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  password VARCHAR(255) NOT NULL,
  password_fast_hash CHAR(64) NULL,
  role VARCHAR(50) DEFAULT 'user',
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  last_login DATETIME NULL,
  session_token_version INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  email_verified_at DATETIME NULL,
  PRIMARY KEY (uid),
  UNIQUE KEY users_id_unique (id),
  UNIQUE KEY users_email_unique (email),
  UNIQUE KEY users_phone_unique (phone),
  KEY idx_users_uid_login (uid, status, is_verified),
  CONSTRAINT fk_users_uid FOREIGN KEY (uid) REFERENCES info (uid) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS email_verifications (
  user_id INT NOT NULL,
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  expires_at BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id),
  UNIQUE KEY email_verifications_token_unique (token_hash),
  CONSTRAINT email_verifications_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  user_id INT NOT NULL,
  expires_at BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (token_hash),
  KEY sessions_expiry (expires_at),
  CONSTRAINT sessions_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
