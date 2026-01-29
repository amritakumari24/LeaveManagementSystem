import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testService } from '../api/services';
import './TestResult.css';

const TestResult = () => {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  const fetchResult = async () => {
    try {
      const response = await testService.getTestResult(requestId);
      setResult(response.data);
    } catch (error) {
      alert('Failed to load result');
      navigate('/student/my-leaves');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading result...</div>;
  }

  if (!result) {
    return <div className="container">Result not found</div>;
  }

  const isPassed = result.status === 'pass';
  const percentage = result.score;

  return (
    <div className="container">
      <div className="result-container">
        <div className={`result-card ${isPassed ? 'result-pass' : 'result-fail'}`}>
          <div className="result-icon">
            {isPassed ? '✓' : '✗'}
          </div>
          <h1>{isPassed ? 'Congratulations!' : 'Test Failed'}</h1>
          <p className="result-message">
            {isPassed 
              ? 'You have successfully passed the assessment test.' 
              : 'Unfortunately, you did not meet the passing criteria.'}
          </p>

          <div className="result-score">
            <div className="score-circle">
              <span className="score-number">{percentage}%</span>
              <span className="score-label">Score</span>
            </div>
          </div>

          <div className="result-details">
            <div className="detail-item">
              <span className="detail-label">Total Questions:</span>
              <span className="detail-value">{result.total_questions}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Correct Answers:</span>
              <span className="detail-value">{result.correct_answers}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Time Taken:</span>
              <span className="detail-value">
                {result.time_taken ? `${Math.floor(result.time_taken / 60)} min ${result.time_taken % 60} sec` : 'N/A'}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className={`detail-value ${isPassed ? 'text-success' : 'text-danger'}`}>
                {isPassed ? 'PASSED' : 'FAILED'}
              </span>
            </div>
          </div>

          {isPassed ? (
            <div className="result-info">
              <p>✓ Your leave request will be reviewed by the admin shortly.</p>
              <p>✓ You will be notified once a decision is made.</p>
            </div>
          ) : (
            <div className="result-info">
              <p>✗ You need at least 60% to pass the test.</p>
              <p>✗ Your leave request may be reconsidered or rejected.</p>
            </div>
          )}

          <div className="result-actions">
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/student/my-leaves')}
            >
              View My Leaves
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => navigate('/student/dashboard')}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestResult;
