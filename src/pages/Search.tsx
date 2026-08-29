import React, { useState, useEffect } from 'react';
import { User, Post } from '../types';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../lib/backendApi';
import { getCategoryColorClasses } from '../utils/categoryColors';
import {
  getTrendingTopics,
  getSuggestedSearches,
  getPopularCategories,
  getSearchHistory,
  saveSearchToHistory,
  getUserInterests
} from '../utils/dynamicSearch';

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
  
  // Dynamic search data
  const [trendingTopics, setTrendingTopics] = useState<any[]>([]);
  const [suggestedSearches, setSuggestedSearches] = useState<any[]>([]);
  const [popularCategories, setPopularCategories] = useState<any[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    setResults({ users: [], posts: [] });
    
    // Load dynamic search data
    loadDynamicSearchData();
  }, []);

  const loadDynamicSearchData = () => {
    setTrendingTopics(getTrendingTopics());
    setSuggestedSearches(getSuggestedSearches(getUserInterests(), getSearchHistory()));
    setPopularCategories(getPopularCategories());
    setSearchHistory(getSearchHistory());
  };

  // Refresh dynamic data periodically
  useEffect(() => {
    const interval = setInterval(() => {
      loadDynamicSearchData();
    }, 60000); // Refresh every minute

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        setIsSearching(true);
        performSearch(query).finally(() => {
          setIsSearching(false);
          // Save to search history
          saveSearchToHistory(query.trim());
          // Refresh suggestions with new search
          setSuggestedSearches(getSuggestedSearches(getUserInterests(), getSearchHistory()));
        });
      } else {
        setResults({ users: [], posts: [] });
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    try {
      const apiResults = await searchApi.search(searchQuery);
      const users = (apiResults.users as User[]) ?? [];
      const posts = (apiResults.posts as Post[]) ?? [];
      
      // Update trending and categories from backend if available
      if (apiResults.trending) {
        setTrendingTopics(apiResults.trending);
      }
      if (apiResults.popularCategories) {
        setPopularCategories(apiResults.popularCategories);
      }
      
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
                <span className="text-xs font-normal text-gray-400 ml-auto">Updates dynamically</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {trendingTopics.map((topic, index) => (
                  <button
                    key={topic.topic}
                    onClick={() => setQuery(topic.topic)}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-2"
                  >
                    <span className="text-xs bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    {topic.topic}
                    {topic.growth > 15 && <span className="text-xs text-green-600">↑{topic.growth}%</span>}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-lightbulb text-yellow-500"></i>
                Suggested Searches
                <span className="text-xs font-normal text-gray-400 ml-auto">Personalized for you</span>
              </h2>
              <div className="space-y-2">
                {suggestedSearches.map((suggestion) => (
                  <button
                    key={suggestion.query}
                    onClick={() => setQuery(suggestion.query)}
                    className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
                  >
                    <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
                    <span className="flex-1">{suggestion.query}</span>
                    <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded">{suggestion.reason}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-folder text-purple-500"></i>
                Popular Categories
                <span className="text-xs font-normal text-gray-400 ml-auto">Real-time activity</span>
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {popularCategories.map((category) => (
                  <button
                    key={category.name}
                    onClick={() => setQuery(category.name)}
                    className={`${getCategoryColorClasses(category.name)} px-4 py-3 rounded-lg text-sm font-medium hover:opacity-80 transition-colors relative`}
                  >
                    <div className="font-medium">{category.name}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {category.activeUsers.toLocaleString()} active
                      {category.growth > 10 && <span className="ml-1 text-green-600">↑{category.growth}%</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {searchHistory.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <i className="fa-solid fa-clock-rotate-left text-gray-400"></i>
                  Recent Searches
                  <button
                    onClick={() => {
                      localStorage.removeItem('nexus_search_history');
                      setSearchHistory([]);
                    }}
                    className="text-xs text-red-500 hover:text-red-600 ml-auto"
                  >
                    Clear
                  </button>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.map((search) => (
                    <button
                      key={search}
                      onClick={() => setQuery(search)}
                      className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm hover:bg-gray-200 transition-colors"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}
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
                {trendingTopics.slice(0, 5).map((topic, index) => (
                  <button
                    key={topic.topic}
                    onClick={() => setQuery(topic.topic)}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-2"
                  >
                    <span className="text-xs bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    {topic.topic}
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
                        <span className={`${getCategoryColorClasses(p.category)} px-2 py-0.5 rounded text-xs font-medium`}>{p.category}</span>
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
