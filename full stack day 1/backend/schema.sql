-- Run this script in MySQL Workbench to initialize the To Do App database and table.

CREATE DATABASE IF NOT EXISTS todo_app
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE todo_app;

CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed TINYINT(1) NOT NULL DEFAULT 0,
  priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  due_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional sample seed data (uncomment if you want starter rows)
-- INSERT INTO tasks (title, completed, priority, due_date) VALUES
--   ('Set up MySQL Workbench connection', 1, 'high', CURDATE()),
--   ('Review pending tasks and priorities', 0, 'medium', DATE_ADD(CURDATE(), INTERVAL 1 DAY));
