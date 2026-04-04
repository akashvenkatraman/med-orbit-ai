-- WOWSQL / MySQL 8+ schema — Diabetic Retinopathy Screening Platform
-- Charset: utf8mb4 for multi-language chat and names

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role ENUM('patient','clinic','doctor','admin') NOT NULL DEFAULT 'patient',
  phone VARCHAR(32) DEFAULT NULL,
  preferred_language ENUM('en','ta','hi') DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS patients (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED DEFAULT NULL,
  display_name VARCHAR(255) NOT NULL,
  age SMALLINT UNSIGNED DEFAULT NULL,
  external_ref VARCHAR(64) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_patients_user (user_id),
  INDEX idx_patients_name (display_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  patient_id BIGINT UNSIGNED NOT NULL,
  eye_side ENUM('left','right','unknown') DEFAULT 'unknown',
  storage_url VARCHAR(1024) DEFAULT '',
  quality_score DECIMAL(5,4) DEFAULT NULL,
  quality_flags JSON DEFAULT NULL,
  batch_id CHAR(36) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  INDEX idx_images_patient (patient_id),
  INDEX idx_images_batch (batch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  image_id BIGINT UNSIGNED NOT NULL,
  class_idx TINYINT NOT NULL,
  severity_label VARCHAR(64) NOT NULL,
  confidence DECIMAL(8,6) NOT NULL,
  risk_score DECIMAL(8,6) NOT NULL,
  triage_decision VARCHAR(32) NOT NULL,
  triage_mode VARCHAR(32) NOT NULL,
  heatmap_b64 MEDIUMTEXT,
  lesion_map_b64 MEDIUMTEXT,
  ai_recommendation JSON DEFAULT NULL,
  doctor_override VARCHAR(32) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (image_id) REFERENCES images(id) ON DELETE CASCADE,
  INDEX idx_reports_class (class_idx),
  INDEX idx_reports_risk (risk_score),
  INDEX idx_reports_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS queue_entries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  report_id BIGINT UNSIGNED NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  priority_score DECIMAL(12,6) NOT NULL,
  status ENUM('pending','critical','moderate','normal','seen') DEFAULT 'pending',
  sort_severity TINYINT NOT NULL,
  sort_risk DECIMAL(8,6) NOT NULL,
  sort_confidence DECIMAL(8,6) NOT NULL,
  inserted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_queue_priority (priority_score DESC),
  INDEX idx_queue_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS alerts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  report_id BIGINT UNSIGNED NOT NULL,
  alert_type VARCHAR(64) NOT NULL,
  message TEXT NOT NULL,
  acknowledged TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  INDEX idx_alerts_ack (acknowledged, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- Seed users after deploy via POST /register or import bcrypt hashes from your admin tool.
