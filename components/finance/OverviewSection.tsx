import React from 'react';
import { Transaction, SavingsGoal, Budget } from '../../App';
import FinancialOverview from './FinancialOverview';
import DashboardCard from './DashboardCard';

interface OverviewSectionProps {
    transactions: Transaction[];
    savingsGoals: SavingsGoal[];
    budgets: Budget[];
}

const OverviewSection: React.FC<OverviewSectionProps> = ({ transactions, savingsGoals, budgets }) => {
    return (
        <div className="space-y-6">
            <DashboardCard title="Financial Health Report">
                <FinancialOverview transactions={transactions} savingsGoals={savingsGoals} />
            </DashboardCard>
        </div>
    );
};

export default OverviewSection;