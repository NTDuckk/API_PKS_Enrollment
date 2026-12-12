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

CREATE TABLE IF NOT EXISTS subject (
  id INT NOT NULL AUTO_INCREMENT,
  subject_id VARCHAR(10) NOT NULL,
  subject_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  PRIMARY KEY (subject_id),
  UNIQUE KEY subject (subject_name),
  UNIQUE KEY uq_subject_id (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS teacher (
  id INT NOT NULL AUTO_INCREMENT,
  teacher_id VARCHAR(10) NOT NULL,
  teacher_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  PRIMARY KEY (teacher_id),
  UNIQUE KEY uq_teacher_id (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS courses (
  id INT NOT NULL AUTO_INCREMENT,
  course_id VARCHAR(10) NOT NULL,
  course_name VARCHAR(255) NULL,
  course_price FLOAT NULL,
  quantity INT DEFAULT 0,
  max_quantity INT NOT NULL,
  status ENUM('open', 'upcoming', 'closed') DEFAULT NULL,
  is_hidden TINYINT(1) NOT NULL DEFAULT 0,
  start_date DATETIME NOT NULL,
  close_date DATETIME NOT NULL,
  start_enroll_date DATETIME NOT NULL,
  close_enroll_date DATETIME NOT NULL,
  course_content TEXT NULL,
  description TEXT NULL,
  subject_id VARCHAR(10) NOT NULL,
  teacher_id VARCHAR(10) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  PRIMARY KEY (course_id),
  UNIQUE KEY uq_courses_id (id),
  CONSTRAINT fk_course_subject_id FOREIGN KEY (subject_id) REFERENCES subject (subject_id) ON DELETE CASCADE,
  CONSTRAINT fk_course_teacher_id FOREIGN KEY (teacher_id) REFERENCES teacher (teacher_id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enrollments (
  id INT NOT NULL AUTO_INCREMENT,
  enrollment_id VARCHAR(50) NOT NULL,
  enroll_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  cancel_enroll_date DATETIME NULL,
  expired_pay_date DATETIME NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'expired') DEFAULT 'pending',
  transfer_desc VARCHAR(1000) NULL,
  course_id VARCHAR(10) NOT NULL,
  uid VARCHAR(10) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL,
  PRIMARY KEY (enrollment_id),
  UNIQUE KEY uq_enrollments_id (id),
  CONSTRAINT fk_enrollments_course_id FOREIGN KEY (course_id) REFERENCES courses (course_id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_uid FOREIGN KEY (uid) REFERENCES users (uid) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
