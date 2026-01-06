import { format, eachDayOfInterval, addDays } from 'date-fns';

export const getDates = (start: Date, days: number): Date[] => {
    return eachDayOfInterval({
        start: start,
        end: addDays(start, days - 1)
    });
};

export const formatDateHeader = (date: Date): string => {
    return format(date, 'd');
};

export const getDayName = (date: Date): string => {
    return format(date, 'EEEEE'); // S, M, T, W, T, F, S
};

// Standard fixed width for date columns

