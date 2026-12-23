# PennyWise Component Library Reference

## Component Hierarchy

```
Design System Components
├── Forms
│   ├── Button (3 variants, 3 sizes)
│   ├── Input (with label, hint, error)
│   └── Select (dropdown with options)
│
├── Data Display
│   ├── Card
│   ├── Badge (5 variants)
│   ├── ProgressBar (4 variants)
│   ├── Amount (formats centavos)
│   └── Skeleton (3 variants)
│
├── Feedback
│   ├── Toast (4 variants)
│   ├── Dialog (modal with focus trap)
│   ├── DropdownMenu
│   ├── EmptyState
│   └── ErrorState
│
└── Layout
    └── PageHeader
```

## Component Usage Examples

### Button
```tsx
<Button>Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="destructive">Delete</Button>
<Button isLoading>Loading</Button>
<Button size="sm">Small</Button>
```

### Input
```tsx
<Input 
  label="Email" 
  placeholder="you@example.com"
  hint="We'll never share your email"
  error={error ? "Invalid email" : undefined}
/>
```

### Amount
```tsx
<Amount centavos={123456} />  {/* ₱1,234.56 */}
<Amount centavos={50000} variant="income" size="large" />
<Amount centavos={-30000} variant="expense" />
```

### Dialog
```tsx
<Dialog isOpen={isOpen} onClose={() => setOpen(false)} title="Confirm">
  <p>Are you sure?</p>
  <Button onClick={confirm}>Yes</Button>
</Dialog>
```

### Badge
```tsx
<Badge>Default</Badge>
<Badge variant="income">Income</Badge>
<Badge variant="expense">Expense</Badge>
```

### ProgressBar
```tsx
<ProgressBar value={25} showLabel />
<ProgressBar value={80} variant="warning" />
<ProgressBar value={125} max={100} variant="expense" />
```

## Utility Functions

### Currency
```ts
formatCurrency(123456)      // ₱1,234.56
parseCurrency("₱1,234.56")  // 123456
```

### Date
```ts
formatDate(new Date())      // 2026-12-23 22:30:00
formatDateShort(date)       // Dec 23, 2026
formatDateLong(date)        // Tuesday, December 23, 2026
formatTime(date)            // 10:30 PM
```

## Design Tokens

### Colors
```
Primary:        #16A34A (green)
Primary Hover:  #15803D
Primary Light:  #DCFCE7
Expense:        #DC2626 (red)
Income:         #16A34A (green)
Transfer:       #2563EB (blue)
Warning:        #D97706 (orange)
Text:           #17201B
Muted Text:     #6B746D
Border:         #E5E7EB
Background:     #F8FAF9
Surface:        #FFFFFF
```

### Typography
```
Page Title:         28px, weight 600
Section Title:      20px, weight 600
Subsection Title:   16px, weight 600
Body:               14px, weight 400
Body Emphasis:      14px, weight 500
Secondary:          13px, weight 400
Caption:            12px, weight 400
Large Amount:       28px, weight 600
Standard Amount:    20px, weight 600
Small Amount:       14px, weight 500
```

### Spacing (8px grid)
```
xs:   4px
sm:   8px
md:   12px
lg:   16px
xl:   24px
2xl:  32px
3xl:  40px
4xl:  48px
```

### Border Radius
```
xs:  6px
sm:  8px
md:  12px
lg:  16px
```

## Accessibility

- ✅ All buttons and links keyboard accessible
- ✅ Focus states visible (2px ring)
- ✅ Dialog traps focus (ESC to close)
- ✅ Dropdown menu keyboard navigable
- ✅ Form labels associated with inputs
- ✅ Error messages programmatically related to inputs
- ✅ Color contrast meets WCAG AA standard
- ✅ No color-only information (icons + text)

## Responsive Breakpoints

- **Mobile**: 375px (full width)
- **Tablet**: 768px and up (md: prefix in Tailwind)
- **Desktop**: 1440px and up (lg: prefix)

## Component Discovery

View all components in action at `/app/showcase` (requires login)

## Testing

Currency formatting tests:
```bash
cd frontend
npm test -- format.test.ts
```

Build verification:
```bash
npm run build      # TypeScript + Vite
npm run lint       # ESLint
npm run typecheck  # TypeScript strict
```

---

**Last Updated**: 23 December 2026  
**All Components**: PRODUCTION READY  
