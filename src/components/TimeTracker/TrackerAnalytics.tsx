import React, { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    Cell
} from 'recharts';
import type { PomodoroSession } from '../../types';
import { X } from 'lucide-react';

interface TrackerAnalyticsProps {
    sessions: PomodoroSession[];
    onClose: () => void;
}

export const TrackerAnalytics: React.FC<TrackerAnalyticsProps> = ({ sessions, onClose }) => {
    // Process Data: Last 7 Days of Focus Time
    const weeklyData = useMemo(() => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d);
        }

        return days.map(date => {
            const dateStr = date.toDateString();
            const dailySessions = sessions.filter(
                s => new Date(s.endTime).toDateString() === dateStr && s.label === 'FOCUS'
            );
            const totalMinutes = dailySessions.reduce((acc, s) => acc + s.duration, 0) / 60;

            return {
                day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                minutes: Math.round(totalMinutes),
                fullDate: dateStr
            };
        });
    }, [sessions]);

    // Stats
    const todayMinutes = weeklyData[weeklyData.length - 1].minutes;
    const totalFocusSessions = sessions.filter(s => s.label === 'FOCUS').length;
    const totalFocusHours = (sessions.filter(s => s.label === 'FOCUS').reduce((acc, s) => acc + s.duration, 0) / 3600).toFixed(1);

    return (
        <div className="w-full max-w-2xl bg-bg-card rounded-2xl shadow-xl border border-border-subtle p-6 animate-in zoom-in-95 duration-300 relative">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-bg-card-hover rounded-full text-text-secondary transition-colors"
            >
                <X size={20} />
            </button>

            <h2 className="text-xl font-bold mb-6 text-text-primary">Productivity Insights</h2>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-brand-primary/10 border border-brand-primary/20">
                    <div className="text-brand-primary text-2xl font-bold">{todayMinutes}m</div>
                    <div className="text-xs text-text-muted uppercase font-semibold">Today's Focus</div>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <div className="text-blue-500 text-2xl font-bold">{totalFocusSessions}</div>
                    <div className="text-xs text-text-muted uppercase font-semibold">Total Sessions</div>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <div className="text-purple-500 text-2xl font-bold">{totalFocusHours}h</div>
                    <div className="text-xs text-text-muted uppercase font-semibold">Total Time</div>
                </div>
            </div>

            {/* Main Chart */}
            <div className="h-64 w-full">
                <h3 className="text-sm font-medium text-text-secondary mb-4">Daily Focus Activity (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                        <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            hide
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--bg-card-hover)' }}
                            contentStyle={{
                                backgroundColor: 'var(--bg-card)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-primary)',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                        />
                        <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                            {weeklyData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.minutes > 0 ? 'var(--color-brand-primary)' : 'var(--border-strong)'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

        </div>
    );
};
