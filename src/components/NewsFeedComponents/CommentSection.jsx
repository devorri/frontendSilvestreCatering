import React, { useState, useEffect } from "react";
import axios from "axios";

const CommentSection = ({ postId, userRole }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [newReplies, setNewReplies] = useState({});
    const [showComments, setShowComments] = useState(false);

    useEffect(() => {
        if (showComments) {
            fetchComments();
        }
    }, [postId, showComments]);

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
                { text: newComment },
                { withCredentials: true }
            );
            
            setComments([...comments, res.data]);
            setNewComment("");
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
                { text },
                { withCredentials: true }
            );

            // Update comments with the new reply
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
        } catch (err) {
            console.error("Error adding reply:", err);
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await axios.delete(`http://localhost:8080/api/comments/${commentId}`, {
                withCredentials: true,
            });
            setComments(comments.filter(comment => comment.id !== commentId));
        } catch (err) {
            console.error("Error deleting comment:", err);
        }
    };

    return (
        <div className="comment-section">
            <button 
                onClick={() => setShowComments(!showComments)}
                className="toggle-comments-btn"
            >
                {showComments ? "Hide Comments" : "Show Comments"} ({comments.length})
            </button>

            {showComments && (
                <div className="comments-container">
                    {/* Add Comment Form */}
                    <form onSubmit={handleAddComment} className="add-comment-form">
                        <input
                            type="text"
                            placeholder="Add a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="comment-input"
                        />
                        <button type="submit" className="comment-submit-btn">
                            Post
                        </button>
                    </form>

                    {/* Comments List */}
                    <div className="comments-list">
                        {comments.map(comment => (
                            <div key={comment.id} className="comment">
                                <div className="comment-header">
                                    <strong>{comment.username}</strong>
                                    <span className="comment-time">
                                        {new Date(comment.createdAt).toLocaleString()}
                                    </span>
                                    {(userRole === "ADMIN" || comment.username === localStorage.getItem('username')) && (
                                        <button 
                                            onClick={() => handleDeleteComment(comment.id)}
                                            className="delete-comment-btn"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                                <p className="comment-content">{comment.text}</p>

                                {/* Reply Input */}
                                <div className="reply-section">
                                    <input
                                        type="text"
                                        placeholder="Write a reply..."
                                        value={newReplies[comment.id] || ""}
                                        onChange={(e) => setNewReplies({
                                            ...newReplies,
                                            [comment.id]: e.target.value
                                        })}
                                        className="reply-input"
                                    />
                                    <button 
                                        onClick={() => handleAddReply(comment.id)}
                                        className="reply-submit-btn"
                                    >
                                        Reply
                                    </button>
                                </div>

                                {/* Replies List */}
                                {comment.replies && comment.replies.map(reply => (
                                    <div key={reply.id} className="reply">
                                        <div className="comment-header">
                                            <strong>{reply.username}</strong>
                                            <span className="comment-time">
                                                {new Date(reply.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        <p className="comment-content">{reply.text}</p>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CommentSection;