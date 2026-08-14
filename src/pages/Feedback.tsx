import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import FeedbackForm from '../components/FeedbackForm';

interface FeedbackProps {
  user: User;
}

const Feedback: React.FC<FeedbackProps> = ({ user }) => {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-2 text-gray-700 transition hover:bg-gray-100">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Help Shape NexusMind</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="max-w-lg mx-auto">
          <FeedbackForm user={user} onClose={handleClose} />
        </div>
      </div>
    </div>
  );
};

export default Feedback;
