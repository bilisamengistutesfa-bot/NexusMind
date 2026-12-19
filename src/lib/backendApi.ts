// Backend API - Real API calls to the backend server
import { apiClient, checkBackendHealth } from './apiClient';
import type { User, Post, Solution, Notification, Message, Conversation, FeedbackEntry } from '../types';
import { createNotification as createFirebaseRealtimeNotification, NotificationType } from './notifications';
import {
  addLocalCommentForPost,
  getAllCommunityUsers,
  getCommunityFeedsSnapshot,
  getCommunityUserById,
  getLocalCommentsForPost,
  isCommunityPostId,
  isCommunityUserId,
  markPostDeletedLocally,
  mergeAllCommunityFeeds,
  recordAddedSolutionLocally,
  recordPostEditLocally,
  recordVoteDeltaLocally,
  saveCustomPostLocally,
  searchCommunity
} from './communityFeedEngine';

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
  getUser: async (userId: string) => {
    if (isCommunityUserId(userId)) {
      return getCommunityUserById(userId) || { id: userId, username: 'User', name: 'User', email: '', avatar: '', reputation: 0 };
    }
    return withFallback(() => apiClient.get<User>(`/users/${userId}`), 
      () => getCommunityUserById(userId) || { id: userId, username: 'User', name: 'User', email: '', avatar: '', reputation: 0 });
  },
  
  getProfile: async (userId: string) => {
    if (isCommunityUserId(userId)) {
      return getCommunityUserById(userId) || { id: userId, username: 'User', interests: [], onboardingComplete: false };
    }
    return withFallback(() => apiClient.get<any>(`/users/${userId}/profile`), 
      () => getCommunityUserById(userId) || { id: userId, username: 'User', interests: [], onboardingComplete: false });
  },
  
  createProfile: async (data: any) => 
    withFallback(() => apiClient.post('/users/profile', data), { success: true }),
  
  updateProfile: async (userId: string, data: any) => 
    withFallback(() => apiClient.put(`/users/${userId}`, data), { success: true }),
  
  updateInterests: async (userId: string, interests: string[]) => 
    withFallback(() => apiClient.put(`/users/${userId}/interests`, { interests }), { success: true }),
  
  getAllUsers: async () => withFallback(() => apiClient.get<User[]>('/users'), () => getAllCommunityUsers()),
  
  getUsersByInterests: async (interests: string[]) => 
    withFallback(() => apiClient.post<User[]>('/users/by-interests', { interests }), () => {
      const target = new Set(interests.map((i) => i.toLowerCase()));
      return getAllCommunityUsers().filter((u) =>
        (u.interests || []).some((i) => target.has(i.toLowerCase()))
      );
    }),
  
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
  getPosts: async () => {
    let backendPosts: Post[] = [];
    try {
      if (await checkBackendHealth()) {
        const res = await apiClient.get<Post[]>('/posts');
        if (Array.isArray(res)) backendPosts = res;
      }
    } catch (error) {
      console.warn('Backend posts fetch failed, using community feeds:', error);
    }
    return mergeAllCommunityFeeds(backendPosts);
  },
  
  getAllPosts: async () => {
    let backendPosts: Post[] = [];
    try {
      if (await checkBackendHealth()) {
        const res = await apiClient.get<Post[]>('/posts/all');
        if (Array.isArray(res)) backendPosts = res;
      }
    } catch (error) {
      console.warn('Backend all-posts fetch failed, using community feeds:', error);
    }
    return mergeAllCommunityFeeds(backendPosts);
  },
  
  getCategoryPosts: async (category: string) => {
    let backendPosts: Post[] = [];
    try {
      if (await checkBackendHealth()) {
        const res = await apiClient.get<Post[]>(`/posts/category/${encodeURIComponent(category)}`);
        if (Array.isArray(res)) backendPosts = res;
      }
    } catch (error) {
      console.warn('Backend category fetch failed, using community feeds:', error);
    }
    const normalized = category.trim().toLowerCase();
    return mergeAllCommunityFeeds(backendPosts).filter(
      (p) => p.category.toLowerCase() === normalized
    );
  },
  
  getPost: async (postId: string) => {
    if (isCommunityPostId(postId)) {
      return getCommunityFeedsSnapshot().find((p) => p.id === postId) || null;
    }
    return withFallback(() => apiClient.get<Post>(`/posts/${postId}`), () =>
      getCommunityFeedsSnapshot().find((p) => p.id === postId) || null
    );
  },
  
  createPost: async (data: any) => 
    withFallback(() => apiClient.post<Post>('/posts', data), () => {
      const created: Post = {
        id: `post-${Date.now()}`,
        ...data,
        timestamp: data.timestamp || Date.now(),
        votes: data.votes ?? 0,
        isSolved: data.isSolved ?? false,
        solutions: data.solutions || []
      };
      saveCustomPostLocally(created);
      return created;
    }),
  
  updatePost: async (postId: string, data: any) => {
    if (isCommunityPostId(postId)) {
      recordPostEditLocally(postId, data);
      return { success: true };
    }
    return withFallback(() => apiClient.put(`/posts/${postId}`, data), () => {
      recordPostEditLocally(postId, data);
      return { success: true };
    });
  },
  
  deletePost: async (postId: string) => {
    if (isCommunityPostId(postId)) {
      markPostDeletedLocally(postId);
      return { success: true };
    }
    return withFallback(() => apiClient.delete(`/posts/${postId}`), () => {
      markPostDeletedLocally(postId);
      return { success: true };
    });
  },
  
  votePost: async (postId: string, userId: string, voteType: string) => {
    if (isCommunityPostId(postId)) {
      recordVoteDeltaLocally(postId, voteType === 'up' ? 1 : -1);
      return { success: true };
    }
    return withFallback(() => apiClient.post(`/posts/${postId}/vote`, { userId, voteType }), () => {
      recordVoteDeltaLocally(postId, voteType === 'up' ? 1 : -1);
      return { success: true };
    });
  },
  
  addSolution: async (postId: string, solution: any) => {
    const saveLocal = () => {
      recordAddedSolutionLocally(postId, {
        id: solution.id || `solution-${Date.now()}`,
        userId: solution.userId,
        userName: solution.userName,
        userAvatar: solution.userAvatar,
        title: solution.title,
        text: solution.text,
        imageUrl: solution.imageUrl,
        emoji: solution.emoji,
        timestamp: Date.now(),
        upvotes: 0,
        helpful: 0,
        replies: []
      });
      return { success: true };
    };
    if (isCommunityPostId(postId)) return saveLocal();
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions`, solution), saveLocal);
  },
  
  voteSolution: async (postId: string, solutionId: string, userId: string, voteType: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/vote`, { userId, voteType }), { success: true });
  },
  
  markSolutionHelpful: async (postId: string, solutionId: string, userId: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/helpful`, { userId }), { success: true });
  },
  
  addComment: async (postId: string, comment: any) => {
    const saveLocal = () => {
      const saved = {
        id: `comment-${Date.now()}`,
        ...comment,
        timestamp: Date.now()
      };
      addLocalCommentForPost(postId, saved);
      return saved;
    };
    if (isCommunityPostId(postId)) return saveLocal();
    return withFallback(() => apiClient.post(`/posts/${postId}/comments`, comment), saveLocal);
  },
  
  getComments: async (postId: string) => {
    if (isCommunityPostId(postId)) return getLocalCommentsForPost(postId);
    return withFallback(() => apiClient.get<any[]>(`/posts/${postId}/comments`), () => getLocalCommentsForPost(postId));
  },
  
  deleteComment: async (postId: string, commentId: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.delete(`/posts/${postId}/comments/${commentId}`), { success: true });
  },
  
  reportPost: async (postId: string, reason: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/report`, { reason }), { success: true });
  },
};

