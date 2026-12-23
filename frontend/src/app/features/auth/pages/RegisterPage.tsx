import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input, Card } from '../../../shared/components';
import apiClient from '../../../shared/api/apiClient';
import { useAuthStore } from '../store/useAuthStore';
import type { BackendAuthResponse } from '../types';

function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient<BackendAuthResponse>('/auth/register', {
        method: 'POST',
        body: { name, email, password },
      });

      if (response.status === 'success' && response.data) {
        const { user, accessToken, refreshToken } = response.data;
        setAuth(
          {
            id: String(user.id),
            name: user.name,
            email: user.email,
          },
          accessToken,
          refreshToken,
        );
        navigate('/app');
      } else {
        setError(response.message || 'Registration failed. Please try again.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg px-sm md:px-0">
      <div className="w-full max-w-md space-y-lg">
        {/* Logo */}
        <div className="text-center">
          <h1 className="text-page-title text-primary font-bold">PennyWise</h1>
          <p className="text-secondary text-text-muted mt-sm">
            Personal & Shared Finance Tracker
          </p>
        </div>

        {/* Register Card */}
        <Card>
          <div className="space-y-lg">
            {error && (
              <div className="p-md bg-expense/10 border border-expense/20 rounded-sm text-expense text-body">
                {error}
              </div>
            )}

            <div>
              <h2 className="text-section-title text-text mb-md">Create Account</h2>
              <p className="text-secondary text-text-muted">
                Join PennyWise and start tracking your finances today.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-lg">
              <Input
                label="Full Name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
                hint="At least 8 characters"
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                required
              />

              <Button
                type="submit"
                isLoading={loading}
                disabled={
                  loading || !name || !email || !password || !confirmPassword
                }
                className="w-full"
              >
                Create Account
              </Button>
            </form>

            <div className="pt-md border-t border-border">
              <p className="text-secondary text-text-muted text-center">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-primary hover:text-primary-hover font-medium transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <p className="text-caption text-text-muted text-center">
          © 2026 PennyWise. Keep your finances in check.
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
