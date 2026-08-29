
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Contact, SponsoredContent, Post, Solution } from '../types';
import { postsApi } from '../lib/firebaseApi';

const RightSidebar: React.FC = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>([
    { id: '1', name: 'Sarah Chen', status: 'online', avatar: 'https://picsum.photos/seed/sarah/50/50', username: 'sarahchen' },
    { id: '2', name: 'John Doe', status: 'offline', avatar: 'https://picsum.photos/seed/john/50/50', username: 'johndoe' },
    { id: '3', name: 'Alex River', status: 'online', avatar: 'https://picsum.photos/seed/alex/50/50', username: 'alexriver' },
    { id: '4', name: 'Maria Lopez', status: 'online', avatar: 'https://picsum.photos/seed/maria/50/50', username: 'marialopez' },
    { id: '5', name: 'Tom Hardy', status: 'offline', avatar: 'https://picsum.photos/seed/tom/50/50', username: 'tomhardy' }
  ]);
  const [trendingSolutions, setTrendingSolutions] = useState<{ post: Post; solution: Solution }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [sponsoredItems, setSponsoredItems] = useState<SponsoredContent[]>([
    {
      id: '1',
      title: 'Solved: Global Warming?',
      description: 'Join the global initiative to combat climate change through innovative solutions',
      imageUrl: 'https://picsum.photos/seed/ad1/150/150',
      sponsorName: 'nexusmind.org',
      sponsorUrl: 'https://nexusmind.org',
      category: 'Environment',
      ctaText: 'Learn More',
      ctaUrl: 'https://nexusmind.org/climate',
      startDate: Date.now(),
      endDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
      clicks: 1250,
      impressions: 15000,
      isSaved: false,
      tags: ['climate', 'environment', 'innovation']
    },
    {
      id: '2',
      title: 'New Startup Grant 2024',
      description: 'Apply for $50,000 in funding for your innovative startup idea',
      imageUrl: 'https://picsum.photos/seed/ad2/150/150',
      sponsorName: 'grants.com',
      sponsorUrl: 'https://grants.com',
      category: 'Business',
      ctaText: 'Apply Now',
      ctaUrl: 'https://grants.com/apply',
      startDate: Date.now(),
      endDate: Date.now() + 60 * 24 * 60 * 60 * 1000,
      clicks: 890,
      impressions: 12000,
      isSaved: false,
      tags: ['startup', 'funding', 'business']
    }
  ]);
  const [selectedSponsored, setSelectedSponsored] = useState<SponsoredContent | null>(null);
  const [showSponsoredModal, setShowSponsoredModal] = useState(false);

  // Load trending solutions on mount
  useEffect(() => {
    const loadTrendingSolutions = async () => {
      try {
        const posts = await postsApi.getPosts({ limit: 50 });
        // Flatten all solutions from all posts and sort by helpful votes
        const allSolutions: { post: Post; solution: Solution }[] = [];
        
        posts.forEach((post: Post) => {
          if (post.solutions && post.solutions.length > 0) {
            post.solutions.forEach((solution: Solution) => {
              allSolutions.push({ post, solution });
            });
          }
        });
        
        // Sort by helpful votes (descending) and take top 5
        const sorted = allSolutions
          .sort((a, b) => (b.solution.helpful || 0) - (a.solution.helpful || 0))
          .slice(0, 5);
        
        setTrendingSolutions(sorted);
      } catch (error) {
        console.error('Error loading trending solutions:', error);
        // Fallback to mock data if API fails
        setTrendingSolutions([]);
      }
    };
    
    loadTrendingSolutions();
  }, []);

  // Filter contacts based on search query
  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle video call initiation
  const handleVideoCall = (contact: Contact) => {
    console.log('Initiating video call with:', contact.name);
    alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
  };

  // Handle contact click - open conversation
  const handleContactClick = (contact: Contact) => {
    console.log('Opening conversation with:', contact.name);
    alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
  };

  // Handle search toggle
  const handleSearchToggle = () => {
    setShowSearch(!showSearch);
    setSearchQuery('');
  };

  // Handle menu toggle
  const handleMenuToggle = () => {
    setShowMenu(!showMenu);
  };

  // Menu options for contacts
  const menuOptions = [
    { label: 'View Profile', action: () => console.log('View profile') },
    { label: 'Send Message', action: () => console.log('Send message') },
    { label: 'Block Contact', action: () => console.log('Block contact') },
    { label: 'Remove Contact', action: () => console.log('Remove contact') }
  ];

  // Handle menu option click
  const handleMenuOption = (option: string) => {
    console.log('Menu option selected:', option);
    alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
    setShowMenu(false);
  };

  // Handle sponsored item click - track click and open details
  const handleSponsoredClick = (item: SponsoredContent) => {
    console.log('Sponsored item clicked:', item.title);
    // TODO: Backend integration - track click analytics
    // Increment click count in backend
    setSponsoredItems(prev => prev.map(sponsored => 
      sponsored.id === item.id 
        ? { ...sponsored, clicks: sponsored.clicks + 1 }
        : sponsored
    ));
    setSelectedSponsored(item);
    setShowSponsoredModal(true);
  };

  // Handle sponsored CTA click
  const handleSponsoredCTA = (item: SponsoredContent) => {
    console.log('Sponsored CTA clicked:', item.title, item.ctaUrl);
    // TODO: Backend integration - track CTA click and redirect
    if (item.ctaUrl) {
      window.open(item.ctaUrl, '_blank');
    }
  };

  // Handle save sponsored item
  const handleSaveSponsored = (item: SponsoredContent) => {
    console.log('Saving sponsored item:', item.title);
    setSponsoredItems(prev => prev.map(sponsored => 
      sponsored.id === item.id 
        ? { ...sponsored, isSaved: !sponsored.isSaved }
        : sponsored
    ));
    alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
  };

  // Handle share sponsored item
  const handleShareSponsored = (item: SponsoredContent) => {
    console.log('Sharing sponsored item:', item.title);
    // TODO: Backend integration - share functionality
    if (navigator.share) {
      navigator.share({
        title: item.title,
        text: item.description,
        url: item.sponsorUrl
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${item.title} - ${item.sponsorUrl}`);
      alert('Link copied to clipboard - Backend integration ready');
    }
  };

  // Handle report sponsored item
  const handleReportSponsored = (item: SponsoredContent) => {
    console.log('Reporting sponsored item:', item.title);
    alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
    const reason = prompt('Please provide a reason for reporting this sponsored content:');
    if (reason) {
      alert(`Report submitted for "${item.title}" - Backend integration ready`);
    }
  };

  // Handle view sponsor profile
  const handleViewSponsor = (item: SponsoredContent) => {
    console.log('Viewing sponsor:', item.sponsorName);
    // TODO: Backend integration - navigate to sponsor profile
    window.open(item.sponsorUrl, '_blank');
  };

  return (
    <aside className="hidden xl:flex xl:flex-col xl:w-full xl:max-w-[330px] xl:sticky xl:top-[76px] xl:h-[calc(100vh-76px)] xl:overflow-y-auto xl:pl-2">
      <div className="space-y-5 pb-6">
        <section className="rounded-[24px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_14px_30px_rgba(15,23,42,0.06)] backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">Sponsored</h3>
            <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-600">Ads</span>
          </div>

          <div className="space-y-4">
            {sponsoredItems.map((item) => (
              <div key={item.id} className="relative group">
                <div
                  className="flex cursor-pointer items-center gap-4 rounded-xl p-3 transition-colors hover:bg-gray-200"
                  onClick={() => handleSponsoredClick(item)}
                >
                  <img src={item.imageUrl} className="h-[120px] w-[120px] rounded-lg object-cover" alt={item.title} />
                  <div className="flex-1">
                    <p className="text-base font-bold">{item.title}</p>
                    <p className="text-sm text-gray-500">{item.sponsorName}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">{item.category}</span>
                      {item.isSaved && <i className="fa-solid fa-bookmark text-xs text-blue-500"></i>}
                    </div>
                  </div>
                </div>

                <div className="absolute right-2 top-2 flex gap-1 rounded-lg bg-white p-1 opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveSponsored(item);
                    }}
                    className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                    title={item.isSaved ? 'Remove from saved' : 'Save'}
                  >
                    <i className={`fa-solid fa-bookmark ${item.isSaved ? 'text-blue-500' : 'text-gray-500'} text-sm`}></i>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShareSponsored(item);
                    }}
                    className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                    title="Share"
                  >
                    <i className="fa-solid fa-share text-sm text-gray-500"></i>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReportSponsored(item);
                    }}
                    className="rounded-md p-1.5 transition-colors hover:bg-gray-100"
                    title="Report"
                  >
                    <i className="fa-solid fa-flag text-sm text-gray-500"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[24px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_14px_30px_rgba(15,23,42,0.06)] backdrop-blur-sm">
          <h3 className="mb-3 text-base font-bold text-slate-800">Trending Solutions</h3>
          <div className="space-y-3">
            {trendingSolutions.length > 0 ? (
              trendingSolutions.map(({ post, solution }) => (
                <div
                  key={solution.id}
                  className="flex cursor-pointer items-center gap-4 rounded-xl p-3 transition-colors hover:bg-gray-200"
                  onClick={() => (window.location.hash = `/solutions/${post.id}`)}
                >
                  <div className="relative">
                    <img
                      src={solution.userAvatar}
                      className="h-12 w-12 rounded-full object-cover transition hover:opacity-80"
                      alt={solution.userName}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/profile/${solution.userId}`);
                      }}
                    />
                    <div className="absolute -bottom-1 -right-1 rounded-full border-2 border-white bg-yellow-500 p-1 text-xs text-white">
                      <i className="fa-solid fa-lightbulb"></i>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold">{solution.text.substring(0, 40)}{solution.text.length > 40 ? '...' : ''}</p>
                    <p
                      className="cursor-pointer text-sm text-gray-500 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/profile/${solution.userId}`);
                      }}
                    >
                      by {solution.userName} · {solution.helpful || 0} helpful
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-4 text-center text-sm text-gray-500">No trending solutions yet</div>
            )}
          </div>
        </section>

        <section className="rounded-[24px] border border-slate-200/80 bg-white/80 p-4 shadow-[0_14px_30px_rgba(15,23,42,0.06)] backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">Contacts</h3>
            <div className="flex gap-4 text-gray-500">
              <i
                className="fa-solid fa-video cursor-pointer text-xl hover:text-gray-700"
                onClick={() => handleVideoCall(selectedContact || contacts[0])}
                title="Start Video Call"
              ></i>
              <i
                className="fa-solid fa-magnifying-glass cursor-pointer text-xl hover:text-gray-700"
                onClick={handleSearchToggle}
                title="Search Contacts"
              ></i>
              <div className="relative">
                <i
                  className="fa-solid fa-ellipsis cursor-pointer text-xl hover:text-gray-700"
                  onClick={handleMenuToggle}
                  title="More Options"
                ></i>
                {showMenu && (
                  <div className="absolute right-0 top-8 z-50 w-48 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
                    {menuOptions.map((option, idx) => (
                      <div
                        key={idx}
                        className="cursor-pointer px-4 py-2 text-sm hover:bg-gray-100"
                        onClick={() => handleMenuOption(option.label)}
                      >
                        {option.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {showSearch && (
            <div className="mb-3">
              <input
                type="text"
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div className="space-y-1">
            {filteredContacts.length > 0 ? (
              filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="group relative flex cursor-pointer items-center gap-4 rounded-xl p-3 transition-colors hover:bg-gray-200"
                  onClick={() => handleContactClick(contact)}
                  onMouseEnter={() => setSelectedContact(contact)}
                >
                  <div className="relative">
                    <img
                      src={contact.avatar}
                      className="h-11 w-11 rounded-full object-cover transition hover:opacity-80"
                      alt={contact.name}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/profile/${contact.id}`);
                      }}
                    />
                    {contact.status === 'online' && <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-green-500"></div>}
                    {contact.status === 'away' && <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-yellow-500"></div>}
                    {contact.status === 'busy' && <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-red-500"></div>}
                  </div>
                  <div className="flex-1">
                    <span
                      className="block text-base font-bold hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/profile/${contact.id}`);
                      }}
                    >
                      {contact.name}
                    </span>
                    {contact.username && <span className="text-sm text-gray-500">@{contact.username}</span>}
                  </div>
                  <div className="opacity-0 transition-opacity group-hover:opacity-100">
                    <i
                      className="fa-solid fa-video cursor-pointer text-gray-500 hover:text-blue-500"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVideoCall(contact);
                      }}
                      title="Video Call"
                    ></i>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-4 text-center text-sm text-gray-500">No contacts found</div>
            )}
          </div>
        </section>
      </div>

      {showSponsoredModal && selectedSponsored && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white">
            <div className="relative">
              <img src={selectedSponsored.imageUrl} alt={selectedSponsored.title} className="h-48 w-full rounded-t-2xl object-cover" />
              <button
                onClick={() => setShowSponsoredModal(false)}
                className="absolute right-4 top-4 rounded-full bg-white p-2 shadow-md transition-colors hover:bg-gray-100"
              >
                <i className="fa-solid fa-xmark text-gray-700"></i>
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h2 className="mb-1 text-xl font-bold">{selectedSponsored.title}</h2>
                  <p
                    className="cursor-pointer text-sm text-blue-600 hover:underline"
                    onClick={() => handleViewSponsor(selectedSponsored)}
                  >
                    {selectedSponsored.sponsorName}
                  </p>
                </div>
                <button
                  onClick={() => handleSaveSponsored(selectedSponsored)}
                  className="rounded-full p-2 transition-colors hover:bg-gray-100"
                  title={selectedSponsored.isSaved ? 'Remove from saved' : 'Save'}
                >
                  <i className={`fa-solid fa-bookmark ${selectedSponsored.isSaved ? 'text-blue-500' : 'text-gray-500'} text-xl`}></i>
                </button>
              </div>

              <p className="mb-4 text-gray-700">{selectedSponsored.description}</p>

              <div className="mb-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">{selectedSponsored.category}</span>
                {selectedSponsored.tags?.map((tag, idx) => (
                  <span key={idx} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">#{tag}</span>
                ))}
              </div>

              <div className="mb-6 flex items-center gap-4 text-sm text-gray-500">
                <span><i className="fa-solid fa-eye mr-1"></i>{selectedSponsored.impressions.toLocaleString()} views</span>
                <span><i className="fa-solid fa-mouse-pointer mr-1"></i>{selectedSponsored.clicks.toLocaleString()} clicks</span>
              </div>

              <div className="flex gap-3">
                {selectedSponsored.ctaText && selectedSponsored.ctaUrl && (
                  <button
                    onClick={() => handleSponsoredCTA(selectedSponsored)}
                    className="flex-1 rounded-xl bg-blue-600 py-3 font-bold text-white transition-colors hover:bg-blue-700"
                  >
                    {selectedSponsored.ctaText}
                  </button>
                )}
                <button
                  onClick={() => handleShareSponsored(selectedSponsored)}
                  className="rounded-xl border border-gray-300 px-4 py-3 transition-colors hover:bg-gray-50"
                  title="Share"
                >
                  <i className="fa-solid fa-share text-gray-700"></i>
                </button>
                <button
                  onClick={() => handleReportSponsored(selectedSponsored)}
                  className="rounded-xl border border-gray-300 px-4 py-3 transition-colors hover:bg-gray-50"
                  title="Report"
                >
                  <i className="fa-solid fa-flag text-gray-700"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default RightSidebar;
