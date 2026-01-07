import { useState, useEffect, useCallback } from 'react';
import type { PomodoroSession } from '../types';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const useTimeTracker = () => {
    const { token } = useAuth();
    // Configuration State (could be moved to a settings context later)
    // Configuration State with Persistence
    const [focusDuration, setFocusDuration] = useState(() => {
        const saved = localStorage.getItem('excel-timer-focus');
        return saved ? parseInt(saved, 10) : 25 * 60;
    });
    const [shortBreakDuration, setShortBreakDuration] = useState(() => {
        const saved = localStorage.getItem('excel-timer-short');
        return saved ? parseInt(saved, 10) : 5 * 60;
    });
    const [longBreakDuration, setLongBreakDuration] = useState(() => {
        const saved = localStorage.getItem('excel-timer-long');
        return saved ? parseInt(saved, 10) : 15 * 60;
    });

    // Persist Settings
    useEffect(() => {
        localStorage.setItem('excel-timer-focus', focusDuration.toString());
        localStorage.setItem('excel-timer-short', shortBreakDuration.toString());
        localStorage.setItem('excel-timer-long', longBreakDuration.toString());
    }, [focusDuration, shortBreakDuration, longBreakDuration]);

    const [timeLeft, setTimeLeft] = useState(focusDuration);
    const [isRunning, setIsRunning] = useState(false);
    const [mode, setMode] = useState<'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK'>('FOCUS');

    const [sessions, setSessions] = useState<PomodoroSession[]>([]);

    // Fetch sessions from API
    useEffect(() => {
        if (!token) return;

        const fetchSessions = async () => {
            try {
                const res = await fetch(`${API_URL}/api/sessions`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setSessions(data);
                }
            } catch (error) {
                console.error('Failed to fetch sessions', error);
            }
        };
        fetchSessions();
    }, [token]);

    // Timer Logic
    useEffect(() => {
        let interval: number;

        if (isRunning && timeLeft > 0) {
            interval = window.setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isRunning) {
            setIsRunning(false);
            completeSession();
        }

        return () => clearInterval(interval);
    }, [isRunning, timeLeft]);

    const getDurationForMode = useCallback((m: typeof mode) => {
        switch (m) {
            case 'FOCUS': return focusDuration;
            case 'SHORT_BREAK': return shortBreakDuration;
            case 'LONG_BREAK': return longBreakDuration;
        }
    }, [focusDuration, shortBreakDuration, longBreakDuration]);

    const completeSession = async () => {
        const duration = getDurationForMode(mode);
        const startTime = new Date(Date.now() - duration * 1000).toISOString();
        const endTime = new Date().toISOString();

        try {
            const res = await fetch(`${API_URL}/api/sessions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    startTime,
                    endTime,
                    duration,
                    label: mode,
                    completed: true
                })
            });

            if (res.ok) {
                const newSession = await res.json();
                setSessions(prev => [newSession, ...prev]);
            }
        } catch (error) {
            console.error('Failed to save session', error);
            // Optimistic update fallback? Or just alert.
        }

        // Notification
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification("Timer Completed!", { body: `${mode} session finished.` });
        }
    };

    const toggleTimer = () => setIsRunning(!isRunning);

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(getDurationForMode(mode));
    };

    const setTimerMode = (newMode: typeof mode) => {
        setMode(newMode);
        setIsRunning(false);
        let newTime;
        switch (newMode) {
            case 'FOCUS': newTime = focusDuration; break;
            case 'SHORT_BREAK': newTime = shortBreakDuration; break;
            case 'LONG_BREAK': newTime = longBreakDuration; break;
        }
        setTimeLeft(newTime);
    };

    const updateDuration = (newMode: typeof mode, seconds: number) => {
        switch (newMode) {
            case 'FOCUS': setFocusDuration(seconds); break;
            case 'SHORT_BREAK': setShortBreakDuration(seconds); break;
            case 'LONG_BREAK': setLongBreakDuration(seconds); break;
        }
        if (mode === newMode && !isRunning) {
            setTimeLeft(seconds);
        }
    };

    return {
        timeLeft,
        isRunning,
        mode,
        sessions,
        focusDuration,
        shortBreakDuration,
        longBreakDuration,
        toggleTimer,
        resetTimer,
        setTimerMode,
        updateDuration
    };
};
