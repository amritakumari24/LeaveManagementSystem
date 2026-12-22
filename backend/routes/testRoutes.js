const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const testController = require('../controllers/testController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Validation rules
const submitTestValidation = [
  body('answers').isArray().withMessage('Answers must be an array'),
  body('time_taken').isInt().withMessage('Time taken must be an integer')
];

const aiQuestionValidation = [
  body('subject').notEmpty().withMessage('Subject is required'),
  body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
  body('type').isIn(['mcq', 'coding']).withMessage('Type must be mcq or coding')
];

const chatbotValidation = [
  body('question').notEmpty().withMessage('Question is required')
];

// All routes require authentication and student role
router.use(authenticate);
router.use(authorize('student'));

// Routes
router.get('/generate/:request_id', testController.generateTest);
router.post('/submit/:request_id', submitTestValidation, validate, testController.submitTest);
router.get('/result/:request_id', testController.getTestResult);
router.get('/retry-eligibility/:request_id', testController.checkRetryEligibility);

// AI-powered routes
router.post('/ai/generate-question', aiQuestionValidation, validate, testController.generateAIQuestion);
router.post('/ai/chatbot', chatbotValidation, validate, testController.chatbot);
router.get('/ai/adaptive-difficulty', testController.getAdaptiveDifficulty);
router.get('/ai/study-recommendations', testController.getStudyRecommendations);

module.exports = router;
