import React from 'react';
import { Post, User } from '../types';

interface PostDetailModalProps {
  post: Post;
  currentUser: User;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isOwner?: boolean;
}

const PostDetailModal: React.FC<PostDetailModalProps> = ({ post, currentUser, onClose, onEdit, onDelete, isOwner = false }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Post Details</h2>
            <p className="text-sm text-gray-500">View and manage this post.</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>
        <div className="px-4 py-5 space-y-4">
          <div className="flex items-center gap-3">
            <img src={post.userAvatar} alt={post.userName} className="w-12 h-12 rounded-full object-cover" />
            <div>
              <p className="font-semibold text-gray-900">{post.userName}</p>
              <p className="text-sm text-gray-500">{post.category || 'General'}</p>
              <p className="text-xs text-gray-400">{new Date(post.timestamp).toLocaleDateString()}</p>
            </div>
          </div>
          {post.title && <h3 className="text-lg font-bold text-gray-900">{post.title}</h3>}
          <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500">Votes</p>
              <p className="font-semibold text-gray-900">{post.votes || 0}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500">Solutions</p>
              <p className="font-semibold text-gray-900">{post.solutions?.length || 0}</p>
            </div>
          </div>
          
          {post.imageUrl && (
            <div className="rounded-lg overflow-hidden">
              <img src={post.imageUrl} alt="Post image" className="w-full h-auto object-cover" />
            </div>
          )}
          
          {isOwner && (
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={onEdit} className="w-full rounded-2xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-600">
                Edit Post
              </button>
              <button onClick={onDelete} className="w-full rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100">
                Delete Post
              </button>
            </div>
          )}
          
          <div className="border-t border-gray-200 pt-4">
            <p className="text-xs text-gray-400">Post ID: {post.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetailModal;
