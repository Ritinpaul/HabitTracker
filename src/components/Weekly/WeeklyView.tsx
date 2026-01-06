import { useState, useEffect } from 'react';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay, addWeeks, subWeeks } from 'date-fns';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import type { Habit, HabitLogs } from '../../types';
import { Sparkline } from './Sparkline';
import clsx from 'clsx';

interface WeeklyViewProps {
    habits: Habit[];
    logs: Record<string, HabitLogs>;
    onToggleStatus: (habitId: string, date: string) => void;
}

export const WeeklyView = ({ habits, logs, onToggleStatus }: WeeklyViewProps) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    // Optimistic State: Map of "habitId-date" -> status
    // This overlays the stable 'logs' prop
    const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, string>>({});

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday start
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    const handleNext = () => setCurrentDate(addWeeks(currentDate, 1));
    const handlePrev = () => setCurrentDate(subWeeks(currentDate, 1));

    const handleToggle = (habitId: string, dateKey: string, currentStatus: string | null) => {
        // 1. Determine new status
        const newStatus = currentStatus === 'DONE' ? null : 'DONE'; // Toggle logic (simplified to DONE/null)

        // 2. Optimistic Update
        const key = `${habitId}-${dateKey}`;
        setOptimisticUpdates(prev => ({ ...prev, [key]: newStatus || 'REMOVE' }));

        // 3. Trigger actual update
        onToggleStatus(habitId, dateKey);

        // 4. Clear optimistic state after a delay (assuming generic success)
        // In a real app, 'logs' prop update would clear this naturally if we sync perfectly,
        // but for now we basically assume the prop comes back updated eventually.
        // We'll keep the optimistic state valid until 'logs' changes or simple timeout.
    };

    // Cleanup optimistic state when real data arrives (simple heuristic)
    useEffect(() => {
        setOptimisticUpdates({});
    }, [logs]);

    return (
        <div className="w-full h-full flex flex-col bg-[#111] text-[#eee]">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#333]">
                <div className="flex items-center gap-4">
                    <button onClick={handlePrev} className="p-1 hover:bg-[#222] rounded transition-colors text-gray-400 hover:text-white"><ChevronLeft size={20} /></button>
                    <span className="font-mono font-bold text-lg tracking-wider text-green-500">
                        {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
                    </span>
                    <button onClick={handleNext} className="p-1 hover:bg-[#222] rounded transition-colors text-gray-400 hover:text-white"><ChevronRight size={20} /></button>
                </div>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-auto p-6">
                <table className="w-full border-collapse table-fixed">
                    <thead>
                        <tr>
                            <th className="text-left p-2 text-xs uppercase text-gray-500 font-bold w-[30%]">Habit</th>
                            {weekDays.map(day => (
                                <th key={day.toString()} className="p-2 text-center w-[8%] align-bottom pb-4">
                                    <div className="flex flex-col items-center justify-center">
                                        <span className="text-[10px] text-gray-600 mb-1 leading-none">{format(day, 'EEE')}</span>
                                        <span className={clsx(
                                            "text-sm font-bold leading-none",
                                            isSameDay(day, new Date()) ? "text-green-500" : "text-gray-400"
                                        )}>
                                            {format(day, 'd')}
                                        </span>
                                    </div>
                                </th>
                            ))}
                            <th className="p-2 text-right w-[14%] text-xs uppercase text-gray-500 font-bold">Progress</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222]">
                        {habits.map(habit => {
                            // Calculate sparkline data for this row
                            const sparkData = weekDays.map(day => {
                                const dKey = format(day, 'yyyy-MM-dd');
                                const optKey = `${habit.id}-${dKey}`;
                                const optVal = optimisticUpdates[optKey];

                                let status;
                                if (optVal === 'REMOVE') status = null;
                                else if (optVal) status = optVal;
                                else status = logs[habit.id]?.[dKey];

                                return status === 'DONE' ? 1 : 0;
                            });

                            return (
                                <tr key={habit.id} className="group hover:bg-[#161616] transition-colors">
                                    <td className="p-4 font-medium text-gray-300 group-hover:text-white transition-colors truncate align-middle">
                                        {habit.name}
                                    </td>
                                    {weekDays.map((day) => {
                                        const dateKey = format(day, 'yyyy-MM-dd');
                                        const optKey = `${habit.id}-${dateKey}`;
                                        const optVal = optimisticUpdates[optKey];

                                        // Resolve Status: Optimistic > Real
                                        let status;
                                        if (optVal === 'REMOVE') status = null;
                                        else if (optVal) status = optVal;
                                        else status = logs[habit.id]?.[dateKey];

                                        const isDone = status === 'DONE';

                                        return (
                                            <td key={dateKey} className="p-2 text-center align-middle">
                                                <button
                                                    onClick={() => handleToggle(habit.id, dateKey, status || null)}
                                                    className={clsx(
                                                        "w-8 h-8 rounded border transition-all duration-200 flex items-center justify-center outline-none focus:ring-1 focus:ring-green-500/50 mx-auto",
                                                        isDone
                                                            ? "bg-green-900/20 border-green-500 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]"
                                                            : "bg-[#1a1a1a] border-[#333] hover:border-[#555] text-transparent"
                                                    )}
                                                >
                                                    <Check size={16} strokeWidth={3} className={clsx("transform transition-transform", isDone ? "scale-100" : "scale-0")} />
                                                </button>
                                            </td>
                                        );
                                    })}
                                    <td className="p-2 align-middle">
                                        <Sparkline data={sparkData} />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {habits.length === 0 && (
                    <div className="p-10 text-center text-gray-600 italic">
                        No habits found. Add one to see the tracker.
                    </div>
                )}
            </div>
        </div>
    );
};
