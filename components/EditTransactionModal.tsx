import React, { useState, useEffect, FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import { CloseIcon, TrashIcon } from './icons';
import { Transaction, TransactionCategory, TransactionType } from '../App';

interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transactionData: Omit<Transaction, 'id'> & { id?: number }) => void;
  onDelete: (transactionId: number) => void;
  transactionToEdit?: Transaction | null;
  defaultType?: TransactionType;
  incomeCategories: string[];
  expenseCategoryGroups: { [group: string]: string[] };
}

const EditTransactionModal: React.FC<EditTransactionModalProps> = ({ isOpen, onClose, onSave, onDelete, transactionToEdit, defaultType, incomeCategories, expenseCategoryGroups }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('Expense');
  const [category, setCategory] = useState<TransactionCategory>('Food & Groceries');
  const [date, setDate] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [dueDate, setDueDate] = useState('');

  const formatForInput = (isoString: string) => {
    try {
      return format(parseISO(isoString), "yyyy-MM-dd");
    } catch {
      return format(new Date(), "yyyy-MM-dd");
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (transactionToEdit) {
        setTitle(transactionToEdit.title);
        setAmount(String(transactionToEdit.amount));
        setType(transactionToEdit.type);
        setCategory(transactionToEdit.category);
        setDate(formatForInput(transactionToEdit.date));
        setIsRecurring(transactionToEdit.isRecurring || false);
        setDueDate(transactionToEdit.dueDate ? formatForInput(transactionToEdit.dueDate) : '');
      } else {
        // Reset for new transaction, pre-filling type from prop
        const typeToAdd = defaultType || 'Expense';
        setTitle('');
        setAmount('');
        setType(typeToAdd);
        setCategory(typeToAdd === 'Income' ? 'Salary' : 'Food & Groceries');
        setDate(format(new Date(), "yyyy-MM-dd"));
        setIsRecurring(false);
        setDueDate('');
      }
    }
  }, [isOpen, transactionToEdit, defaultType]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || !date) {
      alert('Please fill out all fields.');
      return;
    }
    
    const baseData = {
      title,
      amount: parseFloat(amount),
      type,
      category,
      date: new Date(date).toISOString(),
    };
    
    const transactionData = type === 'Expense' 
        ? { ...baseData, isRecurring, dueDate: isRecurring && dueDate ? new Date(dueDate).toISOString() : undefined }
        : baseData;

    onSave({ ...transactionData, id: transactionToEdit?.id });
    onClose();
  };

  const handleDelete = () => {
    if (transactionToEdit) {
      onDelete(transactionToEdit.id);
      onClose();
    }
  };

  if (!isOpen) return null;

  const formInputClass = "w-full bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow duration-300";
  const formLabelClass = "block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-transaction-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="edit-transaction-modal-title" className="text-xl font-bold">{transactionToEdit ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button
            aria-label="Close modal"
            onClick={onClose}
            className="p-1 rounded-full text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
          <div>
            <label htmlFor="transaction-title" className={formLabelClass}>Title</label>
            <input type="text" id="transaction-title" value={title} onChange={(e) => setTitle(e.target.value)} className={formInputClass} required autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label htmlFor="transaction-amount" className={formLabelClass}>Amount</label>
                <input type="number" id="transaction-amount" value={amount} onChange={(e) => setAmount(e.target.value)} className={formInputClass} required placeholder="0.00" step="0.01" />
            </div>
             <div>
                <label htmlFor="transaction-date" className={formLabelClass}>Date</label>
                <input type="date" id="transaction-date" value={date} onChange={(e) => setDate(e.target.value)} className={formInputClass} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="transaction-type" className={formLabelClass}>Type</label>
              <select id="transaction-type" value={type} onChange={(e) => {
                  const newType = e.target.value as TransactionType;
                  setType(newType);
                  // Reset category when type changes to prevent mismatch
                  setCategory(newType === 'Income' ? 'Salary' : 'Food & Groceries');
              }} className={formInputClass}>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </div>
            <div>
              <label htmlFor="transaction-category" className={formLabelClass}>Category</label>
              <select id="transaction-category" value={category} onChange={(e) => setCategory(e.target.value as TransactionCategory)} className={formInputClass}>
                {type === 'Income' ? (
                    incomeCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)
                ) : (
                    Object.entries(expenseCategoryGroups).map(([group, categories]) => (
                        <optgroup label={group} key={group}>
                            {/* FIX: Add Array.isArray check to act as a type guard, resolving the TS error and preventing runtime errors. */}
                            {Array.isArray(categories) && categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </optgroup>
                    ))
                )}
              </select>
            </div>
          </div>

            {type === 'Expense' && (
                <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between bg-white dark:bg-slate-700 p-3 rounded-lg border border-gray-200 dark:border-slate-600">
                        <label htmlFor="transaction-recurring" className="font-medium text-gray-700 dark:text-slate-300 cursor-pointer">
                            Recurring Expense?
                        </label>
                        <input
                            type="checkbox"
                            id="transaction-recurring"
                            checked={isRecurring}
                            onChange={(e) => setIsRecurring(e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 dark:border-slate-500 text-purple-600 focus:ring-purple-500 cursor-pointer"
                        />
                    </div>
                    {isRecurring && (
                        <div>
                            <label htmlFor="transaction-due-date" className={formLabelClass}>Due Date</label>
                            <input type="date" id="transaction-due-date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={formInputClass} />
                        </div>
                    )}
                </div>
            )}

          <div className="flex items-center justify-end space-x-3 pt-2">
            {transactionToEdit && (
              <button type="button" onClick={handleDelete} aria-label="Delete Transaction" className="mr-auto p-2.5 rounded-full text-red-600 dark:text-red-500 hover:bg-red-100/60 dark:hover:bg-red-500/20 transition-colors">
                  <TrashIcon className="w-5 h-5"/>
              </button>
            )}
             <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-full text-sm font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-700/60 transition-colors">Cancel</button>
            <button type="submit" className="bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-600 text-white font-bold py-2.5 px-6 rounded-full text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/40">
              {transactionToEdit ? 'Save Changes' : 'Add'}
            </button>
          </div>
        </form>
        {/* FIX: Corrected a typo in the style tag's JSX expression that caused CSS to be parsed as code. */}
        <style>{`
          @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-fade-in-scale { animation-name: fade-in-scale; }
          .dark input[type="date"]::-webkit-calendar-picker-indicator {
            filter: invert(1);
          }
        `}</style>
      </div>
    </div>
  );
};

export default EditTransactionModal;