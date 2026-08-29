
export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  reputation: number;
  bio?: string;
  savedItems?: SavedItem[];
  education?: string;
  location?: string;
  work?: string;
  expertise?: string[];
  coverPhoto?: string;
  // Streak system fields
  streak?: number;
  longestStreak?: number;
  lastActiveDate?: string;
  streakFreezes?: number;
  streakHistory?: number[];
  // Badge system fields
  badges?: Badge[];
  badgeProgress?: BadgeProgress[];
  // Expertise system fields
  expertiseScores?: ExpertiseScore[];
  overallExpertise?: number;
  // Interest selection fields
  interests?: string[];
  onboardingComplete?: boolean;
  // Social fields
  following?: string[];
  followers?: string[];
}

export interface FeedbackEntry {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  email: string;
  category: 'general' | 'bug' | 'feature' | 'ui' | 'performance' | 'security';
  subject: string;
  message: string;
  rating: number;
  timestamp: number;
  attachments?: string[];
}

export interface ExpertiseScore {
  domainId: string;
  domainName: string;
  score: number;
  problemsSolved: number;
  solutionsProvided: number;
  helpfulVotes: number;
  lastUpdated: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'solving' | 'helping' | 'streaks' | 'expertise' | 'social' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earnedAt?: number;
  progress?: number;
  maxProgress?: number;
}

export interface BadgeProgress {
  badgeId: string;
  currentProgress: number;
  maxProgress: number;
  unlocked: boolean;
}

export interface SavedItem {
  id: string;
  userId: string;
  itemType: 'post' | 'solution' | 'video' | 'product' | 'group' | 'collaboration' | 'stream';
  itemId: string;
  title: string;
  description?: string;
  thumbnail?: string;
  url?: string;
  timestamp: number;
}

export interface SolutionReply {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: number;
}

export interface Solution {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  title?: string;
  text: string;
  timestamp: number;
  upvotes: number;
  helpful: number;
  replies: SolutionReply[];
  accepted?: boolean;
  imageUrl?: string;
  emoji?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  question: string;
  options: PollOption[];
  expiresAt?: number;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  category: string;
  interests?: string[]; // Interest tags for recommendation algorithm
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  gifUrl?: string;
  timestamp: number;
  votes: number;
  solutions: Solution[];
  isSolved: boolean;
  taggedUsers?: string[];
  emoji?: string;
  location?: string;
  locationCoordinates?: {
    latitude: number;
    longitude: number;
  };
  poll?: Poll;
  scheduledTime?: number;
  privacy?: 'public' | 'connections' | 'private';
  recommendationScore?: number; // Score from recommendation algorithm
  scoreBreakdown?: {
    interestScore: number;
    engagementScore: number;
    recencyScore: number;
    finalScore: number;
  };
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  thumbnail: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'mention' | 'reply' | 'like' | 'follow' | 'solution' | 'vote' | 'system' | 'streak_reminder' | 'streak_milestone' | 'streak_warning' | 'badge_earned' | 'message' | 'collaboration_accepted';
  text: string;
  time: string;
  createdAt: number;
  read: boolean;
  avatar: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
  senderName?: string;
  previewText?: string;
  solutionId?: string;
  postId?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  imageUrl?: string;
  isRead?: boolean;
  deleted?: boolean;
  edited?: boolean;
  editedAt?: number;
  status?: 'pending' | 'sent' | 'delivered' | 'failed';
  tempId?: string; // Temporary ID for pending messages
}

export interface Conversation {
  id: string;
  participants: User[];
  messages: Message[];
  lastMessage: string;
  time: string;
  timestamp?: number;
}

// Video/Meeting Types
export interface Video {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  views: number;
  likes: number;
  duration: string;
  timestamp: number;
  category: string;
  tags: string[];
}

export interface Meeting {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  title: string;
  description: string;
  scheduledTime: number;
  duration: number;
  participants: User[];
  maxParticipants: number;
  status: 'scheduled' | 'live' | 'ended';
  meetingUrl: string;
}

export interface LiveStream {
  id: string;
  streamerId: string;
  streamerName: string;
  streamerAvatar: string;
  title: string;
  description: string;
  thumbnail: string;
  streamUrl: string;
  streamKey: string;
  category: string;
  tags: string[];
  viewers: number;
  likes: number;
  status: 'offline' | 'live' | 'scheduled';
  scheduledTime?: number;
  startedAt?: number;
  endedAt?: number;
  duration?: number;
  isRecording: boolean;
  allowChat: boolean;
  isPrivate: boolean;
  maxViewers?: number;
  timestamp: number;
}

export interface LiveChatMessage {
  id: string;
  streamId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: number;
  isModerator: boolean;
  isStreamer: boolean;
}

export interface StreamViewer {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  joinedAt: number;
}

// Marketplace Types
export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  condition: 'new' | 'used' | 'refurbished';
  stock: number;
  rating: number;
  reviews: number;
  timestamp: number;
  location?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  buyerId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  timestamp: number;
  shippingAddress: string;
}

// Groups/Community Types
export interface Group {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  name: string;
  description: string;
  category: string;
  avatar: string;
  coverImage: string;
  members: User[];
  posts: GroupPost[];
  isPrivate: boolean;
  memberCount: number;
  timestamp: number;
}

export interface GroupPost {
  id: string;
  groupId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  imageUrl?: string;
  timestamp: number;
  likes: number;
  comments: GroupComment[];
}

export interface GroupComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: number;
}

// Collaboration/Partnership Types
export interface Collaboration {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  title: string;
  description: string;
  category: string;
  type: 'project' | 'partnership' | 'mentorship' | 'investment';
  requiredSkills: string[];
  status: 'open' | 'in_progress' | 'completed' | 'closed';
  applicants: CollaborationApplicant[];
  selectedPartner?: User;
  timestamp: number;
  deadline?: number;
  budget?: number;
}

export interface CollaborationApplicant {
  userId: string;
  userName: string;
  userAvatar: string;
  message: string;
  skills: string[];
  timestamp: number;
  status: 'pending' | 'accepted' | 'rejected';
}

// Inspire Hub Types
export interface Inspiration {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  imageUrl: string;
  challengeOvercome: string;
  timestamp: number;
  likes: number;
}

// Contact Types
export interface Contact {
  id: string;
  name: string;
  username?: string;
  avatar: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: number;
  bio?: string;
  email?: string;
  phone?: string;
}

// Sponsored Content Types
export interface SponsoredContent {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  sponsorName: string;
  sponsorUrl: string;
  category: string;
  ctaText?: string;
  ctaUrl?: string;
  startDate: number;
  endDate: number;
  clicks: number;
  impressions: number;
  isSaved: boolean;
  tags?: string[];
}
