export interface Habit {
    id: string;
    name: string;
    category?: string;
    createdAt: string; // ISO string
}

export type HabitLogStatus = 'DONE' | 'MISSED' | 'SKIPPED' | 'NOTE' | null;

// Map<DateString, HabitLogStatus>
export type HabitLogs = Record<string, HabitLogStatus>;

export interface HabitStore {
    habits: Habit[];
    logs: Record<string, HabitLogs>; // habitId -> logs
    addHabit: (name: string) => void;
    toggleStatus: (habitId: string, date: string) => void;
}
