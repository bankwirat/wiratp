'use client';

import React, { useState } from 'react';

interface ProjectFormProps {
  onClose: () => void;
  onRefresh: () => void;
}

export default function ProjectForm({ onClose, onRefresh }: ProjectFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, url, tags }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to save');
      } else {
        onRefresh();
        onClose();
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-card text-foreground rounded-lg max-w-sm w-full overflow-hidden shadow-xl border border-border p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold">Add Project</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-foreground">✕</button>
        </div>
        {error && <p className="text-red-500 text-xs mb-2 font-semibold">{error}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} required className="w-full px-3 py-2 border border-border rounded-sm text-sm bg-transparent" />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} required className="w-full px-3 py-2 border border-border rounded-sm text-sm bg-transparent" />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">URL (Relative / Absolute)</label>
            <input type="text" value={url} onChange={e => setUrl(e.target.value)} required className="w-full px-3 py-2 border border-border rounded-sm text-sm bg-transparent" />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Tags (Comma-separated)</label>
            <input type="text" value={tags} onChange={e => setTags(e.target.value)} className="w-full px-3 py-2 border border-border rounded-sm text-sm bg-transparent" />
          </div>
          <button type="submit" className="bg-foreground text-background font-semibold py-2 rounded-sm text-sm mt-2">Save Project</button>
        </form>
      </div>
    </div>
  );
}
