import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaveService } from '../api/services';
import './Dashboard.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, leavesResponse] = await Promise.all([
        leaveService.getStatistics(),
        leaveService.getMyLeaves()
      ]);

      setStatistics(statsResponse.data);
      setRecentLeaves(leavesResponse.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="container">
      <h1>Student Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Requests</h3>
          <p className="stat-number">{statistics?.total || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <p className="stat-number stat-success">{statistics?.approved || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-number stat-warning">{statistics?.pending || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Rejected</h3>
          <p className="stat-number stat-danger">{statistics?.rejected || 0}</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Recent Leave Requests</h2>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/student/leave-request')}
          >
            New Request
          </button>
        </div>

        {recentLeaves.length === 0 ? (
          <p className="no-data">No leave requests found. Create your first request!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Type</th>
                <th>Status</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentLeaves.map((leave) => (
                <tr key={leave.request_id}>
                  <td>{leave.request_id}</td>
                  <td>{new Date(leave.start_date).toLocaleDateString()}</td>
                  <td>{new Date(leave.end_date).toLocaleDateString()}</td>
                  <td>{leave.leave_type}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(leave.status)}`}>
                      {leave.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{leave.test_score ? `${leave.test_score}%` : '-'}</td>
                  <td>
                    {leave.status === 'pending' && (
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate(`/student/test/${leave.request_id}`)}
                      >
                        Take Test
                      </button>
                    )}
                    {leave.status === 'test_completed' && (
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/student/test-result/${leave.request_id}`)}
                      >
                        View Result
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <button 
          className="btn btn-secondary" 
          onClick={() => navigate('/student/my-leaves')}
        >
          View All Leaves
        </button>
      </div>
    </div>
  );
};

export default StudentDashboard;
