import React, { useState, useEffect, FormEvent, useMemo } from 'react';
import { CloseIcon, TrashIcon } from './icons';
import { Budget, TransactionCategory } from '../App';

interface EditBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (budgetData: Omit<Budget, 'id'> & { id?: number }) => void;
  onDelete: (budgetId: number) => void;
  budgetToEdit?: Budget | null;
  expenseCategoryGroups: { [group: string]: string[] };
  onAddExpenseCategory: (category: string) => void;
}

const EditBudgetModal: React.FC<EditBudgetModalProps> = ({ isOpen, onClose, onSave, onDelete, budgetToEdit, expenseCategoryGroups, onAddExpenseCategory }) => {
  const [category, setCategory] = useState<TransactionCategory>('Food & Groceries');
  const [limit, setLimit] = useState('');

  const allExpenseCategories = useMemo(() => Object.values(expenseCategoryGroups).flat(), [expenseCategoryGroups]);

  useEffect(() => {
    if (isOpen) {
      if (budgetToEdit) {
        setCategory(budgetToEdit.category);
        setLimit(String(budgetToEdit.limit));
      } else {
        // Reset for new budget
        setCategory('Food & Groceries');
        setLimit('');
      }
    }
  }, [isOpen, budgetToEdit]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericLimit = parseFloat(limit);
    if (!category || isNaN(numericLimit) || numericLimit <= 0) {
      alert('Please select a category and enter a valid limit amount.');
      return;
    }
    
    // Add new category if it doesn't exist
    if (!allExpenseCategories.find(c => c.toLowerCase() === category.toLowerCase())) {
        onAddExpenseCategory(category);
    }

    const budgetData = {
      category,
      limit: numericLimit,
    };

    onSave({ ...budgetData, id: budgetToEdit?.id });
    onClose();
  };

  const handleDelete = () => {
    if (budgetToEdit) {
      onDelete(budgetToEdit.id);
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
      aria-labelledby="edit-budget-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="edit-budget-modal-title" className="text-xl font-bold">{budgetToEdit ? 'Edit Budget' : 'Set New Budget'}</h2>
          <button
            aria-label="Close modal"
            onClick={onClose}
            className="p-1 rounded-full text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
              <label htmlFor="budget-category" className={formLabelClass}>Category</label>
               <input 
                list="budget-categories"
                id="budget-category" 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                className={formInputClass} 
                disabled={!!budgetToEdit}
                required
              />
              <datalist id="budget-categories">
                {allExpenseCategories.map(cat => <option key={cat} value={cat} />)}
              </datalist>
              {!!budgetToEdit && <p className="text-xs text-slate-500 mt-1">Category cannot be changed after creation.</p>}
          </div>
          <div>
            <label htmlFor="budget-limit" className={formLabelClass}>Monthly Limit</label>
            <input type="number" id="budget-limit" value={limit} onChange={(e) => setLimit(e.target.value)} className={formInputClass} required placeholder="0.00" step="0.01" min="0.01" autoFocus={!budgetToEdit} />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            {budgetToEdit && (
              <button type="button" onClick={handleDelete} aria-label="Delete Budget" className="mr-auto p-2.5 rounded-full text-red-600 dark:text-red-500 hover:bg-red-100/60 dark:hover:bg-red-500/20 transition-colors">
                  <TrashIcon className="w-5 h-5"/>
              </button>
            )}
             <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-full text-sm font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-700/60 transition-colors">Cancel</button>
            <button type="submit" className="bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-600 text-white font-bold py-2.5 px-6 rounded-full text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/40">
              {budgetToEdit ? 'Save Changes' : 'Set Budget'}
            </button>
          </div>
        </form>
        <style>{`
          @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-fade-in-scale { animation-name: fade-in-scale; }
        `}</style>
      </div>
    </div>
  );
};

export default EditBudgetModal;