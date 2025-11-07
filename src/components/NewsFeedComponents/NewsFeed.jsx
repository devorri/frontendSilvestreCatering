import React, { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "./Postcard";
import HighlightCarousel from "./HighlightCarousel";
import "./NewsFeed.css";
import { useOutletContext } from "react-router-dom";

const NewsFeed = () => {
  const { userRole } = useOutletContext();
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    imageFile: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  console.log("NewsFeed Loaded. Current userRole:", userRole);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      console.log("🔄 Fetching posts...");
      const res = await axios.get("http://localhost:8080/api/posts", {
        withCredentials: true,
      });
      console.log("✅ Posts fetched successfully:", res.data.length, "posts");
      setPosts(res.data.reverse());
      setError("");
    } catch (err) {
      console.error("❌ Failed to fetch posts:", err);
      setError("Failed to load posts");
    }
  };

  const handleChange = (e) => {
    setNewPost({ ...newPost, [e.target.name]: e.target.value });
    setError("");
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setError("Please select an image file");
        return;
      }
      setNewPost({ ...newPost, imageFile: file });
      setError("");
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!newPost.title.trim() || !newPost.content.trim()) {
      setError("Title and content are required");
      setLoading(false);
      return;
    }
    
    if (userRole !== "ADMIN") {
      setError("Only administrators can create posts");
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", newPost.title.trim());
      formData.append("content", newPost.content.trim());
      
      if (newPost.imageFile) {
        formData.append("image", newPost.imageFile);
        console.log("📸 Including image:", newPost.imageFile.name);
      }

      console.log("🔄 Sending POST request to /api/posts...");
      console.log("📦 FormData contents:");
      for (let [key, value] of formData.entries()) {
        console.log(`   - ${key}:`, value);
      }
      
      const response = await axios.post("http://localhost:8080/api/posts", formData, {
        headers: { 
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
        timeout: 30000,
      });

      console.log("✅ POST successful! Response:", response.data);
      
      setNewPost({ title: "", content: "", imageFile: null });
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = "";
      
      await fetchPosts();
      
      console.log("🔄 Posts refreshed after successful creation");
      
    } catch (err) {
      console.error("❌ POST request failed!");
      console.error("Status:", err.response?.status);
      console.error("Status Text:", err.response?.statusText);
      console.error("Headers:", err.response?.headers);
      console.error("Data:", err.response?.data);
      console.error("Message:", err.response?.data?.message);
      console.error("Full error:", err);
      
      if (err.response?.status === 403) {
        setError("Access Denied (403): You don't have permission to create posts. Check if you're properly logged in as ADMIN.");
      } else if (err.response?.status === 401) {
        setError("Unauthorized (401): Please log in again.");
      } else {
        const errorMessage = err.response?.data?.message || 
                            err.response?.data || 
                            err.message || 
                            "Failed to create post. Check console for details.";
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditStart = (post) => {
    if (userRole !== "ADMIN") return;
    setEditingPost(post);
    setIsEditModalOpen(true);
  };

  const handleEditSave = async (updatedDetails) => {
    if (userRole !== "ADMIN" || !editingPost) return;

    try {
      await axios.put(
        `http://localhost:8080/api/posts/${editingPost.id}`,
        updatedDetails,
        { withCredentials: true }
      );

      setIsEditModalOpen(false);
      setEditingPost(null);
      fetchPosts();
    } catch (err) {
      console.error("❌ Failed to update post:", err);
      setError("Failed to update post");
    }
  };

  const deletePost = async (postId) => {
    if (userRole !== "ADMIN") return;

    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await axios.delete(`http://localhost:8080/api/posts/${postId}`, {
        withCredentials: true,
      });

      fetchPosts();
    } catch (err) {
      console.error("❌ Failed to delete post:", err);
      setError("Failed to delete post");
    }
  };

  const highlightPosts = posts.filter((post) => post.imageUrl).slice(0, 5);

  return (
    <div className="newsfeed-container">
      {error && (
        <div className="error-message" style={{
          background: '#ffebee', 
          color: '#c62828', 
          padding: '10px', 
          borderRadius: '5px', 
          marginBottom: '15px',
          border: '1px solid #ef5350'
        }}>
          <strong>Error:</strong> {error}
          <button 
            onClick={() => setError("")} 
            style={{
              float: 'right', 
              background: 'none', 
              border: 'none', 
              fontSize: '16px', 
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>
      )}

      <HighlightCarousel posts={highlightPosts} />

      {userRole === "ADMIN" && (
        <div className="create-post-card">
          <h3>Create New Post (Admin Only)</h3>
          
          <input
            type="text"
            name="title"
            placeholder="Title *"
            value={newPost.title}
            onChange={handleChange}
            className="create-post-title"
            disabled={loading}
          />
          
          <textarea
            name="content"
            placeholder="What's on your mind? *"
            value={newPost.content}
            onChange={handleChange}
            className="create-post-content"
            disabled={loading}
          />

          <label className="file-label">
            <input
              type="file"
              id="image-upload"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
              disabled={loading}
            />
            {newPost.imageFile ? newPost.imageFile.name : "Choose Image (Optional)"}
          </label>

          <button 
            onClick={handlePost} 
            className="create-post-btn"
            disabled={loading || !newPost.title.trim() || !newPost.content.trim()}
            style={{
              opacity: (loading || !newPost.title.trim() || !newPost.content.trim()) ? 0.6 : 1
            }}
          >
            {loading ? "Posting..." : "Post"}
          </button>
          
          {loading && (
            <div style={{textAlign: 'center', marginTop: '10px', color: '#666'}}>
              <small>Creating post... Please wait</small>
            </div>
          )}
        </div>
      )}

      <div className="posts-container">
        {posts.length > 0 ? (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              userRole={userRole}
              onDelete={deletePost}
              onEditStart={handleEditStart}
            />
          ))
        ) : (
          <p className="no-posts">No posts yet.</p>
        )}
      </div>

      {/* Edit Modal Placeholder */}
      {/* {isEditModalOpen && editingPost && (
        <EditPostModal
          post={editingPost}
          onSave={handleEditSave}
          onClose={() => setIsEditModalOpen(false)}
        />
      )} */}
    </div>
  );
};

export default NewsFeed;