
import { Post, Story, Notification } from './types';

export const COLORS = {
  fbBlue: '#1877F2',
  fbBg: '#F0F2F5',
  fbWhite: '#FFFFFF',
  fbTextPrimary: '#050505',
  fbTextSecondary: '#65676B',
  fbGreen: '#42B72A'
};

export const INITIAL_POSTS: Post[] = [
  {
    id: 'pillar-connection',
    userId: 'u-connection',
    userName: 'Leah Morgan',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    category: 'Meaningful Connections',
    title: 'Looking for a small circle of people who are building a calmer, more intentional life.',
    content: 'I am tired of transactional networking. I want a few honest, supportive people to trade ideas with, celebrate wins with, and check in on when work feels heavy. Who is building a life that feels sustainable and deeply human?',
    timestamp: Date.now() - 3600000,
    votes: 74,
    isSolved: false,
    solutions: [
      {
        id: 'pillar-connection-solution',
        userId: 'u-support',
        userName: 'David Park',
        userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
        text: 'Start by making one real introduction a week instead of collecting contacts. Depth compounds faster than volume.',
        timestamp: Date.now() - 1800000,
        upvotes: 29,
        helpful: 24,
        replies: []
      }
    ]
  },
  {
    id: 'pillar-collaboration',
    userId: 'u-collab',
    userName: 'Nia Brooks',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    category: 'Collaborative Problem-Solving',
    title: 'How do we design a better onboarding process for a remote team without making it feel overwhelming?',
    content: 'Our team is growing quickly, but our onboarding is a wall of docs, tools, and vague expectations. I want to create a process that is clear, warm, and actually helps people contribute sooner. I would love a few practical ideas from people who have done this well.',
    timestamp: Date.now() - 7200000,
    votes: 92,
    isSolved: true,
    solutions: [
      {
        id: 'pillar-collaboration-solution',
        userId: 'u-founder',
        userName: 'Robert Williams',
        userAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop',
        text: 'The best onboarding plans feel like a guided first week, not a dump of information. Give each new teammate a mission, a buddy, and three focus wins for the first seven days.',
        timestamp: Date.now() - 4300000,
        upvotes: 44,
        helpful: 37,
        replies: []
      }
    ]
  },
  {
    id: 'pillar-growth',
    userId: 'u-growth',
    userName: 'Jordan Silva',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    category: 'Personal Growth',
    title: 'I want a realistic 30-day growth plan that actually lasts beyond the first week.',
    content: 'I keep starting strong and fading after a few days. I am looking for a realistic system for building habits, protecting focus, and staying accountable without burning out. What has worked for you when growth feels sustainable rather than intense?',
    timestamp: Date.now() - 10800000,
    votes: 81,
    isSolved: true,
    solutions: [
      {
        id: 'pillar-growth-solution',
        userId: 'u-artist',
        userName: 'Lisa Thompson',
        userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
        text: 'Stop chasing intensity. Build a boring, repeatable system: one meaningful daily action and one weekly reflection. Progress becomes easier to sustain when it is simple enough to keep showing up for.',
        timestamp: Date.now() - 9700000,
        upvotes: 36,
        helpful: 30,
        replies: []
      }
    ]
  }
];

export const STORIES: Story[] = [
  { id: 'st1', userId: 'u1', userName: 'Sarah Chen', userAvatar: 'https://picsum.photos/seed/sarah/100/100', thumbnail: 'https://picsum.photos/seed/s1/200/300' },
  { id: 'st2', userId: 'u2', userName: 'John Doe', userAvatar: 'https://picsum.photos/seed/john/100/100', thumbnail: 'https://picsum.photos/seed/s2/200/300' },
  { id: 'st3', userId: 'u3', userName: 'Alex River', userAvatar: 'https://picsum.photos/seed/alex/100/100', thumbnail: 'https://picsum.photos/seed/s3/200/300' },
  { id: 'st4', userId: 'u4', userName: 'Maria Lopez', userAvatar: 'https://picsum.photos/seed/maria/100/100', thumbnail: 'https://picsum.photos/seed/s4/200/300' }
];

export const NOTIFICATIONS: Notification[] = [
  { 
    id: 'n1', 
    userId: 'u1',
    type: 'solution',
    text: 'Sarah Chen suggested a solution to your problem.', 
    time: '2h ago',
    createdAt: Date.now() - 7200000,
    read: false, 
    avatar: 'https://picsum.photos/seed/sarah/50/50',
    actionUrl: '/post/p1',
    metadata: { postId: 'p1', solutionId: 's1' }
  },
  { 
    id: 'n2', 
    userId: 'system',
    type: 'vote',
    text: 'Your problem reached 50 helpful votes!', 
    time: '5h ago',
    createdAt: Date.now() - 18000000,
    read: true, 
    avatar: 'https://picsum.photos/seed/star/50/50',
    actionUrl: '/post/p1',
    metadata: { postId: 'p1', voteCount: 50 }
  },
  { 
    id: 'n3', 
    userId: 'u3',
    type: 'follow',
    text: 'Alex River started following your solutions.', 
    time: '1d ago',
    createdAt: Date.now() - 86400000,
    read: false, 
    avatar: 'https://picsum.photos/seed/alex/50/50',
    actionUrl: '/profile/u3',
    metadata: { followerId: 'u3' }
  }
];
