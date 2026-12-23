import { useState } from 'react';
import {
  Button,
  Input,
  Select,
  Card,
  Badge,
  ProgressBar,
  Dialog,
  DropdownMenu,
  Toast,
  EmptyState,
  Skeleton,
  ErrorState,
  PageHeader,
  Amount,
} from '../../../shared/components';

export default function ShowcasePage() {
  const [showDialog, setShowDialog] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [inputValue, setInputValue] = useState('');

  return (
    <div className="space-y-3xl pb-3xl">
      <PageHeader
        title="Component Showcase"
        description="Development-only page showing all PennyWise components and their states"
      />

      {/* Buttons */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Buttons</h2>
        <div className="space-y-md">
          <div className="space-y-sm">
            <p className="text-body-emphasis text-text">Primary</p>
            <div className="flex flex-wrap gap-sm">
              <Button>Default</Button>
              <Button disabled>Disabled</Button>
              <Button isLoading>Loading</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
            </div>
          </div>

          <div className="space-y-sm">
            <p className="text-body-emphasis text-text">Secondary</p>
            <div className="flex flex-wrap gap-sm">
              <Button variant="secondary">Default</Button>
              <Button variant="secondary" disabled>
                Disabled
              </Button>
              <Button variant="secondary" size="sm">
                Small
              </Button>
            </div>
          </div>

          <div className="space-y-sm">
            <p className="text-body-emphasis text-text">Destructive</p>
            <div className="flex flex-wrap gap-sm">
              <Button variant="destructive">Delete</Button>
              <Button variant="destructive" disabled>
                Disabled
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Input & Select */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Forms</h2>
        <div className="space-y-lg max-w-md">
          <Input
            label="Standard Input"
            placeholder="Enter text..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <Input
            label="With Hint"
            placeholder="This field has a hint"
            hint="This is a helpful hint"
          />

          <Input
            label="With Error"
            placeholder="This field has an error"
            error="This is an error message"
          />

          <Input label="Disabled" placeholder="Disabled input" disabled />

          <Select
            label="Choose an option"
            options={[
              { value: 'option1', label: 'Option 1' },
              { value: 'option2', label: 'Option 2' },
              { value: 'option3', label: 'Option 3' },
            ]}
          />
        </div>
      </Card>

      {/* Cards & Badges */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Cards & Badges</h2>
        <div className="space-y-lg">
          <div>
            <p className="text-body-emphasis text-text mb-sm">Card Variants</p>
            <Card>
              <p className="text-body text-text">This is a card with content</p>
            </Card>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">Badge Variants</p>
            <div className="flex flex-wrap gap-sm">
              <Badge>Default</Badge>
              <Badge variant="income">Income</Badge>
              <Badge variant="expense">Expense</Badge>
              <Badge variant="transfer">Transfer</Badge>
              <Badge variant="warning">Warning</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Progress Bars */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Progress Bars</h2>
        <div className="space-y-lg max-w-md">
          <div>
            <p className="text-body-emphasis text-text mb-sm">25% Progress</p>
            <ProgressBar value={25} showLabel />
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              50% Progress (Income)
            </p>
            <ProgressBar value={50} variant="income" showLabel />
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              75% Progress (Expense)
            </p>
            <ProgressBar value={75} variant="expense" showLabel />
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              100%+ Progress (Warning)
            </p>
            <ProgressBar value={125} max={100} variant="warning" showLabel />
          </div>
        </div>
      </Card>

      {/* Amount Component */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Amount Formatting</h2>
        <div className="space-y-lg">
          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Small Size: <Amount centavos={123456} size="small" />
            </p>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Standard Size: <Amount centavos={123456} size="standard" />
            </p>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Large Size: <Amount centavos={123456} size="large" />
            </p>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Income Variant: (
              <Amount centavos={50000} variant="income" />)
            </p>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Expense Variant: (
              <Amount centavos={-30000} variant="expense" />)
            </p>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Zero: <Amount centavos={0} />
            </p>
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Negative: <Amount centavos={-50000} />
            </p>
          </div>
        </div>
      </Card>

      {/* Skeletons */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Skeletons</h2>
        <div className="space-y-lg">
          <div>
            <p className="text-body-emphasis text-text mb-sm">Text Skeleton</p>
            <Skeleton variant="text" />
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Circular Skeleton
            </p>
            <Skeleton variant="circular" width={48} height={48} />
          </div>

          <div>
            <p className="text-body-emphasis text-text mb-sm">
              Rectangular Skeleton
            </p>
            <Skeleton variant="rectangular" height={100} />
          </div>
        </div>
      </Card>

      {/* Empty & Error States */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">States</h2>
        <div className="space-y-lg">
          <EmptyState
            title="No items found"
            description="Create your first item to get started"
            action={{ label: 'Create Item', onClick: () => {} }}
          />

          <ErrorState
            title="Something went wrong"
            description="Please try again or contact support"
            action={{ label: 'Retry', onClick: () => {} }}
          />
        </div>
      </Card>

      {/* Dialog & Dropdown */}
      <Card>
        <h2 className="text-section-title text-text mb-lg">Interactive</h2>
        <div className="space-y-lg">
          <div>
            <Button onClick={() => setShowDialog(true)}>Open Dialog</Button>
          </div>

          <DropdownMenu
            trigger={<Button variant="secondary">Menu</Button>}
            items={[
              { label: 'Edit', onClick: () => console.log('Edit clicked') },
              { label: 'View', onClick: () => console.log('View clicked') },
              {
                label: 'Delete',
                variant: 'destructive',
                onClick: () => console.log('Delete clicked'),
              },
            ]}
          />
        </div>
      </Card>

      {/* Dialog */}
      <Dialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        title="Sample Dialog"
      >
        <p className="text-body text-text mb-lg">
          This is a dialog with focus trap and keyboard support. Press ESC to close.
        </p>
        <div className="flex gap-sm justify-end">
          <Button
            variant="secondary"
            onClick={() => setShowDialog(false)}
          >
            Cancel
          </Button>
          <Button onClick={() => { setShowDialog(false); setShowToast(true); }}>
            Confirm
          </Button>
        </div>
      </Dialog>

      {/* Toast */}
      {showToast && (
        <Toast
          message="Action confirmed!"
          variant="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
