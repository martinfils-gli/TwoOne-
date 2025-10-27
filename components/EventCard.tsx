import React, { useState, useEffect } from 'react';
// FIX: Switched to named imports from 'date-fns' to resolve module resolution errors.
import { 
    format, 
    parseISO, 
    isWithinInterval, 
    isPast, 
    isFuture, 
    formatDistanceStrict, 
    formatDistanceToNowStrict 
} from 'date-fns';
import {
  PinIcon,
  LocationIcon,
  BriefcaseIcon,
  LaptopIcon,
  EducationIcon,
  PersonIcon,
  ChevronDownIcon,
  BusIcon,
  TaxiIcon,
  TramIcon,
  WalkIcon,
  BikeIcon,
  MetroIcon,
  DriveIcon,
  CalendarIcon,
  ClockIcon,
  DocumentIcon,
  StarIcon,
} from './icons';
import { Event, EventCategory, EventPriority, Transportation, TaskStatus } from '../App';


// Helper components & functions

const categoryStyles: Record<EventCategory, string> = {
    Work: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
    Freelance: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200',
    Education: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200',
    Personal: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200',
};

const priorityColorClasses: Record<EventPriority, string> = {
    High: 'text-red-600 dark:text-red-500',
    Medium: 'text-amber-600 dark:text-amber-500',
    Low: 'text-green-600 dark:text-green-500',
};

const CategoryIcon: React.FC<{ category: EventCategory; className?: string }> = ({ category, className }) => {
  const icons: Record<EventCategory, React.ReactNode> = {
    Work: <BriefcaseIcon className={className} />,
    Freelance: <LaptopIcon className={className} />,
    Education: <EducationIcon className={className} />,
    Personal: <PersonIcon className={className} />,
  };
  return <>{icons[category]}</>;
};

const PriorityBadge: React.FC<{ priority: EventPriority }> = ({ priority }) => {
    const styles: Record<EventPriority, string> = {
        High: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
        Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300',
        Low: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
    };
    return (
        <span className={`${styles[priority]} text-[10px] font-bold px-2 py-0.5 rounded-full`}>
            {priority.toUpperCase()}
        </span>
    );
};

const TransportationIcon: React.FC<{ transportation: Transportation; className?: string }> = ({ transportation, className }) => {
    const icons: Record<Transportation, React.ReactNode> = {
        Bus: <BusIcon className={className} />,
        Taxi: <TaxiIcon className={className} />,
        Tram: <TramIcon className={className} />,
        Walk: <WalkIcon className={className} />,
        Cyclists: <BikeIcon className={className} />,
        Metro: <MetroIcon className={className} />,
        Drive: <DriveIcon className={className} />,
    };
    return <>{icons[transportation]}</>;
};

const InfoRow: React.FC<{ icon: React.ReactNode; text?: string | React.ReactNode; textColorClass?: string; iconColorClass?: string }> = ({ icon, text, textColorClass = 'text-gray-800 dark:text-slate-200', iconColorClass = 'text-gray-500 dark:text-slate-400' }) => {
    if (!text) return null;
    return (
        <div className="flex items-center space-x-2 min-w-0">
            <div className={`flex-shrink-0 w-5 h-5 ${iconColorClass}`}>{icon}</div>
            <p className={`text-sm font-semibold ${textColorClass} truncate`}>{text}</p>
        </div>
    );
};


type EventStatus = 'live' | 'upcoming' | 'completed';

const useEventStatus = (startTime: string, endTime: string): EventStatus => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000); // Update every second
        return () => clearInterval(timer);
    }, []);
    
    try {
        const start = parseISO(startTime);
        const end = parseISO(endTime);

        // This check prevents isWithinInterval from throwing a RangeError
        if (start.getTime() >= end.getTime()) {
            return 'completed';
        }

        if (isWithinInterval(now, { start, end })) return 'live';
        if (isFuture(start)) return 'upcoming';
        return 'completed';
    } catch (e) {
        console.error("Invalid date format in event:", { startTime, endTime });
        return 'completed';
    }
};

