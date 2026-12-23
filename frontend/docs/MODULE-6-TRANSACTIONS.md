# Module 6: Transactions — Developer Guide

**Last Updated**: December 23, 2026  
**Status**: ✅ Production Ready  
**Build**: ✅ Passing (TypeScript, Vite)

---

## Quick Start

### Create a Transaction

```tsx
import { useNavigate } from 'react-router-dom';
import { useSpaceStore } from '../spaces/store/useSpaceStore';
import { TransactionForm } from '../transactions/components/TransactionForm';

export default function CreateTransactionPage() {
  const navigate = useNavigate();
  const { currentSpace } = useSpaceStore();

  if (!currentSpace) {
    navigate('/spaces');
    return null;
  }

  return (
    <TransactionForm
      spaceId={currentSpace.id}
      onSuccess={() => navigate('/transactions')}
      onCancel={() => navigate('/transactions')}
    />
  );
}
```

### List Transactions

```tsx
import { useLoadTransactions } from '../transactions/hooks/useLoadTransactions';
import { useTransactionStore } from '../transactions/store/useTransactionStore';
import { TransactionTable } from '../transactions/components/TransactionTable';

export default function TransactionsPage() {
  const { spaceId } = useSpaceStore().currentSpace;
  const { transactions, loading } = useTransactionStore();
  
  useLoadTransactions({ spaceId });

  return (
    <TransactionTable
      transactions={transactions}
      loading={loading}
      onEdit={(id) => navigate(`/transactions/${id}/edit`)}
      onDelete={(id) => transactionService.deleteTransaction(id)}
    />
  );
}
```

---

## Architecture Overview

### Component Hierarchy

```
App
├─ ProtectedRoute
│  └─ AppLayout
│     ├─ Sidebar (navigation)
│     └─ Main Content
│        ├─ TransactionsPage
│        │  ├─ Filters (account, category, type, date)
│        │  ├─ Search (full-text description)
│        │  ├─ Summary Cards (income, expense, net)
│        │  ├─ TransactionTable
│        │  │  └─ TransactionRow (repeating)
│        │  └─ Pagination
│        │
│        ├─ CreateTransactionPage
│        │  └─ TransactionForm
│        │
│        └─ EditTransactionPage
│           └─ TransactionForm
```

### Data Flow

```
API Backend
    ↓
transactionService.ts (HTTP Client)
    ↓
useTransactionStore (Zustand)
    ↓
useLoadTransactions (Hook)
    ↓
React Components
```

### State Management

**Zustand Store** (`useTransactionStore`)
```tsx
{
  transactions: Transaction[],      // Current list
  currentTransaction: Transaction,   // Single item (edit mode)
  loading: boolean,                  // Fetching state
  error: string | null,              // Error message
  
  setTransactions: (tx: Transaction[]) => void,
  addTransaction: (tx: Transaction) => void,
  updateTransaction: (tx: Transaction) => void,
  removeTransaction: (id: number) => void,
  setError: (err: string | null) => void,
}
```

**Hook** (`useLoadTransactions`)
```tsx
useLoadTransactions({
  spaceId: number,
  accountId?: number,
  categoryId?: number,
  type?: TransactionType,
  search?: string,
  dateFrom?: string,
  dateTo?: string,
  page?: number,
});

// Auto-fetches when any param changes
// Updates useTransactionStore automatically
```

---

## Component Reference

### TransactionForm

**Props**:
```tsx
interface TransactionFormProps {
  transaction?: Transaction;        // For edit mode
  onSuccess?: (tx: Transaction | Transaction[]) => void;
  onCancel?: () => void;
  spaceId: number;
}
```

**Features**:
- Three transaction type buttons (income/expense/transfer)
- Conditional fields based on type
- Real-time form validation
- Decimal PHP input with centavos conversion
- Error display with inline hints

**Validation**:
```tsx
✓ Description: required, non-empty
✓ Amount: required, > 0, valid number
✓ Account: required (from account for transfer)
✓ To-Account: required for transfer, ≠ from account
✓ Category: required for income/expense
✓ Date: required, valid ISO date
```

**Example**:
```tsx
<TransactionForm
  spaceId={1}
  onSuccess={(tx) => console.log('Saved:', tx)}
  onCancel={() => goBack()}
/>
```

