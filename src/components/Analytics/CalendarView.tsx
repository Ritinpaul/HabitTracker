import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, getDay, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, Flame, CheckCircle2 } from 'lucide-react';
import type { Habit, HabitLogs } from '../../types';
import clsx from 'clsx';

interface CalendarViewProps {
    habits: Habit[];
    logs: Record<string, HabitLogs>;
}

export const CalendarView = ({ habits, logs }: CalendarViewProps) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedHabitId, setSelectedHabitId] = useState<string>(habits[0]?.id || '');

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Pad starting empty days
    const startPadding = Array.from({ length: getDay(monthStart) });

    const handleNext = () => setCurrentDate(addMonths(currentDate, 1));
    const handlePrev = () => setCurrentDate(subMonths(currentDate, 1));

    // Calculate Monthly Stats
    const stats = useMemo(() => {
        let completed = 0;
        let longestStreak = 0;
        let currentStreak = 0;
        let totalDays = 0;

        daysInMonth.forEach(date => {
            if (!isSameMonth(date, currentDate)) return;
            totalDays++;

            const dateKey = format(date, 'yyyy-MM-dd');
            const status = logs[selectedHabitId]?.[dateKey];

            if (status === 'DONE') {
                completed++;
                currentStreak++;
                longestStreak = Math.max(longestStreak, currentStreak);
            } else {
                currentStreak = 0;
            }
        });

        const rate = totalDays > 0 ? Math.round((completed / totalDays) * 100) : 0;
        return { completed, rate, longestStreak };
    }, [currentDate, logs, selectedHabitId, daysInMonth]);

    return (
        <div className="bg-bg-card rounded-xl border border-border-subtle overflow-hidden shadow-sm flex flex-col h-full">
            <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-bg-sidebar">
                <div className="flex items-center gap-2">
                    <button onClick={handlePrev} className="p-1.5 hover:bg-bg-card-hover rounded-md transition-colors"><ChevronLeft size={18} /></button>
                    <span className="font-bold text-text-primary w-36 text-center text-sm">{format(currentDate, 'MMMM yyyy')}</span>
                    <button onClick={handleNext} className="p-1.5 hover:bg-bg-card-hover rounded-md transition-colors"><ChevronRight size={18} /></button>
                </div>

                <select
                    value={selectedHabitId}
                    onChange={(e) => setSelectedHabitId(e.target.value)}
                    className="bg-bg-input border border-border-strong rounded-md px-3 py-1.5 text-xs font-medium outline-none focus:ring-1 focus:ring-brand-primary min-w-[140px] text-text-primary"
                >
                    {habits.map(h => (
                        <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                </select>
            </div>

            {/* Monthly Stats Summary */}
            <div className="grid grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
                <div className="bg-bg-surface-alt p-3 flex items-center justify-center gap-3">
                    <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400">
                        <CheckCircle2 size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] uppercase font-bold text-text-muted">Completion</p>
                        <p className="text-sm font-bold text-text-primary">{stats.rate}% <span className="text-xs font-normal text-text-secondary">({stats.completed} days)</span></p>
                    </div>
                </div>
                <div className="bg-bg-surface-alt p-3 flex items-center justify-center gap-3">
                    <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400">
                        <Flame size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] uppercase font-bold text-text-muted">Best Streak</p>
                        <p className="text-sm font-bold text-text-primary">{stats.longestStreak} <span className="text-xs font-normal text-text-secondary">days</span></p>
                    </div>
                </div>
            </div>

            <div className="p-6">
                <div className="grid grid-cols-7 gap-2 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                        <div key={d} className="text-center text-xs font-bold text-text-muted uppercase">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                    {startPadding.map((_, i) => <div key={`pad-${i}`} />)}
                    {daysInMonth.map(date => {
                        const dateKey = format(date, 'yyyy-MM-dd');
                        const status = logs[selectedHabitId]?.[dateKey];

                        return (
                            <div
                                key={dateKey}
                                className={clsx(
                                    "aspect-square rounded-lg flex items-center justify-center text-sm font-medium border border-transparent transition-all",
                                    status === 'DONE' && "bg-brand-primary text-white shadow-sm",
                                    status === 'MISSED' && "bg-red-50 text-red-500 border-red-100 dark:bg-red-900/20 dark:border-red-800",
                                    status === 'SKIPPED' && "bg-gray-100 text-gray-400 dark:bg-gray-800",
                                    !status && "bg-bg-input text-text-secondary hover:bg-bg-card-hover"
                                )}
                            >
                                {date.getDate()}
                                {/* Optional: Icon overlay for tiny screens or detailed view */}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
