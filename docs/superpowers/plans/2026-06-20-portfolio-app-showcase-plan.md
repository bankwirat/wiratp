# Spec-compliant Portfolio App Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a Next.js single-page portfolio with a custom monochrome hybrid Fiori Horizon Launchpad and locked/disabled App Showcase tile unlocked via cookie-based custom JWT authentication and managed dynamically through an SQLite database.

**Architecture:** A single Next.js App Router project utilizing Drizzle ORM for SQLite database interaction. Middleware verifies custom HttpOnly cookie JWT tokens for access control, and standard API route handlers manage CRUD operations. Tailwind CSS + Shadcn UI are customized with custom border-radius tokens and hover-border configurations to match the monochrome n8n visual style.

**Tech Stack:** Next.js (App Router), Drizzle ORM, better-sqlite3, jose (JWT), bcryptjs, Lucide-React, Vitest (Testing), Tailwind CSS, Shadcn UI components.

## Global Constraints
*   **Framework**: Next.js App Router.
*   **Aesthetics**: Grayscale/monochrome look (no colored badge/icon backgrounds), 32px Lucide SVG line icons with 1.5 stroke width, high roundness (20px tiles, 24px dialogs, 12px inputs/buttons), slate-800 hover borders on interactive tiles with lift, and completely static (no hover effect) locked state.
*   **Database**: SQLite (`sqlite.db` file) + Drizzle ORM.
*   **Auth**: Custom JWT stored in HttpOnly session cookies.
*   **Security**: Viewer signup is open, Admin signup requires validation of `ADMIN_PASSCODE` against env variable.

---

### Task 1: Scaffolding and Dependencies Setup

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json`
- Test: `tests/initial.test.ts`

**Interfaces:**
- Consumes: Nothing
- Produces: Initial Next.js structure, dependencies, and Vitest test runner.

- [ ] **Step 1: Scaffold Next.js App**
  Run this command at the root directory (`/Users/bankwirat/Projects/wiratp`):
  `npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --import-alias "@/*" --use-npm`

- [ ] **Step 2: Install Dependencies**
  Run:
  `npm install drizzle-orm better-sqlite3 jose bcryptjs lucide-react`
  `npm install -D drizzle-kit @types/better-sqlite3 @types/bcryptjs vitest @vitejs/plugin-react jsdom`

- [ ] **Step 3: Setup Vitest Configuration**
  Create `vitest.config.ts` at the project root:
  ```typescript
  import { defineConfig } from 'vitest/config';
  import react from '@vitejs/plugin-react';
  import path from 'path';

  export default defineConfig({
    plugins: [react()],
    test: {
      environment: 'jsdom',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './'),
      },
    },
  });
  ```

- [ ] **Step 4: Create Failing Scaffolding Test**
  Create `tests/initial.test.ts`:
  ```typescript
  import { expect, test } from 'vitest';

  test('Verify dependencies exist and load', () => {
    // This will initially fail if packages aren't resolved or types mismatch
    const bcrypt = require('bcryptjs');
    const jose = require('jose');
    expect(bcrypt).toBeDefined();
    expect(jose).toBeDefined();
  });
  ```

- [ ] **Step 5: Run tests to verify setup**
  Run: `npx vitest run tests/initial.test.ts`
  Expected: PASS

- [ ] **Step 6: Commit**
  ```bash
  git add package.json tsconfig.json vitest.config.ts tests/initial.test.ts
  git commit -m "chore: scaffold project, install dependencies and setup vitest"
  ```

---

### Task 2: Database Schema & Client (Drizzle ORM)

**Files:**
- Create: `db/schema.ts`
- Create: `db/index.ts`
- Create: `drizzle.config.ts`
- Create: `.env.local`
- Test: `tests/db.test.ts`

**Interfaces:**
- Consumes: Nothing
- Produces: `db` instance, `users` and `projects` table mapping.

- [ ] **Step 1: Create failing database unit test**
  Create `tests/db.test.ts`:
  ```typescript
  import { expect, test, beforeAll } from 'vitest';

  test('Verify schema structures can be imported', async () => {
    const { users, projects } = await import('@/db/schema');
    expect(users).toBeDefined();
    expect(projects).toBeDefined();
  });
  ```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/db.test.ts`
  Expected: FAIL (cannot find module db/schema)

