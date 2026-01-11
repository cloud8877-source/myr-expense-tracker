# MYR Expense Tracker - QA Test Plan

> Comprehensive QA strategy covering manual, automated, and exploratory testing

## Overview

**Scope:** Full test coverage for MYR Expense Tracker
**Environments:** Local, Staging, Production
**Framework:** Playwright (E2E), Vitest (Unit/Integration)
**Priority:** Equal coverage across all features

---

## Test Pyramid

```
        /\
       /  \     E2E Tests (Playwright)
      /----\    - Critical user journeys
     /      \   - Cross-browser validation
    /--------\
   /          \ Integration Tests
  /   ------   \- API routes + Supabase
 /              \- Auth flows
/----------------\
|  Unit Tests    | Component logic
|  (Vitest)      | Utility functions
------------------
```

| Layer | Tool | Coverage Target |
|-------|------|-----------------|
| Unit | Vitest | Utility functions, formatters, validators |
| Integration | Vitest + Supabase | API routes, database operations, RLS policies |
| E2E | Playwright | User journeys across all 3 environments |
| Exploratory | Claude in Chrome | Ad-hoc testing, edge cases, visual verification |
| Manual | Checklist | Pre-release verification, UX review |

---

## Test Cases

### Authentication (Critical)

| Test Case | Type | Priority |
|-----------|------|----------|
| Google OAuth login success | E2E | Critical |
| GitHub OAuth login success | E2E | Critical |
| OAuth callback handling | Integration | Critical |
| Session persistence across refresh | E2E | High |
| Sign out clears session | E2E | High |
| Protected routes redirect when unauthenticated | E2E | Critical |
| Middleware blocks unauthorized access | Integration | Critical |

### Expense Management

| Test Case | Type | Priority |
|-----------|------|----------|
| Add expense with all fields | E2E | Critical |
| Add expense with minimum fields | E2E | High |
| Edit existing expense | E2E | High |
| Delete expense with confirmation | E2E | High |
| Expenses filter by selected month | E2E | High |
| Category dropdown populates correctly | E2E | Medium |
| Amount accepts decimal values (RM) | Unit | Medium |
| RLS: User can only see own expenses | Integration | Critical |

### Budget Management

| Test Case | Type | Priority |
|-----------|------|----------|
| Set budget for category | E2E | High |
| Edit existing budget | E2E | High |
| Delete budget | E2E | Medium |
| Budget displays remaining amount | E2E | High |
| Over-budget warning appears | E2E | Medium |

### Dashboard

| Test Case | Type | Priority |
|-----------|------|----------|
| Total spent calculates correctly | E2E | Critical |
| Remaining budget shows correct value | E2E | High |
| Month-over-month comparison accurate | E2E | Medium |
| Category breakdown shows top 5 | E2E | Medium |
| Top merchants list populates | E2E | Medium |
| Empty state displays when no expenses | E2E | Medium |
| Month picker changes data context | E2E | High |

### AI Budget Coach

| Test Case | Type | Priority |
|-----------|------|----------|
| Insights load on dashboard | E2E | High |
| Insights reflect actual spending data | E2E | High |
| "Ask Coach" chat opens dialog | E2E | Medium |
| Chat responds to user questions | E2E | Medium |
| Chat maintains conversation context | E2E | Low |
| API handles missing GOOGLE_AI_API_KEY gracefully | Integration | High |
| Rate limiting on AI endpoints | Integration | Medium |

### Settings & Cross-Cutting

| Test Case | Type | Priority |
|-----------|------|----------|
| User profile displays correctly | E2E | Medium |
| Settings page loads without error | E2E | Medium |
| Export functionality works | E2E | Medium |
| Responsive layout (mobile/tablet/desktop) | E2E | High |
| Error boundaries catch crashes | E2E | Medium |
| Loading states display correctly | E2E | Medium |
| Toast notifications appear on actions | E2E | Medium |

---

## Project Structure

