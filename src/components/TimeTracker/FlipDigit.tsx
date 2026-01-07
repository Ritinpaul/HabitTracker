import React, { useEffect, useState, useRef } from 'react';
import './FlipClock.css';

interface FlipDigitProps {
    digit: string | number;
}

export const FlipDigit: React.FC<FlipDigitProps> = ({ digit }) => {
    const [currentDigit, setCurrentDigit] = useState(digit);
    const [previousDigit, setPreviousDigit] = useState(digit);
    const [isFlipping, setIsFlipping] = useState(false);

    // To handle rapid changes or initial load
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (digit !== currentDigit) {
            setPreviousDigit(currentDigit);
            setCurrentDigit(digit);
            setIsFlipping(true);

            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            // Reset flipping state after animation duration (match CSS 0.6s)
            timerRef.current = window.setTimeout(() => {
                setIsFlipping(false);
                setPreviousDigit(digit);
            }, 600);
        }
    }, [digit, currentDigit]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    return (
        <div className="flip-clock-unit bg-bg-card text-text-primary shadow-lg border border-border-subtle">
            {/* Static Top (Next/Current Digit) - Visible when not animating or behind animation */}
            <div className="flip-card-top bg-bg-card">
                <span>{currentDigit}</span>
            </div>

            {/* Static Bottom (Previous/Old Digit) - Initial state before flip finishes */}
            <div className="flip-card-bottom bg-bg-card">
                <span>{previousDigit}</span>
            </div>

            {/* Animated Layers - Only render when flipping */}
            {isFlipping && (
                <>
                    <div className="flip-card-top-flip bg-bg-card">
                        <span>{previousDigit}</span>
                    </div>
                    <div className="flip-card-bottom-flip bg-bg-card">
                        <span>{currentDigit}</span>
                    </div>
                </>
            )}
        </div>
    );
};
