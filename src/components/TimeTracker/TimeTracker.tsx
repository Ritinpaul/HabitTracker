import React, { useEffect, useState } from 'react';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { TrackerAnalytics } from './TrackerAnalytics';
import { TimerSettings } from './TimerSettings'; // New
import { Play, Pause, RotateCcw, Coffee, Brain, Armchair, BarChart2, Settings } from 'lucide-react';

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

    // Format time for title
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Update document title
    useEffect(() => {
        document.title = `${formatTime(timeLeft)} - ${mode === 'FOCUS' ? 'Focus' : 'Break'}`;
        return () => {
            document.title = 'Habit Tracker';
        };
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

            {/* Settings Modal */}
            {showSettings && (
                <TimerSettings
                    focusDuration={focusDuration}
                    shortBreakDuration={shortBreakDuration}
                    longBreakDuration={longBreakDuration}
                    onUpdate={updateDuration}
                    onClose={() => setShowSettings(false)}
                />
            )}

            {/* Header / Controls (Top Right) */}
            <div className="absolute top-4 right-4 flex gap-2">
                <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 text-text-secondary hover:text-brand-primary hover:bg-bg-card-hover rounded-lg transition-all flex items-center gap-2 text-sm font-medium"
                    title="Settings"
                >
                    <Settings size={18} />
                </button>
                <button
                    onClick={() => setShowAnalytics(true)}
                    className="p-2 text-text-secondary hover:text-brand-primary hover:bg-bg-card-hover rounded-lg transition-all flex items-center gap-2 text-sm font-medium"
                >
                    <BarChart2 size={18} />
                    <span>Stats</span>
                </button>
            </div>

            {/* Mode Selectors */}
            <div className="flex p-1 bg-bg-sidebar rounded-xl border border-border-subtle shadow-sm">
                <button
                    onClick={() => setTimerMode('FOCUS')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${mode === 'FOCUS'
                        ? 'bg-brand-primary text-white shadow-md'
                        : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
                        }`}
                >
                    <Brain size={16} />
                    Focus
                </button>
                <button
                    onClick={() => setTimerMode('SHORT_BREAK')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${mode === 'SHORT_BREAK'
                        ? 'bg-green-500 text-white shadow-md'
                        : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
                        }`}
                >
                    <Coffee size={16} />
                    Short Break
                </button>
                <button
                    onClick={() => setTimerMode('LONG_BREAK')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${mode === 'LONG_BREAK'
                        ? 'bg-blue-500 text-white shadow-md'
                        : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover'
                        }`}
                >
                    <Armchair size={16} />
                    Long Break
                </button>
            </div>

            {/* Timer Display (Simple & Elegant) */}
            <div className="relative group scale-90 md:scale-100 transition-transform">
                <div className="text-8xl md:text-9xl font-bold tracking-widest tabular-nums text-text-primary select-none drop-shadow-lg font-mono">
                    {formatTime(timeLeft)}
                </div>

                {/* Subtle Glow Effect */}
                <div className={`absolute -inset-12 rounded-full opacity-10 blur-3xl -z-10 ${mode === 'FOCUS' ? 'bg-brand-primary' :
                    mode === 'SHORT_BREAK' ? 'bg-green-500' :
                        'bg-blue-500'
                    }`} />
            </div>

            {/* Controls */}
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

            {/* Session Count & Time Summary */}
            <div className="text-text-muted text-sm font-medium flex flex-col items-center gap-1">
                <span>
                    Today: {sessions.filter(s => new Date(s.endTime).toDateString() === new Date().toDateString() && s.label === 'FOCUS').length} Sessions
                </span>
                <span className="text-xs opacity-70">
                    ({Math.round(sessions.filter(s => new Date(s.endTime).toDateString() === new Date().toDateString() && s.label === 'FOCUS').reduce((acc, s) => acc + s.duration, 0) / 60)} minutes)
                </span>
            </div>

        </div>
    );
};
