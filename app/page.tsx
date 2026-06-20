'use client';

import React, { useState, useEffect } from 'react';
import ProfileHeader from '@/components/ProfileHeader';
import AboutSkills from '@/components/AboutSkills';
import LaunchpadGrid from '@/components/LaunchpadGrid';
import AuthDialog from '@/components/AuthDialog';
import ProjectForm from '@/components/ProjectForm';
import { Plus, Trash2, ArrowUpRight } from 'lucide-react';

interface User {
  name: string;
  username: string;
  role: 'admin' | 'viewer';
}

interface Project {
  id: number;
  title: string;
  description: string;
  url: string;
  screenshot?: string;
  tags?: string;
}

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showcaseUnlocked, setShowcaseUnlocked] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);

  const fetchProjects = () => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        if (data.projects) setProjects(data.projects);
      });
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setCurrentUser(data.user);
          setShowcaseUnlocked(true);
          fetchProjects();
        }
      });
  }, [showcaseUnlocked]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
    setShowcaseUnlocked(false);
    setProjects([]);
  };

  const handleShowcaseClick = () => {
    if (!showcaseUnlocked) {
      setIsAuthOpen(true);
    } else {
      const catalogEl = document.getElementById('catalog-section');
      if (catalogEl) {
        catalogEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/projects?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchProjects();
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      <ProfileHeader currentUser={currentUser} onLogout={handleLogout} />
      <AboutSkills />
      <LaunchpadGrid isUnlocked={showcaseUnlocked} onShowcaseClick={handleShowcaseClick} />

      {showcaseUnlocked && (
        <section id="catalog-section" className="bg-card border border-border rounded-lg p-6 animate-fade-in">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold">Projects Catalog</h2>
              <p className="text-xs text-gray-500">Dynamically loaded portfolio applications</p>
            </div>
            {currentUser?.role === 'admin' && (
              <button 
                onClick={() => setIsFormOpen(true)}
                className="flex items-center gap-1 text-xs border border-border rounded-sm px-3 py-1.5 hover:border-foreground"
              >
                <Plus size={14} /> Add Project
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projects.map(p => (
              <div key={p.id} className="border border-border rounded-md p-5 flex flex-col justify-between bg-card">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-sm text-foreground">{p.title}</h3>
                    <div className="flex gap-2">
                      {currentUser?.role === 'admin' && (
                        <button onClick={() => handleDelete(p.id)} className="text-gray-400 hover:text-red-600">
                          <Trash2 size={15} />
                        </button>
                      )}
                      <a 
                        href={p.url} 
                        target={p.url.startsWith('http') ? '_blank' : '_self'}
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-foreground"
                      >
                        <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{p.description}</p>
                </div>
                {p.tags && (
                  <div className="flex flex-wrap gap-1">
                    {p.tags.split(',').map(t => (
                      <span key={t} className="text-[10px] border border-border px-2 py-0.5 rounded-sm bg-background text-gray-500">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {projects.length === 0 && (
              <p className="text-xs text-gray-500 col-span-2 text-center py-8">
                No projects added yet. Click Add Project to publish catalog items.
              </p>
            )}
          </div>
        </section>
      )}

      <AuthDialog 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onSuccess={(user) => {
          setCurrentUser(user);
          setShowcaseUnlocked(true);
        }} 
      />

      {isFormOpen && (
        <ProjectForm 
          onClose={() => setIsFormOpen(false)} 
          onRefresh={fetchProjects} 
        />
      )}
    </main>
  );
}