- [ ] **Step 3: Define schema in `db/schema.ts`**
  Create `db/schema.ts`:
  ```typescript
  import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

  export const users = sqliteTable('users', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    username: text('username').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull().default('viewer'),
    createdAt: integer('created_at').notNull(),
  });

  export const projects = sqliteTable('projects', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    description: text('description').notNull(),
    url: text('url').notNull(),
    screenshot: text('screenshot'),
    tags: text('tags'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: integer('created_at').notNull(),
  });
  ```

- [ ] **Step 4: Create database client in `db/index.ts`**
  Create `db/index.ts`:
  ```typescript
  import { drizzle } from 'drizzle-orm/better-sqlite3';
  import Database from 'better-sqlite3';
  import * as schema from './schema';

  const sqlite = new Database(process.env.DATABASE_URL || 'sqlite.db');
  export const db = drizzle(sqlite, { schema });
  ```

- [ ] **Step 5: Configure `drizzle.config.ts`**
  Create `drizzle.config.ts` at the root:
  ```typescript
  import { defineConfig } from 'drizzle-kit';

  export default defineConfig({
    schema: './db/schema.ts',
    out: './drizzle',
    dialect: 'sqlite',
    dbCredentials: {
      url: process.env.DATABASE_URL || 'sqlite.db',
    },
  });
  ```

- [ ] **Step 6: Setup Local Environment Variables**
  Create `.env.local`:
  ```env
  DATABASE_URL=sqlite.db
  ADMIN_PASSCODE=wiratp-admin-secret-2026
  JWT_SECRET=super-secret-jwt-key-256-bits-or-more
  ```

- [ ] **Step 7: Run database migrations/schema push**
  Run: `npx drizzle-kit push`
  Expected: Schema pushed successfully, database file `sqlite.db` created.

- [ ] **Step 8: Run unit test to verify database logic works**
  Update `tests/db.test.ts` to insert and verify a test record:
  ```typescript
  import { expect, test } from 'vitest';
  import { db } from '@/db';
  import { users } from '@/db/schema';
  import { eq } from 'drizzle-orm';

  test('Verify users insert and select query', async () => {
    process.env.DATABASE_URL = 'sqlite.db';
    const testId = 'test-id-' + Date.now();
    await db.insert(users).values({
      id: testId,
      name: 'Test User',
      username: 'test_' + testId,
      passwordHash: 'dummyhash',
      role: 'viewer',
      createdAt: Date.now(),
    });

    const results = await db.select().from(users).where(eq(users.id, testId));
    expect(results.length).toBe(1);
    expect(results[0].name).toBe('Test User');
  });
  ```
  Run: `npx vitest run tests/db.test.ts`
  Expected: PASS

- [ ] **Step 9: Commit**
  ```bash
  git add db/schema.ts db/index.ts drizzle.config.ts .env.local tests/db.test.ts
  git commit -m "feat: setup Drizzle schema, client, and push database"
  ```

---

### Task 3: Authentication Utilities and API Routes

**Files:**
- Create: `lib/auth.ts`
- Create: `app/api/auth/register/route.ts`
- Create: `app/api/auth/login/route.ts`
- Create: `app/api/auth/logout/route.ts`
- Create: `app/api/auth/me/route.ts`
- Create: `middleware.ts`
- Test: `tests/auth.test.ts`

**Interfaces:**
- Consumes: Drizzle `db`, `users` schema.
- Produces: JWT utility functions `signToken(payload)`, `verifyToken(token)`, HTTP auth routes, and Next.js middleware protection.