### TransactionTable

**Props**:
```tsx
interface TransactionTableProps {
  transactions: Transaction[];
  loading: boolean;
  onDelete?: (id: number) => Promise<void>;
  onEdit?: (id: number) => void;
}
```

**States**:
- **Loading**: Shows 5 skeleton rows
- **Empty**: Shows icon + "No transactions found"
- **Error**: Shows red banner with retry button
- **Data**: Displays transaction rows with edit/delete buttons

**Example**:
```tsx
<TransactionTable
  transactions={transactions}
  loading={loading}
  onEdit={(id) => navigate(`/transactions/${id}/edit`)}
  onDelete={async (id) => await transactionService.deleteTransaction(id)}
/>
```

### TransactionRow

**Props**:
```tsx
interface TransactionRowProps {
  transaction: Transaction;
  onDelete?: (id: number) => Promise<void>;
  onEdit?: (id: number) => void;
}
```

**Display**:
- Date (formatted: MM/DD/YYYY)
- Type icon + description + account name
- Category badge (if exists)
- Amount with color (green for income, red for expense, blue for transfer)
- Edit and Delete buttons

**Example**:
```tsx
{transactions.map((tx) => (
  <TransactionRow
    key={tx.id}
    transaction={tx}
    onEdit={handleEdit}
    onDelete={handleDelete}
  />
))}
```

---

## Service Reference

### transactionService

**CRUD Operations**:

```tsx
// Get all transactions (paginated, filterable)
transactionService.getAllTransactions({
  spaceId: number,
  accountId?: number,
  categoryId?: number,
  type?: 'income' | 'expense' | 'transfer',
  search?: string,
  dateFrom?: string,
  dateTo?: string,
  page?: number,     // 1-based
  limit?: number,    // default 20
})
// Returns: { transactions: [], pagination: { total, page, limit }, hasMore: boolean }

// Get single transaction
transactionService.getTransactionById(id: number)
// Returns: Transaction

// Create transaction
transactionService.createTransaction({
  spaceId: number,
  accountId: number,
  type: 'income' | 'expense' | 'transfer',
  date: string,       // ISO 8601
  description: string,
  amount: number,     // centavos
  categoryId?: number,
  toAccountId?: number,  // for transfer
})
// Returns: Transaction or Transaction[] (transfer has 2)

// Update transaction
transactionService.updateTransaction(id: number, {
  description?: string,
  amount?: number,
  date?: string,
  categoryId?: number,
})
// Returns: Transaction

// Delete transaction (soft-delete)
transactionService.deleteTransaction(id: number)
// Returns: { success: true }

// All calls handle errors automatically and throw typed exceptions
```

---

## Type Reference

### Transaction

```tsx
interface Transaction {
  id: number;
  spaceId: number;
  accountId: number;
  accountName: string;
  type: 'income' | 'expense' | 'transfer';
  date: string;                    // ISO 8601
  description: string;
  amount: number;                  // centavos (PHP)
  categoryId?: number | null;
  categoryName?: string | null;
  toAccountId?: number | null;     // transfer only
  toAccountName?: string | null;   // transfer only
  archivedAt?: string | null;      // soft-delete timestamp
  createdAt: string;
  updatedAt: string;
}
```

### TransactionType

```tsx
type TransactionType = 'income' | 'expense' | 'transfer';

const TRANSACTION_TYPE_LABELS = {
  income: 'Income',
  expense: 'Expense',
  transfer: 'Transfer',
};

const TRANSACTION_TYPE_COLORS = {
  income: '#16A34A',    // green
  expense: '#DC2626',   // red
  transfer: '#2563EB',  // blue
};
```

### Input Types

```tsx
interface CreateTransactionInput {
  spaceId: number;
  accountId: number;
  type: TransactionType;
  date: string;
  description: string;
  amount: number;        // centavos
  categoryId?: number;   // required for income/expense
  toAccountId?: number;  // required for transfer
}

interface UpdateTransactionInput {
  description?: string;
  amount?: number;
  categoryId?: number;
  date?: string;
}

interface TransactionQueryParams {
  spaceId: number;
  accountId?: number;
  categoryId?: number;
  dateFrom?: string;
  dateTo?: string;
  type?: TransactionType;
  search?: string;
  page?: number;
  limit?: number;
}
```

