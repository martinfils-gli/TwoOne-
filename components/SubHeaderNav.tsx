import React from 'react';
import { SearchIcon, WandIcon, GiftIcon, GlobeIcon } from './icons';

const NavItem: React.FC<{ icon?: React.ReactNode; label: string; active?: boolean; onClick: () => void; }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick} 
    className={`flex items-center space-x-2 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 transform ${
      active 
        ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-lg shadow-purple-500/30' 
        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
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
    { label: 'For You' },
    { label: 'Promotions', icon: <GiftIcon className="w-5 h-5" /> },
    { label: 'Statistics', icon: <GlobeIcon className="w-5 h-5" /> },
  ];

  return (
    <nav className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10 p-3 flex items-center justify-between space-x-3 overflow-x-auto scrollbar-hide">
        <button className="bg-white dark:bg-slate-700 p-3 rounded-2xl transition-all duration-300 transform text-slate-700 dark:text-slate-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5">
            <SearchIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center space-x-2">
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