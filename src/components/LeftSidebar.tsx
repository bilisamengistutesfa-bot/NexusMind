
import React from 'react';
import { User } from '../types';
import { Link } from 'react-router-dom';

interface LeftSidebarProps {
  user: User;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({ user }) => {
  const items = [
    { icon: 'fa-user-group', label: 'Find Solvers', color: 'text-blue-500' },
    { icon: 'fa-puzzle-piece', label: 'My Challenges', color: 'text-purple-500' },
    { icon: 'fa-ranking-star', label: 'Expert Rankings', color: 'text-yellow-500' },
    { icon: 'fa-layer-group', label: 'Categories', color: 'text-green-500' },
    { icon: 'fa-handshake', label: 'Collaboration Hub', color: 'text-blue-400' },
    { icon: 'fa-box-archive', label: 'Solved Archive', color: 'text-gray-500' },
    { icon: 'fa-book-bookmark', label: 'Saved Methods', color: 'text-red-500' },
    { icon: 'fa-chart-line', label: 'Problem Analytics', color: 'text-blue-600' },
    { icon: 'fa-star', label: 'Success Stories', color: 'text-orange-500' },
    { icon: 'fa-coins', label: 'Funding/Grants', color: 'text-yellow-600' },
    { icon: 'fa-graduation-cap', label: 'Learning Resources', color: 'text-indigo-500' },
    { icon: 'fa-location-dot', label: 'Local Struggles', color: 'text-red-400' },
    { icon: 'fa-people-arrows', label: 'Mentorship', color: 'text-teal-500' },
    { icon: 'fa-lightbulb', label: 'Idea Incubator', color: 'text-yellow-400' },
    { icon: 'fa-circle-info', label: 'Help Center', color: 'text-blue-500' }
  ];

  const handleItemClick = () => {
    alert('Coming Soon — This feature is currently being developed and will be available in a future update.');
  };

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-full lg:max-w-[270px] lg:sticky lg:top-[76px] lg:h-[calc(100vh-76px)] lg:overflow-y-auto lg:pr-2">
      <div className="rounded-[26px] border border-slate-200/80 bg-white/80 p-3 shadow-[0_14px_30px_rgba(15,23,42,0.06)] backdrop-blur-sm">
        <Link to="/profile" className="mb-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 transition duration-200 hover:bg-slate-100">
          <img src={user.avatar} className="h-12 w-12 rounded-full object-cover ring-2 ring-blue-100" alt="User" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-800">{user.name}</p>
            <p className="text-xs text-slate-500">@{user.username || 'nexusmind'}</p>
          </div>
        </Link>

        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div
              key={idx}
              onClick={handleItemClick}
              className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-slate-700 transition hover:bg-slate-100 hover:shadow-sm"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xl ${item.color}`}>
                <i className={`fa-solid ${item.icon}`}></i>
              </div>
              <span className="text-sm font-semibold">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-slate-200 pt-4 text-[11px] leading-5 text-slate-500">
          <p>Privacy · Terms · Advertising · Cookies</p>
          <p>Connect.Solve.Grow © 2026</p>
        </div>
      </div>
    </aside>
  );
};

export default LeftSidebar;
