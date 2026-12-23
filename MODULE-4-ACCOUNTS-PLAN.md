# Module 4: Accounts & Account Sharing — Implementation Plan

**Status**: 🚀 Starting Session  
**Date**: December 23, 2026 (23:26 UTC+8)  
**Duration Estimate**: 3-4 hours  
**Priority**: HIGH (enables transaction tracking)  

---

## 📋 Module Scope

### Core Requirements
1. ✅ **Display Accounts** — List all user accounts (across all Spaces)
2. ✅ **Create Account** — New account with name, type, initial balance (in centavos)
3. ✅ **View Account** — Account details, balance (derived)
4. ✅ **Edit Account** — Update name and type (not initial balance after transactions)
5. ✅ **Archive Account** — Change status to 'archived' (not 'closed')
6. ✅ **Link Account to Spaces** — Add account to current Space
7. ✅ **Derived Balance** — Account balance = initial balance + all transactions

### Key Domain Rules (from CLAUDE.md)
- **Account ownership**: Each account belongs to exactly ONE user
- **Account balance**: DERIVED from initial_balance + SUM(transactions)
- **Money in centavos**: Always store/calculate in centavos (PHP)
- **No duplication**: Same account can link to multiple Spaces
- **Status tracking**: active, archived, closed (soft deletes)

---

## 🏗️ Architecture Overview

### Backend (Pre-Built ✅)
```
Backend Accounts Module: COMPLETE
├── account.service.ts (90 lines) — 5 methods
│   ├── getAllAccounts(userId, filter, pagination)
│   ├── getAccountById(id, userId)
│   ├── createAccount(userId, input)
│   ├── updateAccountStatus(id, userId, status)
│   └── updateAccountData(id, userId, data)
├── account.controller.ts — HTTP handlers
├── account.routes.ts — 5 endpoints
└── account.schema.ts — Zod validation

Endpoints:
├── POST /api/accounts — Create account
├── GET /api/accounts — List (with pagination, filters)
├── GET /api/accounts/:id — Get by ID
├── PATCH /api/accounts/:id — Update (name, type)
└── PATCH /api/accounts/:id/status — Update status (archived/closed)

Database:
├── accounts table (id, user_id, name, account_type, initial_balance, status, created_at, updated_at)
├── space_accounts table (space_id, account_id) — Links account to Space
└── transactions table (account_id, space_id, amount, type, ...) — For balance calculation
```

### Frontend (To Build 🚀)

```
frontend/src/app/features/accounts/
├── pages/
│   ├── AccountsListPage.tsx — Grid/list of all accounts
│   ├── CreateAccountPage.tsx — Create new account form
│   ├── AccountDetailsPage.tsx — Account details + link to Space
│   └── LinkAccountPage.tsx — Add account to current Space
├── components/
│   ├── AccountCard.tsx — Account display card (balance, type)
│   ├── AccountSelector.tsx — Dropdown for quick switching (optional)
│   └── AccountStats.tsx — Account stats widget (optional)
├── hooks/
│   ├── useLoadAccounts.ts — Load accounts on mount
│   ├── useCurrentAccount.ts — Get/set current account
│   └── useAccountBalance.ts — Derive account balance (future: from transactions)
├── services/
│   └── accountService.ts — API client (8 methods)
├── store/
│   └── useAccountStore.ts — Zustand state (accounts[], currentAccount)
├── types.ts — TypeScript interfaces (Account, CreateAccountInput, etc.)
└── index.ts — Public exports
```

---

## 🎯 Implementation Phases

### Phase 1: Types & State (10 min)
1. Create `types.ts` with Account interfaces
2. Create `useAccountStore.ts` with Zustand
3. Create `accountService.ts` with 8 methods
   - getAllAccounts(userId, pagination, filters)
   - getAccountById(id)
   - createAccount(input)
   - updateAccount(id, input)
   - updateAccountStatus(id, status)
   - linkAccountToSpace(accountId, spaceId)
   - unlinkAccountFromSpace(accountId, spaceId)
   - getAccountBalance(accountId) — DERIVED

### Phase 2: Hooks & UI Components (20 min)
1. Create `useLoadAccounts.ts` hook
2. Create `AccountCard.tsx` component
3. Create `AccountStats.tsx` component (balance display)

### Phase 3: Pages (25 min)
1. Create `AccountsListPage.tsx` (grid view, filters)
2. Create `CreateAccountPage.tsx` (form + validation)
3. Create `AccountDetailsPage.tsx` (view + edit + link to Space)
4. Create `LinkAccountPage.tsx` (quick link interface)

### Phase 4: Integration (10 min)
1. Update `router/index.tsx` with 4 new routes
2. Update `Sidebar.tsx` with "Accounts" link
3. Update `Header.tsx` with account selector (if breadcrumb needed)

### Phase 5: Testing & QA (15 min)
1. Build verification
2. Manual testing (create, list, edit, link)
3. Error state testing
4. Responsive testing
5. Documentation

---

## 📌 API Integration Points

### Available Endpoints (Pre-Built)
```
POST /api/accounts
  Input: { name, accountType, initialBalance }
  Output: Account { id, name, account_type, initial_balance, status, created_at, updated_at }

GET /api/accounts?page=1&limit=10&status=active&types=e-wallet,bank&search=GCash
  Output: Account[] with pagination metadata

GET /api/accounts/:id
  Output: Account { ... }

PATCH /api/accounts/:id
  Input: { name?, accountType? }
  Output: Account { ... }

PATCH /api/accounts/:id/status
  Input: { status: 'active' | 'archived' | 'closed' }
  Output: Account { ... }
```

