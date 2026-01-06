import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, eachDayOfInterval, startOfDay } from 'date-fns';
import type { Habit, HabitLogs } from '../../types';

interface ProgressChartProps {
    habits: Habit[];
    logs: Record<string, HabitLogs>;
}

export const ProgressChart = ({ habits, logs }: ProgressChartProps) => {
    const data = useMemo(() => {
        const today = startOfDay(new Date());
        const last30Days = eachDayOfInterval({
            start: subDays(today, 29),
            end: today
        });

        return last30Days.map(date => {
            const dateKey = format(date, 'yyyy-MM-dd');
            let completed = 0;
            let total = 0;

            habits.forEach(habit => {
                // Check if habit existed on this date? Assuming yes for simplicity or could check createdAt
                total++;
                if (logs[habit.id]?.[dateKey] === 'DONE') {
                    completed++;
                }
            });

            return {
                date: format(date, 'MMM dd'),
                rate: total > 0 ? Math.round((completed / total) * 100) : 0
            };
        });
    }, [habits, logs]);

    return (
        <div className="h-[300px] w-full bg-bg-card rounded-xl p-4 border border-border-subtle shadow-sm">
            <h3 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wider">30-Day Consistency</h3>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-brand-primary)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--color-brand-primary)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-subtle)" />
                    <XAxis
                        dataKey="date"
                        stroke="var(--color-text-secondary)"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={30}
                    />
                    <YAxis
                        stroke="var(--color-text-secondary)"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        unit="%"
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--color-bg-card)',
                            border: '1px solid var(--color-border-subtle)',
                            borderRadius: '8px',
                            color: 'var(--color-text-primary)'
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="rate"
                        stroke="var(--color-brand-primary)"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorRate)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};
