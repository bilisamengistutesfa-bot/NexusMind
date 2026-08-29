/**
 * Dynamic Search System
 * Provides trending topics, suggested searches, and popular categories
 * that change based on time, user context, and platform activity
 */

interface SearchTrend {
  topic: string;
  category: string;
  engagement: number;
  growth: number;
  timeframe: 'hourly' | 'daily' | 'weekly';
}

interface SearchSuggestion {
  query: string;
  category: string;
  relevance: number;
  reason: string;
}

interface PopularCategory {
  name: string;
  postCount: number;
  growth: number;
  activeUsers: number;
}

/**
 * Generate trending topics based on time of day, day of week, and seasonal patterns
 */
export const getTrendingTopics = (): SearchTrend[] => {
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = now.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const isMorning = hour >= 6 && hour < 12;
  const isAfternoon = hour >= 12 && hour < 18;
  const isEvening = hour >= 18 && hour < 22;
  const isNight = hour >= 22 || hour < 6;

  // Base trending topics
  const baseTopics: SearchTrend[] = [
    { topic: 'Artificial Intelligence', category: 'Technology', engagement: 8500, growth: 15, timeframe: 'daily' },
    { topic: 'Remote Work', category: 'Career', engagement: 7200, growth: 12, timeframe: 'daily' },
    { topic: 'Mental Health', category: 'Health', engagement: 6800, growth: 18, timeframe: 'daily' },
    { topic: 'Learning New Skills', category: 'Education', engagement: 6200, growth: 10, timeframe: 'daily' },
    { topic: 'Entrepreneurship', category: 'Business', engagement: 5900, growth: 8, timeframe: 'daily' },
    { topic: 'Sustainable Living', category: 'Lifestyle', engagement: 5500, growth: 14, timeframe: 'daily' },
    { topic: 'Creative Writing', category: 'Creativity', engagement: 5100, growth: 11, timeframe: 'daily' },
    { topic: 'Fitness Goals', category: 'Health', engagement: 4800, growth: 9, timeframe: 'daily' },
  ];

  // Time-based modifications
  let timeBasedTopics: SearchTrend[] = [];

  if (isMorning) {
    timeBasedTopics = [
      { topic: 'Morning Routine', category: 'Lifestyle', engagement: 4500, growth: 20, timeframe: 'hourly' },
      { topic: 'Productivity Tips', category: 'Career', engagement: 5200, growth: 18, timeframe: 'hourly' },
      { topic: 'Healthy Breakfast', category: 'Health', engagement: 3800, growth: 15, timeframe: 'hourly' },
    ];
  } else if (isAfternoon) {
    timeBasedTopics = [
      { topic: 'Work-Life Balance', category: 'Career', engagement: 6100, growth: 16, timeframe: 'hourly' },
      { topic: 'Team Collaboration', category: 'Business', engagement: 5400, growth: 14, timeframe: 'hourly' },
      { topic: 'Afternoon Energy', category: 'Health', engagement: 4200, growth: 12, timeframe: 'hourly' },
    ];
  } else if (isEvening) {
    timeBasedTopics = [
      { topic: 'Evening Relaxation', category: 'Lifestyle', engagement: 5800, growth: 22, timeframe: 'hourly' },
      { topic: 'Side Projects', category: 'Business', engagement: 4900, growth: 19, timeframe: 'hourly' },
      { topic: 'Hobby Development', category: 'Creativity', engagement: 4600, growth: 17, timeframe: 'hourly' },
    ];
  } else {
    timeBasedTopics = [
      { topic: 'Night Learning', category: 'Education', engagement: 3200, growth: 25, timeframe: 'hourly' },
      { topic: 'Late Night Work', category: 'Career', engagement: 2800, growth: 18, timeframe: 'hourly' },
      { topic: 'Insomnia Tips', category: 'Health', engagement: 3500, growth: 20, timeframe: 'hourly' },
    ];
  }

  // Day-based modifications
  let dayBasedTopics: SearchTrend[] = [];

  if (isWeekend) {
    dayBasedTopics = [
      { topic: 'Weekend Projects', category: 'Creativity', engagement: 5600, growth: 24, timeframe: 'daily' },
      { topic: 'Family Time', category: 'Lifestyle', engagement: 4800, growth: 21, timeframe: 'daily' },
      { topic: 'Personal Development', category: 'Education', engagement: 5200, growth: 19, timeframe: 'daily' },
    ];
  } else {
    dayBasedTopics = [
      { topic: 'Work Challenges', category: 'Career', engagement: 6300, growth: 16, timeframe: 'daily' },
      { topic: 'Daily Commute', category: 'Lifestyle', engagement: 4100, growth: 13, timeframe: 'daily' },
      { topic: 'Office Politics', category: 'Career', engagement: 4700, growth: 15, timeframe: 'daily' },
    ];
  }

  // Combine and sort by engagement
  const allTopics = [...baseTopics, ...timeBasedTopics, ...dayBasedTopics];
  return allTopics
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, 8);
};

