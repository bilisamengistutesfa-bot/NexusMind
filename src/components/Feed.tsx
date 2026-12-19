import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PostCard from './PostCard';
import { User, Post } from '../types';
import { useOffline } from '../hooks/useOffline';
import { FEED_CATEGORIES } from '../data/communityScenarios';

interface FeedProps {
  user: User;
  posts: Post[];
  onAddPost: (post: Post) => void;
  onVote: (postId: string, delta: number) => void;
  onDelete: (postId: string) => void;
}

const PAGE_SIZE = 20;

function readStorageArray(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

const Feed: React.FC<FeedProps> = ({ user, posts, onVote, onDelete }) => {
  const navigate = useNavigate();
  const isOffline = useOffline();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'solved'>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [feedCutoffTime, setFeedCutoffTime] = useState<number | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const visibleByPrivacy = useMemo(() => {
    const connections = readStorageArray('nexus_following');
    const hiddenPosts = new Set(readStorageArray('nexus_hidden_posts'));
    const mutedUsers = new Set(readStorageArray('nexus_muted_users'));

    return posts.filter((post) => {
      if (hiddenPosts.has(post.id)) return false;
      if (mutedUsers.has(post.userId)) return false;

      const privacy = post.privacy || 'public';
      if (privacy === 'public') return true;
      if (privacy === 'private') return post.userId === user.id;
      if (privacy === 'connections') {
        return post.userId === user.id || connections.includes(post.userId);
      }
      return true;
    });
  }, [posts, user.id]);

  // Freeze top boundary when user scrolls down so live incoming posts do not jump their reading position
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 220 && feedCutoffTime === null && visibleByPrivacy.length > 0) {
        setFeedCutoffTime(visibleByPrivacy[0].timestamp);
      } else if (window.scrollY <= 120 && feedCutoffTime !== null) {
        setFeedCutoffTime(null);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [feedCutoffTime, visibleByPrivacy]);

  const pendingNewPostsCount = useMemo(() => {
    if (feedCutoffTime === null) return 0;
    return visibleByPrivacy.filter((p) => p.timestamp > feedCutoffTime).length;
  }, [visibleByPrivacy, feedCutoffTime]);

  const filteredPosts = useMemo(() => {
    return visibleByPrivacy.filter((post) => {
      if (feedCutoffTime !== null && post.timestamp > feedCutoffTime && post.userId !== user.id) {
        return false;
      }
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (statusFilter === 'solved' && !post.isSolved) return false;
      if (statusFilter === 'open' && post.isSolved) return false;
      return true;
    });
  }, [visibleByPrivacy, selectedCategory, statusFilter, feedCutoffTime, user.id]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, statusFilter]);

  const displayedPosts = useMemo(
    () => filteredPosts.slice(0, visibleCount),
    [filteredPosts, visibleCount]
  );

  const hasMore = visibleCount < filteredPosts.length;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredPosts.length));
        }
      },
      { rootMargin: '500px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, filteredPosts.length]);

  const handleShowNewest = () => {
    setFeedCutoffTime(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex justify-center min-h-screen pb-6">
      <div className="w-full max-w-[760px] px-0 py-2 space-y-3 sm:px-4 sm:py-4 sm:space-y-4 lg:max-w-[860px] xl:max-w-[920px]">

        {/* Composer Trigger */}
        <div className="rounded-[24px] border border-slate-200/80 bg-white/90 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] backdrop-blur-sm sm:rounded-[26px] sm:p-4">
          <div className="flex items-center gap-3">
            <img src={user.avatar} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover" alt="User" />
            <button
              onClick={() => navigate('/create-post')}
              className="flex-1 bg-[#F0F2F5] hover:bg-gray-200 text-left px-4 sm:px-5 py-3 sm:py-3.5 rounded-full text-gray-500 text-sm sm:text-base transition-colors truncate"
            >
              What problem are you facing?
            </button>
          </div>
        </div>

        {/* Category Mix & Status Filters */}
        <div className="rounded-[22px] border border-slate-200/80 bg-white/90 px-3 py-3 shadow-[0_8px_20px_rgba(15,23,42,0.04)] sm:px-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{filteredPosts.length.toLocaleString()} live community discussions</span>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-slate-100 p-0.5 text-xs">
              {(['all', 'open', 'solved'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-2.5 py-1 font-medium capitalize transition ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status === 'all' ? 'All' : status === 'open' ? 'Open' : 'Solved'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['All', ...FEED_CATEGORIES].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition ${
                  selectedCategory === category
                    ? 'bg-[#1877F2] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Pending Live Posts Banner */}
        {pendingNewPostsCount > 0 && (
          <div className="sticky top-[64px] z-20 flex justify-center">
            <button
              onClick={handleShowNewest}
              className="rounded-full bg-[#1877F2] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700"
            >
              <i className="fa-solid fa-arrow-up mr-2" />
              {pendingNewPostsCount} new community {pendingNewPostsCount === 1 ? 'post' : 'posts'}
            </button>
          </div>
        )}

        {/* Posts */}
        <div className="space-y-4">
          {displayedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onVote={onVote}
              onDelete={onDelete}
              currentUser={user}
              isOffline={isOffline}
            />
          ))}
        </div>

        {/* Pagination Sentinel / Load More */}
        {hasMore && (
          <div ref={loadMoreRef} className="flex flex-col items-center gap-2 py-4">
            <button
              onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredPosts.length))}
              className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Load more posts ({displayedPosts.length} of {filteredPosts.length})
            </button>
          </div>
        )}

        {/* Legal Footer */}
        <div className="mt-8 py-6 border-t border-gray-200">
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
            <a href="/#/privacy-policy" className="hover:text-blue-500 hover:underline">Privacy Policy</a>
            <a href="/#/terms-of-service" className="hover:text-blue-500 hover:underline">Terms of Service</a>
            <span>© 2026 NexusMind. All rights reserved.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Feed;
