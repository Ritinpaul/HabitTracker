import clsx from 'clsx';
import type { HabitLogStatus } from '../../types';
import { DATE_COL_WIDTH } from '../../utils/constants';
import { Check, X, Minus } from 'lucide-react';

interface StatusCellProps {
    status: HabitLogStatus;
    onClick?: () => void;
}

export const StatusCell = ({ status, onClick }: StatusCellProps) => {
    return (
        <div
            className={clsx(
                "border-r border-b border-border-subtle flex items-center justify-center cursor-pointer transition-all duration-200 outline-none select-none relative group",
                !status && "hover:bg-bg-card-hover"
            )}
            style={{ width: DATE_COL_WIDTH, height: 48 }} // Increased height for touch targets
            onClick={onClick}
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick?.();
                }
            }}
        >
            <div className={clsx(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                status === 'DONE' && "bg-brand-primary text-white shadow-sm shadow-brand-primary/25 scale-100",
                status === 'MISSED' && "bg-red-50 text-red-500 dark:bg-red-900/20 dark:text-red-400 scale-90",
                status === 'SKIPPED' && "bg-gray-100 text-gray-400 dark:bg-gray-800 scale-75",
                !status && "scale-0 opacity-0"
            )}>
                {status === 'DONE' && <Check size={18} strokeWidth={3} />}
                {status === 'MISSED' && <X size={18} strokeWidth={3} />}
                {status === 'SKIPPED' && <Minus size={18} strokeWidth={3} />}
            </div>
        </div>
    );
};
