'use client';

import React from 'react';
import { Info, LayoutGrid, FolderOpen } from 'lucide-react';

interface LaunchpadGridProps {
  isUnlocked: boolean;
  onShowcaseClick: () => void;
}

export default function LaunchpadGrid({ isUnlocked, onShowcaseClick }: LaunchpadGridProps) {
  return (
    <section className="mb-8">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">App Showcase Launchpad</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        
        {/* About Tile */}
        <div 
          onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
          className="w-[150px] h-[150px] bg-card border border-border rounded-md p-5 flex flex-col justify-between cursor-pointer tile-transition hover:border-[#1e293b] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(16,24,40,0.06)]"
        >
          <div className="text-foreground">
            <Info size={32} strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-[13px] font-bold">About My Work</div>
            <div className="text-[11px] text-gray-500 leading-none">Background & details</div>
          </div>
        </div>

        {/* Locked/Unlocked App Showcase Tile */}
        {isUnlocked ? (
          <div 
            onClick={onShowcaseClick}
            className="w-[150px] h-[150px] bg-card border border-border rounded-md p-5 flex flex-col justify-between cursor-pointer relative tile-transition hover:border-[#1e293b] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(16,24,40,0.06)]"
          >
            <span className="absolute top-3 right-3 text-[10px] text-[#107e3e] font-bold border border-[#107e3e] px-2 py-0.5 rounded-sm bg-[#f1fdf6]">
              Active
            </span>
            <div className="text-foreground">
              <FolderOpen size={32} strokeWidth={1.5} />
            </div>
            <div>
              <div className="text-[13px] font-bold">App Showcase</div>
              <div className="text-[11px] text-gray-500 leading-none">Manage & view apps</div>
            </div>
          </div>
        ) : (
          <div 
            onClick={onShowcaseClick}
            className="w-[150px] h-[150px] bg-[#f5f5f5] border border-[#e5e5e5] rounded-md p-5 flex flex-col justify-between cursor-pointer relative opacity-65"
          >
            {/* Text Lock Badge (no icon) */}
            <span className="absolute top-3 right-3 text-[10px] text-gray-500 font-bold border border-border px-2 py-0.5 rounded-sm bg-card">
              Lock
            </span>
            <div className="text-gray-500">
              <LayoutGrid size={32} strokeWidth={1.5} />
            </div>
            <div>
              <div className="text-[13px] font-bold text-gray-500">App Showcase</div>
              <div className="text-[11px] text-gray-400 leading-none">Unlock projects list</div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
