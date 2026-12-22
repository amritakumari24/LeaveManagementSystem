const { LeaveRequest, User, TestResult } = require('../models');
const { Op } = require('sequelize');

// Create new leave request
exports.createLeaveRequest = async (req, res) => {
  try {
    const { start_date, end_date, leave_type, reason, subjects_covered } = req.body;
    
    // Validate dates
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    
    if (startDate > endDate) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be before start date'
      });
    }

    // Create leave request
    const leaveRequest = await LeaveRequest.create({
      user_id: req.user.user_id,
      start_date,
      end_date,
      leave_type,
      reason,
      subjects_covered: subjects_covered || [],
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: leaveRequest
    });
  } catch (error) {
    console.error('Create leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create leave request',
      error: error.message
    });
  }
};

// Get all leave requests for current user
exports.getMyLeaveRequests = async (req, res) => {
  try {
    const leaveRequests = await LeaveRequest.findAll({
      where: { user_id: req.user.user_id },
      include: [{
        model: TestResult,
        attributes: ['score', 'status', 'completed_at']
      }],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: leaveRequests
    });
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get leave requests',
      error: error.message
    });
  }
};

// Get single leave request details
exports.getLeaveRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const leaveRequest = await LeaveRequest.findOne({
      where: { 
        request_id: id,
        user_id: req.user.user_id
      },
      include: [{
        model: TestResult,
        attributes: { exclude: ['test_data'] }
      }]
    });

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    res.json({
      success: true,
      data: leaveRequest
    });
  } catch (error) {
    console.error('Get leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get leave request',
      error: error.message
    });
  }
};

// Update leave request (only if status is pending)
exports.updateLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { start_date, end_date, leave_type, reason, subjects_covered } = req.body;

    const leaveRequest = await LeaveRequest.findOne({
      where: { 
        request_id: id,
        user_id: req.user.user_id,
        status: 'pending'
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found or cannot be updated'
      });
    }

    await leaveRequest.update({
      start_date,
      end_date,
      leave_type,
      reason,
      subjects_covered
    });

    res.json({
      success: true,
      message: 'Leave request updated successfully',
      data: leaveRequest
    });
  } catch (error) {
    console.error('Update leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update leave request',
      error: error.message
    });
  }
};

// Delete leave request (only if status is pending)
exports.deleteLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await LeaveRequest.destroy({
      where: { 
        request_id: id,
        user_id: req.user.user_id,
        status: 'pending'
      }
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found or cannot be deleted'
      });
    }

    res.json({
      success: true,
      message: 'Leave request deleted successfully'
    });
  } catch (error) {
    console.error('Delete leave request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete leave request',
      error: error.message
    });
  }
};

// Get leave statistics
exports.getLeaveStatistics = async (req, res) => {
  try {
    const total = await LeaveRequest.count({
      where: { user_id: req.user.user_id }
    });

    const approved = await LeaveRequest.count({
      where: { user_id: req.user.user_id, status: 'approved' }
    });

    const rejected = await LeaveRequest.count({
      where: { user_id: req.user.user_id, status: 'rejected' }
    });

    const pending = await LeaveRequest.count({
      where: { user_id: req.user.user_id, status: 'pending' }
    });

    res.json({
      success: true,
      data: {
        total,
        approved,
        rejected,
        pending
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get statistics',
      error: error.message
    });
  }
};
