import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Post } from '../types';
import { postsApi } from '../lib/backendApi';
import { getCategoryColorClasses } from '../utils/categoryColors';
import { compressImage } from '../utils/compressImage';

interface CreatePostProps {
  user: User;
  onSubmit: (post: Post) => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ user, onSubmit }) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [privacy, setPrivacy] = useState<'public' | 'connections' | 'private'>('public');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['General', 'Technology', 'Business', 'Creativity', 'Education', 'Health & Wellness', 'Money & Finance', 'Career', 'Lifestyle', 'Entertainment', 'Science', 'Relationships'];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      setImageUrl(await compressImage(file));
    } catch (error) {
      console.error('Error handling image:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setSubmitting(true);

    const postData = {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      title,
      content,
      category,
      interests: [], // Empty array since we removed the related interests feature
      timestamp: Date.now(),
      votes: 0,
      solutions: [],
      isSolved: false,
      imageUrl: imageUrl || undefined,
      privacy
    };

    try {
      await onSubmit(postData as any);
      navigate(-1);
    } catch (error) {
      console.error('Failed to create post:', error);
      navigate(-1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Create Problem Post</h1>
        </div>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 flex items-center gap-3">
        <img src={user.avatar} className="w-12 h-12 rounded-full object-cover" alt="Avatar" />
        <div className="space-y-1 flex-1">
          <h4 className="font-semibold text-gray-900">{user.name}</h4>
          <div className="flex gap-2">
            <select 
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as any)}
              className="bg-gray-100 px-3 py-1.5 rounded-full flex items-center gap-1 text-xs font-medium cursor-pointer outline-none transition hover:bg-gray-200"
            >
              <option value="public">🌐 Public</option>
              <option value="connections">👥 Connections</option>
              <option value="private">🔒 Private</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`${getCategoryColorClasses(category)} px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer outline-none transition hover:opacity-80`}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Text Area */}
      <div className="px-4 py-4 space-y-4">
        <input 
          type="text" 
          placeholder="Problem Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-lg font-semibold focus:outline-none placeholder-gray-400 transition-all"
        />
        <textarea 
          placeholder={`What problem are you facing, ${user.name.split(' ')[0]}?`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full min-h-[150px] text-xl focus:outline-none resize-none placeholder-gray-400 transition-all"
        ></textarea>
        
        {/* Image Preview */}
        {imageUrl && (
          <div className="relative">
            <img src={imageUrl} alt="Preview" className="block h-auto max-h-[min(75vh,700px)] w-full rounded-lg object-contain" />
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
      <div className="mx-4 mb-4 p-4 border border-gray-200 rounded-xl flex items-center justify-between bg-white shadow-sm">
        <span className="font-semibold text-sm text-gray-700">Add to your post</span>
        <div className="flex gap-3 text-2xl">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          <i 
            className="fa-solid fa-images text-green-500 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => fileInputRef.current?.click()}
            title="attach image"
          ></i>
        </div>
      </div>

      {/* Submit */}
      <div className="px-4 pb-4">
        <button 
          onClick={handleSubmit}
          disabled={!content.trim() || uploading || submitting}
          className="w-full bg-blue-500 disabled:bg-gray-300 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Posting...
            </>
          ) : uploading ? 'Uploading...' : 'Post Challenge'}
        </button>
      </div>
    </div>
  );
};

export default CreatePost;