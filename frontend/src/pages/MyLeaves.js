import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaveService, testService } from '../api/services';

const MyLeaves = () => {
  const navigate = useNavigate();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retryInfo, setRetryInfo] = useState({});

  useEffect(() => {
    fetchLeaves();
  }, []);

  useEffect(() => {
    // Check retry eligibility for failed tests
    const checkRetryEligibility = async () => {
      const failedLeaves = leaves.filter(l => 
        l.status === 'test_completed' && l.test_score < 60
      );
      
      const retryChecks = {};
      for (const leave of failedLeaves) {
        try {
          const response = await testService.checkRetryEligibility(leave.request_id);
          retryChecks[leave.request_id] = response.data;
        } catch (error) {
          console.error(`Error checking retry for ${leave.request_id}:`, error);
        }
      }
      setRetryInfo(retryChecks);
    };

    if (leaves.length > 0) {
      checkRetryEligibility();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaves]);

  const fetchLeaves = async () => {
    try {
      const response = await leaveService.getMyLeaves();
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this leave request?')) {
      try {
        await leaveService.deleteLeave(id);
        fetchLeaves();
      } catch (error) {
        alert('Failed to delete leave request');
      }
    }
  };

  const getStatusBadge = (status) => {
    const badgeMap = {
      pending: 'badge-pending',
      test_assigned: 'badge-test',
      test_completed: 'badge-test',
      approved: 'badge-approved',
      rejected: 'badge-rejected'
    };
    return badgeMap[status] || '';
  };

  if (loading) {
    return <div className="loading">Loading leaves...</div>;
  }

  return (
    <div className="container">
      <div className="card-header">
        <h1>My Leave Requests</h1>
        <button className="btn btn-primary" onClick={() => navigate('/student/leave-request')}>
          New Request
        </button>
      </div>

      {leaves.length === 0 ? (
        <div className="card">
          <p className="no-data">No leave requests found. Create your first request!</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.request_id}>
                  <td>{leave.request_id}</td>
                  <td>{new Date(leave.start_date).toLocaleDateString()}</td>
                  <td>{new Date(leave.end_date).toLocaleDateString()}</td>
                  <td>{leave.leave_type}</td>
                  <td>{leave.reason.substring(0, 50)}...</td>
                  <td>
                    <span className={`badge ${getStatusBadge(leave.status)}`}>
                      {leave.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{leave.test_score ? `${leave.test_score}%` : '-'}</td>
                  <td>
                    {(leave.status === 'pending' || leave.status === 'test_assigned') && (
                      <>
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate(`/student/test/${leave.request_id}`)}
                        >
                          Take Test
                        </button>
                        {leave.status === 'pending' && (
                          <button 
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(leave.request_id)}
                            style={{ marginLeft: '5px' }}
                          >
                            Delete
                          </button>
                        )}
                      </>
                    )}
                    {(leave.status === 'test_completed' || leave.status === 'approved' || leave.status === 'rejected') && (
                      <>
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/student/test-result/${leave.request_id}`)}
                        >
                          View Result
                        </button>
                        {/* Show retry button for failed tests */}
                        {leave.status === 'test_completed' && leave.test_score < 60 && retryInfo[leave.request_id] && (
                          <>
                            {retryInfo[leave.request_id].canRetry ? (
                              <button 
                                className="btn btn-warning btn-sm"
                                onClick={() => navigate(`/student/test/${leave.request_id}`)}
                                style={{ marginLeft: '5px' }}
                              >
                                Retry Test
                              </button>
                            ) : retryInfo[leave.request_id].hoursRemaining > 0 && (
                              <span 
                                className="badge badge-pending"
                                style={{ marginLeft: '5px', fontSize: '0.8em' }}
                              >
                                Retry in {retryInfo[leave.request_id].hoursRemaining}h
                              </span>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyLeaves;
