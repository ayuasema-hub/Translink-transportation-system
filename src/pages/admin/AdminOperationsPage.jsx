import React, { useMemo, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SearchBar from '../../components/SearchBar';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { getTripSeatSummary } from '../../services/transportLogic';

export default function AdminOperationsPage() {
  const { db } = useApp();
  const [tab, setTab] = useState('trips');
  const [search, setSearch] = useState('');

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);
  const driversById = useMemo(() => Object.fromEntries(db.drivers.map((d) => [d.id, d])), [db.drivers]);

  const q = search.toLowerCase();

  const tripRows = db.trips.filter((t) => {
    const r = routesById[t.routeId];
    return (
      !q ||
      t.id.toLowerCase().includes(q) ||
      r?.origin.toLowerCase().includes(q) ||
      r?.destination.toLowerCase().includes(q)
    );
  });

  const bookingRows = db.bookings.filter(
    (b) =>
      !q ||
      b.bookingReference.toLowerCase().includes(q) ||
      b.passengerName.toLowerCase().includes(q)
  );

  const paymentRows = db.payments.filter(
    (p) =>
      !q ||
      p.transactionRef.toLowerCase().includes(q) ||
      p.bookingReference.toLowerCase().includes(q) ||
      p.method.toLowerCase().includes(q)
  );

  const tripCols = [
    { key: 'id', label: 'Trip ID', sortable: true },
    {
      key: 'routeId',
      label: 'Route',
      render: (t) => {
        const r = routesById[t.routeId];
        return r ? `${r.origin} → ${r.destination}` : '—';
      },
    },
    {
      key: 'departureTime',
      label: 'Departure',
      sortable: true,
      render: (t) => formatDateTime(t.departureTime),
    },
    {
      key: 'arrivalTime',
      label: 'Arrival',
      render: (t) => formatDateTime(t.arrivalTime),
    },
    {
      key: 'vehicleId',
      label: 'Vehicle & Driver',
      render: (t) => (
        <div>
          <div className="text-sm font-semibold">{vehiclesById[t.vehicleId]?.model || '—'}</div>
          <div className="text-xs text-muted">{driversById[t.driverId]?.fullName || '—'}</div>
        </div>
      ),
    },
    {
      key: 'seats',
      label: 'Occupancy',
      render: (t) => {
        const s = getTripSeatSummary(t, db.vehicles, db.vehicleSeats, db.seatReservations);
        return `${s.bookedCount} / ${s.totalSeats} (${s.occupancyRate}%)`;
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
  ];

  const bookingCols = [
    { key: 'bookingReference', label: 'Booking Ref', sortable: true },
    { key: 'passengerName', label: 'Passenger', sortable: true },
    {
      key: 'tripType',
      label: 'Type',
      render: (b) => <StatusBadge status={b.tripType === 'round-trip' ? 'Round-Trip' : 'One-Way'} />,
    },
    { key: 'passengerCount', label: 'Pax' },
    {
      key: 'totalAmount',
      label: 'Total Fare',
      sortable: true,
      render: (b) => formatCurrency(b.totalAmount),
    },
    {
      key: 'status',
      label: 'Booking Status',
      render: (b) => <StatusBadge status={b.status} />,
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      render: (b) => <StatusBadge status={b.paymentStatus} />,
    },
    {
      key: 'createdAt',
      label: 'Booked At',
      render: (b) => formatDateTime(b.createdAt),
    },
  ];

  const paymentCols = [
    { key: 'transactionRef', label: 'Simulated Txn Ref', sortable: true },
    { key: 'bookingReference', label: 'Booking Ref', sortable: true },
    { key: 'method', label: 'Demo Method', sortable: true },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (p) => formatCurrency(p.amount),
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'paidAt',
      label: 'Timestamp',
      render: (p) => formatDateTime(p.paidAt),
    },
  ];

  return (
    <DashboardLayout
      title="Trips, Bookings & Payment Records"
      subtitle="System-wide visibility into scheduled trips, passenger bookings, and simulated payment logs"
    >
      <div className="card mb-4 flex justify-between items-center flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm ${tab === 'trips' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setTab('trips')}
          >
            All Trips ({db.trips.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'bookings' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setTab('bookings')}
          >
            All Bookings ({db.bookings.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'payments' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setTab('payments')}
          >
            Payment Records ({db.payments.length})
          </button>
        </div>

        <SearchBar value={search} onChange={setSearch} placeholder="Filter records..." />
      </div>

      {tab === 'trips' && <DataTable columns={tripCols} data={tripRows} />}
      {tab === 'bookings' && <DataTable columns={bookingCols} data={bookingRows} />}
      {tab === 'payments' && <DataTable columns={paymentCols} data={paymentRows} />}
    </DashboardLayout>
  );
}
