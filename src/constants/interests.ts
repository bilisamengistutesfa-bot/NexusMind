export interface Interest {
  id: string;
  name: string;
  icon: string;
  category: string;
}

export const INTEREST_CATEGORIES = [
  'Business & Money',
  'Technology',
  'Learning & Education',
  'Creativity',
  'Life',
  'Career & People',
  'Entertainment'
];

export const INTERESTS: Interest[] = [
  // Business & Money
  { id: 'business', name: 'Business', icon: '💼', category: 'Business & Money' },
  { id: 'startups', name: 'Startups', icon: '�', category: 'Business & Money' },
  { id: 'entrepreneurship', name: 'Entrepreneurship', icon: '�', category: 'Business & Money' },
  { id: 'marketing', name: 'Marketing', icon: '📢', category: 'Business & Money' },
  { id: 'sales', name: 'Sales', icon: '🤝', category: 'Business & Money' },
  { id: 'finance', name: 'Finance', icon: '�', category: 'Business & Money' },
  { id: 'investing', name: 'Investing', icon: '📈', category: 'Business & Money' },

  // Technology
  { id: 'technology', name: 'Technology', icon: '💻', category: 'Technology' },
  { id: 'ai', name: 'Artificial Intelligence (AI)', icon: '🤖', category: 'Technology' },
  { id: 'programming', name: 'Programming', icon: '⌨️', category: 'Technology' },
  { id: 'cybersecurity', name: 'Cybersecurity', icon: '🔒', category: 'Technology' },
  { id: 'software-development', name: 'Software Development', icon: '💾', category: 'Technology' },
  { id: 'data-science', name: 'Data Science', icon: '�', category: 'Technology' },

  // Learning & Education
  { id: 'education', name: 'Education', icon: '�', category: 'Learning & Education' },
  { id: 'science', name: 'Science', icon: '�', category: 'Learning & Education' },
  { id: 'mathematics', name: 'Mathematics', icon: '➗', category: 'Learning & Education' },
  { id: 'languages', name: 'Languages', icon: '🌍', category: 'Learning & Education' },
  { id: 'research', name: 'Research', icon: '�', category: 'Learning & Education' },

  // Creativity
  { id: 'design', name: 'Design', icon: '�', category: 'Creativity' },
  { id: 'writing', name: 'Writing', icon: '✍️', category: 'Creativity' },
  { id: 'photography', name: 'Photography', icon: '📷', category: 'Creativity' },
  { id: 'music', name: 'Music', icon: '🎵', category: 'Creativity' },
  { id: 'art', name: 'Art', icon: '🖼️', category: 'Creativity' },
  { id: 'video-creation', name: 'Video Creation', icon: '�', category: 'Creativity' },

  // Life
  { id: 'health-wellness', name: 'Health & Wellness', icon: '💪', category: 'Life' },
  { id: 'fitness', name: 'Fitness', icon: '🏃', category: 'Life' },
  { id: 'food-cooking', name: 'Food & Cooking', icon: '�', category: 'Life' },
  { id: 'travel', name: 'Travel', icon: '✈️', category: 'Life' },
  { id: 'lifestyle', name: 'Lifestyle', icon: '🌟', category: 'Life' },
  { id: 'productivity', name: 'Productivity', icon: '⚡', category: 'Life' },

  // Career & People
  { id: 'career', name: 'Career', icon: '💼', category: 'Career & People' },
  { id: 'leadership', name: 'Leadership', icon: '👑', category: 'Career & People' },
  { id: 'communication', name: 'Communication', icon: '💬', category: 'Career & People' },
  { id: 'personal-development', name: 'Personal Development', icon: '📈', category: 'Career & People' },
  { id: 'relationships', name: 'Relationships', icon: '❤️', category: 'Career & People' },

  // Entertainment
  { id: 'gaming', name: 'Gaming', icon: '🎮', category: 'Entertainment' },
  { id: 'movies-tv', name: 'Movies & TV', icon: '📺', category: 'Entertainment' },
  { id: 'books', name: 'Books', icon: '�', category: 'Entertainment' },
  { id: 'sports', name: 'Sports', icon: '⚽', category: 'Entertainment' }
];

export const PURPOSES = [
  { id: 'learn', name: 'Learn something new', icon: '💡' },
  { id: 'help', name: 'Help others', icon: '🤝' },
  { id: 'solve', name: 'Solve problems', icon: '🧠' },
  { id: 'grow', name: 'Grow my career', icon: '🚀' },
  { id: 'business', name: 'Build a business', icon: '💼' },
  { id: 'meet', name: 'Meet like-minded people', icon: '🌍' },
  { id: 'creative', name: 'Share my creativity', icon: '🎨' },
  { id: 'discover', name: 'Discover ideas', icon: '🔍' }
];

export const getInterestsByCategory = (category: string): Interest[] => {
  return INTERESTS.filter(interest => interest.category === category);
};

export const getInterestById = (id: string): Interest | undefined => {
  return INTERESTS.find(interest => interest.id === id);
};
