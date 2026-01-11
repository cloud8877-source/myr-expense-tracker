# Exploratory Testing Guide

> Ad-hoc testing scenarios for edge cases and unusual user behavior

## Session: Authentication Edge Cases

### Time: 15-20 minutes
### Focus: OAuth flows, session handling

**Scenarios to explore:**

1. **OAuth cancellation**
   - Start OAuth flow
   - Cancel on provider page
   - Verify graceful handling

2. **Token expiration**
   - Leave app idle for extended period
   - Try to perform action
   - Verify session refresh or re-auth prompt

3. **Multi-tab behavior**
   - Open app in multiple tabs
   - Sign out in one tab
   - Check other tabs behavior

4. **OAuth provider unavailable**
   - Test with network issues
   - Verify error messages

---

## Session: Expense Input Edge Cases

### Time: 20-25 minutes
### Focus: Form validation, data handling

**Scenarios to explore:**

1. **Amount edge cases**
   - 0 amount
   - Very large amount (999999.99)
   - Many decimal places (50.999)
   - Negative amount attempt
   - Non-numeric input

2. **Date edge cases**
   - Future date
   - Very old date (before app launch)
   - Leap year dates
   - Month boundary dates

3. **Merchant/Notes edge cases**
   - Very long merchant name (500+ chars)
   - Special characters (!@#$%^&*)
   - Unicode characters (emoji, Chinese)
   - HTML/Script injection attempt

4. **Rapid actions**
   - Quick add multiple expenses
   - Rapid delete/undo
   - Submit button double-click

---

## Session: Dashboard Data Accuracy

### Time: 15-20 minutes
### Focus: Calculations, data consistency

**Scenarios to explore:**

1. **Empty states**
   - New user with no data
   - Month with no expenses
   - Month with no budgets

2. **Calculation accuracy**
   - Many small expenses
   - Few large expenses
   - Mix of categories

3. **Month switching**
   - Rapid month changes
   - Future months
   - Very old months

---

## Session: Mobile Responsiveness

### Time: 15-20 minutes
### Focus: Touch interactions, layout

**Device Scenarios:**
- iPhone SE (375x667)
- iPhone 14 Pro (393x852)
- Samsung Galaxy (360x800)
- iPad Mini (768x1024)
- iPad Pro (1024x1366)

**Actions to test:**
1. Navigation menu opens/closes
2. Form inputs work
3. Date picker accessible
4. Dialogs don't overflow
5. Scrolling works properly
6. Touch targets are adequate (44x44px minimum)

---

## Session: Performance & Reliability

### Time: 10-15 minutes
### Focus: Loading, error handling

**Scenarios to explore:**

1. **Slow network**
   - 3G throttling
   - Verify loading states
   - Check error handling

2. **Large data sets**
   - 100+ expenses in month
   - Many categories
   - Long merchant names

3. **Error recovery**
   - API failure during save
   - Network drop mid-action
   - Retry mechanisms

---

## Bug Report Template

```markdown
### Bug Title
[Brief description]

### Steps to Reproduce
1.
2.
3.

### Expected Result
[What should happen]

### Actual Result
[What actually happened]

### Environment
- Browser:
- OS:
- Device:
- Screen Size:

### Screenshots/Videos
[Attach if applicable]

### Severity
[ ] Critical - App unusable
[ ] Major - Feature broken
[ ] Minor - Workaround exists
[ ] Trivial - Cosmetic issue
```

---

## Session Log Template

```markdown
### Date:
### Tester:
### Session Focus:
### Duration:

#### Observations:
1.
2.
3.

#### Bugs Found:
1.
2.

#### Questions/Concerns:
1.
2.

#### Recommendations:
1.
2.
```
