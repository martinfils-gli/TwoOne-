import React from 'react';
import { BellIcon, SettingsIcon } from './icons';
import { Logo } from './Logo';

interface GlobalHeaderProps {
  title: string;
  onOpenPreferences: () => void;
  onLogoClick: () => void;
}

const GlobalHeader: React.FC<GlobalHeaderProps> = ({ title, onOpenPreferences, onLogoClick }) => {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between bg-white px-4 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-3">
        <button onClick={onLogoClick} aria-label="Go to homepage and refresh">
          <Logo className="h-8 w-8" />
        </button>
      </div>
      <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 absolute left-1/2 -translate-x-1/2">
        {title}
      </h1>
      <div className="flex items-center gap-2">
        <button
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <BellIcon className="h-6 w-6" />
          <span className="absolute right-2 top-2 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-500"></span>
          </span>
          <span className="sr-only">New notifications</span>
        </button>
        <button
          onClick={onOpenPreferences}
          aria-label="Open settings"
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <SettingsIcon className="h-6 w-6" />
        </button>
      </div>
    </header>
  );
};

export default GlobalHeader;
