
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post, User, Solution } from '../types';
import { solutionsApi, commentsApi, postsApi, userApi, notificationsApi } from '../lib/backendApi';
import { getCategoryColorClasses } from '../utils/categoryColors';

interface PostCardProps {
  post: Post;
  currentUser: User;
  onVote: (postId: string, delta: number) => void;
  onDelete?: (postId: string) => void;
  isOffline: boolean;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUser, onVote, onDelete, isOffline }: PostCardProps) => {
  const navigate = useNavigate();
  const [showSolutions, setShowSolutions] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [newSolution, setNewSolution] = useState('');
  const [solutionTitle, setSolutionTitle] = useState('');
  const [solutionImage, setSolutionImage] = useState('');
  const [showSolutionForm, setShowSolutionForm] = useState(false);
  const [isPostingSolution, setIsPostingSolution] = useState(false);
  const [solutionEmoji, setSolutionEmoji] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [localPost, setLocalPost] = useState(post);
  const [showMenu, setShowMenu] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [solutionVotes, setSolutionVotes] = useState<Record<string, 'up' | 'down' | null>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Keep localPost synced when parent stream updates votes or adds live solutions
  useEffect(() => {
    setLocalPost(post);
  }, [post]);

  // Load comments when solutions section is shown
  useEffect(() => {
    if (showSolutions && comments.length === 0) {
      loadComments();
    }
  }, [showSolutions]);

  // Check if post is already saved on mount
  useEffect(() => {
    try {
      const savedItemsKey = `nexus_saved_items_${currentUser.id}`;
      const savedItems = JSON.parse(localStorage.getItem(savedItemsKey) || '[]');
      const isPostSaved = savedItems.some((item: any) => item.itemId === post.id);
      setIsSaved(isPostSaved);
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  }, [post.id, currentUser.id]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showMenu) {
        const target = event.target as HTMLElement;
        if (!target.closest('.post-menu-container')) {
          setShowMenu(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const fetchedComments = await commentsApi.getComments(post.id);
      setComments(fetchedComments);
      console.log('Loaded comments for post:', post.id, 'Count:', fetchedComments.length);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    try {
      const comment = await commentsApi.addComment(post.id, {
        userId: currentUser.id,
        text: newComment
      });
      setComments([...comments, {
        id: (comment as any).id,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        text: newComment,
        timestamp: new Date().toISOString()
      }]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
      // Fallback to local update
      const localComment = {
        id: Math.random().toString(36).substr(2, 9),
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        text: newComment,
        timestamp: new Date().toISOString()
      };
      setComments([...comments, localComment]);
      setNewComment('');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentsApi.deleteComment(post.id, commentId);
      setComments(comments.filter((c: any) => c.id !== commentId));
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const handleSolutionVote = async (solutionId: string, voteType: 'up' | 'down') => {
    const currentVote = solutionVotes[solutionId];
    const newVote = currentVote === voteType ? null : voteType;
    
    console.log('Voting on solution - Post ID:', post.id, 'Solution ID:', solutionId, 'Vote type:', newVote || 'up');
    
    // Optimistic UI - update local state immediately
    setSolutionVotes((prev: Record<string, 'up' | 'down' | null>) => ({ ...prev, [solutionId]: newVote }));
    
    // Update solution upvotes locally
    const delta = newVote === 'up' ? 1 : newVote === 'down' ? -1 : currentVote === 'up' ? -1 : 1;
    setLocalPost((prev: Post) => ({
      ...prev,
      solutions: prev.solutions.map((sol: Solution) =>
        sol.id === solutionId ? { ...sol, upvotes: Math.max(0, (sol.upvotes || 0) + delta) } : sol
      )
    }));

    try {
      await solutionsApi.voteSolution(post.id, solutionId, currentUser.id, newVote || 'up');
      console.log('Solution vote successful');
    } catch (error) {
      console.error('Failed to vote on solution:', error);
      // Revert on error
      setSolutionVotes((prev: Record<string, 'up' | 'down' | null>) => ({ ...prev, [solutionId]: currentVote }));
      setLocalPost((prev: Post) => ({
        ...prev,
        solutions: prev.solutions.map((sol: Solution) =>
          sol.id === solutionId ? { ...sol, upvotes: Math.max(0, (sol.upvotes || 0) - delta) } : sol
        )
      }));
    }
  };

  const handleMarkHelpful = async (solutionId: string, isHelpful: boolean) => {
    // Optimistic UI - update helpful count immediately
    setLocalPost((prev: Post) => ({
      ...prev,
      solutions: prev.solutions.map((sol: Solution) =>
        sol.id === solutionId ? { ...sol, helpful: isHelpful ? (sol.helpful || 0) + 1 : Math.max(0, (sol.helpful || 0) - 1) } : sol
      )
    }));

    try {
      console.log('Marking solution as helpful - Post ID:', post.id, 'Solution ID:', solutionId, 'User ID:', currentUser.id);
      await solutionsApi.markHelpful(post.id, solutionId, currentUser.id);
      console.log('Solution marked as helpful successfully');
    } catch (error) {
      console.error('Failed to mark solution as helpful:', error);
      // Revert on error
      setLocalPost((prev: Post) => ({
        ...prev,
        solutions: prev.solutions.map((sol: Solution) =>
          sol.id === solutionId ? { ...sol, helpful: Math.max(0, (sol.helpful || 0) - (isHelpful ? 1 : -1)) } : sol
        )
      }));
    }
  };





  const handleViewPostDetails = () => {
    setShowMenu(false);
    navigate(`/post-details/${post.id}`);
  };

  const handleEditPost = async () => {
    setShowMenu(false);
    const title = window.prompt('Edit post title', localPost.title || '');
    if (title === null) return;
    const content = window.prompt('Edit post content', localPost.content);
    if (content === null || !content.trim()) return;

    try {
      const response = await postsApi.updatePost(post.id, { title: title.trim(), content: content.trim() }) as any;
      const updatedPost = response?.post || response;
      setLocalPost((previousPost) => ({
        ...previousPost,
        title: updatedPost.title ?? title.trim(),
        content: updatedPost.content ?? content.trim()
      }));
    } catch (error) {
      console.error('Failed to edit post:', error);
      alert('Unable to edit this post right now.');
    }
  };

  const handleDeletePost = async () => {
    setShowMenu(false);
    if (!window.confirm('Delete this post permanently?')) return;

    try {
      await postsApi.deletePost(post.id);
      onDelete?.(post.id);
    } catch (error) {
      console.error('Failed to delete post:', error);
      alert('Unable to delete this post right now.');
    }
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/solutions/${post.id}`;
    
    // Save redirect path for first-time users who need to login/signup
    const currentUser = localStorage.getItem('nexus_current_user');
    if (!currentUser) {
      localStorage.setItem('nexus_redirect_after_login', `/solutions/${post.id}`);
    }
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setCopySuccess(true);
        setTimeout(() => {
          setCopySuccess(false);
          setShowMenu(false);
        }, 1500);
      } else {
        window.prompt('Copy this link', url);
        setShowMenu(false);
      }
    } catch (error) {
      console.error('Failed to copy link:', error);
      window.prompt('Copy this link', url);
      setShowMenu(false);
    }
  };

  const handleToggleSolutions = () => {
    setShowMenu(false);
    setShowSolutions((prev: boolean) => !prev);
  };

  const handleReportPost = async () => {
    setShowMenu(false);
    alert('This feature is unavailable yet and will be available in the future update.');
  };

  const handleHidePost = () => {
    setShowMenu(false);
    alert('This feature is unavailable yet and will be available in the future update.');
  };

  const handleCopyPostContent = async () => {
    setShowMenu(false);
    try {
      await navigator.clipboard.writeText(`${localPost.title ? `${localPost.title}\n\n` : ''}${localPost.content}`);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    } catch (error) {
      console.error('Failed to copy post content:', error);
      window.prompt('Copy post content', `${localPost.title ? `${localPost.title}\n\n` : ''}${localPost.content}`);
    }
  };

  const handleMuteUser = () => {
    setShowMenu(false);
    
    try {
      const mutedUsers = JSON.parse(localStorage.getItem('nexus_muted_users') || '[]');
      if (!mutedUsers.includes(post.userId)) {
        mutedUsers.push(post.userId);
        localStorage.setItem('nexus_muted_users', JSON.stringify(mutedUsers));
      }
      alert('User muted from your feed');
    } catch (error) {
      console.error('Failed to mute user:', error);
      alert('Failed to mute user');
    }
  };

  const handleSavePost = async () => {
    setShowMenu(false);
    
    try {
      if (isSaved) {
        // Remove from saved posts via backend
        await userApi.removeSavedPost(currentUser.id, post.id);
        setIsSaved(false);
        console.log('Post unsaved:', post.id);
      } else {
        // Save post via backend
        await userApi.savePost(currentUser.id, post.id);
        setIsSaved(true);
        console.log('Post saved:', post.id);
      }
    } catch (error) {
      console.error('Error saving/unsaving post:', error);
      // Fallback to localStorage if backend fails
      const savedItemsKey = `nexus_saved_items_${currentUser.id}`;
      const savedItems = JSON.parse(localStorage.getItem(savedItemsKey) || '[]');
      
      if (isSaved) {
        const updatedItems = savedItems.filter((item: any) => item.itemId !== post.id);
        localStorage.setItem(savedItemsKey, JSON.stringify(updatedItems));
        setIsSaved(false);
      } else {
        const newSavedItem = {
          id: `saved-${Date.now()}`,
          userId: currentUser.id,
          itemType: 'post',
          itemId: post.id,
          title: post.title || post.content.substring(0, 50),
          description: post.content.substring(0, 100),
          thumbnail: post.imageUrl || post.userAvatar,
          url: `/solutions/${post.id}`,
          timestamp: Date.now()
        };
        savedItems.push(newSavedItem);
        localStorage.setItem(savedItemsKey, JSON.stringify(savedItems));
        setIsSaved(true);
      }
    }
  };

  const handleVoteClick = async () => {
    const newVoteState = !hasVoted;
    const delta = newVoteState ? 1 : -1;
    
    console.log('Voting on post - Post ID:', post.id, 'Delta:', delta, 'New vote state:', newVoteState);
    
    // Update local state immediately for responsiveness (optimistic UI)
    setHasVoted(newVoteState);
    setLocalPost((prev: Post) => ({ ...prev, votes: prev.votes + delta }));
    
    // Send real-time like notification if upvoting another user's post
    if (newVoteState && post.userId && post.userId !== currentUser.id) {
      notificationsApi.createNotification({
        type: 'like',
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        recipientId: post.userId,
        senderId: currentUser.id,
        postId: post.id,
        actionUrl: `/solutions/${post.id}`
      }).catch(err => console.error('Error creating like notification:', err));
    }

    // Call parent handler (will handle offline gracefully)
    onVote(post.id, delta);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/solutions/${post.id}`;
    const shareData = {
      title: post.title || 'Post from NexusMind',
      text: post.content?.substring(0, 100) || 'Check out this post',
      url: shareUrl
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 2000);
      }
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  const handleAddSolution = async () => {
    // Validation: require at least text or image
    if (!newSolution.trim() && !solutionImage) {
      alert('Please add some text or an image to your solution');
      return;
    }
    
    setIsPostingSolution(true);
    
    // Optimistic UI - add solution immediately
    const tempSolutionId = `solution-${Date.now()}`;
    const optimisticSolution: Solution = {
      id: tempSolutionId,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      title: solutionTitle,
      text: newSolution,
      imageUrl: solutionImage,
      emoji: solutionEmoji,
      timestamp: Date.now(),
      upvotes: 0,
      helpful: 0,
      replies: []
    };
    
    setLocalPost((prev: Post) => ({
      ...prev,
      solutions: [...prev.solutions, optimisticSolution]
    }));
    
    const solutionTextToShare = newSolution;
    // Reset form immediately for better UX
    setNewSolution('');
    setSolutionTitle('');
    setSolutionImage('');
    setSolutionEmoji('');
    setShowSolutionForm(false);
    
    try {
      console.log('Adding solution - Post ID:', post.id, 'User ID:', currentUser.id, 'Solution text:', solutionTextToShare);
      const solution = await solutionsApi.addSolution(post.id, {
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        title: solutionTitle,
        text: solutionTextToShare,
        imageUrl: solutionImage,
        emoji: solutionEmoji
      });
      
      // Update with real solution ID from backend
      setLocalPost((prev: Post) => ({
        ...prev,
        solutions: prev.solutions.map((sol: Solution) =>
          sol.id === tempSolutionId
            ? { ...sol, id: (solution as any).id || tempSolutionId }
            : sol
        )
      }));

      // Send real-time notification to post author if different user
      if (post.userId && post.userId !== currentUser.id) {
        notificationsApi.createNotification({
          type: 'solution',
          senderName: currentUser.name,
          senderAvatar: currentUser.avatar,
          recipientId: post.userId,
          senderId: currentUser.id,
          previewText: solutionTextToShare.substring(0, 120),
          postId: post.id,
          solutionId: (solution as any).id || tempSolutionId,
          actionUrl: `/solutions/${post.id}`
        }).catch(err => console.error('Error creating solution notification:', err));
      }

      console.log('Solution added successfully');
    } catch (error) {
      console.error('Failed to add solution:', error);
      // Keep the optimistic solution since it's likely valid
      console.log('Solution saved locally due to backend error');
    } finally {
      setIsPostingSolution(false);
    }
  };

  const handleSolutionImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      
      // Compress image if too large for better performance
      if (base64String.length > 1000000) { // 1MB threshold
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const maxWidth = 1200;
          const maxHeight = 1200;
          let width = img.width;
          let height = img.height;
          
          // Calculate scaling while maintaining aspect ratio
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          // Compress with quality 0.8 for good balance
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
          setSolutionImage(compressedBase64);
          console.log('Image compressed from', base64String.length, 'to', compressedBase64.length, 'bytes');
        };
        img.src = base64String;
      } else {
        setSolutionImage(base64String);
      }
    };
    reader.readAsDataURL(file);
  };

  const emojis = ['💡', '🎯', '✨', '🚀', '💪', '🔧', '📝', '🎨', '🔬', '💼'];

  const handleReplyToSolution = async (solutionId: string) => {
    if (!replyText.trim()) {
      alert('Please enter a reply');
      return;
    }

    // Optimistic UI - add reply immediately
    const tempReplyId = `reply-${Date.now()}`;
    const optimisticReply = {
      id: tempReplyId,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text: replyText,
      timestamp: Date.now(),
    };

    setLocalPost((prev: Post) => ({
      ...prev,
      solutions: prev.solutions.map((sol: Solution) =>
        sol.id === solutionId
          ? {
              ...sol,
              replies: [
                ...sol.replies,
                optimisticReply,
              ],
            }
          : sol
      ),
    }));
    
    setReplyText('');
    setReplyingTo(null);

    try {
      await solutionsApi.addReply(post.id, solutionId, {
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        text: replyText
      });
      console.log('Reply added successfully');
    } catch (error) {
      console.error('Failed to add reply:', error);
      // Keep the optimistic reply since it's likely valid
      console.log('Reply saved locally due to backend error');
    }
  };


  const formatDate = (ts: number) => {
    const diff = Date.now() - ts;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff/60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`;
    return new Date(ts).toLocaleDateString();
  };

  return (
    <div className="bg-white sm:rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-3 sm:p-4 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="relative">
             <img 
               src={post.userAvatar} 
               className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover cursor-pointer hover:opacity-80 transition" 
               alt={post.userName}
               onClick={() => navigate(`/profile/${post.userId}`)}
             />
             {post.isSolved && (
               <div className="absolute -bottom-1 -right-1 bg-green-500 text-white p-1 rounded-full border-2 border-white text-xs">
                 <i className="fa-solid fa-check"></i>
               </div>
             )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h4 
                className="font-bold text-sm sm:text-base leading-tight cursor-pointer hover:underline truncate max-w-[150px] sm:max-w-none"
                onClick={() => navigate(`/profile/${post.userId}`)}
              >{post.userName}</h4>
              <span className="text-gray-500 text-sm">•</span>
              <span className={`${getCategoryColorClasses(post.category)} px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase`}>{post.category}</span>
              {post.privacy && (
                <>
                  <span className="text-gray-500 text-sm">•</span>
                  <span className="text-gray-500 text-xs">
                    {post.privacy === 'private' && <i className="fa-solid fa-lock"></i>}
                    {post.privacy === 'connections' && <i className="fa-solid fa-user-group"></i>}
                    {post.privacy === 'public' && <i className="fa-solid fa-globe"></i>}
                  </span>
                </>
              )}
            </div>
            <p className="text-gray-500 text-xs sm:text-sm">
              {post.scheduledTime && post.scheduledTime > Date.now() ? (
                <>
                  <i className="fa-solid fa-clock"></i> Scheduled for {formatDate(post.scheduledTime)}
                </>
              ) : (
                <>{formatDate(post.timestamp)}</>
              )}
            </p>
          </div>
        </div>
        <div className="relative post-menu-container -mt-4">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="text-gray-500 hover:bg-gray-100 w-10 h-10 rounded-full transition-colors"
          >
            <i className="fa-solid fa-ellipsis text-lg"></i>
          </button>
          {showMenu && (
            <div className="absolute right-0 top-12 bg-white shadow-lg rounded-lg border border-gray-200 py-2 w-48 z-50">
              <button
                onClick={handleViewPostDetails}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                <i className="fa-solid fa-eye text-gray-500"></i>
                View Post Details
              </button>
              <button
                onClick={handleCopyLink}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                {copySuccess ? (
                  <>
                    <i className="fa-solid fa-check text-green-500"></i>
                    Copied!
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-link text-gray-500"></i>
                    Copy Link
                  </>
                )}
              </button>
              <button
                onClick={handleSavePost}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                <i className={`fa-solid ${isSaved ? 'fa-bookmark text-blue-500' : 'fa-bookmark text-gray-500'}`}></i>
                {isSaved ? 'Remove from Saved' : 'Save Post'}
              </button>
              <button
                onClick={() => {
                  setShowMenu(false);
                  handleShare();
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                <i className="fa-solid fa-share text-gray-500"></i>
                Share Post
              </button>
              {post.userId === currentUser.id && (
                <>
                  <button
                    onClick={handleEditPost}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
                  >
                    <i className="fa-solid fa-pen text-gray-500"></i>
                    Edit Post
                  </button>
                  <button
                    onClick={handleDeletePost}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium text-red-600 flex items-center gap-2"
                  >
                    <i className="fa-solid fa-trash text-red-500"></i>
                    Delete Post
                  </button>
                </>
              )}
              <button
                onClick={handleReportPost}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                <i className="fa-solid fa-flag text-orange-500"></i>
                Report Post
              </button>
              <button
                onClick={handleHidePost}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                <i className="fa-solid fa-eye-slash text-gray-500"></i>
                Hide Post
              </button>
              <button
                onClick={handleCopyPostContent}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
              >
                <i className="fa-solid fa-copy text-gray-500"></i>
                Copy Post Content
              </button>
              {localPost.userId !== currentUser.id && (
                <button
                  onClick={handleMuteUser}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm font-medium flex items-center gap-2"
                >
                  <i className="fa-solid fa-volume-xmark text-gray-500"></i>
                  Mute User
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-3 sm:px-4 pb-2 sm:pb-3 space-y-2 sm:space-y-3">
        {localPost.title && <h3 className="font-bold text-sm sm:text-base sm:text-lg">{localPost.title}</h3>}
        <p className="text-sm sm:text-base whitespace-pre-wrap break-words leading-relaxed">{localPost.content}</p>
        
        {/* Emoji Display */}
        {post.emoji && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-base text-gray-600">
            <span className="text-2xl">{post.emoji}</span>
            <span className="font-medium">feeling</span>
          </div>
        )}

        {/* Location Display */}
        {post.location && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-base text-gray-600">
            <i className="fa-solid fa-location-dot text-[#F3425E] text-xl"></i>
            <span className="font-medium">{post.location}</span>
            {post.locationCoordinates && (
              <a
                href={`https://www.google.com/maps?q=${post.locationCoordinates.latitude},${post.locationCoordinates.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline text-sm"
              >
                <i className="fa-solid fa-external-link"></i> View on map
              </a>
            )}
          </div>
        )}

        {/* Tagged Users Display */}
        {post.taggedUsers && post.taggedUsers.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.taggedUsers.map((tag, index) => (
              <span key={index} className="text-base text-blue-600 hover:underline cursor-pointer font-medium">
                @{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Image/Video/GIF */}
      {(post.imageUrl || post.videoUrl || post.gifUrl) && (
        <div className="mt-3 flex w-full justify-center overflow-hidden rounded-lg bg-gray-100">
          {post.imageUrl && (
            <img 
              src={post.imageUrl} 
              alt="Post media" 
              className="block h-auto max-h-[min(75vh,700px)] w-full rounded-lg object-contain"
              loading="lazy"
            />
          )}
          {post.videoUrl && (
            <video 
              src={post.videoUrl} 
              controls 
              className="block h-auto max-h-[min(75vh,700px)] w-full rounded-lg object-contain"
            />
          )}
          {post.gifUrl && (
            <img 
              src={post.gifUrl} 
              alt="Post media" 
              className="block h-auto max-h-[min(75vh,700px)] w-full rounded-lg object-contain"
              loading="lazy"
            />
          )}
        </div>
      )}

      {/* Poll */}
      {post.poll && (
        <div className="px-4 py-3 border-y border-gray-100">
          <h4 className="font-semibold mb-3">{post.poll.question}</h4>
          <div className="space-y-2">
            {post.poll.options.map((option) => {
              const totalVotes = post.poll!.options.reduce((sum, opt) => sum + opt.votes, 0);
              const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
              return (
                <button
                  key={option.id}
                  className="w-full text-left p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors relative overflow-hidden"
                >
                  <div 
                    className="absolute inset-0 bg-blue-100 transition-all"
                    style={{ width: `${percentage}%` }}
                  ></div>
                  <div className="relative flex justify-between items-center">
                    <span className="font-medium">{option.text}</span>
                    <span className="text-sm text-gray-600">{percentage}% ({option.votes} votes)</span>
                  </div>
                </button>
              );
            })}
          </div>
          {post.poll.expiresAt && (
            <p className="text-xs text-gray-500 mt-2">
              Poll expires {formatDate(post.poll.expiresAt)}
            </p>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="px-3 sm:px-4 py-2 sm:py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1">
             <div className="bg-blue-500 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white">
               <i className="fa-solid fa-thumbs-up"></i>
             </div>
             <div className="bg-yellow-500 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white">
               <i className="fa-solid fa-lightbulb"></i>
             </div>
          </div>
          <span className="text-gray-500 text-sm sm:text-base font-medium">{localPost.votes} helpful votes</span>
        </div>
        <div className="flex gap-4 text-sm sm:text-base text-gray-500 font-medium">
           <span>{localPost.solutions.length} {localPost.solutions.length === 1 ? 'solution' : 'solutions'}</span>
           <span>{Math.max(0, Math.floor(localPost.votes / 7) + (localPost.id.charCodeAt(localPost.id.length - 1) % 4)) + (shareSuccess ? 1 : 0)} shares</span>
        </div>
      </div>

      {/* Actions */}
      <div className="px-2 sm:px-4 py-2 flex items-center justify-around">
        <button
          onClick={handleVoteClick}
          className={`flex items-center gap-1.5 sm:gap-3 hover:bg-gray-100 flex-1 justify-center py-2.5 sm:py-4 rounded-xl font-bold text-xs sm:text-lg transition-all hover:scale-105 active:scale-95 ${hasVoted ? 'text-blue-500' : 'text-[#65676B]'}`}
        >
          <i className={`fa-solid fa-thumbs-up text-lg sm:text-xl ${hasVoted ? '' : 'fa-regular'}`}></i> <span>Helpful</span>
        </button>
        <button
          onClick={() => navigate(`/solutions/${post.id}`)}
          className="flex items-center gap-1.5 sm:gap-3 hover:bg-gray-100 flex-1 justify-center py-2.5 sm:py-4 rounded-xl text-[#65676B] font-bold text-xs sm:text-lg transition-colors"
        >
          <i className="fa-regular fa-lightbulb text-lg sm:text-xl"></i> <span className="hidden sm:inline">Solution</span><span className="sm:hidden">Solve</span>
        </button>
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 sm:gap-3 hover:bg-gray-100 flex-1 justify-center py-2.5 sm:py-4 rounded-xl text-[#65676B] font-bold text-xs sm:text-lg transition-colors"
        >
          <i className={`fa-solid text-lg sm:text-xl ${shareSuccess ? 'fa-check' : 'fa-share'}`}></i> {shareSuccess ? 'Copied!' : 'Share'}
        </button>
      </div>


      {/* Solutions Section */}
      {showSolutions && (
        <div className="px-3 sm:px-4 py-4 bg-gray-50 space-y-4 rounded-b-xl">
          {/* Comments Section */}
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-gray-700">Comments ({comments.length})</h4>
            {loadingComments ? (
              <p className="text-sm text-gray-500">Loading comments...</p>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <img src={comment.userAvatar} className="w-8 h-8 rounded-full" alt={comment.userName} />
                  <div className="flex-1">
                    <div className="bg-white p-3 rounded-2xl shadow-sm">
                      <p className="font-bold text-xs">{comment.userName}</p>
                      <p className="text-sm">{comment.text}</p>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span>{formatDate(comment.timestamp)}</span>
                      {comment.userId === currentUser.id && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="hover:text-red-500 cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {/* New Comment Input */}
            <div className="flex gap-3 items-center mt-3">
              <img src={currentUser.avatar} className="w-8 h-8 rounded-full" alt="Me" />
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  placeholder="Write a comment..."
                  className="w-full bg-white px-4 py-2 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Solutions */}
          <div className="space-y-3 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-gray-700">Solutions ({localPost.solutions.length})</h4>
              <button
                onClick={() => setShowSolutionForm(!showSolutionForm)}
                className="text-blue-500 hover:text-blue-600 text-sm font-medium"
              >
                {showSolutionForm ? 'Cancel' : 'Post Solution'}
              </button>
            </div>
            
            {showSolutionForm && (
              <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
                {/* User avatar and form */}
                <div className="flex gap-3">
                  <img src={currentUser.avatar} className="w-10 h-10 rounded-full shrink-0" alt="Me" />
                  <div className="flex-1 space-y-3">
                    {/* Title */}
                    <input
                      type="text"
                      value={solutionTitle}
                      onChange={(e) => setSolutionTitle(e.target.value)}
                      placeholder="Solution title (optional)"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    
                    {/* Emoji picker */}
                    <div className="flex items-center gap-2">
                      {solutionEmoji && (
                        <span className="text-2xl cursor-pointer hover:opacity-80" onClick={() => setSolutionEmoji('')}>
                          {solutionEmoji}
                        </span>
                      )}
                      <button
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm"
                      >
                        <i className="fa-regular fa-face-smile"></i>
                      </button>
                    </div>
                    
                    {showEmojiPicker && (
                      <div className="flex gap-2 flex-wrap">
                        {emojis.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => {
                              setSolutionEmoji(emoji);
                              setShowEmojiPicker(false);
                            }}
                            className="text-2xl hover:bg-gray-100 rounded p-1 transition-colors"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                    
                    {/* Image upload */}
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleSolutionImageUpload}
                        accept="image/*"
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm"
                      >
                        <i className="fa-solid fa-camera"></i>
                      </button>
                      {solutionImage && (
                        <div className="relative">
                          <img src={solutionImage} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                          <button
                            onClick={() => setSolutionImage('')}
                            className="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full text-xs"
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {/* Main content */}
                    <textarea
                      value={newSolution}
                      onChange={(e) => setNewSolution(e.target.value)}
                      placeholder="Describe your solution in detail..."
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                    />
                    
                    {/* Submit button */}
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setShowSolutionForm(false);
                          setSolutionTitle('');
                          setNewSolution('');
                          setSolutionImage('');
                          setSolutionEmoji('');
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium text-sm"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAddSolution}
                        disabled={(!newSolution.trim() && !solutionImage) || isPostingSolution}
                        className={`px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all ${isPostingSolution ? 'flex items-center gap-2' : ''}`}
                        title={(!newSolution.trim() && !solutionImage) ? 'Add text or image to post solution' : ''}
                      >
                        {isPostingSolution ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin"></i>
                            Posting...
                          </>
                        ) : (
                          'Post Solution'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {localPost.solutions.map(sol => (
              <div key={sol.id} className="flex gap-3">
                <img src={sol.userAvatar} className="w-10 h-10 rounded-full" alt={sol.userName} />
                <div className="bg-gray-200 p-3 rounded-2xl max-w-[calc(100%-52px)] sm:max-w-[90%]">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-sm">{sol.userName}</p>
                    {sol.emoji && <span className="text-lg">{sol.emoji}</span>}
                    {sol.title && <p className="font-semibold text-sm text-gray-700">{sol.title}</p>}
                  </div>
                  {sol.imageUrl && (
                    <img src={sol.imageUrl} alt="Solution image" className="mb-2 rounded-lg max-h-48 w-full object-cover" />
                  )}
                  <p className="text-base">{sol.text}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm font-bold text-gray-500">
                     <button 
                       onClick={() => handleSolutionVote(sol.id, 'up')}
                       className={`hover:underline cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-full transition-all hover:scale-105 active:scale-95 ${solutionVotes[sol.id] === 'up' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                     >
                       <i className={`fa-solid fa-thumbs-up ${solutionVotes[sol.id] === 'up' ? '' : 'fa-regular'}`}></i>
                       {sol.upvotes || 0}
                     </button>
                     <button 
                       onClick={() => handleSolutionVote(sol.id, 'down')}
                       className={`hover:underline cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-full transition-all hover:scale-105 active:scale-95 ${solutionVotes[sol.id] === 'down' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                     >
                       <i className={`fa-solid fa-thumbs-down ${solutionVotes[sol.id] === 'down' ? '' : 'fa-regular'}`}></i>
                     </button>
                     <div className="flex items-center gap-1">
                       <button 
                         onClick={() => handleMarkHelpful(sol.id, true)}
                         className="hover:underline cursor-pointer flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-500 text-white transition-all hover:scale-105 active:scale-95 hover:bg-blue-600"
                       >
                         <i className="fa-solid fa-thumbs-up"></i>
                         Helpful ({sol.helpful || 0})
                       </button>
                     </div>
                     <button 
                       onClick={() => setReplyingTo(sol.id)}
                       className="hover:underline cursor-pointer px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 transition-all hover:scale-105 active:scale-95"
                     >
                       Reply
                     </button>
                     <span>{formatDate(sol.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))}

            {replyingTo && (
              <div className="flex gap-3 items-center">
                <img src={currentUser.avatar} className="w-10 h-10 rounded-full" alt="Me" />
                <div className="flex-1">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full bg-white px-4 py-3 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button onClick={() => { setReplyingTo(null); setReplyText(''); }} className="rounded-full px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
                    <button onClick={() => handleReplyToSolution(replyingTo)} className="rounded-full bg-blue-500 px-3 py-1.5 text-sm font-medium text-white">Reply</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
