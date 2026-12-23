import { useState, useEffect } from 'react';
import { Button, Input, Card, PageHeader, ErrorState } from '../../../shared/components';
import { useAuthStore } from '../../auth/store/useAuthStore';
import apiClient from '../../../shared/api/apiClient';

function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Load user profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        if (user) {
          setName(user.name);
          setEmail(user.email);
        }
      } catch {
        setError('An error occurred while loading your profile');
      }
    };

    loadProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setIsSaving(true);

    try {
      // For now, we just update local state
      // In a full implementation, you'd have a PUT /users/profile endpoint
      if (user) {
        const accessToken = useAuthStore.getState().accessToken!;
        const refreshToken = useAuthStore.getState().refreshToken!;
        setAuth(
          {
            ...user,
            name,
          },
          accessToken,
          refreshToken,
        );
      }
      setIsEditing(false);
      setSuccessMessage('Profile updated successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setError('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to current values
    if (user) {
      setName(user.name);
    }
    setIsEditing(false);
  };

  if (!user) {
    return (
      <ErrorState
        title="Not Signed In"
        description="Please sign in to view your settings"
        action={{
          label: 'Sign In',
          onClick: () => window.location.href = '/login'
        }}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-lg">
      <PageHeader
        title="Settings"
        description="Manage your account information and preferences"
      />

      {/* Profile Section */}
      <Card>
        <div className="space-y-lg">
          <div className="border-b border-border pb-lg">
            <h3 className="text-section-title text-text">Profile Settings</h3>
            <p className="text-secondary text-text-muted mt-xs">
              Update your personal information
            </p>
          </div>

          {error && (
            <div className="p-md bg-expense/10 border border-expense/20 rounded-sm text-expense text-body">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="p-md bg-income/10 border border-income/20 rounded-sm text-income text-body">
              {successMessage}
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-lg">
              <Input
                label="Full Name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSaving}
                required
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                disabled
                hint="Email cannot be changed"
              />

              <div className="flex gap-md">
                <Button
                  type="submit"
                  isLoading={isSaving}
                  disabled={isSaving || name === user.name}
                >
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-lg">
              <div>
                <label className="block text-body-emphasis text-text-muted mb-sm">
                  Full Name
                </label>
                <p className="text-body text-text">{user.name}</p>
              </div>

              <div>
                <label className="block text-body-emphasis text-text-muted mb-sm">
                  Email Address
                </label>
                <p className="text-body text-text">{user.email}</p>
              </div>

              <div className="pt-md border-t border-border">
                <Button onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Account Section */}
      <Card>
        <div className="space-y-md">
          <div className="border-b border-border pb-lg">
            <h3 className="text-section-title text-text">Account</h3>
            <p className="text-secondary text-text-muted mt-xs">
              Security and account management
            </p>
          </div>
          
          <div>
            <p className="text-secondary text-text-muted mb-md">
              Sign out from this device to protect your account.
            </p>
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await apiClient('/auth/logout', { method: 'POST' });
                } catch (err) {
                  console.error('Logout error:', err);
                }
                clearAuth();
                window.location.href = '/login';
              }}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default SettingsPage;