const useLiveTimeProgress = (startTime: string, endTime: string, isLive: boolean): number | null => {
    const [progress, setProgress] = useState<number | null>(null);

    useEffect(() => {
        if (!isLive) {
            setProgress(null);
            return;
        }

        try {
            const start = parseISO(startTime).getTime();
            const end = parseISO(endTime).getTime();
            const duration = end - start;
            
            if (duration <= 0) {
                setProgress(null);
                return;
            }

            const updateProgress = () => {
                const now = new Date().getTime();
                const elapsed = now - start;
                const currentProgress = Math.min(100, (elapsed / duration) * 100);
                setProgress(currentProgress);
            };

            updateProgress();
            const timer = setInterval(updateProgress, 1000);

            return () => clearInterval(timer);
        } catch(e) {
            console.error("Invalid date provided to useLiveTimeProgress", {startTime, endTime});
            setProgress(null);
        }
    }, [startTime, endTime, isLive]);

    return progress;
};


const getLiveProgressColor = (progress: number): string => {
    const red = [239, 68, 68];     // #ef4444 (red-500)
    const yellow = [245, 158, 11]; // #f59e0b (amber-500)
    const green = [16, 185, 129];  // #10b981 (emerald-500)
    
    let r, g, b;
    if (progress < 50) {
        const p = progress / 50;
        r = Math.round(red[0] * (1 - p) + yellow[0] * p);
        g = Math.round(red[1] * (1 - p) + yellow[1] * p);
        b = Math.round(red[2] * (1 - p) + yellow[2] * p);
    } else {
        const p = (progress - 50) / 50;
        r = Math.round(yellow[0] * (1 - p) + green[0] * p);
        g = Math.round(yellow[1] * (1 - p) + green[1] * p);
        b = Math.round(yellow[2] * (1 - p) + green[2] * p);
    }
    return `rgb(${r}, ${g}, ${b})`;
};

const formatTime = (isoString: string, timeZone: string) => {
    try {
        const date = parseISO(isoString);
        return date.toLocaleTimeString('en-US', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
    } catch {
        return 'Invalid';
    }
};

const formatDateWithTimeRange = (startIso: string, endIso: string, timeZone: string) => {
    try {
        const start = parseISO(startIso);
        const formattedDate = start.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            timeZone,
        });
        const startTime = formatTime(startIso, timeZone);
        const endTime = formatTime(endIso, timeZone);

        return `${formattedDate} • ${startTime} - ${endTime}`;
    } catch {
        return "Invalid date range";
    }
}

const DurationDisplay: React.FC<{ startTime: string; endTime: string }> = ({ startTime, endTime }) => {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000); // Update every second for live countdown
        return () => clearInterval(timer);
    }, []);

    let display: React.ReactNode;
    let textColorClass = 'text-gray-800 dark:text-slate-200';
    let iconColorClass = 'text-gray-500 dark:text-slate-400';

    try {
        const start = parseISO(startTime);
        const end = parseISO(endTime);

        if (start.getTime() >= end.getTime()) {
            display = 'Invalid Time Range';
            textColorClass = 'text-red-500';
            iconColorClass = 'text-red-500';
        } else if (isFuture(start)) {
            // Upcoming
            display = formatDistanceStrict(end, start);
        } else if (isWithinInterval(now, { start, end })) {
            // Live
            const remainingMs = end.getTime() - now.getTime();
            const hours = Math.floor(remainingMs / (1000 * 60 * 60));
            const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);
            
            if (hours > 0) {
                display = `${hours}h ${String(minutes).padStart(2, '0')}m left`;
            } else {
                display = <span className="font-mono">{`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`}</span>;
            }
            textColorClass = 'text-red-500';
            iconColorClass = 'text-red-500';
        } else {
            // Completed
            display = `Was ${formatDistanceStrict(end, start)}`;
            textColorClass = 'text-gray-500 dark:text-slate-400';
        }
    } catch (e) {
        display = 'Invalid Date';
        textColorClass = 'text-red-500';
        iconColorClass = 'text-red-500';
    }


    if (!display) return null;

    return (
        <div className={`flex items-center space-x-2 text-sm font-semibold ${textColorClass}`}>
            <ClockIcon className={`w-5 h-5 ${iconColorClass}`} />
            <span>{display}</span>
        </div>
    );
};


