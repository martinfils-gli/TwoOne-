import React, { useState, useEffect } from 'react';
// FIX: Switched to named imports from 'date-fns' to resolve module resolution errors.
import { isWithinInterval, isFuture, isPast, parseISO } from 'date-fns';
import { PlusIcon, PinIcon, ReceiptIcon, FlagIcon, BucketIcon } from './icons';
import AddEventModal from './AddEventModal';
// FIX: Renamed BucketListItem to BucketItem to match the export from App.tsx.
import { Event, EventPriority, Transportation, Goal, GoalStatus, TaskStatus, BucketItem } from '../App';
import { EventCard } from './EventCard';
import AddGoalModal from './AddGoalModal';
import { GoalCard } from './GoalCard';
import BucketListItemCard from './BucketListItemCard';
import AddBucketItemModal from './AddBucketItemModal';

const EventGroup: React.FC<{ 
    title: React.ReactNode; 
    events: Event[]; 
    badgeColor: string; 
    onEventClick: (event: Event) => void;
    pinnedEventIds: number[];
    onTogglePin: (eventId: number) => void;
    onUpdateEventStatus: (eventId: number, newStatus: Partial<Pick<Event, 'taskStatus' | 'isManuallyLive'>>) => void;
    timeZone: string;
}> = ({ title, events, badgeColor, onEventClick, pinnedEventIds, onTogglePin, onUpdateEventStatus, timeZone }) => (
    <div>
        <div className="flex items-center space-x-3 mb-4 px-4">
            <div className="flex items-center space-x-2 text-lg font-bold text-gray-900 dark:text-slate-100">
                {title}
            </div>
            <span className={`text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${badgeColor}`}>{events.length}</span>
        </div>
        <div className="space-y-4 px-4">
            {events.map(event => 
                <EventCard 
                    key={event.id} 
                    event={event} 
                    isActive={false} // Active state is less relevant in a list view
                    onClick={() => onEventClick(event)} 
                    isPinned={pinnedEventIds.includes(event.id)}
                    onTogglePin={onTogglePin}
                    onUpdateStatus={onUpdateEventStatus}
                    layout="vertical"
                    timeZone={timeZone}
                />
            )}
        </div>
    </div>
);

const GoalGroup: React.FC<{ 
    title: React.ReactNode; 
    goals: Goal[]; 
    badgeColor: string; 
    onGoalClick: (goal: Goal) => void;
    pinnedGoalIds: number[];
    onTogglePin: (goalId: number) => void;
}> = ({ title, goals, badgeColor, onGoalClick, pinnedGoalIds, onTogglePin }) => (
    <div>
        <div className="flex items-center space-x-3 mb-4 px-4">
            <div className="flex items-center space-x-2 text-lg font-bold text-gray-900 dark:text-slate-100">
                {title}
            </div>
            <span className={`text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${badgeColor}`}>{goals.length}</span>
        </div>
        <div className="space-y-4 px-4">
            {goals.map(goal => 
                <GoalCard 
                    key={goal.id} 
                    goal={goal}
                    onClick={() => onGoalClick(goal)}
                    isPinned={pinnedGoalIds.includes(goal.id)}
                    onTogglePin={onTogglePin}
                />
            )}
        </div>
    </div>
);

interface ScheduleSectionProps {
    events: Event[];
    onSaveEvent: (eventData: Omit<Event, 'id' | 'taskStatus'> & { id?: number }) => void;
    onUpdateEventStatus: (eventId: number, newStatus: Partial<Pick<Event, 'taskStatus' | 'isManuallyLive'>>) => void;
    onDeleteEvent: (eventId: number) => void;
    pinnedEventIds: number[];
    onTogglePin: (eventId: number) => void;
    timeZone: string;
    // FIX: Changed prop names and types to match App.tsx and BucketItem type.
    bucketItems: BucketItem[];
    onSaveBucketItem: (itemData: Omit<BucketItem, 'id'> & { id?: number }) => void;
    onDeleteBucketItem: (itemId: number) => void;
    goals: Goal[];
    onSaveGoal: (goalData: Omit<Goal, 'id'> & { id?: number }) => void;
    onDeleteGoal: (goalId: number) => void;
    pinnedGoalIds: number[];
    onToggleGoalPin: (goalId: number) => void;
}

