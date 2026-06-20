## Meowdoc Project Structure

.
├─ app/
│   ├─ api/
│   │   ├─ auth/
│   │   │   ├─ login/
│   │   │   │   └─ route.ts
│   │   │   │       └─ F: POST L8
│   │   │   ├─ logout/
│   │   │   │   └─ route.ts
│   │   │   │       └─ F: POST L3
│   │   │   ├─ me/
│   │   │   │   └─ route.ts
│   │   │   │       └─ F: GET L5
│   │   │   └─ register/
│   │   │       └─ route.ts
│   │   │           └─ F: POST L8
│   │   └─ projects/
│   │       └─ route.ts
│   │           ├─ F: GET L8
│   │           ├─ F: POST L17
│   │           └─ F: DELETE L41
│   ├─ layout.tsx
│   │   └─ F: RootLayout L20
│   └─ page.tsx
│       ├─ I: User L11
│       ├─ I: Project L17
│       └─ F: Home L26
│           ├─ F: fetchProjects L33
│           ├─ F: handleLogout L53
│           ├─ F: handleShowcaseClick L60
│           └─ F: handleDelete L71
├─ components/
│   ├─ AboutSkills.tsx
│   │   └─ F: AboutSkills L3
│   ├─ AuthDialog.tsx
│   │   ├─ I: AuthDialogProps L5
│   │   └─ F: AuthDialog L11
│   │       └─ F: handleSubmit L22
│   ├─ LaunchpadGrid.tsx
│   │   ├─ I: LaunchpadGridProps L6
│   │   └─ F: LaunchpadGrid L11
│   ├─ ProfileHeader.tsx
│   │   ├─ I: ProfileHeaderProps L4
│   │   └─ F: ProfileHeader L9
│   └─ ProjectForm.tsx
│       ├─ I: ProjectFormProps L5
│       └─ F: ProjectForm L10
│           └─ F: handleSubmit L17
├─ db/
│   ├─ index.ts
│   └─ schema.ts
├─ lib/
│   └─ auth.ts
│       ├─ I: JWTPayload L7
│       ├─ F: signToken L13
│       └─ F: verifyToken L20
├─ tests/
│   ├─ auth.test.ts
│   ├─ db.test.ts
│   ├─ initial.test.ts
│   └─ projects.test.ts
├─ drizzle.config.ts
├─ middleware.ts
│   └─ F: middleware L5
├─ next-env.d.ts
├─ next.config.ts
└─ vitest.config.ts
