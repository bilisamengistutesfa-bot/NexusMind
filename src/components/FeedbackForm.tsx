import React, { useState, useRef } from 'react';
import { User, FeedbackEntry } from '../types';
import { feedbackApi } from '../lib/backendApi';

interface FeedbackFormProps {
  user: User;
  onClose?: () => void;
  onSuccess?: () => void;
}

type FeedbackCategory = 'general' | 'bug' | 'feature' | 'ui' | 'performance' | 'security';
type FeedbackRating = 'positive' | 'neutral' | 'negative';

const FeedbackForm: React.FC<FeedbackFormProps> = ({ user, onClose, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('general');
  const [rating, setRating] = useState<FeedbackRating | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories: { value: FeedbackCategory; label: string; emoji: string }[] = [
    { value: 'general', label: 'General', emoji: '💬' },
    { value: 'bug', label: 'Bug', emoji: '🐛' },
    { value: 'feature', label: 'Feature', emoji: '💡' },
    { value: 'ui', label: 'UI/UX', emoji: '🎨' },
    { value: 'performance', label: 'Performance', emoji: '⚡' },
    { value: 'security', label: 'Security', emoji: '�' },
  ];

  const ratings: { value: FeedbackRating; emoji: string }[] = [
    { value: 'positive', emoji: '😊' },
    { value: 'neutral', emoji: '😐' },
    { value: 'negative', emoji: '😞' },
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          setError('File size must be less than 5MB');
          continue;
        }

        // Handle image files
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            
            // Compress if too large
            if (base64String.length > 100000) { // 100KB limit
              const img = new Image();
              img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const maxWidth = 800;
                const scale = Math.min(maxWidth / img.width, 1);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                setAttachments(prev => [...prev, compressedBase64]);
              };
              img.src = base64String;
            } else {
              setAttachments(prev => [...prev, base64String]);
            }
          };
          reader.readAsDataURL(file);
        } 
        // Handle video files (screen recordings)
        else if (file.type.startsWith('video/')) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            // For videos, we'll store the base64 but limit size
            if (base64String.length > 500000) { // 500KB limit for videos
              setError('Video file is too large. Please use a shorter recording or compress it.');
            } else {
              setAttachments(prev => [...prev, base64String]);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      setError('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      setError('Please share your feedback with us.');
      return;
    }

    setSubmitting(true);
    setError('');

    const feedback: FeedbackEntry = {
      id: Date.now().toString(),
      userId: user.id, // This is the Firebase UID, backend will handle conversion
      userName: user.name,
      userAvatar: user.avatar,
      email: user.email || '',
      category,
      subject: category.charAt(0).toUpperCase() + category.slice(1) + ' Feedback',
      message: message.trim(),
      rating: rating === 'positive' ? 5 : rating === 'neutral' ? 3 : rating === 'negative' ? 1 : 0,
      timestamp: Date.now(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    try {
      await feedbackApi.submitFeedback(feedback);
      setSuccess(true);
      setMessage('');
      setCategory('general');
      setRating(null);
      setAttachments([]);
      onSuccess?.();
      setTimeout(() => {
        setSuccess(false);
        onClose?.();
      }, 2000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to send feedback right now.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center">
        <div className="text-6xl mb-4">✨</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Thank you!</h3>
        <p className="text-gray-600">Your voice matters. Thank you for helping us build NexusMind.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Help Shape NexusMind</h2>
        <p className="text-sm text-gray-500 mt-1">Help us make NexusMind better for you.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 mb-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">How are you feeling?</label>
          <div className="flex gap-3">
            {ratings.map((r) => (
              <button
                key={r.value}
                onClick={() => setRating(rating === r.value ? null : r.value)}
                className={`text-3xl p-3 rounded-xl transition-all duration-300 ${
                  rating === r.value
                    ? 'bg-blue-100 ring-2 ring-blue-500 scale-110'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {r.emoji}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Category</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  category === cat.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">What could we improve?</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="Tell us what's on your mind..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
          />
          <p className="text-xs text-gray-500 mt-2">Every message is read by our small team. Thank you for helping us build NexusMind.</p>
        </div>

        {/* Attachments Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Attachments (optional)</label>
          <div className="space-y-3">
            {/* Attachment Preview */}
            {attachments.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {attachments.map((attachment, index) => (
                  <div key={index} className="relative group">
                    {attachment.startsWith('data:image') ? (
                      <img 
                        src={attachment} 
                        alt={`Attachment ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                      />
                    ) : (
                      <div className="w-full h-24 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                        <i className="fa-solid fa-video text-gray-400 text-2xl"></i>
                      </div>
                    )}
                    <button
                      onClick={() => removeAttachment(index)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Upload Button */}
            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*,video/*"
                multiple
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="fa-solid fa-paperclip"></i>
                {uploading ? 'Uploading...' : 'Attach Media'}
              </button>
              <span className="text-xs text-gray-500">Images and screen recordings (max 5MB)</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 rounded-full border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !message.trim()}
            className="flex-1 rounded-full bg-blue-500 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Sending...' : 'Send Feedback'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;
