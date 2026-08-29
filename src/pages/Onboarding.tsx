import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INTEREST_CATEGORIES, INTERESTS, PURPOSES } from '../constants/interests';
import { auth } from '../firebase';
import { userApi } from '../lib/backendApi';

interface OnboardingProps {
  onComplete?: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const navigate = useNavigate();
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedPurposes, setSelectedPurposes] = useState<string[]>([]);

  const toggleInterest = (interestId: string) => {
    if (selectedInterests.includes(interestId)) {
      setSelectedInterests(selectedInterests.filter(id => id !== interestId));
    } else if (selectedInterests.length < 3) {
      setSelectedInterests([...selectedInterests, interestId]);
    }
  };

  const togglePurpose = (purposeId: string) => {
    if (selectedPurposes.includes(purposeId)) {
      setSelectedPurposes(selectedPurposes.filter(id => id !== purposeId));
    } else if (selectedPurposes.length < 3) {
      setSelectedPurposes([...selectedPurposes, purposeId]);
    }
  };

  const handleComplete = async () => {
    // Validate that user has selected exactly 3 interests and 3 purposes
    if (selectedInterests.length !== 3) {
      alert('Please select exactly 3 interests to continue.');
      return;
    }
    if (selectedPurposes.length !== 3) {
      alert('Please select exactly 3 purposes to continue.');
      return;
    }

    try {
      const user = auth.currentUser;
      if (user) {
        const userData = JSON.parse(localStorage.getItem('nexus_current_user') || '{}');
        userData.interests = selectedInterests;
        userData.purposes = selectedPurposes;
        localStorage.setItem('nexus_current_user', JSON.stringify(userData));
        localStorage.setItem('nexus_user_interests', JSON.stringify(selectedInterests));
        localStorage.setItem('nexus_user_purposes', JSON.stringify(selectedPurposes));
        localStorage.setItem('nexus_onboarding_complete', 'true');
        localStorage.setItem(`nexus_onboarding_complete_${user.uid}`, 'true');
        
        // Save interests to backend
        try {
          await userApi.updateProfile(user.uid, { interests: selectedInterests });
          console.log('Interests saved to backend:', selectedInterests);
        } catch (backendError) {
          console.error('Failed to save interests to backend:', backendError);
          // Continue anyway since we have localStorage fallback
        }
      } else {
        localStorage.setItem('nexus_onboarding_complete', 'true');
      }
      onComplete?.();
      navigate('/');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      localStorage.setItem('nexus_onboarding_complete', 'true');
      onComplete?.();
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
          Tell us about yourself
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Select your interests and what brings you to NexusMind
        </p>

        {/* Interests Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Select your interests</h2>
            <span className={`text-sm font-medium ${selectedInterests.length === 3 ? 'text-green-600' : 'text-gray-500'}`}>
              {selectedInterests.length}/3 selected
            </span>
          </div>
          
          <div className="space-y-6">
            {INTEREST_CATEGORIES.map((category) => {
              const categoryInterests = INTERESTS.filter(i => i.category === category);
              
              return (
                <div key={category}>
                  <h3 className="text-lg font-medium text-gray-800 mb-3">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {categoryInterests.map((interest) => {
                      const isSelected = selectedInterests.includes(interest.id);
                      const isDisabled = !isSelected && selectedInterests.length >= 3;
                      return (
                        <button
                          key={interest.id}
                          onClick={() => toggleInterest(interest.id)}
                          disabled={isDisabled}
                          className={`
                            px-4 py-2 rounded-full text-sm font-medium transition-all
                            ${isSelected 
                              ? 'bg-green-600 text-white' 
                              : isDisabled
                              ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }
                          `}
                        >
                          {interest.icon} {interest.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Purpose Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">What brings you to NexusMind?</h2>
            <span className={`text-sm font-medium ${selectedPurposes.length === 3 ? 'text-green-600' : 'text-gray-500'}`}>
              {selectedPurposes.length}/3 selected
            </span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PURPOSES.map((purpose) => {
              const isSelected = selectedPurposes.includes(purpose.id);
              const isDisabled = !isSelected && selectedPurposes.length >= 3;
              return (
                <button
                  key={purpose.id}
                  onClick={() => togglePurpose(purpose.id)}
                  disabled={isDisabled}
                  className={`
                    p-4 rounded-xl text-center transition-all
                    ${isSelected 
                      ? 'bg-green-600 text-white' 
                      : isDisabled
                      ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  <div className="text-2xl mb-2">{purpose.icon}</div>
                  <div className="text-sm font-medium">{purpose.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <button
            onClick={handleComplete}
            disabled={selectedInterests.length !== 3 || selectedPurposes.length !== 3}
            className={`
              px-8 py-4 rounded-xl text-lg font-semibold transition-colors
              ${selectedInterests.length === 3 && selectedPurposes.length === 3
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            {selectedInterests.length === 3 && selectedPurposes.length === 3 
              ? 'Continue' 
              : `Select ${3 - selectedInterests.length} more interest${3 - selectedInterests.length !== 1 ? 's' : ''} and ${3 - selectedPurposes.length} more purpose${3 - selectedPurposes.length !== 1 ? 's' : ''}`}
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

export default Onboarding;
