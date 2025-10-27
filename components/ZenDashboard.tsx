import React, { useMemo } from 'react';
import { Account, Transaction, Preferences } from '../App';
import { BellIcon, PersonIcon, ChevronUpIcon, PlusIcon, ExchangeIcon, ArrowUpRightIcon } from './icons';
import { format, parseISO } from 'date-fns';

const conversionRatesToUSD = {
    'USD': 1.0,
    'EUR': 1.08,
    'GBP': 1.25,
    'JPY': 0.0067,
    'PLN': 0.25,
};

const formatCurrency = (value: number, currency: string, fractions = 2) => {
    return new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: fractions,
        maximumFractionDigits: fractions,
    }).format(value);
};

interface ZenDashboardProps {
    accounts: Account[];
    onSelectAccount: (account: Account) => void;
    primaryCurrency: Preferences['currency'];
    transactions: Transaction[];
}

const ZenDashboard: React.FC<ZenDashboardProps> = ({ accounts, onSelectAccount, primaryCurrency, transactions }) => {

    const totalBalance = useMemo(() => {
        const totalInUSD = accounts.reduce((sum, account) => {
            return sum + account.balance * (conversionRatesToUSD[account.currency] || 0);
        }, 0);
        const preferredRateFromUSD = 1 / (conversionRatesToUSD[primaryCurrency] || 1);
        return totalInUSD * preferredRateFromUSD;
    }, [accounts, primaryCurrency]);
    
    const recentTransactions = [...transactions]
        .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())
        .slice(0, 3);

    return (
        <div className="flex flex-col h-full p-4 pt-6 space-y-8">
            {/* Header */}
            <header className="flex justify-between items-center">
                <button className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                    <PersonIcon className="w-6 h-6" />
                </button>
                <div className="flex items-center space-x-2">
                    {/* Placeholder dots for slider */}
                    <div className="flex space-x-1.5">
                        <span className="block w-2 h-2 bg-zinc-500 rounded-full"></span>
                        <span className="block w-2 h-2 bg-white rounded-full"></span>
                        <span className="block w-2 h-2 bg-zinc-500 rounded-full"></span>
                        <span className="block w-2 h-2 bg-zinc-500 rounded-full"></span>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <button className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                       <BellIcon className="w-6 h-6" />
                    </button>
                </div>
            </header>

            {/* Balance and Accounts */}
            <main className="flex-grow flex flex-col items-center justify-center space-y-6">
                <div className="text-center">
                    <p className="text-zinc-400 font-semibold text-sm">Total balance in {primaryCurrency}</p>
                    <p className="text-4xl font-bold mt-1">~{formatCurrency(totalBalance, primaryCurrency)}</p>
                </div>
                
                {/* Account Bubbles */}
                <div className="relative w-64 h-64 flex items-center justify-center">
                    {accounts.map((account, index) => {
                        const angle = (index / accounts.length) * 2 * Math.PI;
                        const radius = 90;
                        const x = Math.cos(angle) * radius;
                        const y = Math.sin(angle) * radius;
                        return (
                            <button 
                                key={account.currency} 
                                onClick={() => onSelectAccount(account)}
                                className="absolute w-20 h-20 bg-zinc-900 border-2 border-zinc-700 rounded-full flex flex-col items-center justify-center transition-transform hover:scale-110 hover:border-white"
                                style={{ transform: `translate(${x}px, ${y}px)` }}
                                aria-label={`View ${account.currency} account`}
                            >
                                <span className="text-xs font-bold text-zinc-400">{account.currency}</span>
                                <span className="text-sm font-semibold">{formatCurrency(account.balance, account.currency, 0)}</span>
                            </button>
                        );
                    })}
                     <div className="w-24 h-24 bg-zinc-800 border-2 border-zinc-700 rounded-full flex items-center justify-center">
                        <span className="font-bold text-lg">...</span>
                    </div>
                </div>
            </main>

            {/* Transaction History Footer */}
            <footer className="flex-shrink-0">
                <div className="bg-zinc-800 rounded-2xl p-4 space-y-4">
                    <div className="flex justify-between items-center text-sm font-semibold">
                        <span>Transaction history</span>
                        <ChevronUpIcon className="w-5 h-5" />
                    </div>
                    {recentTransactions.map(t => (
                        <div key={t.id} className="flex items-center justify-between">
                            <div>
                                <p className="font-bold">{t.title}</p>
                                <p className="text-xs text-zinc-400">{format(parseISO(t.date), 'dd MMM')}</p>
                            </div>
                            <p className={`font-semibold ${t.type === 'Income' ? 'text-green-400' : ''}`}>
                                {t.type === 'Income' ? '+' : '-'} {formatCurrency(t.amount, t.currency)} {t.currency}
                            </p>
                        </div>
                    ))}
                </div>
            </footer>
        </div>
    );
};

export default ZenDashboard;
