# PennyWise Backend Modules

## Authentication

- [x] Register
  - [x] `POST /api/auth/register`
  - [x] Controller: `registerUser`
  - [x] Service: `registerUser`
  - [x] Validation: `registerSchema`
- [x] Login
  - [x] `POST /api/auth/login`
  - [x] Controller: `logInUser`
  - [x] Service: `loginUser`
  - [x] Validation: `loginUserSchema`
- [x] Get current user
  - [x] `GET /api/auth/me`
  - [x] Authentication middleware: `isAuthenticated`
  - [x] Controller: `getCurrentUser`
- [x] Logout and token revocation

## Financial Accounts

- [x] Create account
  - [x] `POST /api/accounts`
  - [x] Authentication middleware: `isAuthenticated`
- [x] List accounts
  - [x] `GET /api/accounts`
  - [x] Authentication middleware: `isAuthenticated`
- [x] View account
  - [x] `GET /api/accounts/:id`
  - [x] Authentication middleware: `isAuthenticated`
- [x] Update account details
  - [x] `PATCH /api/accounts/:id`
  - [x] Authentication middleware: `isAuthenticated`
- [x] Update account status
  - [x] `PATCH /api/accounts/:id/status`
  - [x] Authentication middleware: `isAuthenticated`
- [x] Associate account with a Space
  - [x] `POST /api/spaces/:id/accounts/:accountId`
  - [x] Account ownership and space membership validation
- [x] Remove account from a Space
  - [x] `DELETE /api/spaces/:id/accounts/:accountId`
- [ ] Calculate balance from transactions
- [ ] View account transactions

## Spaces

- [x] Create Space
  - [x] `POST /api/spaces`
  - [x] Owner membership is created atomically
- [x] List available Spaces
  - [x] `GET /api/spaces`
  - [x] Search, type filter, and pagination
- [x] View or switch active Space
  - [x] `GET /api/spaces/:id`
  - [x] Active-space switching is client state
- [x] Add member by user ID
  - [x] `POST /api/spaces/:id/members`
  - [ ] Token-based invitation workflow
- [x] Join Space
  - [x] `POST /api/spaces/:id/join`
- [x] Manage members and roles
  - [x] `PATCH /api/spaces/:id/members/:userId`
  - [x] `DELETE /api/spaces/:id/members/:userId`
- [x] Leave Space
  - [x] `POST /api/spaces/:id/leave`
- [x] Add existing account to Space
  - [x] `POST /api/spaces/:id/accounts/:accountId`
- [x] Remove account from Space
  - [x] `DELETE /api/spaces/:id/accounts/:accountId`

## Categories

- [x] List categories
  - [x] `GET /api/categories?spaceId=:spaceId`
  - [x] Search, type filter, and pagination
  - [x] Authentication middleware: `isAuthenticated`
- [x] Create category
  - [x] `POST /api/categories`
  - [x] Space membership validation
  - [x] Duplicate category conflict handling
- [x] View category
  - [x] `GET /api/categories/:id`
  - [x] Space membership validation
- [x] Update category
  - [x] `PATCH /api/categories/:id`
  - [x] Duplicate category conflict handling
- [x] Delete category
  - [x] `DELETE /api/categories/:id`
  - [x] Transaction references are set to `NULL` by the database
- [ ] Archive category
- [ ] Seed default categories
- [ ] Prevent deletion of referenced categories

## Transactions

- [x] Create income transaction
  - [x] `POST /api/transactions` with `type: income`
- [x] Create expense transaction
  - [x] `POST /api/transactions` with `type: expense`
- [ ] Create transfer
  - Deferred until the source/destination representation is defined.
- [x] View transaction
  - [x] `GET /api/transactions/:id`
- [x] Update transaction
  - [x] `PATCH /api/transactions/:id` (income and expense)
- [x] Delete transaction
  - [x] `DELETE /api/transactions/:id` (income and expense)
- [x] List transaction history
  - [x] `GET /api/transactions?spaceId=:spaceId`
- [x] Search and filter transactions
  - Description search, account, category, type, inclusive date range, and pagination.
- [x] Validate account and Space membership
  - Account ownership, space association, and matching category space/type.

## Budgets

- [x] Create monthly budget
  - [x] `POST /api/budgets` with `spaceId`, `month`, `year`, and optional `categories`
  - Category allocations use `{ categoryId, amount }` with decimal-string amounts.
  - Budget and allocations are created atomically.
- [x] List monthly budgets
  - [x] `GET /api/budgets?spaceId=:spaceId`
  - Optional month/year filters and bounded pagination.
- [x] Set category limits
  - [x] `PATCH /api/budgets/:id` with `categories`
  - Replaces all allocations atomically; an empty array clears limits.
  - Categories must be unique and belong to the budget's space.
- [x] View budget progress
  - [x] `GET /api/budgets/:id`
  - Returns category limits, spent amounts, and remaining amounts as exact decimals.
- [x] Compare planned and actual spending
  - Counts only expenses matching the space, category, month, and year across the space's accounts.
  - Overspending produces a negative remaining amount.
- [x] Enforce one budget per Space and month
  - Duplicate creates, including concurrent inserts, return `409 Conflict`.
  - All endpoints require authentication and space membership.

## Savings Goals

- [x] Create savings goal
  - [x] `POST /api/savings` with `spaceId`, `name`, `targetAmount`, and optional nullable `targetDate`.
- [x] List savings goals
  - [x] `GET /api/savings?spaceId=:spaceId` with bounded pagination.
- [x] View savings goal
  - [x] `GET /api/savings/:id`.
- [x] Update savings goal
  - [x] `PATCH /api/savings/:id` with `name`, `targetAmount`, or `targetDate`.
  - Setting `targetDate` to `null` clears it; the goal stays in its original space.
- [x] Add contribution
  - [x] `POST /api/savings/:id/transactions` with `type: contribution` and decimal-string `amount`.
- [x] Record withdrawal
  - [x] Same transaction endpoint with `type: withdrawal`.
  - Withdrawals exceeding the accumulated balance return `409 Conflict`.
  - Contributions and withdrawals lock the goal within a database transaction to serialize balance checks.
- [x] View goal progress
  - Goal details include `balance`, derived as contributions minus withdrawals using exact decimals.
  - All endpoints use authentication, space membership checks, Zod validation, and the existing response envelope.
  - Savings transactions accept optional `date` (defaults to the database current date) and nullable `description`.
  - Supporting layers: savings routes, controller, service, schema, repository, Jest tests, and `src/tests/http/savings.http`.

## Dashboard

- [ ] View Space-scoped balance overview
- [ ] View income and expense summary
- [ ] View recent transactions
- [ ] View spending by category
- [ ] View budget overview
- [ ] View savings goal overview

## Analytics

- [ ] View spending trends
- [ ] View category analytics
- [ ] View member analytics for shared Spaces
