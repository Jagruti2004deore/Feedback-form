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

  useEffect(() => {
    if (!user) {
      // if not logged in, force redirect to login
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
      nav('/thank-you'); // ✅ redirect after success
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Could not submit feedback. Try again.');
    }
  };

  return (
    <div className="card p-4">
      <h4>Feedback Form</h4>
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
