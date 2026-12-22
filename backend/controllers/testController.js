const { TestQuestion, TestResult, LeaveRequest } = require('../models');
const { Op } = require('sequelize');
const aiService = require('../services/aiService');

// Generate test for a leave request
exports.generateTest = async (req, res) => {
  try {
    const { request_id } = req.params;

    // Verify leave request belongs to user
    const leaveRequest = await LeaveRequest.findOne({
      where: {
        request_id,
        user_id: req.user.user_id,
        status: { [Op.in]: ['pending', 'test_assigned', 'test_completed'] }
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found or already processed'
      });
    }

    // Check if there's a failed test result that needs cooldown
    const existingResult = await TestResult.findOne({
      where: { 
        request_id,
        status: 'fail'
      },
      order: [['last_attempt_at', 'DESC']]
    });

    if (existingResult && existingResult.last_attempt_at) {
      const hoursSinceLastAttempt = (Date.now() - new Date(existingResult.last_attempt_at)) / (1000 * 60 * 60);
      if (hoursSinceLastAttempt < 24) {
        const hoursRemaining = Math.ceil(24 - hoursSinceLastAttempt);
        return res.status(429).json({
          success: false,
          message: `You must wait ${hoursRemaining} hours before retrying the test`,
          retryAfter: 24 - hoursSinceLastAttempt,
          canRetry: false
        });
      }
    }

    // If test already generated, return existing test
    if (leaveRequest.status === 'test_assigned') {
      const currentTest = await TestResult.findOne({
        where: { 
          request_id,
          status: 'in_progress'
        }
      });

      if (currentTest && currentTest.test_data) {
        const testData = typeof currentTest.test_data === 'string'
          ? JSON.parse(currentTest.test_data)
          : currentTest.test_data;
        return res.json({
          success: true,
          message: 'Test retrieved successfully',
          data: {
            request_id,
            total_questions: testData.questions.length,
            questions: testData.questions,
            time_limit: testData.questions.length * 3
          }
        });
      }
    }

    const subjects = leaveRequest.subjects_covered || [];
    if (subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No subjects specified for test generation'
      });
    }

    // Calculate number of days
    const startDate = new Date(leaveRequest.start_date);
    const endDate = new Date(leaveRequest.end_date);
    const leaveDays = Math.floor((Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()) -
      Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())) / (1000 * 60 * 60 * 24)) + 1;

    // Determine number of questions based on leave duration and subjects
    // Formula: 2-3 questions per subject per day, max 5 per subject
    const questionsPerSubject = Math.min(Math.ceil(leaveDays / subjects.length) * 2, 5);

    // Fetch questions for each subject
    const testQuestions = [];
    const subjectsWithoutQuestions = [];
    
    for (const subject of subjects) {
      // Get MCQ questions for this subject (70% of total)
      const mcqCount = Math.ceil(questionsPerSubject * 0.7);
      const allMcqQuestions = await TestQuestion.findAll({
        where: {
          subject,
          type: 'mcq'
        }
      });
      
      // Check if questions exist for this subject
      if (allMcqQuestions.length === 0) {
        subjectsWithoutQuestions.push(subject);
        continue;
      }

      // Randomly select MCQ questions
      const selectedMcq = [];
      const mcqIndices = [];
      while (selectedMcq.length < Math.min(mcqCount, allMcqQuestions.length)) {
        const randomIndex = Math.floor(Math.random() * allMcqQuestions.length);
        if (!mcqIndices.includes(randomIndex)) {
          mcqIndices.push(randomIndex);
          selectedMcq.push(allMcqQuestions[randomIndex]);
        }
      }

      // Get coding questions for this subject (30% of total)
      const codingCount = Math.floor(questionsPerSubject * 0.3);
      const allCodingQuestions = await TestQuestion.findAll({
        where: {
          subject,
          type: 'coding'
        }
      });

      // Randomly select coding questions
      const selectedCoding = [];
      const codingIndices = [];
      while (selectedCoding.length < Math.min(codingCount, allCodingQuestions.length)) {
        const randomIndex = Math.floor(Math.random() * allCodingQuestions.length);
        if (!codingIndices.includes(randomIndex)) {
          codingIndices.push(randomIndex);
          selectedCoding.push(allCodingQuestions[randomIndex]);
        }
      }

      testQuestions.push(...selectedMcq, ...selectedCoding);
    }

    // Check if we have enough questions
    if (testQuestions.length === 0) {
      const errorMessage = subjectsWithoutQuestions.length > 0
        ? `No test questions available for: ${subjectsWithoutQuestions.join(', ')}. Available subjects are: Data Structures, Algorithms, Database Management, Operating Systems, Computer Networks.`
        : 'No questions available for the selected subjects';
      
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    // Update leave request status
    await leaveRequest.update({ status: 'test_assigned' });

    // Format questions (hide correct answers)
    const formattedQuestions = testQuestions.map(q => ({
      question_id: q.question_id,
      type: q.type,
      subject: q.subject,
      difficulty: q.difficulty,
      question_text: q.question_text,
      question_data: q.question_data,
      points: q.points
    }));

    // Save test data to TestResult for later retrieval
    const testPayload = JSON.stringify({
      questions: formattedQuestions,
      total_questions: formattedQuestions.length
    });
    const previousAttempt = await TestResult.findOne({
      where: { request_id, status: 'fail' },
      order: [['last_attempt_at', 'DESC']]
    });
    if (previousAttempt) {
      await previousAttempt.update({
        total_questions: formattedQuestions.length,
        correct_answers: 0,
        score: 0,
        status: 'in_progress',
        test_data: testPayload,
        started_at: new Date()
      });
    } else {
      await TestResult.create({
        request_id,
        user_id: req.user.user_id,
        total_questions: formattedQuestions.length,
        correct_answers: 0,
        score: 0,
        status: 'in_progress',
        test_data: testPayload
      });
    }

    res.json({
      success: true,
      message: 'Test generated successfully',
      data: {
        request_id,
        total_questions: formattedQuestions.length,
        questions: formattedQuestions,
        time_limit: formattedQuestions.length * 3 // 3 minutes per question
      }
    });
  } catch (error) {
    console.error('Generate test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate test',
      error: error.message
    });
  }
};

