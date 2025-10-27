import React from 'react';
import LiveSection from './LiveSection';
import PopularSection from './PopularSection';
import PromotionsSection from './PromotionsSection';
import { Event } from '../../App';

interface ForYouSectionProps {
  onNavigateToSchedule: () => void;
  events: Event[];
  pinnedEventIds: number[];
  onTogglePin: (eventId: number) => void;
  timeZone: string;
  onUpdateEventStatus: (eventId: number, newStatus: Partial<Pick<Event, 'taskStatus' | 'isManuallyLive' | 'progress'>>) => void;
}

const ForYouSection: React.FC<ForYouSectionProps> = ({ onNavigateToSchedule, events, pinnedEventIds, onTogglePin, onUpdateEventStatus, timeZone }) => {
  return (
    <>
      <PromotionsSection showTitle={false} />
      <LiveSection onNavigateToSchedule={onNavigateToSchedule} events={events} pinnedEventIds={pinnedEventIds} onTogglePin={onTogglePin} onUpdateEventStatus={onUpdateEventStatus} timeZone={timeZone} />
      <PopularSection />
    </>
  );
};

export default ForYouSection;