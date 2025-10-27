import React, { useMemo } from 'react';
import { PersonalBankCore, DisasterSimulator, Transaction as CoreTransaction, Goal as CoreGoal, AuditReport } from '../../lib/PersonalBankCore';
import { ChartPieIcon, TrendingDownIcon, TrendingUpIcon } from '../icons';
import { Transaction, SavingsGoal } from '../../App';

// Helper to format currency
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

const AuditReportCard: React.FC<{ report: AuditReport }> = ({ report }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2"><ChartPieIcon className="w-5 h-5 text-sky-500" /> Audit Report</h3>
        <div className="text-center bg-slate-100 dark:bg-slate-700 p-3 rounded-lg">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Net Balance</p>
            <p className={`text-2xl font-extrabold ${report.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(report.netBalance)}
            </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-center">
             <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg">
                <p className="text-[11px] font-semibold text-green-800 dark:text-green-300">Income</p>
                <p className="text-base font-bold text-green-700 dark:text-green-200">{formatCurrency(report.totalIncome)}</p>
            </div>
             <div className="bg-red-100 dark:bg-red-900/50 p-2 rounded-lg">
                <p className="text-[11px] font-semibold text-red-800 dark:text-red-300">Expenses</p>
                <p className="text-base font-bold text-red-700 dark:text-red-200">{formatCurrency(report.totalExpenses)}</p>
            </div>
        </div>
        <div className="border-t border-slate-200 dark:border-slate-700 pt-3 space-y-2 text-xs">
            <div className="flex justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Savings Rate:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{report.savingsRate.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Top Spending:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{report.topSpendingCategory}</span>
            </div>
            <div className="flex justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Emergency Fund:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{report.emergencyFundStatus}</span>
            </div>
        </div>
    </div>
);

const DisasterForecastCard: React.FC<{ forecast: { month: number; balance: number; income: number; expenses: number }[] }> = ({ forecast }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl space-y-3">
        <h3 className="text-lg font-bold flex items-center gap-2"><TrendingDownIcon className="w-5 h-5 text-red-500" /> Disaster Forecast</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
            6-month simulation: 50% income drop, 25% expense rise.
        </p>
        <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
                <thead className="text-slate-500 dark:text-slate-400">
                    <tr>
                        <th className="py-1 px-1">Month</th>
                        <th className="py-1 px-1 text-right">Balance</th>
                    </tr>
                </thead>
                <tbody>
                    {forecast.map(item => (
                        <tr key={item.month} className="border-t border-slate-200 dark:border-slate-700">
                            <td className="py-1 px-1 font-medium">{item.month}</td>
                            <td className={`py-1 px-1 text-right font-bold ${item.balance > 0 ? 'text-slate-800 dark:text-slate-100' : 'text-red-500'}`}>{formatCurrency(item.balance)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);


interface FinancialOverviewProps {
    transactions: Transaction[];
    savingsGoals: SavingsGoal[];
}

const FinancialOverview: React.FC<FinancialOverviewProps> = ({ transactions, savingsGoals }) => {
    
    const coreSystem = useMemo(() => {
        const coreTransactions: CoreTransaction[] = transactions.map(t => ({
            id: String(t.id),
            type: t.type === 'Income' ? 'income' : 'expense',
            category: t.category,
            amount: t.amount,
            date: t.date,
        }));

        const emergencyFund = savingsGoals.find(g => g.category === 'Emergency Fund');
        const coreGoals: CoreGoal[] = emergencyFund ? [{
            id: 'g1',
            name: 'Emergency Fund',
            category: 'emergency',
            targetAmount: emergencyFund.goalAmount,
            currentAmount: emergencyFund.currentAmount
        }] : [];

        return new PersonalBankCore(coreTransactions, coreGoals);
    }, [transactions, savingsGoals]);

    const auditReport = useMemo(() => coreSystem.generateAudit(), [coreSystem]);
    const disasterForecast = useMemo(() => DisasterSimulator.simulate(coreSystem, 6, 0.5), [coreSystem]);
    
    return (
        <div className="space-y-4">
            <AuditReportCard report={auditReport} />
            <DisasterForecastCard forecast={disasterForecast} />
        </div>
    );
};

export default FinancialOverview;