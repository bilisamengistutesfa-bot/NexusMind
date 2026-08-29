import React from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingCarousel from '../components/OnboardingCarousel';

const Welcome: React.FC = () => {
  const navigate = useNavigate();

  const handleCarouselComplete = () => {
    localStorage.setItem('nexus_onboarding_seen', 'true');
    navigate('/login');
  };

  return <OnboardingCarousel onComplete={handleCarouselComplete} />;
};

export default Welcome;
