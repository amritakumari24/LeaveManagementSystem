const bcrypt = require('bcrypt');
const models = require('./models');
const sequelize = require('./config/database');

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Sync database first
    await sequelize.sync({ force: false });
    console.log('✅ Database tables created');

    // Check if data already exists
    const userCount = await models.User.count();
    if (userCount > 0) {
      console.log('⚠️  Database already contains data. Skipping seed.');
      process.exit(0);
    }

    // Create admin user
    console.log('Creating admin user...');
    await models.User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password_hash: 'admin123',  // Will be hashed by beforeCreate hook
      role: 'admin',
      enrollment_number: 'ADM001',
      department: 'Administration',
      semester: 0
    });

    // Create student user
    console.log('Creating student user...');
    await models.User.create({
      name: 'John Doe',
      email: 'student@example.com',
      password_hash: 'student123',  // Will be hashed by beforeCreate hook
      role: 'student',
      enrollment_number: 'STU001',
      department: 'Computer Science',
      semester: 3
    });

    // Create subjects
    console.log('Creating subjects...');
    await models.Subject.bulkCreate([
      {
        subject_name: 'Data Structures',
        subject_code: 'CS201',
        department: 'Computer Science',
        semester: 3,
        description: 'Introduction to fundamental data structures'
      },
      {
        subject_name: 'Algorithms',
        subject_code: 'CS202',
        department: 'Computer Science',
        semester: 3,
        description: 'Analysis and design of algorithms'
      },
      {
        subject_name: 'Database Management',
        subject_code: 'CS203',
        department: 'Computer Science',
        semester: 3,
        description: 'Database systems and SQL'
      },
      {
        subject_name: 'Operating Systems',
        subject_code: 'CS204',
        department: 'Computer Science',
        semester: 4,
        description: 'OS concepts and implementation'
      },
      {
        subject_name: 'Computer Networks',
        subject_code: 'CS205',
        department: 'Computer Science',
        semester: 4,
        description: 'Network protocols and architecture'
      }
    ]);

    // Create test questions
    console.log('Creating test questions...');
    await models.TestQuestion.bulkCreate([
      // Data Structures Questions
      {
        type: 'mcq',
        subject: 'Data Structures',
        difficulty: 'easy',
        question_text: 'What is the time complexity of accessing an element in an array?',
        question_data: JSON.stringify({
          options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)']
        }),
        correct_answer: 'O(1)',
        points: 1
      },
      {
        type: 'mcq',
        subject: 'Data Structures',
        difficulty: 'medium',
        question_text: 'Which data structure is best suited for implementing a LIFO structure?',
        question_data: JSON.stringify({
          options: ['Queue', 'Stack', 'Array', 'Linked List']
        }),
        correct_answer: 'Stack',
        points: 2
      },
      {
        type: 'coding',
        subject: 'Data Structures',
        difficulty: 'hard',
        question_text: 'Write a function to reverse a linked list.',
        question_data: JSON.stringify({
          test_cases: [
            { input: '[1,2,3,4,5]', output: '[5,4,3,2,1]' },
            { input: '[1]', output: '[1]' }
          ]
        }),
        correct_answer: 'function reverseList(head) { let prev = null; let current = head; while (current) { let next = current.next; current.next = prev; prev = current; current = next; } return prev; }',
        points: 3
      },
      // Algorithms Questions
      {
        type: 'mcq',
        subject: 'Algorithms',
        difficulty: 'easy',
        question_text: 'Which sorting algorithm has the best average time complexity?',
        question_data: JSON.stringify({
          options: ['Bubble Sort', 'Quick Sort', 'Selection Sort', 'Insertion Sort']
        }),
        correct_answer: 'Quick Sort',
        points: 1
      },
      {
        type: 'mcq',
        subject: 'Algorithms',
        difficulty: 'medium',
        question_text: 'What is the space complexity of merge sort?',
        question_data: JSON.stringify({
          options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)']
        }),
        correct_answer: 'O(n)',
        points: 2
      },
      // Database Questions
      {
        type: 'mcq',
        subject: 'Database Management',
        difficulty: 'easy',
        question_text: 'What does SQL stand for?',
        question_data: JSON.stringify({
          options: ['Structured Query Language', 'Simple Question Language', 'Standard Query List', 'System Query Language']
        }),
        correct_answer: 'Structured Query Language',
        points: 1
      },
      {
        type: 'mcq',
        subject: 'Database Management',
        difficulty: 'medium',
        question_text: 'Which SQL command is used to retrieve data from a database?',
        question_data: JSON.stringify({
          options: ['GET', 'SELECT', 'RETRIEVE', 'FETCH']
        }),
        correct_answer: 'SELECT',
        points: 2
      },
      // Operating Systems Questions
      {
        type: 'mcq',
        subject: 'Operating Systems',
        difficulty: 'easy',
        question_text: 'What is the primary purpose of an operating system?',
        question_data: JSON.stringify({
          options: ['Compile programs', 'Manage hardware resources', 'Design software', 'Create databases']
        }),
        correct_answer: 'Manage hardware resources',
        points: 1
      },
      {
        type: 'mcq',
        subject: 'Operating Systems',
        difficulty: 'medium',
        question_text: 'Which scheduling algorithm may cause starvation?',
        question_data: JSON.stringify({
          options: ['Round Robin', 'FCFS', 'Priority Scheduling', 'Shortest Job First']
        }),
        correct_answer: 'Priority Scheduling',
        points: 2
      },
      // Computer Networks Questions
      {
        type: 'mcq',
        subject: 'Computer Networks',
        difficulty: 'easy',
        question_text: 'What does HTTP stand for?',
        question_data: JSON.stringify({
          options: ['HyperText Transfer Protocol', 'High Transfer Text Protocol', 'HyperText Transmission Protocol', 'High Text Transfer Protocol']
        }),
        correct_answer: 'HyperText Transfer Protocol',
        points: 1
      },
      {
        type: 'mcq',
        subject: 'Computer Networks',
        difficulty: 'medium',
        question_text: 'Which layer of the OSI model handles routing?',
        question_data: JSON.stringify({
          options: ['Physical', 'Data Link', 'Network', 'Transport']
        }),
        correct_answer: 'Network',
        points: 2
      }
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Student: student@example.com / student123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