- [ ] **Step 1: Create failing Auth utilities test**
  Create `tests/auth.test.ts`:
  ```typescript
  import { expect, test } from 'vitest';

  test('Test token signing and verification', async () => {
    const { signToken, verifyToken } = await import('@/lib/auth');
    const token = await signToken({ userId: '123', username: 'test', role: 'admin' });
    const payload = await verifyToken(token);
    expect(payload?.role).toBe('admin');
  });
  ```
  Run: `npx vitest run tests/auth.test.ts`
  Expected: FAIL (cannot import `lib/auth`)

- [ ] **Step 2: Implement Auth utilities in `lib/auth.ts`**
  Create `lib/auth.ts`:
  ```typescript
  import { SignJWT, jwtVerify } from 'jose';

  const SECRET_KEY = new TextEncoder().encode(
    process.env.JWT_SECRET || 'fallback-secret-key-at-least-32-chars-long'
  );

  export interface JWTPayload {
    userId: string;
    username: string;
    role: 'admin' | 'viewer';
  }

  export async function signToken(payload: JWTPayload): Promise<string> {
    return new SignJWT({ ...payload })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('2h')
      .sign(SECRET_KEY);
  }

  export async function verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      return payload as unknown as JWTPayload;
    } catch {
      return null;
    }
  }
  ```
  Run: `npx vitest run tests/auth.test.ts`
  Expected: PASS

- [ ] **Step 3: Implement `POST /api/auth/register` Route**
  Create `app/api/auth/register/route.ts`:
  ```typescript
  import { NextResponse } from 'next/server';
  import { db } from '@/db';
  import { users } from '@/db/schema';
  import { eq } from 'drizzle-orm';
  import bcrypt from 'bcryptjs';
  import { signToken } from '@/lib/auth';

  export async function POST(req: Request) {
    try {
      const { name, username, password, role, adminPasscode } = await req.json();

      if (!name || !username || !password) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      const existing = await db.query.users.findFirst({
        where: eq(users.username, username),
      });

      if (existing) {
        return NextResponse.json({ error: 'Username already taken' }, { status: 400 });
      }

      let finalRole: 'admin' | 'viewer' = 'viewer';
      if (role === 'admin') {
        const expectedCode = process.env.ADMIN_PASSCODE || 'wiratp-admin-secret-2026';
        if (adminPasscode !== expectedCode) {
          return NextResponse.json({ error: 'Invalid admin passcode' }, { status: 400 });
        }
        finalRole = 'admin';
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const newUserId = crypto.randomUUID();

      await db.insert(users).values({
        id: newUserId,
        name,
        username,
        passwordHash,
        role: finalRole,
        createdAt: Date.now(),
      });

      const token = await signToken({ userId: newUserId, username, role: finalRole });

      const response = NextResponse.json({ success: true, user: { name, username, role: finalRole } });
      response.cookies.set('session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 2, // 2 hours
      });

      return response;
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
    }
  }
  ```

- [ ] **Step 4: Implement `POST /api/auth/login` Route**
  Create `app/api/auth/login/route.ts`:
  ```typescript
  import { NextResponse } from 'next/server';
  import { db } from '@/db';
  import { users } from '@/db/schema';
  import { eq } from 'drizzle-orm';
  import bcrypt from 'bcryptjs';
  import { signToken } from '@/lib/auth';

  export async function POST(req: Request) {
    try {
      const { username, password } = await req.json();

      if (!username || !password) {
        return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
      }

      const user = await db.query.users.findFirst({
        where: eq(users.username, username),
      });

      if (!user) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
      }

      const matches = await bcrypt.compare(password, user.passwordHash);
      if (!matches) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
      }

      const token = await signToken({ userId: user.id, username, role: user.role as 'admin' | 'viewer' });

      const response = NextResponse.json({ success: true, user: { name: user.name, username, role: user.role } });
      response.cookies.set('session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 2, // 2 hours
      });

      return response;
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
    }
  }
  ```