const taskProgressStages: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
const taskProgressValues: Record<TaskStatus, number> = {
    'Pending': 10,
    'In Progress': 50,
    'Completed': 100,
};
const taskProgressColors: Record<TaskStatus, string> = {
    'Pending': '#f59e0b', // amber-500
    'In Progress': '#4f46e5', // indigo-600
    'Completed': '#10b981', // emerald-500
};

const TaskStatusIcon: React.FC<{ status: TaskStatus; progress?: number | null; isLive: boolean }> = ({ status, progress, isLive }) => {
    const bars = [
        { height: 'h-2', key: 1 },
        { height: 'h-3', key: 2 },
        { height: 'h-4', key: 3 },
        { height: 'h-5', key: 4 },
    ];

    const currentProgress = isLive 
        ? (progress ?? 0)
        : (progress ?? taskProgressValues[status]);

    let activeBars;
    if (currentProgress <= 25) { activeBars = 1; }
    else if (currentProgress <= 50) { activeBars = 2; }
    else if (currentProgress <= 75) { activeBars = 3; }
    else { activeBars = 4; }

    if (!isLive) {
        if (status === 'Completed') activeBars = 4;
        else if (status === 'Pending') activeBars = 1;
    }

    const color = isLive ? getLiveProgressColor(currentProgress) : taskProgressColors[status];

    return (
        <div className="flex items-end space-x-1 h-5">
            {bars.map((bar, index) => (
                <div
                    key={bar.key}
                    className={`w-1.5 rounded-full transition-all duration-300 ${bar.height}`}
                    style={{
                        backgroundColor: color,
                        opacity: index < activeBars ? 1 : 0.3,
                    }}
                />
            ))}
        </div>
    );
};


