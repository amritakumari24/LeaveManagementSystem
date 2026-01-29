const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Subject = sequelize.define('Subject', {
  subject_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  subject_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  subject_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  department: {
    type: DataTypes.STRING(100)
  },
  semester: {
    type: DataTypes.INTEGER
  },
  description: {
    type: DataTypes.TEXT
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'subjects',
  timestamps: false
});

module.exports = Subject;