const ScheduleSection: React.FC<ScheduleSectionProps> = ({ 
    events, onSaveEvent, onUpdateEventStatus, onDeleteEvent, pinnedEventIds, onTogglePin, timeZone,
    // FIX: Changed prop names to match what is passed from App.tsx.
    bucketItems, onSaveBucketItem, onDeleteBucketItem,
    goals, onSaveGoal, onDeleteGoal, pinnedGoalIds, onToggleGoalPin 
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
    const [activeSubTab, setActiveSubTab] = useState<'tasks' | 'pinned' | 'goals' | 'bucketlist'>('tasks');
    const [sortBy, setSortBy] = useState<'startTime' | 'priority'>('startTime');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const [isBucketItemModalOpen, setIsBucketItemModalOpen] = useState(false);
    // FIX: Renamed BucketListItem to BucketItem.
    const [editingBucketItem, setEditingBucketItem] = useState<BucketItem | null>(null);
    const [promotedBucketItemId, setPromotedBucketItemId] = useState<number | null>(null);
    
    const handleOpenAddModal = () => {
         if (activeSubTab === 'goals') {
            setEditingGoal(null);
            setIsGoalModalOpen(true);
        } else if (activeSubTab === 'tasks') {
            setEditingEvent(null);
            setIsModalOpen(true);
        } else if (activeSubTab === 'bucketlist') {
            setEditingBucketItem(null);
            setIsBucketItemModalOpen(true);
        }
    };

    const handleOpenEditModal = (event: Event) => {
        setEditingEvent(event);
        setIsModalOpen(true);
    };
    
    const handleOpenEditGoalModal = (goal: Goal) => {
        setEditingGoal(goal);
        setIsGoalModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingEvent(null);
        setIsGoalModalOpen(false);
        setEditingGoal(null);
        setIsBucketItemModalOpen(false);
        setEditingBucketItem(null);
        setPromotedBucketItemId(null);
    };

    // FIX: Renamed BucketListItem to BucketItem.
    const handleOpenEditBucketItemModal = (item: BucketItem) => {
        setEditingBucketItem(item);
        setIsBucketItemModalOpen(true);
    };

    // FIX: Renamed BucketListItem to BucketItem.
    const handlePromoteBucketItem = (item: BucketItem) => {
        setPromotedBucketItemId(item.id);
        const now = new Date();
        // Create a temporary event shell to pre-fill the modal
        const tempEvent: Event = {
            id: Date.now(), // Temporary ID for react key, won't be saved
            title: item.title,
            category: 'Personal',
            priority: 'Medium',
            location: '',
            startTime: now.toISOString(),
            endTime: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
            taskStatus: 'Pending',
        };
        // We pass the temp event, but remove the temporary ID before saving
        setEditingEvent(tempEvent);
        setIsModalOpen(true);
    };

    const handleSaveEventAndPromote = (eventData: Omit<Event, 'id' | 'taskStatus'> & { id?: number }) => {
        const { id, ...restData } = eventData;
        const dataToSave = promotedBucketItemId ? restData : eventData;
        onSaveEvent(dataToSave as any); // Save new event without temp ID

        if (promotedBucketItemId) {
            // FIX: Changed prop name to match App.tsx.
            onDeleteBucketItem(promotedBucketItemId);
            setPromotedBucketItemId(null);
        }
    };

    const priorityOrder: Record<EventPriority, number> = {
        'High': 1,
        'Medium': 2,
        'Low': 3
    };

    const sortEvents = (eventsToSort: Event[]): Event[] => {
        return [...eventsToSort].sort((a, b) => {
            if (sortBy === 'startTime') {
                const timeA = new Date(a.startTime).getTime();
                const timeB = new Date(b.startTime).getTime();
                return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
            } else { // sortBy === 'priority'
                const priorityA = priorityOrder[a.priority];
                const priorityB = priorityOrder[b.priority];
                if (priorityA !== priorityB) {
                    return sortOrder === 'asc' ? priorityA - priorityB : priorityB - priorityA;
                }
                // If priorities are the same, sort by start time as a secondary criterion
                const timeA = new Date(a.startTime).getTime();
                const timeB = new Date(b.startTime).getTime();
                return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
            }
        });
    };

    const now = new Date();
    
    const liveEventsRaw = events.filter(e => {
        try {
            return isWithinInterval(now, { start: parseISO(e.startTime), end: parseISO(e.endTime) });
        } catch (error) {
            return false;
        }
    });
    const upcomingEventsRaw = events.filter(e => isFuture(parseISO(e.startTime)));
    const completedEventsRaw = events.filter(e => isPast(parseISO(e.endTime)));
    const pinnedEventsRaw = events.filter(event => pinnedEventIds.includes(event.id));


    const liveEvents = sortEvents(liveEventsRaw);
    const upcomingEvents = sortEvents(upcomingEventsRaw);
    const completedEvents = sortEvents(completedEventsRaw);
    const pinnedEvents = sortEvents(pinnedEventsRaw);
    const pinnedGoals = goals.filter(goal => pinnedGoalIds.includes(goal.id)).sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());

    const inProgressGoals = goals.filter(g => g.status === 'In Progress');
    const notStartedGoals = goals.filter(g => g.status === 'Not Started');
    const completedGoals = goals.filter(g => g.status === 'Completed');

    const getAddButtonAriaLabel = () => {
        switch (activeSubTab) {
            case 'goals': return "Add new goal";
            case 'tasks': return "Add new event";
            case 'bucketlist': return "Add new bucket list idea";
            default: return "Add new item";
        }
    };
    
    const tabs = [
        { id: 'tasks', label: 'Tasks', icon: <ReceiptIcon className="w-5 h-5" /> },
        { id: 'goals', label: 'Goals', icon: <FlagIcon className="w-5 h-5" /> },
        { id: 'bucketlist', label: 'Bucket List', icon: <BucketIcon className="w-5 h-5" /> }
    ];

    return (
        <>
            <header className="px-4 pt-4">
                 <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-extrabold text-gray-900 dark:text-slate-100">My Schedule</h2>
                    <button
                        onClick={handleOpenAddModal}
                        aria-label={getAddButtonAriaLabel()}
                        disabled={activeSubTab === 'pinned'}
                        className="bg-purple-600 text-white p-2 rounded-full shadow-md hover:bg-purple-700 transition-transform transform hover:scale-110 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                    >
                        <PlusIcon className="w-5 h-5" />
                    </button>
                </div>
                 {activeSubTab === 'tasks' && (
                    <div className="flex items-center space-x-2 mt-4">
                        <div className="flex-1">
                            <label htmlFor="sort-by" className="sr-only">Sort by</label>
                            <select 
                                id="sort-by"
                                value={sortBy} 
                                onChange={(e) => setSortBy(e.target.value as 'startTime' | 'priority')}
                                className="w-full bg-slate-100 dark:bg-slate-800 border-transparent rounded-lg py-2 px-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow duration-300 text-sm font-semibold text-gray-700 dark:text-slate-200"
                            >
                                <option value="startTime">Sort by Time</option>
                                <option value="priority">Sort by Priority</option>
                            </select>
                        </div>
                        <div className="flex-1">
                            <label htmlFor="sort-order" className="sr-only">Sort order</label>
                            <select 
                                id="sort-order"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                                className="w-full bg-slate-100 dark:bg-slate-800 border-transparent rounded-lg py-2 px-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow duration-300 text-sm font-semibold text-gray-700 dark:text-slate-200"
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>
                        </div>
                    </div>
                )}
            </header>

            <nav className="px-4 py-3 my-4 flex items-center space-x-3 overflow-x-auto scrollbar-hide">
                <button
                    aria-label="Pinned items"
                    onClick={() => setActiveSubTab('pinned')}
                    className={`p-3 rounded-2xl flex-shrink-0 transition-all duration-300 transform relative ${
                        activeSubTab === 'pinned'
                            ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-lg shadow-purple-500/30'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                    }`}
                >
                    <PinIcon className="w-6 h-6" />
                    {(pinnedEvents.length + pinnedGoals.length) > 0 && (
                        <span className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ring-2 ring-slate-50 dark:ring-slate-900 transition-colors ${
                            activeSubTab === 'pinned'
                                ? 'bg-white text-purple-600'
                                : 'bg-purple-500 text-white'
                        }`}>
                            {pinnedEvents.length + pinnedGoals.length}
                        </span>
                    )}
                </button>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSubTab(tab.id as any)}
                        className={`flex items-center space-x-2 font-bold px-4 py-3 rounded-2xl transition-all duration-300 transform text-sm ${
                            activeSubTab === tab.id
                                ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-lg shadow-purple-500/30'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </nav>


            <main className="pb-4 space-y-6">
                {activeSubTab === 'tasks' && (
                    <>
                        {liveEvents.length > 0 && <EventGroup 
                            title={<>
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                                <span>Live</span>
                            </>} 
                            events={liveEvents} 
                            badgeColor="bg-red-500"
                            onEventClick={handleOpenEditModal}
                            pinnedEventIds={pinnedEventIds}
                            onTogglePin={onTogglePin}
                            onUpdateEventStatus={onUpdateEventStatus}
                            timeZone={timeZone}
                        />}
                        {upcomingEvents.length > 0 && <EventGroup 
                            title="Upcoming" 
                            events={upcomingEvents} 
                            badgeColor="bg-purple-500"
                            onEventClick={handleOpenEditModal}
                            pinnedEventIds={pinnedEventIds}
                            onTogglePin={onTogglePin}
                            onUpdateEventStatus={onUpdateEventStatus}
                            timeZone={timeZone}
                        />}
                        {completedEvents.length > 0 && <EventGroup 
                            title="Completed" 
                            events={completedEvents} 
                            badgeColor="bg-green-500"
                            onEventClick={handleOpenEditModal}
                            pinnedEventIds={pinnedEventIds}
                            onTogglePin={onTogglePin}
                            onUpdateEventStatus={onUpdateEventStatus}
                            timeZone={timeZone}
                        />}
                         {(liveEvents.length === 0 && upcomingEvents.length === 0 && completedEvents.length === 0) && (
                            <div className="text-center py-10 px-4 text-gray-500 dark:text-slate-400">
                                <ReceiptIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
                                <h3 className="mt-2 text-lg font-semibold text-gray-800 dark:text-slate-200">No Tasks Yet</h3>
                                <p className="mt-1 text-sm">Click the '+' button to add a new event.</p>
                            </div>
                        )}
                    </>
                )}

                {activeSubTab === 'pinned' && (
                     <>
                        {pinnedEvents.length > 0 && (
                            <EventGroup 
                                title="Pinned Events" 
                                events={pinnedEvents} 
                                badgeColor="bg-yellow-500"
                                onEventClick={handleOpenEditModal}
                                pinnedEventIds={pinnedEventIds}
                                onTogglePin={onTogglePin}
                                onUpdateEventStatus={onUpdateEventStatus}
                                timeZone={timeZone}
                            />
                        )}
                        {pinnedGoals.length > 0 && (
                             <div className={pinnedEvents.length > 0 ? "mt-6" : ""}>
                                <GoalGroup
                                    title="Pinned Goals"
                                    goals={pinnedGoals}
                                    badgeColor="bg-yellow-500"
                                    onGoalClick={handleOpenEditGoalModal}
                                    pinnedGoalIds={pinnedGoalIds}
                                    onTogglePin={onToggleGoalPin}
                                />
                             </div>
                        )}
                        {pinnedEvents.length === 0 && pinnedGoals.length === 0 ? (
                            <div className="text-center py-10 px-4 text-gray-500 dark:text-slate-400">
                                <PinIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
                                <h3 className="mt-2 text-lg font-semibold text-gray-800 dark:text-slate-200">No Pinned Items</h3>
                                <p className="mt-1 text-sm">Click the pin icon on an event or goal to keep it here.</p>
                            </div>
                        ) : null}
                    </>
                )}

                {activeSubTab === 'goals' && (
                    <>
                        {inProgressGoals.length > 0 && <GoalGroup 
                            title="In Progress" 
                            goals={inProgressGoals} 
                            badgeColor="bg-blue-500"
                            onGoalClick={handleOpenEditGoalModal}
                            pinnedGoalIds={pinnedGoalIds}
                            onTogglePin={onToggleGoalPin}
                        />}
                        {notStartedGoals.length > 0 && <GoalGroup 
                            title="Not Started" 
                            goals={notStartedGoals} 
                            badgeColor="bg-slate-500"
                            onGoalClick={handleOpenEditGoalModal}
                            pinnedGoalIds={pinnedGoalIds}
                            onTogglePin={onToggleGoalPin}
                        />}
                        {completedGoals.length > 0 && <GoalGroup 
                            title="Completed" 
                            goals={completedGoals} 
                            badgeColor="bg-green-500"
                            onGoalClick={handleOpenEditGoalModal}
                            pinnedGoalIds={pinnedGoalIds}
                            onTogglePin={onToggleGoalPin}
                        />}
                        {(goals.length === 0) && (
                            <div className="text-center py-10 px-4 text-gray-500 dark:text-slate-400">
                                <FlagIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
                                <h3 className="mt-2 text-lg font-semibold text-gray-800 dark:text-slate-200">No Goals Yet</h3>
                                <p className="mt-1 text-sm">Click the '+' button to add a new goal.</p>
                            </div>
                        )}
                    </>
                )}
                 {activeSubTab === 'bucketlist' && (
                    <div className="px-4">
                        {bucketItems.length > 0 ? (
                            <div className="space-y-3">
                                {bucketItems.map(item => (
                                    <BucketListItemCard
                                        key={item.id}
                                        item={item}
                                        onEdit={() => handleOpenEditBucketItemModal(item)}
                                        onPromote={() => handlePromoteBucketItem(item)}
                                        onDelete={() => onDeleteBucketItem(item.id)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10 px-4 text-gray-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
                                <BucketIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
                                <h3 className="mt-2 text-lg font-semibold text-gray-800 dark:text-slate-200">Your Bucket List is Empty</h3>
                                <p className="mt-1 text-sm">Use the '+' button to add an idea or something you've always wanted to do.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
             <AddEventModal 
                isOpen={isModalOpen} 
                onClose={handleCloseModal} 
                onSaveEvent={handleSaveEventAndPromote}
                onDeleteEvent={onDeleteEvent}
                eventToEdit={editingEvent}
            />
            <AddGoalModal 
                isOpen={isGoalModalOpen} 
                onClose={handleCloseModal} 
                onSaveGoal={onSaveGoal}
                onDeleteGoal={onDeleteGoal}
                goalToEdit={editingGoal}
            />
            <AddBucketItemModal
                isOpen={isBucketItemModalOpen}
                onClose={handleCloseModal}
                onSave={onSaveBucketItem}
                itemToEdit={editingBucketItem}
            />
        </>
    );
};

export default ScheduleSection;