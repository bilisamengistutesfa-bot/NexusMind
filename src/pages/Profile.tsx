import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { User, Post } from '../types';
import { userApi, postsApi, notificationsApi } from '../lib/backendApi';
import PostCard from '../components/PostCard';
import { INTERESTS, getInterestById } from '../constants/interests';
import { useOffline } from '../hooks/useOffline';

interface ProfileProps {
  user: User;
  posts: Post[];
}

const Profile: React.FC<ProfileProps> = ({ user, posts }) => {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const isOffline = useOffline();
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('Challenges');
  const [isFollowing, setIsFollowing] = useState(false);
  const [bannerImage, setBannerImage] = useState('');
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const getBannerStorageKey = (userId: string) => `nexus_profile_banner_${userId}`;
  const getAvatarStorageKey = (userId: string) => `nexus_profile_avatar_${userId}`;

  const readStoredBanner = (userId: string) => {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem(getBannerStorageKey(userId)) || '';
    } catch {
      return '';
    }
  };

  const readStoredAvatar = (userId: string) => {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem(getAvatarStorageKey(userId)) || '';
    } catch {
      return '';
    }
  };

  const getUserInterests = (userId: string) => {
    try {
      // First try to get from the profile user data (from backend)
      if (profileUser && profileUser.interests) {
        return profileUser.interests;
      }
      
      // Then try to get from localStorage specific user data
      const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
      const targetUser = storedUsers.find((u: any) => u.id === userId);
      
      if (targetUser && targetUser.interests) {
        return targetUser.interests;
      }
      
      // Fallback to general user interests
      const userInterests = JSON.parse(localStorage.getItem('nexus_user_interests') || '[]');
      return userInterests;
    } catch {
      return [];
    }
  };

  const saveStoredAvatar = (userId: string, image: string) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(getAvatarStorageKey(userId), image);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const targetUserId = userId || user.id;
        
        // First try to get user from localStorage (most up-to-date after signup)
        let profileData: User;
        const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
        const localUser = storedUsers.find((u: any) => u.id === targetUserId);
        
        if (localUser) {
          console.log('Using user data from localStorage:', localUser.name);
          profileData = localUser;
        } else {
          // Fallback to API
          profileData = await userApi.getUser(targetUserId);
          console.log('Using user data from API:', profileData.name);
        }
        
        const storedBanner = readStoredBanner(profileData.id) || (profileData as any).coverPhoto || '';
        const storedAvatar = readStoredAvatar(profileData.id) || profileData.avatar;
        console.log('Profile loaded - User:', profileData.name, 'Avatar from storage:', storedAvatar?.substring(0, 50), 'Avatar from data:', profileData.avatar?.substring(0, 50));
        
        // Use stored avatar if available, otherwise use profile data avatar
        const finalAvatar = storedAvatar || profileData.avatar || 'https://picsum.photos/seed/default/100/100';
        setProfileUser({ ...profileData, avatar: finalAvatar });
        setBannerImage(storedBanner);

        if (userId && userId !== user.id) {
          const followingList = JSON.parse(localStorage.getItem('nexus_following') || '[]');
          setIsFollowing(followingList.includes(userId));
        }

        // Load saved posts if viewing own profile
        if (!userId || userId === user.id) {
          await loadSavedPosts(user.id);
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
        const fallbackBanner = readStoredBanner(user.id) || (user as any).coverPhoto || '';
        const fallbackAvatar = readStoredAvatar(user.id) || user.avatar;
        setBannerImage(fallbackBanner);
        setProfileUser({ ...user, avatar: fallbackAvatar });
      }
    };

    loadUserProfile();
  }, [userId, user]);

  const loadSavedPosts = async (userId: string) => {
    setLoadingSaved(true);
    try {
      const response = await userApi.getSavedPosts(userId) as any;
      if (response.success && response.savedPosts) {
        // Get full post details for each saved post ID
        const savedPostIds = response.savedPosts.map((sp: any) => sp.postId);
        const allPosts = await postsApi.getAllPosts();
        const savedPostsDetails = allPosts.filter((post: Post) => savedPostIds.includes(post.id));
        setSavedPosts(savedPostsDetails);
      }
    } catch (error) {
      console.error('Error loading saved posts:', error);
      // Fallback to localStorage
      const savedItemsKey = `nexus_saved_items_${userId}`;
      const savedItems = JSON.parse(localStorage.getItem(savedItemsKey) || '[]');
      const savedPostIds = savedItems.map((item: any) => item.itemId);
      const allPosts = await postsApi.getAllPosts();
      const savedPostsDetails = allPosts.filter((post: Post) => savedPostIds.includes(post.id));
      setSavedPosts(savedPostsDetails);
    } finally {
      setLoadingSaved(false);
    }
  };

  if (!profileUser) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>;
  }

  // Get hidden posts and muted users from localStorage
  const getHiddenPosts = () => {
    try {
      return JSON.parse(localStorage.getItem('nexus_hidden_posts') || '[]');
    } catch {
      return [];
    }
  };
  
  const getMutedUsers = () => {
    try {
      return JSON.parse(localStorage.getItem('nexus_muted_users') || '[]');
    } catch {
      return [];
    }
  };

  const hiddenPosts = getHiddenPosts();
  const mutedUsers = getMutedUsers();

  const myPosts = posts.filter(p => {
    // Filter out hidden posts
    if (hiddenPosts.includes(p.id)) return false;
    
    // Filter out posts from muted users
    if (mutedUsers.includes(p.userId)) return false;
    
    // Only show posts by this profile user
    return p.userId === profileUser.id;
  });

  const handleEditProfile = () => {
    navigate('/edit-profile');
  };

  const handleBannerUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setBannerImage(dataUrl);
      if (profileUser) {
        saveStoredBanner(profileUser.id, dataUrl);
        
        // Update current user in localStorage
        const currentUserData = localStorage.getItem('nexus_current_user');
        if (currentUserData) {
          const currentUser = JSON.parse(currentUserData);
          localStorage.setItem('nexus_current_user', JSON.stringify({ ...currentUser, coverPhoto: dataUrl }));
        }
        
        // Update users list in localStorage
        const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
        const userIndex = storedUsers.findIndex((u: any) => u.id === profileUser.id);
        if (userIndex !== -1) {
          storedUsers[userIndex] = { ...storedUsers[userIndex], coverPhoto: dataUrl };
          localStorage.setItem('nexus_users', JSON.stringify(storedUsers));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      if (profileUser) {
        const updatedProfileUser = { ...profileUser, avatar: dataUrl };
        setProfileUser(updatedProfileUser);
        saveStoredAvatar(profileUser.id, dataUrl);
        
        // Update current user in localStorage
        const currentUserData = localStorage.getItem('nexus_current_user');
        if (currentUserData) {
          const currentUser = JSON.parse(currentUserData);
          localStorage.setItem('nexus_current_user', JSON.stringify({ ...currentUser, avatar: dataUrl }));
        }
        
        // Update users list in localStorage
        const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
        const userIndex = storedUsers.findIndex((u: any) => u.id === profileUser.id);
        if (userIndex !== -1) {
          storedUsers[userIndex] = { ...storedUsers[userIndex], avatar: dataUrl };
          localStorage.setItem('nexus_users', JSON.stringify(storedUsers));
        }
        
        console.log('Avatar updated successfully:', dataUrl.substring(0, 50));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFollow = async () => {
    if (!profileUser || !userId) return;

    try {
      if (isFollowing) {
        await userApi.unfollowUser(user.id, userId);
        const followingList = JSON.parse(localStorage.getItem('nexus_following') || '[]');
        const updatedList = followingList.filter((id: string) => id !== userId);
        localStorage.setItem('nexus_following', JSON.stringify(updatedList));
        setIsFollowing(false);
        console.log('Unfollowed user:', userId);
      } else {
        await userApi.followUser(user.id, userId);
        const followingList = JSON.parse(localStorage.getItem('nexus_following') || '[]');
        if (!followingList.includes(userId)) {
          followingList.push(userId);
          localStorage.setItem('nexus_following', JSON.stringify(followingList));
        }
        setIsFollowing(true);
        console.log('Followed user:', userId);

        // Send real-time follow notification
        const targetFirebaseUid = (profileUser as any).firebaseUid || profileUser.id || userId;
        notificationsApi.createNotification({
          type: 'follow',
          senderName: user.name,
          senderAvatar: user.avatar,
          recipientId: targetFirebaseUid,
          senderId: user.id,
          actionUrl: `/profile/${user.id}`
        }).catch(err => console.error('Error creating follow notification:', err));
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      const followingList = JSON.parse(localStorage.getItem('nexus_following') || '[]');
      if (isFollowing) {
        const updatedList = followingList.filter((id: string) => id !== userId);
        localStorage.setItem('nexus_following', JSON.stringify(updatedList));
        setIsFollowing(false);
      } else {
        if (!followingList.includes(userId)) {
          followingList.push(userId);
          localStorage.setItem('nexus_following', JSON.stringify(followingList));
        }
        setIsFollowing(true);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Profile</h1>
        </div>
      </div>

      <div className="px-4 py-6 max-w-2xl mx-auto">
        <div className="rounded-2xl bg-white shadow-sm">
          <div className="relative">
            <div
              className="h-[180px] overflow-hidden rounded-t-2xl bg-gray-100"
              style={bannerImage ? { backgroundImage: `url(${bannerImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
            >
              {!bannerImage && <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-gray-100 to-gray-200" />}
              {!userId || userId === user.id ? (
                <button
                  type="button"
                  onClick={() => bannerInputRef.current?.click()}
                  className="absolute bottom-3 right-3 flex items-center justify-center rounded-full border border-white/80 bg-white/90 p-2 text-sm font-semibold text-gray-700 shadow-sm backdrop-blur transition hover:bg-white"
                >
                  <i className="fa-solid fa-image"></i>
                </button>
              ) : null}
            </div>
            <div className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 z-10">
              {!userId || userId === user.id ? (
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="relative"
                >
                  <img src={profileUser.avatar} className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md ring-4 ring-white sm:h-28 sm:w-28 cursor-pointer hover:opacity-80 transition" alt="Avatar" />
                </button>
              ) : (
                <img src={profileUser.avatar} className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md ring-4 ring-white sm:h-28 sm:w-28" alt="Avatar" />
              )}
            </div>
          </div>
          <div className="px-4 pb-5 pt-24">
            <div className="flex flex-col items-center sm:items-start">
              <div className="text-center sm:text-left">
                <h1 className="text-2xl font-semibold text-gray-900">{profileUser.name}</h1>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm bg-blue-500 text-white px-3 py-1 rounded-full">{profileUser.reputation} Trust Score</span>
                </div>
                <p className="mt-2 text-sm leading-7 text-gray-600">{(profileUser as any).bio || 'A thoughtful contributor building calm momentum.'}</p>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                {userId && userId !== user.id && (
                  <>
                    <button onClick={handleFollow} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${isFollowing ? 'bg-gray-900 text-white hover:bg-gray-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}>
                      {isFollowing ? <><i className="fa-solid fa-check"></i> Following</> : <><i className="fa-solid fa-user-plus"></i> Follow</>}
                    </button>
                    <button onClick={() => {
                      console.log('Navigate to messages with user:', profileUser.name, 'Avatar:', profileUser.avatar);
                      const avatarParam = profileUser.avatar ? encodeURIComponent(profileUser.avatar) : '';
                      navigate(`/messages?userId=${profileUser.id}&name=${encodeURIComponent(profileUser.name)}&username=${encodeURIComponent(profileUser.username)}&avatar=${avatarParam}`);
                    }} className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200">
                      <i className="fa-solid fa-message"></i> Message
                    </button>
                  </>
                )}
                {!userId || userId === user.id ? (
                  <>
                    <button onClick={handleEditProfile} className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200">
                      <i className="fa-solid fa-pen"></i> Edit profile
                    </button>
                    {user.email === 'bilisamengistutesfa@gmail.com' && (
                      <button onClick={() => navigate('/admin/feedback')} className="flex items-center gap-2 rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600">
                        <i className="fa-solid fa-chart-line"></i> Admin Dashboard
                      </button>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-white shadow-sm">
          <div className="flex border-b border-gray-200">
            {(!userId || userId === user.id) ? (
              ['Challenges', 'Saved', 'About'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 px-3 py-3 text-sm font-semibold transition ${activeTab === tab ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500 hover:bg-gray-50'}`}>
                  {tab}
                </button>
              ))
            ) : (
              ['Challenges', 'About'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 px-3 py-3 text-sm font-semibold transition ${activeTab === tab ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500 hover:bg-gray-50'}`}>
                  {tab}
                </button>
              ))
            )}
          </div>

          <div className="p-4">
            {activeTab === 'Challenges' && (
              <>
                <div className="mb-4 rounded-xl bg-gray-50 px-4 py-3">
                  <h2 className="text-base font-semibold text-gray-900">Challenges posted</h2>
                  <p className="mt-1 text-sm text-gray-500">This is a calm view of the problems they're helping solve.</p>
                </div>
                {myPosts.length > 0 ? myPosts.map((post) => <PostCard key={post.id} post={post} currentUser={profileUser} onVote={() => {}} isOffline={isOffline} />) : <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">Your journey starts here. Share your first challenge and let people help you grow.</div>}
              </>
            )}

            {activeTab === 'Saved' && (
              <>
                <div className="mb-4 rounded-xl bg-gray-50 px-4 py-3">
                  <h2 className="text-base font-semibold text-gray-900">Saved posts</h2>
                  <p className="mt-1 text-sm text-gray-500">Posts you've saved for later reference.</p>
                </div>
                {loadingSaved ? (
                  <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">Loading saved posts...</div>
                ) : savedPosts.length > 0 ? (
                  savedPosts.map((post) => <PostCard key={post.id} post={post} currentUser={user} onVote={() => {}} isOffline={isOffline} />)
                ) : (
                  <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">No saved posts yet. Save interesting posts to view them here later.</div>
                )}
              </>
            )}

            {activeTab === 'About' && (
              <div className="space-y-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                <p className="text-base leading-7 text-gray-700">{(profileUser as any).bio || 'No bio added yet.'}</p>
                
                {/* Interests Section */}
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="mb-3 font-semibold text-gray-900">Interests</h3>
                  {(() => {
                    const userInterests = getUserInterests(profileUser.id);
                    if (userInterests && userInterests.length > 0) {
                      return (
                        <div className="flex flex-wrap gap-2">
                          {userInterests.map((interestId: string) => {
                            const interest = getInterestById(interestId);
                            return interest ? (
                              <div key={interestId} className="flex items-center gap-2 bg-white px-3 py-2 rounded-full border border-gray-200">
                                <span className="text-lg">{interest.icon}</span>
                                <span className="font-medium text-gray-700">{interest.name}</span>
                              </div>
                            ) : null;
                          })}
                        </div>
                      );
                    } else {
                      return <p className="text-gray-500">No interests selected yet.</p>
                    }
                  })()}
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="mb-2 font-semibold text-gray-900">Trust Metrics</h3>
                  <p><span className="font-medium text-gray-700">Trust Score:</span> {profileUser.reputation}</p>
                  <p><span className="font-medium text-gray-700">Member Since:</span> {new Date((profileUser as any).createdAt || Date.now()).toLocaleDateString()}</p>
                  <p><span className="font-medium text-gray-700">People Helped:</span> {myPosts.length}</p>
                  <p><span className="font-medium text-gray-700">Helpful Solutions:</span> {profileUser.reputation}</p>
                  <p><span className="font-medium text-gray-700">Challenges Shared:</span> {myPosts.length}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <input
        ref={bannerInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleBannerUpload}
      />
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarUpload}
      />
    </div>
  );
};

export default Profile;
