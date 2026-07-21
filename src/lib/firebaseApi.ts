// Firebase API Client for NexusMind - Authentication Only
// All database/storage features are disabled and return stub data

// ==================== USER API ====================

export const userApi = {
  getUser: async (userId: string) => {
    console.log('userApi.getUser called - database disabled');
    return { id: userId, username: 'User', name: 'User', avatar: 'https://picsum.photos/seed/default/100/100', reputation: 0 };
  },
  
  getProfile: async (userId: string) => {
    console.log('userApi.getProfile called - database disabled');
    return { id: userId, username: 'User', interests: [], onboardingComplete: false };
  },
  
  createProfile: async (userId: string, data: any) => {
    console.log('userApi.createProfile called - database disabled');
    return { success: true };
  },
  
  updateProfile: async (userId: string, data: any) => {
    console.log('userApi.updateProfile called - database disabled');
    return { success: true };
  },
  
  updateInterests: async (userId: string, interests: string[]) => {
    console.log('userApi.updateInterests called - database disabled');
    return { success: true };
  },
  
  getAllUsers: async (queryStr?: string) => {
    console.log('userApi.getAllUsers called - database disabled');
    return [];
  },
  
  getUsersByInterests: async (interests: string[]) => {
    console.log('userApi.getUsersByInterests called - database disabled');
    return [];
  },
  
  followUser: async (currentUserId: string, targetUserId: string) => {
    console.log('userApi.followUser called - database disabled');
    return { success: true };
  },
  
  unfollowUser: async (currentUserId: string, targetUserId: string) => {
    console.log('userApi.unfollowUser called - database disabled');
    return { success: true };
  },
  
  getSavedItems: async (userId: string) => {
    console.log('userApi.getSavedItems called - database disabled');
    return [];
  },
  
  saveItem: async (userId: string, item: any) => {
    console.log('userApi.saveItem called - database disabled');
    return { success: true };
  },
  
  removeSavedItem: async (userId: string, itemId: string) => {
    console.log('userApi.removeSavedItem called - database disabled');
    return { success: true };
  },
  
  getActivityLog: async (userId: string) => {
    console.log('userApi.getActivityLog called - database disabled');
    return [];
  },
};

// ==================== POSTS API ====================

export const postsApi = {
  getPosts: async () => {
    console.log('postsApi.getPosts called - database disabled');
    return [];
  },
  
  getAllPosts: async (params?: { userId?: string; category?: string; sortBy?: string }) => {
    console.log('postsApi.getAllPosts called - database disabled');
    return [];
  },
  
  getPost: async (postId: string) => {
    console.log('postsApi.getPost called - database disabled');
    throw new Error('Database disabled');
  },
  
  createPost: async (data: any) => {
    console.log('postsApi.createPost called - database disabled');
    return { id: 'stub', ...data, timestamp: Date.now(), votes: 0, isSolved: false, solutions: [], comments: [] };
  },
  
  updatePost: async (postId: string, data: any) => {
    console.log('postsApi.updatePost called - database disabled');
    return { success: true };
  },
  
  deletePost: async (postId: string) => {
    console.log('postsApi.deletePost called - database disabled');
    return { success: true };
  },
  
  votePost: async (postId: string, delta: number, userId: string, userAvatar: string) => {
    console.log('postsApi.votePost called - database disabled');
    return { success: true };
  },
  
  addSolution: async (postId: string, data: any) => {
    console.log('postsApi.addSolution called - database disabled');
    return { success: true };
  },
  
  voteSolution: async (postId: string, solutionId: string, delta: number) => {
    console.log('postsApi.voteSolution called - database disabled');
    return { success: true };
  },
  
  markSolutionHelpful: async (postId: string, solutionId: string) => {
    console.log('postsApi.markSolutionHelpful called - database disabled');
    return { success: true };
  },
  
  addComment: async (postId: string, data: any) => {
    console.log('postsApi.addComment called - database disabled');
    return { success: true };
  },
};

// ==================== COMMENTS API ====================

export const commentsApi = {
  addComment: async (postId: string, data: any) => {
    console.log('commentsApi.addComment called - database disabled');
    return { success: true };
  },
  
  deleteComment: async (postId: string, commentId: string) => {
    console.log('commentsApi.deleteComment called - database disabled');
    return { success: true };
  },
};

// ==================== SOLUTIONS API ====================

export const solutionsApi = {
  addSolution: async (postId: string, data: any) => {
    console.log('solutionsApi.addSolution called - database disabled');
    return { success: true };
  },
  
  voteSolution: async (postId: string, solutionId: string, delta: number) => {
    console.log('solutionsApi.voteSolution called - database disabled');
    return { success: true };
  },
  
  markHelpful: async (postId: string, solutionId: string) => {
    console.log('solutionsApi.markHelpful called - database disabled');
    return { success: true };
  },
};

