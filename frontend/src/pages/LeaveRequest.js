import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaveService } from '../api/services';
import './LeaveRequest.css';

const LeaveRequest = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    leave_type: 'personal',
    reason: '',
    subjects_covered: []
  });
  const [selectedSubject, setSelectedSubject] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Available subjects in the database
  const availableSubjects = [
    'Data Structures',
    'Algorithms',
    'Database Management',
    'Operating Systems',
    'Computer Networks'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const addSubject = () => {
    if (selectedSubject && !formData.subjects_covered.includes(selectedSubject)) {
      setFormData({
        ...formData,
        subjects_covered: [...formData.subjects_covered, selectedSubject]
      });
      setSelectedSubject('');
    }
  };

  const removeSubject = (subject) => {
    setFormData({
      ...formData,
      subjects_covered: formData.subjects_covered.filter(s => s !== subject)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (formData.subjects_covered.length === 0) {
      setError('Please add at least one subject');
      setLoading(false);
      return;
    }

    try {
      const response = await leaveService.createLeave(formData);
      if (response.success) {
        setSuccess('Leave request submitted successfully!');
        setTimeout(() => {
          navigate('/student/my-leaves');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-container">
        <h1>Submit Leave Request</h1>
        
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Start Date *</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label>End Date *</label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                required
                min={formData.start_date || new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Leave Type *</label>
            <select
              name="leave_type"
              value={formData.leave_type}
              onChange={handleChange}
              required
            >
              <option value="personal">Personal</option>
              <option value="sick">Sick</option>
              <option value="emergency">Emergency</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Reason *</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              required
              rows="4"
              placeholder="Please provide a detailed reason for your leave..."
            />
          </div>

          <div className="form-group">
            <label>Subjects Covered During Leave *</label>
            <div className="subject-input">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
              >
                <option value="">Select a subject</option>
                {availableSubjects
                  .filter(subject => !formData.subjects_covered.includes(subject))
                  .map((subject, index) => (
                    <option key={index} value={subject}>{subject}</option>
                  ))
                }
              </select>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={addSubject}
                disabled={!selectedSubject}
              >
                Add Subject
              </button>
            </div>
            
            {formData.subjects_covered.length > 0 && (
              <div className="subject-tags">
                {formData.subjects_covered.map((subject, index) => (
                  <span key={index} className="subject-tag">
                    {subject}
                    <button type="button" onClick={() => removeSubject(subject)}>×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => navigate('/student/my-leaves')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeaveRequest;
