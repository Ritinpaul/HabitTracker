import React, { useEffect, useState, useMemo, memo } from 'react';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { TrackerAnalytics } from './TrackerAnalytics';
import { TimerSettings } from './TimerSettings';
import { Play, Pause, RotateCcw, Coffee, Brain, Armchair, BarChart2, Settings } from 'lucide-react';
import { isSameDay, parseISO } from 'date-fns';
import type { PomodoroSession } from '../../types';

// Memoized Header
const Header = memo(({ onOpenSettings, onOpenAnalytics }: { onOpenSettings: () => void, onOpenAnalytics: () => void }) => (
    <div className="absolute top-4 right-4 flex gap-2">
        <button
            onClick={onOpenSettings}
            className="p-2 text-text-secondary hover:text-brand-primary hover:bg-bg-card-hover rounded-lg transition-all flex items-center gap-2 text-sm font-medium"
            title="Settings"
        >
            <Settings size={18} />
        </button>
        <button
            onClick={onOpenAnalytics}
            className="p-2 text-text-secondary hover:text-brand-primary hover:bg-bg-card-hover rounded-lg transition-all flex items-center gap-2 text-sm font-medium"
        >
            <BarChart2 size={18} />
            <span>Stats</span>
        </button>
    </div>
));

// Memoized Mode Selector
const ModeSelector = memo(({ mode, setMode }: { mode: string, setMode: (m: 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK') => void }) => (
    <div className="flex p-1 bg-bg-sidebar rounded-xl border border-border-subtle shadow-sm">
        <button
            onClick={() => setMode('FOCUS')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${mode === 'FOCUS'
                ? 'bg-brand-primary text-white shadow-md'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
                }`}
        >
            <Brain size={16} />
            Focus
        </button>
        <button
            onClick={() => setMode('SHORT_BREAK')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${mode === 'SHORT_BREAK'
                ? 'bg-green-500 text-white shadow-md'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
                }`}
        >
            <Coffee size={16} />
            Short Break
        </button>
        <button
            onClick={() => setMode('LONG_BREAK')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${mode === 'LONG_BREAK'
                ? 'bg-blue-500 text-white shadow-md'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
                }`}
        >
            <Armchair size={16} />
            Long Break
        </button>
    </div>
));

// Memoized Timer Display
// Note: This IS expected to re-render every second, but it isolates the update.
const TimerDisplay = memo(({ timeLeft, mode }: { timeLeft: number, mode: string }) => {
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="relative group scale-90 md:scale-100 transition-transform">
            <div className="text-8xl md:text-9xl font-bold tracking-widest tabular-nums text-text-primary select-none drop-shadow-lg font-mono">
                {formatTime(timeLeft)}
            </div>
            <div className={`absolute -inset-12 rounded-full opacity-10 blur-3xl -z-10 ${mode === 'FOCUS' ? 'bg-brand-primary' :
                mode === 'SHORT_BREAK' ? 'bg-green-500' :
                    'bg-blue-500'
                }`} />
        </div>
    );
});

// Memoized Controls
const TimerControls = memo(({ isRunning, toggleTimer, resetTimer }: { isRunning: boolean, toggleTimer: () => void, resetTimer: () => void }) => (
    <div className="flex items-center gap-6">
        <button
            onClick={toggleTimer}
            className={`h-20 w-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all hover:scale-105 active:scale-95 ${isRunning
                ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30'
                : 'bg-brand-primary hover:bg-brand-primary-hover shadow-brand-primary/30'
                }`}
        >
            {isRunning ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-1" />}
        </button>

        <button
            onClick={resetTimer}
            className="h-14 w-14 rounded-full flex items-center justify-center bg-bg-card border border-border-strong text-text-secondary hover:text-text-primary hover:bg-bg-card-hover transition-colors shadow-sm"
            title="Reset Timer"
        >
            <RotateCcw size={22} />
        </button>
    </div>
));

// Memoized Stats Display
const StatsDisplay = memo(({ sessions }: { sessions: PomodoroSession[] }) => {
    const todayStats = useMemo(() => {
        const todaySessions = sessions.filter(s =>
            s.label === 'FOCUS' && isSameDay(parseISO(s.endTime), new Date())
        );
        const count = todaySessions.length;
        const minutes = Math.round(todaySessions.reduce((acc, s) => acc + s.duration, 0) / 60);
        return { count, minutes };
    }, [sessions]);

    return (
        <div className="text-text-muted text-sm font-medium flex flex-col items-center gap-1">
            <span>
                Today: {todayStats.count} Sessions
            </span>
            <span className="text-xs opacity-70">
                ({todayStats.minutes} minutes)
            </span>
        </div>
    );
});


export const TimeTracker: React.FC = () => {
    const {
        timeLeft,
        isRunning,
        mode,
        toggleTimer,
        resetTimer,
        setTimerMode,
        sessions,
        focusDuration,
        shortBreakDuration,
        longBreakDuration,
        updateDuration
    } = useTimeTracker();

    const [showAnalytics, setShowAnalytics] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    // Format time ONLY for document title effect
    const formatTimeForTitle = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    useEffect(() => {
        document.title = `${formatTimeForTitle(timeLeft)} - ${mode === 'FOCUS' ? 'Focus' : 'Break'}`;
        return () => { document.title = 'Habit Tracker'; };
    }, [timeLeft, mode]);

    if (showAnalytics) {
        return (
            <div className="flex items-center justify-center h-full p-8">
                <TrackerAnalytics sessions={sessions} onClose={() => setShowAnalytics(false)} />
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-full p-8 space-y-12 animate-in fade-in duration-500 relative">

            {showSettings && (
                <TimerSettings
                    focusDuration={focusDuration}
                    shortBreakDuration={shortBreakDuration}
                    longBreakDuration={longBreakDuration}
                    onUpdate={updateDuration}
                    onClose={() => setShowSettings(false)}
                />
            )}

            <Header
                onOpenSettings={() => setShowSettings(true)}
                onOpenAnalytics={() => setShowAnalytics(true)}
            />

            <ModeSelector mode={mode} setMode={setTimerMode} />

            <TimerDisplay timeLeft={timeLeft} mode={mode} />

            <TimerControls
                isRunning={isRunning}
                toggleTimer={toggleTimer}
                resetTimer={resetTimer}
            />

            <StatsDisplay sessions={sessions} />
        </div>
    );
};
