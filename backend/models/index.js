const sequelize = require('../config/database');
const User = require('./User');
const LeaveRequest = require('./LeaveRequest');
const TestQuestion = require('./TestQuestion');
const TestResult = require('./TestResult');
const Subject = require('./Subject');

// Define relationships
User.hasMany(LeaveRequest, { foreignKey: 'user_id' });
LeaveRequest.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(TestResult, { foreignKey: 'user_id' });
TestResult.belongsTo(User, { foreignKey: 'user_id' });

LeaveRequest.hasOne(TestResult, { foreignKey: 'request_id' });
TestResult.belongsTo(LeaveRequest, { foreignKey: 'request_id' });

module.exports = {
  sequelize,
  User,
  LeaveRequest,
  TestQuestion,
  TestResult,
  Subject
};
