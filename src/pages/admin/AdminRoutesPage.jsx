import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Trash2, MapPin, Route } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import SearchBar from '../../components/SearchBar';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDuration } from '../../utils/formatters';

const EMPTY_ROUTE = {
  id: '',
  origin: 'Addis Ababa',
  originTerminal: 'Kaliti Terminal',
  destination: 'Hawassa',
  destinationTerminal: 'Hawassa Central Bus Terminal',
  boardingPointsText: 'Kaliti Terminal, Bole, Meskel Square',
  distanceKm: 275,
  estimatedMinutes: 270,
  basePrice: 450,
  status: 'Active',
};

const EMPTY_LOC = {
  id: '',
  name: '',
  region: '',
  terminal: '',
  terminalsText: '',
  status: 'Active',
};

export default function AdminRoutesPage() {
  const { db, saveRoute, deleteRoute, saveLocation, deleteLocation } = useApp();
  const { showToast } = useToast();

  const [tab, setTab] = useState('routes');
  const [search, setSearch] = useState('');

  const [routeModal, setRouteModal] = useState(false);
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);
  const [routeErr, setRouteErr] = useState({});

  const [locModal, setLocModal] = useState(false);
  const [locForm, setLocForm] = useState(EMPTY_LOC);
  const [locErr, setLocErr] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredRoutes = useMemo(() => {
    const q = search.toLowerCase();
    return db.routes.filter(
      (r) =>
        !q ||
        r.origin.toLowerCase().includes(q) ||
        r.destination.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }, [db.routes, search]);

  const filteredLocations = useMemo(() => {
    const q = search.toLowerCase();
    return db.locations.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.terminal.toLowerCase().includes(q)
    );
  }, [db.locations, search]);

  const submitRoute = (e) => {
    e.preventDefault();
    const errs = {};
    if (routeForm.origin === routeForm.destination) {
      errs.destination = 'Destination must be different from origin.';
    }
    if (Number(routeForm.distanceKm) <= 0) errs.distanceKm = 'Distance must be positive.';
    if (Number(routeForm.estimatedMinutes) <= 0) errs.estimatedMinutes = 'Duration must be positive.';
    if (Number(routeForm.basePrice) <= 0) errs.basePrice = 'Base ticket price must be positive.';
    setRouteErr(errs);
    if (Object.keys(errs).length > 0) return;

    const boardingPoints = (routeForm.boardingPointsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    saveRoute({
      id: routeForm.id,
      origin: routeForm.origin,
      originTerminal: routeForm.originTerminal?.trim() || boardingPoints[0] || routeForm.origin,
      destination: routeForm.destination,
      destinationTerminal: routeForm.destinationTerminal?.trim() || routeForm.destination,
      boardingPoints: boardingPoints.length > 0 ? boardingPoints : [routeForm.originTerminal || routeForm.origin],
      distanceKm: Number(routeForm.distanceKm),
      estimatedMinutes: Number(routeForm.estimatedMinutes),
      basePrice: Number(routeForm.basePrice),
      status: routeForm.status,
    });
    showToast(routeForm.id ? 'Route updated.' : 'New route created.', 'success');
    setRouteModal(false);
  };

  const submitLoc = (e) => {
    e.preventDefault();
    const errs = {};
    if (!locForm.name.trim()) errs.name = 'City name is required.';
    if (!locForm.region.trim()) errs.region = 'Region is required.';
    if (!locForm.terminal.trim()) errs.terminal = 'Terminal name is required.';
    setLocErr(errs);
    if (Object.keys(errs).length > 0) return;

    const terminals = (locForm.terminalsText || locForm.terminal)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    saveLocation({
      id: locForm.id,
      name: locForm.name.trim(),
      region: locForm.region.trim(),
      terminal: locForm.terminal.trim(),
      terminals,
      status: locForm.status,
    });
    showToast(locForm.id ? 'Location updated.' : 'New location added.', 'success');
    setLocModal(false);
  };

  const routeColumns = [
    { key: 'id', label: 'Route ID', sortable: true },
    {
      key: 'corridor',
      label: 'Corridor & Specific Terminals',
      render: (r) => (
        <div>
          <div className="font-semibold">
            {r.origin} → {r.destination}
          </div>
          <div className="text-xs text-muted">
            {r.originTerminal || r.origin} → {r.destinationTerminal || r.destination}
          </div>
        </div>
      ),
    },
    {
      key: 'distanceKm',
      label: 'Distance',
      sortable: true,
      render: (r) => `${r.distanceKm} km`,
    },
    {
      key: 'estimatedMinutes',
      label: 'Est. Duration',
      sortable: true,
      render: (r) => formatDuration(r.estimatedMinutes),
    },
    {
      key: 'basePrice',
      label: 'Ticket Price',
      sortable: true,
      render: (r) => formatCurrency(r.basePrice),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setRouteForm({
                ...r,
                boardingPointsText: (r.boardingPoints || [r.originTerminal]).filter(Boolean).join(', '),
              });
              setRouteErr({});
              setRouteModal(true);
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setDeleteTarget({ type: 'route', item: r })}
          >
            <Trash2 size={15} color="var(--color-danger)" />
          </button>
        </div>
      ),
    },
  ];

  const locationColumns = [
    { key: 'id', label: 'Location ID', sortable: true },
    { key: 'name', label: 'City Name', sortable: true },
    { key: 'region', label: 'Region', sortable: true },
    { key: 'terminal', label: 'Primary Bus Terminal' },
    {
      key: 'status',
      label: 'Status',
      render: (l) => <StatusBadge status={l.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (l) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setLocForm({
                ...l,
                terminalsText: (l.terminals || [l.terminal]).filter(Boolean).join(', '),
              });
              setLocErr({});
              setLocModal(true);
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setDeleteTarget({ type: 'location', item: l })}
          >
            <Trash2 size={15} color="var(--color-danger)" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Locations & Route Management"
      subtitle="Manage Ethiopian cities, bus terminals, intercity route distances, durations, and ticket fares"
      actions={
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setLocForm(EMPTY_LOC);
              setLocErr({});
              setLocModal(true);
            }}
          >
            <MapPin size={15} />
            Add Location
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setRouteForm(EMPTY_ROUTE);
              setRouteErr({});
              setRouteModal(true);
            }}
          >
            <Plus size={15} />
            Create Route
          </button>
        </div>
      }
    >
      <div className="card mb-4 flex justify-between items-center flex-wrap gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            className={`btn btn-sm ${tab === 'routes' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setTab('routes')}
          >
            <Route size={15} /> Routes ({db.routes.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'locations' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setTab('locations')}
          >
            <MapPin size={15} /> Locations ({db.locations.length})
          </button>
        </div>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={tab === 'routes' ? 'Search route origin or destination...' : 'Search city, region, or terminal...'}
        />
      </div>

      {tab === 'routes' ? (
        <DataTable columns={routeColumns} data={filteredRoutes} />
      ) : (
        <DataTable columns={locationColumns} data={filteredLocations} />
      )}

      {/* Route Modal */}
      <Modal
        isOpen={routeModal}
        onClose={() => setRouteModal(false)}
        title={routeForm.id ? `Edit Route (${routeForm.id})` : 'Create Intercity Route'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setRouteModal(false)}>
              Cancel
            </button>
            <button type="submit" form="route-form" className="btn btn-primary">
              Save Route
            </button>
          </>
        }
      >
        <form id="route-form" onSubmit={submitRoute} className="grid grid-2" style={{ gap: '0.9rem' }}>
          <FormInput
            label="Origin City"
            name="origin"
            type="select"
            value={routeForm.origin}
            onChange={(e) => {
              const city = db.locations.find((l) => l.name === e.target.value);
              setRouteForm((p) => ({
                ...p,
                origin: e.target.value,
                originTerminal: city?.terminals?.[0] || city?.terminal || '',
              }));
            }}
            options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
          />
          <FormInput
            label="Destination City"
            name="destination"
            type="select"
            value={routeForm.destination}
            onChange={(e) => {
              const city = db.locations.find((l) => l.name === e.target.value);
              setRouteForm((p) => ({
                ...p,
                destination: e.target.value,
                destinationTerminal: city?.terminals?.[0] || city?.terminal || '',
              }));
            }}
            error={routeErr.destination}
            options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
          />
          <FormInput
            label="Specific Origin Terminal"
            name="originTerminal"
            value={routeForm.originTerminal || ''}
            onChange={(e) => setRouteForm((p) => ({ ...p, originTerminal: e.target.value }))}
            placeholder="e.g., Megenagna, Bole, Autobus Tera, Merkato"
          />
          <FormInput
            label="Specific Destination Terminal"
            name="destinationTerminal"
            value={routeForm.destinationTerminal || ''}
            onChange={(e) => setRouteForm((p) => ({ ...p, destinationTerminal: e.target.value }))}
            placeholder="e.g., Tana Terminal, Piazza (Bahir Dar)"
          />
          <div style={{ gridColumn: '1 / -1' }}>
            <FormInput
              label="Available Boarding Points (comma-separated)"
              name="boardingPointsText"
              value={routeForm.boardingPointsText || ''}
              onChange={(e) => setRouteForm((p) => ({ ...p, boardingPointsText: e.target.value }))}
              placeholder="e.g., Autobus Tera, Merkato, Megenagna"
            />
          </div>
          <FormInput
            label="Distance (km)"
            name="distanceKm"
            type="number"
            value={routeForm.distanceKm}
            onChange={(e) => setRouteForm((p) => ({ ...p, distanceKm: e.target.value }))}
            error={routeErr.distanceKm}
            required
          />
          <FormInput
            label="Est. Journey Duration (Minutes)"
            name="estimatedMinutes"
            type="number"
            value={routeForm.estimatedMinutes}
            onChange={(e) => setRouteForm((p) => ({ ...p, estimatedMinutes: e.target.value }))}
            error={routeErr.estimatedMinutes}
            required
          />
          <FormInput
            label="Ticket Price (ETB)"
            name="basePrice"
            type="number"
            value={routeForm.basePrice}
            onChange={(e) => setRouteForm((p) => ({ ...p, basePrice: e.target.value }))}
            error={routeErr.basePrice}
            required
          />
          <FormInput
            label="Status"
            name="status"
            type="select"
            value={routeForm.status}
            onChange={(e) => setRouteForm((p) => ({ ...p, status: e.target.value }))}
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
        </form>
      </Modal>

      {/* Location Modal */}
      <Modal
        isOpen={locModal}
        onClose={() => setLocModal(false)}
        title={locForm.id ? `Edit Location (${locForm.id})` : 'Add Location / Terminal'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setLocModal(false)}>
              Cancel
            </button>
            <button type="submit" form="loc-form" className="btn btn-primary">
              Save Location
            </button>
          </>
        }
      >
        <form id="loc-form" onSubmit={submitLoc} className="flex-col gap-3">
          <FormInput
            label="City Name"
            name="name"
            value={locForm.name}
            onChange={(e) => setLocForm((p) => ({ ...p, name: e.target.value }))}
            error={locErr.name}
            required
            placeholder="e.g., Gondar"
          />
          <FormInput
            label="Region"
            name="region"
            value={locForm.region}
            onChange={(e) => setLocForm((p) => ({ ...p, region: e.target.value }))}
            error={locErr.region}
            required
            placeholder="e.g., Amhara"
          />
          <FormInput
            label="Main Terminal Summary"
            name="terminal"
            value={locForm.terminal}
            onChange={(e) => setLocForm((p) => ({ ...p, terminal: e.target.value }))}
            error={locErr.terminal}
            required
          />
          <FormInput
            label="Specific Stations / Terminals (comma-separated)"
            name="terminalsText"
            value={locForm.terminalsText || ''}
            onChange={(e) => setLocForm((p) => ({ ...p, terminalsText: e.target.value }))}
            placeholder="e.g., Megenagna, Bole, Autobus Tera, Merkato"
          />
          <FormInput
            label="Status"
            name="status"
            type="select"
            value={locForm.status}
            onChange={(e) => setLocForm((p) => ({ ...p, status: e.target.value }))}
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
          if (deleteTarget.type === 'route') {
            deleteRoute(deleteTarget.item.id);
            showToast('Route deleted.', 'info');
          } else {
            deleteLocation(deleteTarget.item.id);
            showToast('Location deleted.', 'info');
          }
        }}
        title="Confirm Removal"
        message={
          deleteTarget?.type === 'route'
            ? `Delete route ${deleteTarget?.item?.origin} → ${deleteTarget?.item?.destination}?`
            : `Delete location ${deleteTarget?.item?.name}?`
        }
        confirmLabel="Delete"
      />
    </DashboardLayout>
  );
}
