# MYR Expense Tracker + Budget Coach

A Malaysian expense tracking app with AI-powered budget insights. Track spending in Ringgit (RM), set category budgets, and get personalized financial tips.

## Features

- **OAuth Authentication** - Sign in with Google or GitHub via Supabase Auth
- **Expense Management** - Add, edit, delete expenses with amount (RM), category, date, and merchant/notes
- **Monthly Dashboard** - View total spending, category breakdown, and top 5 merchants
- **Budget Tracking** - Set monthly budgets per category with remaining balance and overspend alerts
- **CSV Export** - Export expenses for any month
- **AI Budget Coach** - Get personalized insights powered by Google Gemini

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **UI Components**: shadcn/ui, Recharts
- **Backend**: Supabase (PostgreSQL + Auth + Row Level Security)
- **AI**: Google Gemini Flash

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- Supabase account
- Google Cloud account (for Gemini API)

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
GOOGLE_AI_API_KEY=your_gemini_api_key
```

### Database Setup

1. Create a new Supabase project
2. Run the migrations in `supabase/migrations/` in order:
   - `001_initial_schema.sql` - Tables and RLS policies
   - `002_seed_categories.sql` - Default expense categories

### Installation

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Security

- Row Level Security (RLS) enforces data isolation at the database level
- Users can only access their own expenses and budgets
- OAuth-only authentication (no passwords stored)

## Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm test         # Run unit tests
pnpm test:e2e     # Run E2E tests
```

## License

MIT
