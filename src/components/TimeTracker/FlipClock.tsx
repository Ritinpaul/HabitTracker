import React, { useMemo } from 'react';
import { FlipDigit } from './FlipDigit';

interface FlipClockProps {
    totalSeconds: number;
}

export const FlipClock: React.FC<FlipClockProps> = ({ totalSeconds }) => {
    const timeDigits = useMemo(() => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;

        const minStr = mins.toString().padStart(2, '0');
        const secStr = secs.toString().padStart(2, '0');

        return {
            m1: minStr[0],
            m2: minStr[1],
            s1: secStr[0],
            s2: secStr[1],
        };
    }, [totalSeconds]);

    return (
        <div className="flex items-center gap-4">
            <div className="flex gap-2">
                <FlipDigit digit={timeDigits.m1} />
                <FlipDigit digit={timeDigits.m2} />
            </div>

            <div className="text-6xl font-bold text-text-muted pb-4">:</div>

            <div className="flex gap-2">
                <FlipDigit digit={timeDigits.s1} />
                <FlipDigit digit={timeDigits.s2} />
            </div>
        </div>
    );
};
