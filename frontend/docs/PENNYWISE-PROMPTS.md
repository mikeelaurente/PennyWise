# PennyWise build prompt queue

Based on CORE-FEATURES.md and UI-DESIGN.md · 23 December 2026

## How to use this queue

1. Put both spec files in your repository under `docs/`.
2. Save Prompt 0 as your agent's project rules file (for example `CLAUDE.md` or `AGENTS.md`).
3. Run Prompts 1 to 11 one at a time, in order. Review and commit after each before starting the next.
4. Check the decisions below first. They fill gaps in the specs, so change any you disagree with.

| # | Module | Depends on |
| --- | --- | --- |
| 1 | Foundation, design system, app shell | Prompt 0 |
| 2 | Authentication and profile | 1 |
| 3 | Spaces and members | 2 |
| 4 | Accounts and account sharing | 3 |
| 5 | Categories | 3 |
| 6 | Transactions | 4, 5 |
| 7 | Budgets | 6 |
| 8 | Savings goals | 3 |
| 9 | Dashboard | 4, 6, 7, 8 |
| 10 | Analytics | 6 |
| 11 | Final QA and hardening | All |

## Decisions to confirm

The specs do not settle these points, so the prompts assume the following.

| Topic | Assumption |
| --- | --- |
| Tech stack | Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma |
| Currency and time | PHP only, stored as integer centavos; dates in Asia/Manila |
| Transfers | Two linked rows, one per account, so each transaction still has exactly one account |
| Balance privacy | Space members see a linked account's full balance, but never another Space's transactions |
| Recording on others' accounts | Any member can record against an account linked to the Space |
| Member analytics | "Paid by" is the account owner; the creator is stored separately |
| Invites | Copyable, expiring, single-use link; no email sending |
| Owner leaving | Blocked in the MVP |
| Budget warning | Warning color from 80% used, Expense color above 100% |
| Badge backgrounds | Light red `#FEE2E2`, light blue `#DBEAFE` |

## Prompt 0: project rules

```text
You are building PennyWise, a personal and shared finance tracker. Users own
real-world financial accounts and track activity in personal or shared Spaces.

SOURCES OF TRUTH
- docs/CORE-FEATURES.md: behavior and MVP scope.
- docs/UI-DESIGN.md: all visual and layout decisions.
Read the relevant sections before each module. If they conflict with a prompt
or each other, stop and ask.

STACK (if the repository already has a stack, use it and tell me)
Next.js App Router, TypeScript strict, Tailwind CSS, PostgreSQL, Prisma,
schema validation shared by client and server, Vitest, Playwright.

DOMAIN RULES
1. An Account is real money, owned by exactly one user. Never duplicate it.
2. A Space is a financial context, not ownership of money.
3. An Account can be linked to many Spaces.
4. Every transaction has exactly one Account and one Space.
5. Account balance = initial balance + ALL its transactions across all Spaces.
6. Space activity and analytics include ONLY that Space's transactions.
7. Categories, budgets and savings goals belong to a Space.
8. Balances, progress and analytics are derived, never stored.

ENGINEERING RULES
- Money is integer centavos (PHP). Never use floating point for money.
- Calendar dates and month boundaries use Asia/Manila.
- Authorize every read and write on the server: check Space membership and,
  for account management, account ownership. Never trust IDs from the client.
- Never expose another Space's transactions, names or totals.
- Validate all input on the server.
- Use database constraints and transactions to protect integrity.

UI RULES
- Reuse existing components before creating new ones.
- Inter font, Circum Icons only (react-icons/ci), light theme only.
- No gradients, emojis, heavy shadows or extra colors.
- Every data view has loading, empty and error (with Retry) states.
- Every form has visible labels, inline errors and a disabled loading state.
- Never rely on color alone. Keep focus states visible.
- Works on desktop, tablet and mobile.

OUT OF SCOPE
Social login, MFA, account recovery, bank integrations or imports, OCR, AI
features, recurring transactions, notifications, chat, approvals, complex
permissions, expense splitting, investments, crypto, budget rollover.

WORKING METHOD
- Build only the module requested. Start with a short plan.
- Add migrations and tests with each module.
- Finish by running typecheck, lint, tests and build. Report what you built,
  what you assumed and anything unfinished. Then stop.
```

## Prompt 1: foundation and app shell

