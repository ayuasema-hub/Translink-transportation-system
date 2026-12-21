import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, ShieldAlert, KeyRound } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import FormInput from '../../components/FormInput';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { getRoleDashboardPath } from '../../components/Navbar';

const DEMO_ACCOUNTS = [
  { role: 'Passenger', email: 'passenger@translink.et', password: 'demo123', label: 'Abebe Kebede (Passenger)' },
  { role: 'Admin', email: 'admin@translink.et', password: 'demo123', label: 'Dawit Mekonnen (Admin)' },
  { role: 'Operator', email: 'operator@translink.et', password: 'demo123', label: 'Hanna Tesfaye (Operator)' },
  { role: 'Driver', email: 'driver@translink.et', password: 'demo123', label: 'Yohannes Girma (Driver)' },
];

export default function LoginPage() {
  const { login } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('passenger@translink.et');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast(`Signed in as ${res.user.fullName} (${res.user.role})`, 'success');
    const redirectTo = location.state?.from || getRoleDashboardPath(res.user.role);
    navigate(redirectTo, { replace: true });
  };

  const quickLogin = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    const res = login(acc.email, acc.password);
    if (res.ok) {
      showToast(`Signed in as ${res.user.fullName} (${res.user.role})`, 'success');
      navigate(getRoleDashboardPath(res.user.role), { replace: true });
    }
  };

  return (
    <PublicLayout>
      <div className="container" style={{ padding: '2.75rem 1.25rem', maxWidth: '880px' }}>
        <div className="grid grid-2" style={{ alignItems: 'start', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.75rem' }}>
            <div className="flex items-center gap-2 mb-2">
              <LogIn size={20} color="var(--color-secondary)" />
              <h1 style={{ fontSize: '1.45rem' }}>Demonstration Sign In</h1>
            </div>
            <p className="text-sm text-muted mb-4">
              Sign in with a demonstration role account to explore passenger booking, fleet administration, dispatch operations, or driver schedules.
            </p>

            <div className="alert alert-warning mb-4">
              <ShieldAlert size={18} style={{ flexShrink: 0 }} />
              <span className="text-xs">
                <strong>Frontend Simulation Notice:</strong> Authentication uses local browser storage for academic demonstration only—not production security.
              </span>
            </div>

            {error && (
              <div className="alert alert-danger mb-3">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex-col gap-3">
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@translink.et"
              />
              <FormInput
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter demo password"
              />
              <button type="submit" className="btn btn-primary w-full mt-2">
                Sign In to Portal
              </button>
            </form>

            <p className="text-sm text-muted mt-4" style={{ textAlign: 'center' }}>
              New passenger?{' '}
              <Link to="/register" style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>
                Create a demonstration account
              </Link>
            </p>
          </div>

          <div className="card" style={{ padding: '1.75rem' }}>
            <div className="flex items-center gap-2 mb-2">
              <KeyRound size={20} color="var(--color-accent)" />
              <h2 style={{ fontSize: '1.2rem' }}>Quick Role Switcher (Demo)</h2>
            </div>
            <p className="text-sm text-muted mb-4">
              Click any demonstration role below to sign in immediately with sample data:
            </p>

            <div className="flex-col gap-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.role}
                  style={{
                    border: '1px solid var(--color-border-light)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.85rem 1rem',
                    background: 'var(--color-surface-alt)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div className="font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>
                      {acc.label}
                    </div>
                    <div className="text-xs text-muted">
                      {acc.email} / <code>{acc.password}</code>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-navy btn-sm"
                    onClick={() => quickLogin(acc)}
                  >
                    Enter {acc.role}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
