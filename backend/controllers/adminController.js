const { LeaveRequest, TestResult, User, TestQuestion, Subject } = require('../models');
const { Op } = require('sequelize');

// Get all leave requests (admin view)
exports.getAllLeaveRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const whereClause = {};
    if (status) {
      whereClause.status = status;
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await LeaveRequest.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          attributes: ['user_id', 'name', 'email', 'enrollment_number', 'department']
        },
        {
          model: TestResult,
          attributes: ['score', 'status', 'completed_at']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        requests: rows
      }
    });
  } catch (error) {
    console.error('Get all leave requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get leave requests',
      error: error.message
    });
  }
};

// Approve or reject leave request
exports.reviewLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, admin_remarks } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "approve" or "reject"'
      });
    }

    const leaveRequest = await LeaveRequest.findByPk(id);
    
    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    if (leaveRequest.status !== 'test_completed') {
      return res.status(400).json({
        success: false,
        message: 'Leave request must have completed test before review'
      });
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';
    
    await leaveRequest.update({
      status: newStatus,
      admin_remarks
    });

    res.json({
      success: true,
      message: `Leave request ${newStatus} successfully`,
      data: leaveRequest
    });
  } catch (error) {
    console.error('Review leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to review leave request',
      error: error.message
    });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalRequests = await LeaveRequest.count();
    const pendingRequests = await LeaveRequest.count({ where: { status: 'pending' } });
    const approvedRequests = await LeaveRequest.count({ where: { status: 'approved' } });
    const rejectedRequests = await LeaveRequest.count({ where: { status: 'rejected' } });
    const totalStudents = await User.count({ where: { role: 'student' } });
    const totalQuestions = await TestQuestion.count();

    res.json({
      success: true,
      data: {
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
        totalStudents,
        totalQuestions
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard statistics',
      error: error.message
    });
  }
};

// Add new test question
exports.addTestQuestion = async (req, res) => {
  try {
    const { type, subject, difficulty, question_text, question_data, correct_answer, points } = req.body;

    const question = await TestQuestion.create({
      type,
      subject,
      difficulty,
      question_text,
      question_data,
      correct_answer,
      points: points || 1
    });

    res.status(201).json({
      success: true,
      message: 'Test question added successfully',
      data: question
    });
  } catch (error) {
    console.error('Add test question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add test question',
      error: error.message
    });
  }
};

// Get all test questions
exports.getAllQuestions = async (req, res) => {
  try {
    const { subject, type, difficulty } = req.query;
    
    const whereClause = {};
    if (subject) whereClause.subject = subject;
    if (type) whereClause.type = type;
    if (difficulty) whereClause.difficulty = difficulty;

    const questions = await TestQuestion.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    console.error('Get all questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get questions',
      error: error.message
    });
  }
};

// Delete test question
exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await TestQuestion.destroy({
      where: { question_id: id }
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    res.json({
      success: true,
      message: 'Question deleted successfully'
    });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete question',
      error: error.message
    });
  }
};

// Manage subjects
exports.addSubject = async (req, res) => {
  try {
    const { subject_name, subject_code, department, semester, description } = req.body;

    const subject = await Subject.create({
      subject_name,
      subject_code,
      department,
      semester,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Subject added successfully',
      data: subject
    });
  } catch (error) {
    console.error('Add subject error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add subject',
      error: error.message
    });
  }
};

exports.getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.findAll({
      order: [['subject_name', 'ASC']]
    });

    res.json({
      success: true,
      data: subjects
    });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get subjects',
      error: error.message
    });
  }
};

module.exports = exports;
