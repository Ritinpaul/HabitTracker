import clsx from 'clsx';

interface SparklineProps {
    data: number[]; // Array of 0s and 1s (or percentages)
    color?: string;
}

export const Sparkline = ({ data, color = '#22c55e' }: SparklineProps) => {
    // Simple SVG Sparkline
    const height = 30;
    const width = 80;
    const maxVal = Math.max(...data, 1);
    const step = width / (data.length - 1 || 1);

    const points = data.map((val, i) => {
        const x = i * step;
        const y = height - (val / maxVal) * height;
        return `${x},${y}`;
    }).join(' ');

    const percentage = Math.round((data.reduce((a, b) => a + b, 0) / data.length) * 100);

    return (
        <div className="flex items-center gap-2">
            <div className="relative w-[80px] h-[30px]">
                <svg width={width} height={height} className="overflow-visible">
                    <polyline
                        points={points}
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="drop-shadow-[0_0_4px_rgba(34,197,94,0.5)]"
                    />
                    {/* End dot */}
                    <circle
                        cx={width}
                        cy={height - (data[data.length - 1] / maxVal) * height}
                        r="3"
                        fill={color}
                        className="animate-pulse"
                    />
                </svg>
            </div>
            <span className={clsx("text-xs font-bold w-8 text-right",
                percentage === 100 ? "text-brand-primary" : "text-text-muted"
            )}>
                {percentage}%
            </span>
        </div>
    );
};
