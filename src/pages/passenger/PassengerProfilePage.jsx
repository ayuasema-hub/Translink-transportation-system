import React, { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import FormInput from '../../components/FormInput';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

export default function PassengerProfilePage() {
  const { currentUser, updateProfile, db } = useApp();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
    city: currentUser?.city || 'Addis Ababa',
    password: currentUser?.password || '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.fullName.trim().length < 3) {
      setError('Full name must be at least 3 characters.');
      return;
    }
    if (form.password.length < 6) {
      setError('Demo password must be at least 6 characters.');
      return;
    }
    setError('');
    updateProfile(currentUser.id, {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      city: form.city,
      password: form.password,
    });
    showToast('Profile details updated in demonstration storage.', 'success');
  };

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Update your demonstration contact details and home city"
    >
      <div className="card" style={{ maxWidth: '620px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">{currentUser?.fullName}</h2>
            <span className="text-xs text-muted">{currentUser?.email}</span>
          </div>
          <StatusBadge status={currentUser?.role} />
        </div>

        {error && (
          <div className="alert alert-danger mb-3">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-col gap-3">
          <FormInput
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            required
          />
          <FormInput
            label="Phone Number"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            required
          />
          <FormInput
            label="Home City"
            name="city"
            type="select"
            value={form.city}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
          />
          <FormInput
            label="Demo Password"
            name="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            required
          />
          <button type="submit" className="btn btn-primary mt-2" style={{ alignSelf: 'flex-start' }}>
            Save Profile Changes
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
