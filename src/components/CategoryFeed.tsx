import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PostCard from './PostCard';
import { User, Post } from '../types';
import { postsApi } from '../lib/backendApi';
import { useOffline } from '../hooks/useOffline';

interface CategoryFeedProps {
  user: User;
  onVote: (postId: string, delta: number) => void;
}

const CategoryFeed: React.FC<CategoryFeedProps> = ({ user, onVote }) => {
  const navigate = useNavigate();
  const { category } = useParams<{ category: string }>();
  const isOffline = useOffline();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    setVisibleCount(20);
  }, [category]);

  useEffect(() => {
    const fetchCategoryPosts = async () => {
      if (!category) return;
      
      try {
        setLoading(true);
        const categoryPosts = await postsApi.getCategoryPosts(category);
        setPosts(categoryPosts);
      } catch (error) {
        console.error('Error fetching category posts:', error);
        // Fallback to empty array
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryPosts();
  }, [category]);

  // Get user's connections from localStorage
  const getUserConnections = () => {
    try {
      return JSON.parse(localStorage.getItem('nexus_following') || '[]');
    } catch {
      return [];
    }
  };

  // Filter posts based on privacy settings, hidden posts, and muted users
  const filterPostsByPrivacy = (posts: Post[]): Post[] => {
    const connections = getUserConnections();
    
    // Get hidden posts from localStorage
    const getHiddenPosts = () => {
      try {
        return JSON.parse(localStorage.getItem('nexus_hidden_posts') || '[]');
      } catch {
        return [];
      }
    };
    
    // Get muted users from localStorage
    const getMutedUsers = () => {
      try {
        return JSON.parse(localStorage.getItem('nexus_muted_users') || '[]');
      } catch {
        return [];
      }
    };
    
    const hiddenPosts = getHiddenPosts();
    const mutedUsers = getMutedUsers();
    
    return posts.filter(post => {
      // Filter out hidden posts
      if (hiddenPosts.includes(post.id)) return false;
      
      // Filter out posts from muted users
      if (mutedUsers.includes(post.userId)) return false;
      
      // If no privacy setting, default to public
      const privacy = post.privacy || 'public';
      
      // Public posts are always visible
      if (privacy === 'public') return true;
      
      // Private posts only visible to author
      if (privacy === 'private') return post.userId === user.id;
      
      // Connections posts visible to author and connections
      if (privacy === 'connections') {
        return post.userId === user.id || connections.includes(post.userId);
      }
      
      return true;
    });
  };

  const filteredPosts = filterPostsByPrivacy(posts);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-700">Category not found</h2>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-blue-500 hover:underline"
          >
            Return to Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center min-h-screen pb-6">
      <div className="w-full max-w-[760px] px-0 py-2 space-y-3 sm:px-4 sm:py-4 sm:space-y-4 lg:max-w-[860px] xl:max-w-[920px]">
        {/* Category Header */}
        <div className="rounded-[24px] border border-slate-200/80 bg-white/90 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)] backdrop-blur-sm sm:rounded-[26px]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{category}</h2>
              <p className="text-sm text-gray-500">
                {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
              </p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="text-blue-500 hover:underline text-sm"
            >
              Back to Feed
            </button>
          </div>
        </div>

        {/* Composer Trigger */}
        <div className="bg-white sm:rounded-xl shadow-sm p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <img src={user.avatar} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full" alt="User" />
            <button
              onClick={() => navigate('/create-post')}
              className="flex-1 bg-[#F0F2F5] hover:bg-gray-200 text-left px-4 sm:px-5 py-3 sm:py-3.5 rounded-full text-gray-500 text-sm sm:text-base transition-colors truncate"
            >
              What problem are you facing in {category}?
            </button>
          </div>
        </div>

        {/* Posts */}
        {filteredPosts.length > 0 ? (
          <div className="space-y-4">
            {filteredPosts.slice(0, visibleCount).map(post => (
              <PostCard key={post.id} post={post} onVote={onVote} currentUser={user} isOffline={isOffline} />
            ))}
            {visibleCount < filteredPosts.length && (
              <div className="flex justify-center py-4">
                <button
                  onClick={() => setVisibleCount((prev) => Math.min(prev + 20, filteredPosts.length))}
                  className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  Load more ({Math.min(visibleCount, filteredPosts.length)} of {filteredPosts.length})
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white sm:rounded-xl shadow-sm p-8 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No posts in {category}</h3>
            <p className="text-gray-500 mb-4">Be the first to share a problem in this category!</p>
            <button
              onClick={() => navigate('/create-post')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Create Post
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryFeed;