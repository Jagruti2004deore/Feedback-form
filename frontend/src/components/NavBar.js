// src/components/NavBar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

export default function NavBar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom">
      <div className="container">
        <Link to="/" className="navbar-brand">Event Feedback</Link>
        <div className="d-flex align-items-center gap-2">
          <Link className="nav-link" to="/events">Events</Link>
          {!user && <Link className="btn btn-outline-primary btn-sm" to="/auth">Login / Signup</Link>}
          {user && (
            <>
              {user.role === 'admin' && <Link className="btn btn-outline-secondary btn-sm me-2" to="/admin">Admin</Link>}
              <button className="btn btn-sm btn-outline-danger" onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