```
/tests
├── /e2e                     # Playwright E2E tests
│   ├── auth.spec.ts         # OAuth login/logout flows
│   ├── expenses.spec.ts     # Expense CRUD operations
│   ├── budgets.spec.ts      # Budget management
│   ├── dashboard.spec.ts    # Dashboard stats & display
│   ├── ai-coach.spec.ts     # AI insights & chat
│   └── navigation.spec.ts   # Routing & month picker
│
├── /integration             # API & database tests
│   ├── api/
│   │   ├── ai-insights.test.ts
│   │   └── ai-chat.test.ts
│   └── supabase/
│       ├── expenses.test.ts # RLS policy tests
│       ├── budgets.test.ts
│       └── categories.test.ts
│
├── /unit                    # Unit tests
│   ├── utils.test.ts        # Utility functions
│   └── formatters.test.ts   # Currency/date formatting
│
├── /fixtures                # Test data
│   ├── expenses.json
│   ├── budgets.json
│   └── categories.json
│
└── /manual                  # Manual test checklists
    ├── pre-release.md
    └── exploratory.md
```

---

## Execution Strategy

### Environment Configuration

```typescript
// playwright.config.ts
const environments = {
  local: 'http://localhost:3000',
  staging: 'https://expenses-staging.yourdomain.com',
  production: 'https://expenses.yourdomain.com'
};
```

### Test Execution Matrix

| Environment | Test Types | Trigger | Browser Coverage |
|-------------|------------|---------|------------------|
| Local | All tests | `pnpm test` | Chromium only |
| Staging | E2E + Integration | PR merge, manual | Chromium, Firefox, WebKit |
| Production | Smoke tests only | Post-deploy | Chromium only |

### CI/CD Pipeline

```
PR Created → Unit Tests → Integration Tests → Preview Deploy → E2E on Staging
                                                    ↓
Main Merged → Deploy to Production → Smoke Tests → Alert on Failure
```

### Commands

| Command | Description |
|---------|-------------|
| `pnpm test` | Run all unit & integration tests |
| `pnpm test:e2e` | Run Playwright E2E tests locally |
| `pnpm test:e2e:staging` | Run E2E against staging |
| `pnpm test:e2e:prod` | Run smoke tests on production |
| `pnpm test:coverage` | Generate coverage report |

---

## Quality Gates

### Coverage Targets

| Layer | Target |
|-------|--------|
| Unit | 80%+ code coverage |
| Integration | 100% of API routes |
| E2E | 100% critical paths |

### CI Must Pass

- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] All critical E2E tests pass
- [ ] No console errors in browser
- [ ] Lighthouse score > 80
- [ ] No TypeScript errors

### Manual Pre-Release Checklist

- [ ] OAuth login works (Google + GitHub)
- [ ] Can add/edit/delete expense
- [ ] Dashboard reflects changes immediately
- [ ] AI Coach generates relevant insights
- [ ] Month picker filters data correctly
- [ ] Sign out redirects to login
- [ ] Mobile responsive layout works

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Test execution time | < 5 minutes (local) |
| Flaky test rate | < 2% |
| Bug escape rate | < 1 bug per release |
| Test maintenance | < 1 hour per sprint |

---

## Implementation Steps

1. **Setup Testing Infrastructure**
   - Install Playwright: `pnpm add -D @playwright/test`
   - Install Vitest: `pnpm add -D vitest @testing-library/react`
   - Create `playwright.config.ts` with environment configs
   - Create `vitest.config.ts` for unit/integration tests

2. **Create Test Directory Structure**
   - Set up `/tests` folder hierarchy as defined above
   - Add test fixtures with sample data

3. **Implement Critical Path Tests First**
   - `auth.spec.ts` - OAuth flows
   - `expenses.spec.ts` - CRUD operations
   - `dashboard.spec.ts` - Data display

4. **Add Integration Tests**
   - RLS policy verification
   - API route testing

5. **Configure CI/CD**
   - Add GitHub Actions workflow
   - Set up environment secrets

6. **Create Manual Checklists**
   - Pre-release checklist markdown
   - Exploratory testing guide

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `playwright.config.ts` | Create |
| `vitest.config.ts` | Create |
| `package.json` | Add test scripts |
| `tests/e2e/*.spec.ts` | Create |
| `tests/integration/**/*.test.ts` | Create |
| `tests/unit/*.test.ts` | Create |
| `.github/workflows/test.yml` | Create |
| `tests/manual/pre-release.md` | Create |

---

## Verification

After implementation:

1. Run `pnpm test` - all unit/integration tests should pass
2. Run `pnpm test:e2e` - all E2E tests should pass locally
3. Create a PR and verify CI pipeline runs tests
4. Use Claude in Chrome to manually verify critical flows
5. Review coverage reports meet targets
