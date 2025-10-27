import React, { useState, useEffect, FormEvent } from 'react';
import { format, addDays } from 'date-fns';
import { GoogleGenAI } from '@google/genai';
import { CloseIcon, RemoveCircleIcon, WandIcon } from './icons';
import { Goal, GoalStatus, GoalCategory, EventPriority } from '../App';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveGoal: (goalData: Omit<Goal, 'id'> & { id?: number }) => void;
  onDeleteGoal: (goalId: number) => void;
  goalToEdit?: Goal | null;
}

const AddGoalModal: React.FC<AddGoalModalProps> = ({ isOpen, onClose, onSaveGoal, onDeleteGoal, goalToEdit }) => {
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<GoalStatus>('Not Started');
  const [category, setCategory] = useState<GoalCategory>('Personal');
  const [priority, setPriority] = useState<EventPriority>('Medium');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | undefined>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  
  const formatForInput = (isoString: string) => {
      if (!isoString) return '';
      // The date constructor can handle ISO strings correctly
      return format(new Date(isoString), 'yyyy-MM-dd');
  }

  useEffect(() => {
    if (isOpen) {
      if (goalToEdit) {
        setTitle(goalToEdit.title);
        setTargetDate(formatForInput(goalToEdit.targetDate));
        setStatus(goalToEdit.status);
        setCategory(goalToEdit.category);
        setPriority(goalToEdit.priority || 'Medium');
        setDescription(goalToEdit.description || '');
        setProgress(goalToEdit.progress ?? (goalToEdit.status === 'Completed' ? 100 : 0));
        setImageUrl(goalToEdit.imageUrl);
        setCurrentAmount(goalToEdit.currentAmount != null ? String(goalToEdit.currentAmount) : '');
        setTargetAmount(goalToEdit.targetAmount != null ? String(goalToEdit.targetAmount) : '');
        setMonthlyContribution(goalToEdit.monthlyContribution != null ? String(goalToEdit.monthlyContribution) : '');
      } else {
        // Reset form state for new goal
        setTitle('');
        setStatus('Not Started');
        setCategory('Personal');
        setPriority('Medium');
        setDescription('');
        setProgress(0);
        setImageUrl('');
        setCurrentAmount('');
        setTargetAmount('');
        setMonthlyContribution('');
        
        // Default to one week from now
        setTargetDate(format(addDays(new Date(), 7), 'yyyy-MM-dd'));
      }
    }
  }, [isOpen, goalToEdit]);

  // Sync progress slider when amount inputs change
  useEffect(() => {
    const current = parseFloat(currentAmount);
    const target = parseFloat(targetAmount);
    if (!isNaN(current) && !isNaN(target) && target > 0) {
        const newProgress = Math.min(100, Math.max(0, Math.round((current / target) * 100)));
        setProgress(newProgress);
    }
  }, [currentAmount, targetAmount]);

  const handleProgressChange = (newProgress: number) => {
      setProgress(newProgress);
      const target = parseFloat(targetAmount);
      if (!isNaN(target) && target > 0) {
          const newCurrent = Math.round((newProgress / 100) * target);
          setCurrentAmount(String(newCurrent));
      }
  };

  const handleGenerateImage = async () => {
    if (!title.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `An inspiring, high-quality, vibrant image representing the goal: "${title}"`,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        const generatedUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        setImageUrl(generatedUrl);
    } catch (error) {
        console.error('Error generating image:', error);
        if (error && error.toString().includes('429')) {
            alert('Image generation quota exceeded. Please check your plan and billing details.');
        } else {
            alert('Failed to generate image. Please try again.');
        }
    } finally {
        setIsGenerating(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) {
      alert('Please provide a title and target date.');
      return;
    }
    
    const goalData = {
      title,
      category,
      targetDate: new Date(targetDate).toISOString(),
      status,
      description,
      progress,
      imageUrl,
      priority,
      currentAmount: currentAmount ? parseFloat(currentAmount) : undefined,
      targetAmount: targetAmount ? parseFloat(targetAmount) : undefined,
      monthlyContribution: monthlyContribution ? parseFloat(monthlyContribution) : undefined,
    };

    if (goalToEdit) {
      onSaveGoal({ ...goalData, id: goalToEdit.id });
    } else {
      onSaveGoal(goalData);
    }
    onClose();
  };

  const handleDelete = () => {
    if (goalToEdit) {
      onDeleteGoal(goalToEdit.id);
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }
  
  const formInputClass = "w-full bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow duration-300";
  const formLabelClass = "block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5";
  const goalStatuses: GoalStatus[] = ['Not Started', 'In Progress', 'Completed'];
  const goalCategories: GoalCategory[] = ['Work', 'Education', 'Personal', 'Finance', 'Vacation'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-goal-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="add-goal-modal-title" className="text-xl font-bold">{goalToEdit ? 'Edit Goal' : 'Add New Goal'}</h2>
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
              <label htmlFor="goal-title" className={formLabelClass}>
                Goal Title
              </label>
              <div className="flex items-center space-x-2">
                <input
                    type="text"
                    id="goal-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={formInputClass}
                    required
                    autoFocus
                />
                <button
                    type="button"
                    onClick={handleGenerateImage}
                    disabled={isGenerating || !title.trim()}
                    aria-label="Generate inspirational image for goal"
                    className="p-2.5 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed flex-shrink-0"
                >
                    {isGenerating ? (
                        <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <WandIcon className="w-5 h-5" />
                    )}
                </button>
              </div>
            </div>

            {isGenerating && <p className="text-sm text-center text-purple-600 font-semibold animate-pulse">Generating your image...</p>}

            {imageUrl && !isGenerating && (
                <div className="relative group">
                    <img src={imageUrl} alt="Generated goal inspiration" className="w-full h-32 object-cover rounded-lg shadow-inner" />
                    <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        aria-label="Remove image"
                        className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <CloseIcon className="w-4 h-4" />
                    </button>
                </div>
            )}

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label htmlFor="goal-category" className={formLabelClass}>
                    Category
                </label>
                <select id="goal-category" value={category} onChange={(e) => setCategory(e.target.value as GoalCategory)} className={formInputClass}>
                    {goalCategories.map(c => <option key={c}>{c}</option>)}
                </select>
            </div>
             <div>
                <label htmlFor="goal-priority" className={formLabelClass}>
                    Priority
                </label>
                <select id="goal-priority" value={priority} onChange={(e) => setPriority(e.target.value as EventPriority)} className={formInputClass}>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                </select>
            </div>
          </div>

          <div className="space-y-3 p-3 bg-slate-200/50 dark:bg-slate-700/30 rounded-lg">
            <h4 className="text-sm font-bold text-slate-600 dark:text-slate-300">Financials (Optional)</h4>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="goal-target-amount" className={formLabelClass}>Target Amount</label>
                    <input type="number" id="goal-target-amount" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} className={formInputClass} placeholder="e.g., 5000" min="0" step="any" />
                </div>
                <div>
                    <label htmlFor="goal-current-amount" className={formLabelClass}>Saved Amount</label>
                    <input type="number" id="goal-current-amount" value={currentAmount} onChange={(e) => setCurrentAmount(e.target.value)} className={formInputClass} placeholder="e.g., 1500" min="0" step="any" />
                </div>
            </div>
            <div>
                <label htmlFor="goal-monthly-contribution" className={formLabelClass}>Monthly Contribution</label>
                <input type="number" id="goal-monthly-contribution" value={monthlyContribution} onChange={(e) => setMonthlyContribution(e.target.value)} className={formInputClass} placeholder="e.g., 250" min="0" step="any" />
            </div>
          </div>

            <div>
                <label htmlFor="goal-status" className={formLabelClass}>
                    Status
                </label>
                <select id="goal-status" value={status} onChange={(e) => {
                    const newStatus = e.target.value as GoalStatus;
                    setStatus(newStatus);
                    if (newStatus === 'Not Started') {
                        setProgress(0);
                    } else if (newStatus === 'Completed') {
                        setProgress(100);
                    } else if (status !== 'In Progress') { // if changing to 'In Progress'
                        setProgress(50); // set a default
                    }
                }} className={formInputClass}>
                    {goalStatuses.map(s => <option key={s}>{s}</option>)}
                </select>
            </div>
            <div>
              <label htmlFor="goal-progress" className={formLabelClass}>
                  Progress ({progress}%)
              </label>
              <input
                  type="range"
                  id="goal-progress"
                  value={progress}
                  onChange={(e) => handleProgressChange(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-purple-600 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-moz-range-thumb]:bg-purple-600 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-none"
                  min="0"
                  max="100"
              />
          </div>
           <div>
                <label htmlFor="goal-target-date" className={formLabelClass}>
                    Target Date
                </label>
                <input
                    type="date"
                    id="goal-target-date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className={formInputClass}
                    required
                />
            </div>
          
           <div>
              <label htmlFor="goal-description" className={formLabelClass}>
                  Notes
              </label>
              <textarea
                  id="goal-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`${formInputClass} min-h-[80px]`}
                  placeholder="Add a short description or notes..."
              />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            {goalToEdit && (
              <button
                type="button"
                onClick={handleDelete}
                aria-label="Delete Goal"
                className="mr-auto px-4 py-2.5 rounded-full text-sm font-semibold text-red-600 dark:text-red-500 hover:bg-red-100/60 dark:hover:bg-red-500/20 transition-colors flex items-center space-x-2"
              >
                  <RemoveCircleIcon className="w-5 h-5"/>
                  <span>Delete</span>
              </button>
            )}
             <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-700/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-600 text-white font-bold py-2.5 px-6 rounded-full text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/40"
            >
              {goalToEdit ? 'Save Changes' : 'Add Goal'}
            </button>
          </div>
        </form>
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
          .dark input[type="date"]::-webkit-calendar-picker-indicator {
            filter: invert(1);
          }
        `}</style>
      </div>
    </div>
  );
};

export default AddGoalModal;