// ==================== NOTIFICATIONS API ====================

export const notificationsApi = {
  getNotifications: async (userId: string) => {
    console.log('notificationsApi.getNotifications called - database disabled');
    return [];
  },
  
  markAsRead: async (notificationId: string) => {
    console.log('notificationsApi.markAsRead called - database disabled');
    return { success: true };
  },
  
  markAllAsRead: async (userId: string) => {
    console.log('notificationsApi.markAllAsRead called - database disabled');
    return { success: true };
  },
  
  deleteNotification: async (notificationId: string) => {
    console.log('notificationsApi.deleteNotification called - database disabled');
    return { success: true };
  },
};

// ==================== GROUPS API ====================

export const groupsApi = {
  getAllGroups: async (params?: { query?: string; category?: string }) => {
    console.log('groupsApi.getAllGroups called - database disabled');
    return [];
  },
  
  getGroup: async (groupId: string) => {
    console.log('groupsApi.getGroup called - database disabled');
    throw new Error('Database disabled');
  },
  
  createGroup: async (data: any) => {
    console.log('groupsApi.createGroup called - database disabled');
    return { id: 'stub', ...data };
  },
  
  joinGroup: async (groupId: string, userId: string) => {
    console.log('groupsApi.joinGroup called - database disabled');
    return { success: true };
  },
};

// ==================== SEARCH API ====================

export const searchApi = {
  globalSearch: async (query: string, type?: string) => {
    console.log('searchApi.globalSearch called - database disabled');
    return { users: [], posts: [], groups: [] };
  },
};

// ==================== VIDEOS API ====================

export const videosApi = {
  getAllVideos: async (params?: { userId?: string; category?: string; sortBy?: string }) => {
    console.log('videosApi.getAllVideos called - database disabled');
    return [];
  },
  
  getVideo: async (videoId: string) => {
    console.log('videosApi.getVideo called - database disabled');
    throw new Error('Database disabled');
  },
  
  createVideo: async (data: any) => {
    console.log('videosApi.createVideo called - database disabled');
    return { id: 'stub', ...data };
  },
  
  updateVideo: async (videoId: string, data: any) => {
    console.log('videosApi.updateVideo called - database disabled');
    return { success: true };
  },
  
  deleteVideo: async (videoId: string) => {
    console.log('videosApi.deleteVideo called - database disabled');
    return { success: true };
  },
  
  likeVideo: async (videoId: string, delta: number) => {
    console.log('videosApi.likeVideo called - database disabled');
    return { success: true };
  },
  
  incrementViews: async (videoId: string) => {
    console.log('videosApi.incrementViews called - database disabled');
    return { success: true };
  },
};

// ==================== PRODUCTS API ====================

export const productsApi = {
  getAllProducts: async (params?: { sellerId?: string; category?: string }) => {
    console.log('productsApi.getAllProducts called - database disabled');
    return [];
  },
  
  getProduct: async (productId: string) => {
    console.log('productsApi.getProduct called - database disabled');
    throw new Error('Database disabled');
  },
  
  createProduct: async (data: any) => {
    console.log('productsApi.createProduct called - database disabled');
    return { id: 'stub', ...data };
  },
  
  updateProduct: async (productId: string, data: any) => {
    console.log('productsApi.updateProduct called - database disabled');
    return { success: true };
  },
  
  deleteProduct: async (productId: string) => {
    console.log('productsApi.deleteProduct called - database disabled');
    return { success: true };
  },
};

// ==================== CONVERSATIONS API ====================

export const conversationsApi = {
  getAllConversations: async (userId: string) => {
    console.log('conversationsApi.getAllConversations called - database disabled');
    return [];
  },
  
  getConversation: async (conversationId: string) => {
    console.log('conversationsApi.getConversation called - database disabled');
    throw new Error('Database disabled');
  },
  
  createConversation: async (data: any) => {
    console.log('conversationsApi.createConversation called - database disabled');
    return { id: 'stub', ...data };
  },
  
  sendMessage: async (conversationId: string, message: any) => {
    console.log('conversationsApi.sendMessage called - database disabled');
    return { success: true };
  },
  
  deleteConversation: async (conversationId: string) => {
    console.log('conversationsApi.deleteConversation called - database disabled');
    return { success: true };
  },
};

// ==================== ACTIVITIES API ====================