export const commentsApi = {
  addComment: async (postId: string, comment: any) => postsApi.addComment(postId, comment),
  
  getComments: async (postId: string) => postsApi.getComments(postId),
  
  deleteComment: async (postId: string, commentId: string) => postsApi.deleteComment(postId, commentId),
};

export const solutionsApi = {
  addSolution: async (postId: string, solution: any) => {
    const saveLocal = () => {
      const saved: Solution = {
        id: solution.id || `solution-${Date.now()}`,
        userId: solution.userId,
        userName: solution.userName,
        userAvatar: solution.userAvatar,
        title: solution.title,
        text: solution.text,
        imageUrl: solution.imageUrl,
        emoji: solution.emoji,
        timestamp: Date.now(),
        upvotes: 0,
        helpful: 0,
        replies: []
      };
      recordAddedSolutionLocally(postId, saved);
      return { success: true, solution: saved };
    };
    if (isCommunityPostId(postId)) return saveLocal();
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions`, solution), saveLocal);
  },
  
  voteSolution: async (postId: string, solutionId: string, userId: string, voteType: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/vote`, { userId, voteType }), { success: true });
  },
  
  markHelpful: async (postId: string, solutionId: string, userId: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/helpful`, { userId }), { success: true });
  },
  
  acceptSolution: async (postId: string, solutionId: string, userId: string) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/accept`, { userId }), { success: true });
  },
  
  addReply: async (postId: string, solutionId: string, reply: any) => {
    if (isCommunityPostId(postId)) return { success: true };
    return withFallback(() => apiClient.post(`/posts/${postId}/solutions/${solutionId}/replies`, reply), { success: true });
  },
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
    const { type, senderName, senderAvatar, recipientId, previewText, postId, solutionId, actionUrl } = data;
    
    // Generate engaging notification text based on type
    let text = data.text || '';
    let notifTitle = data.title || 'New Notification';
    let notifType = NotificationType.SYSTEM;

    switch (type) {
      case 'solution':
      case 'solution_reply':
        notifType = NotificationType.SOLUTION;
        notifTitle = 'New Solution';
        if (!text) {
          const variations = [
            `💡 ${senderName} shared a solution that could help you move forward.`,
            `💡 ${senderName} responded to your question with a solution based on their experience.`,
            `💡 ${senderName} suggested a solution that might work for you.`
          ];
          text = variations[Math.floor(Math.random() * variations.length)];
        }
        break;
      case 'solution_accepted':
        notifType = NotificationType.SOLUTION_ACCEPTED;
        notifTitle = 'Solution Accepted';
        if (!text) text = `🎉 ${senderName} accepted your solution!`;
        break;
      case 'follow':
        notifType = NotificationType.FOLLOW;
        notifTitle = 'New Follower';
        if (!text) text = `👤 ${senderName} started following you.`;
        break;
      case 'reply':
        notifType = NotificationType.REPLY;
        notifTitle = 'New Comment';
        if (!text) text = `💬 ${senderName} commented on your solution.`;
        break;
      case 'message':
        notifType = NotificationType.MESSAGE;
        notifTitle = 'New Message';
        if (!text) text = `✉️ ${senderName} sent you a message.`;
        break;
      case 'like':
      case 'post_interaction':
      case 'vote':
        notifType = NotificationType.LIKE;
        notifTitle = 'New Like';
        if (!text) text = `👍 ${senderName} liked your post.`;
        break;
      case 'collaboration_accepted':
        notifType = NotificationType.COLLABORATION_ACCEPTED;
        notifTitle = 'Collaboration Accepted';
        if (!text) text = `🤝 ${senderName} accepted your collaboration request.`;
        break;
      default:
        notifType = NotificationType.SYSTEM;
        if (!text) text = `🔔 ${senderName} interacted with your content.`;
    }

    // Deliver via Firebase Realtime Database for instant push notification & real-time UI
    if (recipientId) {
      try {
        await createFirebaseRealtimeNotification(
          recipientId,
          notifType,
          notifTitle,
          text,
          data.senderId || data.fromUserId,
          senderName,
          senderAvatar,
          postId,
          data.conversationId,
          solutionId,
          actionUrl || (postId ? `/solutions/${postId}` : undefined)
        );
      } catch (fbError) {
        console.warn('Firebase real-time notification delivery warning:', fbError);
      }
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

    // Try backend if available
    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        await apiClient.post('/notifications', notification).catch(() => {});
      }
    } catch (error) {
      // Backend optional
    }

    // Store in localStorage for persistence
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const stored = JSON.parse(localStorage.getItem('nexus_notifications') || '[]');
        localStorage.setItem('nexus_notifications', JSON.stringify([notification, ...stored]));
      } catch (error) {
        console.warn('Failed to store notification in localStorage:', error);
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
    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        return await apiClient.post('/feedback', feedback);
      }
    } catch (error) {
      console.error('Backend feedback submission failed:', error);
    }

    throw new Error('Feedback could not be saved. Please try again when the server is available.');
  },
  getUserFeedback: async (userId: string) => {
    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        return await apiClient.get(`/feedback/user/${userId}`);
      }
    } catch (error) {
      console.warn('Backend feedback retrieval failed, using localStorage:', error);
    }
    
    // Fallback to localStorage
    return loadStoredFeedback().filter((entry) => entry.userId === userId);
  },
  getAllFeedback: async () => {
    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        return await apiClient.get('/feedback');
      }
    } catch (error) {
      console.warn('Backend feedback retrieval failed, using localStorage:', error);
    }
    
    // Fallback to localStorage
    return loadStoredFeedback();
  },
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

