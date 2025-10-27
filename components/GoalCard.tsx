import React, { useState } from 'react';
// FIX: Switched to named imports from 'date-fns' to resolve module resolution errors.
import { format, isPast, isToday, formatDistanceToNowStrict, parseISO } from 'date-fns';
import { BriefcaseIcon, EducationIcon, PersonIcon, FinanceIcon, GlobeIcon, PinIcon, CalendarIcon, InfoIcon, CloseIcon, StarIcon } from './icons';
import { Goal, GoalCategory, GoalStatus, EventPriority } from '../App';

// --- Helper Components ---

const formatCurrency = (value?: number) => {
    if (value == null) return '';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

const GoalCategoryIcon: React.FC<{ category: GoalCategory; className?: string }> = ({ category, className }) => {
  const icons: Record<GoalCategory, React.ReactNode> = {
    Work: <BriefcaseIcon className={className} />,
    Education: <EducationIcon className={className} />,
    Personal: <PersonIcon className={className} />,
    Finance: <FinanceIcon className={className} />,
    Vacation: <GlobeIcon className={className} />,
  };
  return <>{icons[category] || <PersonIcon className={className} />}</>;
};

const getStatusStyles = (status: GoalStatus): { color: string; textColor: string; } => {
    switch (status) {
        case 'Not Started':
            return { color: '#cbd5e1', textColor: 'text-slate-500 dark:text-slate-400' }; // slate-300
        case 'In Progress':
            return { color: '#7c3aed', textColor: 'text-purple-600 dark:text-purple-500' }; // purple-600
        case 'Completed':
            return { color: '#10b981', textColor: 'text-green-500' }; // emerald-500
        default:
            return { color: '#cbd5e1', textColor: 'text-slate-500 dark:text-slate-400' };
    }
};

const getCategoryStyles = (category: GoalCategory): { bg: string; text: string } => {
    switch (category) {
        case 'Work': return { bg: 'bg-blue-500', text: 'text-white' };
        case 'Education': return { bg: 'bg-purple-500', text: 'text-white' };
        case 'Personal': return { bg: 'bg-orange-500', text: 'text-white' };
        case 'Finance': return { bg: 'bg-green-500', text: 'text-white' };
        case 'Vacation': return { bg: 'bg-sky-500', text: 'text-white' };
        default: return { bg: 'bg-slate-500', text: 'text-white' };
    }
};

const priorityColorClasses: Record<EventPriority, string> = {
    High: 'text-red-600 dark:text-red-500',
    Medium: 'text-amber-600 dark:text-amber-500',
    Low: 'text-green-600 dark:text-green-500',
};

const DueDateDisplay: React.FC<{ targetDate: string, status: GoalStatus }> = ({ targetDate, status }) => {
    const date = parseISO(targetDate);
    const isOverdue = isPast(date) && !isToday(date) && status !== 'Completed';

    let textLabel: string;
    let urgencyColor: string;
    const { textColor } = getStatusStyles(status);

    if (isOverdue) {
        textLabel = `Overdue`;
        urgencyColor = 'text-red-500';
    } else if (isToday(date)) {
        textLabel = `Due Today`;
        urgencyColor = 'text-amber-500';
    } else if (status === 'Completed') {
        textLabel = `Completed`;
        urgencyColor = textColor;
    }
    else {
        textLabel = `Due in ${formatDistanceToNowStrict(date)}`;
        urgencyColor = textColor;
    }

    return (
        <div className={`flex items-center space-x-2 text-sm font-semibold ${urgencyColor}`}>
            <CalendarIcon className="w-4 h-4" />
            <span>{textLabel}</span>
        </div>
    );
};


// --- Main Component ---

export const GoalCard: React.FC<{ 
    goal: Goal; 
    onClick: () => void; 
    isPinned: boolean; 
    onTogglePin: (goalId: number) => void; 
}> = ({ goal, onClick, isPinned, onTogglePin }) => {
    const { title, category, targetDate, status, description, imageUrl, priority } = goal;
    const [isDescriptionVisible, setIsDescriptionVisible] = useState(false);
    
    const progress = goal.progress ?? (
        goal.currentAmount != null && goal.targetAmount != null && goal.targetAmount > 0
            ? (goal.currentAmount / goal.targetAmount) * 100
            : 0
    );
    
    const { color: progressColor, textColor } = getStatusStyles(status);
    
    const handlePinClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onTogglePin(goal.id);
    };

    const handleInfoClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsDescriptionVisible(true);
    };

    const handleCloseDescription = () => {
        setIsDescriptionVisible(false);
    };
    
    return (
        <>
            <div 
                onClick={onClick} 
                className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 border border-slate-200/60 dark:border-slate-700/60"
            >
                 {imageUrl ? (
                    <div className="h-32 w-full relative">
                        <img src={imageUrl} alt={`Inspiration for ${title}`} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                         <div className="absolute top-2 right-2 bg-slate-800/50 backdrop-blur-sm px-2 py-1 rounded-full flex items-center space-x-1.5">
                            <GoalCategoryIcon category={category} className="w-4 h-4 text-white" />
                            <span className="text-white text-xs font-bold">{category}</span>
                        </div>
                    </div>
                ) : (
                    <div className={`h-10 w-full flex items-center px-4 space-x-2 ${getCategoryStyles(category).bg}`}>
                        <GoalCategoryIcon category={category} className={`w-5 h-5 ${getCategoryStyles(category).text}`} />
                        <span className={`font-bold text-sm ${getCategoryStyles(category).text}`}>{category}</span>
                    </div>
                )}
                <div className="p-4 space-y-3 relative">
                    <button 
                        aria-label="Pin goal" 
                        onClick={handlePinClick} 
                        className="absolute top-4 right-4 p-2 -m-2 text-slate-400 dark:text-slate-500 hover:text-purple-600 flex-shrink-0"
                    >
                        <PinIcon className={`w-5 h-5 transition-colors ${isPinned ? 'text-purple-600' : ''}`} />
                    </button>
                    <div className="pr-8">
                        <h3 className="font-extrabold text-lg text-slate-900 dark:text-slate-100 truncate">{title}</h3>
                        <div className="flex justify-between items-center flex-wrap gap-y-1 mt-1">
                            <DueDateDisplay targetDate={targetDate} status={status} />
                            {priority && (
                                <div className={`flex items-center space-x-1 text-sm font-bold ${priorityColorClasses[priority]}`}>
                                    <StarIcon className="w-4 h-4" />
                                    <span>{priority}</span>
                                </div>
                            )}
                        </div>
                    </div>

                     {/* Financial Details Section */}
                    {goal.targetAmount != null && goal.currentAmount != null && (
                        <div className="space-y-1.5 text-sm pt-2">
                            <div className="flex justify-between items-center font-semibold">
                                <span className="text-slate-500 dark:text-slate-400">Saved</span>
                                <span className="text-slate-800 dark:text-slate-200">
                                    {formatCurrency(goal.currentAmount)} / <span className="font-bold text-slate-900 dark:text-slate-100">{formatCurrency(goal.targetAmount)}</span>
                                </span>
                            </div>
                            {goal.monthlyContribution != null && goal.monthlyContribution > 0 && (
                                <div className="flex justify-between items-center font-semibold">
                                    <span className="text-slate-500 dark:text-slate-400">Contribution</span>
                                    <span className="text-slate-800 dark:text-slate-200">{formatCurrency(goal.monthlyContribution)} / mo</span>
                                </div>
                            )}
                        </div>
                    )}


                    {description && (
                        <button onClick={handleInfoClick} aria-label="View goal description" className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400 font-semibold hover:text-purple-600">
                             <InfoIcon className="w-4 h-4" />
                             <span>View Description</span>
                        </button>
                    )}

                    <div className="flex items-center space-x-3 pt-1">
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                            <div className="h-2.5 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%`, backgroundColor: progressColor }}></div>
                        </div>
                        <span className={`font-bold text-sm ${textColor}`}>{`${Math.round(progress)}%`}</span>
                    </div>
                </div>
            </div>
             {isDescriptionVisible && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="goal-description-title"
                    className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
                    onClick={handleCloseDescription}
                >
                    <div
                        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
                        onClick={(e) => e.stopPropagation()}
                        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h2 id="goal-description-title" className="text-xl font-bold dark:text-slate-100">{title}</h2>
                            <button
                                aria-label="Close description"
                                onClick={handleCloseDescription}
                                className="p-1 rounded-full text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
                            >
                                <CloseIcon className="w-6 h-6" />
                            </button>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{description}</p>
                         <style>{`
                            @keyframes fade-in-scale {
                                from { opacity: 0; transform: scale(0.95); }
                                to { opacity: 1; transform: scale(1); }
                            }
                            .animate-fade-in-scale { animation-name: fade-in-scale; }
                        `}</style>
                    </div>
                </div>
            )}
        </>
    );
};