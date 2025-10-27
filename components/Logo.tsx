import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0ea5e9" /> 
        <stop offset="100%" stopColor="#22d3ee" /> 
      </linearGradient>
    </defs>
    <path
      d="M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2Z"
      stroke="url(#logoGradient)"
      strokeWidth="2.5"
    />
    <path
      d="M6 15C8.5 12.5 11.5 12 14.5 12.5C17.5 13 19 15 19 15"
      stroke="url(#logoGradient)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