export const searchApi = {
  globalSearch: async (query: string, options?: { type?: string; category?: string; sortBy?: string }) => 
    withFallback(() => {
      const params = new URLSearchParams({ q: query });
      if (options?.type) params.append('type', options.type);
      if (options?.category) params.append('category', options.category);
      if (options?.sortBy) params.append('sortBy', options.sortBy);
      return apiClient.get<any>(`/search?${params.toString()}`);
    }, () => {
      const { users, posts } = searchCommunity(query);
      const filteredPosts = options?.category
        ? posts.filter((p) => p.category.toLowerCase() === options.category!.toLowerCase())
        : posts;
      return { users, posts: filteredPosts, groups: [] };
    }),
  
  searchUsers: async (query: string) => 
    withFallback(() => apiClient.get<User[]>(`/users/search?q=${encodeURIComponent(query)}`), () => searchCommunity(query).users),
  
  advancedSearch: async (query: string, filters: any) => 
    withFallback(() => apiClient.post<any>('/search/advanced', { query, filters }), () => searchCommunity(query)),
  
  getTrendingSearches: async () => 
    withFallback(() => apiClient.get<any>('/search/trending'), []),
  
  getPopularCategories: async () => 
    withFallback(() => apiClient.get<any>('/search/categories'), []),
  
  search: async (query: string) => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return { users: [], posts: [] };
    }

    const community = searchCommunity(query);
    let backendUsers: User[] = [];
    let backendPosts: Post[] = [];
    let suggestions: any[] | undefined;
    let trending: any[] | undefined;
    let popularCategories: any[] | undefined;

    try {
      const isBackendAvailable = await checkBackendHealth();
      if (isBackendAvailable) {
        const result = await apiClient.get<any>(`/search?q=${encodeURIComponent(query)}`);
        backendUsers = result.users || [];
        backendPosts = result.posts || [];
        suggestions = result.suggestions;
        trending = result.trending;
        popularCategories = result.popularCategories;
      }
    } catch (error) {
      console.warn('Backend search failed, using community + local search:', error);
    }

    let localUsers: User[] = [];
    try {
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
        localUsers = (storedUsers as any[]).filter((u) => {
          const name = (u.name || '').toLowerCase();
          const username = (u.username || '').toLowerCase();
          return name.includes(normalized) || username.includes(normalized);
        });
      }
    } catch {
      localUsers = [];
    }

    const mergedUsers: User[] = [];
    const seenUserIds = new Set<string>();
    for (const u of [...backendUsers, ...localUsers, ...community.users]) {
      if (u?.id && !seenUserIds.has(u.id)) {
        seenUserIds.add(u.id);
        mergedUsers.push(u);
      }
    }

    const mergedPosts: Post[] = [];
    const seenPostIds = new Set<string>();
    for (const p of [...backendPosts, ...community.posts]) {
      if (p?.id && !seenPostIds.has(p.id)) {
        seenPostIds.add(p.id);
        mergedPosts.push(p);
      }
    }

    return {
      users: mergedUsers,
      posts: mergedPosts,
      ...(suggestions ? { suggestions } : {}),
      ...(trending ? { trending } : {}),
      ...(popularCategories ? { popularCategories } : {})
    };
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
  searchApi
};