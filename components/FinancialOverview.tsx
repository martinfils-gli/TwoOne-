import React, { useMemo } from 'react';
import { PersonalBankCore, DisasterSimulator, Transaction as CoreTransaction, Goal as CoreGoal, AuditReport } from '../lib/PersonalBankCore';
import { ChartPieIcon, TrendingDownIcon, TrendingUpIcon } from './icons';
import { Transaction, SavingsGoal } from '../App';

// Helper to format currency
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

const AuditReportCard: React.FC<{ report: AuditReport }> = ({ report }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2"><ChartPieIcon className="w-6 h-6 text-purple-500" /> Audit Report</h2>
        <div className="text-center bg-slate-100 dark:bg-slate-700 p-4 rounded-xl">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Net Balance</p>
            <p className={`text-3xl font-extrabold ${report.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(report.netBalance)}
            </p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center">
             <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-xl">
                <p className="text-xs font-semibold text-green-800 dark:text-green-300">Income</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-200">{formatCurrency(report.totalIncome)}</p>
            </div>
             <div className="bg-red-100 dark:bg-red-900/50 p-3 rounded-xl">
                <p className="text-xs font-semibold text-red-800 dark:text-red-300">Expenses</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-200">{formatCurrency(report.totalExpenses)}</p>
            </div>
        </div>
        <div className="border-t border-slate-200 dark:border-slate-700 pt-4 space-y-3 text-sm">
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
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2"><TrendingDownIcon className="w-6 h-6 text-red-500" /> Disaster Forecast</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
            Simulation based on a 50% income reduction and 25% expense increase over 6 months.
        </p>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase">
                    <tr>
                        <th className="py-2 px-2">Month</th>
                        <th className="py-2 px-2 text-right">Balance</th>
                    </tr>
                </thead>
                <tbody>
                    {forecast.map(item => (
                        <tr key={item.month} className="border-b border-slate-200 dark:border-slate-700">
                            <td className="py-2 px-2 font-medium">{item.month}</td>
                            <td className={`py-2 px-2 text-right font-bold ${item.balance > 0 ? 'text-slate-800 dark:text-slate-100' : 'text-red-500'}`}>{formatCurrency(item.balance)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const RecoveryPlanCard: React.FC<{ plan: { month: number; saveThisMonth: number }[] }> = ({ plan }) => (
     <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2"><TrendingUpIcon className="w-6 h-6 text-green-500" /> Recovery Plan</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
            A 12-month plan to reach a target savings goal of {formatCurrency(5000)}.
        </p>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase">
                    <tr>
                        <th className="py-2 px-2">Month</th>
                        <th className="py-2 px-2 text-right">To Save</th>
                    </tr>
                </thead>
                <tbody>
                    {plan.map(item => (
                        <tr key={item.month} className="border-b border-slate-200 dark:border-slate-700">
                            <td className="py-2 px-2 font-medium">{item.month}</td>
                            <td className="py-2 px-2 text-right font-bold text-green-600">{formatCurrency(item.saveThisMonth)}</td>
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
    const recoveryPlan = useMemo(() => DisasterSimulator.recoveryPlan(coreSystem, 5000, 12), [coreSystem]);
    
    return (
        <div className="space-y-6">
            <AuditReportCard report={auditReport} />
            <DisasterForecastCard forecast={disasterForecast} />
            <RecoveryPlanCard plan={recoveryPlan} />
        </div>
    );
};

export default FinancialOverview;