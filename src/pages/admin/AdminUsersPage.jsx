import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import FilterPanel from '../../components/FilterPanel';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

const EMPTY_USER = {
  id: '',
  fullName: '',
  email: '',
  phone: '+251 9',
  password: 'demo123',
  role: 'Passenger',
  status: 'Active',
  city: 'Addis Ababa',
};

export default function AdminUsersPage() {
  const { db, currentUser, saveUser, deleteUser } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.users.filter((u) => {
      const matchQ =
        !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchR = roleFilter === 'All' || u.role === roleFilter;
      return matchQ && matchR;
    });
  }, [db.users, search, roleFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Valid email is required.';
    if (!form.password.trim()) errs.password = 'Demo password is required.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    saveUser(form);
    showToast(form.id ? 'Demonstration user updated.' : 'Demonstration user created.', 'success');
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'User ID', sortable: true },
    {
      key: 'fullName',
      label: 'User',
      sortable: true,
      render: (u) => (
        <div>
          <div className="font-semibold">{u.fullName}</div>
          <div className="text-xs text-muted">{u.email}</div>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (u) => <StatusBadge status={u.role} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (u) => formatDate(u.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (u) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setForm({ ...u });
              setErrors({});
              setModalOpen(true);
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={u.id === currentUser?.id}
            title={u.id === currentUser?.id ? 'Cannot delete current session user' : 'Delete user'}
            onClick={() => setDeleteTarget(u)}
          >
            <Trash2 size={15} color={u.id === currentUser?.id ? '#cbd5e1' : 'var(--color-danger)'} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Users & Role Management"
      subtitle="Manage demonstration accounts and role permissions (Passenger, Operator, Driver, Admin)"
      actions={
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setForm(EMPTY_USER);
            setErrors({});
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add Demo Account
        </button>
      }
    >
      <div className="grid grid-4 mb-4">
        {db.roles.map((r) => (
          <div key={r.id} className="card">
            <div className="flex justify-between items-center mb-1">
              <StatusBadge status={r.name} />
              <span className="text-xs font-bold text-muted">
                {db.users.filter((u) => u.role === r.name).length} accounts
              </span>
            </div>
            <p className="text-xs text-muted mt-2">{r.description}</p>
          </div>
        ))}
      </div>

      <FilterPanel
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or email..."
        filters={[
          {
            name: 'role',
            label: 'Role',
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: 'All', label: 'All Roles' },
              ...db.roles.map((r) => ({ value: r.name, label: r.name })),
            ],
          },
        ]}
      />

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit Demo User (${form.id})` : 'Add Demo User'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="user-form" className="btn btn-primary">
              Save Account
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit} className="grid grid-2" style={{ gap: '0.9rem' }}>
          <FormInput
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            error={errors.fullName}
            required
          />
          <FormInput
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            error={errors.email}
            required
          />
          <FormInput
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <FormInput
            label="Demo Password"
            name="password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            error={errors.password}
            required
          />
          <FormInput
            label="Assigned Role"
            name="role"
            type="select"
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            options={db.roles.map((r) => ({ value: r.name, label: r.name }))}
          />
          <FormInput
            label="Account Status"
            name="status"
            type="select"
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteUser(deleteTarget.id);
          showToast(`Deleted demo user ${deleteTarget.fullName}.`, 'info');
        }}
        title="Delete Demo User"
        message={`Remove ${deleteTarget?.fullName} (${deleteTarget?.email}) from demonstration accounts?`}
        confirmLabel="Delete"
      />
    </DashboardLayout>
  );
}
