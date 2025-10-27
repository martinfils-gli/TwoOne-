import React, { useState, useMemo, useEffect } from 'react';
import { PersonalBankCore, DisasterSimulator, Transaction as CoreTransaction, Goal as CoreGoal, AuditReport } from './lib/PersonalBankCore';
import { useTheme } from './contexts/ThemeContext';
import useLocalStorage from './hooks/useLocalStorage';

// Component Imports
import GlobalHeader from './components/GlobalHeader';
import SubHeaderNav from './components/home/SubHeaderNav';
import ForYouSection from './components/home/ForYouSection';
import ScheduleSection from './components/scheduler/ScheduleSection';
import PromotionsSection from './components/home/PromotionsSection';
import StatisticsSection from './components/home/StatisticsSection';
import BottomNav from './components/BottomNav';
import PreferencesModal from './components/PreferencesModal';
import FinanceSection from './components/finance/FinanceSection';
import FinanceSubNav from './components/finance/FinanceSubNav';
import { PlusIcon } from './components/icons';
import AddEventModal from './components/scheduler/AddEventModal';
import AddGoalModal from './components/scheduler/AddGoalModal';
import AddBucketItemModal from './components/scheduler/AddBucketItemModal';


// Category Definitions
export const expenseCategoryGroups: { [group: string]: string[] } = {
    'Core Living': [
        'Rent',
        'Bills',
        'Internet',
        'Phone',
        'Food & Groceries',
        'Transportation',
    ],
    'Financial Obligation': [
        'Loan & Debt Payment',
        'Insurance',
        'Taxes',
        'Fees',
    ],
    'Personal & Lifestyle': [
        'Dining Out & Takeaways',
        'Clothing & Personal Care',
        'Entertainment & Subscriptions',
        'Hobbies & Leisure',
    ],
    'Education & Development': [
        'Tuition & School Fees',
        'Books, Courses, Materials',
    ],
    'Health & Wellness': [
        'Medical & Pharmacy',
        'Fitness & Sport',
    ],
    'Family & Social': [
        'Childcare & School Expenses',
        'Family Support',
        'Remittances',
        'Gifts & Celebrations',
        'Donations',
    ],
    'Unexpected & Irregular': [
        'Emergencies',
        'One-Time Purchase',
    ],
};

export const incomeCategories: string[] = ['Salary', 'Freelance', 'Investment', 'Side Hustle', 'Top-up'];

// Type Exports
export type TransactionType = 'Income' | 'Expense';

export type TransactionCategory = string;

export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string;
  isRecurring?: boolean;
  dueDate?: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY' | 'PLN';
}

export type EventCategory = 'Work' | 'Freelance' | 'Education' | 'Personal';
export type EventPriority = 'High' | 'Medium' | 'Low';
export type Transportation = 'Walk' | 'Cyclists' | 'Bus' | 'Tram' | 'Metro' | 'Taxi' | 'Drive';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface Event {
    id: number;
    title: string;
    category: EventCategory;
    priority: EventPriority;
    location: string;
    startTime: string; // ISO string
    endTime: string; // ISO string
    taskStatus: TaskStatus;
    description?: string;
    assignee?: string;
    transportation?: Transportation;
    transportationDetails?: string;
    isManuallyLive?: boolean;
    progress?: number | null;
}

export type GoalStatus = 'Not Started' | 'In Progress' | 'Completed';
export type GoalCategory = 'Work' | 'Education' | 'Personal' | 'Finance' | 'Vacation';

export interface Goal {
    id: number;
    title: string;
    category: GoalCategory;
    targetDate: string; // ISO string
    status: GoalStatus;
    description?: string;
    progress?: number;
    imageUrl?: string;
    priority?: EventPriority;
    currentAmount?: number;
    targetAmount?: number;
    monthlyContribution?: number;
}

export interface BucketItem {
    id: number;
    title: string;
    imageUrl?: string;
}

export type SavingsCategory = 'Emergency Fund' | 'Retirement' | 'Travel' | 'Education';

export interface SavingsGoal {
    id: number;
    category: SavingsCategory;
    description?: string;
    currentAmount: number;
    goalAmount: number;
}

export interface Budget {
    id: number;
    category: TransactionCategory;
    limit: number;
}

export interface Preferences {
    notifications: {
        liveEvents: boolean;
        upcomingEvents: boolean;
        promotions: boolean;
        goalMilestones: boolean;
    };
    timeZone: string;
    currency: 'USD' | 'EUR' | 'GBP' | 'JPY' | 'PLN';
}

export interface Account {
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY' | 'PLN';
  balance: number;
  iban?: string;
}

