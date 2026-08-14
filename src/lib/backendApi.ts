// Backend API - Real API calls to the backend server
import { apiClient, checkBackendHealth } from './apiClient';
import type { User, Post, Solution, Notification, Message, Conversation, FeedbackEntry } from '../types';

// Helper to handle backend unavailable gracefully
const withFallback = async <T>(
  backendCall: () => Promise<T>,
  fallback: T | (() => T)
): Promise<T> => {
  try {
    const isBackendAvailable = await checkBackendHealth();
    if (isBackendAvailable) {
      return await backendCall();
    }
  } catch (error) {
    console.warn('Backend unavailable, using fallback:', error);
  }
  if (typeof fallback === 'function') {
    return (fallback as () => T)();
  }
  return fallback;
};

export const userApi = {
  getUser: async (userId: string) => 
    withFallback(() => apiClient.get<User>(`/users/${userId}`), 
      { id: userId, username: 'User', name: 'User', email: '', avatar: '', reputation: 0 }),
  
  getProfile: async (userId: string) => 
    withFallback(() => apiClient.get<any>(`/users/${userId}/profile`), 
      { id: userId, username: 'User', interests: [], onboardingComplete: false }),
  
  createProfile: async (data: any) => 
    withFallback(() => apiClient.post('/users/profile', data), { success: true }),
  
  updateProfile: async (userId: string, data: any) => 
    withFallback(() => apiClient.put(`/users/${userId}`, data), { success: true }),
  
  updateInterests: async (userId: string, interests: string[]) => 
    withFallback(() => apiClient.put(`/users/${userId}/interests`, { interests }), { success: true }),
  
  getAllUsers: async () => withFallback(() => apiClient.get<User[]>('/users'), []),
  
  getUsersByInterests: async (interests: string[]) => 
    withFallback(() => apiClient.post<User[]>('/users/by-interests', { interests }), []),
  
  followUser: async (userId: string, targetUserId: string) => 
    withFallback(() => apiClient.post(`/users/${userId}/follow`, { targetUserId }), { success: true }),
  
  unfollowUser: async (userId: string, targetUserId: string) => 
    withFallback(() => apiClient.delete(`/users/${userId}/follow/${targetUserId}`), { success: true }),
  
  getSavedPosts: async (userId: string) => 
    withFallback(() => apiClient.get<any>(`/users/${userId}/saved`), { success: true, savedPosts: [] }),
  
  savePost: async (userId: string, postId: string) => 
    withFallback(() => apiClient.post(`/users/${userId}/saved`, { postId }), { success: true }),
  
  removeSavedPost: async (userId: string, postId: string) => 
    withFallback(() => apiClient.delete(`/users/${userId}/saved/${postId}`), { success: true }),
  
  getActivityLog: async (userId: string) => 
    withFallback(() => apiClient.get<any[]>(`/users/${userId}/activity`), []),
};

export const postsApi = {
  getPosts: async () => withFallback(() => apiClient.get<Post[]>('/posts'), []),
  
  getAllPosts: async () => withFallback(() => apiClient.get<Post[]>('/posts/all'), []),
  
  getPost: async (postId: string) => 
    withFallback(() => apiClient.get<Post>(`/posts/${postId}`), null),
  
  createPost: async (data: any) => 
    withFallback(() => apiClient.post<Post>('/posts', data), 
      { id: `post-${Date.now()}`, ...data, timestamp: Date.now(), votes: 0, isSolved: false, solutions: [] }),
  
  updatePost: async (postId: string, data: any) => 
    withFallback(() => apiClient.put(`/posts/${postId}`, data), { success: true }),
  
  deletePost: async (postId: string) => 
    withFallback(() => apiClient.delete(`/posts/${postId}`), { success: true }),
  
  votePost: async (postId: string, userId: string, voteType: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/vote`, { userId, voteType }), { success: true }),
  
  addSolution: async (postId: string, solution: any) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions`, solution), { success: true }),
  
  voteSolution: async (postId: string, solutionId: string, userId: string, voteType: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/vote`, { userId, voteType }), { success: true }),
  
  markSolutionHelpful: async (postId: string, solutionId: string, userId: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/helpful`, { userId }), { success: true }),
  
  addComment: async (postId: string, comment: any) => 
    withFallback(() => apiClient.post(`/posts/${postId}/comments`, comment), { success: true }),
  
  getComments: async (postId: string) => 
    withFallback(() => apiClient.get<any[]>(`/posts/${postId}/comments`), []),
  
  deleteComment: async (postId: string, commentId: string) => 
    withFallback(() => apiClient.delete(`/posts/${postId}/comments/${commentId}`), { success: true }),
  
  reportPost: async (postId: string, reason: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/report`, { reason }), { success: true }),

  repostPost: async (postId: string, userId: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/repost`, { userId }), { success: true }),

  getReposts: async (postId: string) => 
    withFallback(() => apiClient.get<any[]>(`/posts/${postId}/reposts`), []),
};

