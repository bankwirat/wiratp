'use client';

import React, { useState } from 'react';

interface AuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: { name: string; username: string; role: 'admin' | 'viewer' }) => void;
}

export default function AuthDialog({ isOpen, onClose, onSuccess }: AuthDialogProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'viewer'>('viewer');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const url = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = tab === 'login' 
      ? { username, password } 
      : { name, username, password, role, adminPasscode };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong');
      } else {
        onSuccess(data.user);
        onClose();
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-card text-foreground rounded-lg max-w-sm w-full overflow-hidden shadow-xl border border-border">
        <div className="bg-[#f5f6f7] dark:bg-[#1a1d21] px-5 py-4 border-b border-border flex justify-between items-center">
          <strong className="text-sm font-semibold">Access App Showcase</strong>
          <button onClick={onClose} className="text-gray-500 hover:text-foreground text-lg cursor-pointer">✕</button>
        </div>

        <div className="flex border-b border-border text-sm">
          <button 
            type="button"
            onClick={() => { setTab('login'); setError(''); }} 
            className={`flex-1 text-center py-3 font-semibold cursor-pointer ${tab === 'login' ? 'border-b-2 border-foreground' : 'text-gray-500'}`}
          >
            Login
          </button>
          <button 
            type="button"
            onClick={() => { setTab('register'); setError(''); }} 
            className={`flex-1 text-center py-3 font-semibold cursor-pointer ${tab === 'register' ? 'border-b-2 border-foreground' : 'text-gray-500'}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && <div className="text-red-600 text-xs font-semibold">{error}</div>}

          {tab === 'register' && (
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1">Full Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                required 
                className="w-full px-3 py-2 border border-border rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-foreground bg-transparent"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1">Username</label>
            <input 
              type="text" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
              className="w-full px-3 py-2 border border-border rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-foreground bg-transparent"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              className="w-full px-3 py-2 border border-border rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-foreground bg-transparent"
            />
          </div>

          {tab === 'register' && (
            <>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 mb-1">Role Type</label>
                <select 
                  value={role} 
                  onChange={e => setRole(e.target.value as 'admin' | 'viewer')}
                  className="w-full px-3 py-2 border border-border rounded-sm text-sm focus:outline-none bg-transparent"
                >
                  <option value="viewer">Viewer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {role === 'admin' && (
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">Admin Passcode</label>
                  <input 
                    type="password" 
                    value={adminPasscode} 
                    onChange={e => setAdminPasscode(e.target.value)} 
                    required 
                    className="w-full px-3 py-2 border border-border rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-foreground bg-transparent"
                  />
                </div>
              )}
            </>
          )}

          <button 
            type="submit" 
            className="bg-foreground text-background font-semibold py-2 px-4 rounded-sm text-sm mt-2 transition hover:opacity-90 cursor-pointer"
          >
            {tab === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}
