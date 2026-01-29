const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TestQuestion = sequelize.define('TestQuestion', {
  question_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  type: {
    type: DataTypes.ENUM('mcq', 'coding'),
    allowNull: false
  },
  subject: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    defaultValue: 'medium'
  },
  question_text: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  question_data: {
    type: DataTypes.JSON,
    comment: 'Contains options for MCQ or test cases for coding'
  },
  correct_answer: {
    type: DataTypes.TEXT,
    comment: 'Correct option for MCQ or expected output for coding'
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'test_questions',
  timestamps: false
});

module.exports = TestQuestion;
