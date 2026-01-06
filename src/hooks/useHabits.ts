import { useState, useEffect } from 'react';
import type { Habit, HabitLogs, HabitLogStatus } from '../types';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

export const useHabits = () => {
    const { token } = useAuth();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [logs, setLogs] = useState<Record<string, HabitLogs>>({});
    const [loading, setLoading] = useState(false);

    // Fetch Initial Data
    useEffect(() => {
        if (!token) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch Habits
                const habitsRes = await fetch(`${API_URL}/habits`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (habitsRes.ok) {
                    const habitsData = await habitsRes.json();
                    setHabits(habitsData);
                }

                // Fetch Logs
                const logsRes = await fetch(`${API_URL}/logs`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (logsRes.ok) {
                    const logsList = await logsRes.json();
                    // Transform flat list to Record
                    const logsMap: Record<string, HabitLogs> = {};
                    logsList.forEach((log: any) => {
                        const dateKey = log.date.split('T')[0];
                        if (!logsMap[log.habit_id]) {
                            logsMap[log.habit_id] = {};
                        }
                        logsMap[log.habit_id][dateKey] = log.status;
                    });
                    setLogs(logsMap);
                }

            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    const addHabit = async (name: string) => {
        try {
            const res = await fetch(`${API_URL}/habits`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name })
            });
            if (res.ok) {
                const newHabit = await res.json();
                setHabits(prev => [...prev, newHabit]);
            }
        } catch (error) {
            console.error('Failed to add habit', error);
        }
    };

    const toggleStatus = async (habitId: string, date: string) => {
        // Optimistic UI Update
        setLogs(prev => {
            const habitLogs = prev[habitId] || {};
            const currentStatus = habitLogs[date];

            let nextStatus: HabitLogStatus = null;
            if (!currentStatus) nextStatus = 'DONE';
            else if (currentStatus === 'DONE') nextStatus = 'MISSED';
            else if (currentStatus === 'MISSED') nextStatus = 'SKIPPED';
            else nextStatus = null;

            return {
                ...prev,
                [habitId]: {
                    ...habitLogs,
                    [date]: nextStatus
                }
            };
        });

        // Determine new status logic again for API call
        const currentLog = logs[habitId]?.[date];
        let statusToSend = null;
        if (!currentLog) statusToSend = 'DONE';
        else if (currentLog === 'DONE') statusToSend = 'MISSED';
        else if (currentLog === 'MISSED') statusToSend = 'SKIPPED';

        try {
            await fetch(`${API_URL}/logs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ habitId, date, status: statusToSend })
            });
        } catch (error) {
            console.error('Failed to update log', error);
            // Should revert state here ideally
        }
    };

    return { habits, logs, addHabit, toggleStatus, loading };
};
