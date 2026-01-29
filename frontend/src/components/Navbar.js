import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../api/services';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          Leave Management System
        </Link>
        
        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <span className="navbar-user">
                Welcome, {user?.name} ({user?.role})
              </span>
              {user?.role === 'student' && (
                <>
                  <Link to="/student/dashboard" className="navbar-link">Dashboard</Link>
                  <Link to="/student/leave-request" className="navbar-link">New Request</Link>
                  <Link to="/student/my-leaves" className="navbar-link">My Leaves</Link>
                </>
              )}
              {user?.role === 'admin' && (
                <Link to="/admin/dashboard" className="navbar-link">Admin Panel</Link>
              )}
              <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/register" className="navbar-link">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
