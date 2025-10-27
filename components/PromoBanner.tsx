import React from 'react';

interface PromoBannerProps {
  imageUrl: string;
  imageAlt: string;
  title: React.ReactNode;
  subtitle: string;
  buttonText: string;
}

const PromoBanner: React.FC<PromoBannerProps> = ({ imageUrl, imageAlt, title, subtitle, buttonText }) => {
  return (
    <div className="relative bg-white dark:bg-slate-800 rounded-2xl overflow-hidden h-44 shadow-lg w-80 flex-shrink-0">
      <img src={imageUrl} alt={imageAlt} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/60 to-transparent dark:from-slate-900/90 dark:via-slate-900/60 p-5 flex flex-col justify-center">
        <h2 className="text-gray-900 dark:text-slate-100 font-extrabold text-xl leading-tight">
          {title}
        </h2>
        <p className="text-gray-800/80 dark:text-slate-300/80 text-xs mt-1 font-semibold">{subtitle}</p>
        <button className="bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-600 text-white font-bold py-2.5 px-6 rounded-full mt-4 text-sm self-start transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-purple-500/30">
          {buttonText}
        </button>
      </div>
    </div>
  );
};

export default PromoBanner;