// Generate AI-powered test question
exports.generateAIQuestion = async (req, res) => {
  try {
    const { subject, difficulty, type } = req.body;

    if (!subject || !difficulty || !type) {
      return res.status(400).json({
        success: false,
        message: 'Subject, difficulty, and type are required'
      });
    }

    const result = await aiService.generateAIQuestion(subject, difficulty, type);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate AI question',
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'AI question generated successfully',
      data: result.question,
      ai_generated: true
    });
  } catch (error) {
    console.error('Generate AI question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI question',
      error: error.message
    });
  }
};

// Submit test answers
exports.submitTest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const { answers, time_taken } = req.body;

    const leaveRequest = await LeaveRequest.findOne({
      where: {
        request_id,
        user_id: req.user.user_id,
        status: { [Op.in]: ['test_assigned', 'test_completed'] }
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Test not found or already submitted'
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Answers must be an array' });
    }
    const activeAttempt = await TestResult.findOne({ where: { request_id, status: 'in_progress' } });
    if (!activeAttempt) {
      return res.status(400).json({ success: false, message: 'No active test attempt found' });
    }

    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    const aiEvaluations = [];

    // Evaluate answers
    for (const answer of answers) {
      const question = await TestQuestion.findByPk(answer.question_id);
      if (!question) continue;

      totalPoints += question.points;

      if (question.type === 'mcq') {
        // Direct comparison for MCQ
        if (answer.selected_option === question.correct_answer) {
          correctAnswers++;
          earnedPoints += question.points;
        }
      } else if (question.type === 'coding') {
        // Use AI-powered code evaluation
        const questionData = typeof question.question_data === 'string'
          ? JSON.parse(question.question_data)
          : question.question_data;
        try {
          const aiEval = await aiService.evaluateCodeWithAI(
            answer.code,
            question.question_text,
            questionData?.test_cases
          );

          if (aiEval.success && aiEval.evaluation) {
            const evaluation = aiEval.evaluation;
            const codeScore = (evaluation.score / 100) * question.points;
            
            if (evaluation.passes_tests) {
              correctAnswers++;
            }
            
            earnedPoints += codeScore;
            
            aiEvaluations.push({
              question_id: question.question_id,
              ai_feedback: evaluation.feedback,
              strengths: evaluation.strengths,
              improvements: evaluation.improvements,
              score: evaluation.score,
              passes_tests: evaluation.passes_tests
            });
          } else {
            // Fallback to simple evaluation
            const isCorrect = await evaluateCodingAnswer(
              answer.code,
              questionData?.test_cases
            );
            if (isCorrect) {
              correctAnswers++;
              earnedPoints += question.points;
            }
          }
        } catch (error) {
          console.error('AI evaluation error:', error);
          // Fallback to simple evaluation
          const isCorrect = await evaluateCodingAnswer(
            answer.code,
            questionData?.test_cases
          );
          if (isCorrect) {
            correctAnswers++;
            earnedPoints += question.points;
          }
        }
      }
    }

    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;
    const passPercentage = parseFloat(process.env.MCQ_PASS_PERCENTAGE) || 60;
    const status = score >= passPercentage ? 'pass' : 'fail';

    // Update existing test result
    const testResult = activeAttempt;

    if (testResult) {
      // Increment retry count if this is a retry (previous failed attempt exists)
      const previousFailedAttempts = await TestResult.count({
        where: { 
          request_id,
          status: 'fail',
          result_id: { [Op.ne]: testResult.result_id }
        }
      });

      await testResult.update({
        total_questions: answers.length,
        correct_answers: correctAnswers,
        score,
        status,
        test_data: JSON.stringify({ answers, ai_evaluations: aiEvaluations }),
        completed_at: new Date(),
        time_taken,
        retry_count: previousFailedAttempts,
        last_attempt_at: new Date()
      });
    } else {
      // Fallback: create new if not found
      await TestResult.create({
        request_id,
        user_id: req.user.user_id,
        total_questions: answers.length,
        correct_answers: correctAnswers,
        score,
        status,
        test_data: JSON.stringify({ answers, ai_evaluations: aiEvaluations }),
        completed_at: new Date(),
        time_taken,
        retry_count: 0,
        last_attempt_at: new Date()
      });
    }

    // Update leave request
    await leaveRequest.update({
      status: 'test_completed',
      test_score: score
    });

    res.json({
      success: true,
      message: 'Test submitted successfully',
      data: {
        score,
        status,
        correct_answers: correctAnswers,
        total_questions: answers.length,
        pass_percentage: passPercentage
      }
    });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit test',
      error: error.message
    });
  }
};

