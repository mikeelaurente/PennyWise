# Module 6: Transactions — Implementation Plan

**Status**: Planning  
**Priority**: High (Module 6/11)  
**Prerequisites**: Modules 0-5 ✅ Complete  
**Target Completion**: This Session

---

## 1. DOMAIN OVERVIEW

### Transactions

**Definition**: Individual financial movements (income, expense, or transfers) linked to exactly one Account and one Space.

**Rules**:
- Belong to exactly one Space
- Belong to exactly one Account
- Three types: `income`, `expense`, `transfer`
- Amount stored as integer centavos (PHP)
- Must have: date, description, amount, category (for income/expense), account
- For transfers: creates 2 linked rows (from + to), one per account
- Space members can view all Space transactions
- Only linked account owner can record on their account
- Cannot be deleted once created (soft-delete with `archived_at`)
- Balance calculation = initial balance + SUM(all transactions)

**Example**:
- Salary: Date: 2026-12-01, Account: Checking, Amount: ₱50,000, Category: Salary, Status: Recorded
- Coffee: Date: 2026-12-01, Account: Checking, Amount: ₱150, Category: Food, Status: Recorded
- Transfer: 2026-12-02, From: Checking→Cash, Amount: ₱5,000, Status: Recorded (creates 2 rows)

---

## 2. BACKEND API SUMMARY

### Transaction Endpoints

```
POST   /api/transactions
       Create transaction (spaceId, accountId, type, date, description, amount, categoryId?)
       For transfer type: also requires toAccountId
       Returns the created transaction(s) - 1 for income/expense, 2 for transfer
       
GET    /api/transactions
       List transactions (spaceId, accountId?, categoryId?, dateFrom?, dateTo?, page, limit)
       
GET    /api/transactions/:id
       Get one transaction by ID
       
PATCH  /api/transactions/:id
       Update transaction (partial: description?, amount?, categoryId?, date?)
       Not allowed: type (once created, cannot change)
       Not allowed: accountId (once created, cannot move account)
       
DELETE /api/transactions/:id
       Soft-delete (archive) transaction
       Sets archived_at timestamp
       Can still be viewed (filtered out by default)
```

---

## 3. FRONTEND IMPLEMENTATION SCOPE

### Phase 1: Type & Service Layer

**Files to Create**:

1. **transactions/types.ts** (80 lines)
   - `Transaction` interface
   - `CreateTransactionInput` type
   - `UpdateTransactionInput` type
   - `TransactionQueryParams` type
   - Enums: `TRANSACTION_TYPES`, `TRANSACTION_STATUS`

2. **transactions/services/transactionService.ts** (140 lines)
   - `getAllTransactions(spaceId, params?)`
   - `getTransactionById(id)`
   - `createTransaction(input)`
   - `updateTransaction(id, input)`
   - `deleteTransaction(id)` (soft-delete)

### Phase 2: State Management

**Files to Create**:

3. **transactions/store/useTransactionStore.ts** (50 lines)
   - `transactions`: Transaction[]
   - `currentTransaction`: Transaction | null
   - `loading`: boolean
   - `error`: string | null
   - `setTransactions()`
   - `setCurrentTransaction()`
   - `addTransaction()` for optimistic updates
   - `removeTransaction()` for optimistic updates

### Phase 3: Hooks

**Files to Create**:

4. **transactions/hooks/useLoadTransactions.ts** (40 lines)
   - Auto-load transactions when spaceId/accountId changes
   - Support date filtering (default: last 90 days)
   - Support category filtering

### Phase 4: Components

**Files to Create**:

5. **transactions/components/TransactionRow.tsx** (100 lines)
   - Single transaction in a table row
   - Display: date, description, category badge, amount (color-coded)
   - Type icon (income=green, expense=red, transfer=blue)
   - Delete action (soft-delete with confirm)
   - Edit action (opens modal/page)

6. **transactions/components/TransactionForm.tsx** (280 lines)
   - Form for creating/editing transactions
   - Fields: date picker, type selector (income/expense/transfer)
   - For income/expense: description, category dropdown, amount
   - For transfer: from account, to account, amount, description
   - Validation: amount > 0, category required for income/expense
   - Load categories based on type (income categories for income, etc.)
   - Submit button with loading state

7. **transactions/components/TransactionTable.tsx** (150 lines)
   - Display transactions in table format
   - Columns: date, description, category, amount, actions
   - Sortable by date/amount
   - Loading skeleton
   - Empty state
   - Pagination controls

### Phase 5: Pages

**Files to Create**:

8. **transactions/pages/TransactionsPage.tsx** (350 lines)
    - List all Space transactions
    - Filter by account (dropdown)
    - Filter by category (dropdown)
    - Filter by date range (date pickers)
    - Filter by type (checkboxes: income, expense, transfer)
    - Search by description
    - Create button (opens new transaction modal/page)
    - Pagination
    - Empty state
    - Loading skeleton
    - Total spent/earned summary at top

9. **transactions/pages/CreateTransactionPage.tsx** (120 lines)
    - Render TransactionForm with empty state
    - Redirect to TransactionsPage on success
    - Handle loading state
    - Error display & retry

10. **transactions/pages/EditTransactionPage.tsx** (150 lines)
    - Load transaction by ID
    - Render TransactionForm with pre-filled data
    - Lock certain fields (type, accountId for non-transfers)
    - Handle update and delete
    - Redirect on success
    - Error display & retry

---

## 4. ARCHITECTURE PATTERNS

