import React, { useState, useEffect, FormEvent } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CloseIcon, WandIcon } from './icons';
// FIX: Renamed BucketListItem to BucketItem to match the export from App.tsx.
import { BucketItem } from '../App';

interface AddBucketItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: Renamed BucketListItem to BucketItem.
  onSave: (itemData: Omit<BucketItem, 'id'> & { id?: number }) => void;
  // FIX: Renamed BucketListItem to BucketItem.
  itemToEdit?: BucketItem | null;
}

const AddBucketItemModal: React.FC<AddBucketItemModalProps> = ({ isOpen, onClose, onSave, itemToEdit }) => {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(itemToEdit?.title || '');
      setImageUrl(itemToEdit?.imageUrl || '');
      setIsGenerating(false);
    }
  }, [isOpen, itemToEdit]);

  const handleGenerateImage = async () => {
    if (!title.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `An inspiring, high-quality, vibrant image representing the bucket list item: "${title}"`,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        const generatedUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        setImageUrl(generatedUrl);
    } catch (error) {
        console.error('Error generating image:', error);
        if (error && error.toString().includes('429')) {
            alert('Image generation quota exceeded. Please check your plan and billing details.');
        } else {
            alert('Failed to generate image. Please try again.');
        }
    } finally {
        setIsGenerating(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter an idea.');
      return;
    }
    
    onSave({ title, id: itemToEdit?.id, imageUrl });
    onClose();
  };

  if (!isOpen) {
    return null;
  }
  
  const formInputClass = "w-full bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-shadow duration-300";
  const formLabelClass = "block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-bucket-item-modal-title"
      className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-sm m-4 text-gray-800 dark:text-slate-200 relative transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards', animationDuration: '200ms' }}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="add-bucket-item-modal-title" className="text-xl font-bold">{itemToEdit ? 'Edit Idea' : 'Add Idea to Bucket List'}</h2>
          <button
            aria-label="Close modal"
            onClick={onClose}
            className="p-1 rounded-full text-gray-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="item-title" className={formLabelClass}>
              Idea
            </label>
            <div className="flex items-center space-x-2">
                <input
                  type="text"
                  id="item-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={formInputClass}
                  placeholder="e.g., Run a marathon"
                  required
                  autoFocus
                />
                 <button
                    type="button"
                    onClick={handleGenerateImage}
                    disabled={isGenerating || !title.trim()}
                    aria-label="Generate inspirational image for idea"
                    className="p-2.5 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed flex-shrink-0"
                >
                    {isGenerating ? (
                        <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <WandIcon className="w-5 h-5" />
                    )}
                </button>
            </div>
          </div>

          {isGenerating && <p className="text-sm text-center text-purple-600 font-semibold animate-pulse">Generating your image...</p>}

            {imageUrl && !isGenerating && (
                <div className="relative group">
                    <img src={imageUrl} alt="Generated idea inspiration" className="w-full h-32 object-cover rounded-lg shadow-inner" />
                    <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        aria-label="Remove image"
                        className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <CloseIcon className="w-4 h-4" />
                    </button>
                </div>
            )}

          <div className="flex items-center justify-end space-x-3 pt-2">
             <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-200/60 dark:hover:bg-slate-700/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-600 text-white font-bold py-2.5 px-6 rounded-full text-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/40"
            >
              {itemToEdit ? 'Save Changes' : 'Add Idea'}
            </button>
          </div>
        </form>
        <style>{`
          @keyframes fade-in-scale {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-fade-in-scale { animation-name: fade-in-scale; }
        `}</style>
      </div>
    </div>
  );
};

export default AddBucketItemModal;