const VerticalLayout: React.FC<{ 
    event: Event; 
    isPinned: boolean;
    onPinClick: (e: React.MouseEvent) => void;
    onGoLiveClick: (e: React.MouseEvent) => void;
    onProgressClick: (e: React.MouseEvent) => void;
    timeZone: string;
}> = ({ event, isPinned, onPinClick, onGoLiveClick, onProgressClick, timeZone }) => {
    const [isNotesOpen, setIsNotesOpen] = useState(false);
    const status = useEventStatus(event.startTime, event.endTime);
    const isLive = event.isManuallyLive || status === 'live';

    return (
        <div className="p-4 space-y-4">
            {/* Top Bar: Pin, Duration, Progress, Go Live, Priority */}
            <div className="flex justify-between items-center">
                 <div className="flex items-center space-x-2">
                    <button aria-label="Pin event" onClick={onPinClick} className="p-2 -m-2">
                        <PinIcon className={`w-5 h-5 transition-colors ${isPinned ? 'text-purple-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-slate-100'}`} />
                    </button>
                </div>
                <DurationDisplay startTime={event.startTime} endTime={event.endTime} />
                <div 
                    onClick={!isLive ? onProgressClick : undefined} 
                    className={`${!isLive ? 'cursor-pointer' : ''} p-2 -m-2`} 
                    aria-label={isLive ? `Event is live` : `Current status: ${event.taskStatus}. Click to change.`}
                >
                    <TaskStatusIcon 
                        status={event.taskStatus} 
                        progress={event.progress}
                        isLive={isLive}
                    />
                </div>
                <button 
                    onClick={onGoLiveClick}
                    className={`text-sm font-semibold transition-colors ${
                        isLive ? "text-red-500 animate-pulse" : "text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100"
                    }`}
                >
                    Go Live
                </button>
                <div className={`flex items-center space-x-1.5 text-sm font-bold ${priorityColorClasses[event.priority]}`}>
                    <StarIcon className="w-5 h-5 text-yellow-500"/>
                    <span>{event.priority}</span>
                </div>
            </div>

            {/* Title & Date */}
            <div className="flex justify-between items-baseline gap-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 truncate">{event.title}</h3>
                <span className="text-sm font-semibold text-purple-600 whitespace-nowrap flex-shrink-0">
                    {formatDateWithTimeRange(event.startTime, event.endTime, timeZone)}
                </span>
            </div>

            {/* Details Section */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className={`${categoryStyles[event.category]} text-sm font-bold px-3 py-1.5 rounded-lg flex-shrink-0`}>
                    {event.category}
                </span>

                {event.location && (
                    <InfoRow icon={<LocationIcon/>} text={event.location} />
                )}

                {event.transportation && (
                    <InfoRow 
                        icon={<TransportationIcon transportation={event.transportation} className="w-5 h-5" />}
                        text={event.transportationDetails || event.transportation} 
                    />
                )}
                
                {event.assignee && (
                    <div className="flex-1 flex justify-end min-w-[100px]">
                        <InfoRow icon={<PersonIcon/>} text={event.assignee} />
                    </div>
                )}
            </div>

            {/* Note Dropdown */}
            {event.description && (
                <div className="pt-1">
                    <div className="border-t border-slate-200/80 dark:border-slate-700/80"></div>
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsNotesOpen(!isNotesOpen); }}
                        className="w-full flex justify-between items-center text-left text-xs font-bold text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 tracking-wider pt-2"
                        aria-expanded={isNotesOpen}
                        aria-controls={`notes-event-${event.id}`}
                    >
                        <span>NOTE</span>
                        <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${isNotesOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <div 
                        id={`notes-event-${event.id}`}
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${isNotesOpen ? 'max-h-40' : 'max-h-0'}`}
                    >
                        <p className="text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed pt-1">{event.description}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

const HorizontalLayout: React.FC<{ 
    event: Event; 
    isPinned: boolean;
    onPinClick: (e: React.MouseEvent) => void;
    timeZone: string;
}> = ({ event, isPinned, onPinClick, timeZone }) => {
    const status = useEventStatus(event.startTime, event.endTime);
    const isLive = status === 'live' || event.isManuallyLive;
    const liveTimeProgress = useLiveTimeProgress(event.startTime, event.endTime, isLive);

    const progress = isLive && liveTimeProgress !== null 
        ? liveTimeProgress 
        : (event.progress ?? taskProgressValues[event.taskStatus]);
        
    const progressBarColor = isLive && liveTimeProgress !== null
        ? getLiveProgressColor(liveTimeProgress)
        : taskProgressColors[event.taskStatus];

    const getTimeDisplay = () => {
        if (isLive) return "Live";
        if (status === 'completed') return "Completed";
        return `in ${formatDistanceToNowStrict(parseISO(event.startTime))}`;
    }

    return (
        <div className="p-3 space-y-2 w-full h-full flex flex-col justify-between">
            {/* Header: Category & Pin */}
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2 overflow-hidden">
                    <div className="bg-slate-100 dark:bg-slate-700 text-gray-800 dark:text-slate-200 p-1.5 rounded-full flex-shrink-0">
                        <CategoryIcon category={event.category} className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-sm truncate text-gray-800 dark:text-slate-200">{event.category}</span>
                    <PriorityBadge priority={event.priority} />
                </div>
                <button aria-label="Pin event" onClick={onPinClick} className="pl-2">
                    <PinIcon className={`w-5 h-5 cursor-pointer transition-colors ${isPinned ? 'text-purple-600' : 'text-gray-400 dark:text-slate-500'}`} />
                </button>
            </div>

            {/* Body: Title, Time & Info */}
            <div className="min-w-0">
                 <div className="flex justify-between items-baseline gap-2">
                    <h3 className="font-bold text-lg leading-tight truncate text-gray-900 dark:text-slate-100">{event.title}</h3>
                    <p className="font-bold text-sm text-purple-600 whitespace-nowrap flex-shrink-0">
                        {formatTime(event.startTime, timeZone)} - {formatTime(event.endTime, timeZone)}
                    </p>
                 </div>
                 <div className="flex items-center space-x-3 mt-1.5 text-gray-600 dark:text-slate-400">
                    {event.location && (
                        <div className="flex items-center space-x-1.5 text-sm font-medium min-w-0">
                            <LocationIcon className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{event.location}</span>
                        </div>
                    )}
                 </div>
            </div>

            {/* Footer: Status */}
            <div className="pt-1">
                <p className={`text-xs font-bold ${isLive ? 'text-red-500' : status === 'upcoming' ? 'text-purple-600' : 'text-gray-600 dark:text-slate-400'}`}>
                    {getTimeDisplay()}
                </p>
                {(isLive || progress > 0) && (
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1 mt-1.5">
                        <div className="h-1 rounded-full transition-all duration-300" style={{ width: `${progress}%`, backgroundColor: progressBarColor }}></div>
                    </div>
                )}
            </div>
        </div>
    );
};


// Main component
export const EventCard: React.FC<{
  event: Event;
  isActive: boolean;
  onClick: () => void;
  isPinned: boolean;
  onTogglePin: (eventId: number) => void;
  onUpdateStatus?: (eventId: number, newStatus: Partial<Pick<Event, 'taskStatus' | 'isManuallyLive' | 'progress'>>) => void;
  layout?: 'vertical' | 'horizontal';
  timeZone: string;
}> = ({ event, isActive, onClick, isPinned, onTogglePin, onUpdateStatus, layout = 'horizontal', timeZone }) => {
  
  const handlePinClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTogglePin(event.id);
  };
  
  const handleGoLiveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStatus?.(event.id, { isManuallyLive: !event.isManuallyLive });
  };

  const handleProgressClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      const currentIndex = taskProgressStages.indexOf(event.taskStatus);
      const nextIndex = (currentIndex + 1) % taskProgressStages.length;
      const newStatus = taskProgressStages[nextIndex];
      const newProgress = taskProgressValues[newStatus];

      onUpdateStatus?.(event.id, { taskStatus: newStatus, progress: newProgress });
  };
    
  const baseClasses = "bg-white dark:bg-slate-800 rounded-2xl cursor-pointer transition-all duration-300 border border-slate-200 dark:border-slate-700";
  const horizontalLayoutClasses = layout === 'horizontal' 
    ? "w-72 h-44 flex-shrink-0" 
    : "w-full";
  
  const activeClasses = isActive && layout === 'horizontal'
    ? `ring-2 ring-offset-2 ring-offset-slate-50 dark:ring-offset-slate-900 ring-purple-500 shadow-xl transform -translate-y-1`
    : `shadow-lg hover:shadow-xl hover:-translate-y-1`;
    
  const containerClasses = `${baseClasses} ${horizontalLayoutClasses} ${activeClasses}`;

  return (
    <div
      data-event-id={event.id}
      onClick={onClick}
      className={containerClasses}
    >
      {layout === 'horizontal' ? (
         <HorizontalLayout
            event={event}
            isPinned={isPinned}
            onPinClick={handlePinClick}
            timeZone={timeZone}
         />
      ) : (
         <VerticalLayout
            event={event}
            isPinned={isPinned}
            onPinClick={handlePinClick}
            onGoLiveClick={handleGoLiveClick}
            onProgressClick={handleProgressClick}
            timeZone={timeZone}
         />
      )}
    </div>
  );
};