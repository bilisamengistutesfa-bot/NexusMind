// Firebase API Client - Database disabled, stub implementations
import { FeedbackEntry } from '../types';

const stubSuccess = { success: true };
const stubEmpty = [];

export const userApi = {
  getUser: async (userId: string) => ({ id: userId, username: 'User', name: 'User', avatar: 'https://picsum.photos/seed/default/100/100', reputation: 0 }),
  getProfile: async (userId: string) => ({ id: userId, username: 'User', interests: [], onboardingComplete: false }),
  createProfile: async () => stubSuccess,
  updateProfile: async () => stubSuccess,
  updateInterests: async () => stubSuccess,
  getAllUsers: async () => stubEmpty,
  getUsersByInterests: async () => stubEmpty,
  followUser: async () => stubSuccess,
  unfollowUser: async () => stubSuccess,
  getSavedItems: async () => stubEmpty,
  saveItem: async () => stubSuccess,
  removeSavedItem: async () => stubSuccess,
  getActivityLog: async () => stubEmpty,
};

export const postsApi = {
  getPosts: async () => stubEmpty,
  getAllPosts: async () => stubEmpty,
  getPost: async () => { throw new Error('Database disabled'); },
  createPost: async (data: any) => ({ id: 'stub', ...data, timestamp: Date.now(), votes: 0, isSolved: false, solutions: [] }),
  updatePost: async () => stubSuccess,
  deletePost: async () => stubSuccess,
  votePost: async (postId: string, userId: string, voteType: string) => stubSuccess,
  addSolution: async () => stubSuccess,
  voteSolution: async () => stubSuccess,
  markSolutionHelpful: async () => stubSuccess,
  addComment: async () => stubSuccess,
};

export const commentsApi = { addComment: async () => stubSuccess, deleteComment: async () => stubSuccess };
export const solutionsApi = { addSolution: async () => stubSuccess, voteSolution: async () => stubSuccess, markHelpful: async () => stubSuccess };
export const notificationsApi = { 
  getNotifications: async () => stubEmpty, 
  markAsRead: async () => stubSuccess, 
  markAllAsRead: async () => stubSuccess, 
  deleteNotification: async () => stubSuccess,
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
export const groupsApi = { getAllGroups: async () => stubEmpty, getGroup: async () => { throw new Error('Database disabled'); }, createGroup: async (data: any) => ({ id: 'stub', ...data }), joinGroup: async () => stubSuccess };
export const videosApi = { getAllVideos: async () => stubEmpty, getVideo: async () => { throw new Error('Database disabled'); }, createVideo: async (data: any) => ({ id: 'stub', ...data }), updateVideo: async () => stubSuccess, deleteVideo: async () => stubSuccess, likeVideo: async () => stubSuccess };
export const productsApi = { getAllProducts: async () => stubEmpty, getProduct: async () => { throw new Error('Database disabled'); }, createProduct: async (data: any) => ({ id: 'stub', ...data }), updateProduct: async () => stubSuccess, deleteProduct: async () => stubSuccess };
export const conversationsApi = { 
  getAllConversations: async () => stubEmpty, 
  getConversations: async () => stubEmpty,
  getConversation: async () => { throw new Error('Database disabled'); }, 
  createConversation: async (data: any) => ({ id: 'stub', ...data }), 
  sendMessage: async (conversationId: string, text: string, imageUrl?: string) => ({ 
    id: `msg-${Date.now()}`, 
    senderId: 'stub', 
    text, 
    imageUrl,
    timestamp: new Date().toISOString() 
  }), 
  getMessages: async (conversationId: string, limit?: number) => stubEmpty,
  deleteConversation: async () => stubSuccess 
};
export const activitiesApi = { logActivity: async (activity: any) => ({ id: 'stub', ...activity }), getUserActivities: async () => stubEmpty, getAllActivities: async () => stubEmpty };
export const activityApi = activitiesApi;
export const inspirationsApi = { getAllInspirations: async () => stubEmpty, getInspiration: async () => { throw new Error('Database disabled'); }, createInspiration: async (data: any) => ({ id: 'stub', ...data }), updateInspiration: async () => stubSuccess, deleteInspiration: async () => stubSuccess, likeInspiration: async () => stubSuccess };
export const collaborationsApi = { getAllCollaborations: async () => stubEmpty, getCollaboration: async () => { throw new Error('Database disabled'); }, createCollaboration: async (data: any) => ({ id: 'stub', ...data }), updateCollaboration: async () => stubSuccess, deleteCollaboration: async () => stubSuccess, applyToCollaboration: async () => stubSuccess, updateApplicantStatus: async () => stubSuccess };
export const liveStreamsApi = { getAllStreams: async () => stubEmpty, getStream: async () => { throw new Error('Database disabled'); }, createStream: async (data: any) => ({ id: 'stub', ...data }), updateStream: async () => stubSuccess, deleteStream: async () => stubSuccess, startStream: async () => stubSuccess, endStream: async () => stubSuccess, likeStream: async () => stubSuccess, addViewer: async () => stubSuccess, removeViewer: async () => stubSuccess, addChatMessage: async () => stubSuccess };
export const meetingsApi = { getAllMeetings: async () => stubEmpty, getMeeting: async () => { throw new Error('Database disabled'); }, createMeeting: async (data: any) => ({ id: 'stub', ...data }), updateMeeting: async () => stubSuccess, deleteMeeting: async () => stubSuccess, joinMeeting: async () => stubSuccess, startMeeting: async () => stubSuccess, endMeeting: async () => stubSuccess };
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
export const authApi = { verifyToken: async () => ({ valid: true, userId: 'verified' }) };
export const streakApi = { updateStreak: async () => ({ streak: 1 }), getStreakLeaderboard: async () => stubEmpty };
export const badgesApi = { getUserBadges: async () => ({ badges: [], progress: [] }), checkAndAwardBadges: async () => ({ newBadges: [], updatedProgress: [] }) };
export const expertiseApi = { getUserExpertise: async () => stubEmpty, updateExpertise: async () => stubSuccess, getExpertsByDomain: async () => stubEmpty };
export const leaderboardApi = { getGlobalLeaderboard: async () => stubEmpty, getDomainLeaderboard: async () => stubEmpty };
export const analyticsApi = { getAnalyticsOverview: async () => ({ activeUsers: 0, totalUsers: 0, totalSessions: 0, peakActiveUsers: 0, peakTime: null, messagesSent: 0, notificationsSent: 0, timestamp: new Date().toISOString() }) };
export const savedItemsApi = { getSavedItems: async () => stubEmpty, saveItem: async () => stubSuccess, removeSavedItem: async () => stubSuccess };

export default { userApi, postsApi, notificationsApi, groupsApi, videosApi, productsApi, conversationsApi, activitiesApi, inspirationsApi, collaborationsApi, liveStreamsApi, meetingsApi, feedbackApi, commentsApi, solutionsApi, authApi, streakApi, badgesApi, expertiseApi, leaderboardApi, analyticsApi, savedItemsApi };
