// src/pages/AuthPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authLogin, authRegister } from '../services/api';
import { useAuth } from '../auth/AuthProvider';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', remember: false });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(''); // new state for error messages

  const nav = useNavigate();
  const { loginLocal } = useAuth();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let res, token, user;

      if (isLogin) {
        // Login flow
        res = await authLogin({ email: form.email, password: form.password, rememberMe: form.remember });
        token = res.data.token;
        user = res.data.user;
      } else {
        // Signup flow
        res = await authRegister({ name: form.name, email: form.email, password: form.password });
        token = res.data.token;
        user = res.data.user;
      }

      // Store token & user
      loginLocal(token, user, form.remember);

      // Clear any previous errors
      setErrorMsg('');

      // Redirect based on role
      if (user.role === 'admin') nav('/admin');
      else nav('/feedback');
    } catch (err) {
      console.error(err);

      // Extract backend validation messages if any
      const backendMessage = err?.response?.data?.message;
      const validationErrors = err?.response?.data?.errors?.map(e => e.msg).join(', ');

      setErrorMsg(validationErrors || backendMessage || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="card shadow-lg p-4" style={{ maxWidth: '400px', width: '100%' }}>
        <h3 className="text-center mb-4">{isLogin ? 'Login' : 'Sign Up'}</h3>

        {/* Bootstrap Alert for errors */}
        {errorMsg && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {errorMsg}
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setErrorMsg('')}
            ></button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your name"
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              type="email"
              className="form-control"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              name="password"
              value={form.password}
              onChange={handleChange}
              type="password"
              className="form-control"
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="d-grid gap-2 mb-2">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? (isLogin ? 'Logging in...' : 'Signing up...') : isLogin ? 'Login' : 'Sign Up'}
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              className="btn btn-link p-0"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? 'Create account' : 'Already have an account? Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