### Not Yet Available (For Future Modules)
- POST /api/accounts/:id/spaces — Link account to Space
- DELETE /api/accounts/:id/spaces/:spaceId — Unlink
- GET /api/accounts/:id/balance — Derive balance
- GET /api/accounts/:id/transactions — Account transactions

---

## 🧪 Testing Strategy

### Unit Tests
- Currency parsing (PHP → centavos)
- Account creation validation
- Balance calculation (mock transactions)

### Integration Tests
- Create account → List accounts (account appears)
- Create account → Get by ID (data correct)
- Update account → Get by ID (changes applied)
- Archive account → Status changes

### Manual Testing Checklist
- [ ] Create personal account (e-wallet)
- [ ] Create shared account (bank)
- [ ] List accounts with pagination
- [ ] Edit account name
- [ ] Archive account
- [ ] Link account to Space
- [ ] View account balance (should be initial balance + 0 transactions)
- [ ] Error: Create duplicate account name (409)
- [ ] Error: Try to reopen closed account (409)
- [ ] Error: Try to edit initial balance after transactions (409)
- [ ] Loading state while fetching
- [ ] Empty state when no accounts
- [ ] Error state with retry

---

## 💾 Database Context

### Accounts Table (Pre-Built)
```sql
CREATE TABLE accounts (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  account_type VARCHAR(50) NOT NULL,
  initial_balance VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Space Accounts Table (Pre-Built)
```sql
CREATE TABLE space_accounts (
  space_id INT NOT NULL,
  account_id INT NOT NULL,
  created_at TIMESTAMP,
  PRIMARY KEY (space_id, account_id),
  FOREIGN KEY (space_id) REFERENCES spaces(id),
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);
```

---

## 🔒 Authorization Rules

### Account Access
- ✅ Users can only view/edit their own accounts
- ✅ Account ownership never changes (created_by = user_id)
- ✅ Account can be linked to multiple Spaces
- ✅ Only current Space determines which accounts are visible in that context

### Space-Account Linking
- ✅ Owner of Space can link/unlink accounts
- ✅ Members can see accounts linked to that Space
- ✅ Linking doesn't change Account owner

---

## 🎨 UI/UX Patterns

### Account Card (Accounts List)
```
┌─────────────────────────┐
│ GCash                   │
│ E-Wallet               │
│ ₱12,345.67            │
│ [Edit] [Archive]       │
└─────────────────────────┘
```

### Create Account Form
```
Account Name:        [________]
Account Type:        [Dropdown: E-Wallet, Bank, Cash, Credit Card]
Initial Balance:     [______] (displays as currency while typing)

[Create Account]  [Cancel]
```

### Account Details Page
```
GCash
E-Wallet | Active | Created Dec 20, 2026

Balance: ₱12,345.67 (derived from initial balance + transactions)

Linked Spaces:
├── Mikee Personal
└── Mikee & Tan

[Edit]  [Archive]  [Unlink from Space]
```

---

## 📊 Component Breakdown

| Component | Lines | Complexity | Reuses |
|-----------|-------|-----------|--------|
| types.ts | 30 | Low | - |
| useAccountStore.ts | 40 | Low | Zustand |
| accountService.ts | 120 | Medium | apiClient |
| useLoadAccounts.ts | 35 | Low | useAccountStore |
| AccountCard.tsx | 60 | Low | Button, Badge |
| AccountStats.tsx | 50 | Low | Amount (utility) |
| AccountsListPage.tsx | 120 | Medium | AccountCard, ErrorState, Skeleton |
| CreateAccountPage.tsx | 150 | High | Button, Input, Select, PageHeader |
| AccountDetailsPage.tsx | 180 | High | Button, Dialog, Badge, AccountCard |
| LinkAccountPage.tsx | 100 | Medium | Button, Select, Card |
| index.ts | 10 | Low | - |
| **TOTAL** | ~895 | - | - |

---

## ⏱️ Estimated Timeline

| Phase | Duration | Tasks |
|-------|----------|-------|
| **1. Setup** | 10 min | Types, Store, Service |
| **2. Components** | 20 min | Card, Stats, Hooks |
| **3. Pages** | 25 min | List, Create, Details, Link |
| **4. Integration** | 10 min | Routes, Sidebar, Header |
| **5. QA & Docs** | 15 min | Build, Test, Docs |
| **TOTAL** | ~80 min | - |

---

## 🚀 Ready to Start?

**All Prerequisites Met**:
- ✅ Backend Accounts APIs complete
- ✅ Design system components ready
- ✅ Authorization patterns established
- ✅ State management pattern proven
- ✅ Build system clean

**Confidence Level**: Very High 🟢  
**Complexity**: Medium (straightforward CRUD)  
**Risk**: Low (backend stable, patterns proven)  

---

## 📝 Notes

### Important Domain Concepts to Remember
1. **Initial Balance in Centavos**: API sends as string "12345" = ₱123.45
2. **Account Balance is Derived**: Not stored; calculated = initial + transactions
3. **Status Not Deleted**: Use 'archived' for soft delete, never hard-delete
4. **Same Account Multiple Spaces**: GCash in Personal + Shared should be ONE account
5. **User-Scoped**: Can only see own accounts; authorization checked server-side

### Potential Challenges
1. Balance calculation (depends on transactions data) — may be incomplete until Module 6
2. Currency display — must use formatCurrency() utility consistently
3. Pagination handling — need to maintain state across page navigations
4. Error cases — 409 Conflict when duplicate name, 404 when archived

---

**Last Updated**: December 23, 2026 23:26 UTC+8  
**Author**: Copilot  
**Status**: 🟢 Ready to Implement  