```text
MODULE 1: Foundation, design system, app shell.
Read all of docs/UI-DESIGN.md.

BUILD
- Project setup, database connection, lint, test and build scripts.
- Design tokens: colors, type scale, 8px-based spacing, radii, borders.
- Components: Button (primary, secondary, destructive), Input, Select, Card,
  Badge, Table/List, ProgressBar, Dialog, DropdownMenu, Toast, EmptyState,
  Skeleton, ErrorState, PageHeader, Amount (formats centavos as ₱1,234.50).
- App shell: branding, Space selector placeholder, navigation (Dashboard,
  Accounts, Transactions, Budgets, Savings Goals, Analytics), Settings, user
  area. Active item uses Primary Light background with Primary text and icon.
- Mobile drawer; collapsible sidebar on tablet.
- Placeholder page for each navigation item.
- A development-only page showing every component and state.

DONE WHEN
- Components match the spec and work by keyboard; dialogs trap focus.
- The shell works at 375px, 768px and 1440px without horizontal scroll.
- Money formatting has unit tests, including zero and negative values.
```

## Prompt 2: authentication and profile

```text
MODULE 2: Authentication and account.
Read CORE-FEATURES.md section 1.

BUILD
- User model: name, unique email (case-insensitive), password hash, timestamps.
- Register, login, logout using an established auth library.
- Passwords hashed with argon2id or bcrypt. Secure, HTTP-only session cookies.
- Basic profile page under Settings (view and edit name; show email).
- Protect all app routes; redirect signed-out users to login.
- Rate limit login and registration.

RULES
- Login errors must not reveal whether an email exists.
- Never return or log password hashes.

DONE WHEN
- Register, login, logout and session persistence pass end-to-end tests.
- Duplicate email and unauthenticated access are tested.
```

## Prompt 3: Spaces and members

```text
MODULE 3: Personal and shared Spaces.
Read CORE-FEATURES.md section 2 and UI-DESIGN.md sections 7.2 to 7.4.

BUILD
- Models: Space (name, type PERSONAL or SHARED), Membership (role OWNER or
  MEMBER, unique per user and Space), Invite (hashed token, expiry, used at).
- Registration creates a Personal Space, "<Name> Personal", with the user as
  owner. Backfill existing users.
- Create Space, list Spaces, switch Spaces from the sidebar selector.
- Remember the selected Space; all later modules read it from one shared helper.
- Space settings: rename, members list, create invite link, revoke invite,
  remove member (owner only).
- Join through an invite link, including after registering or logging in.
- Members can leave.

RULES
- Exactly one owner per Space. The owner cannot leave.
- Personal Spaces cannot invite members.
- Invites are single-use and expire after 7 days.

DONE WHEN
- Two users can share a Space through a link.
- Tests prove non-members get no data and members cannot do owner actions.
- Removed members lose access immediately.
```

## Prompt 4: accounts and account sharing

```text
MODULE 4: Financial accounts and Space account sharing.
Read CORE-FEATURES.md sections 3 and 10.

BUILD
- Account: owner, name, type (E-WALLET, BANK, CASH, OTHER), initial balance,
  archived at. SpaceAccount link: unique per Space and Account.
- Add, view, edit, archive. Link and unlink the owner's existing accounts to
  Spaces they belong to.
- A new account is linked to the currently selected Space.
- Accounts page lists accounts in the selected Space with owner and balance.
- Account detail shows balance and only the selected Space's transactions.
- One balance function (initial balance for now) used everywhere.

RULES
- Only the account owner can edit, archive, link or unlink.
- When linking to a Shared Space, confirm that members will see the full balance.
- Archived accounts keep history but accept no new transactions.
- Unlinking keeps past transactions in that Space, still affecting balance.
- When a member leaves or is removed, unlink their accounts from that Space.

DONE WHEN
- One account appears in two Spaces as a single record with one balance.
- Tests cover ownership checks and linking to a Space the user is not in.
```

## Prompt 5: categories

```text
MODULE 5: Categories.
Read CORE-FEATURES.md section 5.

BUILD
- Category: Space, name, type (EXPENSE or INCOME), archived at. Name is unique
  per Space and type, ignoring case.
- Seed defaults for every new Space and backfill existing ones.
  Expense: Food, Transportation, Bills, Shopping, Entertainment, Health,
  Subscriptions, Other. Income: Salary, Freelance, Business, Other.
- View, create, edit, archive and restore, managed under Settings.

RULES
- Any member can manage categories.
- Archive only; no hard delete. Archived categories stay visible in history
  but cannot be picked for new records.
- A category's type cannot change after creation.

DONE WHEN
- Each Space has independent categories and cross-Space access is rejected.
```

## Prompt 6: transactions

