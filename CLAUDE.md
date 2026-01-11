# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Skills & Plugins to Use

When working on this project, use these skills proactively:

| Task | Skill/Plugin |
|------|--------------|
| **UI Components** | Use `shadcn` MCP server to search/add components |
| **Frontend Design** | Use `document-skills:frontend-design` for polished UI |
| **Feature Development** | Use `feature-dev:feature-dev` for guided implementation |
| **Code Review** | Use `superpowers:code-reviewer` after completing features |
| **Database Schema** | Use `database-design:postgresql` for schema decisions |
| **Auth Patterns** | Use `developer-essentials:auth-implementation-patterns` |
| **Error Handling** | Use `developer-essentials:error-handling-patterns` |
| **Debugging** | Use `debugging-toolkit:debugger` when issues arise |
| **Commit Changes** | Use `/commit` for proper git commits |
| **PR Creation** | Use `/commit-push-pr` when ready to push |

### shadcn/ui Component Workflow

1. Search for components: `mcp__shadcn__search_items_in_registries`
2. View component details: `mcp__shadcn__view_items_in_registries`
3. Get examples: `mcp__shadcn__get_item_examples_from_registries`
4. Install: `mcp__shadcn__get_add_command_for_items` → run the command
5. Audit after adding: `mcp__shadcn__get_audit_checklist`

### Documentation Lookup (Context7)

For up-to-date docs on Next.js, Supabase, Tailwind, etc:
1. Resolve library ID: `mcp__context7__resolve-library-id`
2. Query docs: `mcp__context7__query-docs`

### Image Generation (nanobanana)

For app icons, diagrams, or UI mockups:
- Generate icons: `mcp__nanobanana__generate_icon`
- Generate diagrams: `mcp__nanobanana__generate_diagram`

## Project Overview

MYR Expense Tracker + Budget Coach - A Malaysian expense tracking app with AI-powered budget insights.

**Tech Stack:**
- Next.js 16.1 (App Router) + React 19 + TypeScript
- Supabase (Auth + PostgreSQL + RLS)
- shadcn/ui + Tailwind v4
- Recharts (charts)
- Google Gemini 3 Flash (AI coach)
- Cloudflare Workers via OpenNext

## Commands

```bash
# Development
pnpm dev                    # Start dev server
pnpm build                  # Build for production
pnpm lint                   # Run ESLint

# Deployment (Cloudflare)
pnpm run deploy             # Deploy to Cloudflare Workers

# Database
pnpm supabase:generate      # Generate TypeScript types from schema
```

## Architecture

```
/app
├── (auth)/                 # Public auth routes (login, callback)
├── (protected)/            # Auth-required routes (dashboard, expenses, budgets, settings)
├── api/                    # API routes (export, AI endpoints)
├── layout.tsx              # Root layout
└── page.tsx                # Landing page

/components
├── ui/                     # shadcn components
└── *.tsx                   # App-specific components

/lib
├── supabase/               # Supabase clients (client.ts, server.ts, middleware.ts)
├── gemini.ts               # Google AI client
└── utils.ts                # Helpers and formatters
```

## Key Patterns

**Supabase Auth:** Uses `@supabase/ssr` with middleware for session management. Server components fetch data with RLS enforced.

**Protected Routes:** All routes under `(protected)/` require authentication. Middleware redirects unauthenticated users to `/login`.

**Data Isolation:** Row Level Security (RLS) policies on all tables ensure users can only access their own data. Never rely on client-side filtering alone.

**AI Integration:** Gemini API calls happen server-side only. Never expose `GOOGLE_AI_API_KEY` to client.

## Database Tables

- `categories` - Expense categories (predefined + user custom)
- `expenses` - User expenses with amount, category, date, merchant
- `budgets` - Monthly budget limits per category

## Environment Variables

```
# Supabase (new key format as of 2025)
NEXT_PUBLIC_SUPABASE_URL                      # Supabase project URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY          # New publishable key (sb_publishable_xxx)
# OR for legacy projects:
# NEXT_PUBLIC_SUPABASE_ANON_KEY               # Legacy anon key (still works during transition)

SUPABASE_SECRET_KEY                           # Server-side only (replaces service_role key)

# AI
GOOGLE_AI_API_KEY                             # Gemini API key (server-side only)
```

**Note:** Supabase is transitioning from `anon`/`service_role` keys to new `publishable`/`secret` keys. Both formats work during the transition period. Check your Supabase dashboard's API Keys tab for the new format. [Source](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
