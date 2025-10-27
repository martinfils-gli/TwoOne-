import React from 'react';
import { SavingsGoal, SavingsCategory } from '../../App';
import { ShieldIcon, TrendingUpIcon, AirplaneIcon, EducationIcon } from '../icons';

const SavingsCategoryIcon: React.FC<{ category: SavingsCategory; className?: string }> = ({ category, className }) => {
    const icons: Record<SavingsCategory, React.ReactNode> = {
        'Emergency Fund': <ShieldIcon className={className} />,
        'Retirement': <TrendingUpIcon className={className} />,
        'Travel': <AirplaneIcon className={className} />,
        'Education': <EducationIcon className={className} />,
    };
    return <>{icons[category]}</>;
};

const getCategoryStyles = (category: SavingsCategory): { bg: string; text: string; progress: string; } => {
    switch (category) {
        case 'Emergency Fund': return { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-800 dark:text-blue-200', progress: 'bg-blue-500' };
        case 'Retirement': return { bg: 'bg-indigo-100 dark:bg-indigo-900/50', text: 'text-indigo-800 dark:text-indigo-200', progress: 'bg-indigo-500' };
        case 'Travel': return { bg: 'bg-teal-100 dark:bg-teal-900/50', text: 'text-teal-800 dark:text-teal-200', progress: 'bg-teal-500' };
        case 'Education': return { bg: 'bg-purple-100 dark:bg-purple-900/50', text: 'text-purple-800 dark:text-purple-200', progress: 'bg-purple-500' };
        default: return { bg: 'bg-slate-100 dark:bg-slate-700', text: 'text-slate-800 dark:text-slate-200', progress: 'bg-slate-500' };
    }
};

interface SavingsGoalCardProps {
    goal: SavingsGoal;
}

const SavingsGoalCard: React.FC<SavingsGoalCardProps> = ({ goal }) => {
    const { category, currentAmount, goalAmount } = goal;
    const progress = goalAmount > 0 ? (currentAmount / goalAmount) * 100 : 0;
    const styles = getCategoryStyles(category);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg border border-slate-200/60 dark:border-slate-700 space-y-3">
            <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${styles.bg}`}>
                    <SavingsCategoryIcon category={category} className={`w-6 h-6 ${styles.text}`} />
                </div>
                <div>
                    <h4 className={`font-bold text-lg ${styles.text}`}>{category}</h4>
                    {goal.description && <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{goal.description}</p>}
                </div>
            </div>

            <div className="space-y-1">
                <div className="flex justify-between items-baseline text-sm font-semibold">
                    <span className="text-slate-600 dark:text-slate-400">Progress</span>
                    <span className="text-slate-800 dark:text-slate-200">{`${formatCurrency(currentAmount)} / ${formatCurrency(goalAmount)}`}</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                    <div className={`${styles.progress} h-2.5 rounded-full transition-all duration-700 ease-out`} style={{ width: `${progress}%` }}></div>
                </div>
            </div>
        </div>
    );
};

export default SavingsGoalCard;