export const activitiesApi = {
  logActivity: async (activity: any) => {
    console.log('activitiesApi.logActivity called - database disabled');
    return { id: 'stub', ...activity };
  },
  
  getUserActivities: async (userId: string, limitCount: number = 50) => {
    console.log('activitiesApi.getUserActivities called - database disabled');
    return [];
  },
  
  getAllActivities: async (limitCount: number = 100) => {
    console.log('activitiesApi.getAllActivities called - database disabled');
    return [];
  },
};

// Alias for consistency with imports
export const activityApi = activitiesApi;

// ==================== INSPIRATIONS API ====================

export const inspirationsApi = {
  getAllInspirations: async (params?: { userId?: string }) => {
    console.log('inspirationsApi.getAllInspirations called - database disabled');
    return [];
  },
  
  getInspiration: async (inspirationId: string) => {
    console.log('inspirationsApi.getInspiration called - database disabled');
    throw new Error('Database disabled');
  },
  
  createInspiration: async (data: any) => {
    console.log('inspirationsApi.createInspiration called - database disabled');
    return { id: 'stub', ...data };
  },
  
  updateInspiration: async (inspirationId: string, data: any) => {
    console.log('inspirationsApi.updateInspiration called - database disabled');
    return { success: true };
  },
  
  deleteInspiration: async (inspirationId: string) => {
    console.log('inspirationsApi.deleteInspiration called - database disabled');
    return { success: true };
  },
  
  likeInspiration: async (inspirationId: string, delta: number) => {
    console.log('inspirationsApi.likeInspiration called - database disabled');
    return { success: true };
  },
};

// ==================== COLLABORATIONS API ====================

export const collaborationsApi = {
  getAllCollaborations: async (params?: { category?: string; status?: string }) => {
    console.log('collaborationsApi.getAllCollaborations called - database disabled');
    return [];
  },
  
  getCollaboration: async (collaborationId: string) => {
    console.log('collaborationsApi.getCollaboration called - database disabled');
    throw new Error('Database disabled');
  },
  
  createCollaboration: async (data: any) => {
    console.log('collaborationsApi.createCollaboration called - database disabled');
    return { id: 'stub', ...data };
  },
  
  updateCollaboration: async (collaborationId: string, data: any) => {
    console.log('collaborationsApi.updateCollaboration called - database disabled');
    return { success: true };
  },
  
  deleteCollaboration: async (collaborationId: string) => {
    console.log('collaborationsApi.deleteCollaboration called - database disabled');
    return { success: true };
  },
  
  applyToCollaboration: async (collaborationId: string, applicant: any) => {
    console.log('collaborationsApi.applyToCollaboration called - database disabled');
    return { success: true };
  },
  
  updateApplicantStatus: async (collaborationId: string, userId: string, status: string) => {
    console.log('collaborationsApi.updateApplicantStatus called - database disabled');
    return { success: true };
  },
};

// ==================== LIVE STREAMS API ====================

export const liveStreamsApi = {
  getAllStreams: async (params?: { streamerId?: string; category?: string; status?: string }) => {
    console.log('liveStreamsApi.getAllStreams called - database disabled');
    return [];
  },
  
  getStream: async (streamId: string) => {
    console.log('liveStreamsApi.getStream called - database disabled');
    throw new Error('Database disabled');
  },
  
  createStream: async (data: any) => {
    console.log('liveStreamsApi.createStream called - database disabled');
    return { id: 'stub', ...data };
  },
  
  updateStream: async (streamId: string, data: any) => {
    console.log('liveStreamsApi.updateStream called - database disabled');
    return { success: true };
  },
  
  deleteStream: async (streamId: string) => {
    console.log('liveStreamsApi.deleteStream called - database disabled');
    return { success: true };
  },
  
  startStream: async (streamId: string) => {
    console.log('liveStreamsApi.startStream called - database disabled');
    return { success: true };
  },
  
  endStream: async (streamId: string) => {
    console.log('liveStreamsApi.endStream called - database disabled');
    return { success: true };
  },
  
  likeStream: async (streamId: string, delta: number) => {
    console.log('liveStreamsApi.likeStream called - database disabled');
    return { success: true };
  },
  
  addViewer: async (streamId: string, viewer: any) => {
    console.log('liveStreamsApi.addViewer called - database disabled');
    return { success: true };
  },
  
  removeViewer: async (streamId: string) => {
    console.log('liveStreamsApi.removeViewer called - database disabled');
    return { success: true };
  },
  
  addChatMessage: async (streamId: string, message: any) => {
    console.log('liveStreamsApi.addChatMessage called - database disabled');
    return { success: true };
  },
};

// ==================== MEETINGS API ====================

