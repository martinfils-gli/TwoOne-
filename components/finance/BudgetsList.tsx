import React, { useMemo } from 'react';
import { isSameMonth, parseISO } from 'date-fns';
import { Transaction, Budget, TransactionCategory } from '../../App';
import { PiggyBankIcon, EditIcon, TrendingUpIcon, TrendingDownIcon } from '../icons';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};

const getCategoryColor = (progress: number) => {
    if (progress > 100) return 'bg-red-500';
    if (progress > 85) return 'bg-yellow-500';
    return 'bg-green-500';
};

interface BudgetCardProps {
    budget: Budget;
    spent: number;
    onEdit: () => void;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ budget, spent, onEdit }) => {
    const { category, limit } = budget;
    const progress = limit > 0 ? (spent / limit) * 100 : 0;
    const remaining = limit - spent;

    // Enhanced calculations for daily average and pacing
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysPassed = now.getDate();
    const daysLeft = daysInMonth - daysPassed;
    const dailyBudget = limit / daysInMonth;
    const currentDailyAverage = daysPassed > 0 ? spent / daysPassed : 0;
    const isOverspendingDaily = currentDailyAverage > dailyBudget;
    
    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-lg border border-slate-200/60 dark:border-slate-700 space-y-5">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{category}</h3>
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                        {formatCurrency(spent)} spent of {formatCurrency(limit)}
                    </p>
                </div>
                 <button 
                    onClick={onEdit}
                    className="p-2 text-slate-500 dark:text-slate-400 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                    aria-label={`Edit ${category} budget`}
                >
                    <EditIcon className="w-5 h-5" />
                </button>
            </div>
            <div className="space-y-2">
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
                    <div 
                        className={`h-3 rounded-full transition-all duration-700 ease-out ${getCategoryColor(progress)}`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                </div>
                <div className="flex justify-between items-baseline text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">
                        {progress > 100 ? `${formatCurrency(Math.abs(remaining))} over budget` : `${formatCurrency(remaining)} remaining`}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{Math.round(progress)}%</span>
                </div>
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs font-medium text-slate-600 dark:text-slate-400">
                <div className="flex flex-col text-center">
                    <span className="font-semibold text-slate-500 dark:text-slate-500">Daily Avg.</span>
                    <div className="flex items-center gap-1">
                        <span className={`font-bold ${isOverspendingDaily ? 'text-red-500' : 'text-green-600'}`}>
                            {formatCurrency(currentDailyAverage)}
                        </span>
                        {isOverspendingDaily ? <TrendingUpIcon className="w-3 h-3 text-red-500"/> : <TrendingDownIcon className="w-3 h-3 text-green-600"/>}
                    </div>
                </div>
                <div className="h-8 w-px bg-slate-200 dark:bg-slate-700"></div>
                <div className="flex flex-col text-center">
                    <span className="font-semibold text-slate-500 dark:text-slate-500">Target Daily</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{formatCurrency(dailyBudget)}</span>
                </div>
                <div className="h-8 w-px bg-slate-200 dark:border-slate-700"></div>
                <div className="flex flex-col text-center">
                    <span className="font-semibold text-slate-500 dark:text-slate-500">Days Left</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{daysLeft}</span>
                </div>
            </div>
        </div>
    );
};

interface BudgetsListProps {
    budgets: Budget[];
    transactions: Transaction[];
    onEditBudget: (budget: Budget) => void;
    limit?: number;
}

const BudgetsList: React.FC<BudgetsListProps> = ({ budgets, transactions, onEditBudget, limit }) => {
    const monthlySpending = useMemo(() => {
        const now = new Date();
        const spendingMap = new Map<TransactionCategory, number>();
        
        transactions.forEach(t => {
            if (t.type === 'Expense' && isSameMonth(parseISO(t.date), now)) {
                const currentSpent = spendingMap.get(t.category) || 0;
                spendingMap.set(t.category, currentSpent + t.amount);
            }
        });
        
        return spendingMap;
    }, [transactions]);

    const budgetsToShow = limit ? budgets.slice(0, limit) : budgets;
    
    if (budgetsToShow.length === 0) {
        return (
             <div className="text-center py-4 text-slate-500 dark:text-slate-400">
                <PiggyBankIcon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-sm font-semibold">No budgets set.</p>
                <p className="text-xs mt-1">Add a budget from the 'All Budgets' screen.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
            {budgetsToShow.map(budget => (
                <BudgetCard 
                    key={budget.id}
                    budget={budget}
                    spent={monthlySpending.get(budget.category) || 0}
                    onEdit={() => onEditBudget(budget)}
                />
            ))}
        </div>
    );
};

export default BudgetsList;