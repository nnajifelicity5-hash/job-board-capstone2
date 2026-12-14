-- Jobs&Talentz MySQL Database Schema
-- Compatible with MySQL 8.0+

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  role ENUM('job_seeker', 'employer') NOT NULL,
  phone VARCHAR(50) NOT NULL DEFAULT '',
  location VARCHAR(150) NOT NULL DEFAULT '',
  headline VARCHAR(200) NOT NULL DEFAULT '',
  bio TEXT NOT NULL,
  skills TEXT NOT NULL,
  experience_summary TEXT NOT NULL,
  education_summary TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS employer_profiles (
  id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL UNIQUE,
  company_name VARCHAR(150) NOT NULL,
  industry VARCHAR(120) NOT NULL,
  company_size VARCHAR(60) NOT NULL DEFAULT '11-50 employees',
  website VARCHAR(255) NOT NULL DEFAULT '',
  location VARCHAR(180) NOT NULL,
  founded_year INT NULL,
  description TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employer_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_listings (
  id CHAR(36) NOT NULL PRIMARY KEY,
  employer_id CHAR(36) NOT NULL,
  title VARCHAR(180) NOT NULL,
  company_name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(150) NOT NULL,
  employment_type ENUM('Full-time', 'Part-time', 'Contract', 'Remote', 'Internship') NOT NULL,
  salary_range VARCHAR(120) NOT NULL,
  qualifications TEXT NOT NULL,
  skills_required TEXT NOT NULL,
  application_deadline DATETIME NOT NULL,
  status ENUM('Open', 'Closed') NOT NULL DEFAULT 'Open',
  date_posted DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_jobs_employer (employer_id),
  INDEX idx_jobs_status_posted (status, date_posted),
  INDEX idx_jobs_category (category),
  INDEX idx_jobs_employment_type (employment_type),
  CONSTRAINT fk_job_employer
    FOREIGN KEY (employer_id) REFERENCES employer_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS uploaded_documents (
  id CHAR(36) NOT NULL PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  original_file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size_bytes INT NOT NULL,
  storage_provider ENUM('database', 'local') NOT NULL DEFAULT 'database',
  storage_key VARCHAR(255) NOT NULL,
  file_content_base64 LONGTEXT NULL,
  is_default_cv TINYINT(1) NOT NULL DEFAULT 0,
  uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_documents_user (user_id),
  CONSTRAINT fk_document_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS applications (
  id CHAR(36) NOT NULL PRIMARY KEY,
  job_id CHAR(36) NOT NULL,
  applicant_id CHAR(36) NOT NULL,
  cv_document_id CHAR(36) NOT NULL,
  cover_letter TEXT NOT NULL,
  portfolio_url VARCHAR(255) NOT NULL DEFAULT '',
  expected_salary VARCHAR(100) NOT NULL DEFAULT '',
  years_of_experience VARCHAR(80) NOT NULL DEFAULT '',
  availability VARCHAR(80) NOT NULL DEFAULT 'Immediate',
  status ENUM('Pending', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Pending',
  employer_notes TEXT NOT NULL,
  applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY applications_job_applicant_unique (job_id, applicant_id),
  INDEX idx_applications_applicant (applicant_id),
  INDEX idx_applications_cv (cv_document_id),
  CONSTRAINT fk_application_job
    FOREIGN KEY (job_id) REFERENCES job_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_application_user
    FOREIGN KEY (applicant_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_application_cv
    FOREIGN KEY (cv_document_id) REFERENCES uploaded_documents(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
