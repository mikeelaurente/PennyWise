# Quick Start Guide for Module 1 Testing

## Running the Project

### Frontend (Vite + React)
```bash
cd frontend
npm install          # Only needed first time
npm run dev          # Starts dev server on http://localhost:5173
npm run build        # Production build
npm run lint         # ESLint check
```

### Backend (Express)
```bash
cd backend
npm install          # Only needed first time
npm run dev          # Starts server on http://localhost:3000
npm run typecheck    # TypeScript check
npm run test         # Run tests
```

## Accessing the Component Showcase

1. Start the frontend dev server
2. Create an account or login (Module 2 needed for real auth)
3. Navigate to: `http://localhost:5173/app/showcase`

**What you'll see**:
- All 15 UI components in action
- Multiple states (loading, disabled, error, etc.)
- Interactive examples (dialog, dropdown, toast)
- Currency formatting examples
- Responsive layout demonstrations

## Component Import Examples

### From your component files:
```tsx
import { Button, Input, Select, Card, Badge } from '../shared/components';
import { formatCurrency, formatDate } from '../shared/utils';

// Use components
<Button onClick={handleClick}>Click me</Button>
<Input label="Email" placeholder="you@example.com" />
<Amount centavos={123456} />  // Displays: ₱1,234.56
```

## File Structure Reference

```
frontend/
├── src/
│   ├── app/
│   │   ├── shared/
│   │   │   ├── components/     ← All UI components here
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── [...14 more components...]
│   │   │   │   └── index.ts    ← Import from here
│   │   │   │
│   │   │   └── utils/          ← Utility functions
│   │   │       ├── format.ts   ← Currency, date formatting
│   │   │       ├── index.ts
│   │   │       └── __tests__/  ← Test files
│   │   │
│   │   ├── features/showcase/  ← Component showcase
│   │   │   └── pages/ShowcasePage.tsx
│   │   │
│   │   └── router/
│   │       └── index.tsx       ← Routes (includes /app/showcase)
│   │
│   └── [other folders...]
│
└── docs/
    ├── COMPONENT-REFERENCE.md  ← Component usage guide
    ├── MODULE-1-SUMMARY.md     ← What was built
    ├── CORE-FEATURES.md        ← Feature specs
    └── UI-DESIGN.md            ← Design system spec
```

## Common Tasks

### Add a new component
1. Create `frontend/src/app/shared/components/MyComponent.tsx`
2. Export it in `frontend/src/app/shared/components/index.ts`
3. Add an example to `ShowcasePage.tsx`

### Format currency in your component
```tsx
import { formatCurrency } from '../shared/utils';

// Convert centavos to display format
const display = formatCurrency(123456);  // "₱1,234.56"
```

### Use Amount component
```tsx
<Amount centavos={123456} />              {/* ₱1,234.56 */}
<Amount centavos={50000} variant="income" size="large" />
<Amount centavos={-30000} variant="expense" />
```

## Troubleshooting

### "Module not found" errors
- Run `npm install` in the affected directory
- Clear node_modules: `rm -r node_modules` (or `rmdir /s node_modules` on Windows)
- Run `npm install` again

### TypeScript errors
- Run `npm run typecheck` to see all issues
- Check the error message - it usually points to the problem
- Verify imports are using correct paths

### Component not showing in showcase
- Ensure it's exported from `shared/components/index.ts`
- Verify the import statement in ShowcasePage.tsx
- Check for typos in component name

### Build fails
- Run `npm run lint` to check for linting errors
- Run `npm run typecheck` for TypeScript issues
- Check the error message in the console

## Code Style

The project uses:
- **TypeScript strict mode** - No `any` types
- **Tailwind CSS** - No separate CSS files
- **Zod** - Schema validation (coming in Module 2)
- **React functional components** - No class components
- **Zustand** - State management (coming in Module 2)

## Next Steps

**Module 2 (Authentication & Profile)** builds on this foundation with:
- Login/Register pages
- Password hashing
- Session management
- Protected routes
- User profile

The UI components from Module 1 will be heavily used in Module 2.

---

**Last Updated**: 23 December 2026  
**Module Status**: Complete ✅  
**Build Status**: Passing ✅  
