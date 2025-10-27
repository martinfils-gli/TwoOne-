import React, { useState, useMemo } from 'react';
import { Transaction, Budget, SavingsGoal, Preferences, TransactionCategory, FinanceTab } from '../../App';
import OverviewSection from './OverviewSection';
import ExpensesSection from './ExpensesSection';
import IncomeSection from './IncomeSection';
import SavingsSection from './SavingsSection';
import EditTransactionModal from './EditTransactionModal';
import EditBudgetModal from './EditBudgetModal';

interface FinanceSectionProps {
    activeSubTab: FinanceTab;
    transactions: Transaction[];
    onSaveTransaction: (transactionData: Omit<Transaction, 'id'> & { id?: number }) => void;
    onDeleteTransaction: (transactionId: number) => void;
    budgets: Budget[];
    onSaveBudget: (budgetData: Omit<Budget, 'id'> & { id?: number }) => void;
    onDeleteBudget: (budgetId: number) => void;
    savingsGoals: SavingsGoal[];
    expenseCategoryGroups: { [group: string]: string[] };
    incomeCategories: string[];
    onAddExpenseCategory: (category: string) => void;
    preferences: Preferences;
}

const FinanceSection: React.FC<FinanceSectionProps> = (props) => {
    const [isTransactionModalOpen, setTransactionModalOpen] = useState(false);
    const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
    const [isBudgetModalOpen, setBudgetModalOpen] = useState(false);
    const [budgetToEdit, setBudgetToEdit] = useState<Budget | null>(null);
    const [defaultTransactionType, setDefaultTransactionType] = useState<'Income' | 'Expense'>('Expense');

    const handleOpenTransactionModal = (transaction: Transaction | null = null, type: 'Income' | 'Expense' = 'Expense') => {
        setTransactionToEdit(transaction);
        setDefaultTransactionType(type);
        setTransactionModalOpen(true);
    };

    const handleOpenBudgetModal = (budget: Budget | null = null) => {
        setBudgetToEdit(budget);
        setBudgetModalOpen(true);
    };
    
    const renderActiveSection = () => {
        switch (props.activeSubTab) {
            case 'Overview':
                return <OverviewSection transactions={props.transactions} savingsGoals={props.savingsGoals} budgets={props.budgets} />;
            case 'Expenses':
                return <ExpensesSection 
                    transactions={props.transactions.filter(t => t.type === 'Expense')}
                    budgets={props.budgets}
                    onEditTransaction={(t) => handleOpenTransactionModal(t, 'Expense')}
                    onEditBudget={handleOpenBudgetModal}
                />;
            case 'Income':
                return <IncomeSection 
                    transactions={props.transactions.filter(t => t.type === 'Income')}
                    onEditTransaction={(t) => handleOpenTransactionModal(t, 'Income')}
                />;
            case 'Savings':
                return <SavingsSection savingsGoals={props.savingsGoals} />;
            default:
                return null;
        }
    };
    
    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
            <main>
                {renderActiveSection()}
            </main>
            <EditTransactionModal
                isOpen={isTransactionModalOpen}
                onClose={() => setTransactionModalOpen(false)}
                onSave={props.onSaveTransaction}
                onDelete={props.onDeleteTransaction}
                transactionToEdit={transactionToEdit}
                defaultType={defaultTransactionType}
                incomeCategories={props.incomeCategories}
                expenseCategoryGroups={props.expenseCategoryGroups}
            />
             <EditBudgetModal
                isOpen={isBudgetModalOpen}
                onClose={() => setBudgetModalOpen(false)}
                onSave={props.onSaveBudget}
                onDelete={props.onDeleteBudget}
                budgetToEdit={budgetToEdit}
                expenseCategoryGroups={props.expenseCategoryGroups}
                onAddExpenseCategory={props.onAddExpenseCategory}
            />
        </div>
    );
};

export default FinanceSection;