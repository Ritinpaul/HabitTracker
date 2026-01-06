import { useState } from 'react';
import { ProgressChart } from './ProgressChart';
import { CalendarView } from './CalendarView';
import type { Habit, HabitLogs } from '../../types';
import { BarChart2, Calendar as CalIcon } from 'lucide-react';
import clsx from 'clsx';

interface AnalyticsDashboardProps {
    habits: Habit[];
    logs: Record<string, HabitLogs>;
}

export const AnalyticsDashboard = ({ habits, logs }: AnalyticsDashboardProps) => {
    const [activeTab, setActiveTab] = useState<'trends' | 'calendar'>('trends');

    return (
        <div className="flex flex-col h-full">
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setActiveTab('trends')}
                    className={clsx(
                        "px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all",
                        activeTab === 'trends'
                            ? "bg-brand-primary text-white shadow-md shadow-brand-primary/25"
                            : "bg-bg-input text-text-secondary hover:bg-bg-card-hover"
                    )}
                >
                    <BarChart2 size={16} />
                    <span>Trends</span>
                </button>
                <button
                    onClick={() => setActiveTab('calendar')}
                    className={clsx(
                        "px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all",
                        activeTab === 'calendar'
                            ? "bg-brand-primary text-white shadow-md shadow-brand-primary/25"
                            : "bg-bg-input text-text-secondary hover:bg-bg-card-hover"
                    )}
                >
                    <CalIcon size={16} />
                    <span>History</span>
                </button>
            </div>

            <div className="flex-1 overflow-hidden">
                {activeTab === 'trends' ? (
                    <div className="space-y-6">
                        <ProgressChart habits={habits} logs={logs} />
                        {/* Could add more charts here */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-bg-card p-4 rounded-xl border border-border-subtle">
                                <h4 className="text-xs font-bold text-text-muted uppercase mb-1">Total Habits</h4>
                                <p className="text-2xl font-bold text-text-primary">{habits.length}</p>
                            </div>
                            {/* Add more summary stats if calculated */}
                        </div>
                    </div>
                ) : (
                    <CalendarView habits={habits} logs={logs} />
                )}
            </div>
        </div>
    );
};
