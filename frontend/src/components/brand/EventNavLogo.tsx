'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';

interface LogoProps {
  className?: string;
  size?: number;
}

export const EventNavLogo: React.FC<LogoProps> = ({ className = '', size = 120 }) => {
  const { theme } = useTheme();

  // Color mappings based on active mode
  const arrowColor = theme === 'glow' ? '#FF00E5' : theme === 'dark' ? '#0066FF' : '#0052FF';
  const diagonalColor = theme === 'glow' ? '#00F0FF' : theme === 'dark' ? '#00A3FF' : '#2563EB';
  const pinColor = theme === 'glow' ? '#00FF66' : '#EF4444';
  const glowFilter = theme === 'glow' ? 'drop-shadow(0 0 8px rgba(255, 0, 229, 0.6))' : undefined;

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size * 0.9}
        viewBox="0 0 160 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: glowFilter }}
      >
        {/* Left Vertical Arrow (Pointing Down) */}
        <path
          d="M 40 25 L 40 100"
          stroke={arrowColor}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 28 85 L 40 100 L 52 85"
          stroke={arrowColor}
          strokeWidth="10"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Diagonal Connecting Line */}
        <path
          d="M 40 100 L 120 40"
          stroke={diagonalColor}
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Right Vertical Arrow (Pointing Up) */}
        <path
          d="M 120 40 L 120 115"
          stroke={arrowColor}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 108 55 L 120 40 L 132 55"
          stroke={arrowColor}
          strokeWidth="10"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Center Map Pin */}
        <g transform="translate(80, 70)">
          {/* Outer Ring */}
          <circle
            cx="0"
            cy="-15"
            r="16"
            fill="none"
            stroke={pinColor}
            strokeWidth="6"
            style={{ filter: theme === 'glow' ? 'drop-shadow(0 0 4px #00FF66)' : undefined }}
          />
          {/* Inner Dot */}
          <circle
            cx="0"
            cy="-15"
            r="6"
            fill={pinColor}
          />
          {/* Pin Tail */}
          <path
            d="M -9 -4 L 0 8 L 9 -4"
            fill="none"
            stroke={pinColor}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
      
      {/* Brand Text styling */}
      <h1 className="text-2xl font-black tracking-[0.2em] mt-3 uppercase text-center">
        <span className="text-foreground">EVENT</span>
        <span style={{ color: theme === 'glow' ? '#00F0FF' : '#0052FF' }}>NAV</span>
      </h1>
    </div>
  );
};