// --- Sample Data ---
const initialEvents: Event[] = [
    { id: 1, title: 'Team Sync Meeting', category: 'Work', priority: 'High', location: 'Office Room 4B', startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), endTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(), taskStatus: 'In Progress', progress: 50, transportation: 'Drive' },
    { id: 2, title: 'Design Review', category: 'Freelance', priority: 'Medium', location: 'Zoom', startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), taskStatus: 'Pending' },
    { id: 3, title: 'Gym Session', category: 'Personal', priority: 'Low', location: 'Fitness First', startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), endTime: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString(), taskStatus: 'Pending', transportation: 'Walk' },
];
const initialGoals: Goal[] = [
    { id: 1, title: 'Finish Q3 Report', category: 'Work', targetDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'In Progress', progress: 60, priority: 'High' },
    { id: 2, title: 'Save for Vacation', category: 'Vacation', targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), status: 'Not Started', currentAmount: 150, targetAmount: 2000, monthlyContribution: 100, priority: 'Medium' },
    { id: 3, title: 'Learn TypeScript', category: 'Education', targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), status: 'In Progress', progress: 25, priority: 'Low' },
];

const initialBucketItems: BucketItem[] = [
    { id: 1, title: 'Go skydiving', imageUrl: 'https://images.unsplash.com/photo-1596716016331-a9d5a75f284e?q=80&w=800' },
    { id: 2, title: 'Learn to play guitar', imageUrl: 'https://images.unsplash.com/photo-1550291652-6ea9114a47b1?q=80&w=800' },
];

const initialTransactions: Transaction[] = [
  { id: 1, title: "Salary", amount: 3500, type: 'Income', category: 'Salary', date: new Date(new Date().setDate(1)).toISOString(), currency: 'USD' },
  { id: 2, title: "Rent", amount: 1200, type: 'Expense', category: 'Rent', date: new Date(new Date().setDate(2)).toISOString(), isRecurring: true, dueDate: new Date(new Date().setDate(5)).toISOString(), currency: 'USD' },
  { id: 3, title: "Groceries", amount: 150, type: 'Expense', category: 'Food & Groceries', date: new Date(new Date().setDate(3)).toISOString(), currency: 'USD' },
  { id: 4, title: "Netflix Subscription", amount: 15.99, type: 'Expense', category: 'Entertainment & Subscriptions', date: new Date(new Date().setDate(5)).toISOString(), isRecurring: true, currency: 'USD' },
  { id: 5, title: "Freelance Project", amount: 800, type: 'Income', category: 'Freelance', date: new Date(new Date().setDate(10)).toISOString(), currency: 'USD' },
];

const initialSavingsGoals: SavingsGoal[] = [
    { id: 1, category: 'Emergency Fund', currentAmount: 5000, goalAmount: 10000, description: '6 months of expenses' },
    { id: 2, category: 'Travel', currentAmount: 1200, goalAmount: 5000, description: 'Trip to Japan' },
];

const initialBudgets: Budget[] = [
    { id: 1, category: 'Food & Groceries', limit: 400 },
    { id: 2, category: 'Entertainment & Subscriptions', limit: 100 },
];

const initialAccounts: Account[] = [
  { currency: 'USD', balance: 5420.50, iban: 'US12345678901234567890' },
  { currency: 'EUR', balance: 1250.75, iban: 'DE89370400440532013000' },
  { currency: 'PLN', balance: 850.00, iban: 'PL61109010140000071219812874' },
];


type MainTab = 'Home' | 'Schedule' | 'Finance' | 'Games' | 'Chat';
type HomeSubTab = 'Thou' | 'Booster' | 'Data';
export type ScheduleSubTab = 'tasks' | 'pinned' | 'goals' | 'bucket';
export type FinanceTab = 'Overview' | 'Expenses' | 'Income' | 'Savings';


