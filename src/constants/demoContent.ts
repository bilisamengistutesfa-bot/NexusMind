import { Post, Solution } from '../types';

export const DEMO_POSTS: Post[] = [
  {
    id: 'demo-connection',
    userId: 'demo-connection-user',
    userName: 'Leah Morgan',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    category: 'Meaningful Connections',
    title: 'Looking for a small circle of people who are building a calmer, more intentional life.',
    content: 'I am tired of transactional networking. I want a few honest, supportive people to trade ideas with, celebrate wins with, and check in on when work feels heavy. Who is building a life that feels sustainable and deeply human?',
    timestamp: Date.now() - 3600000,
    votes: 74,
    privacy: 'public',
    solutions: [],
    isSolved: false
  },
  {
    id: 'demo-collaboration',
    userId: 'demo-collab-user',
    userName: 'Nia Brooks',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    category: 'Collaborative Problem-Solving',
    title: 'How do we design a better onboarding process for a remote team without making it feel overwhelming?',
    content: 'Our team is growing quickly, but our onboarding is a wall of docs, tools, and vague expectations. I want to create a process that is clear, warm, and actually helps people contribute sooner. I would love a few practical ideas from people who have done this well.',
    timestamp: Date.now() - 7200000,
    votes: 92,
    privacy: 'public',
    solutions: [],
    isSolved: true
  },
  {
    id: 'demo-growth',
    userId: 'demo-growth-user',
    userName: 'Jordan Silva',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    category: 'Personal Growth',
    title: 'I want a realistic 30-day growth plan that actually lasts beyond the first week.',
    content: 'I keep starting strong and fading after a few days. I am looking for a realistic system for building habits, protecting focus, and staying accountable without burning out. What has worked for you when growth feels sustainable rather than intense?',
    timestamp: Date.now() - 10800000,
    votes: 81,
    privacy: 'public',
    solutions: [],
    isSolved: true
  }
];

export const DEMO_SOLUTIONS: Record<string, Solution[]> = {
  'demo-connection': [
    {
      id: 'solution-connection-1',
      userId: 'demo-mentor-1',
      userName: 'David Park',
      userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
      text: 'Start by making one real introduction a week instead of collecting contacts. A great circle is not huge; it is trusted. Offer one honest win, one honest struggle, and one practical check-in question. Depth compounds faster than volume.',
      timestamp: Date.now() - 2000000,
      upvotes: 29,
      helpful: 24,
      replies: []
    },
    {
      id: 'solution-connection-2',
      userId: 'demo-ally-1',
      userName: 'Ava Nguyen',
      userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      text: 'I built my best network through recurring small rituals: once a month coffee chats, one shared learning circle, and real follow-ups. People stay connected when the relationship has structure and mutual value, not just a LinkedIn request.',
      timestamp: Date.now() - 1800000,
      upvotes: 21,
      helpful: 19,
      replies: []
    }
  ],
  'demo-collaboration': [
    {
      id: 'solution-collab-1',
      userId: 'demo-founder-1',
      userName: 'Robert Williams',
      userAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop',
      text: 'The best onboarding plans I have seen feel like a guided first week, not a dump of information. Give each new teammate a mission, a buddy, and 3 focus wins for the first 7 days. Clarity beats volume every time.',
      timestamp: Date.now() - 4300000,
      upvotes: 44,
      helpful: 37,
      replies: []
    }
  ],
  'demo-growth': [
    {
      id: 'solution-growth-1',
      userId: 'demo-artist-1',
      userName: 'Lisa Thompson',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
      text: 'I stopped chasing intensity and started designing consistency. A growth system works when it is boring, repeatable, and visible. I track one meaningful action daily and one weekly reflection. Progress becomes easier to sustain when it is simple enough to repeat.',
      timestamp: Date.now() - 9700000,
      upvotes: 36,
      helpful: 30,
      replies: []
    }
  ]
};

export const DEMO_STORIES = [
  {
    title: 'Meaningful Connections',
    subtitle: 'Build a circle that keeps you growing',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop',
    description: 'People stay because they feel seen, supported, and connected to a real community, not just a feed.',
    quote: 'The strongest relationships were built through routine check-ins and honest support, not vanity metrics.'
  },
  {
    title: 'Collaborative Problem-Solving',
    subtitle: 'Solve real challenges with the right people',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop',
    description: 'When users bring problems and others contribute ideas, the experience becomes a loop of action, learning, and momentum.',
    quote: 'The best answers didn’t come from lectures; they came from people who had actually been in the room.'
  },
  {
    title: 'Personal Growth',
    subtitle: 'Turn habits into lasting momentum',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop',
    description: 'Small daily progress, reflection, and accountability create the loop that keeps users clicking back in.',
    quote: 'The habit system that lasted was the one that felt realistic enough to keep showing up for.'
  }
];
