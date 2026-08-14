import React, { useState, useEffect } from 'react';
import { User, Post } from '../types';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../lib/backendApi';
import { getPersonalizedSearchPosts, getPersonalizedSearchUsers, logUserBehaviorEvent } from '../lib/personalization';

interface SearchProps {
  user: User;
}

const Search: React.FC<SearchProps> = ({ user }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'people' | 'problems' | 'solutions' | 'topics'>('all');
  const [results, setResults] = useState<{
    users: User[];
    posts: Post[];
  }>({
    users: [],
    posts: []
  });
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setResults({ users: [], posts: [] });
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        setIsSearching(true);
        performSearch(query).finally(() => setIsSearching(false));
      } else {
        setResults({ users: [], posts: [] });
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    try {
      const apiResults = await searchApi.search(searchQuery);
      const users = getPersonalizedSearchUsers((apiResults.users as User[]) ?? [], user);
      const posts = getPersonalizedSearchPosts((apiResults.posts as Post[]) ?? [], user, searchQuery);
      
      // Load stored avatars for users from localStorage
      const usersWithStoredAvatars = users.map((u: User) => {
        const storedAvatarKey = `nexus_profile_avatar_${u.id}`;
        const storedAvatar = localStorage.getItem(storedAvatarKey);
        if (storedAvatar) {
          return { ...u, avatar: storedAvatar };
        }
        return u;
      });
      
      setResults({ users: usersWithStoredAvatars, posts });
      logUserBehaviorEvent(user.id, { type: 'search', query: searchQuery });
    } catch (error) {
      console.error('Search error:', error);
      setResults({ users: [], posts: [] });
    }
  };

  const handleUserClick = (userId: string) => {
    navigate(`/profile/${userId}`);
  };

  const handlePostClick = (postId: string) => {
    navigate(`/solutions/${postId}`);
  };

  const getTotalResults = () => {
    return results.users.length + results.posts.length;
  };

  const getTabResults = () => {
    switch (activeTab) {
      case 'people': return results.users;
      case 'problems': return results.posts.filter(p => !p.title?.toLowerCase().includes('solution') && !p.content?.toLowerCase().includes('solution'));
      case 'solutions': return results.posts.filter(p => p.title?.toLowerCase().includes('solution') || p.content?.toLowerCase().includes('solution') || p.solutions.length > 0);
      case 'topics': return results.posts;
      default: return [...results.users, ...results.posts];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Search</h1>
        </div>
      </div>

      {/* Search Input */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
          <input
            type="text"
            placeholder="Search people, problems, solutions, or topics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-gray-100 pl-12 pr-4 py-3 rounded-full outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 text-base transition"
          />
          {isSearching && (
            <i className="fa-solid fa-spinner fa-spin absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="flex">
          {(['all', 'people', 'problems', 'solutions', 'topics'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 px-4 font-semibold text-sm capitalize transition ${
                activeTab === tab 
                  ? 'border-b-2 border-blue-500 text-blue-500' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="px-4 py-6 max-w-2xl mx-auto">
        {query && (
          <div className="mb-4">
            <p className="text-gray-600 text-sm">
              {getTotalResults()} results for "{query}"
            </p>
          </div>
        )}

        {!query ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-fire text-orange-500"></i>
                Trending Topics
              </h2>
              <div className="flex flex-wrap gap-2">
                {['Technology', 'Career Growth', 'Mental Health', 'Learning', 'Collaboration'].map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setQuery(topic)}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-lightbulb text-yellow-500"></i>
                Suggested Searches
              </h2>
              <div className="space-y-2">
                {['How to learn programming', 'Career advice', 'Mental health tips', 'Best learning resources'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuery(suggestion)}
                    className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
                  >
                    <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-folder text-purple-500"></i>
                Popular Categories
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {['Technology', 'Health', 'Education', 'Business', 'Lifestyle', 'Science'].map((category) => (
                  <button
                    key={category}
                    onClick={() => setQuery(category)}
                    className="px-4 py-3 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors"
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : getTotalResults() === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-face-frown text-3xl text-gray-400"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No results found for "{query}"</h3>
            <p className="text-gray-500 mb-6">Try different keywords or explore trending topics</p>
            
            <div className="w-full">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-fire text-orange-500"></i>
                Trending Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {['Technology', 'Career Growth', 'Mental Health', 'Learning', 'Collaboration'].map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setQuery(topic)}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Users */}
            {(activeTab === 'all' || activeTab === 'people') && results.users.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <i className="fa-solid fa-users text-blue-500"></i>
                  People
                  <span className="text-xs font-normal text-gray-400">({results.users.length})</span>
                </h3>
                <div className="space-y-2">
                  {results.users.map((u) => (
                    <div
                      key={u.id}
                      onClick={() => handleUserClick(u.id)}
                      className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-100 hover:bg-gray-50 cursor-pointer transition-all shadow-sm"
                    >
                      <img src={u.avatar} className="w-12 h-12 rounded-full object-cover" alt={u.name} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{u.name}</p>
                        <p className="text-sm text-gray-500">@{u.username}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-blue-500">{u.reputation}</p>
                        <p className="text-xs text-gray-400">Trust Score</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Posts */}
            {(activeTab === 'all' || activeTab === 'problems' || activeTab === 'solutions') && results.posts.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <i className="fa-solid fa-newspaper text-green-500"></i>
                  {activeTab === 'problems' ? 'Problems' : activeTab === 'solutions' ? 'Solutions' : 'Posts'}
                  <span className="text-xs font-normal text-gray-400">({results.posts.length})</span>
                </h3>
                <div className="space-y-2">
                  {results.posts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handlePostClick(p.id)}
                      className="p-4 rounded-xl bg-white border border-gray-100 hover:bg-gray-50 cursor-pointer transition-all shadow-sm"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <img src={p.userAvatar} className="w-6 h-6 rounded-full object-cover" alt="" />
                        <span className="text-sm font-semibold text-gray-900">{p.userName}</span>
                        <span className="text-xs text-gray-400">• {new Date(p.timestamp).toLocaleDateString()}</span>
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-1">{p.title}</h4>
                      <p className="text-sm text-gray-600 line-clamp-2">{p.content}</p>
                      <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <i className="fa-solid fa-arrow-up text-green-500"></i>
                          {p.votes}
                        </span>
                        <span className="flex items-center gap-1">
                          <i className="fa-solid fa-lightbulb text-yellow-500"></i>
                          {p.solutions.length} solutions
                        </span>
                        <span className="bg-gray-100 px-2 py-0.5 rounded text-xs text-gray-600">{p.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
