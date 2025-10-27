import React from 'react';
import { ChartPieIcon, BanknotesIcon, ArrowTrendingUpIcon, PiggyBankIcon } from '../icons';

type FinanceTab = 'Overview' | 'Expenses' | 'Income' | 'Savings';

interface FinanceSubNavProps {
    activeTab: FinanceTab;
    setActiveTab: (tab: FinanceTab) => void;
}

const NavItem: React.FC<{ 
    label: string; 
    icon: React.ReactNode;
    active: boolean; 
    onClick: () => void; 
}> = ({ label, icon, active, onClick }) => (
  <button 
    onClick={onClick} 
    className={`flex-1 flex flex-col items-center justify-center space-y-1 p-2 rounded-xl transition-all duration-300 transform ${
      active 
        ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow-sm' 
        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`}
  >
    {icon}
    <span className="text-xs font-bold">{label}</span>
  </button>
);

const FinanceSubNav: React.FC<FinanceSubNavProps> = ({ activeTab, setActiveTab }) => {
    const navItems: { label: FinanceTab, icon: React.ReactNode }[] = [
        { label: 'Overview', icon: <ChartPieIcon className="w-6 h-6" /> },
        { label: 'Expenses', icon: <BanknotesIcon className="w-6 h-6" /> },
        { label: 'Income', icon: <ArrowTrendingUpIcon className="w-6 h-6" /> },
        { label: 'Savings', icon: <PiggyBankIcon className="w-6 h-6" /> },
    ];

    return (
        <nav className="sticky top-16 z-10 h-20 px-4 flex items-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
            <div className="w-full flex items-stretch justify-around space-x-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl h-full">
                {navItems.map(item => (
                    <NavItem 
                        key={item.label}
                        label={item.label} 
                        icon={item.icon}
                        active={activeTab === item.label}
                        onClick={() => setActiveTab(item.label)} 
                    />
                ))}
            </div>
        </nav>
    );
};

export default FinanceSubNav;
