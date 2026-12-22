import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testService } from '../api/services';
import './TakeTest.css';

const TakeTest = () => {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    fetchTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeRemaining === 0 && testData) {
      handleSubmit(undefined, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining, testData]);

  const fetchTest = async () => {
    try {
      const response = await testService.generateTest(requestId);
      console.log('Test data received:', response.data);
      
      // Handle both response formats
      const data = response.data.data || response.data;
      
      if (!data.questions || !Array.isArray(data.questions)) {
        throw new Error('Invalid test data format');
      }
      
      setTestData(data);
      setTimeRemaining(data.time_limit * 60); // Convert to seconds
    } catch (error) {
      console.error('Test fetch error:', error);
      alert('Failed to load test. ' + (error.response?.data?.message || error.message));
      navigate('/student/my-leaves');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer
    });
  };

  const handleSubmit = async (e, timeExpired = false) => {
    if (e) e.preventDefault();
    
    if (!timeExpired && Object.keys(answers).length < testData.questions.length) {
      if (!window.confirm('You have not answered all questions. Do you want to submit anyway?')) {
        return;
      }
    }

    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    const formattedAnswers = testData.questions.map(q => ({
      question_id: q.question_id,
      selected_option: answers[q.question_id]?.selected_option,
      code: answers[q.question_id]?.code
    }));

    try {
      await testService.submitTest(requestId, {
        answers: formattedAnswers,
        time_taken: timeTaken
      });
      navigate(`/student/test-result/${requestId}`);
    } catch (error) {
      alert('Failed to submit test: ' + error.response?.data?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="loading">Loading test...</div>;
  }

  if (!testData || !testData.questions || !Array.isArray(testData.questions) || testData.questions.length === 0) {
    return <div className="container">
      <div className="error-message">
        <h2>Test not available</h2>
        <p>Unable to load test data. Please try again or contact support.</p>
        <button onClick={() => navigate('/student/my-leaves')}>Back to My Leaves</button>
      </div>
    </div>;
  }

  // Group questions by subject
  const questionsBySubject = testData.questions.reduce((acc, question) => {
    if (!question || !question.subject) return acc;
    if (!acc[question.subject]) {
      acc[question.subject] = [];
    }
    acc[question.subject].push(question);
    return acc;
  }, {});

  let questionNumber = 0;

  return (
    <div className="container">
      <div className="test-header">
        <h1>Academic Assessment Test</h1>
        <div className="timer">
          Time Remaining: <span className={timeRemaining < 300 ? 'timer-warning' : ''}>
            {formatTime(timeRemaining)}
          </span>
        </div>
      </div>

      <div className="card">
        <div className="test-info">
          <p><strong>Total Questions:</strong> {testData.total_questions}</p>
          <p><strong>Subjects Covered:</strong> {Object.keys(questionsBySubject).join(', ')}</p>
          <p><strong>Request ID:</strong> {requestId}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {Object.entries(questionsBySubject).map(([subject, questions]) => (
            <div key={subject} className="subject-section">
              <div className="subject-header">
                <h2>{subject}</h2>
                <span className="question-count">{questions.length} Questions</span>
              </div>

              {questions.map((question) => {
                questionNumber++;
                return (
                  <div key={question.question_id} className="question-card">
                    <div className="question-header">
                      <span className="question-number">Question {questionNumber}</span>
                      <span className="question-meta">
                        <span className={`difficulty-badge ${question.difficulty}`}>
                          {question.difficulty}
                        </span>
                        <span className="points-badge">{question.points} pts</span>
                        <span className="type-badge">{question.type.toUpperCase()}</span>
                      </span>
                    </div>

                    <p className="question-text">{question.question_text}</p>

                    {question.type === 'mcq' ? (
                      <div className="options">
                        {(() => {
                          const questionData = typeof question.question_data === 'string' 
                            ? JSON.parse(question.question_data) 
                            : question.question_data;
                          return questionData?.options?.map((option, optIndex) => (
                            <label key={optIndex} className="option-label">
                              <input
                                type="radio"
                                name={`question_${question.question_id}`}
                                value={option}
                                checked={answers[question.question_id]?.selected_option === option}
                                onChange={() => handleAnswerChange(question.question_id, { selected_option: option })}
                              />
                              <span>{option}</span>
                            </label>
                          ));
                        })()}
                      </div>
                    ) : (
                      <div className="coding-answer">
                        <textarea
                          rows="10"
                          placeholder="Write your code here..."
                          value={answers[question.question_id]?.code || ''}
                          onChange={(e) => handleAnswerChange(question.question_id, { code: e.target.value })}
                        />
                        {question.question_data.test_cases && (
                          <div className="test-cases">
                            <strong>Sample Test Cases:</strong>
                            <pre>{JSON.stringify(question.question_data.test_cases, null, 2)}</pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          <div className="test-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TakeTest;