### State Flow

```
Component (Page/Table)
    ↓
useLoadTransactions (auto-fetch)
    ↓
useSpaceStore (get current spaceId)
    ↓
transactionService.getAllTransactions(spaceId, params)
    ↓
apiClient('GET /api/transactions', params)
    ↓
useTransactionStore.setTransactions()
    ↓
Re-render with transactions[]
```

### Data Structures

**Transaction**:
```typescript
{
  id: number;
  spaceId: number;
  accountId: number;
  accountName: string;
  type: 'income' | 'expense' | 'transfer';
  date: string; // ISO 8601
  description: string;
  amount: number; // centavos (PHP)
  categoryId?: number; // null for transfers
  categoryName?: string;
  toAccountId?: number; // for transfers only
  toAccountName?: string;
  archivedAt?: string; // null if not archived
  createdAt: string;
  updatedAt: string;
}
```

---

## 5. IMPLEMENTATION STEPS

### Step 1: Create Types (15 min)
- [ ] `transactions/types.ts`

### Step 2: Create Services (20 min)
- [ ] `transactions/services/transactionService.ts`

### Step 3: Create Stores (15 min)
- [ ] `transactions/store/useTransactionStore.ts`

### Step 4: Create Hooks (10 min)
- [ ] `transactions/hooks/useLoadTransactions.ts`

### Step 5: Create Components (40 min)
- [ ] `transactions/components/TransactionRow.tsx`
- [ ] `transactions/components/TransactionForm.tsx`
- [ ] `transactions/components/TransactionTable.tsx`

### Step 6: Create Pages (50 min)
- [ ] `transactions/pages/TransactionsPage.tsx`
- [ ] `transactions/pages/CreateTransactionPage.tsx`
- [ ] `transactions/pages/EditTransactionPage.tsx`

### Step 7: Create Module Exports (5 min)
- [ ] `transactions/index.ts`

### Step 8: Integrate Routes (10 min)
- [ ] Update `router/index.tsx` with 3 new routes

### Step 9: Build & Verify (10 min)
- [ ] `npm run build` (frontend)
- [ ] `npm run typecheck` (backend)
- [ ] Zero errors
- [ ] Zero warnings

### Step 10: Documentation (15 min)
- [ ] `frontend/docs/MODULE-6-TRANSACTIONS.md`
- [ ] `MODULE-6-COMPLETE.md`

---

## 6. TESTING CHECKLIST

**Transactions**:
- [ ] Create income transaction
- [ ] Create expense transaction
- [ ] Create transfer (creates 2 linked rows)
- [ ] List transactions (all, by account, by category)
- [ ] Update transaction (description, amount, date)
- [ ] Delete transaction (soft-delete)
- [ ] Search transactions by description
- [ ] Filter by date range
- [ ] Pagination works

**Forms**:
- [ ] Form validation (required fields, formats)
- [ ] Amount must be > 0
- [ ] Category required for income/expense
- [ ] Transfer requires from + to accounts
- [ ] Date picker works
- [ ] Loading state during submission

**UI/UX**:
- [ ] Loading states (skeleton)
- [ ] Empty states (helpful message)
- [ ] Error states (error message + retry)
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Accessibility (WCAG AA)
- [ ] Summary calculations correct

---

## 7. KNOWN CONSTRAINTS

1. **Soft Deletes**: Transactions are soft-deleted (archived_at field)
   - Frontend filters: show archived by default, option to view archived
   - Backend: filters archived by default

2. **Transfer Atomicity**: Transfers create 2 rows atomically
   - Frontend sends single request to POST /api/transactions with type=transfer
   - Backend creates both rows in single transaction
   - On UI: both rows appear as linked pair

3. **Account Owners Only**: Only account owner can record transactions on their account
   - Other Space members can view but not create/edit
   - Frontend: disable create button if not account owner
   - Backend: 403 Forbidden if not owner

4. **Immutable Fields**: Once created:
   - type cannot change
   - accountId cannot change
   - For transfers: toAccountId cannot change

5. **Category Filtering**: Only show categories matching transaction type
   - Income transactions → income categories
   - Expense transactions → expense categories
   - Transfers → no category

---

## 8. SUCCESS CRITERIA

✅ All types defined and exported correctly  
✅ All services integrate with apiClient  
✅ All pages display, filter, create, update correctly  
✅ Transfers create exactly 2 linked rows  
✅ Soft-delete works with archived_at  
✅ Category filtering by type works  
✅ Account owner check enforced  
✅ Error handling for all scenarios  
✅ Loading states for all async operations  
✅ Empty states for all lists  
✅ Full TypeScript type safety  
✅ Zero ESLint warnings  
✅ Responsive design (375px-1440px)  
✅ WCAG AA accessibility  
✅ Frontend build: PASSING ✅  
✅ Backend typecheck: PASSING ✅  

---

## 9. DELIVERABLES

**Files Created**: 10  
**Lines of Code**: ~2,000  
**Documentation**: 2 files  

**Timeline**: ~180 minutes (3 hours)

---

## NEXT STEPS

1. ✅ Create planning document (THIS FILE)
2. ⏳ Build Phase 1-2 (Types + Services + Stores)
3. ⏳ Build Phase 3-4 (Hooks + Components)
4. ⏳ Build Phase 5-6 (Pages + Integration)
5. ⏳ Testing + Verification
6. ⏳ Documentation

Ready to proceed? Say **"proceed"** to begin implementation.
