import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Trash2, Eye, Bus } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import FilterPanel from '../../components/FilterPanel';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import FormInput from '../../components/FormInput';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

const CATEGORIES = [
  'Standard Minibus',
  'Toyota Coaster',
  'Medium Bus',
  'Large Bus',
  'Luxury Coach',
];

const STATUSES = ['Operational', 'Under Maintenance', 'Out of Service'];

const EMPTY_VEHICLE = {
  id: '',
  plateNumber: '',
  model: '',
  category: 'Toyota Coaster',
  seatCount: 25,
  fuelConsumptionPer100Km: 18,
  estimatedOperatingCost: 5000,
  maintenanceCostEstimate: 1200,
  status: 'Operational',
  currentLocation: 'Addis Ababa',
  assignedDriverId: '',
};

export default function AdminVehiclesPage() {
  const { db, saveVehicle, deleteVehicle } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [detailVehicle, setDetailVehicle] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_VEHICLE);
  const [errors, setErrors] = useState({});

  const driversById = useMemo(
    () => Object.fromEntries(db.drivers.map((d) => [d.id, d])),
    [db.drivers]
  );

  const filtered = useMemo(() => {
    return db.vehicles.filter((v) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        v.plateNumber.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'All' || v.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [db.vehicles, search, categoryFilter, statusFilter]);

  const openAdd = () => {
    setForm(EMPTY_VEHICLE);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (veh) => {
    setForm({ ...veh });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.plateNumber.trim()) next.plateNumber = 'Plate number is required.';
    if (!form.model.trim()) next.model = 'Vehicle model is required.';
    if (Number(form.seatCount) < 4 || Number(form.seatCount) > 70) {
      next.seatCount = 'Seat count must be between 4 and 70.';
    }
    if (Number(form.estimatedOperatingCost) <= 0) {
      next.estimatedOperatingCost = 'Operating cost must be positive.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    saveVehicle({
      ...form,
      seatCount: Number(form.seatCount),
      fuelConsumptionPer100Km: Number(form.fuelConsumptionPer100Km),
      estimatedOperatingCost: Number(form.estimatedOperatingCost),
      maintenanceCostEstimate: Number(form.maintenanceCostEstimate),
    });
    showToast(form.id ? 'Vehicle updated successfully.' : 'New vehicle added to fleet.', 'success');
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Vehicle ID', sortable: true },
    {
      key: 'model',
      label: 'Vehicle & Plate',
      sortable: true,
      render: (v) => (
        <div>
          <div className="font-semibold">{v.model}</div>
          <div className="text-xs text-muted">{v.plateNumber}</div>
        </div>
      ),
    },
    { key: 'category', label: 'Category', sortable: true },
    {
      key: 'seatCount',
      label: 'Capacity',
      sortable: true,
      render: (v) => `${v.seatCount} seats`,
    },
    {
      key: 'estimatedOperatingCost',
      label: 'Op. Cost Est.',
      sortable: true,
      render: (v) => formatCurrency(v.estimatedOperatingCost),
    },
    {
      key: 'assignedDriverId',
      label: 'Assigned Driver',
      render: (v) => driversById[v.assignedDriverId]?.fullName || 'Unassigned',
    },
    { key: 'currentLocation', label: 'Location', sortable: true },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (v) => <StatusBadge status={v.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (v) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            title="View details"
            onClick={() => setDetailVehicle(v)}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            title="Edit vehicle"
            onClick={() => openEdit(v)}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            title="Delete vehicle"
            onClick={() => setDeleteTarget(v)}
          >
            <Trash2 size={15} color="var(--color-danger)" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Vehicle Fleet Management"
      subtitle="Add, edit, monitor maintenance status, and inspect capacity & operating costs"
      actions={
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
          <Plus size={16} />
          Add Vehicle
        </button>
      }
    >
      <FilterPanel
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by plate number, model, or ID..."
        filters={[
          {
            name: 'category',
            label: 'Filter by category',
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { value: 'All', label: 'All Categories' },
              ...CATEGORIES.map((c) => ({ value: c, label: c })),
            ],
          },
          {
            name: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'All', label: 'All Statuses' },
              ...STATUSES.map((s) => ({ value: s, label: s })),
            ],
          },
        ]}
      />

      <DataTable columns={columns} data={filtered} emptyMessage="No vehicles match your filters." />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit Vehicle (${form.id})` : 'Add New Vehicle'}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="vehicle-form" className="btn btn-primary">
              {form.id ? 'Save Changes' : 'Create Vehicle'}
            </button>
          </>
        }
      >
        <form id="vehicle-form" onSubmit={handleSubmit} className="grid grid-2" style={{ gap: '1rem' }}>
          <FormInput
            label="Plate Number"
            name="plateNumber"
            value={form.plateNumber}
            onChange={handleChange}
            error={errors.plateNumber}
            required
            placeholder="ET-3-A12345"
          />
          <FormInput
            label="Vehicle Model"
            name="model"
            value={form.model}
            onChange={handleChange}
            error={errors.model}
            required
            placeholder="e.g., Toyota Coaster 2024"
          />
          <FormInput
            label="Vehicle Category"
            name="category"
            type="select"
            value={form.category}
            onChange={handleChange}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <FormInput
            label="Number of Seats"
            name="seatCount"
            type="number"
            min={4}
            max={70}
            value={form.seatCount}
            onChange={handleChange}
            error={errors.seatCount}
            required
          />
          <FormInput
            label="Fuel Consumption (L / 100 km)"
            name="fuelConsumptionPer100Km"
            type="number"
            step="0.5"
            value={form.fuelConsumptionPer100Km}
            onChange={handleChange}
          />
          <FormInput
            label="Est. Trip Operating Cost (ETB)"
            name="estimatedOperatingCost"
            type="number"
            value={form.estimatedOperatingCost}
            onChange={handleChange}
            error={errors.estimatedOperatingCost}
            required
          />
          <FormInput
            label="Maintenance Cost Estimate (ETB)"
            name="maintenanceCostEstimate"
            type="number"
            value={form.maintenanceCostEstimate}
            onChange={handleChange}
          />
          <FormInput
            label="Operational Status"
            name="status"
            type="select"
            value={form.status}
            onChange={handleChange}
            options={STATUSES.map((s) => ({ value: s, label: s }))}
          />
          <FormInput
            label="Current Station Location"
            name="currentLocation"
            type="select"
            value={form.currentLocation}
            onChange={handleChange}
            options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
          />
          <FormInput
            label="Default Assigned Driver"
            name="assignedDriverId"
            type="select"
            value={form.assignedDriverId}
            onChange={handleChange}
            options={[
              { value: '', label: '— Unassigned —' },
              ...db.drivers.map((d) => ({ value: d.id, label: `${d.fullName} (${d.homeLocation})` })),
            ]}
          />
        </form>
      </Modal>

      {/* Vehicle Details Modal */}
      <Modal
        isOpen={Boolean(detailVehicle)}
        onClose={() => setDetailVehicle(null)}
        title="Vehicle Specification & Operational Profile"
        footer={
          <button type="button" className="btn btn-navy" onClick={() => setDetailVehicle(null)}>
            Close
          </button>
        }
      >
        {detailVehicle && (
          <div className="flex-col gap-4">
            <div
              style={{
                background: 'linear-gradient(135deg, #102a43 0%, #2563eb 100%)',
                color: '#ffffff',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div className="text-xs" style={{ opacity: 0.8 }}>{detailVehicle.id} • {detailVehicle.category}</div>
                <h3 style={{ color: '#ffffff', fontSize: '1.3rem', marginTop: '0.2rem' }}>{detailVehicle.model}</h3>
                <div className="text-sm mt-1">Plate: <strong>{detailVehicle.plateNumber}</strong></div>
              </div>
              <Bus size={44} color="#f2b544" />
            </div>

            <div className="grid grid-2" style={{ gap: '0.75rem' }}>
              <div className="card">
                <div className="text-xs text-muted">Seating Capacity</div>
                <div className="font-bold">{detailVehicle.seatCount} passenger seats</div>
              </div>
              <div className="card">
                <div className="text-xs text-muted">Status</div>
                <div className="mt-1"><StatusBadge status={detailVehicle.status} /></div>
              </div>
              <div className="card">
                <div className="text-xs text-muted">Fuel Estimate</div>
                <div className="font-bold">{detailVehicle.fuelConsumptionPer100Km} L / 100 km</div>
              </div>
              <div className="card">
                <div className="text-xs text-muted">Operating Cost Estimate</div>
                <div className="font-bold">{formatCurrency(detailVehicle.estimatedOperatingCost)}</div>
              </div>
              <div className="card">
                <div className="text-xs text-muted">Maintenance Estimate</div>
                <div className="font-bold">{formatCurrency(detailVehicle.maintenanceCostEstimate)}</div>
              </div>
              <div className="card">
                <div className="text-xs text-muted">Current Hub &amp; Driver</div>
                <div className="font-bold">
                  {detailVehicle.currentLocation} • {driversById[detailVehicle.assignedDriverId]?.fullName || 'Unassigned'}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteVehicle(deleteTarget.id);
          showToast(`Removed vehicle ${deleteTarget.plateNumber}.`, 'info');
        }}
        title="Remove Vehicle"
        message={`Are you sure you want to remove ${deleteTarget?.model} (${deleteTarget?.plateNumber}) from the fleet?`}
        confirmLabel="Remove Vehicle"
      />
    </DashboardLayout>
  );
}
