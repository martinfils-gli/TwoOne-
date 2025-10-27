import React, { useState, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Transaction, Budget } from '../App';
import { isSameMonth, parseISO } from 'date-fns';
import { SparklesIcon, LightBulbIcon } from './icons';

const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

interface FinancialAdvisorProps {
    transactions: Transaction[];
    budgets: Budget[];
}

const FinancialAdvisor: React.FC<FinancialAdvisorProps> = ({ transactions, budgets }) => {
    const [advice, setAdvice] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const financialSummary = useMemo(() => {
        const now = new Date();
        let totalIncome = 0;
        let totalExpenses = 0;
        const spendingByCategory = new Map<string, number>();

        transactions.forEach(t => {
            if (isSameMonth(parseISO(t.date), now)) {
                if (t.type === 'Income') {
                    totalIncome += t.amount;
                } else if (t.type === 'Expense') {
                    totalExpenses += t.amount;
                    const currentAmount = spendingByCategory.get(t.category) || 0;
                    spendingByCategory.set(t.category, currentAmount + t.amount);
                }
            }
        });

        const topSpending = Array.from(spendingByCategory.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([category, amount]) => `${category}: ${formatCurrency(amount)}`)
            .join(', ');

        const budgetStatus = budgets.map(b => {
            const spent = spendingByCategory.get(b.category) || 0;
            const status = spent > b.limit ? 'Over budget' : 'On track';
            return `${b.category} budget: ${formatCurrency(spent)} of ${formatCurrency(b.limit)} (${status})`;
        }).join('\n');

        return {
            totalIncome,
            totalExpenses,
            topSpending,
            budgetStatus
        };
    }, [transactions, budgets]);

    const getAdvice = async () => {
        setIsLoading(true);
        setError('');
        setAdvice('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            const prompt = `
You are a friendly and encouraging financial advisor bot named Oli. Based on the following financial summary for the current month, provide 3 actionable and concise tips for the user. Keep the tone helpful and positive. Format the tips as a numbered list.

Financial Summary:
- Total Income: ${formatCurrency(financialSummary.totalIncome)}
- Total Expenses: ${formatCurrency(financialSummary.totalExpenses)}
- Net Flow: ${formatCurrency(financialSummary.totalIncome - financialSummary.totalExpenses)}
- Top Spending Categories: ${financialSummary.topSpending || 'None'}
- Budget Status:
${financialSummary.budgetStatus || 'No budgets set.'}

Provide your advice now.
`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setAdvice(response.text);

        } catch (err) {
            console.error("Error fetching financial advice:", err);
            setError("Sorry, I couldn't fetch your financial advice right now. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-full">
                    <LightBulbIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">AI Financial Advisor</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Get personalized tips from Oli.</p>
                </div>
            </div>

            {advice && !isLoading && (
                <div className="prose prose-sm dark:prose-invert prose-p:my-1 prose-li:my-0.5 text-slate-700 dark:text-slate-300 whitespace-pre-wrap pl-2">
                     {advice.split('\n').filter(line => line.trim() !== '').map((line, index) => (
                        <p key={index} className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>{line.replace(/^\d+\.\s*/, '')}</span>
                        </p>
                    ))}
                </div>
            )}
            {isLoading && (
                 <div className="flex items-center justify-center py-4 space-x-2 text-sm font-semibold text-purple-600 dark:text-purple-400">
                    <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                    <span>Oli is thinking...</span>
                </div>
            )}
             {error && <p className="text-sm text-red-500">{error}</p>}
            
            <button
                onClick={getAdvice}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-fuchsia-600 to-purple-600 rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-wait"
            >
                <SparklesIcon className="w-5 h-5" />
                {advice ? 'Get New Tips' : 'Get Financial Tips'}
            </button>
        </div>
    );
};

export default FinancialAdvisor;
