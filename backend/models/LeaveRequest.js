const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LeaveRequest = sequelize.define('LeaveRequest', {
  request_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'user_id'
    }
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  leave_type: {
    type: DataTypes.ENUM('sick', 'personal', 'emergency', 'other'),
    defaultValue: 'personal'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'test_assigned', 'test_completed', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  subjects_covered: {
    type: DataTypes.JSON,
    comment: 'Array of subjects covered during leave period'
  },
  test_score: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0
  },
  admin_remarks: {
    type: DataTypes.TEXT
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'leave_requests',
  timestamps: false
});

module.exports = LeaveRequest;
