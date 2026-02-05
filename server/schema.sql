-- Create database
CREATE DATABASE IF NOT EXISTS microchip_kpi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE microchip_kpi;

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  manager VARCHAR(100) NOT NULL,
  status ENUM('Active','Delayed','Pending','Completed') NOT NULL DEFAULT 'Active',
  progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
  issues_count INT UNSIGNED NOT NULL DEFAULT 0,
  end_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Issues table
CREATE TABLE IF NOT EXISTS issues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  severity ENUM('Critical','High','Medium','Low') NOT NULL DEFAULT 'Low',
  title VARCHAR(200) NOT NULL,
  status ENUM('Open','In Progress','Resolved') NOT NULL DEFAULT 'Open',
  assignee VARCHAR(100),
  created_at DATE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_issues_project
    FOREIGN KEY (project_id) REFERENCES projects(id)
    ON DELETE CASCADE
);

-- Test cases table
CREATE TABLE IF NOT EXISTS test_cases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  status ENUM('Pass','Fail','Pending') NOT NULL DEFAULT 'Pending',
  test_name VARCHAR(200) NOT NULL,
  executed_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tests_project
    FOREIGN KEY (project_id) REFERENCES projects(id)
    ON DELETE CASCADE
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  subtitle VARCHAR(200),
  report_date DATE,
  generated_by VARCHAR(120),
  active_projects INT UNSIGNED DEFAULT 0,
  total_issues INT UNSIGNED DEFAULT 0,
  tests_passed INT UNSIGNED DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO projects (name, description, manager, status, progress, issues_count, end_date) VALUES
('MCU Firmware Update v2.1', 'Firmware optimization for 32-bit MCUs', 'Alex Rivera', 'Active', 65, 2, '2024-06-30'),
('IoT Gateway Prototype', 'Secure gateway for industrial IoT sensors', 'Sarah Chen', 'Delayed', 40, 1, '2024-08-15'),
('Automated Test Bench', 'Next-gen automated testing rig', 'Mike Ross', 'Completed', 100, 0, '2024-03-01'),
('Legacy System Migration', 'Migrating legacy 8-bit systems to 16-bit', 'Camille Cruz', 'Pending', 20, 3, '2024-11-10');

INSERT INTO issues (project_id, severity, title, status, assignee, created_at) VALUES
(1, 'Critical', 'Memory leak in main loop', 'In Progress', 'Dev Team A', '2024-05-10'),
(1, 'Low', 'UI glitch on boot', 'Open', 'UI Team', '2024-05-12'),
(2, 'High', 'Encryption handshake timeout', 'Open', 'Security Team', '2024-05-14'),
(3, 'Medium', 'Sensor calibration drift', 'Resolved', 'QA Team', '2024-02-20');

INSERT INTO test_cases (project_id, status, test_name, executed_at) VALUES
(1, 'Pass', 'Boot Sequence Check', '2024-05-14 18:00:00'),
(1, 'Fail', 'Memory Stress Test', '2024-05-14 18:30:00'),
(1, 'Pass', 'Peripheral IO Test', '2024-05-14 19:00:00'),
(2, 'Pass', 'Network Latency Test', '2024-05-13 22:00:00'),
(2, 'Pending', 'Security Protocol Check', '2024-05-13 23:00:00');

INSERT INTO reports (title, subtitle, report_date, generated_by, active_projects, total_issues, tests_passed) VALUES
('Executive KPI Summary', 'Microchip Philippines - Engineering Division', '2025-11-29', 'Eng. Alex Rivera', 1, 4, 3);
