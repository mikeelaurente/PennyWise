# Module 5: Categories & Budgets — Implementation Plan

**Status**: Planning  
**Priority**: High (Module 5/11)  
**Prerequisites**: Modules 0-4 ✅ Complete  
**Target Completion**: This Session

---

## 1. DOMAIN OVERVIEW

### Categories

**Definition**: Space-scoped containers for organizing transactions by type.

**Rules**:
- Belong to exactly one Space
- Two types: `expense` or `income`
- Statuses: `active`, `archived`, `closed`
- Cannot be deleted if used by historical transactions
- Space members can use all Space categories
- Must be unique per Space (name + type)

**Example Categories**:
- Expense: Food, Transportation, Bills, Shopping, Entertainment, Health, Subscriptions, Other
- Income: Salary, Freelance, Business, Other

### Budgets

**Definition**: Space-scoped monthly spending limits by category.

**Rules**:
- Belong to exactly one Space
- One budget per Space per month
- Contains category-level spending limits (USD decimal string format)
- Amounts represent planned spending (not stored separately)
- Actual spending = SUM(transactions) for that category in that month
- Budget progress = Actual / Planned

**Example**:
- September Budget (Space: Shared)
  - Food: ₱5,000 → Actual: ₱3,200 → Remaining: ₱1,800 (36% spent)
  - Transportation: ₱2,500 → Actual: ₱1,500 → Remaining: ₱1,000 (60% spent)

---

## 2. BACKEND API SUMMARY

### Category Endpoints

```
POST   /api/categories
       Create category (spaceId, name, type, status)
       
GET    /api/categories
       List categories (spaceId, search?, type?, status?, page, limit)
       
GET    /api/categories/:id
       Get one category by ID
       
PATCH  /api/categories/:id
       Update category (partial: name?, type?, status?)
       Status transitions: active → archived/closed only (closed → closed)
       
DELETE /api/categories/:id
       Archive/delete category
```

### Budget Endpoints

```
POST   /api/budgets
       Create budget (spaceId, month, year, categories[])
       categories[] = [{ categoryId, amount: "1234.56" }, ...]
       
GET    /api/budgets
       List budgets (spaceId, month?, year?, page, limit)
       
GET    /api/budgets/:id
       Get one budget with progress data
       
PATCH  /api/budgets/:id
       Update budget categories (categories[] only)
```

---

## 3. FRONTEND IMPLEMENTATION SCOPE

### Phase 1: Type & Service Layer

**Files to Create**:

1. **categories/types.ts** (60 lines)
   - `Category` interface
   - `CreateCategoryInput` type
   - `UpdateCategoryInput` type
   - `CategoryQueryParams` type
   - Enums: `CATEGORY_TYPES`, `CATEGORY_STATUS`

2. **categories/services/categoryService.ts** (120 lines)
   - `getAllCategories(spaceId, params?)`
   - `getCategoryById(id)`
   - `createCategory(input)`
   - `updateCategory(id, input)`
   - `deleteCategory(id)`

3. **budgets/types.ts** (70 lines)
   - `Budget` interface
   - `BudgetCategory` interface
   - `CreateBudgetInput` type
   - `UpdateBudgetInput` type
   - `BudgetQueryParams` type

4. **budgets/services/budgetService.ts** (100 lines)
   - `getAllBudgets(spaceId, params?)`
   - `getBudgetById(id)`
   - `createBudget(input)`
   - `updateBudget(id, input)`
   - `calculateBudgetProgress(budget)` → utility function

### Phase 2: State Management

**Files to Create**:

5. **categories/store/useCategoryStore.ts** (40 lines)
   - `categories`: Category[]
   - `currentCategory`: Category | null
   - `loading`: boolean
   - `error`: string | null
   - `setCategories()`
   - `setCurrentCategory()`

6. **budgets/store/useBudgetStore.ts** (50 lines)
   - `budgets`: Budget[]
   - `currentBudget`: Budget | null
   - `loading`: boolean
   - `error`: string | null
   - `setbudgets()`
   - `setCurrentBudget()`

