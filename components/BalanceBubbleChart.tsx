import React from 'react';

interface BubbleData {
    label: string;
    amount: number;
}

interface BalanceBubbleChartProps {
    data: BubbleData[];
    currency: string;
}

const BalanceBubbleChart: React.FC<BalanceBubbleChartProps> = ({ data, currency }) => {
    const sortedData = [...data].sort((a, b) => b.amount - a.amount);
    const totalAmount = sortedData.reduce((sum, item) => sum + item.amount, 0);

    if (sortedData.length === 0 || totalAmount === 0) {
        return (
            <div className="flex items-center justify-center h-48 text-slate-500 dark:text-slate-400">
                <p>No spending data for this month.</p>
            </div>
        );
    }
    
    // Define a min and max size for bubbles
    const minSize = 60;
    const maxSize = 180;

    const bubbles = sortedData.slice(0, 5).map(item => {
        // Use a non-linear scale (e.g., square root) for better visual distribution of sizes
        const size = minSize + Math.sqrt(item.amount / totalAmount) * (maxSize - minSize) * 2;
        return {
            ...item,
            size: Math.max(minSize, size), // ensure min size
        };
    });

    const formatAmount = (amount: number) => {
        if (amount >= 1000) {
            return `${(amount / 1000).toFixed(2)}k`;
        }
        return amount.toFixed(0);
    };

    return (
        <div className="w-full max-w-sm h-64 flex flex-wrap justify-center items-center content-center gap-2 p-4">
            {bubbles.map((bubble, index) => (
                <div
                    key={bubble.label}
                    className="bg-slate-900 dark:bg-slate-200 rounded-full flex items-center justify-center text-white dark:text-black shadow-2xl transform transition-transform duration-300 hover:scale-110"
                    style={{
                        width: `${bubble.size}px`,
                        height: `${bubble.size}px`,
                        zIndex: 5 - index, // largest bubbles on top
                    }}
                    title={`${bubble.label}: ${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(bubble.amount)}`}
                >
                    <div className="text-center p-2">
                        <p className="font-mono text-base sm:text-lg leading-tight">
                            {formatAmount(bubble.amount)}
                        </p>
                        <p className="font-bold text-xs sm:text-sm uppercase tracking-wider opacity-80 truncate">
                            {bubble.label}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default BalanceBubbleChart;
