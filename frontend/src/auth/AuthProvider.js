// src/auth/AuthProvider.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authVerify, getProfile } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // New state for error messages
  const [errorMsg, setErrorMsg] = useState('');

  // On mount, try to verify token if present
  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!token) {
        setReady(true);
        return;
      }
      try {
        // verify token and get fresh user
        const res = await authVerify();
        if (res?.data?.user) {
          setUser(res.data.user);
        } else {
          // fallback: try profile
          const p = await getProfile();
          setUser(p.data.user || p.data);
        }
      } catch (err) {
        console.error('Auth verify failed', err?.response?.data || err);
        
       
        setErrorMsg(err?.response?.data?.message || 'Authentication failed');

        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        setUser(null);
      } finally {
        setReady(true);
      }
    };
    load();
  }, []);

  const loginLocal = (token, userObj, remember = false) => {
    if (remember) localStorage.setItem('token', token);
    else sessionStorage.setItem('token', token);
    setUser(userObj);
  };

  const logout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, ready, loginLocal, logout }}>
      {/* Bootstrap Alert */}
      {errorMsg && (
        <div className="alert alert-danger alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3" role="alert" style={{ zIndex: 9999 }}>
          {errorMsg}
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setErrorMsg('')}
          ></button>
        </div>
      )}
      
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
