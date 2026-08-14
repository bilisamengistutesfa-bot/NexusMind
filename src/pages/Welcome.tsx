import React from 'react';
import { useNavigate } from 'react-router-dom';

const Welcome: React.FC = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    localStorage.setItem('nexus_onboarding_seen', 'true');
    navigate('/demo-feed');
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-3xl">
        <h1 className="text-4xl font-bold text-green-600 mb-8 text-center">
          Welcome to NexusMind
        </h1>
        <div className="text-gray-800 text-lg leading-relaxed space-y-4">
          <p>
            Today, you are not just creating an account.
          </p>
          <p>
            You are entering a place where human experiences become knowledge, where questions find answers, and where people from every corner of the world come together to help each other grow.
          </p>
          <p>
            This is the first step of our journey. This is our first MVP, but our dream is much bigger.
          </p>
          <p>
            We imagine a world where no one has to face a difficult journey alone.
          </p>
          <p>
            Because behind every question, there is a person.
          </p>
          <p>
            A person with a dream.
            A person trying something new.
            A person searching for guidance.
            A person who simply needs someone who has already walked that road.
          </p>
          <p>
            Somewhere in the world today, someone is starting a business and wondering, "Am I making the right choice?"
          </p>
          <p>
            Someone is learning a new skill and thinking, "Can I really do this?"
          </p>
          <p>
            Someone is facing a moment of uncertainty and looking for a little direction.
          </p>
          <p>
            And somewhere else, there is a person who has already experienced that journey — someone whose knowledge, story, or advice could become the light that helps another person move forward.
          </p>
          <p>
            That is the heart of NexusMind.
          </p>
          <p>
            Imagine a young entrepreneur sharing their first steps. They are unsure, they have questions, and they are searching for guidance.
          </p>
          <p>
            Then someone who has been through that journey responds:
          </p>
          <p className="italic text-gray-700">
            "I was once where you are now. Keep learning. Keep moving forward. Your journey is just beginning."
          </p>
          <p>
            Sometimes, one experience shared at the right moment can change someone's future.
          </p>
          <p>
            And the beauty is that this knowledge does not disappear.
          </p>
          <p>
            One person's story can inspire thousands.
            One answer can become a guide for many.
            One lesson learned can help people around the world.
          </p>
          <p>
            NexusMind is a place where people do not need to pretend they have everything figured out.
          </p>
          <p>
            It is a place where we learn together.
            Where we share honestly.
            Where we celebrate growth.
            Where every person has something valuable inside them.
          </p>
          <p>
            Your experiences matter.
            Your ideas matter.
            Your journey matters.
          </p>
          <p>
            Because something you learned today could become the answer someone has been searching for tomorrow.
          </p>
          <p>
            NexusMind is more than a platform.
          </p>
          <p>
            It is a global classroom built by humanity itself — a place where everyone can learn, everyone can teach, and everyone can make an impact.
          </p>
          <p>
            Welcome to NexusMind.
          </p>
          <p>
            Your knowledge can help someone.
            Your story can inspire someone.
            Together, we can solve, grow, and build the future.
          </p>
        </div>
        <div className="mt-12 text-center">
          <button
            onClick={handleGetStarted}
            className="bg-green-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