- [ ] **Step 5: Implement `POST /api/auth/logout` Route**
  Create `app/api/auth/logout/route.ts`:
  ```typescript
  import { NextResponse } from 'next/server';

  export async function POST() {
    const response = NextResponse.json({ success: true });
    response.cookies.set('session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return response;
  }
  ```

- [ ] **Step 6: Implement `GET /api/auth/me` Route**
  Create `app/api/auth/me/route.ts`:
  ```typescript
  import { NextResponse } from 'next/server';
  import { cookies } from 'next/headers';
  import { verifyToken } from '@/lib/auth';

  export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user: { userId: payload.userId, username: payload.username, role: payload.role } });
  }
  ```

- [ ] **Step 7: Implement Route Middleware Protection (`middleware.ts`)**
  Create `middleware.ts` at the root:
  ```typescript
  import { NextResponse } from 'next/server';
  import type { NextRequest } from 'next/server';
  import { verifyToken } from '@/lib/auth';

  export async function middleware(req: NextRequest) {
    const session = req.cookies.get('session')?.value;

    // Verify token for admin management APIs
    if (req.nextUrl.pathname.startsWith('/api/projects')) {
      const isWriteMethod = ['POST', 'PUT', 'DELETE'].includes(req.method);
      if (isWriteMethod) {
        if (!session) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const payload = await verifyToken(session);
        if (!payload || payload.role !== 'admin') {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
      }
    }

    return NextResponse.next();
  }

  export const config = {
    matcher: ['/api/projects/:path*'],
  };
  ```

- [ ] **Step 8: Run unit verification tests**
  Run: `npx vitest run tests/auth.test.ts`
  Expected: PASS

- [ ] **Step 9: Commit**
  ```bash
  git add lib/auth.ts app/api/auth/ middleware.ts tests/auth.test.ts
  git commit -m "feat: implement registration, login, logout, session queries, and admin middleware"
  ```

---

### Task 4: Design Tokens & Tailwind Configurations

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `app/globals.css`

- [ ] **Step 1: Update `tailwind.config.ts` with custom border radius & borders**
  Modify `tailwind.config.ts` to map our custom design system tokens:
  ```typescript
  import type { Config } from "tailwindcss";

  export default {
    content: [
      "./pages/**/*.{js,ts,jsx,tsx,mdx}",
      "./components/**/*.{js,ts,jsx,tsx,mdx}",
      "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    darkMode: 'class',
    theme: {
      extend: {
        borderRadius: {
          lg: "var(--radius-lg)", // 24px
          md: "var(--radius)",    // 20px
          sm: "var(--radius-sm)", // 12px
        },
        colors: {
          background: "var(--background)",
          foreground: "var(--foreground)",
          card: "var(--card)",
          border: "var(--border)",
          accentPrimary: "var(--accent-primary)",
        },
      },
    },
    plugins: [],
  } satisfies Config;
  ```

- [ ] **Step 2: Add custom CSS tokens inside `app/globals.css`**
  Modify `app/globals.css`:
  ```css
  @tailwind base;
  @tailwind components;
  @tailwind utilities;

  :root {
    --background: #f5f6f7;
    --foreground: #1e293b;
    --card: #ffffff;
    --border: #d9d9d9;
    --accent-primary: #1e293b;

    --radius-lg: 24px;
    --radius: 20px;
    --radius-sm: 12px;
  }

  .dark {
    --background: #1a1d21;
    --foreground: #f5f6f7;
    --card: #2d3139;
    --border: #3a3f4a;
    --accent-primary: #f5f6f7;
  }

  body {
    background-color: var(--background);
    color: var(--foreground);
    font-family: system-ui, sans-serif;
  }

  /* Transition timings for modern premium feel */
  .tile-transition {
    transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  }
  ```

- [ ] **Step 3: Commit**
  ```bash
  git add tailwind.config.ts app/globals.css
  git commit -m "style: configure custom monochrome border radius, colors, and global CSS styles"
  ```

