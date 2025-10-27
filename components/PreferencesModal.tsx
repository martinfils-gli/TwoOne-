import React from 'react';
import { CloseIcon, SunIcon, MoonIcon } from './icons';
import { useTheme } from '../contexts/ThemeContext';
import { Preferences } from '../App';

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: Preferences;
  setPreferences: React.Dispatch<React.SetStateAction<Preferences>>;
}

const Toggle: React.FC<{ enabled: boolean; onChange: (enabled: boolean) => void; label: string }> = ({ enabled, onChange, label }) => (
    <label htmlFor={label} className="flex items-center justify-between cursor-pointer">
        <span className="font-semibold">{label}</span>
        <div className="relative">
            <input id={label} type="checkbox" className="sr-only" checked={enabled} onChange={(e) => onChange(e.target.checked)} />
            <div className={`block w-14 h-8 rounded-full transition-colors ${enabled ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${enabled ? 'transform translate-x-6' : ''}`}></div>
        </div>
    </label>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider">{title}</h3>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm space-y-4">
            {children}
        </div>
    </div>
);

const timezones = [
  'UTC',
  'GMT',
  'America/New_York', // Eastern
  'America/Chicago', // Central
  'America/Denver', // Mountain
  'America/Los_Angeles', // Pacific
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Dubai',
  'Australia/Sydney',
];

const currencies: Preferences['currency'][] = ['USD', 'EUR', 'GBP', 'JPY', 'PLN'];

const PreferencesModal: React.FC<PreferencesModalProps> = ({ isOpen, onClose, preferences, setPreferences }) => {
  const { theme, toggleTheme } = useTheme();

  if (!isOpen) {
    return null;
  }

  const handleNotificationChange = (key: keyof Preferences['notifications'], value: boolean) => {
      setPreferences(prev => ({
          ...prev,
          notifications: {
              ...prev.notifications,
              [key]: value,
          }
      }));
  };
  
  const handleTimeZoneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPreferences(prev => ({
        ...prev,
        timeZone: e.target.value,
    }));
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPreferences(prev => ({
        ...prev,
        currency: e.target.value as Preferences['currency'],
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preferences-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-end sm:items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 sm:border-none rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md text-slate-800 dark:text-slate-200 relative transform transition-all duration-300 opacity-0 animate-fade-in-up sm:animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 id="preferences-modal-title" className="text-xl font-bold">Preferences</h2>
          <button
            aria-label="Close modal"
            onClick={onClose}
            className="p-1 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </header>

        <main className="p-4 space-y-6 max-h-[70vh] overflow-y-auto">
            <Section title="Appearance">
                <div className="flex items-center justify-between">
                    <span className="font-semibold">Theme</span>
                    <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-700 p-1 rounded-full">
                        <button onClick={theme === 'dark' ? toggleTheme : undefined} className={`p-2 rounded-full flex items-center gap-2 ${theme === 'light' ? 'bg-white shadow' : ''}`}>
                            <SunIcon className="w-5 h-5"/>
                            <span className={`text-sm font-semibold pr-1 ${theme === 'light' ? 'block' : 'hidden'}`}>Light</span>
                        </button>
                        <button onClick={theme === 'light' ? toggleTheme : undefined} className={`p-2 rounded-full flex items-center gap-2 ${theme === 'dark' ? 'bg-slate-800 shadow' : ''}`}>
                            <MoonIcon className="w-5 h-5"/>
                            <span className={`text-sm font-semibold pr-1 ${theme === 'dark' ? 'block' : 'hidden'}`}>Dark</span>
                        </button>
                    </div>
                </div>
            </Section>

            <Section title="Localization">
                <div className="flex items-center justify-between">
                    <label htmlFor="timezone-select" className="font-semibold">Time Zone</label>
                    <select
                        id="timezone-select"
                        value={preferences.timeZone}
                        onChange={handleTimeZoneChange}
                        className="w-1/2 bg-slate-200 dark:bg-slate-700 border-transparent rounded-lg py-2 px-3 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm font-semibold"
                    >
                        {!timezones.includes(preferences.timeZone) && <option value={preferences.timeZone}>{preferences.timeZone.replace(/_/g, ' ')}</option>}
                        {timezones.map(tz => (
                            <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center justify-between">
                    <label htmlFor="currency-select" className="font-semibold">Currency</label>
                    <select
                        id="currency-select"
                        value={preferences.currency}
                        onChange={handleCurrencyChange}
                        className="w-1/2 bg-slate-200 dark:bg-slate-700 border-transparent rounded-lg py-2 px-3 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm font-semibold"
                    >
                        {currencies.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </Section>

            <Section title="Notifications">
                <Toggle label="Live Event Alerts" enabled={preferences.notifications.liveEvents} onChange={v => handleNotificationChange('liveEvents', v)} />
                <Toggle label="Upcoming Event Reminders" enabled={preferences.notifications.upcomingEvents} onChange={v => handleNotificationChange('upcomingEvents', v)} />
                <Toggle label="Promotions & Offers" enabled={preferences.notifications.promotions} onChange={v => handleNotificationChange('promotions', v)} />
                <Toggle label="Goal Milestones" enabled={preferences.notifications.goalMilestones} onChange={v => handleNotificationChange('goalMilestones', v)} />
            </Section>

        </main>
        
        <style>{`
          @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
           @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(100%); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up { 
              animation-name: fade-in-up;
          }
          @media (min-width: 640px) {
              .sm\\:animate-fade-in-scale {
                  animation-name: fade-in-scale;
              }
          }
        `}</style>
      </div>
    </div>
  );
};

export default PreferencesModal;