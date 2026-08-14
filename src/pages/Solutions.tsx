import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { User, Post, Solution, SolutionReply } from '../types';
import { notificationsApi, solutionsApi } from '../lib/backendApi';
import { useOffline } from '../hooks/useOffline';
import OfflineMessage from '../components/OfflineMessage';

interface SolutionsProps {
  user: User;
  posts: Post[];
}

const Solutions: React.FC<SolutionsProps> = ({ user, posts }) => {
  const navigate = useNavigate();
  const { postId } = useParams<{ postId: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [newSolutionText, setNewSolutionText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [showReplies, setShowReplies] = useState<Set<string>>(new Set());
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const solutionsEndRef = useRef<HTMLDivElement | null>(null);
  const solutionsContainerRef = useRef<HTMLDivElement | null>(null);
  const isOffline = useOffline();

  useEffect(() => {
    if (postId) {
      const foundPost = posts.find(p => p.id === postId);
      if (foundPost) {
        setPost(foundPost);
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

  const handlePostSolution = async () => {
    if ((!newSolutionText.trim() && !selectedImage) || !post) return;

    console.log('Posting solution - Post ID:', post.id, 'User ID:', user.id, 'Solution text:', newSolutionText);

    const newSolution: Solution = {
      id: `solution-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      text: newSolutionText,
      timestamp: Date.now(),
      upvotes: 0,
      helpful: 0,
      replies: [],
      imageUrl: selectedImage || undefined,
    };

    try {
      const result = await solutionsApi.addSolution(post.id, {
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        text: newSolutionText,
        imageUrl: selectedImage || undefined
      });
      console.log('Solution posted successfully:', result);

      const updatedPost = {
        ...post,
        solutions: [...post.solutions, newSolution],
      };

      setPost(updatedPost);
      setNewSolutionText('');
      setSelectedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Create notification for post author (if different from solution author)
      if (post.userId !== user.id) {
        const previewText = newSolutionText.length > 150 
          ? newSolutionText.substring(0, 150) + '...' 
          : newSolutionText;
        
        notificationsApi.createNotification({
          type: 'solution',
          senderName: user.name,
          senderAvatar: user.avatar,
          recipientId: post.userId,
          previewText,
          postId: post.id,
          solutionId: newSolution.id
        });
      }

      requestAnimationFrame(() => {
        solutionsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
    } catch (error) {
      console.error('Failed to post solution:', error);
    }
  };

  const handleHelpful = async (solutionId: string) => {
    if (!post) return;
    
    console.log('Marking solution as helpful - Post ID:', post.id, 'Solution ID:', solutionId, 'User ID:', user.id);
    
    try {
      const result = await solutionsApi.markHelpful(post.id, solutionId, user.id);
      const updatedSolutions = post.solutions.map(s => 
        s.id === solutionId ? { ...s, helpful: (s.helpful || 0) + 1 } : s
      );
      setPost({ ...post, solutions: updatedSolutions });
      console.log('Solution marked as helpful successfully - New count:', result.helpful);
    } catch (error) {
      console.error('Failed to mark solution as helpful:', error);
    }
  };

  const handleHelpedMe = async (solutionId: string) => {
    if (!post || post.userId !== user.id) return;
    
    console.log('Accepting solution - Post ID:', post.id, 'Solution ID:', solutionId, 'User ID:', user.id);
    
    try {
      const result = await solutionsApi.acceptSolution(post.id, solutionId, user.id);
      const updatedSolutions = post.solutions.map(s => 
        s.id === solutionId ? { ...s, accepted: !s.accepted } : s
      );
      setPost({ ...post, solutions: updatedSolutions });
      console.log('Solution acceptance toggled successfully - Accepted:', result.accepted);
    } catch (error) {
      console.error('Failed to accept solution:', error);
    }
  };

  const handleReply = async (solutionId: string) => {
    if (!replyText.trim() || !post) return;

    console.log('Adding reply to solution - Post ID:', post.id, 'Solution ID:', solutionId, 'User ID:', user.id, 'Reply text:', replyText);

    const newReply: SolutionReply = {
      id: `reply-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      text: replyText,
      timestamp: Date.now(),
    };

    try {
      const result = await solutionsApi.addReply(post.id, solutionId, {
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        text: replyText
      });
      
      const updatedSolutions = post.solutions.map(s => 
        s.id === solutionId 
          ? { ...s, replies: [...s.replies, newReply] }
          : s
      );

      setPost({ ...post, solutions: updatedSolutions });
      setReplyText('');
      setReplyingTo(null);
      console.log('Reply added successfully');
    } catch (error) {
      console.error('Failed to add reply:', error);
    }
  };

  const handleSolutionVote = async (solutionId: string, voteType: 'up' | 'down') => {
    if (!post) return;
    
    console.log('Voting on solution - Post ID:', post.id, 'Solution ID:', solutionId, 'Vote type:', voteType, 'User ID:', user.id);
    
    try {
      const result = await solutionsApi.voteSolution(post.id, solutionId, user.id, voteType);
      const delta = voteType === 'up' ? 1 : -1;
      const updatedSolutions = post.solutions.map(s => 
        s.id === solutionId ? { ...s, upvotes: Math.max(0, (s.upvotes || 0) + delta) } : s
      );
      setPost({ ...post, solutions: updatedSolutions });
      console.log('Solution vote successful - New upvote count:', result.upvotes);
    } catch (error) {
      console.error('Failed to vote on solution:', error);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const emojis = ['😀', '😂', '🤔', '👍', '👎', '❤️', '🔥', '💡', '🎉', '🙏', '💪', '✨'];
  
  const handleEmojiClick = (emoji: string) => {
    setNewSolutionText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const toggleReplies = (solutionId: string) => {
    console.log('Toggling replies for solution ID:', solutionId);
    setShowReplies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(solutionId)) {
        newSet.delete(solutionId);
        console.log('Hiding replies for solution:', solutionId);
      } else {
        newSet.add(solutionId);
        console.log('Showing replies for solution:', solutionId);
      }
      return newSet;
    });
  };

  if (!post) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Solutions</h1>
          <span className="text-gray-500 text-sm">{post.solutions.length} solutions</span>
        </div>
      </div>

      {/* Original Post */}
      <div className="px-4 py-4 border-b border-gray-200">
        <div className="flex items-start gap-3">
          <img 
            src={post.userAvatar} 
            alt={post.userName} 
            className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition"
            onClick={() => navigate(`/profile/${post.userId}`)}
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span 
                className="font-semibold text-gray-900 cursor-pointer hover:underline"
                onClick={() => navigate(`/profile/${post.userId}`)}
              >{post.userName}</span>
              <span className="text-gray-500 text-sm">{formatTimeAgo(post.timestamp)}</span>
            </div>
            <p className="text-gray-800 mt-1 font-medium">{post.title}</p>
            <p className="text-gray-600 mt-1">{post.content}</p>
          </div>
        </div>
      </div>

      {/* All Solutions Section */}
      <div ref={solutionsContainerRef} className="flex-1 overflow-y-auto px-4 py-6 pb-40 max-w-2xl mx-auto">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">All Solutions</h2>

        {post.solutions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i className="fa-regular fa-lightbulb text-3xl text-gray-400"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No solutions yet</h3>
            <p className="text-gray-500">Your insight could help solve this challenge!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {post.solutions.map((solution) => (
              <div key={solution.id} className={`border rounded-xl p-4 transition-all ${solution.accepted ? 'border-green-500 bg-green-50 shadow-sm' : 'border-gray-200 bg-white shadow-sm'}`}>
                {solution.accepted && (
                  <div className="flex items-center gap-2 mb-3 text-green-700">
                    <i className="fa-solid fa-check-circle"></i>
                    <span className="text-sm font-semibold">Accepted Solution</span>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <img 
                    src={solution.userAvatar} 
                    alt={solution.userName} 
                    className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition"
                    onClick={() => navigate(`/profile/${solution.userId}`)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span 
                        className="font-semibold text-gray-900 cursor-pointer hover:underline"
                        onClick={() => navigate(`/profile/${solution.userId}`)}
                      >{solution.userName}</span>
                      <span className="text-gray-500 text-sm">{formatTimeAgo(solution.timestamp)}</span>
                    </div>
                    <p className="text-gray-800 mt-1">{solution.text}</p>
                    {solution.imageUrl && (
                      <img 
                        src={solution.imageUrl} 
                        alt="Solution attachment" 
                        className="mt-2 rounded-xl max-h-48 w-full object-cover"
                      />
                    )}

                    {/* Interaction Buttons */}
                    <div className="flex items-center gap-4 mt-3">
                      <button 
                        onClick={() => handleSolutionVote(solution.id, 'up')}
                        className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors"
                      >
                        <i className="fa-regular fa-thumbs-up text-sm"></i>
                        <span className="text-sm">{solution.upvotes || 0}</span>
                      </button>
                      <button 
                        onClick={() => handleHelpful(solution.id)}
                        className="flex items-center gap-1 text-gray-500 hover:text-green-600 transition-colors"
                      >
                        <i className="fa-regular fa-heart text-sm"></i>
                        <span className="text-sm">{solution.helpful || 0} Helpful</span>
                      </button>
                      {post.userId === user.id && (
                        <button 
                          onClick={() => handleHelpedMe(solution.id)}
                          className={`flex items-center gap-1 transition-colors ${
                            solution.accepted 
                              ? 'text-green-600 hover:text-green-700' 
                              : 'text-gray-500 hover:text-green-600'
                          }`}
                        >
                          <i className={`fa-solid ${solution.accepted ? 'fa-check-circle' : 'fa-circle'} text-sm`}></i>
                          <span className="text-sm">{solution.accepted ? 'Accepted' : 'Accept'}</span>
                        </button>
                      )}
                      <button 
                        onClick={() => setReplyingTo(solution.id)}
                        className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors"
                      >
                        <i className="fa-regular fa-comment text-sm"></i>
                        <span className="text-sm">Reply</span>
                      </button>
                      {solution.replies.length > 0 && (
                        <button 
                          onClick={() => toggleReplies(solution.id)}
                          className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors"
                        >
                          <i className="fa-regular fa-comment text-sm"></i>
                          <span className="text-sm">Replies ({solution.replies.length})</span>
                        </button>
                      )}
                    </div>

                    {/* Reply Input */}
                    {replyingTo === solution.id && (
                      <div className="mt-4 flex items-start gap-3">
                        <img 
                          src={user.avatar} 
                          alt={user.name} 
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <input
                            type="text"
                            placeholder="Write a reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            autoFocus
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText('');
                              }}
                              className="px-4 py-1.5 text-gray-600 hover:bg-gray-100 rounded-full text-sm transition"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleReply(solution.id)}
                              className="px-4 py-1.5 bg-blue-500 text-white rounded-full text-sm hover:bg-blue-600 transition"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Nested Replies */}
                    {showReplies.has(solution.id) && solution.replies.length > 0 && (
                      <div className="mt-4 space-y-3 pl-4 border-l-2 border-gray-200">
                        {solution.replies.map((reply) => (
                          <div key={reply.id} className="flex items-start gap-3">
                            <img 
                              src={reply.userAvatar} 
                              alt={reply.userName} 
                              className="w-8 h-8 rounded-full object-cover cursor-pointer hover:opacity-80 transition"
                              onClick={() => navigate(`/profile/${reply.userId}`)}
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span 
                                  className="font-semibold text-gray-900 text-sm cursor-pointer hover:underline"
                                  onClick={() => navigate(`/profile/${reply.userId}`)}
                                >{reply.userName}</span>
                                <span className="text-gray-500 text-xs">{formatTimeAgo(reply.timestamp)}</span>
                              </div>
                              <p className="text-gray-700 text-sm mt-1">{reply.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={solutionsEndRef} />
          </div>
        )}
      </div>

      {/* Post Solution Input */}
      <div className="sticky bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-t border-gray-200 px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-4">
        {/* Offline error message */}
        {isOffline && <OfflineMessage autoHide />}
        {/* Image preview */}
        {selectedImage && (
          <div className="mb-3 relative">
            <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-xl" />
            <button
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}
        {/* Emoji picker */}
        {showEmojiPicker && (
          <div className="mb-3 p-3 bg-gray-100 rounded-xl">
            <div className="grid grid-cols-6 gap-2">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-2xl hover:bg-gray-200 rounded p-1 transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover shrink-0"
          />
          <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2 min-w-0 overflow-hidden">
            <input
              type="text"
              placeholder="Suggest a solution..."
              value={newSolutionText}
              onChange={(e) => setNewSolutionText(e.target.value)}
              className="flex-1 bg-transparent focus:outline-none text-gray-800 min-w-0"
            />
            <button 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="text-gray-500 hover:text-gray-700 shrink-0"
            >
              <i className="fa-regular fa-face-smile text-lg"></i>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="text-gray-500 hover:text-gray-700 shrink-0"
            >
              <i className="fa-solid fa-paperclip text-lg"></i>
            </button>
          </div>
          <button
            onClick={handlePostSolution}
            disabled={(!newSolutionText.trim() && !selectedImage) || isOffline}
            className="w-full max-w-full sm:w-auto sm:max-w-none px-4 py-2 bg-blue-500 text-white rounded-full text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 transition"
          >
            Post Solution
          </button>
        </div>
      </div>
    </div>
  );
};

export default Solutions;