### Phase 3: Hooks

**Files to Create**:

7. **categories/hooks/useLoadCategories.ts** (35 lines)
   - Auto-load categories when spaceId changes

8. **budgets/hooks/useLoadBudgets.ts** (35 lines)
   - Auto-load budgets when spaceId changes

### Phase 4: Components

**Files to Create**:

9. **categories/components/CategoryCard.tsx** (80 lines)
   - Display category name, type badge, status
   - Delete/edit actions
   - Type badge (expense=red, income=green)
   - Status indicator

10. **budgets/components/BudgetCard.tsx** (120 lines)
    - Display budget month/year
    - Category progress bars
    - Total spent vs planned
    - Percentage indicators

11. **budgets/components/BudgetCategoryRow.tsx** (80 lines)
    - Single category in budget
    - Progress bar with percentage
    - Actual/Remaining amounts
    - Color coding (green < 50%, yellow 50-80%, red > 80%)

### Phase 5: Pages

**Files to Create**:

12. **categories/pages/CategoriesPage.tsx** (250 lines)
    - List all Space categories
    - Filter by type (expense/income)
    - Filter by status
    - Create button (opens modal or new page)
    - Search by name
    - Pagination
    - Empty state
    - Loading skeleton

13. **categories/pages/CreateCategoryPage.tsx** (200 lines)
    - Form: name, type (dropdown), status (dropdown)
    - Validation
    - Submit → create
    - Redirect to categories list
    - Error display & retry

14. **budgets/pages/BudgetsPage.tsx** (280 lines)
    - List all Space budgets
    - Filter by month/year (dropdown or calendar picker)
    - Create button
    - Budget cards showing progress
    - Empty state
    - Loading skeleton
    - Current month highlighted

15. **budgets/pages/CreateBudgetPage.tsx** (320 lines)
    - Form: month (dropdown), year (dropdown)
    - Category selector (checkboxes/multi-select)
    - Amount inputs for each category
    - Validation (amounts > 0, all amounts are numbers)
    - Submit → create
    - Redirect to budgets list
    - Loading state during submission

16. **budgets/pages/BudgetDetailsPage.tsx** (300 lines)
    - Display budget month/year
    - List all categories with progress
    - Edit button (opens edit form)
    - Delete button (confirm dialog)
    - Total spent vs planned overview
    - Category sorting options
    - Back to list

### Phase 6: Integration

**Files to Modify**:

17. **router/index.tsx** (5 new routes)
    - `/categories` → CategoriesPage
    - `/categories/new` → CreateCategoryPage
    - `/budgets` → BudgetsPage
    - `/budgets/new` → CreateBudgetPage
    - `/budgets/:id` → BudgetDetailsPage

---

## 4. ARCHITECTURE PATTERNS

### State Flow

```
Component (Page/Card)
    ↓
useLoadCategories/useBudgets (auto-fetch)
    ↓
useSpaceStore (get current spaceId)
    ↓
categoryService.getAllCategories(spaceId)
    ↓
apiClient('GET /api/categories', params)
    ↓
useCategoryStore.setCategories()
    ↓
Re-render with categories[]
```

### Data Structures

**Category**:
```typescript
{
  id: number;
  spaceId: number;
  name: string;
  type: 'income' | 'expense';
  status: 'active' | 'archived' | 'closed';
  createdAt: string;
  updatedAt: string;
}
```

**Budget** (with progress):
```typescript
{
  id: number;
  spaceId: number;
  month: 1-12;
  year: 2024+;
  categories: [
    {
      id: number;
      categoryId: number;
      categoryName: string;
      amount: string; // "1234.56"
      actual: number; // centavos
      remaining: number; // centavos
      percentage: number; // 0-100
    }
  ];
  totalPlanned: number; // centavos (sum of amounts)
  totalSpent: number; // centavos
  createdAt: string;
  updatedAt: string;
}
```

---

