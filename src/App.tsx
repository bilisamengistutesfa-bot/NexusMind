
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Feed from './components/Feed';
import CategoryFeed from './components/CategoryFeed';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import Welcome from './pages/Welcome';
import DemoFeed from './pages/DemoFeed';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';
import Loading from './pages/Loading';
import Solutions from './pages/Solutions';
import Videos from './pages/Videos';
import LiveStreams from './pages/LiveStreams';
import Marketplace from './pages/Marketplace';
import Groups from './pages/Groups';
import Collaborate from './pages/Collaborate';
import Settings from './pages/Settings';
import SavedPosts from './pages/SavedPosts';
import ActivityLog from './pages/ActivityLog';
import Help from './pages/Help';
import Search from './pages/Search';
import Reflections from './pages/Reflections';
import AdminDashboard from './pages/AdminDashboard';
import AdminFeedback from './pages/AdminFeedback';
import CreatePost from './pages/CreatePost';
import PostDetails from './pages/PostDetails';
import Feedback from './pages/Feedback';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import { User, Post } from './types';
import { auth } from './firebase';
import { onAuthStateChanged, reload } from 'firebase/auth';
import { postsApi, userApi } from './lib/backendApi';
import { registerNotificationServiceWorker, requestNotificationPermission } from './lib/pushNotifications';
import { listenToNotifications } from './lib/notifications';