```text
MODULE 6: Transactions. This is the core of the app; be thorough with tests.
Read CORE-FEATURES.md section 4 and UI-DESIGN.md sections 6.5 to 6.8.

BUILD
- Transaction: Space, Account, type (EXPENSE, INCOME, TRANSFER), positive
  amount, transfer direction (IN or OUT), transfer group ID, date, description,
  category, created by.
- Add, edit and delete (with confirmation).
- History grouped by date, newest first, paginated.
- Search by description. Filter by date range, type, account and category.
  Keep filters in the URL.
- A quick Add Transaction action reachable easily on mobile.
- Extend the balance function: income and transfer-in add; expense and
  transfer-out subtract.

RULES
- The account must be linked to the Space and not archived.
- Expense and income require a category of the matching type in the same Space.
- Transfers have no category, need two different accounts linked to the Space,
  and create, edit and delete both rows atomically.
- Transfers never count as income or expense.
- Any member can manage the Space's transactions.
- Historical rows with an unlinked account or archived category stay readable;
  their amount and account cannot be edited.

DONE WHEN
- Tests cover balances across two Spaces, every type, edits that change amount
  or account, transfer atomicity, deletion and authorization.
```

## Prompt 7: budgets

```text
MODULE 7: Monthly budgets.
Read CORE-FEATURES.md section 6.

BUILD
- Budget (Space, month; unique together) and BudgetItem (expense category,
  limit; unique per budget).
- Month selector, create and edit budget, delete with confirmation.
- Per category and total: planned, spent, remaining, progress bar with text.
- Show spending in categories that have no limit as "Unbudgeted".

RULES
- Spent comes only from this Space's expense transactions in that month.
- Store no spent or remaining values.
- Warning from 80%; Expense color and an "Over by" label above 100%.

DONE WHEN
- Tests cover month boundaries in Asia/Manila, over-budget, duplicate months
  and transfers being excluded.
```

## Prompt 8: savings goals

```text
MODULE 8: Savings goals.
Read CORE-FEATURES.md section 7.

BUILD
- SavingsGoal (Space, name, target amount, optional target date) and GoalEntry
  (CONTRIBUTION or WITHDRAWAL, positive amount, date, note, created by).
- Create, edit, delete goals; add contributions and withdrawals; entry history.
- Show target, saved, remaining, percentage, progress bar and target date.

RULES
- Goal entries never change account balances or create transactions. Say so
  briefly in the contribution dialog.
- Withdrawals cannot exceed the saved amount, including under concurrency.
- Over-target goals show 100%+ and zero remaining.

DONE WHEN
- Tests confirm progress math and that account balances do not change.
```

## Prompt 9: dashboard

```text
MODULE 9: Dashboard for the selected Space.
Read CORE-FEATURES.md section 8.

BUILD
- Total tracked balance (linked, unarchived accounts, each counted once).
- This month's income, expenses and net cash flow, with a month selector.
- Spending by category, recent transactions, account overview, budget overview
  and savings goal progress, each linking to its page.
- One helpful empty state with a next action for a brand new Space.

RULES
- Label total balance as current; it includes activity from all Spaces, so it
  will not necessarily match this Space's net cash flow.
- Reuse the calculation functions from modules 4, 6, 7 and 8.
- Do not wrap every number in its own card.

DONE WHEN
- Switching Spaces updates every section with no stale data.
- Totals match the source pages in a seeded test scenario.
```

## Prompt 10: analytics

```text
MODULE 10: Analytics and insights.
Read CORE-FEATURES.md section 9.

BUILD
- Date range control.
- Category breakdown, monthly spending trend, income vs expenses, net cash
  flow, account balances and activity.
- Shared Spaces only: spending by member (account owner), activity by member
  (creator) and shared spending trend.
- Simple rule-based insights, such as top category and change from last month.

RULES
- Derive everything from existing data; add no analytics tables.
- One chart library, styled with existing colors. Use labels and direct values,
  not many new hues. Provide a text or table equivalent for each chart.
- Exclude transfers from income and expense. Include former members' history.
- Do not show an insight without enough data to support it.

DONE WHEN
- Aggregations are tested, including empty ranges and another Space's data.
```

## Prompt 11: final QA and hardening

```text
MODULE 11: QA and hardening. Add no new features.

DO
- Run an end-to-end journey: register two users, create a Shared Space, invite,
  link one account to two Spaces, record every transaction type, budget, save,
  then check dashboard and analytics.
- Audit every server action and route for authorization.
- Compare each page with UI-DESIGN.md, and each feature and business rule with
  CORE-FEATURES.md.
- Check mobile layouts, keyboard use and color contrast.
- Check query performance and indexes with 10,000 transactions.
- Add seed data and a README with setup and deployment steps.

REPORT
A checklist of each requirement marked pass, fail or deferred, with evidence.
Fix failures; list anything that needs my decision.
```
