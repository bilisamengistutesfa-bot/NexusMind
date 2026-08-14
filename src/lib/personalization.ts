import { Notification, Post, User } from '../types';
import { calculateRelevanceScore } from './recommendations';

const PERSONALIZATION_STORAGE_PREFIX = 'nexus_personalization_';
const MAX_SEARCH_HISTORY = 20;
const MAX_VIEW_HISTORY = 100;

export type PersonalizationEventType =
  | 'view_post'
  | 'vote_post'
  | 'search'
  | 'follow_user'
  | 'save_post';

export interface PersonalizationEvent {
  type: PersonalizationEventType;
  timestamp?: number;
  postId?: string;
  targetUserId?: string;
  query?: string;
  value?: number;
}

export interface UserBehaviorProfile {
  viewedPosts: string[];
  votedPosts: Record<string, number>;
  searchedQueries: string[];
  followedUsers: string[];
  savedPosts: string[];
  lastUpdated: number;
}

const getStorageKey = (userId: string) => `${PERSONALIZATION_STORAGE_PREFIX}${userId}`;

const loadBehaviorProfile = (userId: string): UserBehaviorProfile => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return {
      viewedPosts: [],
      votedPosts: {},
      searchedQueries: [],
      followedUsers: [],
      savedPosts: [],
      lastUpdated: Date.now(),
    };
  }

  try {
    const stored = localStorage.getItem(getStorageKey(userId));
    if (!stored) {
      return {
        viewedPosts: [],
        votedPosts: {},
        searchedQueries: [],
        followedUsers: [],
        savedPosts: [],
        lastUpdated: Date.now(),
      };
    }

    return JSON.parse(stored) as UserBehaviorProfile;
  } catch {
    return {
      viewedPosts: [],
      votedPosts: {},
      searchedQueries: [],
      followedUsers: [],
      savedPosts: [],
      lastUpdated: Date.now(),
    };
  }
};

const saveBehaviorProfile = (userId: string, profile: UserBehaviorProfile) => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;

  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(profile));
  } catch {
    // Ignore localStorage errors.
  }
};

export const getUserFollowedUsers = (userId: string): string[] => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];

  try {
    return JSON.parse(localStorage.getItem('nexus_following') || '[]');
  } catch {
    return [];
  }
};

export const logUserBehaviorEvent = (userId: string, event: PersonalizationEvent) => {
  if (!userId || typeof window === 'undefined' || typeof localStorage === 'undefined') return;

  const profile = loadBehaviorProfile(userId);
  const now = event.timestamp || Date.now();

  switch (event.type) {
    case 'view_post':
      if (event.postId) {
        const nextViews = [event.postId, ...profile.viewedPosts.filter(id => id !== event.postId)];
        profile.viewedPosts = nextViews.slice(0, MAX_VIEW_HISTORY);
      }
      break;
    case 'vote_post':
      if (event.postId) {
        const previous = profile.votedPosts[event.postId] || 0;
        profile.votedPosts[event.postId] = previous + (event.value || 1);
      }
      break;
    case 'search':
      if (event.query) {
        const normalizedQuery = event.query.trim().toLowerCase();
        if (normalizedQuery) {
          profile.searchedQueries = [
            normalizedQuery,
            ...profile.searchedQueries.filter(q => q !== normalizedQuery),
          ].slice(0, MAX_SEARCH_HISTORY);
        }
      }
      break;
    case 'follow_user':
      if (event.targetUserId && !profile.followedUsers.includes(event.targetUserId)) {
        profile.followedUsers = [...profile.followedUsers, event.targetUserId];
      }
      break;
    case 'save_post':
      if (event.postId && !profile.savedPosts.includes(event.postId)) {
        profile.savedPosts = [event.postId, ...profile.savedPosts].slice(0, MAX_VIEW_HISTORY);
      }
      break;
    default:
      break;
  }

  profile.lastUpdated = now;
  saveBehaviorProfile(userId, profile);
};

const getSearchAffinity = (post: Post, queries: string[]) => {
  const content = `${post.title || ''} ${post.content || ''}`.toLowerCase();
  let score = 0;
  queries.forEach(query => {
    if (!query) return;
    if (content.includes(query)) {
      score += 4;
    } else {
      const terms = query.split(/\s+/).filter(Boolean);
      terms.forEach(term => {
        if (content.includes(term)) score += 1;
      });
    }
  });
  return score;
};

const getRecentBoost = (post: Post) => {
  const hoursOld = Math.max(0, (Date.now() - post.timestamp) / 36e5);
  return Math.max(0, 20 - hoursOld);
};

const getFollowBoost = (post: Post, followedUsers: Set<string>) => (
  followedUsers.has(post.userId) ? 40 : 0
);

