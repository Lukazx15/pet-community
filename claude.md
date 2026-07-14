# AI Assistant Context (Claude / Cursor)

This document provides essential context, architectural guidelines, and coding standards for AI assistants working on the **Pet Community** project.

## 1. Project Overview
**Pet Community** is a full-stack monorepo application. It provides a platform for users to register, manage pet profiles, and discover other pets in the community.
- **Frontend**: React 19, Vite, TailwindCSS (v4), TypeScript. Located at the root `/`.
- **Backend**: NestJS 11, PostgreSQL, Prisma, Passport (JWT). Located in `/backend`.

## 2. Directory Structure
```text
/
├── backend/            # NestJS application
│   ├── prisma/         # Prisma schema and migrations
│   ├── src/            # Backend source code (Controllers, Services, Modules)
│   └── package.json    # Backend dependencies
├── src/                # Frontend React source code
│   ├── components/     # Reusable UI components
│   ├── hooks/          # Custom React hooks (e.g., usePets)
│   └── utils/          # Utility functions and API helpers
├── package.json        # Frontend and workspace dependencies
└── vite.config.ts      # Vite configuration
```

## 3. Tech Stack & Key Libraries
- **Frontend**: `react`, `react-dom`, `@tailwindcss/vite`, `@playwright/test` (for e2e tests).
- **Backend**: `@nestjs/core`, `@prisma/client`, `@nestjs/jwt`, `passport`, `bcrypt`, `multer` (for uploads).

## 4. Coding Standards & Guidelines

### General
- Write **TypeScript** for both frontend and backend. Avoid using `any`; define proper interfaces/types.
- Maintain a clean and modular structure. Do not place all logic in one file.
- Use `npm` for package management.

### Frontend Rules
- **Components**: Use React Functional Components and Hooks. Avoid class components.
- **Styling**: Use **TailwindCSS** utility classes for styling. Avoid writing custom CSS in `index.css` unless absolutely necessary.
- **State**: Use custom hooks (like `usePets`) to abstract away complex state and data fetching logic from UI components.
- **API Calls**: API utility functions should reside in `src/utils/api.ts` (or similar).

### Backend Rules
- **NestJS Conventions**: Adhere strictly to NestJS patterns (Modules, Controllers, Providers/Services, DTOs).
- **Database Access**: Always use **Prisma Client** for database interactions. Do not write raw SQL unless required for complex aggregations not supported by Prisma.
- **Validation**: Use `class-validator` and `class-transformer` on DTOs to validate incoming request bodies.
- **Authentication**: Endpoints requiring user context should be guarded using NestJS Guards and Passport JWT strategies.

## 5. Useful Commands
- `npm run dev` (Root): Runs both the frontend and backend development servers concurrently.
- `npm run build` (Root): Builds the Vite frontend.
- `npm run build` (Backend): Builds the NestJS backend.
- `npm run format` (Backend): Formats backend code using Prettier.
- `npm run lint` (Backend): Runs ESLint on backend code.
