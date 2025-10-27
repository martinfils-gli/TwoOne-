import React from 'react';
import { format, addHours } from 'date-fns';
import { InfoIcon } from '../icons';


const BetBuilderCard: React.FC<{timeOffset: number}> = ({ timeOffset }) => {
    const gameTime = addHours(new Date(), timeOffset);
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 w-80 flex-shrink-0 space-y-4 shadow-lg">
            <div className="flex items-center justify-between text-center">
                <span className="font-bold w-1/3 text-left text-base text-slate-800 dark:text-slate-200">Lechia Gdańsk</span>
                <div className="text-xs text-gray-600 dark:text-gray-400 w-1/3">
                    <p className="font-semibold">Today</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{format(gameTime, 'HH:mm')}</p>
                </div>
                <span className="font-bold w-1/3 text-right text-base text-slate-800 dark:text-slate-200">GKS Katowice</span>
            </div>
            <div className="border-t border-gray-200 dark:border-slate-700 pt-3 flex items-center space-x-3 text-sm text-gray-800 dark:text-slate-300">
                <div className="w-4 h-4 rounded-full border-2 border-gray-400 dark:border-slate-500"></div>
                <span className="font-semibold">Match: 1</span>
                <span className="bg-slate-200 dark:bg-slate-600 text-gray-800 dark:text-gray-200 text-xs font-bold px-1.5 py-0.5 rounded">G</span>
            </div>
        </div>
    );
};

const PopularSection: React.FC = () => {
    return (
        <section>
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                    <h3 className="text-2xl font-bold dark:text-slate-100">Popular Bet Builders</h3>
                    <InfoIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </div>
            </div>
             <div className="flex space-x-4 overflow-x-auto pb-4 -mb-4 scrollbar-hide">
                <BetBuilderCard timeOffset={2} />
                <BetBuilderCard timeOffset={4} />
                <BetBuilderCard timeOffset={6} />
             </div>
        </section>
    );
};

export default PopularSection;