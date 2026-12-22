const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const leaveController = require('../controllers/leaveController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Validation rules
const leaveRequestValidation = [
  body('start_date').isDate().withMessage('Valid start date is required'),
  body('end_date').isDate().withMessage('Valid end date is required'),
  body('reason').notEmpty().withMessage('Reason is required'),
  body('subjects_covered').isArray().withMessage('Subjects must be an array')
];

// All routes require authentication
router.use(authenticate);
router.use(authorize('student'));

// Routes
router.post('/', leaveRequestValidation, validate, leaveController.createLeaveRequest);
router.get('/', leaveController.getMyLeaveRequests);
router.get('/statistics', leaveController.getLeaveStatistics);
router.get('/:id', leaveController.getLeaveRequestById);
router.put('/:id', leaveRequestValidation, validate, leaveController.updateLeaveRequest);
router.delete('/:id', leaveController.deleteLeaveRequest);

module.exports = router;