// Component for non-MVP pages that shows a friendly placeholder instead of an abrupt redirect
const ComingSoonPage: React.FC<{ user: User }> = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-16 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-lg text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
          <i className="fa-solid fa-hammer text-2xl"></i>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">This feature is on the way</h1>
        <p className="mt-3 text-base leading-7 text-gray-600">
          NexusMind is still building this area. You can keep exploring the core community experience while the next feature is prepared.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={() => navigate(-1)}
            className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            Go back
          </button>
          <button
            onClick={() => navigate('/')}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Return home
          </button>
        </div>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBarsVisible, setIsBarsVisible] = useState(true);
  const getOnboardingStatusForUser = (userId?: string | null) => {
    if (!userId) return false;

    const userSpecificKey = `nexus_onboarding_complete_${userId}`;
    if (localStorage.getItem(userSpecificKey) === 'true') {
      return true;
    }

    const localStoredUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
    const legacyStoredUser = JSON.parse(localStorage.getItem('nexus_user') || 'null');
    const activeUserId = localStoredUser?.id || legacyStoredUser?.id;
    const hasLegacyGlobalFlag = localStorage.getItem('nexus_onboarding_complete') === 'true';

    return hasLegacyGlobalFlag && activeUserId === userId;
  };
  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => {
    try {
      const currentUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
      const legacyUser = JSON.parse(localStorage.getItem('nexus_user') || 'null');
      const userId = currentUser?.id || legacyUser?.id;
      return getOnboardingStatusForUser(userId);
    } catch {
      return false;
    }
  });
  const lastScrollYRef = useRef(0);

  // Hide navbar and bottom nav on full-screen pages
  const isOnboardingPage = location.pathname === '/onboarding';
  const isDemoFeedPage = location.pathname === '/demo-feed';
  const isSolutionsPage = location.pathname.startsWith('/solutions/');
  const isNotificationsPage = location.pathname === '/notifications';
  const isMessagesPage = location.pathname === '/messages';
  const isSearchPage = location.pathname === '/search';
  const isProfilePage = location.pathname.startsWith('/profile');
  const isEditProfilePage = location.pathname === '/edit-profile';
  const isCreatePostPage = location.pathname === '/create-post';
  const isPostDetailsPage = location.pathname.startsWith('/post-details');
  const isFeedbackPage = location.pathname === '/feedback';
  const isAdminFeedbackPage = location.pathname === '/admin/feedback';
  const isSignupPage = location.pathname === '/signup';
  const isFullScreenPage = isOnboardingPage || isDemoFeedPage || isSolutionsPage || isNotificationsPage || isMessagesPage || isSearchPage || isProfilePage || isEditProfilePage || isCreatePostPage || isPostDetailsPage || isFeedbackPage || isAdminFeedbackPage || isSignupPage;
  const showDesktopShell = !!user && !isFullScreenPage;

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollYRef.current;

      if (currentScrollY <= 0) {
        setIsBarsVisible(true);
        lastScrollYRef.current = currentScrollY;
        return;
      }

      if (delta > 0) {
        // Hide immediately on any downward scroll.
        setIsBarsVisible(false);
      } else if (delta < -5) {
        // Show immediately on any upward scroll (even small touch).
        setIsBarsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsBarsVisible(true);
    lastScrollYRef.current = window.scrollY;
  }, [location.pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    let isMounted = true;
    let authTimeout: ReturnType<typeof setTimeout>;
    let minLoadingTimeout: ReturnType<typeof setTimeout>;
    let unsubscribeNotifications: (() => void) | null = null;

    // Force loading screen to stay for minimum 3 seconds
    minLoadingTimeout = setTimeout(() => {
      if (isMounted) {
        setIsLoading(false);
      }
    }, 3000);

    // Timeout to force loading screen to dismiss after 10 seconds (fallback)
    authTimeout = setTimeout(() => {
      if (isMounted && isLoading) {
        console.warn('Firebase auth initialization timeout - forcing load complete');
        setIsLoading(false);
      }
    }, 10000);
    loadPosts();


    // Listen for Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (isMounted) {
          clearTimeout(authTimeout);
          
          if (firebaseUser) {
            // Force reload to ensure we have the latest profile data
            try {
              await reload(firebaseUser);
            } catch (reloadError) {
              console.warn('Failed to reload user profile:', reloadError);
              // Continue anyway with the data we have
            }

            // Check localStorage for user data (includes avatar from signup)
            const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
            const storedUser = storedUsers.find((u: User) => u.id === firebaseUser.uid);

            // Also check for current user directly saved during signup
            const currentUserData = localStorage.getItem('nexus_current_user');
            const currentUser = currentUserData ? JSON.parse(currentUserData) : null;

            // Prioritize storedUser from nexus_users (has correct signup data) over currentUser
            // If storedUser exists and has better data (not just email prefix as name), update nexus_current_user
            if (storedUser && storedUser.name !== firebaseUser.email?.split('@')[0]) {
              localStorage.setItem('nexus_current_user', JSON.stringify(storedUser));
            }

            const appUser: User = {
              id: firebaseUser.uid,
              name: storedUser?.name || currentUser?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              username: storedUser?.username || currentUser?.username || firebaseUser.displayName?.toLowerCase().replace(/\s+/g, '') || firebaseUser.email?.split('@')[0] || 'user',
              email: firebaseUser.email || '',
              avatar: storedUser?.avatar || currentUser?.avatar || firebaseUser.photoURL || 'https://picsum.photos/seed/default/100/100',
              reputation: storedUser?.reputation || currentUser?.reputation || 0,
            };

            console.log('App user created with avatar:', appUser.avatar?.substring(0, 50), 'from source:', storedUser?.avatar ? 'localStorage' : currentUser?.avatar ? 'currentUser' : 'firebase/default');

            // Sync profile from backend when available
            try {
              const backendUser = await userApi.getUser(firebaseUser.uid);
              if (isMounted && backendUser) {
                // Always prioritize localStorage data over backend for new users
                // Backend might have default placeholder while localStorage has custom upload
                Object.assign(appUser, {
                  name: backendUser.name ?? appUser.name,
                  username: backendUser.username ?? appUser.username,
                  avatar: appUser.avatar, // Always keep localStorage avatar
                  reputation: backendUser.reputation ?? appUser.reputation,
                });
                console.log('Backend sync completed, kept localStorage avatar');
              }
            } catch {
              // Profile may not exist yet for new users
              console.log('Backend sync failed, using localStorage data');
            }

            console.log('App user created:', appUser);
            setUser(appUser);
            
            // Register the background notification service worker and ask for permission
            try {
              await registerNotificationServiceWorker();
              await requestNotificationPermission();
            } catch (error) {
              console.log('Notification permission request failed:', error);
            }
            
            // Set up real-time notification listener for browser notifications and sound
            unsubscribeNotifications = listenToNotifications(firebaseUser.uid, (notifications) => {
              console.log('Notifications received:', notifications.length);
            });
            
            // Check user-specific onboarding status and persist a legacy-safe fallback for refreshes
            const userOnboardingComplete = getOnboardingStatusForUser(firebaseUser.uid);
            if (userOnboardingComplete) {
              localStorage.setItem(`nexus_onboarding_complete_${firebaseUser.uid}`, 'true');
            }
            setOnboardingComplete(userOnboardingComplete);
          } else {
            setUser(null);
            localStorage.removeItem('nexus_current_user');
            localStorage.removeItem('nexus_user');
          }
          // Don't set isLoading(false) here - let the minLoadingTimeout handle it
        }
      } catch (error) {
        console.error('Error in auth state change handler:', error);
        if (isMounted) {
          setUser(null);
          // Don't set isLoading(false) here - let the minLoadingTimeout handle it
        }
      }
    }, (error) => {
      console.error('Firebase auth state observer error:', error);
      if (isMounted) {
        setUser(null);
        // Don't set isLoading(false) here - let the minLoadingTimeout handle it
      }
    });

    return () => {
      isMounted = false;
      clearTimeout(authTimeout);
      clearTimeout(minLoadingTimeout);
      unsubscribe();
      // Cleanup notification listener if it exists
      if (unsubscribeNotifications) {
        unsubscribeNotifications();
      }
    };
  }, []);

  // Load posts from backend API (with fallback to localStorage)
  const loadPosts = async () => {
    try {
      const apiPosts = await postsApi.getPosts();
      
      if (apiPosts && apiPosts.length > 0) {
        setPosts(apiPosts as Post[]);
        localStorage.setItem('nexus_posts', JSON.stringify(apiPosts));
        console.log('Loaded posts: from backend API, count:', apiPosts.length);
      } else {
        localStorage.removeItem('nexus_posts');
        setPosts([]);
        console.log('Loaded posts: backend feed is empty');
      }
    } catch (error) {
      console.warn('Backend unavailable, using local posts:', error);
      localStorage.removeItem('nexus_posts');
      setPosts([]);
      console.log('Backend unavailable; cleared stale local feed cache');
    }
  };

  // Real-time synchronization across devices
  useEffect(() => {
    let isSyncMounted = true;
    let syncInterval: NodeJS.Timeout;

    const syncPosts = async () => {
      try {
        console.log('Syncing posts with backend...');
        const apiPosts = await postsApi.getPosts();
        console.log('API returned posts:', apiPosts ? apiPosts.length : 0);
        
        if (isSyncMounted && apiPosts && apiPosts.length > 0) {
          setPosts(apiPosts as Post[]);
          localStorage.setItem('nexus_posts', JSON.stringify(apiPosts));
          console.log('Real-time sync: updated posts array with', apiPosts.length, 'posts');
        }
      } catch (error) {
        console.warn('Real-time sync check failed:', error);
      }
    };

    // Initial load
    syncPosts();

    // Set up polling for real-time updates (every 15 seconds)
    syncInterval = setInterval(syncPosts, 15000);

    // Sync on tab/window focus
    const handleFocus = () => {
      syncPosts();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      isSyncMounted = false;
      clearInterval(syncInterval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user]);

  const handleLogin = (newUser: User) => {
    const hasUserCompletedOnboarding = getOnboardingStatusForUser(newUser.id);
    setUser(newUser);
    setOnboardingComplete(hasUserCompletedOnboarding);
  };

  const handleOnboardingComplete = () => {
    if (user?.id) {
      localStorage.setItem(`nexus_onboarding_complete_${user.id}`, 'true');
    }
    localStorage.setItem('nexus_onboarding_complete', 'true');
    setOnboardingComplete(true);
  };

  const handleLogout = async () => {
    setUser(null);
    setOnboardingComplete(false);
    localStorage.removeItem('nexus_current_user');
    localStorage.removeItem('nexus_user');
  };

  const handleAddPost = async (newPost: Post) => {
    console.log('handleAddPost called with:', newPost);
    try {
      let createdPost: Post;
      // If the post was already created by the API (has a valid database ID)
      if (newPost.id && !newPost.id.startsWith('post-') && newPost.id.length >= 20) {
        createdPost = newPost;
      } else {
        const { id: _localId, ...postData } = newPost;
        console.log('Sending to API:', postData);
        createdPost = (await postsApi.createPost(postData)) as Post;
        console.log('Created post from API:', createdPost);
      }
      
      // Add the new post to the beginning of posts array and deduplicate
      const updatedPosts = [createdPost, ...posts.filter(p => p.id !== createdPost.id && p.id !== newPost.id)];
      console.log('Updated posts array:', updatedPosts.length);
      setPosts(updatedPosts);
      localStorage.setItem('nexus_posts', JSON.stringify(updatedPosts));
      console.log('Post saved to state & localStorage');
    } catch (error) {
      console.error('Error saving post to backend:', error);
      // Fallback local addition if network/backend fails
      const fallbackPost: Post = {
        ...newPost,
        id: newPost.id || `post-${Date.now()}`
      };
      const updatedPosts = [fallbackPost, ...posts.filter(p => p.id !== fallbackPost.id)];
      setPosts(updatedPosts);
      localStorage.setItem('nexus_posts', JSON.stringify(updatedPosts));
      console.log('Post saved to localStorage (fallback)');
    }
  };

  const handleVote = async (postId: string, delta: number) => {
    if (!user) return;
    try {
      console.log('handleVote called - Post ID:', postId, 'Delta:', delta, 'User ID:', user.id);
      const voteType = delta > 0 ? 'up' : 'down';
      const result = await postsApi.votePost(postId, user.id, voteType);
      console.log('Vote API result:', result);
      const updatedPosts = posts.map(p =>
        p.id === postId ? { ...p, votes: p.votes + delta } : p
      );
      setPosts(updatedPosts);
      localStorage.setItem('nexus_posts', JSON.stringify(updatedPosts));
    } catch (error) {
      console.error('Error voting on post:', error);
    }
  };

  const handleDeletePost = (postId: string) => {
    const updatedPosts = posts.filter((post) => post.id !== postId);
    setPosts(updatedPosts);
    localStorage.setItem('nexus_posts', JSON.stringify(updatedPosts));
  };

  const sortedPosts = posts.sort((a, b) => b.timestamp - a.timestamp);

  if (isLoading) return <Loading />;

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      {user && !isFullScreenPage && <Navbar user={user} onLogout={handleLogout} isVisible={isBarsVisible} />}
      <main className={user && !isFullScreenPage ? (isBarsVisible ? "pt-[56px] pb-[72px] md:pb-0" : "pt-0 pb-0") : ""}>
        {showDesktopShell ? (
          <div className="mx-auto w-full max-w-[1520px] px-0 lg:px-4 xl:px-6">
            <div className="lg:grid lg:grid-cols-[270px_minmax(0,1fr)_330px] lg:gap-5 xl:gap-7">
              <div className="hidden lg:block lg:pt-4">
                <LeftSidebar user={user!} />
              </div>

              <div className="min-w-0 lg:pt-4">
                <div key={location.pathname} className="page-transition rounded-[28px] bg-transparent">
                  <Routes>
                    <Route path="/welcome" element={user ? <Navigate to="/" /> : localStorage.getItem('nexus_demo_seen') === 'true' ? <Navigate to="/login" /> : <Welcome />} />
                    <Route path="/demo-feed" element={localStorage.getItem('nexus_demo_seen') === 'true' ? <Navigate to="/login" /> : <DemoFeed />} />
                    <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
                    <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
                    <Route path="/onboarding" element={!user ? <Navigate to="/login" /> : onboardingComplete ? <Navigate to="/" /> : <Onboarding onComplete={handleOnboardingComplete} />} />
                    <Route path="/" element={user ? (onboardingComplete ? <Feed user={user} posts={sortedPosts} onAddPost={handleAddPost} onVote={handleVote} onDelete={handleDeletePost} /> : <Navigate to="/onboarding" />) : <Navigate to="/welcome" />} />
                    <Route path="/category/:category" element={user ? <CategoryFeed user={user} onVote={handleVote} /> : <Navigate to="/login" />} />
                    <Route path="/profile" element={user ? <Profile user={user} posts={posts} /> : <Navigate to="/login" />} />
                    <Route path="/profile/:userId" element={user ? <Profile user={user} posts={posts} /> : <Navigate to="/login" />} />
                    <Route path="/edit-profile" element={user ? <EditProfile user={user} /> : <Navigate to="/login" />} />
                    <Route path="/messages" element={user ? <Messages user={user} /> : <Navigate to="/login" />} />
                    <Route path="/notifications" element={user ? <Notifications user={user} /> : <Navigate to="/login" />} />
                    <Route path="/solutions/:postId" element={user ? <Solutions user={user} posts={posts} /> : <Navigate to="/login" />} />
                    <Route path="/videos" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/livestreams" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/marketplace" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/groups" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/collaborate" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/settings" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/saved-posts" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/activity-log" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/help" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
                    <Route path="/feedback" element={user ? <Feedback user={user} /> : <Navigate to="/login" />} />
                    <Route path="/admin/feedback" element={user ? <AdminFeedback user={user} /> : <Navigate to="/login" />} />
                    <Route path="/search" element={user ? <Search user={user} /> : <Navigate to="/login" />} />
                    <Route path="/create-post" element={user ? <CreatePost user={user} onSubmit={handleAddPost} /> : <Navigate to="/login" />} />
                    <Route path="/post-details/:postId" element={user ? <PostDetails user={user} posts={posts} /> : <Navigate to="/login" />} />
                    <Route path="/inspire-hub" element={user ? <Reflections user={user} /> : <Navigate to="/login" />} />
                    <Route path="/admin/dashboard" element={user && (user.email === 'admin@nexusmind.com' || user.email?.includes('admin')) ? <AdminDashboard /> : <Navigate to="/" />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/terms-of-service" element={<TermsOfService />} />
                  </Routes>
                </div>
              </div>

              <div className="hidden xl:block xl:pt-4">
                <RightSidebar />
              </div>
            </div>
          </div>
        ) : (
          <div key={location.pathname} className="page-transition">
            <Routes>
              <Route path="/welcome" element={user ? <Navigate to="/" /> : localStorage.getItem('nexus_demo_seen') === 'true' ? <Navigate to="/login" /> : <Welcome />} />
              <Route path="/demo-feed" element={localStorage.getItem('nexus_demo_seen') === 'true' ? <Navigate to="/login" /> : <DemoFeed />} />
              <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
              <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
              <Route path="/onboarding" element={!user ? <Navigate to="/login" /> : onboardingComplete ? <Navigate to="/" /> : <Onboarding onComplete={handleOnboardingComplete} />} />
              <Route path="/" element={user ? (onboardingComplete ? <Feed user={user} posts={sortedPosts} onAddPost={handleAddPost} onVote={handleVote} onDelete={handleDeletePost} /> : <Navigate to="/onboarding" />) : <Navigate to="/welcome" />} />
              <Route path="/category/:category" element={user ? <CategoryFeed user={user} onVote={handleVote} /> : <Navigate to="/login" />} />
              <Route path="/profile" element={user ? <Profile user={user} posts={posts} /> : <Navigate to="/login" />} />
              <Route path="/profile/:userId" element={user ? <Profile user={user} posts={posts} /> : <Navigate to="/login" />} />
              <Route path="/edit-profile" element={user ? <EditProfile user={user} /> : <Navigate to="/login" />} />
              <Route path="/messages" element={user ? <Messages user={user} /> : <Navigate to="/login" />} />
              <Route path="/notifications" element={user ? <Notifications user={user} /> : <Navigate to="/login" />} />
              <Route path="/solutions/:postId" element={user ? <Solutions user={user} posts={posts} /> : <Navigate to="/login" />} />
              <Route path="/videos" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/livestreams" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/marketplace" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/groups" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/collaborate" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/settings" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/saved-posts" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/activity-log" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/help" element={user ? <ComingSoonPage user={user} /> : <Navigate to="/login" />} />
              <Route path="/feedback" element={user ? <Feedback user={user} /> : <Navigate to="/login" />} />
              <Route path="/admin/feedback" element={user ? <AdminFeedback user={user} /> : <Navigate to="/login" />} />
              <Route path="/search" element={user ? <Search user={user} /> : <Navigate to="/login" />} />
              <Route path="/create-post" element={user ? <CreatePost user={user} onSubmit={handleAddPost} /> : <Navigate to="/login" />} />
              <Route path="/post-details/:postId" element={user ? <PostDetails user={user} posts={posts} /> : <Navigate to="/login" />} />
              <Route path="/inspire-hub" element={user ? <Reflections user={user} /> : <Navigate to="/login" />} />
              <Route path="/admin/dashboard" element={user && (user.email === 'admin@nexusmind.com' || user.email?.includes('admin')) ? <AdminDashboard /> : <Navigate to="/" />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
            </Routes>
          </div>
        )}
      </main>
      {user && !isFullScreenPage && <BottomNav isVisible={isBarsVisible} user={user} />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