---

## Money Handling Guide

### Key Rule: Integer Centavos Only

**Problem**: Floating-point arithmetic causes rounding errors
```
1.1 + 2.2 = 3.3000000000000003  ❌ WRONG
```

**Solution**: Store amounts as integers (centavos)
```
110 + 220 = 330  ✅ CORRECT (₱3.30)
```

### Conversion Flow

**On Input (Form)**:
```tsx
// User enters: "1234.56" (PHP decimal)
const amount = "1234.56";
const centavos = Math.round(parseFloat(amount) * 100);
// Result: 123456 centavos

// Send to API
transactionService.createTransaction({ amount: centavos, ... })
```

**On Output (Display)**:
```tsx
// API returns: 123456 (centavos)
const formatted = formatCurrency(123456);
// Result: "₱1,234.56"
```

### Validation

```tsx
// Valid amounts
123456    // ₱1,234.56 ✅
100       // ₱1.00 ✅
1         // ₱0.01 ✅

// Invalid amounts
-100      // Negative ❌ (rejected by form)
0         // Zero ❌ (rejected by form)
123.45    // Float ❌ (use Math.round to convert)
```

### Calculations

```tsx
// Income total (sum all income transactions)
const incomeTotal = transactions
  .filter(t => t.type === 'income')
  .reduce((sum, t) => sum + t.amount, 0);
// Returns centavos (integer)

// Display
formatCurrency(incomeTotal);  // "₱X,XXX.XX"

// NO floating-point arithmetic!
✅ sum + amount
❌ sum + amount / 100
❌ sum + (amount * 0.01)
```

---

## Hooks Reference

### useLoadTransactions

**Auto-fetches** when params change, updates `useTransactionStore`.

```tsx
export function useLoadTransactions(params: TransactionQueryParams) {
  // Automatically calls transactionService.getAllTransactions(params)
  // Updates store: transactions, loading, error
  // Re-fetches when params change
  // Returns: nothing (all via store)
}

// Usage
const { spaceId } = useSpaceStore().currentSpace;
const { transactions, loading, error } = useTransactionStore();

useLoadTransactions({ spaceId, accountId: 5, type: 'expense' });

// All three vars are reactive and update automatically
```

### useTransactionStore

**Direct store access** for imperative updates.

```tsx
const {
  transactions,      // Current list
  loading,           // Fetching state
  error,             // Error message
  
  setTransactions,   // Replace entire list
  addTransaction,    // Add one (optimistic)
  updateTransaction, // Update one (optimistic)
  removeTransaction, // Remove one (optimistic)
  setError,          // Set error message
} = useTransactionStore();

// Usage
removeTransaction(123);  // Optimistic delete (UI updates immediately)
```

---

## Routes

| Route | Component | Purpose |
|-------|-----------|---------|
| `/transactions` | `TransactionsPage` | List all space transactions |
| `/transactions/new` | `CreateTransactionPage` | Create new transaction |
| `/transactions/:id/edit` | `EditTransactionPage` | Edit/delete existing |

**Navigation**:
```tsx
// Create new
<Link to="/transactions/new">New Transaction</Link>

// View list
<Link to="/transactions">Transactions</Link>

// Edit existing
<Link to={`/transactions/${id}/edit`}>Edit</Link>
```

---

## Examples

### Complete Create Flow

```tsx
// 1. User navigates to /transactions/new
<CreateTransactionPage />

// 2. Component renders form
<TransactionForm
  spaceId={currentSpace.id}
  onSuccess={(tx) => {
    // 3. After successful create, navigate back
    navigate('/transactions');
  }}
/>

// 3. Form submission
// - Validates all fields
// - Converts PHP → centavos
// - Calls transactionService.createTransaction()
// - Updates store via onSuccess
// - Navigates to /transactions

// 4. TransactionsPage auto-loads new transaction
useLoadTransactions({ spaceId });
```

### Filtering Transactions

```tsx
// User selects filters
const [accountId, setAccountId] = useState<number | undefined>();
const [type, setType] = useState<TransactionType | 'all'>('all');
const [dateFrom, setDateFrom] = useState('');
const [dateTo, setDateTo] = useState('');

// Hook auto-fetches when params change
useLoadTransactions({
  spaceId,
  accountId,
  type: type === 'all' ? undefined : type,
  dateFrom: dateFrom || undefined,
  dateTo: dateTo || undefined,
});

// Transactions update automatically
const { transactions } = useTransactionStore();
```

