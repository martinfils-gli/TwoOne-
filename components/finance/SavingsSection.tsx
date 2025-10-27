import React, { useMemo } from 'react';
import { SavingsGoal } from '../../App';
import DashboardCard from './DashboardCard';
import SavingsGoalCard from './SavingsGoalCard';

interface SavingsSectionProps {
    savingsGoals: SavingsGoal[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};

const SavingsSection: React.FC<SavingsSectionProps> = ({ savingsGoals }) => {
    
    const totalSaved = useMemo(() => {
        return savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
    }, [savingsGoals]);

    return (
        <div className="space-y-6">
            <div className="bg-sky-50 dark:bg-sky-900/30 p-4 rounded-2xl text-center border border-sky-200 dark:border-sky-800">
                <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">Total Amount Saved</p>
                <p className="text-3xl font-extrabold text-sky-600 dark:text-sky-300">{formatCurrency(totalSaved)}</p>
            </div>
            
            <DashboardCard title="Savings Goals">
                <div className="space-y-4">
                    {savingsGoals.length > 0 ? (
                        savingsGoals.map(goal => <SavingsGoalCard key={goal.id} goal={goal} />)
                    ) : (
                        <p className="text-center text-slate-500 dark:text-slate-400 py-4">No savings goals have been set up yet.</p>
                    )}
                </div>
            </DashboardCard>
        </div>
    );
};

export default SavingsSection;