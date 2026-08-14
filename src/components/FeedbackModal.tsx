import React, { useState } from 'react';
import { User } from '../types';
import FeedbackForm from './FeedbackForm';

interface FeedbackModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ user, isOpen, onClose }) => {
  const [isAnimating, setIsAnimating] = useState(false);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setIsAnimating(true);
      setTimeout(() => onClose(), 150);
    }
  };

  const handleClose = () => {
    setIsAnimating(true);
    setTimeout(() => onClose(), 150);
  };

  return (
    <div
      className={`fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 transition-opacity duration-150 ${
        isAnimating ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleBackdropClick}
    >
      <div
        className={`w-full max-w-lg transition-transform duration-150 ${
          isAnimating ? 'scale-95' : 'scale-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <FeedbackForm user={user} onClose={handleClose} />
      </div>
    </div>
  );
};

export default FeedbackModal;
