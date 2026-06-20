FILE app/api/auth/login/route.ts
F POST@8

FILE app/api/auth/logout/route.ts
F POST@3

FILE app/api/auth/me/route.ts
F GET@5

FILE app/api/auth/register/route.ts
F POST@8

FILE app/api/projects/route.ts
F GET@8
F POST@17
F DELETE@41

FILE app/layout.tsx
F RootLayout@20

FILE app/page.tsx
I User@11
I Project@17
F Home@26 -> fetchProjects, handleDelete
F fetchProjects@33
F handleLogout@53
F handleShowcaseClick@60
F handleDelete@71 -> fetchProjects

FILE components/AboutSkills.tsx
F AboutSkills@3

FILE components/AuthDialog.tsx
I AuthDialogProps@5
F AuthDialog@11
F handleSubmit@22

FILE components/LaunchpadGrid.tsx
I LaunchpadGridProps@6
F LaunchpadGrid@11

FILE components/ProfileHeader.tsx
I ProfileHeaderProps@4
F ProfileHeader@9

FILE components/ProjectForm.tsx
I ProjectFormProps@5
F ProjectForm@10
F handleSubmit@17

FILE db/index.ts

FILE db/schema.ts

FILE drizzle.config.ts

FILE lib/auth.ts
I JWTPayload@7
F signToken@13
F verifyToken@20

FILE middleware.ts
F middleware@5

FILE next-env.d.ts

FILE next.config.ts

FILE tests/auth.test.ts

FILE tests/db.test.ts

FILE tests/initial.test.ts

FILE tests/projects.test.ts

FILE vitest.config.ts