export const meetingsApi = {
  getAllMeetings: async (params?: { hostId?: string; status?: string }) => {
    console.log('meetingsApi.getAllMeetings called - database disabled');
    return [];
  },
  
  getMeeting: async (meetingId: string) => {
    console.log('meetingsApi.getMeeting called - database disabled');
    throw new Error('Database disabled');
  },
  
  createMeeting: async (data: any) => {
    console.log('meetingsApi.createMeeting called - database disabled');
    return { id: 'stub', ...data };
  },
  
  updateMeeting: async (meetingId: string, data: any) => {
    console.log('meetingsApi.updateMeeting called - database disabled');
    return { success: true };
  },
  
  deleteMeeting: async (meetingId: string) => {
    console.log('meetingsApi.deleteMeeting called - database disabled');
    return { success: true };
  },
  
  joinMeeting: async (meetingId: string, userId: string) => {
    console.log('meetingsApi.joinMeeting called - database disabled');
    return { success: true };
  },
  
  startMeeting: async (meetingId: string) => {
    console.log('meetingsApi.startMeeting called - database disabled');
    return { success: true };
  },
  
  endMeeting: async (meetingId: string) => {
    console.log('meetingsApi.endMeeting called - database disabled');
    return { success: true };
  },
};

// ==================== FEEDBACK API ====================

export const feedbackApi = {
  submitFeedback: async (data: any) => {
    console.log('feedbackApi.submitFeedback called - database disabled');
    return { id: 'stub', success: true, message: 'Feedback submitted successfully' };
  },
};

// ==================== AUTH API ====================

export const authApi = {
  verifyToken: async (token: string) => {
    // Firebase handles token verification on the client side
    // This is a placeholder for any server-side auth needs
    return { valid: true, userId: 'verified' };
  },
};

// ==================== STREAK API ====================

export const streakApi = {
  updateStreak: async (userId: string) => {
    console.log('streakApi.updateStreak called - database disabled');
    return { streak: 1 };
  },
  
  getStreakLeaderboard: async (limitCount: number = 50) => {
    console.log('streakApi.getStreakLeaderboard called - database disabled');
    return [];
  },
};

// ==================== BADGES API ====================

export const badgesApi = {
  getUserBadges: async (userId: string) => {
    console.log('badgesApi.getUserBadges called - database disabled');
    return { badges: [], progress: [] };
  },
  
  checkAndAwardBadges: async (userId: string) => {
    console.log('badgesApi.checkAndAwardBadges called - database disabled');
    return { newBadges: [], updatedProgress: [] };
  },
};

// ==================== EXPERTISE API ====================

export const expertiseApi = {
  getUserExpertise: async (userId: string) => {
    console.log('expertiseApi.getUserExpertise called - database disabled');
    return [];
  },
  
  updateExpertise: async (userId: string, domainId: string, score: number) => {
    console.log('expertiseApi.updateExpertise called - database disabled');
    return { success: true };
  },
  
  getExpertsByDomain: async (domainId: string, limitCount: number = 20) => {
    console.log('expertiseApi.getExpertsByDomain called - database disabled');
    return [];
  },
};

// ==================== LEADERBOARD API ====================

export const leaderboardApi = {
  getGlobalLeaderboard: async (limitCount: number = 50) => {
    console.log('leaderboardApi.getGlobalLeaderboard called - database disabled');
    return [];
  },
  
  getDomainLeaderboard: async (domainId: string, limitCount: number = 20) => {
    console.log('leaderboardApi.getDomainLeaderboard called - database disabled');
    return [];
  },
};

// ==================== ANALYTICS API ====================

export const analyticsApi = {
  getAnalyticsOverview: async () => {
    // Placeholder for analytics data
    return {
      activeUsers: 0,
      totalUsers: 0,
      totalSessions: 0,
      peakActiveUsers: 0,
      peakTime: null,
      messagesSent: 0,
      notificationsSent: 0,
      timestamp: new Date().toISOString()
    };
  },
};

// ==================== SAVED ITEMS API ====================

export const savedItemsApi = {
  getSavedItems: async (userId: string) => {
    return userApi.getSavedItems(userId);
  },
  
  saveItem: async (userId: string, item: any) => {
    return userApi.saveItem(userId, item);
  },
  
  removeSavedItem: async (userId: string, itemId: string) => {
    return userApi.removeSavedItem(userId, itemId);
  },
};

export default { 
  userApi, 
  postsApi, 
  notificationsApi, 
  groupsApi, 
  searchApi,
  videosApi,
  productsApi,
  conversationsApi,
  activitiesApi,
  inspirationsApi,
  collaborationsApi,
  liveStreamsApi,
  meetingsApi,
  feedbackApi,
  commentsApi,
  solutionsApi,
  authApi,
  streakApi,
  badgesApi,
  expertiseApi,
  leaderboardApi,
  analyticsApi,
  savedItemsApi
};
