import React from 'react';
import { ChevronRightIcon } from './icons';
import { Preferences, Transaction } from '../App';
import { isSameMonth, parseISO } from 'date-fns';

interface SpendingData {
    label: string;
    amount: number;
}

interface SpendingListProps {
    data: SpendingData[];
    currency: Preferences['currency'];
    onEditTransaction: (transaction: Transaction | null) => void;
    transactions: Transaction[];
    onOpenModal: () => void;
}

const SpendingList: React.FC<SpendingListProps> = ({ data, currency, onEditTransaction, transactions, onOpenModal }) => {
    
    const formatCurrencyDisplay = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'decimal',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(value);
    }
    
    const handleCategoryClick = (categoryLabel: string) => {
        const now = new Date();
        const latestTransactionInCategory = transactions
            .filter(t => t.category === categoryLabel && t.type === 'Expense' && isSameMonth(parseISO(t.date), now))
            .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())[0];
        
        if (latestTransactionInCategory) {
            onEditTransaction(latestTransactionInCategory);
            onOpenModal();
        }
    };

    if (data.length === 0) {
        return (
             <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">SPENDING THIS MONTH</h3>
                <p className="text-slate-400">No expenses recorded yet.</p>
            </div>
        )
    }

    return (
        <div className="h-full">
            <h3 className="px-4 py-2 text-sm font-semibold text-slate-500 dark:text-slate-400">SPENDING THIS MONTH</h3>
            <ul className="space-y-1">
                {data.map(item => (
                    <li 
                        key={item.label} 
                        className="flex items-center justify-between p-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                        onClick={() => handleCategoryClick(item.label)}
                        role="button"
                        tabIndex={0}
                        onKeyPress={(e) => e.key === 'Enter' && handleCategoryClick(item.label)}
                        aria-label={`View transactions for ${item.label}`}
                    >
                        <div>
                            <p className="font-bold text-slate-900 dark:text-slate-100 text-lg">{formatCurrencyDisplay(item.amount)}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{item.label}</p>
                        </div>
                        <ChevronRightIcon className="w-6 h-6 text-slate-400 dark:text-slate-500" />
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default SpendingList;