const getInteractionBoost = (post: Post, behavior: UserBehaviorProfile) => {
  let boost = 0;
  if (behavior.viewedPosts.includes(post.id)) {
    boost += 12;
  }
  if (behavior.votedPosts[post.id]) {
    boost += Math.min(24, behavior.votedPosts[post.id] * 10);
  }
  if (behavior.savedPosts.includes(post.id)) {
    boost += 18;
  }
  return boost;
};

const getInterestBoost = (userInterests: string[], post: Post) => {
  return calculateRelevanceScore(
    userInterests,
    post.category ? [post.category.toLowerCase()] : [],
    post.category
  );
};

export const getPersonalizedSearchPosts = (posts: Post[], user: User, query: string): Post[] => {
  const userInterests = user.interests || JSON.parse(localStorage.getItem('nexus_user_interests') || '[]');
  const behavior = loadBehaviorProfile(user.id);
  const followedUsers = new Set(getUserFollowedUsers(user.id));
  const normalizedQuery = query.trim().toLowerCase();

  const scored = posts.map(post => {
    const interestScore = getInterestBoost(userInterests, post);
    const followScore = getFollowBoost(post, followedUsers);
    const interactionScore = getInteractionBoost(post, behavior);
    const queryScore = getSearchAffinity(post, [normalizedQuery]);
    const historyScore = getSearchAffinity(post, behavior.searchedQueries);
    const recencyScore = getRecentBoost(post);
    const solvedScore = post.isSolved ? 6 : 0;
    const baseEngagement = Math.min(30, post.votes || 0) / 2;

    const score =
      interestScore +
      followScore +
      interactionScore +
      queryScore +
      historyScore +
      recencyScore +
      solvedScore +
      baseEngagement;

    return { post, score };
  });

  scored.sort((a, b) => b.score - a.score || b.post.timestamp - a.post.timestamp);
  return scored.map(item => item.post);
};

export const getPersonalizedSearchUsers = (users: User[], user: User): User[] => {
  const userInterests = user.interests || [];
  const followedUsers = new Set(getUserFollowedUsers(user.id));

  return users
    .map((resultUser) => {
      const sharedInterests = resultUser.interests?.filter((interest) => userInterests.includes(interest)).length || 0;
      const followingScore = followedUsers.has(resultUser.id) ? 20 : 0;
      const reputationScore = (resultUser.reputation || 0) / 20;
      const score = sharedInterests * 7 + followingScore + reputationScore;
      return { user: resultUser, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((item) => item.user);
};

export const getPersonalizedNotifications = (notifications: Notification[], user: User): Notification[] => {
  const followedUsers = new Set(getUserFollowedUsers(user.id));
  const typeWeights: Record<string, number> = {
    mention: 50,
    reply: 40,
    like: 20,
    follow: 30,
    solution: 45,
    vote: 15,
    system: 10,
    streak_reminder: 25,
    streak_milestone: 30,
    streak_warning: 40,
    badge_earned: 28,
  };

  return notifications
    .map((notif) => {
      const base = typeWeights[notif.type] ?? 20;
      const unreadBoost = notif.read ? 0 : 30;
      const followBoost = followedUsers.has(notif.userId) ? 20 : 0;
      const timeDecay = Math.max(0, 25 - (Date.now() - notif.createdAt) / 36e5);
      const score = base + unreadBoost + followBoost + timeDecay;
      return { notif, score };
    })
    .sort((a, b) => b.score - a.score || b.notif.createdAt - a.notif.createdAt)
    .map((item) => item.notif);
};

export const getPersonalizedFeed = (posts: Post[], user: User): Post[] => {
  const userInterests = user.interests || JSON.parse(localStorage.getItem('nexus_user_interests') || '[]');
  const behavior = loadBehaviorProfile(user.id);
  const followedUsers = new Set(getUserFollowedUsers(user.id));

  const scored = posts.map(post => {
    const interestScore = getInterestBoost(userInterests, post);
    const followScore = getFollowBoost(post, followedUsers);
    const interactionScore = getInteractionBoost(post, behavior);
    const searchScore = getSearchAffinity(post, behavior.searchedQueries);
    const recencyScore = getRecentBoost(post);
    const solvedScore = post.isSolved ? 6 : 0;
    const baseEngagement = Math.min(30, post.votes || 0) / 2;

    const score =
      interestScore +
      followScore +
      interactionScore +
      searchScore +
      recencyScore +
      solvedScore +
      baseEngagement;

    return { post, score };
  });

  scored.sort((a, b) => b.score - a.score || b.post.timestamp - a.post.timestamp);
  return scored.map(item => item.post);
};
