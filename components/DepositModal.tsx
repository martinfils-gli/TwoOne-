import React, { useState, useEffect } from 'react';
import { CloseIcon } from './icons';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeposit: (amount: number) => void;
  currency: string;
}

const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, onDeposit, currency }) => {
  const [amount, setAmount] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleConfirm = () => {
    const numericAmount = parseFloat(amount);
    if (!isNaN(numericAmount) && numericAmount > 0) {
        onDeposit(numericAmount);
    }
    setAmount('');
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deposit-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="deposit-modal-title" className="text-xl font-bold">Make a Deposit</h2>
          <button
            aria-label="Close modal"
            onClick={onClose}
            className="p-1 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="deposit-amount" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
              Amount ({currency})
            </label>
            <div className="relative">
              <input
                type="number"
                id="deposit-amount"
                name="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-lg py-3 px-4 pr-4 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-shadow duration-300"
                autoFocus
              />
            </div>
          </div>
          <div className="flex items-center justify-end space-x-3 pt-2">
             <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-700/60 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 text-white font-bold py-2.5 px-6 rounded-full text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-cyan-500/40"
            >
              Confirm Deposit
            </button>
          </div>
        </div>
        <style>{`
          @keyframes fade-in-scale {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
          .animate-fade-in-scale {
            animation-name: fade-in-scale;
          }
        `}</style>
      </div>
    </div>
  );
};

export default DepositModal;