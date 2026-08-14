
import React, { useState, useRef } from 'react';
import { User, Post } from '../types';
import { postsApi } from '../lib/backendApi';

interface ComposerModalProps {
  user: User;
  onClose: () => void;
  onSubmit: (post: Post) => void;
}

const ComposerModal: React.FC<ComposerModalProps> = ({ user, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [privacy, setPrivacy] = useState<'public' | 'friends' | 'private'>('public');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['General', 'Technology', 'Business', 'Creative', 'Personal', 'Science', 'Social', 'Health', 'Education', 'Entertainment'];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
    } catch (error) {
      console.error('Error handling image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    const postData = {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      title,
      content,
      category,
      timestamp: Date.now(),
      votes: 0,
      solutions: [],
      isSolved: false,
      imageUrl: imageUrl || undefined,
      privacy
    };

    try {
      const createdPost = await postsApi.createPost(postData);
      onSubmit(createdPost as Post);
      onClose();
    } catch (error) {
      console.error('Failed to create post:', error);
      // Fallback to local submission
      const newPost: Post = {
        id: Math.random().toString(36).substr(2, 9),
        ...postData
      };
      onSubmit(newPost);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-[500px] h-[500px] mx-3 sm:mx-0 rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between shrink-0">
          <div className="w-8"></div>
          <h2 className="text-xl font-bold">Create Problem Post</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-gray-600 transition-colors"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 flex items-center gap-3 shrink-0">
          <img src={user.avatar} className="w-10 h-10 rounded-full" alt="Avatar" />
          <div className="space-y-1">
            <h4 className="font-semibold text-sm">{user.name}</h4>
            <div className="flex gap-2">
              <select 
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as any)}
                className="bg-gray-200 px-2 py-0.5 rounded flex items-center gap-1 text-[11px] font-bold cursor-pointer outline-none"
              >
                <option value="public">🌐 Public</option>
                <option value="friends">👥 Friends</option>
                <option value="private">🔒 Private</option>
              </select>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-gray-200 px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer outline-none"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Text Area */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          <input 
            type="text" 
            placeholder="Problem Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-lg font-semibold focus:outline-none placeholder-gray-400"
          />
          <textarea 
            placeholder={`What problem are you facing, ${user.name.split(' ')[0]}?`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[150px] text-xl focus:outline-none resize-none placeholder-gray-400"
          ></textarea>
          
          {/* Image Preview */}
          {imageUrl && (
            <div className="relative">
              <img src={imageUrl} alt="Preview" className="w-full max-h-[300px] object-cover rounded-lg" />
              <button 
                onClick={() => setImageUrl('')}
                className="absolute top-2 right-2 w-8 h-8 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
        </div>

        {/* Add to Post */}
        <div className="mx-4 mb-4 p-3 border border-gray-300 rounded-lg flex items-center justify-between shrink-0">
          <span className="font-semibold text-sm">Add to your post</span>
          <div className="flex gap-3 text-2xl">
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <i 
              className="fa-solid fa-images text-[#45BD62] cursor-pointer hover:opacity-80"
              onClick={() => fileInputRef.current?.click()}
              title="attach image"
            ></i>
          </div>
        </div>

        {/* Submit */}
        <div className="p-4 shrink-0">
          <button 
            onClick={handleSubmit}
            disabled={!content.trim() || uploading}
            className="w-full bg-[#1877F2] disabled:bg-gray-300 hover:bg-blue-600 text-white font-bold py-2 rounded-lg transition-colors"
          >
            {uploading ? 'Uploading...' : 'Post Challenge'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComposerModal;
