# Component Showcase Access Guide

## How to View All Components

After authentication (Module 2), navigate to:

```
http://localhost:5173/app/showcase
```

## What's Included in the Showcase

The showcase page demonstrates every component with multiple states:

### Forms Section
- Button (primary, secondary, destructive) with all sizes
- Button loading states
- Button disabled states
- Input with label, placeholder, hint, error
- Input disabled state
- Select dropdown
- Form validation examples

### Cards & Badges Section
- Card container variants
- Badge with all color variants (default, income, expense, transfer, warning)

### Progress Bars Section
- 25% progress
- 50% progress (income variant)
- 75% progress (expense variant)
- 100%+ progress (warning variant - over budget)

### Amount Formatting Section
- Small size amount (14px)
- Standard size amount (20px)
- Large size amount (28px)
- Income variant (green)
- Expense variant (red)
- Zero amount
- Negative amount

Examples:
```
Small Size: ₱1,234.56
Standard Size: ₱1,234.56
Large Size: ₱1,234.56
Income Variant: ₱500.00
Expense Variant: -₱300.00
Zero: ₱0.00
Negative: -₱500.00
```

### Loading States Section
- Text skeleton
- Circular skeleton (avatar)
- Rectangular skeleton (card)

### Empty & Error States
- EmptyState with action button
- ErrorState with retry button

### Interactive Components
- Dialog modal (focus trap, ESC to close)
- DropdownMenu with actions
- Toast notifications (success, error, warning)

## Styling Reference

All components use Tailwind CSS tokens defined in:
- `frontend/tailwind.config.js`

Colors available:
```
primary:        #16A34A (green)
primary-hover:  #15803D
primary-light:  #DCFCE7
income:         #16A34A (green)
expense:        #DC2626 (red)
transfer:       #2563EB (blue)
warning:        #D97706 (orange)
text:           #17201B
text-muted:     #6B746D
border:         #E5E7EB
background:     #F8FAF9
surface:        #FFFFFF
```

## Testing Components

The showcase is perfect for:
1. **Visual Testing**: Check all states and variants
2. **Keyboard Testing**: Tab through all interactive elements
3. **Accessibility Testing**: Verify focus states and contrast
4. **Responsive Testing**: Resize window to test 375px, 768px, 1440px breakpoints
5. **Interaction Testing**: Click buttons, open dialogs, test forms

## Component API Reference

Each component has a consistent API:

### Button
```tsx
<Button 
  variant="primary|secondary|destructive"  // default: primary
  size="sm|md|lg"                          // default: md
  isLoading={boolean}                      // default: false
  disabled={boolean}
  onClick={handler}
>
  Button Text
</Button>
```

### Input
```tsx
<Input
  label="Label"
  placeholder="Placeholder"
  hint="Optional hint text"
  error={errors.field ? "Error message" : undefined}
  value={value}
  onChange={handler}
  disabled={boolean}
/>
```

### Amount
```tsx
<Amount
  centavos={number}                        // Required
  size="small|standard|large"              // default: standard
  variant="default|income|expense"         // default: default
/>
```

### Dialog
```tsx
<Dialog
  isOpen={boolean}
  onClose={handler}
  title="Dialog Title"
>
  {children}
</Dialog>
```

## Finding Component Source Code

All components are in:
```
frontend/src/app/shared/components/
├── Button.tsx
├── Input.tsx
├── Select.tsx
├── Card.tsx
├── Badge.tsx
├── ProgressBar.tsx
├── Dialog.tsx
├── DropdownMenu.tsx
├── Toast.tsx
├── EmptyState.tsx
├── Skeleton.tsx
├── ErrorState.tsx
├── PageHeader.tsx
├── Amount.tsx
└── index.ts (exports all)
```

## Common Patterns

### Form with validation
```tsx
import { useState } from 'react';
import { Button, Input, Card } from '../shared/components';

export function MyForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!email.includes('@')) {
      setError('Invalid email');
      return;
    }
    // Submit form
  };

  return (
    <Card>
      <Input
        label="Email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError('');
        }}
        error={error}
        hint="We'll use this to sign you in"
      />
      <Button onClick={handleSubmit}>Sign Up</Button>
    </Card>
  );
}
```

### Amount display in transaction list
```tsx
import { Amount, Badge } from '../shared/components';

export function TransactionRow({ transaction }) {
  const isIncome = transaction.type === 'INCOME';
  
  return (
    <div className="flex items-center justify-between p-4">
      <span>{transaction.description}</span>
      <div className="flex gap-2 items-center">
        <Badge variant={isIncome ? 'income' : 'expense'}>
          {isIncome ? 'Income' : 'Expense'}
        </Badge>
        <Amount
          centavos={transaction.amount}
          variant={isIncome ? 'income' : 'expense'}
        />
      </div>
    </div>
  );
}
```

---

**Last Updated**: 23 December 2026  
**All Components**: PRODUCTION READY ✅  
**Showcase Route**: /app/showcase  
