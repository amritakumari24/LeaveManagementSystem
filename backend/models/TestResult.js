const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TestResult = sequelize.define('TestResult', {
  result_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  request_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'leave_requests',
      key: 'request_id'
    }
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id'
    }
  },
  total_questions: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0
  },
  correct_answers: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('pass', 'fail', 'in_progress'),
    defaultValue: 'in_progress'
  },
  test_data: {
    type: DataTypes.JSON,
    comment: 'Contains questions and answers submitted'
  },
  started_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  completed_at: {
    type: DataTypes.DATE
  },
  time_taken: {
    type: DataTypes.INTEGER,
    comment: 'Time taken in seconds'
  },
  retry_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of times test has been retried'
  },
  last_attempt_at: {
    type: DataTypes.DATE,
    comment: 'Timestamp of the last test attempt'
  }
}, {
  tableName: 'test_results',
  timestamps: false
});

module.exports = TestResult;
