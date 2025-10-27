import React from 'react';

interface DashboardCardProps {
    title: string;
    children: React.ReactNode;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, children }) => {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
            <header className="p-4 border-b border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{title}</h3>
            </header>
            <div className="p-4">
                {children}
            </div>
        </div>
    );
};

export default DashboardCard;