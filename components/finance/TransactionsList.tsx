import React from 'react';
import { format, isPast, parseISO } from 'date-fns';
import { Transaction } from '../../App';
import { ReceiptIcon, EditIcon, ArrowUpCircleIcon, ArrowDownCircleIcon, RestoreIcon } from '../icons';

const DueDateInfo: React.FC<{ dueDate: string }> = ({ dueDate }) => {
    if (!dueDate) return null;

    try {
        const dueDateObj = parseISO(dueDate);
        const isOverdue = isPast(dueDateObj); 

        return (
            <span className={`font-semibold ${isOverdue ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
                • Due: {format(dueDateObj, 'd MMM')}
            </span>
        );
    } catch (e) {
        return null;
    }
};

interface TransactionsListProps {
    transactions: Transaction[];
    onEditTransaction: (transaction: Transaction) => void;
    limit?: number;
}

const TransactionsList: React.FC<TransactionsListProps> = ({ transactions, onEditTransaction, limit }) => {
    const sortedTransactions = [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const transactionsToShow = limit ? sortedTransactions.slice(0, limit) : sortedTransactions;

     const formatCurrency = (amount: number, type: 'Income' | 'Expense') => {
        const sign = type === 'Income' ? '+' : '-';
        const value = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
        return `${sign} ${value}`;
    };

    if (transactionsToShow.length === 0) {
        return (
            <div className="text-center py-4 text-slate-500 dark:text-slate-400">
                <ReceiptIcon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-sm font-semibold">No transactions recorded yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {transactionsToShow.map(t => (
                <div key={t.id} className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-md flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        {t.type === 'Income'
                            ? <ArrowUpCircleIcon className="w-9 h-9 text-green-500" />
                            : <ArrowDownCircleIcon className="w-9 h-9 text-red-500" />
                        }
                    </div>
                    <div className="flex-grow min-w-0">
                        <div className="flex items-center space-x-1.5">
                            {t.isRecurring && <RestoreIcon className="w-4 h-4 text-slate-400" title="Recurring expense"/>}
                            <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{t.title}</p>
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center flex-wrap">
                           <span>{t.category} • {format(new Date(t.date), 'd MMM')}</span>
                           {t.dueDate && <DueDateInfo dueDate={t.dueDate} />}
                        </div>
                    </div>
                    <p className={`font-bold text-base whitespace-nowrap ${t.type === 'Income' ? 'text-green-600' : 'text-slate-800 dark:text-slate-100'}`}>
                        {formatCurrency(t.amount, t.type)}
                    </p>
                    <button
                        onClick={() => onEditTransaction(t)}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                        aria-label={`Edit ${t.title}`}
                    >
                        <EditIcon className="w-5 h-5" />
                    </button>
                </div>
            ))}
        </div>
    );
};

export default TransactionsList;