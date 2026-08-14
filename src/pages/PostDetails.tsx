import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { User, Post } from '../types';
import { postsApi } from '../lib/backendApi';

interface PostDetailsProps {
  user: User;
  posts: Post[];
}

const PostDetails: React.FC<PostDetailsProps> = ({ user, posts }) => {
  const navigate = useNavigate();
  const { postId } = useParams<{ postId: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  React.useEffect(() => {
    if (postId) {
      const foundPost = posts.find(p => p.id === postId);
      if (foundPost) {
        setPost(foundPost);
        setEditTitle(foundPost.title || '');
        setEditContent(foundPost.content || '');
      }
    }
  }, [postId, posts]);

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const handleEditPost = async () => {
    if (!post || !editTitle.trim() && !editContent.trim()) return;
    
    try {
      await postsApi.updatePost(post.id, { title: editTitle, content: editContent });
      setPost({ ...post, title: editTitle, content: editContent });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update post:', error);
      alert('Failed to update post. Please try again.');
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) return;
    
    try {
      await postsApi.deletePost(post.id);
      navigate('/');
    } catch (error) {
      console.error('Failed to delete post:', error);
      alert('Failed to delete post. Please try again.');
    }
  };

  if (!post) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <i className="fa-solid fa-arrow-left text-gray-700 text-lg"></i>
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Post Details</h1>
      </div>

      {/* Post Content */}
      <div className="px-4 py-4">
        {/* User Info */}
        <div className="flex items-start gap-3 mb-4">
          <img 
            src={post.userAvatar} 
            alt={post.userName} 
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">{post.userName}</span>
              <span className="text-gray-500 text-sm">•</span>
              <span className="text-gray-500 text-sm">{formatTimeAgo(post.timestamp)}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-bold uppercase">{post.category}</span>
              {post.privacy && (
                <span className="text-gray-500 text-xs">
                  {post.privacy === 'private' && <i className="fa-solid fa-lock"></i>}
                  {post.privacy === 'connections' && <i className="fa-solid fa-user-group"></i>}
                  {post.privacy === 'public' && <i className="fa-solid fa-globe"></i>}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Post Text */}
        {isEditing ? (
          <div className="space-y-3 mb-4">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Post title (optional)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="What's on your mind?"
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={handleEditPost}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
              >
                Save Changes
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditTitle(post.title || '');
                  setEditContent(post.content || '');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {post.title && <h3 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h3>}
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed mb-4">{post.content}</p>
          </>
        )}

        {/* Post Image */}
        {post.imageUrl && (
          <div className="mb-4">
            <img src={post.imageUrl} className="w-full max-h-[500px] object-cover rounded-lg" alt="Post Content" />
          </div>
        )}

        {/* Status Indicator */}
        <div className="mb-4">
          {post.isSolved ? (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 px-4 py-2 rounded-full">
              <i className="fa-solid fa-check-circle text-green-600"></i>
              <span className="text-green-700 font-semibold text-sm">Solved</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-4 py-2 rounded-full">
              <i className="fa-solid fa-search text-blue-600"></i>
              <span className="text-blue-700 font-semibold text-sm">Looking for Solutions</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 py-3 border-t border-b border-gray-200 mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-500 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white">
              <i className="fa-solid fa-thumbs-up"></i>
            </div>
            <span className="text-gray-500 text-sm font-medium">{post.votes} people found this helpful</span>
          </div>
          <div className="flex gap-4 text-sm text-gray-500 font-medium">
            <span>{post.solutions.length} solutions</span>
          </div>
        </div>

        {/* Action Buttons */}
        {post.userId === user.id && (
          <div className="flex gap-3">
            <button
              onClick={() => {
                setIsEditing(true);
                setEditTitle(post.title || '');
                setEditContent(post.content || '');
              }}
              className="flex-1 rounded-2xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-600"
            >
              Edit Post
            </button>
            <button
              onClick={handleDeletePost}
              className="flex-1 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Delete Post
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetails;
