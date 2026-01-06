import { useState, useEffect, useRef } from 'react';
import { DateHeader } from './DateHeader';
import { HabitRow } from './HabitRow';
import { StatusCell } from './StatusCell';
import type { Habit, HabitLogs } from '../../types';
import { getDates } from '../../utils/dateUtils';
import { calculateStreak } from '../../utils/streakUtils';
import { HABIT_COL_WIDTH } from '../../utils/constants';
import { subDays, startOfDay } from 'date-fns';
import { Plus } from 'lucide-react';
import clsx from 'clsx';

interface GridContainerProps {
    habits: Habit[];
    logs: Record<string, HabitLogs>; // habitId -> logs
    onToggleStatus: (habitId: string, date: string) => void;
    onAddHabit: (name: string) => void;
}

export const GridContainer = ({ habits, logs, onToggleStatus, onAddHabit }: GridContainerProps) => {
    // Config: Show last 30 days + next 5 days
    const startDate = subDays(startOfDay(new Date()), 30);
    const dates = getDates(startDate, 36); // 30 past + today + 5 future

    // Selection State: [rowIndex, colIndex]
    // rowIndex: -1 (header), 0 to habits.length-1 (habits), habits.length (add button)
    // colIndex: 0 to dates.length-1
    const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
    const [newHabitName, setNewHabitName] = useState('');

    const containerRef = useRef<HTMLDivElement>(null);

    // Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!selectedCell) return;

            // If typing in the "New Habit" input, don't hijack keys
            if (document.activeElement?.tagName === 'INPUT') return;

            const [row, col] = selectedCell;

            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedCell([Math.max(0, row - 1), col]);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedCell([Math.min(habits.length - 1, row + 1), col]);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setSelectedCell([row, Math.max(0, col - 1)]);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setSelectedCell([row, Math.min(dates.length - 1, col + 1)]);
            } else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (row >= 0 && row < habits.length) {
                    const habit = habits[row];
                    const date = dates[col].toISOString().split('T')[0];
                    onToggleStatus(habit.id, date);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedCell, habits, dates, onToggleStatus]);


    return (
        <div
            className="flex-1 overflow-auto relative outline-none"
            ref={containerRef}
            tabIndex={0}
            onClick={() => {
                // Determine if click was outside specific interactive areas?
                // For now, simpler to just let click handlers set selection
            }}
        >
            <div className="inline-block min-w-full align-top pb-20">
                {/* Custom Header Layout */}
                <div className="sticky top-0 z-30 flex bg-bg-sidebar shadow-sm">
                    {/* Corner */}
                    <div
                        className="sticky left-0 z-40 bg-bg-sidebar flex items-center border-r border-border-strong border-b px-6 font-semibold text-text-muted uppercase text-xs tracking-wider w-[240px] shrink-0 h-[60px]"
                    >
                        Habits
                    </div>
                    {/* Scrollable Dates */}
                    <DateHeader dates={dates} />
                    {/* Stats Header */}
                    <div className="flex-1 min-w-[100px] sticky right-0 z-40 bg-bg-sidebar border-l border-b border-border-strong flex items-center justify-center font-semibold text-text-muted uppercase text-xs tracking-wider h-[60px] shadow-[-4px_0_8px_rgba(0,0,0,0.02)]">
                        Streak
                    </div>
                </div>

                {/* Rows */}
                {habits.map((habit, rowIndex) => {
                    const isOdd = rowIndex % 2 !== 0;
                    return (
                        <div key={habit.id} className="flex hover:bg-bg-surface-hover group">
                            <HabitRow habit={habit} isOddRow={isOdd} />

                            {/* Cells */}
                            <div className="flex">
                                {dates.map((date, colIndex) => {
                                    const dateKey = date.toISOString().split('T')[0];
                                    const habitLogs = logs[habit.id] || {};
                                    const status = habitLogs[dateKey] || null;


                                    return (
                                        <StatusCell
                                            key={`${habit.id}-${dateKey}`}
                                            status={status}
                                            onClick={() => {
                                                setSelectedCell([rowIndex, colIndex]);
                                                onToggleStatus(habit.id, dateKey);
                                            }}
                                        />
                                    );
                                })}
                            </div>

                            {/* Stats Column */}
                            <div className="flex-1 min-w-[100px] sticky right-0 z-20 bg-bg-card border-l border-b border-border-subtle flex items-center justify-center shadow-[-4px_0_8px_rgba(0,0,0,0.02)]">
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
                                    <span className="text-brand-primary text-xs font-bold font-mono">
                                        {calculateStreak(logs[habit.id] || {})}
                                    </span>
                                    <span className="text-xs">🔥</span>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* Add Habit Row */}
                <div className="flex sticky left-0 z-10 mt-1 pl-4">
                    <div className={clsx(HABIT_COL_WIDTH, "h-10 flex items-center pr-4")}>
                        <div className="flex items-center w-full border border-dashed border-border-main rounded hover:border-text-secondary focus-within:border-excel-green focus-within:ring-1 focus-within:ring-excel-green bg-bg-surface transition-colors">
                            <Plus size={16} className="ml-2 text-text-secondary" />
                            <input
                                type="text"
                                placeholder="Add new habit..."
                                className="w-full h-full px-2 py-1 outline-none text-sm bg-transparent"
                                value={newHabitName}
                                onChange={(e) => setNewHabitName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && newHabitName.trim()) {
                                        onAddHabit(newHabitName.trim());
                                        setNewHabitName('');
                                    }
                                }}
                            />
                        </div>
                    </div>
                    {/* Stats Column Placeholder for Add Row */}
                    <div className="h-10 w-20 sticky right-0 z-10 bg-bg-surface shrink-0" />
                </div>

                {/* Placeholder if list is empty */}
                {habits.length === 0 && (
                    <div className="p-10 text-center text-gray-400">
                        No habits yet. Use the input above to start.
                    </div>
                )}
            </div>
        </div>
    );
};
