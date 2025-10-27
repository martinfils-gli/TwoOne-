import React from 'react';
import { HomeIcon, LiveIcon, FinanceIcon, CardsIcon, ChatIcon } from './icons';

interface NavItemProps {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    badge?: number;
    onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, badge, onClick }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center space-y-1 w-1/5 transition-colors duration-200 relative h-full pt-1 ${active ? 'text-sky-500 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}>
        <div className="relative">
            {icon}
             {badge ? (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 rounded-full z-20">
                    {badge > 9 ? '9+' : badge}
                </span>
            ) : null}
        </div>
        <span className={`text-xs font-bold`}>{label}</span>
    </button>
);


interface BottomNavProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    liveEventsCount: number;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, liveEventsCount }) => {
    const navItems = [
        { label: 'Home', icon: <HomeIcon className="w-6 h-6" /> },
        { label: 'Schedule', icon: <LiveIcon className="w-6 h-6" />, badge: liveEventsCount },
        { label: 'Finance', icon: <FinanceIcon className="w-6 h-6" /> },
        { label: 'Games', icon: <CardsIcon className="w-6 h-6" /> },
        { label: 'Chat', icon: <ChatIcon className="w-6 h-6" /> },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white dark:bg-slate-950 flex items-start justify-around h-20 border-t border-slate-200 dark:border-slate-800 z-30">
            {navItems.map(item => (
                <NavItem 
                    key={item.label}
                    icon={item.icon}
                    label={item.label}
                    active={activeTab === item.label}
                    badge={item.badge}
                    onClick={() => setActiveTab(item.label)}
                />
            ))}
        </nav>
    );
};

export default BottomNav;
