import React, { useMemo } from 'react';
import { isSameMonth, parseISO } from 'date-fns';
import { Transaction } from '../../App';
import DashboardCard from './DashboardCard';
import TransactionsList from './TransactionsList';

interface IncomeSectionProps {
    transactions: Transaction[];
    onEditTransaction: (transaction: Transaction) => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};

const IncomeSection: React.FC<IncomeSectionProps> = ({ transactions, onEditTransaction }) => {
    
    const totalIncomeThisMonth = useMemo(() => {
        const now = new Date();
        return transactions.reduce((sum, t) => {
            if (isSameMonth(parseISO(t.date), now)) {
                return sum + t.amount;
            }
            return sum;
        }, 0);
    }, [transactions]);

    return (
        <div className="space-y-6">
            <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-2xl text-center border border-green-200 dark:border-green-800">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">Total Income This Month</p>
                <p className="text-3xl font-extrabold text-green-600 dark:text-green-300">{formatCurrency(totalIncomeThisMonth)}</p>
            </div>

            <DashboardCard title="All Income Transactions">
                <TransactionsList 
                    transactions={transactions}
                    onEditTransaction={onEditTransaction}
                />
            </DashboardCard>
        </div>
    );
};

export default IncomeSection;