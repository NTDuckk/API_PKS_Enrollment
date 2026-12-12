CREATE DATABASE  IF NOT EXISTS `pks_enrollment` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `pks_enrollment`;
-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: pks_enrollment
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `courses`
--

DROP TABLE IF EXISTS `courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `course_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `course_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `course_price` float DEFAULT NULL,
  `quantity` int DEFAULT '0',
  `max_quantity` int NOT NULL,
  `status` enum('open','upcoming','closed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_hidden` tinyint(1) NOT NULL DEFAULT '0',
  `start_date` datetime NOT NULL,
  `close_date` datetime NOT NULL,
  `start_enroll_date` datetime NOT NULL,
  `close_enroll_date` datetime NOT NULL,
  `course_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `subject_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `teacher_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`course_id`),
  UNIQUE KEY `uq_courses_id` (`id`),
  KEY `fk_course_subject_id` (`subject_id`),
  KEY `fk_course_teacher_id` (`teacher_id`),
  CONSTRAINT `fk_course_subject_id` FOREIGN KEY (`subject_id`) REFERENCES `subject` (`subject_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_course_teacher_id` FOREIGN KEY (`teacher_id`) REFERENCES `teacher` (`teacher_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `courses`
--

LOCK TABLES `courses` WRITE;
/*!40000 ALTER TABLE `courses` DISABLE KEYS */;
INSERT INTO `courses` VALUES (38,'45B4946996','Lập trình cơ bản',100000,1,30,'open',0,'2026-12-26 16:01:10','2027-01-26 16:01:16','2026-12-12 16:01:23','2026-12-19 16:01:24','<p><strong>1. Tư duy bất định và bài toán LLM</strong></p><ul><li data-list-item-id=\"e223fbb2a515397c50bcd2dd423410d54\">Sự khác biệt giữa lập trình truyền thống (Deterministic) và AI (Probabilistic)</li><li data-list-item-id=\"e7cde7f1a6aa45c70a42e917405d4527e\">Cơ chế dự đoán “từ” tiếp theo trong LLM</li><li data-list-item-id=\"ece2642b23ce716e93da01ccf1eada21a\">Hiện tượng Hallucination (Ảo giác)</li><li data-list-item-id=\"e8f8e24580d59a6e0872b46d2bc18045d\">Các loại sai lệch phổ biến trong phản hồi của LLM</li><li data-list-item-id=\"e96c7fa5363ad31ddf064e9e61a531d2c\">Thách thức đối với ứng dụng LLM</li></ul><p><strong>2. Cách biểu diễn thông tin và so sánh ngữ nghĩa</strong></p><ul><li data-list-item-id=\"e8bd8d4537379b8cffcb119d58b0a780f\">Cách LLM tokenize thông tin</li><li data-list-item-id=\"e6db15a7eedfa9f2c8fccda7f7a92095f\">Cách biểu diễn ngữ nghĩa trong không gian vector (Vector Embeddings)</li><li data-list-item-id=\"e13b31f430de4462cc1efbb1a2dc4d905\">Các phép toán vector trong biểu diễn và xử lý ngữ nghĩa</li><li data-list-item-id=\"e7cff39ce938c0bf46c21f2d6048cc7cf\">Chuẩn hóa vector và Cosine Similarity</li></ul><p><strong>3. LLM và các thuật ngữ cơ bản</strong></p><ul><li data-list-item-id=\"ecae86957386921d4492d33fdea1493df\">Context Window và cơ chế quản lý ngữ cảnh của LLM</li><li data-list-item-id=\"eb4cf1de5d6d0ad364369b5f4de593cc9\">Completion và Chat-based LLM</li><li data-list-item-id=\"e927ba38192bccd2bfd37666da0500573\">Các loại message trong LLM chat</li><li data-list-item-id=\"e40ce6590e74190a97120ec0de07dc6a8\">Các tham số điều khiển tính ngẫu nhiên (Temperature, Top-p, Top-k,...)</li><li data-list-item-id=\"edff016a3f23d7ceda0a1d30298aca2c9\">Chi phí và các yếu tố kỹ thuật</li></ul><p><strong>4. Prompt Engineering</strong></p><ul><li data-list-item-id=\"e09584ac8a9d2b681cea55c8488d2d4b3\">Vai trò của prompt trong ứng dụng LLM</li><li data-list-item-id=\"effb76a5d50d3559236575bd39839afe2\">Cấu trúc một Prompt chuẩn</li><li data-list-item-id=\"e0fc3e952edb2fa76ecc530f454662e05\">Các kỹ thuật Prompt Engineering phổ biến</li><li data-list-item-id=\"e5125d3f7f63974393da82114b7e81075\">Rủi ro bảo mật thông qua Prompt Leakage &amp; Injection.</li></ul>','khóa lập trình','3BE45EEE72','5E509A864E','2026-12-12 09:01:37','2026-12-12 10:12:24',NULL),(39,'BD03DC1BAF','Lập trình cơ bản',200000,1,1,'open',0,'2026-12-26 16:03:44','2027-01-26 16:03:47','2026-12-12 16:03:50','2026-12-19 16:03:52','<p><strong>1. Tư duy bất định và bài toán LLM</strong></p><ul><li data-list-item-id=\"e89dd0d4f03b29fe2c2a43ffcfae174a2\">Sự khác biệt giữa lập trình truyền thống (Deterministic) và AI (Probabilistic)</li><li data-list-item-id=\"eef4dfbf937ff4b664351872db91bf8f8\">Cơ chế dự đoán “từ” tiếp theo trong LLM</li><li data-list-item-id=\"e057aed8aabc87aba8ca4e9c6a71a7b94\">Hiện tượng Hallucination (Ảo giác)</li><li data-list-item-id=\"eff18ef2a781762aded3f43d19f2590e3\">Các loại sai lệch phổ biến trong phản hồi của LLM</li><li data-list-item-id=\"eebe9d34142ae52cbe749c7d7a61b1914\">Thách thức đối với ứng dụng LLM</li></ul><p><strong>2. Cách biểu diễn thông tin và so sánh ngữ nghĩa</strong></p><ul><li data-list-item-id=\"ec7cafd00deebf4bcfa03ba2c35db1c14\">Cách LLM tokenize thông tin</li><li data-list-item-id=\"ec50513886b604bd99a413c9723bda9bb\">Cách biểu diễn ngữ nghĩa trong không gian vector (Vector Embeddings)</li><li data-list-item-id=\"ebb1a3574605f7553e665f3ecfca5b592\">Các phép toán vector trong biểu diễn và xử lý ngữ nghĩa</li><li data-list-item-id=\"e6cf6478ca835a2ef90b6fcaae76ca202\">Chuẩn hóa vector và Cosine Similarity</li></ul><p><strong>3. LLM và các thuật ngữ cơ bản</strong></p><ul><li data-list-item-id=\"e40fe5da72a7b6046cc75292a8e8f8fed\">Context Window và cơ chế quản lý ngữ cảnh của LLM</li><li data-list-item-id=\"e01a223b552ecc5799c162386d8a83133\">Completion và Chat-based LLM</li><li data-list-item-id=\"e238fb74f1ef64f6b9bfea92a9ea73266\">Các loại message trong LLM chat</li><li data-list-item-id=\"ec94fb48cf44b3e800d2985d4e48ee922\">Các tham số điều khiển tính ngẫu nhiên (Temperature, Top-p, Top-k,...)</li><li data-list-item-id=\"edca880c1e8deff58af24b75108d5fde5\">Chi phí và các yếu tố kỹ thuật</li></ul>','lập trình cb','3BE45EEE72','5E509A864E','2026-12-12 09:04:08','2026-12-12 15:43:00',NULL);
/*!40000 ALTER TABLE `courses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `enrollments`
--

DROP TABLE IF EXISTS `enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `enrollment_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `enroll_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `cancel_enroll_date` datetime DEFAULT NULL,
  `expired_pay_date` datetime DEFAULT NULL,
  `status` enum('pending','confirmed','cancelled','expired') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `course_id` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `uid` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`enrollment_id`),
  UNIQUE KEY `uq_enrollments_id` (`id`),
  KEY `fk_enrollments_course_id` (`course_id`),
  KEY `fk_enrollments_uid` (`uid`),
  CONSTRAINT `fk_enrollments_course_id` FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_enrollments_uid` FOREIGN KEY (`uid`) REFERENCES `users` (`uid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=48 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `enrollments`
--

LOCK TABLES `enrollments` WRITE;
/*!40000 ALTER TABLE `enrollments` DISABLE KEYS */;
INSERT INTO `enrollments` VALUES (32,'1c7692d9-c08b-48e3-a0ca-1f8b88ed1fc9','2026-12-12 17:12:24',NULL,NULL,'pending','45B4946996','7a161a6391','2026-12-12 10:12:24','2026-12-12 10:47:01',NULL),(47,'46e35d90-a24a-4f03-97b0-3ea18999b25e','2026-12-12 22:43:00',NULL,NULL,'pending','BD03DC1BAF','7a161a6392','2026-12-12 15:43:00','2026-12-12 15:43:00',NULL);
/*!40000 ALTER TABLE `enrollments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `info`
--

DROP TABLE IF EXISTS `info`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `info` (
  `uid` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ho_ten` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_sinh` date DEFAULT NULL,
  `gioi_tinh` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`uid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `info`
--

LOCK TABLES `info` WRITE;
/*!40000 ALTER TABLE `info` DISABLE KEYS */;
INSERT INTO `info` VALUES ('7a161a6391','Nguyễn Trọng Đức',NULL,NULL,'2026-12-12 08:04:21','2026-12-12 08:04:21',NULL),('7a161a6392','Nguyễn Trọng Đức','2004-07-04','Nam','2026-12-12 15:19:44','2026-12-12 15:19:44',NULL),('ADMIN00001','Administrator','2000-01-01','Nam','2026-12-12 08:05:35','2026-12-12 08:05:35',NULL);
/*!40000 ALTER TABLE `info` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subject`
--

DROP TABLE IF EXISTS `subject`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subject` (
  `id` int NOT NULL AUTO_INCREMENT,
  `subject_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`subject_id`),
  UNIQUE KEY `subject` (`subject_name`),
  UNIQUE KEY `uq_subject_id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=47 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subject`
--

LOCK TABLES `subject` WRITE;
/*!40000 ALTER TABLE `subject` DISABLE KEYS */;
INSERT INTO `subject` VALUES (36,'3BE45EEE72','CNTT','2026-12-12 08:28:44','2026-12-12 08:28:44',NULL);
/*!40000 ALTER TABLE `subject` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teacher`
--

DROP TABLE IF EXISTS `teacher`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teacher` (
  `id` int NOT NULL AUTO_INCREMENT,
  `teacher_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `teacher_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`teacher_id`),
  UNIQUE KEY `uq_teacher_id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teacher`
--

LOCK TABLES `teacher` WRITE;
/*!40000 ALTER TABLE `teacher` DISABLE KEYS */;
INSERT INTO `teacher` VALUES (34,'5E509A864E','Nguyễn Văn A','2026-12-12 08:28:56','2026-12-12 08:28:56',NULL);
/*!40000 ALTER TABLE `teacher` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `uid` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_fast_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'user',
  `status` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `last_login` datetime DEFAULT NULL,
  `session_token_version` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  `is_verified` tinyint(1) NOT NULL DEFAULT '0',
  `email_verified_at` datetime DEFAULT NULL,
  PRIMARY KEY (`uid`),
  UNIQUE KEY `uq_users_id` (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone` (`phone`),
  KEY `idx_users_uid_login` (`uid`,`status`,`is_verified`),
  CONSTRAINT `fk_users_uid` FOREIGN KEY (`uid`) REFERENCES `info` (`uid`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (34,'7a161a6391','ductrong040704@gmail.com',NULL,'$2b$10$S3//KUszZqCDBs5tWUzVTueeUik2/Mqx8G74dRfCFa8WVjtYcfiNW',NULL,'user','active',NULL,1,'2026-12-12 08:04:21','2026-12-12 14:46:44',NULL,1,'2026-12-12 08:04:56'),(59,'7a161a6392','nguyentrongduc0407@gmail.com','0900000035','$2b$10$S3//KUszZqCDBs5tWUzVTueeUik2/Mqx8G74dRfCFa8WVjtYcfiNW',NULL,'user','active',NULL,0,'2026-12-12 15:19:44','2026-12-12 15:19:44',NULL,1,'2026-12-12 22:19:44'),(35,'ADMIN00001','admin','0900000001','$2b$10$S3//KUszZqCDBs5tWUzVTueeUik2/Mqx8G74dRfCFa8WVjtYcfiNW',NULL,'admin','active',NULL,5,'2026-12-12 08:05:35','2026-12-12 14:53:52',NULL,1,'2026-12-12 15:05:35');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'pks_enrollment'
--

--
-- Dumping routines for database 'pks_enrollment'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-12 22:48:51
