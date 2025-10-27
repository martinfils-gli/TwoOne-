import React from 'react';
import { SearchIcon, GiftIcon, GlobeIcon } from '../icons';

const NavItem: React.FC<{ icon?: React.ReactNode; label: string; active?: boolean; onClick: () => void; }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick} 
    className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-300 ${
      active 
        ? 'bg-sky-500 text-white shadow-md' 
        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);


interface SubHeaderNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const SubHeaderNav: React.FC<SubHeaderNavProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { label: 'Thou' },
    { label: 'Booster', icon: <GiftIcon className="w-5 h-5" /> },
    { label: 'Data', icon: <GlobeIcon className="w-5 h-5" /> },
  ];

  return (
    <nav className="sticky top-16 z-10 bg-slate-100 dark:bg-slate-800 h-16 px-3 flex items-center justify-between space-x-3 overflow-x-auto scrollbar-hide border-b border-slate-200 dark:border-slate-700">
        <button className="bg-white dark:bg-slate-700 p-3 rounded-full transition-colors text-slate-500 dark:text-slate-400">
            <SearchIcon className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 bg-slate-200 dark:bg-slate-900 p-1 rounded-full">
            {navItems.map(({ label, icon }) => (
                <NavItem 
                    key={label}
                    icon={icon} 
                    label={label} 
                    active={activeTab === label}
                    onClick={() => setActiveTab(label)} 
                />
            ))}
        </div>
    </nav>
  );
};

export default SubHeaderNav;