## 5. IMPLEMENTATION STEPS

### Step 1: Create Types (15 min)
- [ ] `categories/types.ts`
- [ ] `budgets/types.ts`

### Step 2: Create Services (20 min)
- [ ] `categories/services/categoryService.ts`
- [ ] `budgets/services/budgetService.ts`

### Step 3: Create Stores (15 min)
- [ ] `categories/store/useCategoryStore.ts`
- [ ] `budgets/store/useBudgetStore.ts`

### Step 4: Create Hooks (10 min)
- [ ] `categories/hooks/useLoadCategories.ts`
- [ ] `budgets/hooks/useLoadBudgets.ts`

### Step 5: Create Components (30 min)
- [ ] `categories/components/CategoryCard.tsx`
- [ ] `budgets/components/BudgetCard.tsx`
- [ ] `budgets/components/BudgetCategoryRow.tsx`

### Step 6: Create Pages (60 min)
- [ ] `categories/pages/CategoriesPage.tsx`
- [ ] `categories/pages/CreateCategoryPage.tsx`
- [ ] `budgets/pages/BudgetsPage.tsx`
- [ ] `budgets/pages/CreateBudgetPage.tsx`
- [ ] `budgets/pages/BudgetDetailsPage.tsx`

### Step 7: Create Module Exports (5 min)
- [ ] `categories/index.ts`
- [ ] `budgets/index.ts`

### Step 8: Integrate Routes (10 min)
- [ ] Update `router/index.tsx` with 5 new routes

### Step 9: Build & Verify (10 min)
- [ ] `npm run build` (frontend)
- [ ] `npm run typecheck` (backend)
- [ ] Zero errors
- [ ] Zero warnings

### Step 10: Documentation (15 min)
- [ ] `frontend/docs/MODULE-5-CATEGORIES-BUDGETS.md`
- [ ] `MODULE-5-COMPLETE.md`
- [ ] `SESSION-SUMMARY-MODULE-5.md`

---

## 6. TESTING CHECKLIST

**Categories**:
- [ ] Create category (expense type)
- [ ] Create category (income type)
- [ ] List categories (all, expense only, income only)
- [ ] Update category (name, type, status)
- [ ] Delete category
- [ ] Search categories by name
- [ ] Pagination works

**Budgets**:
- [ ] Create budget (single category)
- [ ] Create budget (multiple categories)
- [ ] List budgets (all, specific month)
- [ ] View budget progress (actual vs planned)
- [ ] Update budget categories
- [ ] Delete budget
- [ ] Progress calculations correct

**UI/UX**:
- [ ] Loading states (skeleton)
- [ ] Empty states (helpful message)
- [ ] Error states (error message + retry)
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Accessibility (WCAG AA)
- [ ] Form validation (required fields, formats)

---

## 7. KNOWN CONSTRAINTS

1. **Decimal Format**: Budget amounts are decimal strings (e.g., "1234.56"), not centavos
   - Frontend must convert for display (1234.56 × 100 = 123456 centavos)
   - Backend returns amounts as strings

2. **Actual Spending Calculation**: Backend provides calculated totals in `getBudgetById()`
   - Frontend does NOT calculate; use backend values

3. **Category Uniqueness**: Name + Type must be unique per Space
   - Backend enforces 409 Conflict if duplicate
   - Form must validate before submit

4. **Status Transitions**: Categories
   - `active` → `archived` or `closed`
   - `archived` → `active` or `closed`
   - `closed` → `closed` only (no reopening)

5. **Budget Immutability**: Month + Year is unique per Space
   - Cannot create two budgets for same month/year
   - Backend enforces 409 Conflict if duplicate

---

## 8. SUCCESS CRITERIA

✅ All types defined and exported correctly  
✅ All services integrate with apiClient  
✅ All pages display, filter, create, update correctly  
✅ Budget progress calculations match backend  
✅ Category status transitions enforced  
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

**Files Created**: 18  
**Lines of Code**: ~2,500  
**Documentation**: 3 files  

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
