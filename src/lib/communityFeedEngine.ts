import { Post, Solution, SolutionReply, User } from '../types';
import {
  COMMUNITY_PERSONAS,
  CommunityPersona,
  getCommunityPersonaById,
  mulberry32,
  personaToUser
} from '../data/communityProfiles';
import { SCENARIO_BLUEPRINTS, ScenarioBlueprint } from '../data/communityScenarios';

export const DEFAULT_FEED_COUNT = 1000;

export function isCommunityPostId(postId: string): boolean {
  return postId.startsWith('nm-post-') || postId.startsWith('nm-live-');
}

export function isCommunityUserId(userId: string): boolean {
  return userId.startsWith('nm-user-');
}

const CUSTOM_POSTS_KEY = 'nexus_custom_posts';
const DELETED_POSTS_KEY = 'nexus_deleted_posts';
const VOTE_DELTAS_KEY = 'nexus_post_vote_deltas';
const POST_SOLUTIONS_KEY = 'nexus_post_added_solutions';
const POST_EDITS_KEY = 'nexus_post_edits';
const POST_COMMENTS_KEY = 'nexus_post_comments';

const TEAM_SIZES = ['3', '4', '5', '6', '8', '12'];
const MONTH_COUNTS = ['2', '3', '4', '6', '8', '10'];
const FEELING_EMOJIS = ['🤔', '😅', '💡', '😓', '🙏', '🔥'];

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Failed to persist ${key}:`, error);
  }
}

function interpolateTemplate(
  text: string,
  persona: CommunityPersona,
  rand: () => number
): string {
  const cityOnly = persona.location.split(',')[0]?.trim() || persona.location;
  const teamSize = TEAM_SIZES[Math.floor(rand() * TEAM_SIZES.length)];
  const months = MONTH_COUNTS[Math.floor(rand() * MONTH_COUNTS.length)];

  return text
    .replace(/\{city\}/g, cityOnly)
    .replace(/\{teamSize\}/g, teamSize)
    .replace(/\{months\}/g, months);
}

function pickDistinctPersonas(
  count: number,
  excludeId: string,
  rand: () => number
): CommunityPersona[] {
  const picked: CommunityPersona[] = [];
  const usedIds = new Set<string>([excludeId]);

  let guard = 0;
  while (picked.length < count && guard < 40) {
    guard++;
    const candidate = COMMUNITY_PERSONAS[Math.floor(rand() * COMMUNITY_PERSONAS.length)];
    if (!usedIds.has(candidate.id)) {
      usedIds.add(candidate.id);
      picked.push(candidate);
    }
  }
  return picked;
}

function buildPostAgeMs(index: number, totalCount: number, rand: () => number): number {
  // Keep top posts fresh (minutes ago) while spreading the rest naturally over ~28 days
  if (index === 0) return Math.floor((2 + rand() * 5) * 60 * 1000);
  if (index === 1) return Math.floor((8 + rand() * 10) * 60 * 1000);
  if (index < 6) return Math.floor((18 + index * 11 + rand() * 12) * 60 * 1000);
  if (index < 24) return Math.floor((1.2 + index * 0.45 + rand() * 0.8) * 3600 * 1000);

  const progress = index / Math.max(1, totalCount);
  const maxDaysMs = 28 * 24 * 3600 * 1000;
  const skewed = Math.pow(progress, 1.55) * maxDaysMs;
  const jitter = (rand() - 0.5) * 4 * 3600 * 1000;
  return Math.max(24 * 3600 * 1000 * 0.5, Math.floor(skewed + jitter));
}

function buildSinglePost(
  index: number,
  totalCount: number,
  anchorNow: number,
  overrideAgeMs?: number,
  idPrefix = 'nm-post'
): Post {
  const rand = mulberry32(20261213 + index * 104729);
  const scenario: ScenarioBlueprint =
    SCENARIO_BLUEPRINTS[(index * 7 + Math.floor(rand() * 3)) % SCENARIO_BLUEPRINTS.length];

  const authorIndex = (index * 13 + Math.floor(rand() * COMMUNITY_PERSONAS.length)) % COMMUNITY_PERSONAS.length;
  const author = COMMUNITY_PERSONAS[authorIndex];

  const titlePool = scenario.titles;
  const openerPool = scenario.openers;
  const contextPool = scenario.contexts;
  const closingPool = scenario.closings;

  const rawTitle = titlePool[Math.floor(rand() * titlePool.length)];
  const rawOpener = openerPool[Math.floor(rand() * openerPool.length)];
  const rawContext = contextPool[Math.floor(rand() * contextPool.length)];
  const rawClosing = closingPool[Math.floor(rand() * closingPool.length)];

  const title = rand() > 0.16 ? interpolateTemplate(rawTitle, author, rand) : '';
  const opener = interpolateTemplate(rawOpener, author, rand);
  const context = interpolateTemplate(rawContext, author, rand);
  const closing = interpolateTemplate(rawClosing, author, rand);

  // Vary paragraph structure so cards do not share one rigid skeleton
  const formatRoll = rand();
  let content: string;
  if (formatRoll < 0.38) {
    content = `${opener} ${context}\n\n${closing}`;
  } else if (formatRoll < 0.72) {
    content = `${opener}\n\n${context} ${closing}`;
  } else {
    content = `${opener}\n\n${context}\n\n${closing}`;
  }

  const ageMs = overrideAgeMs ?? buildPostAgeMs(index, totalCount, rand);
  const postTimestamp = anchorNow - ageMs;

  // Older posts naturally accumulate more votes and solutions
  const ageHours = ageMs / 3600000;
  const recencyBoost = ageHours < 2 ? 0.25 : ageHours < 24 ? 0.65 : 1.0;
  const votes = Math.max(
    1,
    Math.floor((2 + Math.pow(rand(), 1.8) * 145) * recencyBoost)
  );

  // Determine solutions count (0-3)
  let solutionCount = 0;
  if (ageHours < 0.3) {
    solutionCount = rand() > 0.65 ? 1 : 0;
  } else if (ageHours < 4) {
    solutionCount = rand() > 0.35 ? (rand() > 0.75 ? 2 : 1) : 0;
  } else {
    const r = rand();
    solutionCount = r < 0.15 ? 0 : r < 0.52 ? 1 : r < 0.85 ? 2 : 3;
  }
  solutionCount = Math.min(solutionCount, scenario.solutions.length);

  const solvers = pickDistinctPersonas(solutionCount, author.id, rand);
  const solutionIndices = [...scenario.solutions.keys()];
  // Deterministic shuffle of solution indices
  for (let i = solutionIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [solutionIndices[i], solutionIndices[j]] = [solutionIndices[j], solutionIndices[i]];
  }

  const isSolved = solutionCount > 0 && ageHours > 1.5 && rand() > 0.42;

  const solutions: Solution[] = solvers.map((solver, sIdx) => {
    const solText = interpolateTemplate(
      scenario.solutions[solutionIndices[sIdx]],
      solver,
      rand
    );
    const solDelay = Math.max(
      60000,
      Math.floor(ageMs * (0.15 + 0.6 * ((sIdx + 1) / (solutionCount + 1))))
    );
    const solTimestamp = Math.min(anchorNow - 30000, postTimestamp + solDelay);
    const upvotes = Math.max(1, Math.floor(rand() * 38 * recencyBoost));
    const helpful = Math.max(0, Math.floor(upvotes * (0.65 + rand() * 0.35)));

    const replies: SolutionReply[] = [];
    if (scenario.replies.length > 0 && rand() > 0.55) {
      const replier = rand() > 0.45 ? author : pickDistinctPersonas(1, solver.id, rand)[0];
      const replyText = scenario.replies[Math.floor(rand() * scenario.replies.length)];
      replies.push({
        id: `${idPrefix}-${index + 1}-sol-${sIdx + 1}-rep-1`,
        userId: replier.id,
        userName: replier.name,
        userAvatar: replier.avatar,
        text: replyText,
        timestamp: Math.min(anchorNow - 15000, solTimestamp + Math.floor(rand() * 1800000) + 120000)
      });
    }

    return {
      id: `${idPrefix}-${index + 1}-sol-${sIdx + 1}`,
      userId: solver.id,
      userName: solver.name,
      userAvatar: solver.avatar,
      text: solText,
      timestamp: solTimestamp,
      upvotes,
      helpful,
      replies,
      accepted: isSolved && sIdx === 0
    };
  });

  const post: Post = {
    id: `${idPrefix}-${String(index + 1).padStart(5, '0')}`,
    userId: author.id,
    userName: author.name,
    userAvatar: author.avatar,
    category: scenario.category,
    interests: scenario.interests,
    title,
    content,
    timestamp: postTimestamp,
    votes,
    solutions,
    isSolved,
    privacy: 'public'
  };

  if (scenario.allowLocationTag && rand() > 0.42) {
    post.location = author.location;
  }

  if (rand() < 0.08) {
    post.emoji = FEELING_EMOJIS[Math.floor(rand() * FEELING_EMOJIS.length)];
  }

  if (scenario.poll && rand() < 0.4) {
    post.poll = {
      question: scenario.poll.question,
      options: scenario.poll.options.map((opt, optIdx) => ({
        id: `${post.id}-opt-${optIdx + 1}`,
        text: opt,
        votes: Math.floor(4 + rand() * 48)
      }))
    };
  }

  return post;
}

export function generateCommunityFeeds(
  count: number = DEFAULT_FEED_COUNT,
  anchorNow: number = Date.now()
): Post[] {
  const posts: Post[] = [];
  for (let i = 0; i < count; i++) {
    posts.push(buildSinglePost(i, count, anchorNow));
  }
  return posts.sort((a, b) => b.timestamp - a.timestamp);
}

export function createLiveIncomingPost(sequence: number, now: number = Date.now()): Post {
  // Use high offset index so live posts draw from distinct combinations & authors
  const virtualIndex = DEFAULT_FEED_COUNT + sequence * 17;
  const ageMs = Math.floor((8 + (sequence % 5) * 4) * 1000);
  return buildSinglePost(virtualIndex, DEFAULT_FEED_COUNT + 500, now, ageMs, 'nm-live');
}

export function applyLiveCommunityPulse(posts: Post[], tick: number, now: number = Date.now()): Post[] {
  if (posts.length === 0) return posts;

  const rand = mulberry32(Math.floor(now / 15000) + tick * 313);
  const activeSlice = Math.min(25, posts.length);
  const targetIdx = Math.floor(rand() * activeSlice);
  const target = posts[targetIdx];

  const updated = [...posts];
  const shouldAddSolution =
    tick % 2 === 0 &&
    target.solutions.length < 3 &&
    !target.id.startsWith('post-');

  if (shouldAddSolution) {
    const matchingScenario =
      SCENARIO_BLUEPRINTS.find((s) => s.category === target.category) || SCENARIO_BLUEPRINTS[0];
    const solver = pickDistinctPersonas(1, target.userId, rand)[0];
    const solText = interpolateTemplate(
      matchingScenario.solutions[Math.floor(rand() * matchingScenario.solutions.length)],
      solver,
      rand
    );
    const liveSolution: Solution = {
      id: `nm-live-sol-${tick}-${Math.floor(rand() * 10000)}`,
      userId: solver.id,
      userName: solver.name,
      userAvatar: solver.avatar,
      text: solText,
      timestamp: now,
      upvotes: 1,
      helpful: 1,
      replies: []
    };
    updated[targetIdx] = {
      ...target,
      votes: target.votes + 1,
      solutions: [...target.solutions, liveSolution]
    };
  } else {
    updated[targetIdx] = {
      ...target,
      votes: target.votes + (rand() > 0.25 ? 1 : 2)
    };
  }

  return updated;
}

// ==================== LOCAL DELTA PERSISTENCE ====================

export function saveCustomPostLocally(post: Post): void {
  const existing = readJson<Post[]>(CUSTOM_POSTS_KEY, []);
  const filtered = existing.filter((p) => p.id !== post.id);
  writeJson(CUSTOM_POSTS_KEY, [post, ...filtered]);
}

export function markPostDeletedLocally(postId: string): void {
  const custom = readJson<Post[]>(CUSTOM_POSTS_KEY, []);
  if (custom.some((p) => p.id === postId)) {
    writeJson(
      CUSTOM_POSTS_KEY,
      custom.filter((p) => p.id !== postId)
    );
  }
  const deleted = readJson<string[]>(DELETED_POSTS_KEY, []);
  if (!deleted.includes(postId)) {
    writeJson(DELETED_POSTS_KEY, [...deleted, postId]);
  }
}

export function recordVoteDeltaLocally(postId: string, delta: number): void {
  const deltas = readJson<Record<string, number>>(VOTE_DELTAS_KEY, {});
  deltas[postId] = (deltas[postId] || 0) + delta;
  writeJson(VOTE_DELTAS_KEY, deltas);
}

export function recordAddedSolutionLocally(postId: string, solution: Solution): void {
  const all = readJson<Record<string, Solution[]>>(POST_SOLUTIONS_KEY, {});
  const list = all[postId] || [];
  all[postId] = [...list, solution];
  writeJson(POST_SOLUTIONS_KEY, all);
}

export function recordPostEditLocally(
  postId: string,
  patch: Partial<Pick<Post, 'title' | 'content'>>
): void {
  const edits = readJson<Record<string, Partial<Pick<Post, 'title' | 'content'>>>>(
    POST_EDITS_KEY,
    {}
  );
  edits[postId] = { ...(edits[postId] || {}), ...patch };
  writeJson(POST_EDITS_KEY, edits);
}

export function getLocalCommentsForPost(postId: string): any[] {
  const all = readJson<Record<string, any[]>>(POST_COMMENTS_KEY, {});
  return all[postId] || [];
}

export function addLocalCommentForPost(postId: string, comment: any): void {
  const all = readJson<Record<string, any[]>>(POST_COMMENTS_KEY, {});
  const list = all[postId] || [];
  all[postId] = [...list, comment];
  writeJson(POST_COMMENTS_KEY, all);
}

export function mergePostsWithLocalState(basePosts: Post[]): Post[] {
  const customPosts = readJson<Post[]>(CUSTOM_POSTS_KEY, []);
  const deletedIds = new Set(readJson<string[]>(DELETED_POSTS_KEY, []));
  const voteDeltas = readJson<Record<string, number>>(VOTE_DELTAS_KEY, {});
  const addedSolutions = readJson<Record<string, Solution[]>>(POST_SOLUTIONS_KEY, {});
  const postEdits = readJson<Record<string, Partial<Pick<Post, 'title' | 'content'>>>>(
    POST_EDITS_KEY,
    {}
  );

  const byId = new Map<string, Post>();
  for (const p of customPosts) {
    if (!deletedIds.has(p.id)) {
      byId.set(p.id, p);
    }
  }
  for (const p of basePosts) {
    if (!deletedIds.has(p.id) && !byId.has(p.id)) {
      byId.set(p.id, p);
    }
  }

  const merged = Array.from(byId.values()).map((post) => {
    const delta = voteDeltas[post.id] || 0;
    const extraSolutions = addedSolutions[post.id] || [];
    const edit = postEdits[post.id];

    if (delta === 0 && extraSolutions.length === 0 && !edit) {
      return post;
    }

    return {
      ...post,
      ...(edit || {}),
      votes: Math.max(0, post.votes + delta),
      solutions: extraSolutions.length > 0 ? [...post.solutions, ...extraSolutions] : post.solutions
    };
  });

  return merged.sort((a, b) => b.timestamp - a.timestamp);
}

// ==================== SINGLETON / DIRECTORY QUERIES ====================

let cachedDefaultFeeds: Post[] | null = null;

function getBaseCommunityFeeds(): Post[] {
  if (!cachedDefaultFeeds) {
    cachedDefaultFeeds = generateCommunityFeeds(DEFAULT_FEED_COUNT);
  }
  return cachedDefaultFeeds;
}

export function mergeAllCommunityFeeds(backendPosts: Post[] = []): Post[] {
  const safeBackend = Array.isArray(backendPosts) ? backendPosts : [];
  return mergePostsWithLocalState([...safeBackend, ...getBaseCommunityFeeds()]);
}

export function getCommunityFeedsSnapshot(): Post[] {
  return mergePostsWithLocalState(getBaseCommunityFeeds());
}

export function getCommunityUserById(userId: string): User | null {
  const persona = getCommunityPersonaById(userId);
  return persona ? personaToUser(persona) : null;
}

export function getAllCommunityUsers(): User[] {
  return COMMUNITY_PERSONAS.map(personaToUser);
}

export function searchCommunity(query: string): { users: User[]; posts: Post[] } {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { users: [], posts: [] };
  }

  const matchedUsers = COMMUNITY_PERSONAS.filter((u) => {
    return (
      u.name.toLowerCase().includes(normalized) ||
      u.username.toLowerCase().includes(normalized) ||
      u.location.toLowerCase().includes(normalized) ||
      u.work.toLowerCase().includes(normalized) ||
      u.expertise.some((exp) => exp.toLowerCase().includes(normalized))
    );
  })
    .slice(0, 30)
    .map(personaToUser);

  const allPosts = getCommunityFeedsSnapshot();
  const matchedPosts = allPosts
    .filter((p) => {
      return (
        (p.title || '').toLowerCase().includes(normalized) ||
        p.content.toLowerCase().includes(normalized) ||
        p.category.toLowerCase().includes(normalized) ||
        p.userName.toLowerCase().includes(normalized) ||
        (p.location || '').toLowerCase().includes(normalized)
      );
    })
    .slice(0, 50);

  return { users: matchedUsers, posts: matchedPosts };
}