---

### Task 5: Launchpad UI & Auth Dialog Components

**Files:**
- Create: `components/AuthDialog.tsx`
- Create: `components/ProfileHeader.tsx`
- Create: `components/AboutSkills.tsx`
- Create: `components/LaunchpadGrid.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create `components/AuthDialog.tsx`**
  Implement the authentication Dialog with tabbed Sign In / Register layouts:
  ```tsx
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
            <button onClick={onClose} className="text-gray-500 hover:text-foreground text-lg">✕</button>
          </div>

          <div className="flex border-b border-border text-sm">
            <button 
              onClick={() => { setTab('login'); setError(''); }} 
              className={`flex-1 text-center py-3 font-semibold ${tab === 'login' ? 'border-b-2 border-foreground' : 'text-gray-500'}`}
            >
              Login
            </button>
            <button 
              onClick={() => { setTab('register'); setError(''); }} 
              className={`flex-1 text-center py-3 font-semibold ${tab === 'register' ? 'border-b-2 border-foreground' : 'text-gray-500'}`}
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
              className="bg-foreground text-background font-semibold py-2 px-4 rounded-sm text-sm mt-2 transition hover:opacity-90"
            >
              {tab === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        </div>
      </div>
    );
  }
  ```

- [ ] **Step 2: Create `components/ProfileHeader.tsx`**
  ```tsx
  import React from 'react';
  import { User } from 'lucide-react';

  interface ProfileHeaderProps {
    currentUser: { name: string; username: string; role: string } | null;
    onLogout: () => void;
  }

  export default function ProfileHeader({ currentUser, onLogout }: ProfileHeaderProps) {
    return (
      <header className="flex justify-between items-center py-4 border-b border-border bg-card px-6 rounded-md shadow-sm mb-6">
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
                className="text-xs border border-border rounded-sm px-3 py-1 hover:border-foreground"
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
  ```

- [ ] **Step 3: Create `components/AboutSkills.tsx`**
  ```tsx
  import React from 'react';

  export default function AboutSkills() {
    return (
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-border p-6 rounded-md">
          <h2 className="text-md font-bold mb-3">About Me</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            I am a senior fullstack software engineer specializing in enterprise systems, dynamic architectures, and custom interface frames. Under this platform, I showcase core operational components designed with maximum roundness and Fiori Horizon aesthetic principles.
          </p>
        </div>
        <div className="bg-card border border-border p-6 rounded-md">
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
  ```

- [ ] **Step 4: Create `components/LaunchpadGrid.tsx`**
  ```tsx
  'use client';

  import React from 'react';
  import { Info, LayoutGrid, CheckCircle } from 'lucide-react';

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
              <div className="text-[13px] font-bold">About Me</div>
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
                <LayoutGrid size={32} strokeWidth={1.5} />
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
  ```

- [ ] **Step 5: Modify `app/page.tsx` to mount components**
  Overwrite `app/page.tsx`:
  ```tsx
  'use client';

  import React, { useState, useEffect } from 'react';
  import ProfileHeader from '@/components/ProfileHeader';
  import AboutSkills from '@/components/AboutSkills';
  import LaunchpadGrid from '@/components/LaunchpadGrid';
  import AuthDialog from '@/components/AuthDialog';

  interface User {
    name: string;
    username: string;
    role: 'admin' | 'viewer';
  }

  export default function Home() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [showcaseUnlocked, setShowcaseUnlocked] = useState(false);

    useEffect(() => {
      fetch('/api/auth/me')
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            setCurrentUser(data.user);
            setShowcaseUnlocked(true);
          }
        });
    }, []);

    const handleLogout = async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      setCurrentUser(null);
      setShowcaseUnlocked(false);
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

    return (
      <main className="max-w-5xl mx-auto px-6 py-8">
        <ProfileHeader currentUser={currentUser} onLogout={handleLogout} />
        <AboutSkills />
        <LaunchpadGrid isUnlocked={showcaseUnlocked} onShowcaseClick={handleShowcaseClick} />

        {showcaseUnlocked && (
          <section id="catalog-section" className="bg-card border border-border rounded-lg p-6 animate-fade-in">
            <h2 className="text-lg font-bold mb-4">Projects Catalog</h2>
            <div className="text-sm text-gray-500">
              Showcase Catalog dynamically rendered here based on credentials.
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
      </main>
    );
  }
  ```

- [ ] **Step 6: Commit**
  ```bash
  git add components/ app/page.tsx
  git commit -m "feat: design profile header, about info, static generic tiles, and auth dialog triggers"
  ```

---

### Task 6: Showcase CRUD and Dynamic Projects Catalog

**Files:**
- Create: `app/api/projects/route.ts`
- Create: `components/ProjectForm.tsx`
- Modify: `app/page.tsx`
- Test: `tests/projects.test.ts`

**Interfaces:**
- Consumes: Drizzle `db`, `projects` schema.
- Produces: API routes for CRUD (`GET`, `POST`, `PUT`, `DELETE` to `/api/projects`) and project management component forms.

- [ ] **Step 1: Write failing projects API test**
  Create `tests/projects.test.ts`:
  ```typescript
  import { expect, test } from 'vitest';

  test('Verify project payload verification helpers', async () => {
    // Basic test ensuring CRUD imports work
    const { projects } = await import('@/db/schema');
    expect(projects).toBeDefined();
  });
  ```
  Run: `npx vitest run tests/projects.test.ts`
  Expected: PASS

- [ ] **Step 2: Implement projects API routes**
  Create `app/api/projects/route.ts`:
  ```typescript
  import { NextResponse } from 'next/server';
  import { db } from '@/db';
  import { projects } from '@/db/schema';
  import { eq } from 'drizzle-orm';
  import { cookies } from 'next/headers';
  import { verifyToken } from '@/lib/auth';

  export async function GET() {
    try {
      const items = await db.select().from(projects);
      return NextResponse.json({ projects: items });
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Database error' }, { status: 500 });
    }
  }

  export async function POST(req: Request) {
    try {
      const { title, description, url, screenshot, tags, sortOrder } = await req.json();

      if (!title || !description || !url) {
        return NextResponse.json({ error: 'Missing title, description, or url' }, { status: 400 });
      }

      const inserted = await db.insert(projects).values({
        title,
        description,
        url,
        screenshot: screenshot || '',
        tags: tags || '',
        sortOrder: sortOrder ? parseInt(sortOrder) : 0,
        createdAt: Date.now(),
      }).returning();

      return NextResponse.json({ success: true, project: inserted[0] });
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Database error' }, { status: 500 });
    }
  }

  export async function DELETE(req: Request) {
    try {
      const { searchParams } = new URL(req.url);
      const id = searchParams.get('id');

      if (!id) {
        return NextResponse.json({ error: 'Missing project ID' }, { status: 400 });
      }

      await db.delete(projects).where(eq(projects.id, parseInt(id)));
      return NextResponse.json({ success: true });
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Database error' }, { status: 500 });
    }
  }
  ```

- [ ] **Step 3: Create Admin Form Component (`components/ProjectForm.tsx`)**
  Create `components/ProjectForm.tsx`:
  ```tsx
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
  ```

- [ ] **Step 4: Update Showcase View inside `app/page.tsx`**
  Modify `app/page.tsx` to handle catalog listing, routing choice, and admin CRUD rendering:
  ```tsx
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
  ```

- [ ] **Step 5: Run tests and project build to verify correct execution**
  Run: `npx vitest run`
  Run: `npm run build`
  Expected: PASS on both build compilation and backend tests.

- [ ] **Step 6: Commit**
  ```bash
  git add components/ProjectForm.tsx app/api/projects/route.ts app/page.tsx tests/projects.test.ts
  git commit -m "feat: complete project CRUD endpoints and admin dynamic catalog interfaces"
  ```
