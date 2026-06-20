import React from 'react';

export default function AboutSkills() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div className="bg-card border border-border p-6 rounded-lg">
        <h2 className="text-md font-bold mb-3">About Me</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          I am a senior fullstack software engineer specializing in enterprise systems, dynamic architectures, and custom interface frames. Under this platform, I showcase core operational components designed with maximum roundness and Fiori Horizon aesthetic principles.
        </p>
      </div>
      <div className="bg-card border border-border p-6 rounded-lg">
        <h2 className="text-md font-bold mb-3">Core Technology Stack</h2>
        <div className="flex flex-wrap gap-2">
          {['Next.js', 'React', 'TypeScript', 'Drizzle ORM', 'SQLite', 'Tailwind CSS', 'Shadcn UI', 'Vitest'].map(tag => (
            <span key={tag} className="text-xs border border-border px-3 py-1 rounded-sm bg-background">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
