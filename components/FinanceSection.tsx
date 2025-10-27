import React, { useState } from 'react';
import { Transaction, Account, Preferences } from '../App';
import ZenDashboard from './ZenDashboard';
import ZenAccountDetail from './ZenAccountDetail';

interface FinanceSectionProps {
    transactions: Transaction[];
    onSaveTransaction: (transactionData: Omit<Transaction, 'id'> & { id?: number }) => void;
    onDeleteTransaction: (transactionId: number) => void;
    accounts: Account[];
    currency: Preferences['currency'];
    expenseCategoryGroups: { [group: string]: string[] };
    incomeCategories: string[];
}

const FinanceSection: React.FC<FinanceSectionProps> = (props) => {
    const [view, setView] = useState<'dashboard' | 'accountDetail'>('dashboard');
    const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);

    const handleSelectAccount = (account: Account) => {
        setSelectedAccount(account);
        setView('accountDetail');
    };

    const handleBackToDashboard = () => {
        setSelectedAccount(null);
        setView('dashboard');
    };

    const backgroundStyle: React.CSSProperties = {
        backgroundColor: '#1C1C1E',
        backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.03) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0.03) 75%, transparent 75%, transparent)',
        backgroundSize: '30px 30px',
    };

    return (
        <div style={backgroundStyle} className="min-h-screen text-white font-sans">
            {view === 'dashboard' && (
                <ZenDashboard 
                    accounts={props.accounts}
                    onSelectAccount={handleSelectAccount}
                    primaryCurrency={props.currency}
                    transactions={props.transactions}
                />
            )}
            {view === 'accountDetail' && selectedAccount && (
                <ZenAccountDetail
                    account={selectedAccount}
                    onBack={handleBackToDashboard}
                    transactions={props.transactions.filter(t => t.currency === selectedAccount.currency)}
                />
            )}
        </div>
    );
};

export default FinanceSection;