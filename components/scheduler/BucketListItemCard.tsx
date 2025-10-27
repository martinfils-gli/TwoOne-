import React from 'react';
import { BucketItem } from '../../App';
import { EditIcon, CalendarPlusIcon, TrashIcon } from '../icons';

interface BucketItemCardProps {
    item: BucketItem;
    onEdit: () => void;
    onPromote: () => void;
    onDelete: () => void;
}

const BucketItemCard: React.FC<BucketItemCardProps> = ({ item, onEdit, onPromote, onDelete }) => {
    return (
        <div className="relative bg-slate-700 rounded-2xl overflow-hidden h-24 flex items-end p-4 text-white transition-transform transform hover:scale-105 shadow-md">
            {item.imageUrl && (
                <img src={item.imageUrl} alt={item.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />
            )}
            <div className={`absolute inset-0 ${item.imageUrl ? 'bg-gradient-to-t from-black/60 via-black/30 to-transparent' : 'bg-gradient-to-br from-sky-500 to-cyan-500'}`}></div>
            
            <div className="relative z-10 flex items-center justify-between w-full">
                <h4 className="font-bold text-lg truncate pr-4">{item.title}</h4>
                
                <div className="flex items-center space-x-0 bg-white/10 backdrop-blur-sm rounded-full p-1 flex-shrink-0 shadow-md">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                        aria-label="Edit bucket item"
                        className="p-2 rounded-full text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                    >
                        <EditIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onPromote(); }}
                        aria-label="Promote to event"
                        className="p-2 rounded-full text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                    >
                        <CalendarPlusIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        aria-label="Delete bucket item"
                        className="p-2 rounded-full text-white/80 hover:bg-red-500/50 hover:text-white transition-colors"
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BucketItemCard;
