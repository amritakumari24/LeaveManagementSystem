-- Advanced Test-Based Leave Management System Database Schema
-- Database: leave_management

CREATE DATABASE IF NOT EXISTS leave_management;
USE leave_management;

-- Users Table
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
    enrollment_number VARCHAR(50) UNIQUE,
    department VARCHAR(100),
    semester INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Leave Requests Table
CREATE TABLE leave_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type ENUM('sick', 'personal', 'emergency', 'other') DEFAULT 'personal',
    reason TEXT NOT NULL,
    status ENUM('pending', 'test_assigned', 'test_completed', 'approved', 'rejected') DEFAULT 'pending',
    subjects_covered JSON COMMENT 'Array of subjects covered during leave period',
    test_score DECIMAL(5, 2) DEFAULT 0,
    admin_remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Test Questions Table
CREATE TABLE test_questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('mcq', 'coding') NOT NULL,
    subject VARCHAR(100) NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    question_text TEXT NOT NULL,
    question_data JSON COMMENT 'Contains options for MCQ or test cases for coding',
    correct_answer TEXT COMMENT 'Correct option for MCQ or expected output for coding',
    points INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_subject (subject),
    INDEX idx_type (type),
    INDEX idx_difficulty (difficulty)
);

-- Test Results Table
CREATE TABLE test_results (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT NOT NULL,
    user_id INT NOT NULL,
    total_questions INT NOT NULL,
    correct_answers INT DEFAULT 0,
    score DECIMAL(5, 2) NOT NULL,
    status ENUM('pass', 'fail') NOT NULL,
    test_data JSON COMMENT 'Contains questions and answers submitted',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    time_taken INT COMMENT 'Time taken in seconds',
    FOREIGN KEY (request_id) REFERENCES leave_requests(request_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_request_id (request_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);

-- Subjects Table
CREATE TABLE subjects (
    subject_id INT AUTO_INCREMENT PRIMARY KEY,
    subject_name VARCHAR(100) NOT NULL UNIQUE,
    subject_code VARCHAR(20) NOT NULL UNIQUE,
    department VARCHAR(100),
    semester INT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_subject_code (subject_code)
);

-- Insert Sample Admin User
INSERT INTO users (name, email, password_hash, role, enrollment_number, department, semester) VALUES
('Admin User', 'admin@example.com', '$2b$10$rKZJxz9mQXWJE3h1nVZ5qOrjJ5g8YvZ5R1XHX8vYyX9wYvZ5R1XHX', 'admin', 'ADMIN001', 'Administration', NULL);

-- Insert Sample Subjects
INSERT INTO subjects (subject_name, subject_code, department, semester, description) VALUES
('Data Structures', 'CS201', 'Computer Science', 3, 'Introduction to fundamental data structures'),
('Database Management Systems', 'CS301', 'Computer Science', 5, 'Relational database concepts and SQL'),
('Web Development', 'CS302', 'Computer Science', 5, 'Full stack web development'),
('Operating Systems', 'CS303', 'Computer Science', 5, 'OS concepts and process management'),
('Computer Networks', 'CS401', 'Computer Science', 7, 'Network protocols and architecture');

-- Insert Sample MCQ Questions
INSERT INTO test_questions (type, subject, difficulty, question_text, question_data, correct_answer, points) VALUES
('mcq', 'Data Structures', 'easy', 'Which data structure uses LIFO (Last In First Out) principle?', 
 '{"options": ["Queue", "Stack", "Array", "Linked List"]}', 'Stack', 1),
 
('mcq', 'Data Structures', 'medium', 'What is the time complexity of binary search?', 
 '{"options": ["O(n)", "O(log n)", "O(n^2)", "O(1)"]}', 'O(log n)', 1),
 
('mcq', 'Database Management Systems', 'easy', 'Which SQL command is used to retrieve data from a database?', 
 '{"options": ["GET", "SELECT", "FETCH", "RETRIEVE"]}', 'SELECT', 1),
 
('mcq', 'Web Development', 'medium', 'What does REST stand for?', 
 '{"options": ["Remote Execution Standard Transfer", "Representational State Transfer", "Resource Execution State Transfer", "Remote State Transfer"]}', 'Representational State Transfer', 1),
 
('mcq', 'Operating Systems', 'medium', 'Which scheduling algorithm can cause starvation?', 
 '{"options": ["Round Robin", "FCFS", "Priority Scheduling", "SJF"]}', 'Priority Scheduling', 1);

-- Insert Sample Coding Questions
INSERT INTO test_questions (type, subject, difficulty, question_text, question_data, correct_answer, points) VALUES
('coding', 'Data Structures', 'medium', 'Write a function to reverse a linked list.', 
 '{"test_cases": [{"input": "1->2->3->4->5", "output": "5->4->3->2->1"}], "language": "any"}', 
 'function reverseList(head) { /* implementation */ }', 2),
 
('coding', 'Web Development', 'easy', 'Create a function that validates an email address using regex.', 
 '{"test_cases": [{"input": "test@example.com", "output": "true"}, {"input": "invalid.email", "output": "false"}], "language": "javascript"}', 
 'function validateEmail(email) { /* implementation */ }', 2);

-- Create Views for Analytics
CREATE VIEW leave_statistics AS
SELECT 
    u.department,
    COUNT(lr.request_id) as total_requests,
    SUM(CASE WHEN lr.status = 'approved' THEN 1 ELSE 0 END) as approved_count,
    SUM(CASE WHEN lr.status = 'rejected' THEN 1 ELSE 0 END) as rejected_count,
    AVG(lr.test_score) as avg_test_score
FROM leave_requests lr
JOIN users u ON lr.user_id = u.user_id
GROUP BY u.department;

CREATE VIEW student_performance AS
SELECT 
    u.user_id,
    u.name,
    u.enrollment_number,
    COUNT(lr.request_id) as total_requests,
    AVG(lr.test_score) as avg_score,
    SUM(CASE WHEN lr.status = 'approved' THEN 1 ELSE 0 END) as approved_count
FROM users u
LEFT JOIN leave_requests lr ON u.user_id = lr.user_id
WHERE u.role = 'student'
GROUP BY u.user_id, u.name, u.enrollment_number;
