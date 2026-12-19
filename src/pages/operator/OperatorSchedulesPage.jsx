import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Users, Moon, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import FilterPanel from '../../components/FilterPanel';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import DateTimePicker from '../../components/DateTimePicker';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import {
  formatCurrency,
  formatDateTime,
  getDateTimeLocalValue,
  getDeparturePeriod,
  crossesMidnight,
} from '../../utils/formatters';
import {
  getTripSeatSummary,
  validateDriverAvailability,
  validateVehicleAvailability,
} from '../../services/transportLogic';

export default function OperatorSchedulesPage() {
  const { db, saveTrip } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [manifestTrip, setManifestTrip] = useState(null);
  const [formError, setFormError] = useState('');

  const defaultRoute = db.routes[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(22, 0, 0, 0);
  const defaultArrival = new Date(tomorrow.getTime() + (defaultRoute?.estimatedMinutes || 270) * 60000);
  const defaultDeadline = new Date(tomorrow.getTime() - 2 * 3600000);

  const [form, setForm] = useState({
    id: '',
    routeId: defaultRoute?.id || '',
    vehicleId: db.vehicles[0]?.id || '',
    driverId: db.drivers[0]?.id || '',
    departureTime: getDateTimeLocalValue(tomorrow.toISOString()),
    arrivalTime: getDateTimeLocalValue(defaultArrival.toISOString()),
    bookingDeadline: getDateTimeLocalValue(defaultDeadline.toISOString()),
    ticketPrice: defaultRoute?.basePrice || 450,
    direction: 'Outbound',
    status: 'Scheduled',
    notes: '',
  });

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);
  const driversById = useMemo(() => Object.fromEntries(db.drivers.map((d) => [d.id, d])), [db.drivers]);

  const filteredTrips = useMemo(() => {
    const q = search.toLowerCase();
    return db.trips.filter((t) => {
      const r = routesById[t.routeId];
      const v = vehiclesById[t.vehicleId];
      const period = getDeparturePeriod(t.departureTime);
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        r?.origin.toLowerCase().includes(q) ||
        r?.destination.toLowerCase().includes(q) ||
        v?.model.toLowerCase().includes(q);
      const matchPeriod = periodFilter === 'All' || period === periodFilter;
      return matchQ && matchPeriod;
    });
  }, [db.trips, routesById, vehiclesById, search, periodFilter]);

  const openCreate = () => {
    const r = db.routes[0];
    const dep = new Date();
    dep.setDate(dep.getDate() + 2);
    dep.setHours(8, 0, 0, 0);
    const arr = new Date(dep.getTime() + (r?.estimatedMinutes || 270) * 60000);
    const dl = new Date(dep.getTime() - 2 * 3600000);

    setForm({
      id: '',
      routeId: r?.id || '',
      vehicleId: db.vehicles[0]?.id || '',
      driverId: db.drivers[0]?.id || '',
      departureTime: getDateTimeLocalValue(dep.toISOString()),
      arrivalTime: getDateTimeLocalValue(arr.toISOString()),
      bookingDeadline: getDateTimeLocalValue(dl.toISOString()),
      ticketPrice: r?.basePrice || 450,
      direction: 'Outbound',
      status: 'Scheduled',
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (trip) => {
    setForm({
      ...trip,
      departureTime: getDateTimeLocalValue(trip.departureTime),
      arrivalTime: getDateTimeLocalValue(trip.arrivalTime),
      bookingDeadline: getDateTimeLocalValue(trip.bookingDeadline),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleRouteChange = (routeId) => {
    const r = routesById[routeId];
    if (!r) return;
    const dep = new Date(form.departureTime);
    const arr = !Number.isNaN(dep.getTime())
      ? getDateTimeLocalValue(new Date(dep.getTime() + r.estimatedMinutes * 60000).toISOString())
      : form.arrivalTime;
    setForm((prev) => ({
      ...prev,
      routeId,
      ticketPrice: r.basePrice,
      arrivalTime: arr,
    }));
  };

  // Live scheduling validation preview inside the modal
  const selectedRoute = routesById[form.routeId];
  const selectedVehicle = vehiclesById[form.vehicleId];
  const selectedDriver = driversById[form.driverId];

  const liveVehicleCheck = useMemo(() => {
    if (!form.departureTime || !form.arrivalTime || !selectedVehicle) return { valid: true };
    return validateVehicleAvailability({
      vehicle: selectedVehicle,
      departureTime: new Date(form.departureTime).toISOString(),
      arrivalTime: new Date(form.arrivalTime).toISOString(),
      originLocation: selectedRoute?.origin,
      trips: db.trips,
      routes: db.routes,
      ignoreTripId: form.id || null,
    });
  }, [form.departureTime, form.arrivalTime, form.id, selectedVehicle, selectedRoute, db.trips, db.routes]);

  const liveDriverCheck = useMemo(() => {
    if (!form.departureTime || !form.arrivalTime || !selectedDriver) return { valid: true };
    return validateDriverAvailability({
      driver: selectedDriver,
      departureTime: new Date(form.departureTime).toISOString(),
      arrivalTime: new Date(form.arrivalTime).toISOString(),
      trips: db.trips,
      ignoreTripId: form.id || null,
    });
  }, [form.departureTime, form.arrivalTime, form.id, selectedDriver, db.trips]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const res = saveTrip({
      ...form,
      departureTime: new Date(form.departureTime).toISOString(),
      arrivalTime: new Date(form.arrivalTime).toISOString(),
      bookingDeadline: new Date(form.bookingDeadline).toISOString(),
      ticketPrice: Number(form.ticketPrice),
    });
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    showToast(form.id ? `Updated trip ${form.id}.` : `Scheduled new trip ${res.tripId}.`, 'success');
    setModalOpen(false);
  };

  const manifestReservations = useMemo(() => {
    if (!manifestTrip) return [];
    return db.seatReservations.filter(
      (r) => r.tripId === manifestTrip.id && r.status !== 'Cancelled'
    );
  }, [db.seatReservations, manifestTrip]);

  const columns = [
    { key: 'id', label: 'Trip ID', sortable: true },
    {
      key: 'routeId',
      label: 'Route & Direction',
      render: (t) => {
        const r = routesById[t.routeId];
        return (
          <div>
            <div className="font-semibold">
              {r?.origin} → {r?.destination}
            </div>
            <div className="text-xs text-muted">{t.direction || 'Outbound'}</div>
          </div>
        );
      },
    },
    {
      key: 'departureTime',
      label: 'Schedule (Full Date-Time)',
      sortable: true,
      render: (t) => (
        <div>
          <div className="text-sm">{formatDateTime(t.departureTime)}</div>
          <div className="text-xs text-muted">Arr: {formatDateTime(t.arrivalTime)}</div>
          <div className="flex gap-1 mt-1">
            <StatusBadge status={getDeparturePeriod(t.departureTime)} />
            {crossesMidnight(t.departureTime, t.arrivalTime) && (
              <span className="badge badge-navy">
                <Moon size={11} /> +1 Day
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'bookingDeadline',
      label: 'Booking Deadline',
      render: (t) => formatDateTime(t.bookingDeadline),
    },
    {
      key: 'vehicleId',
      label: 'Vehicle & Driver',
      render: (t) => (
        <div>
          <div className="text-sm font-semibold">{vehiclesById[t.vehicleId]?.model}</div>
          <div className="text-xs text-muted">
            {vehiclesById[t.vehicleId]?.plateNumber} • {driversById[t.driverId]?.fullName}
          </div>
        </div>
      ),
    },
    {
      key: 'occupancy',
      label: 'Occupancy & Rev',
      render: (t) => {
        const s = getTripSeatSummary(t, db.vehicles, db.vehicleSeats, db.seatReservations);
        return (
          <div>
            <div className="font-semibold">
              {s.bookedCount}/{s.totalSeats} seats ({s.occupancyRate}%)
            </div>
            <div className="text-xs text-muted">
              Est. {formatCurrency(s.bookedCount * t.ticketPrice)}
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setManifestTrip(t)}
            title="View Passenger List"
          >
            <Users size={14} /> Manifest
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => openEdit(t)}
            title="Edit Schedule"
          >
            <Edit2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Trip & Departure Scheduling"
      subtitle="Create multiple day/night departures, configure booking deadlines, and validate vehicle/driver availability"
      actions={
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
          <Plus size={16} />
          Schedule New Trip
        </button>
      }
    >
      <FilterPanel
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search trip ID, city, or vehicle..."
        filters={[
          {
            name: 'period',
            label: 'Departure Period',
            value: periodFilter,
            onChange: setPeriodFilter,
            options: [
              { value: 'All', label: 'All Departure Periods' },
              { value: 'Morning', label: 'Morning (5 AM – 12 PM)' },
              { value: 'Afternoon', label: 'Afternoon (12 PM – 5 PM)' },
              { value: 'Evening', label: 'Evening (5 PM – 9 PM)' },
              { value: 'Night', label: 'Night / Midnight (9 PM – 5 AM)' },
            ],
          },
        ]}
      />

      <DataTable columns={columns} data={filteredTrips} />

      {/* Schedule Trip Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit Trip Schedule (${form.id})` : 'Create Scheduled Trip'}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="trip-form"
              className="btn btn-primary"
              disabled={!liveVehicleCheck.valid || !liveDriverCheck.valid}
            >
              {form.id ? 'Update Trip' : 'Confirm Schedule'}
            </button>
          </>
        }
      >
        <form id="trip-form" onSubmit={handleSubmit} className="flex-col gap-3">
          {formError && (
            <div className="alert alert-danger">
              <AlertCircle size={18} />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-2" style={{ gap: '0.9rem' }}>
            <FormInput
              label="Route"
              name="routeId"
              type="select"
              value={form.routeId}
              onChange={(e) => handleRouteChange(e.target.value)}
              options={db.routes.map((r) => ({
                value: r.id,
                label: `${r.origin} → ${r.destination} (${r.distanceKm} km)`,
              }))}
            />
            <FormInput
              label="Journey Direction"
              name="direction"
              type="select"
              value={form.direction}
              onChange={(e) => setForm((p) => ({ ...p, direction: e.target.value }))}
              options={[
                { value: 'Outbound', label: 'Outbound' },
                { value: 'Return', label: 'Return' },
              ]}
            />
            <DateTimePicker
              label="Departure Date & Time"
              name="departureTime"
              value={form.departureTime}
              onChange={(e) => setForm((p) => ({ ...p, departureTime: e.target.value }))}
              required
            />
            <DateTimePicker
              label="Arrival Date & Time"
              name="arrivalTime"
              value={form.arrivalTime}
              onChange={(e) => setForm((p) => ({ ...p, arrivalTime: e.target.value }))}
              hint="Supports midnight-crossing overnight arrivals"
              required
            />
            <DateTimePicker
              label="Configurable Booking Deadline"
              name="bookingDeadline"
              value={form.bookingDeadline}
              onChange={(e) => setForm((p) => ({ ...p, bookingDeadline: e.target.value }))}
              hint="Bookings automatically lock after this timestamp"
              required
            />
            <FormInput
              label="Ticket Price (ETB)"
              name="ticketPrice"
              type="number"
              value={form.ticketPrice}
              onChange={(e) => setForm((p) => ({ ...p, ticketPrice: e.target.value }))}
              required
            />
            <FormInput
              label="Assign Vehicle"
              name="vehicleId"
              type="select"
              value={form.vehicleId}
              onChange={(e) => setForm((p) => ({ ...p, vehicleId: e.target.value }))}
              options={db.vehicles.map((v) => ({
                value: v.id,
                label: `${v.model} (${v.plateNumber}, ${v.seatCount} seats — ${v.status})`,
              }))}
            />
            <FormInput
              label="Assign Driver"
              name="driverId"
              type="select"
              value={form.driverId}
              onChange={(e) => setForm((p) => ({ ...p, driverId: e.target.value }))}
              options={db.drivers.map((d) => ({
                value: d.id,
                label: `${d.fullName} (${d.homeLocation} — ${d.status})`,
              }))}
            />
            <FormInput
              label="Trip Status"
              name="status"
              type="select"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={[
                { value: 'Scheduled', label: 'Scheduled' },
                { value: 'Boarding', label: 'Boarding' },
                { value: 'Departed', label: 'Departed' },
                { value: 'In Transit', label: 'In Transit' },
                { value: 'Arrived', label: 'Arrived' },
                { value: 'Cancelled', label: 'Cancelled' },
              ]}
            />
            <FormInput
              label="Dispatch Notes"
              name="notes"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Optional stopovers or coach remarks"
            />
          </div>

          {/* Live Validation Status */}
          <div className="grid grid-2" style={{ gap: '0.75rem', marginTop: '0.5rem' }}>
            <div className={`alert ${liveVehicleCheck.valid ? 'alert-success' : 'alert-danger'}`}>
              <span className="text-xs">
                <strong>Vehicle Check:</strong> {liveVehicleCheck.reason}
              </span>
            </div>
            <div className={`alert ${liveDriverCheck.valid ? 'alert-success' : 'alert-danger'}`}>
              <span className="text-xs">
                <strong>Driver Check:</strong> {liveDriverCheck.reason}
              </span>
            </div>
          </div>
        </form>
      </Modal>

      {/* Passenger Manifest Modal */}
      <Modal
        isOpen={Boolean(manifestTrip)}
        onClose={() => setManifestTrip(null)}
        title={`Passenger Manifest — ${manifestTrip?.id || ''}`}
        footer={
          <button type="button" className="btn btn-navy" onClick={() => setManifestTrip(null)}>
            Close
          </button>
        }
      >
        {manifestTrip && (
          <div>
            <p className="text-sm text-muted mb-3">
              {routesById[manifestTrip.routeId]?.origin} →{' '}
              {routesById[manifestTrip.routeId]?.destination} •{' '}
              {formatDateTime(manifestTrip.departureTime)}
            </p>
            {manifestReservations.length === 0 ? (
              <p className="text-sm text-muted">No passengers booked on this departure yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Seat</th>
                      <th>Passenger Name</th>
                      <th>Booking ID</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {manifestReservations.map((r) => (
                      <tr key={r.id}>
                        <td className="font-bold">{r.seatNumber}</td>
                        <td>{r.passengerName}</td>
                        <td>{r.bookingId}</td>
                        <td>
                          <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
