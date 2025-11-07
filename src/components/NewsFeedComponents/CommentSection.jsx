import React, { useState, useEffect } from "react";
import axios from "axios";

const CommentSection = ({ postId, userRole }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [newReplies, setNewReplies] = useState({});
    const [showComments, setShowComments] = useState(false);
    const [commentsCount, setCommentsCount] = useState(0);

    // Fetch comments count immediately
    useEffect(() => {
        fetchCommentsCount();
    }, [postId]);

    useEffect(() => {
        if (showComments) {
            fetchComments();
        }
    }, [postId, showComments]);

    const fetchCommentsCount = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/posts/${postId}/comments/count`, {
                withCredentials: true,
            });
            setCommentsCount(res.data);
        } catch (err) {
            console.error("Error fetching comments count:", err);
        }
    };

    const fetchComments = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/posts/${postId}/comments`, {
                withCredentials: true,
            });
            setComments(res.data);
        } catch (err) {
            console.error("Error fetching comments:", err);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            const res = await axios.post(
                `http://localhost:8080/api/posts/${postId}/comments`,
                { 
                    text: newComment,
                    username: localStorage.getItem('username')
                },
                { withCredentials: true }
            );
            
            setComments([...comments, res.data]);
            setNewComment("");
            setCommentsCount(commentsCount + 1);
        } catch (err) {
            console.error("Error adding comment:", err);
        }
    };

    const handleAddReply = async (commentId) => {
        const text = newReplies[commentId];
        if (!text || !text.trim()) return;

        try {
            const res = await axios.post(
                `http://localhost:8080/api/comments/${commentId}/replies`,
                { 
                    text: text,
                    username: localStorage.getItem('username')  // Added username
                },
                { withCredentials: true }
            );

            const updatedComments = comments.map(comment => 
                comment.id === commentId 
                    ? { 
                        ...comment, 
                        replies: [...(comment.replies || []), res.data] 
                    }
                    : comment
            );
            setComments(updatedComments);
            setNewReplies({ ...newReplies, [commentId]: "" });
            setCommentsCount(commentsCount + 1);
        } catch (err) {
            console.error("Error adding reply:", err);
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await axios.delete(`http://localhost:8080/api/comments/${commentId}`, {
                withCredentials: true,
            });
            const updatedComments = comments.filter(comment => comment.id !== commentId);
            setComments(updatedComments);
            setCommentsCount(commentsCount - 1);
        } catch (err) {
            console.error("Error deleting comment:", err);
        }
    };

    const handleDeleteReply = async (commentId, replyId) => {
        try {
            await axios.delete(`http://localhost:8080/api/comments/${replyId}`, {
                withCredentials: true,
            });
            
            const updatedComments = comments.map(comment => 
                comment.id === commentId 
                    ? { 
                        ...comment, 
                        replies: comment.replies.filter(reply => reply.id !== replyId) 
                    }
                    : comment
            );
            setComments(updatedComments);
            setCommentsCount(commentsCount - 1);
        } catch (err) {
            console.error("Error deleting reply:", err);
        }
    };

    return (
        <div className="comment-section" style={{ marginTop: '20px', borderTop: '1px solid #e0e0e0', paddingTop: '15px' }}>
            {/* Toggle Comments Button */}
            <button 
                onClick={() => setShowComments(!showComments)}
                className="toggle-comments-btn"
                style={{
                    background: 'none',
                    border: 'none',
                    color: '#007bff',
                    cursor: 'pointer',
                    padding: '8px 0',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                }}
            >
                <span>{showComments ? '▼' : '▶'}</span>
                {showComments ? "Hide Comments" : "Show Comments"} 
                <span style={{ 
                    background: '#007bff', 
                    color: 'white', 
                    borderRadius: '10px', 
                    padding: '2px 8px', 
                    fontSize: '12px',
                    marginLeft: '5px'
                }}>
                    {commentsCount}
                </span>
            </button>

            {showComments && (
                <div className="comments-container" style={{ marginTop: '15px' }}>
                    {/* Add Comment Form */}
                    <form onSubmit={handleAddComment} className="add-comment-form" 
                          style={{ 
                              display: 'flex', 
                              gap: '10px', 
                              marginBottom: '20px',
                              alignItems: 'flex-start'
                          }}>
                        <div style={{ flex: 1 }}>
                            <input
                                type="text"
                                placeholder="Write a comment..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '12px 15px',
                                    border: '1px solid #ddd',
                                    borderRadius: '20px',
                                    fontSize: '14px',
                                    outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#007bff'}
                                onBlur={(e) => e.target.style.borderColor = '#ddd'}
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={!newComment.trim()}
                            style={{
                                padding: '12px 20px',
                                background: newComment.trim() ? '#007bff' : '#ccc',
                                color: 'white',
                                border: 'none',
                                borderRadius: '20px',
                                cursor: newComment.trim() ? 'pointer' : 'not-allowed',
                                fontSize: '14px',
                                fontWeight: '600',
                                transition: 'background 0.2s'
                            }}
                        >
                            Post
                        </button>
                    </form>

                    {/* Comments List */}
                    <div className="comments-list">
                        {comments.length > 0 ? (
                            comments.map(comment => (
                                <div key={comment.id} className="comment" 
                                     style={{
                                         background: '#f8f9fa',
                                         borderRadius: '12px',
                                         padding: '15px',
                                         marginBottom: '15px',
                                         border: '1px solid #e9ecef'
                                     }}>
                                    {/* Comment Header */}
                                    <div className="comment-header" 
                                         style={{
                                             display: 'flex',
                                             justifyContent: 'space-between',
                                             alignItems: 'flex-start',
                                             marginBottom: '10px'
                                         }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                background: '#007bff',
                                                color: 'white',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '14px',
                                                fontWeight: 'bold'
                                            }}>
                                                {comment.username?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <strong style={{ color: '#333', fontSize: '14px' }}>
                                                    {comment.username}
                                                </strong>
                                                <div style={{ 
                                                    color: '#666', 
                                                    fontSize: '12px',
                                                    marginTop: '2px'
                                                }}>
                                                    {new Date(comment.createdAt).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                        {(userRole === "ADMIN" || comment.username === localStorage.getItem('username')) && (
                                            <button 
                                                onClick={() => handleDeleteComment(comment.id)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    color: '#dc3545',
                                                    cursor: 'pointer',
                                                    fontSize: '16px',
                                                    padding: '5px'
                                                }}
                                                title="Delete comment"
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>

                                    {/* Comment Content */}
                                    <p className="comment-content" 
                                       style={{
                                           margin: '0 0 12px 0',
                                           color: '#333',
                                           fontSize: '14px',
                                           lineHeight: '1.4'
                                       }}>
                                        {comment.text}
                                    </p>

                                    {/* Reply Input */}
                                    <div className="reply-section" style={{ marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                            <input
                                                type="text"
                                                placeholder="Write a reply..."
                                                value={newReplies[comment.id] || ""}
                                                onChange={(e) => setNewReplies({
                                                    ...newReplies,
                                                    [comment.id]: e.target.value
                                                })}
                                                style={{
                                                    flex: 1,
                                                    padding: '10px 15px',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '18px',
                                                    fontSize: '13px',
                                                    outline: 'none',
                                                    transition: 'border-color 0.2s'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#28a745'}
                                                onBlur={(e) => e.target.style.borderColor = '#ddd'}
                                            />
                                            <button 
                                                onClick={() => handleAddReply(comment.id)}
                                                disabled={!newReplies[comment.id]?.trim()}
                                                style={{
                                                    padding: '10px 15px',
                                                    background: newReplies[comment.id]?.trim() ? '#28a745' : '#ccc',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '18px',
                                                    cursor: newReplies[comment.id]?.trim() ? 'pointer' : 'not-allowed',
                                                    fontSize: '13px',
                                                    fontWeight: '600'
                                                }}
                                            >
                                                Reply
                                            </button>
                                        </div>
                                    </div>

                                    {/* Replies List */}
                                    {comment.replies && comment.replies.length > 0 && (
                                        <div className="replies-list" style={{ marginLeft: '20px' }}>
                                            {comment.replies.map(reply => (
                                                <div key={reply.id} className="reply" 
                                                     style={{
                                                         background: 'white',
                                                         borderRadius: '10px',
                                                         padding: '12px',
                                                         marginBottom: '8px',
                                                         border: '1px solid #e9ecef'
                                                     }}>
                                                    <div className="reply-header" 
                                                         style={{
                                                             display: 'flex',
                                                             justifyContent: 'space-between',
                                                             alignItems: 'flex-start',
                                                             marginBottom: '8px'
                                                         }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                            <div style={{
                                                                width: '24px',
                                                                height: '24px',
                                                                background: '#28a745',
                                                                color: 'white',
                                                                borderRadius: '50%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '12px',
                                                                fontWeight: 'bold'
                                                            }}>
                                                                {reply.username?.charAt(0)?.toUpperCase() || 'U'}
                                                            </div>
                                                            <div>
                                                                <strong style={{ color: '#333', fontSize: '13px' }}>
                                                                    {reply.username}
                                                                </strong>
                                                                <div style={{ 
                                                                    color: '#666', 
                                                                    fontSize: '11px',
                                                                    marginTop: '1px'
                                                                }}>
                                                                    {new Date(reply.createdAt).toLocaleDateString('en-US', {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        hour: '2-digit',
                                                                        minute: '2-digit'
                                                                    })}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {(userRole === "ADMIN" || reply.username === localStorage.getItem('username')) && (
                                                            <button 
                                                                onClick={() => handleDeleteReply(comment.id, reply.id)}
                                                                style={{
                                                                    background: 'none',
                                                                    border: 'none',
                                                                    color: '#dc3545',
                                                                    cursor: 'pointer',
                                                                    fontSize: '14px',
                                                                    padding: '3px'
                                                                }}
                                                                title="Delete reply"
                                                            >
                                                                🗑️
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="reply-content" 
                                                       style={{
                                                           margin: 0,
                                                           color: '#333',
                                                           fontSize: '13px',
                                                           lineHeight: '1.4'
                                                       }}>
                                                        {reply.text}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div style={{ 
                                textAlign: 'center', 
                                color: '#666', 
                                padding: '30px',
                                fontStyle: 'italic'
                            }}>
                                No comments yet. Be the first to comment!
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CommentSection;