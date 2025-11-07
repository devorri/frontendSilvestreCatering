import React, { useState } from "react";
import axios from "axios";

const ReplySection = ({ commentId, onReplyAdded }) => {
  const [newReply, setNewReply] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!newReply.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await axios.post(
        `http://localhost:8080/api/comments/${commentId}/replies`,
        { 
          text: newReply,
          username: localStorage.getItem('username')  // Added username
        },
        { withCredentials: true }
      );

      setNewReply("");
      // Call parent callback to refresh replies
      if (onReplyAdded) {
        onReplyAdded();
      }
    } catch (err) {
      console.error("Error adding reply:", err);
      alert("Failed to add reply. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reply-section" style={{ marginTop: '10px' }}>
      <form onSubmit={handleReplySubmit} className="reply-form" 
            style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Write a reply..."
          value={newReply}
          onChange={(e) => setNewReply(e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '16px',
            fontSize: '14px',
            outline: 'none'
          }}
          disabled={isSubmitting}
        />
        <button 
          type="submit" 
          disabled={!newReply.trim() || isSubmitting}
          style={{
            padding: '8px 16px',
            background: newReply.trim() && !isSubmitting ? '#28a745' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '16px',
            cursor: newReply.trim() && !isSubmitting ? 'pointer' : 'not-allowed',
            fontSize: '14px'
          }}
        >
          {isSubmitting ? 'Posting...' : 'Reply'}
        </button>
      </form>
    </div>
  );
};

export default ReplySection;