const App: React.FC = () => {
  const { theme } = useTheme();

  // Main navigation state
  const [activeMainTab, setActiveMainTab] = useLocalStorage<MainTab>('activeMainTab', 'Home');

  // Sub-navigation states
  const [activeHomeTab, setActiveHomeTab] = useLocalStorage<HomeSubTab>('activeHomeTab', 'Thou');
  const [activeScheduleTab, setActiveScheduleTab] = useLocalStorage<ScheduleSubTab>('activeScheduleTab', 'tasks');
  const [activeFinanceTab, setActiveFinanceTab] = useLocalStorage<FinanceTab>('activeFinanceTab', 'Overview');
  
  // Data states
  const [events, setEvents] = useLocalStorage<Event[]>('events', initialEvents);
  const [goals, setGoals] = useLocalStorage<Goal[]>('goals', initialGoals);
  const [bucketItems, setBucketItems] = useLocalStorage<BucketItem[]>('bucketItems', initialBucketItems);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', initialTransactions);
  const [savingsGoals, setSavingsGoals] = useLocalStorage<SavingsGoal[]>('savingsGoals', initialSavingsGoals);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', initialBudgets);
  const [accounts, setAccounts] = useLocalStorage<Account[]>('accounts', initialAccounts);

  const [pinnedEventIds, setPinnedEventIds] = useLocalStorage<number[]>('pinnedEventIds', []);
  const [pinnedGoalIds, setPinnedGoalIds] = useLocalStorage<number[]>('pinnedGoalIds', []);
  
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [preferences, setPreferences] = useLocalStorage<Preferences>('preferences', {
    notifications: {
        liveEvents: true,
        upcomingEvents: true,
        promotions: false,
        goalMilestones: true,
    },
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    currency: 'USD',
  });

  // Derived state
  const liveEventsCount = useMemo(() => {
    const now = new Date();
    return events.filter(e => new Date(e.startTime) <= now && new Date(e.endTime) >= now).length;
  }, [events]);


  // Event Handlers
  const handleSaveEvent = (eventData: Omit<Event, 'id' | 'taskStatus'> & { id?: number }) => {
    setEvents(prevEvents => {
      if (eventData.id) {
        return prevEvents.map(e => e.id === eventData.id ? { ...e, ...eventData } : e);
      } else {
        const newEvent: Event = { 
          ...eventData, 
          id: Date.now(), 
          taskStatus: 'Pending',
        };
        return [...prevEvents, newEvent];
      }
    });
  };

  const handleDeleteEvent = (eventId: number) => {
    setEvents(prev => prev.filter(e => e.id !== eventId));
  };
  
  const handleUpdateEventStatus = (eventId: number, newStatus: Partial<Pick<Event, 'taskStatus' | 'isManuallyLive' | 'progress'>>) => {
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, ...newStatus } : e));
  };

  const handleToggleEventPin = (eventId: number) => {
      setPinnedEventIds(prev => prev.includes(eventId) ? prev.filter(id => id !== eventId) : [...prev, eventId]);
  };

  const handleSaveGoal = (goalData: Omit<Goal, 'id'> & { id?: number }) => {
      setGoals(prev => {
          if (goalData.id) {
              return prev.map(g => g.id === goalData.id ? { ...g, ...goalData } : g);
          } else {
              return [...prev, { ...goalData, id: Date.now() }];
          }
      });
  };

  const handleDeleteGoal = (goalId: number) => {
      setGoals(prev => prev.filter(g => g.id !== goalId));
  };

  const handleToggleGoalPin = (goalId: number) => {
      setPinnedGoalIds(prev => prev.includes(goalId) ? prev.filter(id => id !== goalId) : [...prev, goalId]);
  };

  const handleSaveBucketItem = (itemData: Omit<BucketItem, 'id'> & { id?: number }) => {
      setBucketItems(prev => {
          if (itemData.id) {
              return prev.map(i => i.id === itemData.id ? { ...i, ...itemData } : i);
          } else {
              return [...prev, { ...itemData, id: Date.now() }];
          }
      });
  };

  const handleDeleteBucketItem = (itemId: number) => {
      setBucketItems(prev => prev.filter(i => i.id !== itemId));
  };

  const handleSaveTransaction = (transactionData: Omit<Transaction, 'id'> & { id?: number }) => {
      setTransactions(prev => {
          if (transactionData.id) {
              return prev.map(t => t.id === transactionData.id ? { ...t, ...transactionData } as Transaction : t);
          } else {
              return [...prev, { ...transactionData, id: Date.now() } as Transaction];
          }
      });
  };

  const handleDeleteTransaction = (transactionId: number) => {
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
  };

  const handleSaveBudget = (budgetData: Omit<Budget, 'id'> & { id?: number }) => {
    setBudgets(prev => {
        if (budgetData.id) {
            return prev.map(b => b.id === budgetData.id ? { ...b, ...budgetData } : b);
        } else {
            return [...prev, { ...budgetData, id: Date.now() }];
        }
    });
  };

  const handleDeleteBudget = (budgetId: number) => {
      setBudgets(prev => prev.filter(b => b.id !== budgetId));
  };

  const handleAddExpenseCategory = (category: string) => {
    // This is a simple implementation. A more robust one might check for duplicates.
    // Assuming new categories go into 'Personal & Lifestyle' for simplicity.
    const group = 'Personal & Lifestyle';
    if (!expenseCategoryGroups[group].includes(category)) {
        // This is not persisted as it's not in a state. For a real app, this definition would need to be manageable.
        expenseCategoryGroups[group].push(category);
    }
  };

  const handleLogoClick = () => {
    setActiveMainTab('Home');
    window.location.reload();
  };


  const getHeaderTitle = () => {
    if (activeMainTab === 'Schedule' || activeMainTab === 'Finance') {
      return '';
    }
    return activeMainTab;
  };
  
  const renderContent = () => {
    switch(activeMainTab) {
      case 'Home':
        return (
          <>
            <SubHeaderNav activeTab={activeHomeTab} setActiveTab={setActiveHomeTab as any} />
            <div className="p-4 space-y-8">
              {activeHomeTab === 'Thou' && <ForYouSection onNavigateToSchedule={() => setActiveMainTab('Schedule')} events={events} pinnedEventIds={pinnedEventIds} onTogglePin={handleToggleEventPin} onUpdateEventStatus={handleUpdateEventStatus} timeZone={preferences.timeZone}/>}
              {activeHomeTab === 'Booster' && <PromotionsSection />}
              {activeHomeTab === 'Data' && <StatisticsSection />}
            </div>
          </>
        );
      case 'Schedule':
        return <ScheduleSection 
            events={events} 
            onSaveEvent={handleSaveEvent} 
            onDeleteEvent={handleDeleteEvent}
            onUpdateEventStatus={handleUpdateEventStatus}
            pinnedEventIds={pinnedEventIds}
            onTogglePin={handleToggleEventPin}
            timeZone={preferences.timeZone}
            goals={goals}
            onSaveGoal={handleSaveGoal}
            onDeleteGoal={handleDeleteGoal}
            pinnedGoalIds={pinnedGoalIds}
            onToggleGoalPin={handleToggleGoalPin}
            bucketItems={bucketItems}
            onSaveBucketItem={handleSaveBucketItem}
            onDeleteBucketItem={handleDeleteBucketItem}
            activeSubTab={activeScheduleTab}
            setActiveSubTab={setActiveScheduleTab}
        />;
      case 'Finance':
        return (
            <>
                <FinanceSubNav activeTab={activeFinanceTab} setActiveTab={setActiveFinanceTab} />
                <div className="p-4">
                    <FinanceSection 
                        activeSubTab={activeFinanceTab}
                        transactions={transactions}
                        onSaveTransaction={handleSaveTransaction}
                        onDeleteTransaction={handleDeleteTransaction}
                        budgets={budgets}
                        onSaveBudget={handleSaveBudget}
                        onDeleteBudget={handleDeleteBudget}
                        savingsGoals={savingsGoals}
                        expenseCategoryGroups={expenseCategoryGroups}
                        incomeCategories={incomeCategories}
                        onAddExpenseCategory={handleAddExpenseCategory}
                        preferences={preferences}
                    />
                </div>
            </>
        );
      default:
        return (
          <div className="p-4 text-center">
            <h2 className="text-2xl font-bold">{activeMainTab}</h2>
            <p>Content for {activeMainTab} is under construction.</p>
          </div>
        );
    }
  };

  return (
    <div className={`font-sans bg-slate-100 dark:bg-slate-950 min-h-screen max-w-md mx-auto flex flex-col shadow-2xl shadow-slate-400/20 dark:shadow-slate-900/40`}>
      <GlobalHeader 
        title={getHeaderTitle()} 
        onOpenPreferences={() => setIsPreferencesOpen(true)}
        onLogoClick={handleLogoClick}
      />
      
      <main className="flex-grow pb-24">
        {renderContent()}
      </main>

      {/* Floating Action Button for Schedule Tab */}
      {activeMainTab === 'Schedule' && (
         <button
            onClick={() => {
              if (activeScheduleTab === 'goals') {
                handleSaveGoal({} as any); // open modal
              } else if (activeScheduleTab === 'tasks') {
                handleSaveEvent({} as any); // open modal
              } else if (activeScheduleTab === 'bucket') {
                handleSaveBucketItem({} as any); // open modal
              }
            }}
            aria-label={`Add new ${activeScheduleTab}`}
            className="fixed bottom-24 right-5 z-20 bg-sky-500 text-white p-4 rounded-full shadow-lg hover:bg-sky-600 transition-transform transform hover:scale-110 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
            disabled={activeScheduleTab === 'pinned'}
          >
            <PlusIcon className="w-6 h-6" />
        </button>
      )}

      <BottomNav 
        activeTab={activeMainTab}
        setActiveTab={setActiveMainTab}
        liveEventsCount={liveEventsCount} 
      />
      <PreferencesModal 
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        preferences={preferences}
        setPreferences={setPreferences}
      />
    </div>
  );
};

export default App;
