import React, { useMemo, useState, useEffect } from 'react';
import { format, isFuture } from 'date-fns';
import { ChevronRightIcon, CalendarIcon } from '../icons';
import { Event } from '../../App';
import { EventCard } from '../scheduler/EventCard';

interface LiveSectionProps {
  onNavigateToSchedule: () => void;
  events: Event[];
  pinnedEventIds: number[];
  onTogglePin: (eventId: number) => void;
  timeZone: string;
  onUpdateEventStatus: (eventId: number, newStatus: Partial<Pick<Event, 'taskStatus' | 'isManuallyLive' | 'progress'>>) => void;
}

const LiveSection: React.FC<LiveSectionProps> = ({ onNavigateToSchedule, events, pinnedEventIds, onTogglePin, onUpdateEventStatus, timeZone }) => {

  const liveAndUpcomingEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter(e => isFuture(new Date(e.endTime)) || new Date(e.startTime) <= now && new Date(e.endTime) >= now) // Filter out completed events
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()); // Sort by start time
  }, [events]);

  const eventsToShow = liveAndUpcomingEvents.slice(0, 3);
  
  const isLivePresent = useMemo(() => liveAndUpcomingEvents.some(e => 
      new Date(e.startTime).getTime() <= new Date().getTime()
  ), [liveAndUpcomingEvents]);

  let sectionTitle = "Upcoming Events";
  if (liveAndUpcomingEvents.length === 0) {
      sectionTitle = "Events";
  } else if (isLivePresent) {
      sectionTitle = "Live & Upcoming";
  }

  const totalEvents = liveAndUpcomingEvents.length;
  
  const todayDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone,
  });

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-baseline space-x-3">
          <div className="flex items-center space-x-2">
            <h3 className="text-xl font-bold dark:text-slate-100">{sectionTitle}</h3>
            {totalEvents > 0 && (
              <span className="bg-sky-500 text-white text-xs font-bold w-6 h-5 flex items-center justify-center rounded-full">{totalEvents}</span>
            )}
          </div>
          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">{todayDate}</span>
        </div>
        <button onClick={onNavigateToSchedule} className="text-sm text-sky-600 hover:opacity-80 flex items-center font-semibold">
          <span>View all</span>
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="space-y-4">
        {eventsToShow.length > 0 ? eventsToShow.map(event => (
            <EventCard 
                key={event.id} 
                event={event}
                isActive={false}
                onClick={onNavigateToSchedule}
                isPinned={pinnedEventIds.includes(event.id)}
                onTogglePin={onTogglePin}
                onUpdateStatus={onUpdateEventStatus}
                layout="vertical"
                timeZone={timeZone}
            />
        )) : (
            <div className="text-center py-10 px-4 text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
                <CalendarIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600" />
                <h3 className="mt-2 text-lg font-semibold text-gray-800 dark:text-slate-200">No Live or Upcoming Events</h3>
                <p className="mt-1 text-sm">Your active schedule will appear here. Add new events from the Schedule tab.</p>
            </div>
        )}
      </div>
    </section>
  );
};

export default LiveSection;