/**
 * Generate context-aware suggested searches based on user interests and search history
 */
export const getSuggestedSearches = (userInterests: string[] = [], recentSearches: string[] = []): SearchSuggestion[] => {
  const allSuggestions: SearchSuggestion[] = [
    // Interest-based suggestions
    ...userInterests.map(interest => ({
      query: `How to improve ${interest}`,
      category: 'Education',
      relevance: 0.9,
      reason: 'Based on your interests'
    })),
    ...userInterests.map(interest => ({
      query: `${interest} tips and tricks`,
      category: 'Tips',
      relevance: 0.85,
      reason: 'Based on your interests'
    })),
    ...userInterests.map(interest => ({
      query: `Best ${interest} resources`,
      category: 'Resources',
      relevance: 0.8,
      reason: 'Based on your interests'
    })),

    // Recent search-based suggestions
    ...recentSearches.slice(0, 3).map(search => ({
      query: `${search} solutions`,
      category: 'Solutions',
      relevance: 0.95,
      reason: 'Recent search'
    })),
    ...recentSearches.slice(0, 2).map(search => ({
      query: `${search} for beginners`,
      category: 'Learning',
      relevance: 0.88,
      reason: 'Recent search'
    })),

    // Popular general suggestions
    { query: 'How to learn programming', category: 'Education', relevance: 0.92, reason: 'Popular' },
    { query: 'Career advice for 2024', category: 'Career', relevance: 0.89, reason: 'Trending' },
    { query: 'Mental health awareness', category: 'Health', relevance: 0.87, reason: 'Popular' },
    { query: 'Productivity hacks', category: 'Productivity', relevance: 0.86, reason: 'Trending' },
    { query: 'Side business ideas', category: 'Business', relevance: 0.84, reason: 'Popular' },
    { query: 'Creative problem solving', category: 'Creativity', relevance: 0.83, reason: 'Trending' },
    { query: 'Work from home tips', category: 'Career', relevance: 0.82, reason: 'Popular' },
    { query: 'Financial planning', category: 'Finance', relevance: 0.81, reason: 'Trending' },
  ];

  // Remove duplicates and sort by relevance
  const uniqueSuggestions = allSuggestions.filter((suggestion, index, self) =>
    index === self.findIndex(s => s.query === suggestion.query)
  );

  return uniqueSuggestions
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 8);
};

/**
 * Generate popular categories based on current platform activity
 */
