import React from 'react';
import { Transaction, Budget } from '../../App';
import DashboardCard from './DashboardCard';
import CategorySpendingChart from './CategorySpendingChart';
import BudgetsList from './BudgetsList';
import TransactionsList from './TransactionsList';

interface ExpensesSectionProps {
    transactions: Transaction[];
    budgets: Budget[];
    onEditTransaction: (transaction: Transaction) => void;
    onEditBudget: (budget: Budget) => void;
}

const ExpensesSection: React.FC<ExpensesSectionProps> = ({ transactions, budgets, onEditTransaction, onEditBudget }) => {
    return (
        <div className="space-y-6">
            <DashboardCard title="Spending This Month">
                <CategorySpendingChart transactions={transactions} />
            </DashboardCard>
            <DashboardCard title="Budgets">
                <BudgetsList 
                    budgets={budgets} 
                    transactions={transactions} 
                    onEditBudget={onEditBudget}
                />
            </DashboardCard>
            <DashboardCard title="Recent Expenses">
                <TransactionsList 
                    transactions={transactions} 
                    onEditTransaction={onEditTransaction}
                />
            </DashboardCard>
        </div>
    );
};

export default ExpensesSection;