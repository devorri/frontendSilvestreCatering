import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import CommentSection from "./CommentSection";

const PostCard = ({ post, userRole, onDelete, onEditStart }) => { 
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [imageError, setImageError] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        fetchLikeStatus();
        fetchLikeCount();
    }, [post.id]);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const fetchLikeStatus = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/posts/${post.id}/liked`, {
                withCredentials: true,
            });
            setLiked(res.data);
        } catch (err) {
            console.error("Error checking like status:", err);
            setLiked(false); // Default to not liked on error
        }
    };

    const fetchLikeCount = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/posts/${post.id}/likes`, {
                withCredentials: true,
            });
            setLikeCount(res.data);
        } catch (err) {
            console.error("Error fetching like count:", err);
            setLikeCount(0); // Default to 0 on error
        }
    };

    const handleLike = async () => {
        try {
            if (liked) {
                // Unlike the post - use DELETE method
                await axios.delete(`http://localhost:8080/api/posts/${post.id}/like`, {
                    withCredentials: true,
                });
                setLiked(false);
                setLikeCount(likeCount - 1);
            } else {
                // Like the post - use POST method  
                await axios.post(`http://localhost:8080/api/posts/${post.id}/like`, {}, {
                    withCredentials: true,
                });
                setLiked(true);
                setLikeCount(likeCount + 1);
            }
        } catch (err) {
            console.error("Error toggling like:", err);
        }
    };

    const toggleMenu = (e) => {
        e.stopPropagation(); // Prevent event bubbling
        console.log("Toggle menu clicked, current state:", isMenuOpen);
        setIsMenuOpen(!isMenuOpen);
    };

    const handleEdit = (e) => {
        e.stopPropagation();
        console.log("Edit clicked for post:", post.id);
        setIsMenuOpen(false);
        onEditStart(post);
    };

    const handleDelete = (e) => {
        e.stopPropagation();
        console.log("Delete clicked for post:", post.id);
        setIsMenuOpen(false);
        onDelete(post.id);
    };

    const getImageUrl = () => {
        if (!post.imageUrl) return null;
        let cleanImageUrl = post.imageUrl.startsWith('/') ? post.imageUrl.substring(1) : post.imageUrl;
        return `http://localhost:8080/${cleanImageUrl}`;
    };

    const getDisplayName = () => {
        if (post.authorName) {
            return post.authorName;
        }
        if (post.author) {
            if (post.author.firstname && post.author.lastname) {
                return `${post.author.firstname} ${post.author.lastname}`;
            }
            if (post.author.email) {
                return post.author.email.split('@')[0];
            }
        }
        return 'Unknown User';
    };

    const getFormattedDate = () => {
        const dateValue = post.createdAt ? post.createdAt : new Date();
        return new Date(dateValue).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const imageUrl = getImageUrl();

    return (
        <div className="post-card">
            
            {/* Post Header */}
            <div className="post-header">
                <div className="post-author">
                    <div className="author-info">
                        <div className="author-avatar">
                            {getDisplayName().charAt(0).toUpperCase()}
                        </div>
                        <div className="author-details">
                            <span className="author-name">{getDisplayName()}</span>
                            <span className="post-date">{getFormattedDate()}</span>
                        </div>
                    </div>
                </div>

                {userRole === "ADMIN" && (
                    <div className="admin-actions-menu" style={{ position: 'relative' }} ref={menuRef}>
                        <button 
                            onClick={toggleMenu} 
                            className="kebab-btn"
                            style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '18px',
                                cursor: 'pointer',
                                padding: '5px 10px',
                                borderRadius: '4px'
                            }}
                        >
                            •••
                        </button>
                        {isMenuOpen && (
                            <div style={{
                                position: 'absolute',
                                top: '35px',
                                right: '0',
                                background: 'white',
                                border: '1px solid #ccc',
                                borderRadius: '8px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                zIndex: 1000,
                                minWidth: '140px',
                                padding: '8px 0'
                            }}>
                                <button 
                                    onClick={handleEdit} 
                                    style={{
                                        width: '100%',
                                        padding: '10px 16px',
                                        border: 'none',
                                        background: 'none',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                    onMouseEnter={(e) => e.target.style.background = '#f5f5f5'}
                                    onMouseLeave={(e) => e.target.style.background = 'none'}
                                >
                                    <span>📝</span> Edit
                                </button>
                                <button 
                                    onClick={handleDelete} 
                                    style={{
                                        width: '100%',
                                        padding: '10px 16px',
                                        border: 'none',
                                        background: 'none',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        color: '#ff4444'
                                    }}
                                    onMouseEnter={(e) => e.target.style.background = '#ffeaea'}
                                    onMouseLeave={(e) => e.target.style.background = 'none'}
                                >
                                    <span>🗑️</span> Delete
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Post Title */}
            <div className="post-title-top">
                <h4>{post.title}</h4>
            </div>

            {/* Post Image */}
            {imageUrl && !imageError ? (
                <div className="post-image-container">
                    <img 
                        src={imageUrl} 
                        alt={post.title}
                        className="post-image"
                        onError={() => setImageError(true)}
                    />
                </div>
            ) : imageError && (
                <div style={{ padding: '10px', background: '#f5f5f5', borderRadius: '5px', marginBottom: '10px' }}>
                    Image failed to load
                </div>
            )}
            
            {/* Post Content */}
            <div className="post-content">
                <p>{post.content}</p>
                <div className="post-footer">
                    <button
                        className={`heart-btn ${liked ? "liked" : ""}`}
                        onClick={handleLike}
                    >
                        {liked ? "❤️" : "🤍"} {likeCount}
                    </button>
                    <span>{liked ? "You liked this" : "Like"}</span>
                </div>
            </div>
            
            {/* Comments Section */}
            <CommentSection postId={post.id} userRole={userRole} />
        </div>
    );
};

export default PostCard;