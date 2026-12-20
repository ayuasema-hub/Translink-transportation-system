import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import FormInput from '../../components/FormInput';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { register, db } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '+251 9',
    city: 'Addis Ababa',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 3) next.fullName = 'Enter your full name (at least 3 characters).';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.phone.trim().length < 9) next.phone = 'Enter a valid Ethiopian phone number.';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const res = register(form);
    if (!res.ok) {
      setServerError(res.error);
      return;
    }
    showToast('Demonstration passenger account created!', 'success');
    navigate('/passenger', { replace: true });
  };

  return (
    <PublicLayout>
      <div className="container" style={{ padding: '2.75rem 1.25rem', maxWidth: '540px' }}>
        <div className="card" style={{ padding: '1.75rem' }}>
          <div className="flex items-center gap-2 mb-2">
            <UserPlus size={20} color="var(--color-secondary)" />
            <h1 style={{ fontSize: '1.45rem' }}>Passenger Registration</h1>
          </div>
          <p className="text-sm text-muted mb-4">
            Create a demonstration passenger profile stored locally in your browser.
          </p>

          {serverError && (
            <div className="alert alert-danger mb-3">
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex-col gap-3">
            <FormInput
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              error={errors.fullName}
              required
              placeholder="e.g., Selamawit Tesfaye"
            />
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              required
              placeholder="selam@example.et"
            />
            <div className="grid grid-2" style={{ gap: '0.85rem' }}>
              <FormInput
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                error={errors.phone}
                required
              />
              <FormInput
                label="Home City"
                name="city"
                type="select"
                value={form.city}
                onChange={handleChange}
                options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
              />
            </div>
            <div className="grid grid-2" style={{ gap: '0.85rem' }}>
              <FormInput
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                required
              />
              <FormInput
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-full mt-2">
              Register Passenger Account
            </button>
          </form>

          <p className="text-sm text-muted mt-4" style={{ textAlign: 'center' }}>
            Already have a demo account?{' '}
            <Link to="/login" style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
