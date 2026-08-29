import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from '../types';
import { useOffline } from '../hooks/useOffline';

interface BottomNavProps {
  isVisible: boolean;
  user?: User;
}

const BottomNav: React.FC<BottomNavProps> = ({ isVisible, user }) => {
  const location = useLocation();
  const isOffline = useOffline();

  const items = [
    { icon: 'fa-house', path: '/', label: 'Home', isMVP: true },
    { icon: 'fa-video', path: '/videos', label: 'Discover', isMVP: false },
    { icon: 'fa-store', path: '/marketplace', label: 'Exchange', isMVP: false },
    { icon: 'fa-users-viewfinder', path: '/groups', label: 'Communities', isMVP: false },
    { icon: 'fa-handshake', path: '/collaborate', label: 'Solve', isMVP: false },
  ];

  const handleItemClick = (item: any) => {
    if (isOffline) {
      alert('You are offline right now. This feature requires an internet connection. Please check your connection and try again.');
      return;
    }
    if (item.isMVP === false) {
      alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
    }
  };

  return (
    <>
      {/* Minimal Offline Banner - Only when offline */}
      {isOffline && (
        <div className="fixed bottom-16 left-0 right-0 z-[100] bg-gray-800 px-4 py-2 md:hidden">
          <div className="max-w-4xl mx-auto flex items-center justify-center">
            <span className="text-xs text-white">No internet connection</span>
          </div>
        </div>
      )}

      <nav className={`fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur md:hidden transition-all duration-300 ease-in-out ${isVisible ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'}`}>
        <div className="mx-auto flex h-16 max-w-[680px] items-center justify-around px-1 pb-[env(safe-area-inset-bottom)]">
          {items.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <div
                key={item.path}
                onClick={() => handleItemClick(item)}
                className={`nav-pill flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all duration-200 ease-out cursor-pointer ${
                  isActive ? 'text-[#1877F2]' : 'text-gray-500'
                }`}
                aria-label={item.label}
              >
                {item.isMVP === false ? (
                  <>
                    <i className={`fa-solid ${item.icon} text-xl`}></i>
                    <span className="truncate">{item.label}</span>
                  </>
                ) : (
                  <Link to={item.path} className="flex flex-col items-center justify-center gap-1 w-full h-full">
                    <i className={`fa-solid ${item.icon} text-xl`}></i>
                    <span className="truncate">{item.label}</span>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