// Get test result
exports.getTestResult = async (req, res) => {
  try {
    const { request_id } = req.params;

    const testResult = await TestResult.findOne({
      where: {
        request_id,
        user_id: req.user.user_id
      },
      include: [{
        model: LeaveRequest,
        attributes: ['start_date', 'end_date', 'status']
      }]
    });

    if (!testResult) {
      return res.status(404).json({
        success: false,
        message: 'Test result not found'
      });
    }

    res.json({
      success: true,
      data: testResult
    });
  } catch (error) {
    console.error('Get test result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get test result',
      error: error.message
    });
  }
};

// AI Chatbot Assistant
exports.chatbot = async (req, res) => {
  try {
    const { question, context } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Question is required'
      });
    }

    const result = await aiService.chatbotAssistant(question, context || '');

    res.json({
      success: result.success,
      message: result.success ? 'Response generated' : 'Failed to generate response',
      response: result.response,
      ai_assistant: result.ai_assistant
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      success: false,
      message: 'Chatbot service unavailable',
      error: error.message
    });
  }
};

// Get adaptive difficulty recommendation
exports.getAdaptiveDifficulty = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { subject } = req.query;

    // Get user's previous test scores
    const previousTests = await TestResult.findAll({
      where: { user_id: userId },
      order: [['completed_at', 'DESC']],
      limit: 10
    });

    const scores = previousTests.map(test => parseFloat(test.score));

    const difficulty = await aiService.adaptiveDifficultyAI(scores, subject || 'general');

    res.json({
      success: true,
      recommended_difficulty: difficulty,
      based_on_tests: scores.length,
      average_score: scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0,
      ai_powered: true
    });
  } catch (error) {
    console.error('Adaptive difficulty error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate adaptive difficulty',
      error: error.message
    });
  }
};

