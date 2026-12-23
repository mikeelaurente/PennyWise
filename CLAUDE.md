# PennyWise — Project Rules & Engineering Guidelines

**Last Updated**: 23 December 2026  
**Tech Stack**: Express.js (backend) + React/Vite (frontend) + PostgreSQL + TypeScript

## 1. SOURCES OF TRUTH

- **docs/CORE-FEATURES.md**: behavior and MVP scope
- **frontend/docs/UI-DESIGN.md**: all visual and layout decisions
- **This file**: engineering and naming conventions

> **If sources conflict, stop and ask before proceeding.**

## 2. DOMAIN RULES

These are immutable business logic rules:

1. **Account** = real money, owned by exactly one user. Never duplicate.
2. **Space** = financial context, NOT ownership of money.
3. An Account can be linked to many Spaces.
4. Every transaction has exactly one Account and one Space.
5. **Account balance** = initial balance + ALL its transactions across ALL Spaces.
6. **Space activity and analytics** include ONLY that Space's transactions.
7. Categories, budgets and savings goals belong to a Space.
8. **Balances, progress and analytics are DERIVED, never stored.**

## 3. ENGINEERING RULES

### Money & Time

- **Money**: Integer centavos (PHP). Never use floating-point arithmetic for money.
  - 1 PHP = 100 centavos
  - Format display: `₱1,234.56` → 123,456 centavos
  - Always store and calculate in centavos; convert only on display.
  
- **Dates & Time Zones**
  - Calendar boundaries and month transitions use Asia/Manila timezone
  - Persist dates as ISO 8601 strings in UTC; convert locally for display
  - Month boundary logic: "this month" = from 2026-12-01 00:00:00+08:00 to 2026-12-31 23:59:59+08:00

### Authorization

- **Every read and write must be authorized on the server.**
  - Check Space membership for all Space data
  - Check Account ownership for all Account data
  - Never trust IDs from the client—always re-validate
  - Always validate that the requested Account is linked to the Space before reading/writing transactions
  
- **Never expose another Space's:**
  - Transactions
  - Account names or balances
  - Financial totals

### Data Integrity

- **Transactions**
  - Transfers create exactly 2 linked rows atomically (one per account)
  - Delete operations must cascade or handle dependent records correctly
  - Balance calculations must use database queries, never cached/derived values

- **Database constraints and transactions protect integrity:**
  - Use UNIQUE constraints for Space-scoped entities (e.g., Space + Account pair)
  - Use foreign keys with appropriate ON DELETE behavior
  - Use database transactions for multi-row operations (transfers)

### Validation

- **All input must be validated on the server** before persisting.
  - Use schema validation (Zod) for shape and type
  - Use business logic validation for constraints (e.g., "archived accounts can't be linked")
  - Return specific error messages, not generic "validation failed"

## 4. FRONTEND ARCHITECTURE

