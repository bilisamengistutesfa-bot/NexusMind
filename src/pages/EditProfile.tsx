import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import { userApi } from '../lib/backendApi';

interface EditProfileProps {
  user: User;
}

const EditProfile: React.FC<EditProfileProps> = ({ user }) => {
  const navigate = useNavigate();
  const [editProfile, setEditProfile] = useState({
    firstName: '',
    lastName: '',
    username: '',
    bio: ''
  });
  const [bannerImage, setBannerImage] = useState('');
  const [avatarImage, setAvatarImage] = useState('');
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

  const saveStoredBanner = (userId: string, image: string) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(getBannerStorageKey(userId), image);
    } catch {
      // Ignore storage errors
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
    const loadProfileData = async () => {
      try {
        const profileData = await userApi.getUser(user.id);
        const storedBanner = readStoredBanner(profileData.id) || (profileData as any).coverPhoto || '';
        const storedAvatar = readStoredAvatar(profileData.id) || profileData.avatar || '';
        setBannerImage(storedBanner);
        setAvatarImage(storedAvatar);
        const nameParts = profileData.name.split(' ');
        setEditProfile({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          username: profileData.username,
          bio: (profileData as any).bio || ''
        });
      } catch (error) {
        console.error('Error loading profile data:', error);
        const fallbackBanner = readStoredBanner(user.id) || (user as any).coverPhoto || '';
        setBannerImage(fallbackBanner);
        const nameParts = user.name.split(' ');
        setEditProfile({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          username: user.username,
          bio: ''
        });
      }
    };

    loadProfileData();
  }, [user]);

  const handleBannerUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setBannerImage(dataUrl);
      saveStoredBanner(user.id, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setAvatarImage(dataUrl);
      saveStoredAvatar(user.id, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    const fullName = `${editProfile.firstName} ${editProfile.lastName}`.trim();
    console.log('Saving profile - User ID:', user.id, 'Name:', fullName, 'Username:', editProfile.username, 'Avatar:', avatarImage);
    
    try {
      await userApi.updateProfile(user.id, {
        name: fullName,
        username: editProfile.username,
        bio: editProfile.bio,
        coverPhoto: bannerImage || undefined,
        avatar: avatarImage || undefined,
      });
      
      console.log('Profile updated successfully in backend');
      
      saveStoredBanner(user.id, bannerImage);
      saveStoredAvatar(user.id, avatarImage);
      
      // Update local storage with new profile data
      const storedUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
      const userIndex = storedUsers.findIndex((u: User) => u.id === user.id);
      if (userIndex !== -1) {
        storedUsers[userIndex] = {
          ...storedUsers[userIndex],
          name: fullName,
          username: editProfile.username,
          bio: editProfile.bio,
          avatar: avatarImage || storedUsers[userIndex].avatar,
          coverPhoto: bannerImage || storedUsers[userIndex].coverPhoto,
        };
        localStorage.setItem('nexus_users', JSON.stringify(storedUsers));
      }
      
      // Update current user in localStorage
      localStorage.setItem('nexus_current_user', JSON.stringify({
        ...user,
        name: fullName,
        username: editProfile.username,
        bio: editProfile.bio,
        avatar: avatarImage || user.avatar,
      }));
      
      console.log('Profile saved successfully, navigating back');
      navigate(-1);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <i className="fa-solid fa-arrow-left text-gray-700 text-lg"></i>
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Edit Profile</h1>
      </div>

      {/* Banner Preview */}
      <div className="relative">
        <div
          className="h-[180px] overflow-hidden bg-gray-100"
          style={bannerImage ? { backgroundImage: `url(${bannerImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        >
          {!bannerImage && <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-gray-100 to-gray-200" />}
          <button
            type="button"
            onClick={() => bannerInputRef.current?.click()}
            className="absolute bottom-3 right-3 flex items-center justify-center rounded-full border border-white/80 bg-white/90 p-2 text-sm font-semibold text-gray-700 shadow-sm backdrop-blur"
          >
            <i className="fa-solid fa-image"></i>
          </button>
        </div>
        
        {/* Avatar Upload */}
        <div className="absolute -bottom-12 left-4">
          <div className="relative">
            <img 
              src={avatarImage || user.avatar} 
              className="w-24 h-24 rounded-full border-4 border-white object-cover bg-gray-200" 
              alt="Avatar"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute bottom-0 right-0 flex items-center justify-center rounded-full border border-white/80 bg-white/90 p-2 text-sm font-semibold text-gray-700 shadow-sm backdrop-blur"
            >
              <i className="fa-solid fa-camera"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="px-4 pt-16 pb-6 space-y-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">First Name</label>
            <input 
              type="text" 
              value={editProfile.firstName} 
              onChange={(e) => setEditProfile({...editProfile, firstName: e.target.value})} 
              className="w-full rounded-full border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white" 
              placeholder="First name"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Last Name</label>
            <input 
              type="text" 
              value={editProfile.lastName} 
              onChange={(e) => setEditProfile({...editProfile, lastName: e.target.value})} 
              className="w-full rounded-full border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white" 
              placeholder="Last name"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">Username</label>
          <input 
            type="text" 
            value={editProfile.username} 
            onChange={(e) => setEditProfile({...editProfile, username: e.target.value})} 
            className="w-full rounded-full border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white" 
            placeholder="Username"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">Bio</label>
          <textarea 
            value={editProfile.bio} 
            onChange={(e) => setEditProfile({...editProfile, bio: e.target.value})} 
            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white resize-none" 
            rows={4}
            placeholder="Tell us about yourself..."
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-4">
        <button 
          onClick={handleSaveProfile} 
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-full hover:bg-blue-700 transition"
        >
          Save Changes
        </button>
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

export default EditProfile;
