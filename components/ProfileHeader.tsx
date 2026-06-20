import React from 'react';
import { User } from 'lucide-react';

interface ProfileHeaderProps {
  currentUser: { name: string; username: string; role: string } | null;
  onLogout: () => void;
}

export default function ProfileHeader({ currentUser, onLogout }: ProfileHeaderProps) {
  return (
    <header className="flex justify-between items-center py-4 border-b border-border bg-card px-6 rounded-lg shadow-sm mb-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Bank Wirat (wiratp)</h1>
        <p className="text-xs text-gray-500">Portfolio & App Showcase Portal</p>
      </div>
      <div className="flex items-center gap-4">
        {currentUser ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold">{currentUser.name}</p>
              <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
            </div>
            <button 
              onClick={onLogout} 
              className="text-xs border border-border rounded-sm px-3 py-1 hover:border-foreground cursor-pointer"
            >
              Logout
            </button>
          </div>
        ) : (
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <User size={14} /> Visitor Session
          </span>
        )}
      </div>
    </header>
  );
}
