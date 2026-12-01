-- =====================================================================
-- STUDENT MANAGEMENT AND ACADEMIC PERFORMANCE SYSTEM
-- Consolidated MySQL assignment script
-- Compatible with MySQL 8.0+
-- Run the complete file in MySQL Workbench using an active MySQL connection.
-- The script only drops/recreates the database named student_academic_db.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS student_academic_db;
USE student_academic_db;

-- Reset only this assignment's tables. Foreign-key checks are disabled
-- temporarily so tables can be dropped in dependency-safe fashion.
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Marks;
DROP TABLE IF EXISTS Payments;
DROP TABLE IF EXISTS Enrollments;
DROP TABLE IF EXISTS Courses;
DROP TABLE IF EXISTS Faculty;
DROP TABLE IF EXISTS Students;
DROP TABLE IF EXISTS Departments;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. TABLE CREATION
CREATE TABLE Departments (
    department_id INT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    department_location VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE Students (
    student_id INT PRIMARY KEY,
    student_name VARCHAR(80) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    gender VARCHAR(10) NOT NULL,
    department_id INT NULL,
    admission_year YEAR NOT NULL,
    CONSTRAINT fk_students_department
        FOREIGN KEY (department_id) REFERENCES Departments(department_id)
) ENGINE=InnoDB;

-- reports_to_faculty_id makes the SELF JOIN meaningful.
CREATE TABLE Faculty (
    faculty_id INT PRIMARY KEY,
    faculty_name VARCHAR(80) NOT NULL,
    department_id INT NOT NULL,
    designation VARCHAR(50) NOT NULL,
    reports_to_faculty_id INT NULL,
    CONSTRAINT fk_faculty_department
        FOREIGN KEY (department_id) REFERENCES Departments(department_id),
    CONSTRAINT fk_faculty_manager
        FOREIGN KEY (reports_to_faculty_id) REFERENCES Faculty(faculty_id)
) ENGINE=InnoDB;

CREATE TABLE Courses (
    course_id INT PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    department_id INT NOT NULL,
    faculty_id INT NOT NULL,
    credits TINYINT UNSIGNED NOT NULL,
    CONSTRAINT fk_courses_department
        FOREIGN KEY (department_id) REFERENCES Departments(department_id),
    CONSTRAINT fk_courses_faculty
        FOREIGN KEY (faculty_id) REFERENCES Faculty(faculty_id),
    CONSTRAINT chk_course_credits CHECK (credits BETWEEN 1 AND 6)
) ENGINE=InnoDB;

CREATE TABLE Enrollments (
    enrollment_id INT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrollment_date DATE NOT NULL,
    semester TINYINT UNSIGNED NOT NULL,
    CONSTRAINT fk_enrollments_student
        FOREIGN KEY (student_id) REFERENCES Students(student_id),
    CONSTRAINT fk_enrollments_course
        FOREIGN KEY (course_id) REFERENCES Courses(course_id),
    CONSTRAINT uq_student_course_semester UNIQUE (student_id, course_id, semester),
    CONSTRAINT chk_enrollment_semester CHECK (semester BETWEEN 1 AND 8)
) ENGINE=InnoDB;

CREATE TABLE Marks (
    mark_id INT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    internal_marks DECIMAL(5,2) NOT NULL,
    external_marks DECIMAL(5,2) NOT NULL,
    total_marks DECIMAL(5,2) NOT NULL,
    CONSTRAINT fk_marks_student
        FOREIGN KEY (student_id) REFERENCES Students(student_id),
    CONSTRAINT fk_marks_course
        FOREIGN KEY (course_id) REFERENCES Courses(course_id),
    CONSTRAINT uq_marks_student_course UNIQUE (student_id, course_id),
    CONSTRAINT chk_marks_range CHECK (
        internal_marks BETWEEN 0 AND 40 AND
        external_marks BETWEEN 0 AND 60 AND
        total_marks BETWEEN 0 AND 100
    )
) ENGINE=InnoDB;

CREATE TABLE Payments (
    payment_id INT PRIMARY KEY,
    student_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_status ENUM('Paid','Pending','Failed') NOT NULL,
    CONSTRAINT fk_payments_student
        FOREIGN KEY (student_id) REFERENCES Students(student_id),
    CONSTRAINT chk_payment_amount CHECK (amount > 0)
) ENGINE=InnoDB;

-- 2. SAMPLE DATA INSERTION
INSERT INTO Departments (department_id, department_name, department_location) VALUES
(1, 'Computer Science and Engineering', 'Block A'),
(2, 'Electronics and Communication Engineering', 'Block B'),
(3, 'Information Technology', 'Block C'),
(4, 'Artificial Intelligence and Data Science', 'Block D'),
(5, 'Electrical and Electronics Engineering', 'Block E'),
(6, 'Mechanical Engineering', 'Block F'),
(7, 'Civil Engineering', 'Block G'),
(8, 'Biomedical Engineering', 'Block H'),
(9, 'Cyber Security', 'Block I'),
(10, 'Information Science', 'Block J');
INSERT INTO Students (student_id, student_name, email, gender, department_id, admission_year) VALUES
(1001, 'Ananya Raman', 'ananyaraman@student.example.edu', 'Female', 1, 2023),
(1002, 'Arjun Kumar', 'arjunkumar@student.example.edu', 'Male', 2, 2024),
(1003, 'Bhavya Srinivasan', 'bhavyasrinivasan@student.example.edu', 'Female', 3, 2025),
(1004, 'Charan Raj', 'charanraj@student.example.edu', 'Male', 4, 2026),
(1005, 'Deepika Nair', 'deepikanair@student.example.edu', 'Female', 5, 2023),
(1006, 'Dhanush Kumar', 'dhanushkumar@student.example.edu', 'Female', 6, 2024),
(1007, 'Divya Lakshmi', 'divyalakshmi@student.example.edu', 'Male', 7, 2025),
(1008, 'Gokul Krishnan', 'gokulkrishnan@student.example.edu', 'Female', 8, 2026),
(1009, 'Harini S', 'harinis@student.example.edu', 'Male', 1, 2023),
(1010, 'Hari Prasad', 'hariprasad@student.example.edu', 'Female', 2, 2024),
(1011, 'Indhu Priya', 'indhupriya@student.example.edu', 'Female', 3, 2025),
(1012, 'Jeeva Raj', 'jeevaraj@student.example.edu', 'Male', 4, 2026),
(1013, 'Karthik M', 'karthikm@student.example.edu', 'Female', 5, 2023),
(1014, 'Keerthana V', 'keerthanav@student.example.edu', 'Male', 6, 2024),
(1015, 'Kavin Raj', 'kavinraj@student.example.edu', 'Female', 7, 2025),
(1016, 'Lavanya R', 'lavanyar@student.example.edu', 'Female', 8, 2026),
(1017, 'Madhavan S', 'madhavans@student.example.edu', 'Male', 1, 2023),
(1018, 'Meena Kumari', 'meenakumari@student.example.edu', 'Female', 2, 2024),
(1019, 'Naveen Kumar', 'naveenkumar@student.example.edu', 'Male', 3, 2025),
(1020, 'Nithya S', 'nithyas@student.example.edu', 'Female', 4, 2026),
(1021, 'Pranav R', 'pranavr@student.example.edu', 'Female', 5, 2023),
(1022, 'Priya Dharshini', 'priyadharshini@student.example.edu', 'Male', 6, 2024),
(1023, 'Rahul S', 'rahuls@student.example.edu', 'Female', 7, 2025),
(1024, 'Rakshana M', 'rakshanam@student.example.edu', 'Male', 8, 2026),
(1025, 'Rithika P', 'rithikap@student.example.edu', 'Female', 1, 2023),
(1026, 'Rohit Kumar', 'rohitkumar@student.example.edu', 'Female', 2, 2024),
(1027, 'Sanjay V', 'sanjayv@student.example.edu', 'Male', 3, 2025),
(1028, 'Sathya Priya', 'sathyapriya@student.example.edu', 'Female', 4, 2026),
(1029, 'Shalini R', 'shalinir@student.example.edu', 'Male', 5, 2023),
(1030, 'Shivani K', 'shivanik@student.example.edu', 'Female', 6, 2024),
(1031, 'Sridhar M', 'sridharm@student.example.edu', 'Female', 7, 2025),
(1032, 'Subash K', 'subashk@student.example.edu', 'Male', 8, 2026),
(1033, 'Swetha R', 'swethar@student.example.edu', 'Female', 1, 2023),
(1034, 'Tamilselvan P', 'tamilselvanp@student.example.edu', 'Male', 2, 2024),
(1035, 'Tharun S', 'tharuns@student.example.edu', 'Female', 3, 2025),
(1036, 'Vaishnavi M', 'vaishnavim@student.example.edu', 'Female', 4, 2026),
(1037, 'Varun Kumar', 'varunkumar@student.example.edu', 'Male', 5, 2023),
(1038, 'Vignesh R', 'vigneshr@student.example.edu', 'Female', 6, 2024),
(1039, 'Yazhini S', 'yazhinis@student.example.edu', 'Male', 7, 2025),
(1040, 'Yogesh K', 'yogeshk@student.example.edu', 'Female', 8, 2026),
(1041, 'Abinaya T', 'abinayat@student.example.edu', 'Female', 1, 2023),
(1042, 'Aakash R', 'aakashr@student.example.edu', 'Male', 2, 2024),
(1043, 'Bharath S', 'bharaths@student.example.edu', 'Female', 3, 2025),
(1044, 'Chitra Devi', 'chitradevi@student.example.edu', 'Male', 4, 2026),
(1045, 'Dinesh K', 'dineshk@student.example.edu', 'Female', 5, 2023),
(1046, 'Ezhil Arasan', 'ezhilarasan@student.example.edu', 'Female', 6, 2024),
(1047, 'Farzana B', 'farzanab@student.example.edu', 'Male', 7, 2025),
(1048, 'Gowtham P', 'gowthamp@student.example.edu', 'Female', 8, 2026),
(1049, 'Hema Latha', 'hemalatha@student.example.edu', 'Male', 1, 2023),
(1050, 'Irfan A', 'irfana@student.example.edu', 'Female', NULL, 2024);
INSERT INTO Faculty (faculty_id, faculty_name, department_id, designation, reports_to_faculty_id) VALUES
(2001, 'Dr. Meera Krishnan', 1, 'Professor', NULL),
(2002, 'Prof. Suresh Babu', 2, 'Associate Professor', 2001),
(2003, 'Dr. Kavitha Raman', 3, 'Assistant Professor', 2001),
(2004, 'Mr. Arun Prakash', 4, 'Assistant Professor', 2001),
(2005, 'Dr. Nandhini S', 5, 'Professor', 2002),
(2006, 'Prof. Vijay Kumar', 6, 'Associate Professor', 2002),
(2007, 'Dr. Priyanka M', 7, 'Assistant Professor', 2003),
(2008, 'Mr. Senthil Raj', 8, 'Senior Lecturer', 2003);
INSERT INTO Courses (course_id, course_name, department_id, faculty_id, credits) VALUES
(3001, 'Data Structures', 1, 2001, 4),
(3002, 'Database Management Systems', 1, 2001, 4),
(3003, 'Computer Networks', 1, 2001, 3),
(3004, 'Digital Electronics', 2, 2002, 3),
(3005, 'Microprocessors', 2, 2002, 4),
(3006, 'Web Technology', 3, 2003, 3),
(3007, 'Software Engineering', 3, 2003, 3),
(3008, 'Machine Learning', 4, 2004, 4),
(3009, 'Deep Learning', 4, 2004, 4),
(3010, 'Data Visualization', 4, 2004, 3),
(3011, 'Circuit Theory', 5, 2005, 4),
(3012, 'Thermodynamics', 6, 2006, 4),
(3013, 'Structural Analysis', 7, 2007, 4),
(3014, 'Medical Instrumentation', 8, 2008, 3),
(3015, 'Python Programming', 1, 2001, 3);
INSERT INTO Enrollments (enrollment_id, student_id, course_id, enrollment_date, semester) VALUES
(4001, 1001, 3001, '2026-01-01', 1),
(4002, 1001, 3005, '2026-01-01', 1),
(4003, 1001, 3009, '2026-01-01', 1),
(4004, 1002, 3002, '2026-02-02', 2),
(4005, 1002, 3006, '2026-02-02', 2),
(4006, 1002, 3010, '2026-02-02', 2),
(4007, 1003, 3003, '2026-03-03', 1),
(4008, 1003, 3007, '2026-03-03', 1),
(4009, 1003, 3011, '2026-03-03', 1),
(4010, 1004, 3004, '2026-04-04', 2),
(4011, 1004, 3008, '2026-04-04', 2),
(4012, 1004, 3012, '2026-04-04', 2),
(4013, 1005, 3005, '2026-05-05', 1),
(4014, 1005, 3009, '2026-05-05', 1),
(4015, 1005, 3013, '2026-05-05', 1),
(4016, 1006, 3006, '2026-06-06', 2),
(4017, 1006, 3010, '2026-06-06', 2),
(4018, 1006, 3014, '2026-06-06', 2),
(4019, 1007, 3007, '2026-01-07', 1),
(4020, 1007, 3011, '2026-01-07', 1),
(4021, 1007, 3015, '2026-01-07', 1),
(4022, 1008, 3008, '2026-02-08', 2),
(4023, 1008, 3012, '2026-02-08', 2),
(4024, 1008, 3001, '2026-02-08', 2),
(4025, 1009, 3009, '2026-03-09', 1),
(4026, 1009, 3013, '2026-03-09', 1),
(4027, 1009, 3002, '2026-03-09', 1),
(4028, 1010, 3010, '2026-04-10', 2),
(4029, 1010, 3014, '2026-04-10', 2),
(4030, 1010, 3003, '2026-04-10', 2),
(4031, 1011, 3011, '2026-05-11', 1),
(4032, 1011, 3015, '2026-05-11', 1),
(4033, 1011, 3004, '2026-05-11', 1),
(4034, 1012, 3012, '2026-06-12', 2),
(4035, 1012, 3001, '2026-06-12', 2),
(4036, 1012, 3005, '2026-06-12', 2),
(4037, 1013, 3013, '2026-01-13', 1),
(4038, 1013, 3002, '2026-01-13', 1),
(4039, 1013, 3006, '2026-01-13', 1),
(4040, 1014, 3014, '2026-02-14', 2),
(4041, 1014, 3003, '2026-02-14', 2),
(4042, 1014, 3007, '2026-02-14', 2),
(4043, 1015, 3015, '2026-03-15', 1),
(4044, 1015, 3004, '2026-03-15', 1),
(4045, 1015, 3008, '2026-03-15', 1),
(4046, 1016, 3001, '2026-04-16', 2),
(4047, 1016, 3005, '2026-04-16', 2),
(4048, 1016, 3009, '2026-04-16', 2),
(4049, 1017, 3002, '2026-05-17', 1),
(4050, 1017, 3006, '2026-05-17', 1),
(4051, 1017, 3010, '2026-05-17', 1),
(4052, 1018, 3003, '2026-06-18', 2),
(4053, 1018, 3007, '2026-06-18', 2),
(4054, 1018, 3011, '2026-06-18', 2),
(4055, 1019, 3004, '2026-01-19', 1),
(4056, 1019, 3008, '2026-01-19', 1),
(4057, 1019, 3012, '2026-01-19', 1),
(4058, 1020, 3005, '2026-02-20', 2),
(4059, 1020, 3009, '2026-02-20', 2),
(4060, 1020, 3013, '2026-02-20', 2),
(4061, 1021, 3006, '2026-03-21', 1),
(4062, 1021, 3010, '2026-03-21', 1),
(4063, 1021, 3014, '2026-03-21', 1),
(4064, 1022, 3007, '2026-04-22', 2),
(4065, 1022, 3011, '2026-04-22', 2),
(4066, 1022, 3015, '2026-04-22', 2),
(4067, 1023, 3008, '2026-05-23', 1),
(4068, 1023, 3012, '2026-05-23', 1),
(4069, 1023, 3001, '2026-05-23', 1),
(4070, 1024, 3009, '2026-06-24', 2),
(4071, 1024, 3013, '2026-06-24', 2),
(4072, 1024, 3002, '2026-06-24', 2),
(4073, 1025, 3010, '2026-01-25', 1),
(4074, 1025, 3014, '2026-01-25', 1),
(4075, 1025, 3003, '2026-01-25', 1),
(4076, 1026, 3011, '2026-02-01', 2),
(4077, 1026, 3015, '2026-02-01', 2),
(4078, 1026, 3004, '2026-02-01', 2),
(4079, 1027, 3012, '2026-03-02', 1),
(4080, 1027, 3001, '2026-03-02', 1),
(4081, 1027, 3005, '2026-03-02', 1),
(4082, 1028, 3013, '2026-04-03', 2),
(4083, 1028, 3002, '2026-04-03', 2),
(4084, 1028, 3006, '2026-04-03', 2),
(4085, 1029, 3014, '2026-05-04', 1),
(4086, 1029, 3003, '2026-05-04', 1),
(4087, 1029, 3007, '2026-05-04', 1),
(4088, 1030, 3015, '2026-06-05', 2),
(4089, 1030, 3004, '2026-06-05', 2),
(4090, 1030, 3008, '2026-06-05', 2),
(4091, 1031, 3001, '2026-01-06', 1),
(4092, 1031, 3005, '2026-01-06', 1),
(4093, 1031, 3009, '2026-01-06', 1),
(4094, 1032, 3002, '2026-02-07', 2),
(4095, 1032, 3006, '2026-02-07', 2),
(4096, 1032, 3010, '2026-02-07', 2),
(4097, 1033, 3003, '2026-03-08', 1),
(4098, 1033, 3007, '2026-03-08', 1),
(4099, 1033, 3011, '2026-03-08', 1),
(4100, 1034, 3004, '2026-04-09', 2),
(4101, 1034, 3008, '2026-04-09', 2),
(4102, 1034, 3012, '2026-04-09', 2),
(4103, 1035, 3005, '2026-05-10', 1),
(4104, 1035, 3009, '2026-05-10', 1),
(4105, 1035, 3013, '2026-05-10', 1),
(4106, 1036, 3006, '2026-06-11', 2),
(4107, 1036, 3010, '2026-06-11', 2),
(4108, 1036, 3014, '2026-06-11', 2),
(4109, 1037, 3007, '2026-01-12', 1),
(4110, 1037, 3011, '2026-01-12', 1),
(4111, 1037, 3015, '2026-01-12', 1),
(4112, 1038, 3008, '2026-02-13', 2),
(4113, 1038, 3012, '2026-02-13', 2),
(4114, 1038, 3001, '2026-02-13', 2),
(4115, 1039, 3009, '2026-03-14', 1),
(4116, 1039, 3013, '2026-03-14', 1),
(4117, 1039, 3002, '2026-03-14', 1),
(4118, 1040, 3010, '2026-04-15', 2),
(4119, 1040, 3014, '2026-04-15', 2),
(4120, 1040, 3003, '2026-04-15', 2);
INSERT INTO Marks (mark_id, student_id, course_id, internal_marks, external_marks, total_marks) VALUES
(5001, 1001, 3001, 18, 32, 50),
(5002, 1001, 3005, 25, 43, 68),
(5003, 1001, 3009, 32, 54, 86),
(5004, 1002, 3002, 18, 60, 78),
(5005, 1002, 3006, 25, 60, 85),
(5006, 1002, 3010, 32, 60, 92),
(5007, 1003, 3003, 18, 35, 53),
(5008, 1003, 3007, 25, 46, 71),
(5009, 1003, 3011, 32, 57, 89),
(5010, 1004, 3004, 18, 60, 78),
(5011, 1004, 3008, 25, 60, 85),
(5012, 1004, 3012, 32, 60, 92),
(5013, 1005, 3005, 18, 38, 56),
(5014, 1005, 3009, 25, 49, 74),
(5015, 1005, 3013, 32, 60, 92),
(5016, 1006, 3006, 18, 60, 78),
(5017, 1006, 3010, 25, 60, 85),
(5018, 1006, 3014, 32, 60, 92),
(5019, 1007, 3007, 18, 41, 59),
(5020, 1007, 3011, 25, 52, 77),
(5021, 1007, 3015, 32, 60, 92),
(5022, 1008, 3008, 18, 60, 78),
(5023, 1008, 3012, 25, 60, 85),
(5024, 1008, 3001, 32, 33, 65),
(5025, 1009, 3009, 18, 44, 62),
(5026, 1009, 3013, 25, 55, 80),
(5027, 1009, 3002, 32, 60, 92),
(5028, 1010, 3010, 18, 60, 78),
(5029, 1010, 3014, 25, 60, 85),
(5030, 1010, 3003, 32, 36, 68),
(5031, 1011, 3011, 18, 47, 65),
(5032, 1011, 3015, 25, 58, 83),
(5033, 1011, 3004, 32, 60, 92),
(5034, 1012, 3012, 18, 60, 78),
(5035, 1012, 3001, 25, 60, 85),
(5036, 1012, 3005, 32, 39, 71),
(5037, 1013, 3013, 18, 50, 68),
(5038, 1013, 3002, 25, 60, 85),
(5039, 1013, 3006, 32, 60, 92),
(5040, 1014, 3014, 18, 60, 78),
(5041, 1014, 3003, 25, 60, 85),
(5042, 1014, 3007, 32, 42, 74),
(5043, 1015, 3015, 18, 53, 71),
(5044, 1015, 3004, 25, 60, 85),
(5045, 1015, 3008, 32, 60, 92),
(5046, 1016, 3001, 18, 60, 78),
(5047, 1016, 3005, 25, 34, 59),
(5048, 1016, 3009, 32, 45, 77),
(5049, 1017, 3002, 18, 56, 74),
(5050, 1017, 3006, 25, 60, 85),
(5051, 1017, 3010, 32, 60, 92),
(5052, 1018, 3003, 18, 60, 78),
(5053, 1018, 3007, 25, 37, 62),
(5054, 1018, 3011, 32, 48, 80),
(5055, 1019, 3004, 18, 59, 77),
(5056, 1019, 3008, 25, 60, 85),
(5057, 1019, 3012, 32, 60, 92),
(5058, 1020, 3005, 18, 60, 78),
(5059, 1020, 3009, 25, 40, 65),
(5060, 1020, 3013, 32, 51, 83),
(5061, 1021, 3006, 18, 60, 78),
(5062, 1021, 3010, 25, 60, 85),
(5063, 1021, 3014, 32, 60, 92),
(5064, 1022, 3007, 18, 32, 50),
(5065, 1022, 3011, 25, 43, 68),
(5066, 1022, 3015, 32, 54, 86),
(5067, 1023, 3008, 18, 60, 78),
(5068, 1023, 3012, 25, 60, 85),
(5069, 1023, 3001, 32, 60, 92),
(5070, 1024, 3009, 18, 35, 53),
(5071, 1024, 3013, 25, 46, 71),
(5072, 1024, 3002, 32, 57, 89),
(5073, 1025, 3010, 18, 60, 78),
(5074, 1025, 3014, 25, 60, 85),
(5075, 1025, 3003, 32, 60, 92),
(5076, 1026, 3011, 18, 38, 56),
(5077, 1026, 3015, 25, 49, 74),
(5078, 1026, 3004, 32, 60, 92),
(5079, 1027, 3012, 18, 60, 78),
(5080, 1027, 3001, 25, 60, 85),
(5081, 1027, 3005, 32, 60, 92),
(5082, 1028, 3013, 18, 41, 59),
(5083, 1028, 3002, 25, 52, 77),
(5084, 1028, 3006, 32, 60, 92),
(5085, 1029, 3014, 18, 60, 78),
(5086, 1029, 3003, 25, 60, 85),
(5087, 1029, 3007, 32, 33, 65),
(5088, 1030, 3015, 18, 44, 62),
(5089, 1030, 3004, 25, 55, 80),
(5090, 1030, 3008, 32, 60, 92),
(5091, 1031, 3001, 18, 60, 78),
(5092, 1031, 3005, 25, 60, 85),
(5093, 1031, 3009, 32, 36, 68),
(5094, 1032, 3002, 18, 47, 65),
(5095, 1032, 3006, 25, 58, 83),
(5096, 1032, 3010, 32, 60, 92),
(5097, 1033, 3003, 18, 60, 78),
(5098, 1033, 3007, 25, 60, 85),
(5099, 1033, 3011, 32, 39, 71),
(5100, 1034, 3004, 18, 50, 68),
(5101, 1034, 3008, 25, 60, 85),
(5102, 1034, 3012, 32, 60, 92),
(5103, 1035, 3005, 18, 60, 78),
(5104, 1035, 3009, 25, 60, 85),
(5105, 1035, 3013, 32, 42, 74),
(5106, 1036, 3006, 18, 53, 71),
(5107, 1036, 3010, 25, 60, 85),
(5108, 1036, 3014, 32, 60, 92),
(5109, 1037, 3007, 18, 60, 78),
(5110, 1037, 3011, 25, 34, 59),
(5111, 1037, 3015, 32, 45, 77),
(5112, 1038, 3008, 18, 56, 74),
(5113, 1038, 3012, 25, 60, 85),
(5114, 1038, 3001, 32, 60, 92),
(5115, 1039, 3009, 18, 60, 78),
(5116, 1039, 3013, 25, 37, 62),
(5117, 1039, 3002, 32, 48, 80),
(5118, 1040, 3010, 18, 59, 77),
(5119, 1040, 3014, 25, 60, 85),
(5120, 1040, 3003, 32, 60, 92);
INSERT INTO Payments (payment_id, student_id, amount, payment_date, payment_status) VALUES
(6001, 1001, 12500, '2026-01-01', 'Pending'),
(6002, 1002, 15000, '2026-02-02', 'Paid'),
(6003, 1003, 18000, '2026-03-03', 'Paid'),
(6004, 1004, 20000, '2026-04-04', 'Paid'),
(6005, 1005, 22500, '2026-05-05', 'Paid'),
(6006, 1006, 12500, '2026-06-06', 'Paid'),
(6007, 1007, 15000, '2026-07-07', 'Paid'),
(6008, 1008, 18000, '2026-08-08', 'Pending'),
(6009, 1009, 20000, '2026-09-09', 'Paid'),
(6010, 1010, 22500, '2026-10-10', 'Paid'),
(6011, 1011, 12500, '2026-01-11', 'Paid'),
(6012, 1012, 15000, '2026-02-12', 'Pending'),
(6013, 1013, 18000, '2026-03-13', 'Paid'),
(6014, 1014, 20000, '2026-04-14', 'Paid'),
(6015, 1015, 22500, '2026-05-15', 'Pending'),
(6016, 1016, 12500, '2026-06-16', 'Paid'),
(6017, 1017, 15000, '2026-07-17', 'Paid'),
(6018, 1018, 18000, '2026-08-18', 'Paid'),
(6019, 1019, 20000, '2026-09-19', 'Paid'),
(6020, 1020, 22500, '2026-10-20', 'Paid'),
(6021, 1021, 12500, '2026-01-21', 'Paid'),
(6022, 1022, 15000, '2026-02-22', 'Pending'),
(6023, 1023, 18000, '2026-03-23', 'Pending'),
(6024, 1024, 20000, '2026-04-24', 'Paid'),
(6025, 1025, 22500, '2026-05-25', 'Paid'),
(6026, 1026, 12500, '2026-06-01', 'Paid'),
(6027, 1027, 15000, '2026-07-02', 'Paid'),
(6028, 1028, 18000, '2026-08-03', 'Paid'),
(6029, 1029, 20000, '2026-09-04', 'Pending'),
(6030, 1030, 22500, '2026-10-05', 'Paid'),
(6031, 1031, 12500, '2026-01-06', 'Paid'),
(6032, 1032, 15000, '2026-02-07', 'Paid'),
(6033, 1033, 18000, '2026-03-08', 'Paid'),
(6034, 1034, 20000, '2026-04-09', 'Pending'),
(6035, 1035, 22500, '2026-05-10', 'Paid'),
(6036, 1036, 12500, '2026-06-11', 'Pending'),
(6037, 1037, 15000, '2026-07-12', 'Paid'),
(6038, 1038, 18000, '2026-08-13', 'Paid'),
(6039, 1039, 20000, '2026-09-14', 'Paid'),
(6040, 1040, 22500, '2026-10-15', 'Paid'),
(6041, 1041, 12500, '2026-01-16', 'Paid'),
(6042, 1042, 15000, '2026-02-17', 'Paid'),
(6043, 1043, 18000, '2026-03-18', 'Pending'),
(6044, 1044, 20000, '2026-04-19', 'Paid'),
(6045, 1045, 22500, '2026-05-20', 'Pending'),
(6046, 1003, 10000, '2026-11-15', 'Paid'),
(6047, 1008, 12500, '2026-11-15', 'Paid'),
(6048, 1013, 5000, '2026-11-15', 'Paid'),
(6049, 1018, 7500, '2026-11-15', 'Paid'),
(6050, 1023, 10000, '2026-11-15', 'Paid'),
(6051, 1028, 12500, '2026-11-15', 'Paid'),
(6052, 1033, 5000, '2026-11-15', 'Paid'),
(6053, 1038, 7500, '2026-11-15', 'Paid'),
(6054, 1043, 10000, '2026-11-15', 'Paid'),
(6055, 1045, 5000, '2026-11-15', 'Paid'),
(6056, 1001, 5000, '2026-11-15', 'Paid'),
(6057, 1011, 10000, '2026-11-15', 'Paid'),
(6058, 1021, 5000, '2026-11-15', 'Paid'),
(6059, 1031, 10000, '2026-11-15', 'Paid'),
(6060, 1041, 5000, '2026-11-15', 'Paid');

-- 3. BASIC SELECT QUERIES
-- Q1: Display all departments.
SELECT * FROM Departments;

-- Q2: Display student details.
SELECT student_id, student_name, email, gender, admission_year
FROM Students;

-- Q3: Display courses with credits of at least 4.
SELECT course_id, course_name, credits
FROM Courses
WHERE credits >= 4;

-- 4. ORIGINAL JOIN OPERATIONS (all seven retained from the reference project)

-- Q4 INNER JOIN: returns students who have a matching department.
SELECT s.student_id, s.student_name, d.department_name
FROM Students AS s
INNER JOIN Departments AS d
    ON s.department_id = d.department_id
ORDER BY s.student_id;

-- Q5 LEFT JOIN: keeps every student, including any without a department.
SELECT s.student_id, s.student_name, d.department_name
FROM Students AS s
LEFT JOIN Departments AS d
    ON s.department_id = d.department_id
ORDER BY s.student_id;

-- Q6 RIGHT JOIN: keeps every department, including departments with no students.
SELECT s.student_id, s.student_name, d.department_name
FROM Students AS s
RIGHT JOIN Departments AS d
    ON s.department_id = d.department_id
ORDER BY d.department_id, s.student_id;

-- Q7 FULL OUTER JOIN workaround: MySQL has no native FULL OUTER JOIN.
-- LEFT JOIN returns all students; RIGHT JOIN contributes unmatched departments.
-- UNION removes duplicate matched rows.
SELECT s.student_id, s.student_name, d.department_name
FROM Students AS s
LEFT JOIN Departments AS d
    ON s.department_id = d.department_id
UNION
SELECT s.student_id, s.student_name, d.department_name
FROM Students AS s
RIGHT JOIN Departments AS d
    ON s.department_id = d.department_id
ORDER BY student_id;

-- Q8 CROSS JOIN: every department is paired with every course (10 x 15 rows).
SELECT d.department_name, c.course_name
FROM Departments AS d
CROSS JOIN Courses AS c
ORDER BY d.department_id, c.course_id;

-- Q9 SELF JOIN: faculty members are paired with their reporting faculty member.
SELECT f.faculty_name AS Faculty_Member,
       m.faculty_name AS Reports_To
FROM Faculty AS f
LEFT JOIN Faculty AS m
    ON f.reports_to_faculty_id = m.faculty_id
ORDER BY f.faculty_id;

-- Q10 NATURAL JOIN: both tables share the column name department_id.
SELECT department_id, department_name, student_id, student_name
FROM Students
NATURAL JOIN Departments
ORDER BY department_id, student_id;

-- 5. AGGREGATE FUNCTIONS
-- Q11 COUNT: total students.
SELECT COUNT(*) AS total_students FROM Students;

-- Q12 COUNT + GROUP BY: student count in each department, including zero.
SELECT d.department_name, COUNT(s.student_id) AS student_count
FROM Departments d
LEFT JOIN Students s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name
ORDER BY d.department_id;

-- Q13 SUM: total amount collected from successful payments.
SELECT SUM(amount) AS total_paid_amount
FROM Payments
WHERE payment_status = 'Paid';

-- Q14 AVG: average marks by course.
SELECT c.course_name, ROUND(AVG(m.total_marks), 2) AS average_marks
FROM Courses c
JOIN Marks m ON c.course_id = m.course_id
GROUP BY c.course_id, c.course_name
ORDER BY c.course_id;

-- Q15 MAX: highest mark.
SELECT MAX(total_marks) AS highest_mark FROM Marks;

-- Q16 MIN: lowest mark.
SELECT MIN(total_marks) AS lowest_mark FROM Marks;

-- Q17 AVG: average payment amount.
SELECT ROUND(AVG(amount), 2) AS average_payment_amount FROM Payments;

-- Q18 COUNT: number of pending payment transactions.
SELECT COUNT(*) AS pending_payment_count
FROM Payments
WHERE payment_status = 'Pending';

-- 6. GROUP BY AND HAVING
-- Q19 Department-wise student strength.
SELECT d.department_name, COUNT(s.student_id) AS student_strength
FROM Departments d
LEFT JOIN Students s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name;

-- Q20 Course-wise enrollment count.
SELECT c.course_name, COUNT(e.enrollment_id) AS enrollment_count
FROM Courses c
LEFT JOIN Enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_name
ORDER BY enrollment_count DESC;

-- Q21 Average marks for each course.
SELECT c.course_name, ROUND(AVG(m.total_marks), 2) AS average_marks
FROM Courses c
LEFT JOIN Marks m ON c.course_id = m.course_id
GROUP BY c.course_id, c.course_name;

-- Q22 Total paid amount department-wise.
SELECT d.department_name, COALESCE(SUM(p.amount), 0) AS total_paid
FROM Departments d
LEFT JOIN Students s ON d.department_id = s.department_id
LEFT JOIN Payments p ON s.student_id = p.student_id AND p.payment_status = 'Paid'
GROUP BY d.department_id, d.department_name
ORDER BY total_paid DESC;

-- Q23 HAVING: departments with more than five students.
SELECT d.department_name, COUNT(s.student_id) AS student_count
FROM Departments d
JOIN Students s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(s.student_id) > 5;

-- Q24 HAVING: courses with more than five enrollments.
SELECT c.course_name, COUNT(e.enrollment_id) AS enrollment_count
FROM Courses c
JOIN Enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_name
HAVING COUNT(e.enrollment_id) > 5;

-- Q25 HAVING: departments whose average mark is above 70.
SELECT d.department_name, ROUND(AVG(m.total_marks), 2) AS average_marks
FROM Departments d
JOIN Students s ON d.department_id = s.department_id
JOIN Marks m ON s.student_id = m.student_id
GROUP BY d.department_id, d.department_name
HAVING AVG(m.total_marks) > 70;

-- Q26 HAVING: students whose combined payment transactions exceed 20000.
SELECT s.student_id, s.student_name, SUM(p.amount) AS total_payment
FROM Students s
JOIN Payments p ON s.student_id = p.student_id
GROUP BY s.student_id, s.student_name
HAVING SUM(p.amount) > 20000;

-- 7. ORDER BY
-- Q27 Students alphabetically.
SELECT student_id, student_name FROM Students ORDER BY student_name ASC;

-- Q28 Courses ranked by enrollment count (highest first).
SELECT c.course_name, COUNT(e.enrollment_id) AS enrollment_count
FROM Courses c
LEFT JOIN Enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_name
ORDER BY enrollment_count DESC, c.course_name;

-- Q29 Students in descending order of their average marks.
SELECT s.student_id, s.student_name, ROUND(AVG(m.total_marks), 2) AS average_marks
FROM Students s
JOIN Marks m ON s.student_id = m.student_id
GROUP BY s.student_id, s.student_name
ORDER BY average_marks DESC;

-- Q30 Departments ordered by student strength.
SELECT d.department_name, COUNT(s.student_id) AS student_strength
FROM Departments d
LEFT JOIN Students s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name
ORDER BY student_strength DESC, d.department_name;

-- 8. MULTIPLE-TABLE JOINS
-- Q31 Student names, department names, and enrolled course names.
SELECT s.student_name, d.department_name, c.course_name
FROM Students s
JOIN Departments d ON s.department_id = d.department_id
JOIN Enrollments e ON s.student_id = e.student_id
JOIN Courses c ON e.course_id = c.course_id
ORDER BY s.student_id, c.course_id;

-- Q32 Students, courses, and the faculty teaching each course.
SELECT s.student_name, c.course_name, f.faculty_name
FROM Students s
JOIN Enrollments e ON s.student_id = e.student_id
JOIN Courses c ON e.course_id = c.course_id
JOIN Faculty f ON c.faculty_id = f.faculty_id
ORDER BY s.student_id, c.course_id;

-- Q33 Students with marks in each course.
SELECT s.student_name, c.course_name, m.internal_marks,
       m.external_marks, m.total_marks
FROM Students s
JOIN Marks m ON s.student_id = m.student_id
JOIN Courses c ON m.course_id = c.course_id
ORDER BY s.student_id, c.course_id;

-- Q34 Student, department, and payment status.
SELECT s.student_name, d.department_name, p.amount, p.payment_status
FROM Students s
JOIN Departments d ON s.department_id = d.department_id
LEFT JOIN Payments p ON s.student_id = p.student_id
ORDER BY s.student_id, p.payment_id;

-- Q35 Course-wise student performance.
SELECT c.course_name, COUNT(m.mark_id) AS students_assessed,
       ROUND(AVG(m.total_marks), 2) AS average_marks,
       MAX(m.total_marks) AS highest_mark
FROM Courses c
LEFT JOIN Marks m ON c.course_id = m.course_id
GROUP BY c.course_id, c.course_name
ORDER BY average_marks DESC;

-- 9. SUBQUERIES
-- Q36 Students whose marks are above the overall average mark.
SELECT DISTINCT s.student_id, s.student_name
FROM Students s
JOIN Marks m ON s.student_id = m.student_id
WHERE m.total_marks > (SELECT AVG(total_marks) FROM Marks)
ORDER BY s.student_id;

-- Q37 Student(s) with the highest mark.
SELECT s.student_id, s.student_name, m.total_marks
FROM Students s
JOIN Marks m ON s.student_id = m.student_id
WHERE m.total_marks = (SELECT MAX(total_marks) FROM Marks);

-- Q38 Courses with enrollments above the average course enrollment.
SELECT c.course_id, c.course_name, COUNT(e.enrollment_id) AS enrollment_count
FROM Courses c
LEFT JOIN Enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_name
HAVING COUNT(e.enrollment_id) >
    (SELECT AVG(course_count)
     FROM (SELECT COUNT(e2.enrollment_id) AS course_count
           FROM Courses c2
           LEFT JOIN Enrollments e2 ON c2.course_id = e2.course_id
           GROUP BY c2.course_id) AS enrollment_summary);

-- Q39 Departments with more students than the average department strength.
SELECT d.department_id, d.department_name, COUNT(s.student_id) AS student_count
FROM Departments d
LEFT JOIN Students s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(s.student_id) >
    (SELECT AVG(department_count)
     FROM (SELECT COUNT(s2.student_id) AS department_count
           FROM Departments d2
           LEFT JOIN Students s2 ON d2.department_id = s2.department_id
           GROUP BY d2.department_id) AS department_summary);

-- Q40 Students who have not made any payment.
SELECT s.student_id, s.student_name
FROM Students s
WHERE NOT EXISTS (
    SELECT 1 FROM Payments p WHERE p.student_id = s.student_id
)
ORDER BY s.student_id;

-- 10. ADDITIONAL SQL OPERATIONS
-- Q41 DISTINCT: list unique admission years.
SELECT DISTINCT admission_year FROM Students ORDER BY admission_year;

-- Q42 IN: students belonging to selected departments.
SELECT student_name, department_id
FROM Students
WHERE department_id IN (1, 2, 4);

-- Q43 BETWEEN: payments within a selected amount range.
SELECT payment_id, student_id, amount
FROM Payments
WHERE amount BETWEEN 10000 AND 20000
ORDER BY amount;

-- Q44 LIKE: students whose names begin with 'A'.
SELECT student_id, student_name
FROM Students
WHERE student_name LIKE 'A%';

-- Q45 IS NULL: courses/students? Show students without a department assignment.
SELECT student_id, student_name
FROM Students
WHERE department_id IS NULL;

-- Q46 CASE: classify students based on average marks.
SELECT s.student_id, s.student_name, ROUND(AVG(m.total_marks), 2) AS average_marks,
       CASE
           WHEN AVG(m.total_marks) >= 85 THEN 'Excellent'
           WHEN AVG(m.total_marks) >= 70 THEN 'Good'
           WHEN AVG(m.total_marks) >= 50 THEN 'Average'
           ELSE 'Needs Improvement'
       END AS performance_category
FROM Students s
JOIN Marks m ON s.student_id = m.student_id
GROUP BY s.student_id, s.student_name
ORDER BY average_marks DESC;

-- Q47 LIMIT: display the five highest individual marks.
SELECT s.student_name, c.course_name, m.total_marks
FROM Marks m
JOIN Students s ON m.student_id = s.student_id
JOIN Courses c ON m.course_id = c.course_id
ORDER BY m.total_marks DESC
LIMIT 5;

-- Q48 Show students who currently have no course enrollment.
SELECT s.student_id, s.student_name
FROM Students s
LEFT JOIN Enrollments e ON s.student_id = e.student_id
WHERE e.enrollment_id IS NULL
ORDER BY s.student_id;

-- Q49 Dataset validation: row counts for each main table.
SELECT 'Departments' AS table_name, COUNT(*) AS record_count FROM Departments
UNION ALL SELECT 'Students', COUNT(*) FROM Students
UNION ALL SELECT 'Faculty', COUNT(*) FROM Faculty
UNION ALL SELECT 'Courses', COUNT(*) FROM Courses
UNION ALL SELECT 'Enrollments', COUNT(*) FROM Enrollments
UNION ALL SELECT 'Marks', COUNT(*) FROM Marks
UNION ALL SELECT 'Payments', COUNT(*) FROM Payments;

-- END OF ASSIGNMENT
