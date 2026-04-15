# ML/AI Engineer Portfolio

## Overview

A professional portfolio web app for an ML/AI Engineer with a bold orange and black theme. Features a personal introduction, project listings, document uploads, and an admin panel to manage everything.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/portfolio)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **File uploads**: Multer (stored in artifacts/api-server/uploads/)

## Features

- **Home page** — Hero with name, tagline, bio, skills, and featured projects
- **Projects page** — Filterable grid of ML/AI projects by category
- **Documents page** — Upload, browse, and download documents (resume, papers, etc.)
- **Admin page** — Edit profile, manage projects (CRUD), manage documents

## Theme

Orange (#FF6B00) on deep black (#0a0a0a) — bold, technical, electric.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/portfolio run dev` — run frontend locally

## Database Schema

- `profile` — single row with name, tagline, bio, email, github, linkedin, skills[]
- `projects` — ML/AI project listings with tech stack, category, featured flag
- `documents` — uploaded documents with label, filename, category, file URL

## File Uploads

Documents are stored in `artifacts/api-server/uploads/` on the server and served via `/api/documents/file/:filename`.

## Sharing

Deploy the app to get a permanent shareable link that anyone can access. Use the Publish button to deploy.
