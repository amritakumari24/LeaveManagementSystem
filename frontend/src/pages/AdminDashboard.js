import React, { useState, useEffect } from 'react';
import { adminService } from '../api/services';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, leavesResponse] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getAllLeaves({ status: 'test_completed', page: 1, limit: 10 })
      ]);

      setStats(statsResponse.data);
      setLeaves(leavesResponse.data.requests);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id, action) => {
    const remarks = prompt(`Enter remarks for ${action}:`);
    if (remarks === null) return;

    try {
      await adminService.reviewLeave(id, { action, admin_remarks: remarks });
      alert(`Leave request ${action}d successfully`);
      fetchDashboardData();
    } catch (error) {
      alert('Failed to review leave request');
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Requests</h3>
          <p className="stat-number">{stats?.totalRequests || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Review</h3>
          <p className="stat-number stat-warning">{stats?.pendingRequests || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Approved</h3>
          <p className="stat-number stat-success">{stats?.approvedRequests || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Rejected</h3>
          <p className="stat-number stat-danger">{stats?.rejectedRequests || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Students</h3>
          <p className="stat-number">{stats?.totalStudents || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Test Questions</h3>
          <p className="stat-number">{stats?.totalQuestions || 0}</p>
        </div>
      </div>

      <div className="card">
        <h2>Pending Reviews (Test Completed)</h2>
        {leaves.length === 0 ? (
          <p className="no-data">No pending reviews</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Enrollment</th>
                <th>Dates</th>
                <th>Type</th>
                <th>Test Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.request_id}>
                  <td>{leave.request_id}</td>
                  <td>{leave.User?.name}</td>
                  <td>{leave.User?.enrollment_number}</td>
                  <td>
                    {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                  </td>
                  <td>{leave.leave_type}</td>
                  <td>
                    <strong className={leave.test_score >= 60 ? 'text-success' : 'text-danger'}>
                      {leave.test_score}%
                    </strong>
                  </td>
                  <td>
                    <button 
                      className="btn btn-success btn-sm"
                      onClick={() => handleReview(leave.request_id, 'approve')}
                      style={{ marginRight: '5px' }}
                    >
                      Approve
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleReview(leave.request_id, 'reject')}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
