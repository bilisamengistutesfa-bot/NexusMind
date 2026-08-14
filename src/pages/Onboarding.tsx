import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INTEREST_CATEGORIES, INTERESTS, PURPOSES } from '../constants/interests';
import { auth } from '../firebase';

interface OnboardingProps {
  onComplete?: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const navigate = useNavigate();
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedPurpose, setSelectedPurpose] = useState<string | null>(null);

  const toggleInterest = (interestId: string) => {
    if (selectedInterests.includes(interestId)) {
      setSelectedInterests(selectedInterests.filter(id => id !== interestId));
    } else {
      setSelectedInterests([...selectedInterests, interestId]);
    }
  };

  const handleComplete = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userData = JSON.parse(localStorage.getItem('nexus_current_user') || '{}');
        userData.interests = selectedInterests;
        userData.purpose = selectedPurpose;
        localStorage.setItem('nexus_current_user', JSON.stringify(userData));
        localStorage.setItem('nexus_user_interests', JSON.stringify(selectedInterests));
        localStorage.setItem('nexus_user_purpose', selectedPurpose || '');
        localStorage.setItem('nexus_onboarding_complete', 'true');
        localStorage.setItem(`nexus_onboarding_complete_${user.uid}`, 'true');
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
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select your interests</h2>
          
          <div className="space-y-6">
            {INTEREST_CATEGORIES.map((category) => {
              const categoryInterests = INTERESTS.filter(i => i.category === category);
              
              return (
                <div key={category}>
                  <h3 className="text-lg font-medium text-gray-800 mb-3">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {categoryInterests.map((interest) => {
                      const isSelected = selectedInterests.includes(interest.id);
                      return (
                        <button
                          key={interest.id}
                          onClick={() => toggleInterest(interest.id)}
                          className={`
                            px-4 py-2 rounded-full text-sm font-medium transition-all
                            ${isSelected 
                              ? 'bg-green-600 text-white' 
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
          <h2 className="text-xl font-semibold text-gray-900 mb-4">What brings you to NexusMind?</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PURPOSES.map((purpose) => {
              const isSelected = selectedPurpose === purpose.id;
              return (
                <button
                  key={purpose.id}
                  onClick={() => setSelectedPurpose(purpose.id)}
                  className={`
                    p-4 rounded-xl text-center transition-all
                    ${isSelected 
                      ? 'bg-green-600 text-white' 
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
            className="bg-green-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
