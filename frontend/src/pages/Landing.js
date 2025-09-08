// src/pages/Landing.js
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const nav = useNavigate();
  return (
    <div className="card card-hero p-5 text-center">
      <h1 className="display-5">Let's Do Feedback for Event</h1>
      <p className="lead">Share your thoughts and help us improve future events</p>
      <div className="mt-4">
        <button className="btn btn-light btn-lg" onClick={() => nav('/auth')}>Click Here and Give Feedback</button>
      </div>
    </div>
  );
}