export const getPopularCategories = (): PopularCategory[] => {
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = now.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Base categories with simulated activity
  const baseCategories: PopularCategory[] = [
    { name: 'Technology', postCount: 15420, growth: 12, activeUsers: 8920 },
    { name: 'Career', postCount: 12350, growth: 15, activeUsers: 7650 },
    { name: 'Health & Wellness', postCount: 11200, growth: 18, activeUsers: 6890 },
    { name: 'Education', postCount: 10800, growth: 14, activeUsers: 6420 },
    { name: 'Business', postCount: 9800, growth: 11, activeUsers: 5890 },
    { name: 'Creativity', postCount: 9200, growth: 16, activeUsers: 5430 },
    { name: 'Lifestyle', postCount: 8700, growth: 13, activeUsers: 5180 },
    { name: 'Science', postCount: 7800, growth: 10, activeUsers: 4560 },
    { name: 'Entertainment', postCount: 7200, growth: 9, activeUsers: 4230 },
    { name: 'Relationships', postCount: 6800, growth: 17, activeUsers: 3980 },
  ];

  // Time-based category boosts
  let boostedCategories: { name: string; boost: number }[] = [];

  if (hour >= 6 && hour < 12) {
    // Morning boost
    boostedCategories = [
      { name: 'Health & Wellness', boost: 25 },
      { name: 'Productivity', boost: 20 },
      { name: 'Education', boost: 18 },
    ];
  } else if (hour >= 12 && hour < 18) {
    // Afternoon boost
    boostedCategories = [
      { name: 'Career', boost: 22 },
      { name: 'Business', boost: 20 },
      { name: 'Technology', boost: 18 },
    ];
  } else if (hour >= 18 && hour < 22) {
    // Evening boost
    boostedCategories = [
      { name: 'Entertainment', boost: 30 },
      { name: 'Lifestyle', boost: 25 },
      { name: 'Creativity', boost: 22 },
    ];
  } else {
    // Night boost
    boostedCategories = [
      { name: 'Technology', boost: 28 },
      { name: 'Education', boost: 24 },
      { name: 'Career', boost: 20 },
    ];
  }

  // Weekend boosts
  if (isWeekend) {
    boostedCategories.push(
      { name: 'Lifestyle', boost: 20 },
      { name: 'Entertainment', boost: 25 },
      { name: 'Creativity', boost: 22 },
      { name: 'Relationships', boost: 18 }
    );
  } else {
    boostedCategories.push(
      { name: 'Career', boost: 15 },
      { name: 'Business', boost: 12 },
      { name: 'Education', boost: 10 }
    );
  }

  // Apply boosts to categories
  const boostedCategoriesMap = new Map();
  boostedCategories.forEach(({ name, boost }) => {
    boostedCategoriesMap.set(name, (boostedCategoriesMap.get(name) || 0) + boost);
  });

  const finalCategories = baseCategories.map(category => {
    const boost = boostedCategoriesMap.get(category.name) || 0;
    return {
      ...category,
      growth: category.growth + boost,
      activeUsers: Math.round(category.activeUsers * (1 + boost / 100))
    };
  });

  // Sort by active users and return top categories
  return finalCategories
    .sort((a, b) => b.activeUsers - a.activeUsers)
    .slice(0, 8);
};

/**
 * Get search history from localStorage
 */
export const getSearchHistory = (): string[] => {
  try {
    const history = localStorage.getItem('nexus_search_history');
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
};

/**
 * Save search to history
 */
export const saveSearchToHistory = (query: string): void => {
  try {
    const history = getSearchHistory();
    const newHistory = [query, ...history.filter(q => q !== query)].slice(0, 10);
    localStorage.setItem('nexus_search_history', JSON.stringify(newHistory));
  } catch (error) {
    console.error('Error saving search history:', error);
  }
};

/**
 * Clear search history
 */
export const clearSearchHistory = (): void => {
  try {
    localStorage.removeItem('nexus_search_history');
  } catch (error) {
    console.error('Error clearing search history:', error);
  }
};

/**
 * Get user interests from localStorage
 */
export const getUserInterests = (): string[] => {
  try {
    const interests = localStorage.getItem('nexus_user_interests');
    return interests ? JSON.parse(interests) : [];
  } catch {
    return [];
  }
};