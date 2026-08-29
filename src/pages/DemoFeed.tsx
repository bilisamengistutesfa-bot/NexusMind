import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_POSTS, DEMO_SOLUTIONS, DEMO_STORIES } from '../constants/demoContent';

const DemoFeed: React.FC = () => {
  const navigate = useNavigate();
  const [currentStory, setCurrentStory] = useState(0);
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});

  const toggleSolutions = (postId: string) => {
    setShowSolutions(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % DEMO_STORIES.length);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + DEMO_STORIES.length) % DEMO_STORIES.length);
  };

  const handleContinue = () => {
    localStorage.setItem('nexus_demo_seen', 'true');
    navigate('/onboarding');
  };

  const story = DEMO_STORIES[currentStory];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between z-10">
        <h1 className="text-xl font-semibold text-gray-900">See NexusMind in Action</h1>
        <button
          onClick={handleContinue}
          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
        >
          Continue
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-8">
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-green-50 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Three pillars</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">Meaningful Connections • Collaborative Problem-Solving • Personal Growth</h2>
        </div>

        {/* Story Carousel */}
        <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl overflow-hidden shadow-lg">
          <div className="relative">
            <img 
              src={story.image} 
              alt={story.title}
              className="w-full h-64 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h2 className="text-2xl font-bold mb-1">{story.title}</h2>
              <p className="text-lg opacity-90">{story.subtitle}</p>
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-700 mb-4">{story.description}</p>
            <blockquote className="border-l-4 border-green-500 pl-4 italic text-gray-600">
              "{story.quote}"
            </blockquote>
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={prevStory}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                <i className="fa-solid fa-arrow-left mr-2"></i>Previous
              </button>
              <div className="flex gap-2">
                {DEMO_STORIES.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${index === currentStory ? 'bg-green-600' : 'bg-gray-300'}`}
                  />
                ))}
              </div>
              <button
                onClick={nextStory}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                Next<i className="fa-solid fa-arrow-right ml-2"></i>
              </button>
            </div>
          </div>
        </div>

        {/* Demo Posts Section */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Real Problems, Real Solutions</h3>
          <p className="text-gray-600 mb-6">See how people help each other on NexusMind</p>
          
          <div className="space-y-4">
            {DEMO_POSTS.map((post) => (
              <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Post Header */}
                <div className="p-4 flex items-center gap-3 border-b border-gray-100">
                  <img 
                    src={post.userAvatar} 
                    alt={post.userName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{post.userName}</h4>
                    <p className="text-sm text-gray-500">
                      {post.category} • {Math.floor((Date.now() - post.timestamp) / 86400000)} days ago
                    </p>
                  </div>
                  {post.isSolved && (
                    <div className="ml-auto bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                      <i className="fa-solid fa-check mr-1"></i>Solved
                    </div>
                  )}
                </div>

                {/* Post Content */}
                <div className="p-4">
                  <h5 className="font-semibold text-gray-900 mb-2">{post.title}</h5>
                  <p className="text-gray-700 text-sm leading-relaxed">{post.content}</p>
                  
                  {/* Engagement */}
                  <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <i className="fa-solid fa-arrow-up text-green-500"></i>
                      {post.votes} votes
                    </span>
                    <span className="flex items-center gap-1">
                      <i className="fa-solid fa-lightbulb text-yellow-500"></i>
                      {DEMO_SOLUTIONS[post.id]?.length || 0} solutions
                    </span>
                  </div>

                  {/* Solutions Toggle */}
                  {DEMO_SOLUTIONS[post.id] && DEMO_SOLUTIONS[post.id].length > 0 && (
                    <button
                      onClick={() => toggleSolutions(post.id)}
                      className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      {showSolutions[post.id] ? 'Hide Solutions' : `View ${DEMO_SOLUTIONS[post.id].length} Solution${DEMO_SOLUTIONS[post.id].length > 1 ? 's' : ''}`}
                    </button>
                  )}

                  {/* Solutions */}
                  {showSolutions[post.id] && DEMO_SOLUTIONS[post.id] && (
                    <div className="mt-4 space-y-3">
                      {DEMO_SOLUTIONS[post.id].map((solution) => (
                        <div key={solution.id} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-start gap-3">
                            <img 
                              src={solution.userAvatar} 
                              alt={solution.userName}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-gray-900 text-sm">{solution.userName}</span>
                              </div>
                              <p className="text-gray-700 text-sm leading-relaxed">{solution.text}</p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <i className="fa-solid fa-thumbs-up text-green-500"></i>
                                  {solution.helpful} helpful
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-2">Ready to Join the Community?</h3>
          <p className="mb-6 opacity-90">
            Share your challenges, help others, and grow together with people from around the world.
          </p>
          <button
            onClick={handleContinue}
            className="bg-white text-green-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
          >
            Start Your Journey
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoFeed;
