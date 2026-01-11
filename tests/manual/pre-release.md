# Pre-Release Checklist

> Manual verification before each production release

## Authentication
- [ ] Google OAuth login works
- [ ] GitHub OAuth login works
- [ ] User can sign out
- [ ] Sign out redirects to login page
- [ ] Protected routes redirect when unauthenticated

## Expenses
- [ ] Can view expenses list
- [ ] Can add new expense with all fields
- [ ] Can add expense with minimum fields (amount + category)
- [ ] Can edit existing expense
- [ ] Can delete expense (with confirmation)
- [ ] Expenses filter by selected month
- [ ] Category dropdown shows all categories
- [ ] Amount accepts decimal values

## Budgets
- [ ] Can view budgets list
- [ ] Can set budget for category
- [ ] Can edit existing budget
- [ ] Can delete budget
- [ ] Budget displays remaining amount

## Dashboard
- [ ] Total spent displays correctly
- [ ] Remaining budget shows correct value
- [ ] Over-budget shown in red
- [ ] Month-over-month comparison accurate
- [ ] Category breakdown shows top 5
- [ ] Top merchants list populates
- [ ] Empty state displays when no expenses

## AI Budget Coach
- [ ] Insights load on dashboard
- [ ] Insights reflect actual spending data
- [ ] "Ask Coach" chat opens dialog
- [ ] Chat responds to user questions

## Navigation
- [ ] Sidebar navigation works
- [ ] Month picker changes data context
- [ ] Mobile navigation works
- [ ] All links are functional

## Responsive Design
- [ ] Desktop layout (1920x1080)
- [ ] Tablet layout (768x1024)
- [ ] Mobile layout (375x812)
- [ ] No horizontal scrolling on mobile

## Performance
- [ ] Page loads in < 3 seconds
- [ ] No console errors
- [ ] No broken images
- [ ] Smooth transitions

## Security
- [ ] Cannot access other users' data
- [ ] API keys not exposed in client
- [ ] HTTPS enforced

---

**Tester:** _______________
**Date:** _______________
**Version:** _______________
**Result:** [ ] PASS [ ] FAIL

**Notes:**
