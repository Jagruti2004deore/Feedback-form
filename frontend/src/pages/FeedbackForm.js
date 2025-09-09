// src/pages/FeedbackForm.js
import React, { useEffect, useState } from 'react';
import { postFeedback } from '../services/api';
import { useAuth } from '../auth/AuthProvider';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['venue', 'organization', 'content', 'catering', 'networking', 'overall'];

export default function FeedbackForm() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    category: 'overall',
    rating: 5,
    feedback: ''
  });

  // State for error messages
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!user) {
      nav('/auth');
    }
  }, [user, nav]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await postFeedback({
        feedback: form.feedback,
        category: form.category,
        rating: Number(form.rating)
      });
      setErrorMsg(''); // clear previous errors
      nav('/thank-you'); 
    } catch (err) {
      console.error(err);

      // Handle backend validation errors
      const backendMessage = err?.response?.data?.message;
      const validationErrors = err?.response?.data?.errors?.map(e => e.msg).join(', ');

      setErrorMsg(validationErrors || backendMessage || 'Could not submit feedback. Try again.');
    }
  };

  return (
    <div className="card p-4">
      <h4>Feedback Form</h4>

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

      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Category</label>
          <select name="category" className="form-select" value={form.category} onChange={handle}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Rating</label>
          <select name="rating" className="form-select" value={form.rating} onChange={handle}>
            {[5,4,3,2,1].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Feedback</label>
          <textarea
            name="feedback"
            className="form-control"
            rows="6"
            value={form.feedback}
            onChange={handle}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary">Submit</button>
      </form>
    </div>
  );
}
