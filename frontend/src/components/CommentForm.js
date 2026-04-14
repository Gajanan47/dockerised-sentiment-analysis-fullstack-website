import React, { useState } from 'react';
import axios from 'axios';

function CommentForm({ onCommentSubmit }) {
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5000/api/comments/add', { comment_text: comment }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMessage('Comment submitted successfully!');
      setError('');
      setComment('');
      if (onCommentSubmit) onCommentSubmit();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit comment.');
      setMessage('');
    }
  };

  return (
    <div className="comment-form-container">
      <h3>Submit Your Comment</h3>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="Enter your comments here..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows="10"
          required
        ></textarea>
        <br />
        <button type="submit">Submit Comment</button>
      </form>
      {message && <p className="success-msg">{message}</p>}
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}

export default CommentForm;