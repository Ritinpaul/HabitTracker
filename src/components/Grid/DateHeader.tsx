import clsx from 'clsx';
import { DATE_COL_WIDTH } from '../../utils/constants';

interface DateHeaderProps {
    dates: Date[];
}

const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const DateHeader = ({ dates }: DateHeaderProps) => {
    return (
        <div className="flex bg-bg-sidebar border-b border-border-strong rounded-tl-xl sticky top-0 z-30">
            {dates.map((date) => {
                const isToday = new Date().toDateString() === date.toDateString();
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;

                return (
                    <div
                        key={date.toISOString()}
                        className={clsx(
                            "flex flex-col items-center justify-center border-r border-border-subtle transition-colors shrink-0",
                            isToday ? "bg-brand-primary/5 text-brand-primary" : "text-text-secondary",
                            isWeekend && !isToday && "bg-bg-sidebar/50"
                        )}
                        style={{ width: DATE_COL_WIDTH, height: 60 }}
                    >
                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 mb-1">
                            {days[date.getDay()]}
                        </span>
                        <span className={clsx(
                            "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full transition-all",
                            isToday && "bg-brand-primary text-white shadow-md shadow-brand-primary/30"
                        )}>
                            {date.getDate()}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};