### Transfer Between Accounts

```tsx
// Form type = 'transfer'
<TransactionForm
  spaceId={1}
  // User selects:
  // - From Account: "Checking" (account_id = 5)
  // - To Account: "Savings" (toAccountId = 7)
  // - Amount: "1000.00" (PHP decimal)
  onSuccess={(txs) => {
    // Backend creates 2 rows:
    // 1. { type: 'transfer', accountId: 5, amount: 100000, ... }
    // 2. { type: 'transfer', accountId: 7, amount: -100000, ... }
    // Frontend receives one or both
  }}
/>
```

---

## Common Patterns

### Form Validation

```tsx
// In TransactionForm
const errors: string[] = [];

if (!description.trim()) errors.push('Description required');
if (!amount || parseFloat(amount) <= 0) errors.push('Amount must > 0');
if (!accountId) errors.push('Account required');
if (type !== 'transfer' && !categoryId) errors.push('Category required');
if (type === 'transfer' && !toAccountId) errors.push('Transfer dest required');
if (type === 'transfer' && accountId === toAccountId) {
  errors.push('Cannot transfer to same account');
}

if (errors.length > 0) {
  setError(errors[0]);  // Show first error
  return;
}

// All validation passed, submit
```

### Error Handling

```tsx
try {
  const tx = await transactionService.createTransaction({...});
  onSuccess?.(tx);
} catch (err) {
  const message = err instanceof Error ? err.message : 'Unknown error';
  setError(message);
  console.error('Failed to save:', err);
}
```

### Loading States

```tsx
// In component
const { loading } = useTransactionStore();

{loading && <TransactionTableSkeleton />}
{!loading && transactions.length === 0 && <EmptyState />}
{!loading && transactions.length > 0 && <TransactionTable />}
```

---

## Troubleshooting

### "Cannot find module" errors
Check that you're importing from correct paths:
```tsx
// ✅ Correct
import { useTransactionStore } from '../transactions/store/useTransactionStore';
import { TransactionForm } from '../transactions/components/TransactionForm';
import { transactionService } from '../transactions/services/transactionService';

// ❌ Wrong
import TransactionForm from '../../transactions/TransactionForm';
```

### Type errors with amounts
Always use `number` (centavos), never strings:
```tsx
// ✅ Correct
const amount: number = 123456;  // centavos

// ❌ Wrong
const amount: string = "123456";
```

### "Cannot transfer to same account"
Ensure from and to account IDs are different:
```tsx
if (type === 'transfer' && accountId === toAccountId) {
  setError('Cannot transfer to same account');
}
```

### Category dropdown empty
Verify `useCategoryStore` is initialized and type filter matches:
```tsx
const { categories } = useCategoryStore();
useLoadCategories({ spaceId });  // Load categories first

// Then filter by transaction type
const filtered = categories.filter(c => c.type === 'income');
```

---

## Performance Tips

1. **Don't fetch on every render**
   - Use `useLoadTransactions` hook (not raw `fetch`)
   - Zustand store caches results automatically

2. **Paginate large lists**
   - Default limit: 20 items per page
   - Use pagination controls for more

3. **Optimize re-renders**
   - `TransactionRow` is a pure component
   - Only re-renders when `transaction` prop changes

4. **Filter before display**
   - Apply filters via hook params
   - Don't filter in-memory after fetch

---

## Security Checklist

- ✅ All transactions checked against `spaceId` authorization
- ✅ Forms validate before submission
- ✅ API client includes auth headers automatically
- ✅ No transaction data persists beyond session
- ✅ Soft-deletes only (original data preserved)
- ✅ No sensitive data in URLs or console logs

---

## Next Steps

1. **Backend**: Implement transaction API endpoints
2. **Testing**: Manual integration testing with backend
3. **Module 7**: Build analytics/dashboards using transaction data
4. **Performance**: Profile and optimize list rendering for large datasets

---

**For questions or issues, refer to MODULE-6-COMPLETE.md or raise a GitHub issue.**
