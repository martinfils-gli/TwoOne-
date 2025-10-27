import React, { useState } from 'react';
import { Account, Transaction } from '../App';
import { ChevronLeftIcon, DotsHorizontalIcon, PlusIcon, ExchangeIcon, ArrowUpRightIcon, RestoreIcon, ClipboardIcon, CheckCircleIcon, XCircleIcon } from './icons';
import { format, parseISO, groupBy } from 'date-fns';

const formatBalance = (value: number) => {
    const parts = value.toFixed(2).split('.');
    return (
        <>
            {new Intl.NumberFormat('en-US').format(parseFloat(parts[0]))}
            <span className="text-zinc-500">.{parts[1]}</span>
        </>
    );
};

const ActionButton: React.FC<{ icon: React.ReactNode, label: string }> = ({ icon, label }) => (
    <div className="flex flex-col items-center space-y-2">
        <button className="w-14 h-14 bg-zinc-800 rounded-full flex items-center justify-center">
            {icon}
        </button>
        <span className="text-sm font-semibold">{label}</span>
    </div>
);

interface ZenAccountDetailProps {
    account: Account;
    onBack: () => void;
    transactions: Transaction[];
}

const ZenAccountDetail: React.FC<ZenAccountDetailProps> = ({ account, onBack, transactions }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (account.iban) {
            navigator.clipboard.writeText(account.iban);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const sortedTransactions = [...transactions].sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
    
    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <header className="p-4 pt-6 flex justify-between items-center">
                <button onClick={onBack} className="p-2 -m-2">
                    <ChevronLeftIcon className="w-8 h-8" />
                </button>
                <h2 className="text-lg font-bold">American Dollar</h2>
                <button className="p-2 -m-2">
                    <DotsHorizontalIcon className="w-8 h-8" />
                </button>
            </header>

            {/* Balance */}
            <div className="flex-shrink-0 text-center py-6">
                <div className="inline-block p-1 border-2 border-zinc-700 rounded-full mb-4">
                    <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center text-2xl font-bold">
                        {account.currency}
                    </div>
                </div>
                <p className="text-5xl font-mono font-medium">{formatBalance(account.balance)}</p>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0 flex justify-around p-4">
                <ActionButton icon={<PlusIcon className="w-7 h-7" />} label="Top up" />
                <ActionButton icon={<ExchangeIcon className="w-7 h-7" />} label="Exchange" />
                <ActionButton icon={<ArrowUpRightIcon className="w-7 h-7" />} label="Transfer" />
            </div>
            <div className="flex-shrink-0 flex justify-around p-4 pt-0">
                <ActionButton icon={<RestoreIcon className="w-7 h-7" />} label="Auto top-up" />
            </div>

            {/* IBAN Details & Info Cards */}
            <div className="flex-grow bg-zinc-900 rounded-t-3xl p-6 space-y-6 overflow-y-auto scrollbar-hide">
                <div className="bg-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-zinc-400">IBAN</span>
                        <button onClick={handleCopy} className="p-2 -m-2">
                            {copied ? <CheckCircleIcon className="w-6 h-6 text-green-500"/> : <ClipboardIcon className="w-6 h-6 text-zinc-400"/>}
                        </button>
                    </div>
                    <p className="font-mono text-lg tracking-wider">{account.iban}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-zinc-800 rounded-2xl p-4 space-y-2">
                        <div className="flex items-center space-x-2">
                            <CheckCircleIcon className="w-5 h-5 text-green-500"/>
                            <span className="font-bold">Use for</span>
                        </div>
                        <p className="text-sm text-zinc-400">International transfers (SWIFT). Transfers between ZEN accounts.</p>
                    </div>
                    <div className="bg-zinc-800 rounded-2xl p-4 space-y-2">
                        <div className="flex items-center space-x-2">
                            <XCircleIcon className="w-5 h-5 text-red-500"/>
                             <span className="font-bold">Do not use for</span>
                        </div>
                        <p className="text-sm text-zinc-400">Transfers in euros between bank accounts located in the EU and EFTA (use SEPA accounts in EUR).</p>
                    </div>
                </div>

                 {/* Recent Transactions */}
                <div>
                     <h3 className="font-bold text-lg my-4">Recent Transactions</h3>
                     <div className="space-y-4">
                        {sortedTransactions.length > 0 ? sortedTransactions.map(t => (
                            <div key={t.id} className="flex items-center justify-between">
                                <div>
                                    <p className="font-bold">{t.title}</p>
                                    <p className="text-xs text-zinc-400">{t.category}</p>
                                </div>
                                <p className={`font-semibold ${t.type === 'Income' ? 'text-green-400' : ''}`}>
                                    {t.type === 'Income' ? '+' : '-'} {new Intl.NumberFormat('en-US', { style: 'decimal', minimumFractionDigits: 2 }).format(t.amount)} {t.currency}
                                </p>
                            </div>
                        )) : (
                            <p className="text-sm text-zinc-500 text-center py-4">No transactions for this account yet.</p>
                        )}
                     </div>
                </div>

            </div>
        </div>
    );
};

export default ZenAccountDetail;