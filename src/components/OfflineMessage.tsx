import React from 'react';

interface OfflineMessageProps {
  onClose?: () => void;
}

const OfflineMessage: React.FC<OfflineMessageProps> = ({ onClose }) => {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-slate-50 border border-slate-200 rounded-xl shadow-lg px-6 py-4 max-w-md mx-4">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
            <i className="fa-solid fa-cloud text-slate-500 text-lg"></i>
          </div>
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-800 text-base">No internet connection</h3>
          <p className="text-slate-600 text-sm mt-1">
            Please check your internet connection. Some features may be limited until you reconnect.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default OfflineMessage;
