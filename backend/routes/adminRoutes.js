const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Leave management routes
router.get('/leaves', adminController.getAllLeaveRequests);
router.post('/leaves/:id/review', [
  body('action').isIn(['approve', 'reject']).withMessage('Invalid action')
], validate, adminController.reviewLeaveRequest);

// Dashboard routes
router.get('/dashboard/stats', adminController.getDashboardStats);

// Question management routes
router.post('/questions', [
  body('type').isIn(['mcq', 'coding']).withMessage('Invalid question type'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('question_text').notEmpty().withMessage('Question text is required')
], validate, adminController.addTestQuestion);
router.get('/questions', adminController.getAllQuestions);
router.delete('/questions/:id', adminController.deleteQuestion);

// Subject management routes
router.post('/subjects', [
  body('subject_name').notEmpty().withMessage('Subject name is required'),
  body('subject_code').notEmpty().withMessage('Subject code is required')
], validate, adminController.addSubject);
router.get('/subjects', adminController.getAllSubjects);

module.exports = router;
