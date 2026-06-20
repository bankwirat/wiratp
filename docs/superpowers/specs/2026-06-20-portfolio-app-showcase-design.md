# Spec: Portfolio App Showcase with Hybrid Fiori Style

## 1. Goal & Context
The goal is to create a personal portfolio showcase application for **Bank Wirat (wiratp)** focusing on a secure, interactive App Showcase. The interface follows a custom hybrid aesthetic combining modern roundness (Fiori Horizon/n8n style) with a clean monochrome color palette.

Key requirements:
1. A single-page layout featuring standard portfolio sections and a Fiori-style Launchpad section (generic tile grid).
2. Public tiles (like About Me) that behave interactively.
3. A locked "App Showcase" tile that appears visually disabled, does not respond to mouse hover, and triggers a Login/Registration dialog upon click.
4. Once authenticated, users can access the App Showcase containing a catalog of projects. 
5. Registered users can be either **Viewer** (can view showcase) or **Admin** (can manage the catalog). Admin registration is protected by a secret registration passcode.

---

## 2. Technology Stack
*   **Framework**: Next.js (App Router, TSX)
*   **Database**: SQLite via **Drizzle ORM** (using `better-sqlite3` and `drizzle-kit` for schema pushing/migrations)
*   **Styling**: Tailwind CSS + Shadcn UI components
*   **Authentication**: Custom HttpOnly cookie-based session with JWTs (signed/verified via `jose` and `bcryptjs` for password hashing)

---

## 3. Database Schema Design (Drizzle ORM)
We will define two main tables:

### 3.1 Users Table (`users`)
Stores user accounts for accessing the protected project catalog.
*   `id`: `text("id").primaryKey()` (UUID or unique text ID)
*   `name`: `text("name").notNull()`
*   `username`: `text("username").notNull().unique()`
*   `passwordHash`: `text("password_hash").notNull()`
*   `role`: `text("role").notNull().default('viewer')` (can be `'admin'` or `'viewer'`)
*   `createdAt`: `integer("created_at").notNull()` (ms timestamp)

### 3.2 Projects Table (`projects`)
Stores dynamic project showcase catalog items.
*   `id`: `integer("id").primaryKey({ autoIncrement: true })`
*   `title`: `text("title").notNull()`
*   `description`: `text("description").notNull()`
*   `url`: `text("url").notNull()` (Relative path like `/apps/weather` for internal embedded apps, absolute URL like `https://...` for external projects)
*   `screenshot`: `text("screenshot")` (Optional path to image)
*   `tags`: `text("tags")` (Optional comma-separated list of tech tags)
*   `sortOrder`: `integer("sort_order").notNull().default(0)` (Used to control listing order)
*   `createdAt`: `integer("created_at").notNull()` (ms timestamp)

---

## 4. UI Layout & Page Flow
The website is a single-page portfolio at `/` with the following structure:

### 4.1 Portfolio Homepage Sections
1.  **Hero/Profile Header**: Displays Bank Wirat's name, role summary, and branding.
2.  **About & Skills**: General engineering profile information.
3.  **App Showcase Portal**: A Fiori Launchpad grid section containing Generic Tiles (20px rounded cards).

### 4.2 Generic Tiles Behavior
Each tile inside the launchpad has a standard `150px` x `150px` size and contains a large `32px` Lucide icon (stroke width `1.5`, borderless, direct on tile background) and title/subtitle text at the bottom.

*   **Public Tiles (e.g. About Me)**:
    *   Interactive hover response: turns border to solid dark slate (`#1e293b`), applies a lift (`transform: translateY(-2px)`), and adds a subtle shadow.
    *   Click action: scrolls down to the corresponding section or routes accordingly.
*   **Locked Tile (App Showcase)**:
    *   Muted visual state: `opacity: 0.65`, light gray background (`#f5f5f5`), and light border (`#e5e5e5`).
    *   A text-only badge `"Lock"` is displayed on the top right (no lock icon inside the badge).
    *   **No Hover Response**: Hovering over the locked tile does not trigger any border color transitions, lifts, shadows, or opacity changes. It remains completely static to signify it is disabled.
    *   Click action: Opens the Authentication Dialog.

### 4.3 Accessing the Showcase
*   If the user clicks the locked "App Showcase" tile:
    *   If **Unauthenticated**: Opens a Shadcn Dialog with Login and Register tabs.
    *   If **Authenticated (Viewer/Admin)**: Displays the App Showcase catalog.

---

## 5. Authentication & Route Security
We implement a lightweight JWT-in-cookie authentication flow:

*   **Registration (`POST /api/auth/register`)**:
    *   Standard visitors can register as `Viewer` accounts.
    *   If registering as `Admin`, the client must supply an `Admin Passcode` field which must match `process.env.ADMIN_PASSCODE`.
    *   Password is hashed using `bcryptjs`.
    *   Saves the user, signs a JWT (containing user ID, name, role) using `jose`, and stores it in an HttpOnly session cookie.
*   **Login (`POST /api/auth/login`)**:
    *   Verifies username and password hash.
    *   Sets HttpOnly JWT cookie on success.
*   **Logout (`POST /api/auth/logout`)**:
    *   Clears the session cookie.
*   **Session Endpoint (`GET /api/auth/me`)**:
    *   Decodes the JWT cookie and returns the active user state.
*   **API Security**:
    *   Admin write endpoints (`POST/PUT/DELETE /api/projects`) are protected. The backend checks the request JWT and rejects with a `403 Forbidden` if the user's role is not `admin`.

---

## 6. Visual Design System
We follow a premium, clean monochrome theme combined with modern high roundness:

### 6.1 Roundness Tokens
*   `--radius-lg`: `24px` (Dialog windows, modal popups)
*   `--radius`: `20px` (Launchpad tiles, showcase catalog cards)
*   `--radius-sm`: `12px` (Inputs, buttons, vector icon borders)

### 6.2 Color Palette
*   **Primary text/hover**: `#1E293B` (slate-800)
*   **Secondary/muted text**: `#6A6D70`
*   **Border default**: `#D9D9D9`
*   **Hover border**: `#1E293B` (solid dark gray)
*   **Background page**: `#F5F6F7`
*   **Card surfaces**: `#FFFFFF`
*   **Muted locked tile**: `#F5F5F5` background, `#E5E5E5` border, opacity `0.65`

### 6.3 Icons
*   No container borders or backgrounds around the icons. Emojis are removed.
*   Use thin stroke SVG line icons (from `lucide-react`) scaled to `32px` width/height with `strokeWidth={1.5}`.

---

## 7. Verification Plan

### 7.1 Automated Verification
*   Compile/Build check using `npm run build` or equivalent.
*   Drizzle migrations verified using `npx drizzle-kit push:sqlite`.

### 7.2 Manual Verification
*   **Auth Flow Verification**:
    1. Click locked App Showcase tile -> verify Dialog opens.
    2. Register as a Viewer -> verify tile unlocks and displays the catalog, but edit options are hidden.
    3. Logout -> verify tile locks again.
    4. Register as Admin using `ADMIN_PASSCODE` -> verify catalog unlocks and edit features (Add, Edit, Delete) are visible.
*   **Aesthetic Verification**:
    1. Verify no hover response (outline highlight, lift, shadow) occurs when mouse is placed over the locked tile.
    2. Verify high roundness (`20px` tiles, `24px` dialogs) and monochrome styling are applied correctly.
    3. Verify relative paths route internally (embedded apps) and absolute paths open in a new tab.
