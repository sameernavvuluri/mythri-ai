'use client';

import React, { ReactNode } from 'react';

interface HUDFrameProps {
  title?: string;
  subtitle?: string;
  actionNode?: ReactNode;
  children: ReactNode;
  className?: string;
  glowColor?: 'cyan' | 'blue' | 'amber' | 'red' | 'emerald';
}

export const HUDFrame: React.FC<HUDFrameProps> = ({
  title,
  subtitle,
  actionNode,
  children,
  className = '',
  glowColor = 'cyan',
}) => {
  const borderGlowMap = {
    cyan: 'border-cyan-500/30 hover:border-cyan-400/50 shadow-[0_0_20px_rgba(0,243,255,0.08)]',
    blue: 'border-blue-500/30 hover:border-blue-400/50 shadow-[0_0_20px_rgba(59,130,246,0.08)]',
    amber: 'border-amber-500/30 hover:border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.08)]',
    red: 'border-red-500/40 hover:border-red-400/70 shadow-[0_0_25px_rgba(239,68,68,0.15)]',
    emerald: 'border-emerald-500/30 hover:border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.08)]',
  };

  const titleColorMap = {
    cyan: 'text-cyan-300',
    blue: 'text-blue-300',
    amber: 'text-amber-300',
    red: 'text-red-400',
    emerald: 'text-emerald-300',
  };

  return (
    <div
      className={`relative bg-slate-900/80 backdrop-blur-xl rounded-2xl border ${borderGlowMap[glowColor]} transition-all duration-300 overflow-hidden ${className}`}
    >
      {/* Sci-fi Reticle Corner Accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-400/80 pointer-events-none rounded-tl-sm" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-400/80 pointer-events-none rounded-tr-sm" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-400/80 pointer-events-none rounded-bl-sm" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-400/80 pointer-events-none rounded-br-sm" />

      {/* Header section if title provided */}
      {title && (
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
          <div>
            <h3 className={`text-sm font-bold tracking-wider uppercase font-mono flex items-center gap-2 ${titleColorMap[glowColor]}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              {title}
            </h3>
            {subtitle && <p className="text-[11px] text-slate-400 font-mono mt-0.5">{subtitle}</p>}
          </div>
          {actionNode && <div>{actionNode}</div>}
        </div>
      )}

      {/* Main Content */}
      <div className="p-5">{children}</div>
    </div>
  );
};