// Get personalized study recommendations
exports.getStudyRecommendations = async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Fetch user's test history
    const testResults = await TestResult.findAll({
      where: { user_id: userId },
      include: [{
        model: LeaveRequest,
        attributes: ['subjects_covered']
      }],
      order: [['completed_at', 'DESC']],
      limit: 10
    });

    // Analyze performance by subject
    const subjectScores = {};
    testResults.forEach(test => {
      const subjects = test.LeaveRequest?.subjects_covered || [];
      subjects.forEach(subject => {
        if (!subjectScores[subject]) {
          subjectScores[subject] = [];
        }
        subjectScores[subject].push(parseFloat(test.score));
      });
    });

    // Identify weak and strong subjects
    const weakSubjects = [];
    const strongSubjects = [];
    
    Object.keys(subjectScores).forEach(subject => {
      const scores = subjectScores[subject];
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      
      if (avg < 70) {
        weakSubjects.push(subject);
      } else if (avg >= 85) {
        strongSubjects.push(subject);
      }
    });

    const recentScores = testResults.slice(0, 5).map(t => parseFloat(t.score));

    const recommendations = await aiService.generateStudyRecommendations({
      weakSubjects,
      strongSubjects,
      recentScores,
      upcomingLeave: { days: 0 }
    });

    res.json({
      success: true,
      data: {
        ...recommendations,
        weak_subjects: weakSubjects,
        strong_subjects: strongSubjects,
        recent_performance: recentScores
      },
      ai_powered: true
    });
  } catch (error) {
    console.error('Study recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate study recommendations',
      error: error.message
    });
  }
};

// Check retry eligibility for a failed test
exports.checkRetryEligibility = async (req, res) => {
  try {
    const { request_id } = req.params;

    // Verify leave request belongs to user
    const leaveRequest = await LeaveRequest.findOne({
      where: {
        request_id,
        user_id: req.user.user_id
      }
    });

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found'
      });
    }

    // Get the most recent test result
    const testResult = await TestResult.findOne({
      where: { request_id },
      order: [['last_attempt_at', 'DESC']]
    });

    if (!testResult) {
      return res.json({
        success: true,
        data: {
          canRetry: true,
          isFirstAttempt: true,
          message: 'No previous test attempts'
        }
      });
    }

    // If passed, no retry needed
    if (testResult.status === 'pass') {
      return res.json({
        success: true,
        data: {
          canRetry: false,
          hasPassed: true,
          message: 'Test already passed'
        }
      });
    }

    // Check cooldown period for failed tests
    if (testResult.status === 'fail' && testResult.last_attempt_at) {
      const hoursSinceLastAttempt = (Date.now() - new Date(testResult.last_attempt_at)) / (1000 * 60 * 60);
      const canRetry = hoursSinceLastAttempt >= 24;
      const hoursRemaining = canRetry ? 0 : Math.ceil(24 - hoursSinceLastAttempt);

      return res.json({
        success: true,
        data: {
          canRetry,
          retryCount: testResult.retry_count || 0,
          lastAttemptAt: testResult.last_attempt_at,
          hoursRemaining,
          message: canRetry 
            ? 'You can retry the test now' 
            : `Please wait ${hoursRemaining} more hours before retrying`
        }
      });
    }

    // Test in progress
    res.json({
      success: true,
      data: {
        canRetry: false,
        inProgress: true,
        message: 'Test is currently in progress'
      }
    });
  } catch (error) {
    console.error('Check retry eligibility error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check retry eligibility',
      error: error.message
    });
  }
};

// Helper function to evaluate coding answer
async function evaluateCodingAnswer(code, testCases) {
  // Simplified evaluation - in production, use a proper sandbox
  // Do not award points when AI evaluation is unavailable. Executing arbitrary
  // student code here would require a dedicated sandbox.
  // Implement actual code execution with test cases using:
  // - Docker containers
  // - Online Judge APIs (Judge0, Sphere Engine)
  // - VM-based sandboxes
  
  try {
    // Placeholder logic
    return false;
  } catch (error) {
    console.error('Code evaluation error:', error);
    return false;
  }
}

module.exports = exports;
