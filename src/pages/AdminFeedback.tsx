import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, FeedbackEntry } from '../types';
import { feedbackApi } from '../lib/backendApi';

const ADMIN_EMAIL = 'bilisamengistutesfa@gmail.com';

interface AdminFeedbackProps {
  user: User;
}

const AdminFeedback: React.FC<AdminFeedbackProps> = ({ user }) => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [error, setError] = useState('');

  // Check admin access
  useEffect(() => {
    if (user.email !== ADMIN_EMAIL) {
      setError('Access denied. Admin access only.');
      setLoading(false);
    }
  }, [user.email]);

  // Load all feedback
  useEffect(() => {
    if (user.email !== ADMIN_EMAIL) return;

    const loadFeedbacks = async () => {
      try {
        const allFeedbacks = await feedbackApi.getAllFeedback();
        setFeedbacks(allFeedbacks);
      } catch (err) {
        console.error('Error loading feedbacks:', err);
        setError('Failed to load feedbacks');
      } finally {
        setLoading(false);
      }
    };

    loadFeedbacks();
  }, [user.email]);

  const filteredFeedbacks = feedbacks.filter(feedback => {
    if (filter === 'all') return true;
    return feedback.category === filter;
  });

  const sortedFeedbacks = filteredFeedbacks.sort((a, b) => b.timestamp - a.timestamp);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryEmoji = (category: string) => {
    const emojis: Record<string, string> = {
      general: '💬',
      bug: '🐛',
      feature: '💡',
      ui: '🎨',
      performance: '⚡',
      security: '🔒'
    };
    return emojis[category] || '📝';
  };

  const getRatingStars = (rating: number) => {
    if (!rating) return '-';
    const stars = '⭐'.repeat(Math.round(rating));
    return stars;
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 p-8 text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-6 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading feedbacks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
              <i className="fa-solid fa-arrow-left text-lg"></i>
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Admin Feedback Dashboard</h1>
              <p className="text-xs text-gray-500">Total feedbacks: {feedbacks.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({feedbacks.length})
          </button>
          {['general', 'bug', 'feature', 'ui', 'performance', 'security'].map(category => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === category ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {getCategoryEmoji(category)} {category.charAt(0).toUpperCase() + category.slice(1)} ({feedbacks.filter(f => f.category === category).length})
            </button>
          ))}
        </div>
      </div>

      {/* Feedback List */}
      <div className="px-4 py-6 max-w-6xl mx-auto">
        {sortedFeedbacks.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No feedback yet</h3>
            <p className="text-gray-500">Feedback submissions will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedFeedbacks.map((feedback) => (
              <div key={feedback.id} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{getCategoryEmoji(feedback.category)}</span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{feedback.subject}</h3>
                        <p className="text-xs text-gray-500">
                          {feedback.userName} • {feedback.email} • {formatDate(feedback.timestamp)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mb-3">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        {feedback.category.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600">
                        Rating: {getRatingStars(feedback.rating)}
                      </span>
                    </div>

                    <p className="text-gray-700 mb-3 whitespace-pre-wrap">{feedback.message}</p>

                    {feedback.attachments && feedback.attachments.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-500 mb-2">Attachments:</p>
                        <div className="flex gap-2">
                          {feedback.attachments.map((attachment, index) => (
                            <div key={index} className="relative">
                              {attachment.startsWith('data:image') ? (
                                <img 
                                  src={attachment} 
                                  alt={`Attachment ${index + 1}`}
                                  className="w-20 h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80"
                                  onClick={() => window.open(attachment, '_blank')}
                                />
                              ) : (
                                <div className="w-20 h-20 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                                  <i className="fa-solid fa-file text-gray-400 text-2xl"></i>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => navigate(`/profile/${feedback.userId}`)}
                      className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition"
                    >
                      View User
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFeedback;