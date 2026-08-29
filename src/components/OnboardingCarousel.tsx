import React, { useState } from 'react';

interface OnboardingSlide {
  title: string;
  subtitle: string;
  boldMessage: string;
  icon: string;
}

const slides: OnboardingSlide[] = [
  {
    title: "Welcome to NexusMind",
    subtitle: "Your journey to meaningful connections starts here",
    boldMessage: "Connect with like-minded people who share your passions",
    icon: "fa-solid fa-handshake"
  },
  {
    title: "Share & Grow Together",
    subtitle: "Post challenges and get solutions from the community",
    boldMessage: "Turn problems into opportunities with collective wisdom",
    icon: "fa-solid fa-lightbulb"
  },
  {
    title: "Real-time Conversations",
    subtitle: "Chat instantly with people who understand you",
    boldMessage: "Build genuine relationships through meaningful dialogue",
    icon: "fa-solid fa-comments"
  },
  {
    title: "Ready to Begin?",
    subtitle: "Select your interests to personalize your experience",
    boldMessage: "Your community is waiting for you",
    icon: "fa-solid fa-rocket"
  }
];

interface OnboardingCarouselProps {
  onComplete: () => void;
}

const OnboardingCarousel: React.FC<OnboardingCarouselProps> = ({ onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handleDotClick = (index: number) => {
    setCurrentSlide(index);
  };

  const slide = slides[currentSlide];
  const isLastSlide = currentSlide === slides.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-lg w-full">
        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'w-8 bg-blue-600' : 'w-2 bg-gray-300'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Slide Content */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 text-center">
          {/* Icon Placeholder */}
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
            <i className={`${slide.icon} text-5xl text-white`}></i>
          </div>

          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
            {slide.title}
          </h1>

          {/* Subtitle */}
          <p className="text-gray-600 mb-6">
            {slide.subtitle}
          </p>

          {/* Bold Key Message */}
          <p className="text-lg md:text-xl font-semibold text-blue-600 mb-8">
            {slide.boldMessage}
          </p>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={handleSkip}
              className="px-6 py-3 text-gray-600 font-medium hover:text-gray-800 transition-colors"
            >
              Skip
            </button>

            <button
              onClick={handleNext}
              className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
            >
              {isLastSlide ? 'Get Started' : 'Next'}
            </button>
          </div>
        </div>

        {/* Slide Counter */}
        <p className="text-center text-gray-500 text-sm mt-6">
          {currentSlide + 1} of {slides.length}
        </p>
      </div>
    </div>
  );
};

export default OnboardingCarousel;
