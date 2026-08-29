import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User } from '../types';
import { authApi, userApi as backendUserApi } from '../lib/backendApi';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [year, setYear] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);


  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPhotoPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    // Validate password requirements
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      setLoading(false);
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter');
      setLoading(false);
      return;
    }
    if (!/[a-z]/.test(password)) {
      setError('Password must contain at least one lowercase letter');
      setLoading(false);
      return;
    }
    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number');
      setLoading(false);
      return;
    }

    try {
      // Use base64 for profile photo if provided
      let photoURL = 'https://picsum.photos/seed/default/100/100';
      if (photoPreview) {
        photoURL = photoPreview;
        console.log('Using base64 profile photo, length:', photoPreview.length);
      } else {
        console.log('No profile photo provided, using default avatar');
      }

      let newUser: User;
      
      // Try backend API first
      try {
        const response = await authApi.register({
          email,
          password,
          firstName,
          lastName,
          avatar: photoURL
        }) as any;

        if (response.success && response.user) {
          const backendUser = response.user;
          console.log('User registered via backend:', backendUser);
          
          newUser = {
            id: backendUser.firebaseUid,
            name: backendUser.name,
            username: backendUser.username,
            email: backendUser.email,
            avatar: backendUser.avatar,
            reputation: backendUser.reputation,
          };
        } else {
          throw new Error('Backend registration failed');
        }
      } catch (backendError) {
        console.warn('Backend registration failed, trying Firebase auth:', backendError);
        
        // Fallback to Firebase authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        
        const displayName = `${firstName} ${lastName}`;
        
        newUser = {
          id: firebaseUser.uid,
          name: displayName,
          username: displayName.toLowerCase().replace(/\s+/g, ''),
          email: firebaseUser.email || email,
          avatar: photoURL,
          reputation: 0,
        };
        
        console.log('User registered via Firebase:', newUser);
      }

      console.log('Saving user to localStorage with avatar:', photoURL.substring(0, 50) + '...');
      
      // Get existing users from localStorage and update/add user
      const existingUsers = JSON.parse(localStorage.getItem('nexus_users') || '[]');
      const userIndex = existingUsers.findIndex((u: any) => u.id === newUser.id);
      if (userIndex !== -1) {
        existingUsers[userIndex] = newUser;
      } else {
        existingUsers.push(newUser);
      }
      localStorage.setItem('nexus_users', JSON.stringify(existingUsers));

      // Also save current user directly for immediate access
      localStorage.setItem('nexus_current_user', JSON.stringify(newUser));

      // Save avatar to the specific storage key that Profile page expects
      localStorage.setItem(`nexus_profile_avatar_${newUser.id}`, photoURL);
      console.log('Avatar saved to specific storage key for Profile page');

      console.log('Signup complete, user data saved');
      console.log('Avatar length:', newUser.avatar.length, 'characters');
      console.log('User ID:', newUser.id, 'Username:', newUser.username);

      // Check if there's a redirect path from a copied link
      const redirectPath = localStorage.getItem('nexus_redirect_after_login');
      if (redirectPath) {
        localStorage.removeItem('nexus_redirect_after_login');
        // Navigate to onboarding first, then redirect will happen after onboarding
        navigate('/onboarding');
      } else {
        navigate('/onboarding');
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || err.error || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center py-6 px-3 sm:px-6">
      <div className="w-full max-w-lg bg-white p-6 sm:p-8 shadow-xl rounded-3xl">
        {/* Header */}
        <div className="text-center mb-5">
          <h1 className="text-[#1877F2] text-3xl sm:text-4xl font-bold mb-1 tracking-tight">NexusMind</h1>
          <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-1">Create a new account</h2>
          <p className="text-sm text-gray-600">It’s free and easy to get started.</p>
        </div>

        {/* Profile Photo Section */}
        <div className="flex flex-col items-center mb-5">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handlePhotoChange}
            accept="image/*"
            className="hidden"
          />
          <div
            onClick={handlePhotoClick}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors border-2 border-dashed border-gray-400 overflow-hidden"
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Profile preview" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl text-gray-500">+</span>
            )}
          </div>
          <p
            onClick={handlePhotoClick}
            className="text-[#1877F2] text-sm font-medium mt-2 cursor-pointer hover:underline"
          >
            {photoPreview ? 'Change Profile Photo' : 'Add Profile Photo'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignup} className="space-y-4">
          {/* Name Fields */}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="min-w-0 w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
            />
            <input
              type="text"
              placeholder="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="min-w-0 w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
            />
          </div>

          {/* Email Field */}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
          />

          {/* Password Field */}
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
          />

          {/* Birthday Section */}
          <div>
            <label className="text-sm text-gray-600 font-medium mb-2 block">Birthday</label>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base bg-white"
              >
                <option value="">Month</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
                <option value="April">April</option>
                <option value="May">May</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
              </select>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base bg-white"
              >
                <option value="">Day</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base bg-white"
              >
                <option value="">Year</option>
                {Array.from({ length: 100 }, (_, i) => (
                  <option key={2026 - i} value={2026 - i}>{2026 - i}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#42B72A] hover:bg-[#36a420] text-white font-semibold py-3 rounded-xl text-base transition-colors mt-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>

          {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}

          {/* Legal Agreement */}
          <p className="text-xs text-gray-500 text-center mt-4">
            By creating an account, you agree to NexusMind's{' '}
            <a href="/#/terms-of-service" className="text-blue-500 hover:underline">Terms of Service</a> and{' '}
            <a href="/#/privacy-policy" className="text-blue-500 hover:underline">Privacy Policy</a>.
          </p>
        </form>

        {/* Back to Login */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/login')}
            className="text-[#1877F2] text-sm hover:underline"
          >
            Already have an account?
          </button>
        </div>

        {/* Legal Footer */}
        <div className="mt-8 py-4 border-t border-gray-200">
          <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500">
            <a href="/#/privacy-policy" className="hover:text-blue-500 hover:underline">Privacy Policy</a>
            <a href="/#/terms-of-service" className="hover:text-blue-500 hover:underline">Terms of Service</a>
            <span>© 2026 NexusMind. All rights reserved.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
