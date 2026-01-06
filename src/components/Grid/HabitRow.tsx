import clsx from 'clsx';
import type { Habit } from '../../types';
import { HABIT_COL_WIDTH } from '../../utils/constants';
import { Settings } from 'lucide-react';

interface HabitRowProps {
    habit: Habit;
    isOddRow?: boolean;
}

export const HabitRow = ({ habit, isOddRow }: HabitRowProps) => {
    return (
        <div
            className={clsx(
                HABIT_COL_WIDTH,
                "h-8 border-r border-b border-border-main sticky left-0 z-10 shrink-0 flex items-center px-3 justify-between group shadow-[2px_0_5px_rgba(0,0,0,0.05)]",
                isOddRow ? "bg-bg-surface" : "bg-bg-surface-alt"
            )}
        >
            <span className="truncate font-medium text-text-primary">{habit.name}</span>
            <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-bg-surface-hover rounded text-text-secondary">
                <Settings size={12} />
            </button>
        </div>
    );
};
