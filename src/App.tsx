import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { Modal } from './components/ui/Modal';
import { WeeklyView } from './components/Weekly/WeeklyView';
import { useHabits } from './hooks/useHabits';
import { TimeTracker } from './components/TimeTracker/TimeTracker';
import { AnalyticsDashboard } from './components/Analytics/AnalyticsDashboard';
import { Plus, Moon, Sun, LogOut, CheckCircle, BarChart, Clock, LayoutGrid } from 'lucide-react';

// Inner App Component that has access to AuthContext
const AuthenticatedApp = () => {
  const { user, logout } = useAuth();
  const { habits, logs, addHabit, toggleStatus, loading } = useHabits();

  // Navigation State
  const [activeView, setActiveView] = useState<'habits' | 'timer'>('habits');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('excel-theme') === 'dark' ||
      (!localStorage.getItem('excel-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('excel-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('excel-theme', 'light');
    }
  }, [isDarkMode]);

  const handleAddHabit = () => {
    if (newHabitName.trim()) {
      addHabit(newHabitName.trim());
      setNewHabitName('');
      setIsModalOpen(false);
    }
  };

  // Auth Guard
  if (!user) {
    return <AuthPage />;
  }

  if (loading && habits.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-app text-text-primary">
        <span className="animate-pulse">Loading your habits...</span>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden text-sm bg-bg-app text-text-primary transition-colors duration-300">
      <header className="h-16 bg-bg-sidebar border-b border-border-subtle flex items-center justify-between px-6 shrink-0 shadow-sm z-20 relative">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-brand-primary/20">
            <CheckCircle size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Habit Tracker</h1>
            <div className="text-xs text-text-muted flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Synced as {user.email}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-bg-card border border-border-subtle p-1 rounded-lg absolute left-1/2 -translate-x-1/2">
          <button
            onClick={() => setActiveView('habits')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeView === 'habits'
                ? 'bg-bg-input text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
              }`}
          >
            <LayoutGrid size={16} />
            Habits
          </button>
          <button
            onClick={() => setActiveView('timer')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeView === 'timer'
                ? 'bg-bg-input text-text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
              }`}
          >
            <Clock size={16} />
            Timer
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAnalyticsOpen(true)}
            className="p-2 hover:bg-bg-card-hover rounded-md text-text-secondary hover:text-brand-primary transition-colors mr-1"
            title="View Analytics"
          >
            <BarChart size={18} />
          </button>
          <div className="h-6 w-px bg-border-subtle mx-2" />

          <button
            onClick={() => setIsModalOpen(true)}
            className="mr-4 px-4 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white rounded-lg text-xs font-semibold shadow-md shadow-brand-primary/20 transition-all flex items-center gap-2 active:scale-95"
          >
            <Plus size={16} />
            <span>New Habit</span>
          </button>

          <div className="h-6 w-px bg-border-subtle mx-2" />

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 hover:bg-bg-card-hover rounded-md text-text-secondary hover:text-text-primary transition-colors"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={logout}
            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-text-secondary hover:text-red-500 rounded-md transition-colors ml-1"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative bg-bg-app p-6 flex flex-col">
        {/* Main Card Container */}
        <div className="flex-1 bg-bg-card rounded-xl shadow-sm border border-border-subtle overflow-hidden flex flex-col relative">
          {activeView === 'habits' ? (
            <WeeklyView
              habits={habits}
              logs={logs}
              onToggleStatus={toggleStatus}
            />
          ) : (
            <TimeTracker />
          )}
        </div>
      </main>
      <footer className="h-6 bg-bg-header border-t border-border-main text-xs flex items-center px-2 shrink-0 justify-between text-text-secondary">
        <span className="text-green-700 dark:text-green-400 font-medium">Synced</span>
        <span className="text-gray-500">{habits.length} Habits</span>
      </footer>

      {/* Add Habit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Habit"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1 uppercase">Habit Name</label>
            <input
              type="text"
              autoFocus
              placeholder="e.g., Read 30 mins, Drink Water..."
              className="w-full px-3 py-2 bg-bg-input border border-border-strong rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none transition-all text-text-primary"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddHabit()}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-text-secondary hover:bg-bg-card-hover rounded-lg text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddHabit}
              disabled={!newHabitName.trim()}
              className="px-4 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white rounded-lg text-sm font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Habit
            </button>
          </div>
        </div>
      </Modal>

      {/* Analytics Modal */}
      <Modal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        title="Analytics Dashboard"
      >
        <div className="h-[500px] w-[800px] max-w-full">
          <AnalyticsDashboard habits={habits} logs={logs} />
        </div>
      </Modal>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}

export default App;