### Directory Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── features/        # Feature modules (Auth, Spaces, Accounts, etc.)
│   │   │   ├── auth/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── services/
│   │   │   │   ├── types.ts
│   │   │   │   └── index.ts
│   │   │   ├── spaces/
│   │   │   ├── accounts/
│   │   │   └── [other features]
│   │   │
│   │   ├── layouts/         # Page layouts (Shell, Blank, etc.)
│   │   │   ├── Shell/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Shell.tsx
│   │   │   │   └── types.ts
│   │   │   └── [other layouts]
│   │   │
│   │   ├── router/          # Route definitions
│   │   │   └── routes.tsx
│   │   │
│   │   └── shared/          # Shared across all features
│   │       ├── components/  # Design system components
│   │       │   ├── Button.tsx
│   │       │   ├── Input.tsx
│   │       │   ├── Card.tsx
│   │       │   ├── [others]
│   │       │   └── index.ts
│   │       │
│   │       ├── hooks/       # Custom hooks (useAuth, useSpace, etc.)
│   │       │   └── index.ts
│   │       │
│   │       ├── services/    # API clients, storage
│   │       │   ├── api.ts
│   │       │   ├── auth.service.ts
│   │       │   └── [others]
│   │       │
│   │       ├── types/       # Global TypeScript types
│   │       │   └── index.ts
│   │       │
│   │       ├── utils/       # Utility functions (formatting, etc.)
│   │       │   ├── format.ts
│   │       │   ├── time.ts
│   │       │   └── [others]
│   │       │
│   │       └── store/       # Global state (Zustand)
│   │           └── index.ts
│   │
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
│
├── docs/
│   ├── CORE-FEATURES.md
│   ├── UI-DESIGN.md
│   └── PENNYWISE-PROMPTS.md
│
└── [config files]
```

### Component Naming & Organization

- **Files**: PascalCase for components (Button.tsx, SpaceSelector.tsx)
- **Props**: TypeScript interfaces ending in `Props`
- **State hooks**: Zustand stores exported as `const useStore = create()`
- **Custom hooks**: Named `useXxx` and placed in `hooks/`

### State Management

- **Global state**: Zustand (auth, current space, user preferences)
- **Server state**: TanStack React Query (data fetching, caching)
- **Local state**: React `useState` (form fields, UI toggles)

### Styling

- **Tailwind CSS** for all styling
- Design tokens defined in `tailwind.config.js` matching UI-DESIGN.md
- No CSS files for component styles; use Tailwind classes
- `index.css` for global styles only (fonts, resets, accessibility)

## 5. BACKEND ARCHITECTURE

### Directory Structure

```
backend/
├── src/
│   ├── app.ts               # Express app initialization
│   ├── server.ts            # Server startup
│   ├── routes.ts            # Main route definitions
│   │
│   ├── config/
│   │   └── env.ts           # Environment variables
│   │
│   ├── db/
│   │   ├── index.ts         # Database connection (Kysely)
│   │   ├── migrate.ts       # Migration runner
│   │   │
│   │   ├── migrations/      # SQL migrations
│   │   │   ├── 001_initial_schema.ts
│   │   │   ├── 002_accounts.ts
│   │   │   └── [others]
│   │   │
│   │   ├── repositories/    # Data access layer
│   │   │   ├── users.ts
│   │   │   ├── spaces.ts
│   │   │   ├── accounts.ts
│   │   │   └── [others]
│   │   │
│   │   └── types/           # Database type definitions
│   │       ├── index.ts
│   │       ├── users.ts
│   │       └── [others]
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── authorization.middleware.ts
│   │   └── [others]
│   │
│   ├── modules/             # Feature modules
│   │   ├── auth/
│   │   │   ├── auth.controller.ts   # Request/response handling
│   │   │   ├── auth.service.ts      # Business logic
│   │   │   ├── auth.schema.ts       # Zod validation
│   │   │   ├── auth.routes.ts       # Route definitions
│   │   │   └── types.ts             # Feature types
│   │   │
│   │   ├── spaces/
│   │   │   ├── [same structure]
│   │   │
│   │   └── [other modules]
│   │
│   ├── shared/
│   │   ├── utils/           # Utility functions
│   │   ├── types/           # Shared types
│   │   └── schema/          # Shared Zod schemas
│   │
│   └── tests/
│       ├── http/            # HTTP integration tests
│       ├── modules/         # Feature tests
│       └── types/           # Test types
│
└── [config files]
```

### Module Pattern

Each module follows a consistent pattern:

```
modules/
├── [feature]/
│   ├── [feature].controller.ts     # Handles HTTP requests/responses
│   ├── [feature].service.ts        # Business logic
│   ├── [feature].schema.ts         # Zod validation schemas
│   ├── [feature].routes.ts         # Express routes
│   ├── types.ts                    # Feature-specific types
│   └── [feature].test.ts           # Tests (optional, in tests/ folder)
```

**Controller** → validates request → **Service** → accesses db → **Repository** → returns data

### Error Handling

- Always return HTTP status codes that match the error
  - 400 Bad Request: validation failures, bad input
  - 401 Unauthorized: not authenticated
  - 403 Forbidden: authenticated but not authorized
  - 404 Not Found: resource doesn't exist
  - 409 Conflict: duplicate/unique constraint violation
  - 500 Internal Server Error: unexpected failures
  
- Include a `message` field in error responses
- Never expose database errors to clients; log them server-side

## 6. DATABASE RULES

### Naming Conventions

- **Tables**: snake_case, plural (users, spaces, accounts, transactions)
- **Columns**: snake_case (created_at, archived_at, initial_balance_cents)
- **Constraints**: Explicit and clear
  - `UNIQUE(space_id, account_id)` for Space-scoped uniqueness
  - Foreign keys: `REFERENCES users(id)` with explicit ON DELETE
  - Check constraints for monetary amounts: `CHECK(amount_cents > 0)`

### Money Storage

- All monetary amounts stored as INTEGER, in centavos
- Column names end with `_cents` (initial_balance_cents, amount_cents, limit_cents)
- Display layer converts: centavos → PHP formatted

### Timestamps

- `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP`
- `updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP` with trigger for updates
- `archived_at TIMESTAMPTZ` for soft deletes (nullable)

### Soft Deletes

- Use `archived_at` instead of hard deletes for accounts, categories, goals
- Transactions stay readable even if their linked account/category is archived
- Queries must explicitly filter: `WHERE archived_at IS NULL`

## 7. TYPESCRIPT & CODE STYLE

### General

- Use `strict` mode in tsconfig.json
- Prefer explicit types; avoid `any`
- Use interfaces for objects, types for unions/primitives
- Enums for fixed sets of values (AccountType, TransactionType, etc.)

### Naming

- **Variables/functions**: camelCase
- **Classes/interfaces**: PascalCase
- **Constants**: UPPER_SNAKE_CASE
- **Booleans**: `is*`, `has*`, `can*` prefixes (isLoading, hasError, canDelete)

### Imports

- Use ES6 `import`/`export`
- Group imports: standard library, third-party, local (separated by blank lines)

### Validation

- Use Zod for all schema validation
- Define schemas alongside the feature (e.g., auth.schema.ts)
- Schemas are single source of truth for shape; keep them DRY

## 8. UI RULES

### Color Palette (from UI-DESIGN.md)

```
Primary:          #16A34A (green)
Primary Hover:    #15803D
Primary Light:    #DCFCE7
Expense:          #DC2626 (red)
Income:           #16A34A (green)
Transfer:         #2563EB (blue)
Warning:          #D97706 (orange)
Text:             #17201B
Muted Text:       #6B746D
Border:           #E5E7EB
Background:       #F8FAF9
Surface:          #FFFFFF
```

### Component Guidelines

- Use **Inter** font only. No additional fonts.
- **Icons**: Use Circum Icons (react-icons/ci) only.
- **No gradients, emojis, heavy shadows, or extra colors.**
- Every data view has: loading state, empty state, error state (with Retry).
- Every form has: visible labels, inline errors, disabled loading state.
- Respect focus states; never rely on color alone.
- Responsive: 375px (mobile), 768px (tablet), 1440px (desktop) without horizontal scroll.

### Component Development

Before creating a new component, check if one already exists:

1. Reuse existing components
2. Create new ones only when necessary
3. Build in the component showcase for testing all states

## 9. TESTING STRATEGY

### Backend

- Jest + Supertest for HTTP tests
- Test authorization boundaries first
- Test business logic edge cases
- Test database constraints
- Minimum: happy path + authorization + validation

### Frontend

- Vitest + React Testing Library (or Playwright for E2E)
- Test user interactions, not implementation
- Test loading/error states
- Test form validation and submission

### Coverage Targets

- Authorization and security-critical paths: 100%
- Business logic: 80%+
- UI components: happy path + error states minimum

## 10. PERFORMANCE & SECURITY

### Performance

- Database queries: use indexes for frequently filtered columns
- Pagination for lists: default 20 items per page
- Lazy load non-critical UI components
- Reuse API responses with React Query caching

### Security

- Passwords: bcryptjs with salt rounds ≥ 10
- Sessions: HTTP-only, Secure, SameSite=Strict cookies
- CSRF protection: (via frameworks or token-based)
- Input validation on client and server
- Rate limiting: login/register (5 attempts/5 min), API endpoints (50 req/min)
- Never log passwords or sensitive data

## 11. OUT OF SCOPE (MVP)

- Social login, MFA, account recovery
- Bank integrations or imports
- OCR, AI features
- Recurring transactions
- Notifications, chat
- Approvals, complex permissions
- Expense splitting
- Investments, crypto
- Budget rollover

## 12. DECISION LOG

### Tech Stack Decisions (Confirmed)

- **Backend**: Express.js + Kysely (instead of Prisma)
  - Why: Kysely provides type-safe SQL for precise control over queries
  
- **Frontend**: Vite + React (instead of Next.js)
  - Why: Faster dev/build, simpler routing needs, React Query for server state
  
- **Database**: PostgreSQL
  - Why: ACID guarantees, JSON support, strong type system for numeric money
  
- **Validation**: Zod (client and server)
  - Why: Shared schemas, runtime validation, excellent error messages

---

**This document is the source of truth for PennyWise engineering.** Refer to it before each module. Update it if you discover a decision that needs codification.
