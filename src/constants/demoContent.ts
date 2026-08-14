import { Post, Solution } from '../types';

export const DEMO_POSTS: Post[] = [
  {
    id: 'demo-1',
    userId: 'demo-student-1',
    userName: 'Sarah Chen',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    category: 'Education',
    title: 'How do I balance part-time work with my studies?',
    content: 'I\'m a sophomore computer science student working 20 hours a week to support myself. I\'m struggling to keep up with assignments and exams. Has anyone managed this successfully? I need advice on time management and prioritization.',
    timestamp: Date.now() - 86400000,
    votes: 47,
    privacy: 'public',
    solutions: [],
    isSolved: true
  },
  {
    id: 'demo-2',
    userId: 'demo-entrepreneur-1',
    userName: 'Marcus Johnson',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    category: 'Business',
    title: 'My first startup is failing after 6 months. What did I miss?',
    content: 'I poured my savings into building a SaaS product. We have a great product but no customers. I\'m feeling defeated and considering giving up. Looking for honest feedback and advice from founders who\'ve been through this.',
    timestamp: Date.now() - 172800000,
    votes: 89,
    privacy: 'public',
    solutions: [],
    isSolved: true
  },
  {
    id: 'demo-3',
    userId: 'demo-professional-1',
    userName: 'Dr. Emily Rodriguez',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    category: 'Career',
    title: 'Transitioning from academia to industry - is it worth it?',
    content: 'I have a PhD in biology and spent 8 years in research. I\'m considering moving to biotech but worried about leaving academia. Has anyone made this transition? What are the pros and cons?',
    timestamp: Date.now() - 259200000,
    votes: 34,
    privacy: 'public',
    solutions: [],
    isSolved: false
  },
  {
    id: 'demo-4',
    userId: 'demo-creative-1',
    userName: 'Alex Kim',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    category: 'Creativity',
    title: 'How do I overcome creative burnout?',
    content: 'I\'ve been a freelance designer for 3 years. Lately, I feel completely uninspired and every project feels like a chore. I used to love my work but now I dread opening my laptop. How do you reignite that creative spark?',
    timestamp: Date.now() - 345600000,
    votes: 56,
    privacy: 'public',
    solutions: [],
    isSolved: true
  }
];

export const DEMO_SOLUTIONS: Record<string, Solution[]> = {
  'demo-1': [
    {
      id: 'solution-1-1',
      userId: 'demo-mentor-1',
      userName: 'David Park',
      userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
      text: 'I worked 30 hours/week through my CS degree. Here\'s what worked for me: 1) Use the Pomodoro technique - 25 min focused, 5 min break. 2) Study in small chunks daily instead of cramming. 3) Be ruthless about prioritizing - not every assignment needs equal effort. 4) Use weekends strategically, not just for catching up. You can do this!',
      timestamp: Date.now() - 80000000,
      upvotes: 23,
      helpful: 18,
      replies: []
    },
    {
      id: 'solution-1-2',
      userId: 'demo-alumni-1',
      userName: 'Jennifer Martinez',
      userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
      text: 'I was in your exact position 2 years ago. My advice: talk to your professors! Most will work with you if you\'re honest about your situation. Also, consider reducing hours during exam weeks. Your employer will likely understand if you communicate ahead of time.',
      timestamp: Date.now() - 75000000,
      upvotes: 15,
      helpful: 12,
      replies: []
    }
  ],
  'demo-2': [
    {
      id: 'solution-2-1',
      userId: 'demo-founder-1',
      userName: 'Robert Williams',
      userAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop',
      text: 'I failed my first startup too. Here\'s the hard truth: you built before you validated. Great product ≠ market need. Before writing code, talk to 100 potential customers. If they won\'t pay or use it, pivot. Don\'t give up - this is learning, not failure. Your next startup will be 10x better because of this.',
      timestamp: Date.now() - 170000000,
      upvotes: 45,
      helpful: 38,
      replies: []
    }
  ],
  'demo-4': [
    {
      id: 'solution-4-1',
      userId: 'demo-artist-1',
      userName: 'Lisa Thompson',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
      text: 'Burnout is real and it\'s okay to admit it. I took a 2-week complete break from design - no client work, no personal projects, no looking at Dribbble. I hiked, read fiction, cooked. When I returned, my creativity was refreshed. Sometimes you need to step away to find your way back.',
      timestamp: Date.now() - 340000000,
      upvotes: 31,
      helpful: 27,
      replies: []
    }
  ]
};

export const DEMO_STORIES = [
  {
    title: 'Sarah\'s Journey',
    subtitle: 'From Struggling Student to Dean\'s List',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&h=400&fit=crop',
    description: 'Sarah found guidance through NexusMind and transformed her academic life. Now she helps other students facing similar challenges.',
    quote: 'The advice I received changed everything. Someone who had walked this path before showed me the way.'
  },
  {
    title: 'Marcus\' Pivot',
    subtitle: 'From Failed Startup to Successful Founder',
    image: 'https://images.unsplash.com/photo-1553028826-f4804a6dba3b?w=600&h=400&fit=crop',
    description: 'After receiving honest feedback from experienced founders, Marcus pivoted his approach and built a thriving business.',
    quote: 'The community didn\'t just give me answers - they gave me the courage to try again.'
  },
  {
    title: 'Alex\'s Renewal',
    subtitle: 'Overcoming Creative Burnout',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=400&fit=crop',
    description: 'Through shared experiences and support, Alex found her creative spark and built a sustainable freelance career.',
    quote: 'Knowing others had been through this and came out stronger made all the difference.'
  },
  {
    title: 'Dr. Rodriguez\'s Transition',
    subtitle: 'Finding Purpose Beyond Academia',
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&h=400&fit=crop',
    description: 'With guidance from industry professionals, Emily successfully transitioned to a leadership role in biotech.',
    quote: 'The insights from those who made the leap gave me the confidence to take the step.'
  }
];