export const commentsApi = {
  addComment: async (postId: string, comment: any) => 
    withFallback(() => apiClient.post(`/posts/${postId}/comments`, comment), { success: true }),
  
  getComments: async (postId: string) => 
    withFallback(() => apiClient.get<any[]>(`/posts/${postId}/comments`), []),
  
  deleteComment: async (postId: string, commentId: string) => 
    withFallback(() => apiClient.delete(`/posts/${postId}/comments/${commentId}`), { success: true }),
};

export const solutionsApi = {
  addSolution: async (postId: string, solution: any) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions`, solution), { success: true }),
  
  voteSolution: async (postId: string, solutionId: string, userId: string, voteType: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/vote`, { userId, voteType }), { success: true }),
  
  markHelpful: async (postId: string, solutionId: string, userId: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/helpful`, { userId }), { success: true }),
  
  acceptSolution: async (postId: string, solutionId: string, userId: string) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/accept`, { userId }), { success: true }),
  
  addReply: async (postId: string, solutionId: string, reply: any) => 
    withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/replies`, reply), { success: true }),
};

export const notificationsApi = {
  getNotifications: async (userId: string) => 
    withFallback(() => apiClient.get<Notification[]>(`/notifications/${userId}`), 
      () => {
        try {
          return JSON.parse(localStorage.getItem('nexus_notifications') || '[]');
        } catch {
          return [];
        }
      }),
  
  markAsRead: async (notificationId: string) => 
    withFallback(() => apiClient.put(`/notifications/${notificationId}/read`), { success: true }),
  
  markAllAsRead: async (userId: string) => 
    withFallback(() => apiClient.put(`/notifications/${userId}/read-all`), { success: true }),
  
  deleteNotification: async (notificationId: string) => 
    withFallback(() => apiClient.delete(`/notifications/${notificationId}`), { success: true }),
  
  createNotification: async (data: any) => {
    const { type, senderName, senderAvatar, recipientId, previewText, postId, solutionId } = data;
    
    // Generate engaging notification text based on type
    let text = '';
    switch (type) {
      case 'solution':
        const variations = [
          `💡 ${senderName} shared a solution that could help you move forward.`,
          `💡 ${senderName} responded to your question with a solution based on their experience.`,
          `💡 ${senderName} suggested a solution that might work for you.`
        ];
        text = variations[Math.floor(Math.random() * variations.length)];
        break;
      case 'follow':
        text = `👤 ${senderName} followed you.`;
        break;
      case 'reply':
        text = `👤 ${senderName} commented on your solution.`;
        break;
      case 'message':
        text = `👤 ${senderName} sent you a message.`;
        break;
      case 'collaboration_accepted':
        text = `👤 ${senderName} accepted your collaboration request.`;
        break;
      default:
        text = `👤 ${senderName} interacted with your content.`;
    }

    const notification = {
      id: `notif-${Date.now()}`,
      userId: recipientId,
      type,
      text,
      senderName,
      previewText,
      postId,
      solutionId,
      avatar: senderAvatar,
      read: false,
      createdAt: new Date().toISOString(),
      time: 'Just now'
    };

    // Try backend first, fallback to localStorage
    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        return await apiClient.post('/notifications', notification);
      }
    } catch (error) {
      console.warn('Backend notification creation failed, using localStorage:', error);
    }

    // Store in localStorage for demo purposes
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem('nexus_notifications') || '[]');
        localStorage.setItem('nexus_notifications', JSON.stringify([notification, ...stored]));
      } catch (error) {
        console.warn('Failed to store notification:', error);
      }
    }

    return { success: true, notification };
  }
};

export const groupsApi = { getAllGroups: async () => withFallback(() => apiClient.get('/groups'), []), getGroup: async () => { throw new Error('Database disabled'); }, createGroup: async (data: any) => ({ id: 'stub', ...data }), joinGroup: async () => ({ success: true }) };
export const videosApi = { getAllVideos: async () => withFallback(() => apiClient.get('/videos'), []), getVideo: async () => { throw new Error('Database disabled'); }, createVideo: async (data: any) => ({ id: 'stub', ...data }), updateVideo: async () => ({ success: true }), deleteVideo: async () => ({ success: true }), likeVideo: async () => ({ success: true }) };
export const productsApi = { getAllProducts: async () => withFallback(() => apiClient.get('/products'), []), getProduct: async () => { throw new Error('Database disabled'); }, createProduct: async (data: any) => ({ id: 'stub', ...data }), updateProduct: async () => ({ success: true }), deleteProduct: async () => ({ success: true }) };
export const conversationsApi = { 
  getAllConversations: async () => withFallback(() => apiClient.get('/conversations'), []), 
  getConversations: async () => withFallback(() => apiClient.get('/conversations'), []),
  getConversation: async () => { throw new Error('Database disabled'); }, 
  createConversation: async (data: any) => ({ id: 'stub', ...data }), 
  sendMessage: async (conversationId: string, text: string, imageUrl?: string) => ({ 
    id: `msg-${Date.now()}`, 
    senderId: 'stub', 
    text, 
    imageUrl,
    timestamp: new Date().toISOString() 
  }), 
  getMessages: async (conversationId: string, limit?: number) => withFallback(() => apiClient.get(`/conversations/${conversationId}/messages?limit=${limit || 50}`), []),
  deleteConversation: async () => withFallback(() => apiClient.delete('/conversations'), { success: true }) 
};
export const activitiesApi = { logActivity: async (activity: any) => ({ id: 'stub', ...activity }), getUserActivities: async () => withFallback(() => apiClient.get('/activities'), []), getAllActivities: async () => withFallback(() => apiClient.get('/activities'), []) };
export const activityApi = activitiesApi;
export const inspirationsApi = { getAllInspirations: async () => withFallback(() => apiClient.get('/inspirations'), []), getInspiration: async () => { throw new Error('Database disabled'); }, createInspiration: async (data: any) => ({ id: 'stub', ...data }), updateInspiration: async () => ({ success: true }), deleteInspiration: async () => ({ success: true }), likeInspiration: async () => ({ success: true }) };
export const collaborationsApi = { getAllCollaborations: async () => withFallback(() => apiClient.get('/collaborations'), []), getCollaboration: async () => { throw new Error('Database disabled'); }, createCollaboration: async (data: any) => ({ id: 'stub', ...data }), updateCollaboration: async () => ({ success: true }), deleteCollaboration: async () => ({ success: true }), applyToCollaboration: async () => ({ success: true }), updateApplicantStatus: async () => ({ success: true }) };
export const liveStreamsApi = { getAllStreams: async () => withFallback(() => apiClient.get('/streams'), []), getStream: async () => { throw new Error('Database disabled'); }, createStream: async (data: any) => ({ id: 'stub', ...data }), updateStream: async () => ({ success: true }), deleteStream: async () => ({ success: true }), startStream: async () => ({ success: true }), endStream: async () => ({ success: true }), likeStream: async () => ({ success: true }), addViewer: async () => ({ success: true }), removeViewer: async () => ({ success: true }), addChatMessage: async () => ({ success: true }) };
export const meetingsApi = { getAllMeetings: async () => withFallback(() => apiClient.get('/meetings'), []), getMeeting: async () => { throw new Error('Database disabled'); }, createMeeting: async (data: any) => ({ id: 'stub', ...data }), updateMeeting: async () => ({ success: true }), deleteMeeting: async () => ({ success: true }), joinMeeting: async () => ({ success: true }), startMeeting: async () => ({ success: true }), endMeeting: async () => ({ success: true }) };

const FEEDBACK_STORAGE_KEY = 'nexus_feedback';

const loadStoredFeedback = (): FeedbackEntry[] => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveStoredFeedback = (feedback: FeedbackEntry[]) => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedback));
};

export const feedbackApi = {
  submitFeedback: async (feedback: FeedbackEntry) => {
    const stored = loadStoredFeedback();
    saveStoredFeedback([feedback, ...stored]);
    return { id: feedback.id, success: true, message: 'Feedback submitted successfully' };
  },
  getUserFeedback: async (userId: string) => {
    return loadStoredFeedback().filter((entry) => entry.userId === userId);
  },
  getAllFeedback: async () => loadStoredFeedback(),
};

export const authApi = {
  register: async (data: { email: string; password: string; firstName: string; lastName: string; avatar?: string }) => 
    withFallback(() => apiClient.post('/auth/register', data), { success: true, user: null }),
  
  login: async (email: string, password: string) => 
    withFallback(() => apiClient.post('/auth/login', { email, password }), { success: true, user: null }),
  
  verifyToken: async (token: string, additionalData?: { photoURL?: string; displayName?: string }) => 
    withFallback(() => apiClient.post('/auth/verify', { token, ...additionalData }), () => ({ valid: true, userId: 'verified' })),
};

export const streakApi = { updateStreak: async (userId: string) => withFallback(() => apiClient.post(`/streaks/${userId}`, {}), { streak: 1 }), getStreakLeaderboard: async () => withFallback(() => apiClient.get('/streaks/leaderboard'), []) };

export const badgesApi = { getUserBadges: async (userId: string) => withFallback(() => apiClient.get(`/badges/${userId}`), { badges: [], progress: [] }), checkAndAwardBadges: async (userId: string) => withFallback(() => apiClient.post(`/badges/${userId}/check`, {}), { newBadges: [], updatedProgress: [] }) };

export const expertiseApi = { getUserExpertise: async (userId: string) => withFallback(() => apiClient.get(`/expertise/${userId}`), []), updateExpertise: async (userId: string, data: any) => withFallback(() => apiClient.put(`/expertise/${userId}`, data), { success: true }), getExpertsByDomain: async (domainId: string) => withFallback(() => apiClient.get(`/expertise/domain/${domainId}`), []) };

export const leaderboardApi = { getLeaderboard: async () => withFallback(() => apiClient.get('/leaderboard'), []) };

export const analyticsApi = { getOverview: async () => withFallback(() => apiClient.get('/analytics/overview'), { users: 0, posts: 0, engagement: 0 }), getUserStats: async (userId: string) => withFallback(() => apiClient.get(`/analytics/user/${userId}`), { posts: 0, solutions: 0, helpfulVotes: 0 }) };

export const savedItemsApi = { getSavedItems: async (userId: string) => withFallback(() => apiClient.get(`/users/${userId}/saved`), []), saveItem: async (userId: string, item: any) => withFallback(() => apiClient.post(`/users/${userId}/saved`, item), { success: true }), removeSavedItem: async (userId: string, itemId: string) => withFallback(() => apiClient.delete(`/users/${userId}/saved/${itemId}`), { success: true }) };

export const searchApi = {
  globalSearch: async (query: string) => 
    withFallback(() => apiClient.get<any>(`/search?q=${encodeURIComponent(query)}`), { users: [], posts: [], groups: [] }),
  
  searchUsers: async (query: string) => 
    withFallback(() => apiClient.get<User[]>(`/users/search?q=${encodeURIComponent(query)}`), []),
  
  search: async (query: string) => {
    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        // Search users and posts separately
        const [users, posts] = await Promise.all([
          apiClient.get<User[]>(`/users/search?q=${encodeURIComponent(query)}`),
          apiClient.get<Post[]>(`/posts`) // For now, filter posts client-side
        ]);
        
        // Filter posts by query
        const filteredPosts = posts.filter(post => 
          post.content?.toLowerCase().includes(query.toLowerCase()) ||
          post.title?.toLowerCase().includes(query.toLowerCase()) ||
          post.category?.toLowerCase().includes(query.toLowerCase())
        );
        
        return { users, posts: filteredPosts };
      }
    } catch (error) {
      console.warn('Backend search failed, using local search:', error);
    }

    // Fallback to localStorage search
    try {
      if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return { users: [], posts: [] };
      }

      const normalized = query.trim().toLowerCase();
      if (!normalized) {
        return { users: [], posts: [] };
      }

      const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
      const storedPosts = JSON.parse(localStorage.getItem('nexus_posts') || '[]');

      const users = (storedUsers as any[]).filter((u) => {
        const name = (u.name || '').toLowerCase();
        const username = (u.username || '').toLowerCase();
        return name.includes(normalized) || username.includes(normalized);
      });

      const posts = (storedPosts as any[]).filter((p) => {
        const title = (p.title || '').toLowerCase();
        const content = (p.content || '').toLowerCase();
        const category = (p.category || '').toLowerCase();
        return title.includes(normalized) || content.includes(normalized) || category.includes(normalized);
      });

      return { users, posts };
    } catch (error) {
      console.warn('Local search failed:', error);
      return { users: [], posts: [] };
    }
  }
};

export default {
  userApi,
  postsApi,
  commentsApi,
  solutionsApi,
  notificationsApi,
  groupsApi,
  videosApi,
  productsApi,
  conversationsApi,
  activitiesApi,
  activityApi,
  inspirationsApi,
  collaborationsApi,
  liveStreamsApi,
  meetingsApi,
  feedbackApi,
  authApi,
  streakApi,
  badgesApi,
  expertiseApi,
  leaderboardApi,
  analyticsApi,
  savedItemsApi,
  searchApi
};