import React, { useState, useEffect, FormEvent } from 'react';
// FIX: Switched to named imports from 'date-fns' to resolve module resolution errors.
import { format, parseISO } from 'date-fns';
import { CloseIcon, RemoveCircleIcon } from './icons';
import { Event, EventCategory, EventPriority, Transportation } from '../App';


interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveEvent: (eventData: Omit<Event, 'id' | 'taskStatus' | 'progress'> & { id?: number }) => void;
  onDeleteEvent: (eventId: number) => void;
  eventToEdit?: Event | null;
}

const AddEventModal: React.FC<AddEventModalProps> = ({ isOpen, onClose, onSaveEvent, onDeleteEvent, eventToEdit }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Personal');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState<EventPriority>('Medium');
  const [transportation, setTransportation] = useState<Transportation>('Walk');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState('');
  const [transportationDetails, setTransportationDetails] = useState('');
  const [timeError, setTimeError] = useState('');

  const formatForInput = (isoString: string) => {
      try {
        return format(parseISO(isoString), "yyyy-MM-dd'T'HH:mm");
      } catch (error) {
          // Handle invalid date strings gracefully
          const now = new Date();
          return format(now, "yyyy-MM-dd'T'HH:mm");
      }
  }

  useEffect(() => {
    if (isOpen) {
      setTimeError(''); // Reset error on open
      if (eventToEdit) {
        setTitle(eventToEdit.title);
        setCategory(eventToEdit.category);
        setLocation(eventToEdit.location);
        setPriority(eventToEdit.priority);
        setTransportation(eventToEdit.transportation || 'Walk');
        setStartTime(formatForInput(eventToEdit.startTime));
        setEndTime(formatForInput(eventToEdit.endTime));
        setDescription(eventToEdit.description || '');
        setAssignee(eventToEdit.assignee || '');
        setTransportationDetails(eventToEdit.transportationDetails || '');
      } else {
        // Reset form state for new event
        setTitle('');
        setCategory('Personal');
        setLocation('');
        setPriority('Medium');
        setTransportation('Walk');
        setDescription('');
        setAssignee('');
        setTransportationDetails('');
        
        // Default times for better UX
        const now = new Date();
        now.setSeconds(0);
        now.setMilliseconds(0);
        const defaultStart = format(now, "yyyy-MM-dd'T'HH:mm");
        now.setHours(now.getHours() + 1);
        const defaultEnd = format(now, "yyyy-MM-dd'T'HH:mm");
        
        setStartTime(defaultStart);
        setEndTime(defaultEnd);
      }
    }
  }, [isOpen, eventToEdit]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime) {
      alert('Please fill out all required fields.');
      return;
    }
    if (new Date(startTime) >= new Date(endTime)) {
      setTimeError('End time must be after start time.');
      return;
    }
    
    setTimeError('');
    const eventData = {
      title,
      category,
      location,
      priority,
      transportation,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      description,
      assignee,
      transportationDetails,
    };

    if (eventToEdit) {
      onSaveEvent({ ...eventData, id: eventToEdit.id });
    } else {
      onSaveEvent(eventData);
    }
    onClose();
  };

  const handleDelete = () => {
    if (eventToEdit) {
      onDeleteEvent(eventToEdit.id);
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }
  
  const formInputClass = "w-full bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow duration-300";
  const formLabelClass = "block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-event-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="add-event-modal-title" className="text-xl font-bold">{eventToEdit ? 'Edit Event' : 'Add New Event'}</h2>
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
            <label htmlFor="event-title" className={formLabelClass}>
              Event Title
            </label>
            <input
              type="text"
              id="event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={formInputClass}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="event-category" className={formLabelClass}>
                    Category
                </label>
                <select id="event-category" value={category} onChange={(e) => setCategory(e.target.value as EventCategory)} className={formInputClass}>
                    <option>Work</option>
                    <option>Freelance</option>
                    <option>Education</option>
                    <option>Personal</option>
                </select>
            </div>
            <div>
                <label htmlFor="event-priority" className={formLabelClass}>
                    Priority
                </label>
                <select id="event-priority" value={priority} onChange={(e) => setPriority(e.target.value as EventPriority)} className={formInputClass}>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                </select>
            </div>
          </div>
           <div>
            <label htmlFor="event-assignee" className={formLabelClass}>
                Assignee
            </label>
            <input
                type="text"
                id="event-assignee"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className={formInputClass}
                placeholder="e.g., Alex Johnson"
            />
        </div>
          <div>
            <label htmlFor="event-location" className={formLabelClass}>
              Location
            </label>
            <input
              type="text"
              id="event-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={formInputClass}
            />
          </div>

          <div>
            <label htmlFor="event-transportation" className={formLabelClass}>
                Transportation
            </label>
            <select id="event-transportation" value={transportation} onChange={(e) => setTransportation(e.target.value as Transportation)} className={formInputClass}>
                <option>Walk</option>
                <option>Cyclists</option>
                <option>Bus</option>
                <option>Tram</option>
                <option>Metro</option>
                <option>Taxi</option>
                <option>Drive</option>
            </select>
          </div>
          <div>
            <label htmlFor="event-transportation-details" className={formLabelClass}>
                Transportation Details
            </label>
            <input
                type="text"
                id="event-transportation-details"
                value={transportationDetails}
                onChange={(e) => setTransportationDetails(e.target.value)}
                className={formInputClass}
                placeholder="e.g., Tram 4, 10 min walk"
            />
          </div>
          
          <div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="event-start-time" className={formLabelClass}>
                    Start Time
                    </label>
                    <input
                    type="datetime-local"
                    id="event-start-time"
                    value={startTime}
                    onChange={(e) => {
                        setStartTime(e.target.value);
                        if (timeError) setTimeError('');
                    }}
                    className={formInputClass}
                    required
                    />
                </div>
                <div>
                    <label htmlFor="event-end-time" className={formLabelClass}>
                    End Time
                    </label>
                    <input
                    type="datetime-local"
                    id="event-end-time"
                    value={endTime}
                    onChange={(e) => {
                        setEndTime(e.target.value);
                        if (timeError) setTimeError('');
                    }}
                    className={formInputClass}
                    required
                    />
                </div>
            </div>
            {timeError && <p className="text-sm text-red-600 mt-2">{timeError}</p>}
          </div>

           <div>
              <label htmlFor="event-description" className={formLabelClass}>
                  Notes
              </label>
              <textarea
                  id="event-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`${formInputClass} min-h-[60px]`}
                  placeholder="Add a short description or notes..."
              />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            {eventToEdit && (
              <button
                type="button"
                onClick={handleDelete}
                aria-label="Delete Event"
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
              {eventToEdit ? 'Save Changes' : 'Add Event'}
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
          input[type="datetime-local"]::-webkit-calendar-picker-indicator {
            cursor: pointer;
            filter: invert(50%);
          }
          .dark input[type="datetime-local"]::-webkit-calendar-picker-indicator {
            filter: invert(1);
          }
        `}</style>
      </div>
    </div>
  );
};

export default AddEventModal;