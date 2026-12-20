import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import FilterPanel from '../../components/FilterPanel';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import FormInput from '../../components/FormInput';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

const EMPTY_DRIVER = {
  id: '',
  fullName: '',
  licenseNumber: '',
  phone: '+251 9',
  experienceYears: 5,
  homeLocation: 'Addis Ababa',
  status: 'Available',
  maxDailyHours: 10,
};

export default function AdminDriversPage() {
  const { db, saveDriver, deleteDriver } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_DRIVER);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.drivers.filter((d) => {
      const matchQ =
        !q ||
        d.fullName.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q) ||
        d.homeLocation.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || d.status === statusFilter;
      return matchQ && matchS;
    });
  }, [db.drivers, search, statusFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Driver name is required.';
    if (!form.licenseNumber.trim()) next.licenseNumber = 'License number is required.';
    if (!form.phone.trim()) next.phone = 'Phone number is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    saveDriver({
      ...form,
      experienceYears: Number(form.experienceYears),
      maxDailyHours: Number(form.maxDailyHours),
    });
    showToast(form.id ? 'Driver updated.' : 'Driver added to roster.', 'success');
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Driver ID', sortable: true },
    { key: 'fullName', label: 'Full Name', sortable: true },
    { key: 'licenseNumber', label: 'License No.' },
    { key: 'phone', label: 'Phone' },
    { key: 'homeLocation', label: 'Home Hub', sortable: true },
    {
      key: 'experienceYears',
      label: 'Experience',
      sortable: true,
      render: (d) => `${d.experienceYears} yrs`,
    },
    {
      key: 'maxDailyHours',
      label: 'Max Daily Hrs',
      render: (d) => `${d.maxDailyHours || 10} hrs`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (d) => <StatusBadge status={d.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (d) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setForm({ ...d });
              setErrors({});
              setModalOpen(true);
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setDeleteTarget(d)}
          >
            <Trash2 size={15} color="var(--color-danger)" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Driver Management"
      subtitle="Manage licensed intercity drivers, home hubs, daily duty limits, and availability"
      actions={
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setForm(EMPTY_DRIVER);
            setErrors({});
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add Driver
        </button>
      }
    >
      <FilterPanel
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search driver name, license, or hub..."
        filters={[
          {
            name: 'status',
            label: 'Driver Status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'Available', label: 'Available' },
              { value: 'On Duty', label: 'On Duty' },
              { value: 'On Leave', label: 'On Leave' },
            ],
          },
        ]}
      />

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit Driver (${form.id})` : 'Add New Driver'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="driver-form" className="btn btn-primary">
              Save Driver
            </button>
          </>
        }
      >
        <form id="driver-form" onSubmit={handleSubmit} className="grid grid-2" style={{ gap: '0.9rem' }}>
          <FormInput
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            error={errors.fullName}
            required
          />
          <FormInput
            label="License Number"
            name="licenseNumber"
            value={form.licenseNumber}
            onChange={(e) => setForm((p) => ({ ...p, licenseNumber: e.target.value }))}
            error={errors.licenseNumber}
            required
          />
          <FormInput
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            error={errors.phone}
            required
          />
          <FormInput
            label="Home Hub"
            name="homeLocation"
            type="select"
            value={form.homeLocation}
            onChange={(e) => setForm((p) => ({ ...p, homeLocation: e.target.value }))}
            options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
          />
          <FormInput
            label="Experience (Years)"
            name="experienceYears"
            type="number"
            min={1}
            max={40}
            value={form.experienceYears}
            onChange={(e) => setForm((p) => ({ ...p, experienceYears: e.target.value }))}
          />
          <FormInput
            label="Max Daily Driving Hours"
            name="maxDailyHours"
            type="number"
            min={4}
            max={14}
            value={form.maxDailyHours}
            onChange={(e) => setForm((p) => ({ ...p, maxDailyHours: e.target.value }))}
          />
          <FormInput
            label="Status"
            name="status"
            type="select"
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            options={[
              { value: 'Available', label: 'Available' },
              { value: 'On Duty', label: 'On Duty' },
              { value: 'On Leave', label: 'On Leave' },
            ]}
          />
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteDriver(deleteTarget.id);
          showToast(`Removed driver ${deleteTarget.fullName}.`, 'info');
        }}
        title="Remove Driver"
        message={`Remove ${deleteTarget?.fullName} (${deleteTarget?.licenseNumber}) from the driver roster?`}
        confirmLabel="Remove"
      />
    </DashboardLayout>
  );
}
