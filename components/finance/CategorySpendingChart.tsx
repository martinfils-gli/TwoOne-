import React, { useMemo } from 'react';
import { isSameMonth, parseISO } from 'date-fns';
import { Transaction } from '../../App';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

const colors = [
    'bg-sky-500',
    'bg-blue-500',
    'bg-indigo-500',
    'bg-purple-500',
    'bg-pink-500',
];

interface CategorySpendingChartProps {
    transactions: Transaction[];
}

const CategorySpendingChart: React.FC<CategorySpendingChartProps> = ({ transactions }) => {
    const spendingData = useMemo(() => {
        const now = new Date();
        const categoryMap = new Map<string, number>();

        transactions.forEach(t => {
            if (t.type === 'Expense' && isSameMonth(parseISO(t.date), now)) {
                const currentAmount = categoryMap.get(t.category) || 0;
                categoryMap.set(t.category, currentAmount + t.amount);
            }
        });

        return Array.from(categoryMap.entries())
            .map(([category, amount]) => ({ category, amount }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);
    }, [transactions]);

    const maxAmount = useMemo(() => {
        return Math.max(...spendingData.map(d => d.amount), 0);
    }, [spendingData]);
    
    if (spendingData.length === 0) {
        return (
            <div className="text-center py-4 text-slate-500 dark:text-slate-400">
                <p className="text-sm font-semibold">No spending this month to display.</p>
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {spendingData.map((item, index) => {
                const widthPercentage = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
                return (
                    <div key={item.category} className="space-y-1.5">
                        <div className="flex justify-between items-baseline text-sm">
                            <span className="font-bold text-slate-700 dark:text-slate-200">{item.category}</span>
                            <span className="font-semibold text-slate-500 dark:text-slate-400">{formatCurrency(item.amount)}</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                            <div
                                className={`h-2.5 rounded-full ${colors[index % colors.length]}`}
                                style={{ width: `${widthPercentage}%` }}
                            ></div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default CategorySpendingChart;
