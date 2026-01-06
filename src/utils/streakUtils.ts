import type { HabitLogs } from '../types';
import { subDays } from 'date-fns';

export const calculateStreak = (logs: HabitLogs): number => {
    let streak = 0;
    const today = new Date();

    // Check from today or yesterday (if today not done yet)
    let currentCheck = today;

    // If today is NOT done, start checking from yesterday. 
    // If today IS done, start from today.
    const todayKey = today.toISOString().split('T')[0];
    if (logs[todayKey] !== 'DONE') {
        currentCheck = subDays(today, 1);
    }

    // Max 365 days lookback to prevent infinite loops in weird cases
    for (let i = 0; i < 365; i++) {
        const key = currentCheck.toISOString().split('T')[0];
        const status = logs[key];

        if (status === 'DONE') {
            streak++;
            currentCheck = subDays(currentCheck, 1);
        } else if (status === 'SKIPPED') {
            // Skipped days maintain the streak but don't increment it? 
            // Or just ignore? Let's say they don't break the streak but don't add to it.
            // For simple logic: extend the chain across skips.
            currentCheck = subDays(currentCheck, 1);
        } else {
            // MISSED or null or undefined breaks the streak
            break;
        }
    }

    return streak;
};
