
import React from 'react';
import { useNavigate } from 'react-router-dom';
import PostCard from './PostCard';
import { User, Post } from '../types';
import { useOffline } from '../hooks/useOffline';

interface FeedProps {
  user: User;
  posts: Post[];
  onAddPost: (post: Post) => void;
  onVote: (postId: string, delta: number) => void;
  onDelete: (postId: string) => void;
}

const Feed: React.FC<FeedProps> = ({ user, posts, onAddPost, onVote, onDelete }) => {
  const navigate = useNavigate();
  const isOffline = useOffline();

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

  return (
    <div className="flex justify-center min-h-screen pb-6">
      <div className="w-full max-w-[760px] px-0 py-2 space-y-3 sm:px-4 sm:py-4 sm:space-y-4 lg:max-w-[860px] xl:max-w-[920px]">

        {/* Composer Trigger */}
        <div className="rounded-[24px] border border-slate-200/80 bg-white/90 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)] backdrop-blur-sm sm:rounded-[26px] sm:p-4">
          <div className="flex items-center gap-3">
            <img src={user.avatar} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full" alt="User" />
            <button
              onClick={() => navigate('/create-post')}
              className="flex-1 bg-[#F0F2F5] hover:bg-gray-200 text-left px-4 sm:px-5 py-3 sm:py-3.5 rounded-full text-gray-500 text-sm sm:text-base transition-colors truncate"
            >
              What problem are you facing?
            </button>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-4">
          {filteredPosts.map(post => (
            <PostCard key={post.id} post={post} onVote={onVote} onDelete={onDelete} currentUser={user} isOffline={isOffline} />
          ))}
        </div>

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
