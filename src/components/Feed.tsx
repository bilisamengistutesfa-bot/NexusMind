
import React from 'react';
import { useNavigate } from 'react-router-dom';
import PostCard from './PostCard';
import { User, Post } from '../types';

interface FeedProps {
  user: User;
  posts: Post[];
  onAddPost: (post: Post) => void;
  onVote: (postId: string, delta: number) => void;
}

const Feed: React.FC<FeedProps> = ({ user, posts, onAddPost, onVote }) => {
  const navigate = useNavigate();

  // Get user's connections from localStorage
  const getUserConnections = () => {
    try {
      return JSON.parse(localStorage.getItem('nexus_following') || '[]');
    } catch {
      return [];
    }
  };

  // Filter posts based on privacy settings
  const filterPostsByPrivacy = (posts: Post[]): Post[] => {
    const connections = getUserConnections();
    
    return posts.filter(post => {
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
    <div className="flex justify-center min-h-screen">
      <div className="w-full max-w-[680px] px-0 py-2 space-y-3 sm:px-4 sm:py-4 sm:space-y-4">

        {/* Composer Trigger */}
        <div className="bg-white sm:rounded-xl shadow-sm p-3 sm:p-4">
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
            <PostCard key={post.id} post={post} onVote={onVote} currentUser={user} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Feed;
