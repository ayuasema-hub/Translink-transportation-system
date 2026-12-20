import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Plus } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import BookingCard from '../../components/BookingCard';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import SearchBar from '../../components/SearchBar';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { evaluateCancellationPolicy } from '../../services/transportLogic';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function PassengerBookingsPage() {
  const { db, currentUser, cancelBooking } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const tripsById = useMemo(() => Object.fromEntries(db.trips.map((t) => [t.id, t])), [db.trips]);
  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);

  const myBookings = useMemo(() => {
    const q = search.toLowerCase();
    return db.bookings.filter(
      (b) =>
        b.userId === currentUser?.id &&
        (!q ||
          b.bookingReference.toLowerCase().includes(q) ||
          b.status.toLowerCase().includes(q))
    );
  }, [db.bookings, currentUser?.id, search]);

  const selectedLegs = selectedBooking
    ? db.bookingLegs.filter((l) => l.bookingId === selectedBooking.id)
    : [];
  const selectedPayment = selectedBooking
    ? db.payments.find((p) => p.bookingId === selectedBooking.id)
    : null;

  const cancelCheck = cancelTarget
    ? evaluateCancellationPolicy(
        cancelTarget,
        db.bookingLegs.filter((l) => l.bookingId === cancelTarget.id),
        tripsById
      )
    : null;

  return (
    <DashboardLayout
      title="My Booking History"
      subtitle="View confirmed or cancelled bookings, inspect digital receipts, or cancel eligible trips"
      actions={
        <Link to="/book" className="btn btn-primary btn-sm">
          <Plus size={15} /> Book Trip
        </Link>
      }
    >
      <div className="card mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by booking reference or status..."
        />
      </div>

      {myBookings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p className="text-muted">No bookings found for your account.</p>
        </div>
      ) : (
        <div className="flex-col gap-4">
          {myBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              legs={db.bookingLegs.filter((l) => l.bookingId === booking.id)}
              tripsById={tripsById}
              routesById={routesById}
              onViewDetails={setSelectedBooking}
              onCancel={(b) => setCancelTarget(b)}
            />
          ))}
        </div>
      )}

      {/* Booking Details & Receipt Modal */}
      <Modal
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={`Booking Details — ${selectedBooking?.bookingReference || ''}`}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>
              <Printer size={15} /> Print Receipt
            </button>
            <button type="button" className="btn btn-navy" onClick={() => setSelectedBooking(null)}>
              Close
            </button>
          </>
        }
      >
        {selectedBooking && (
          <div className="flex-col gap-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div className="flex gap-2">
                <StatusBadge status={selectedBooking.status} />
                <StatusBadge status={selectedBooking.paymentStatus} />
                <StatusBadge
                  status={selectedBooking.tripType === 'round-trip' ? 'Round-Trip' : 'One-Way'}
                />
              </div>
              <span className="font-bold" style={{ fontSize: '1.25rem' }}>
                {formatCurrency(selectedBooking.totalAmount)}
              </span>
            </div>

            {selectedPayment && (
              <div className="card" style={{ background: 'var(--color-surface-alt)' }}>
                <div className="text-xs text-muted">Simulated Payment Receipt</div>
                <div className="font-semibold text-sm mt-1">
                  {selectedPayment.method} • Ref: <code>{selectedPayment.transactionRef}</code>
                </div>
                <div className="text-xs text-muted">
                  Recorded on {formatDateTime(selectedPayment.paidAt)}
                </div>
              </div>
            )}

            <div className="flex-col gap-3">
              {selectedLegs.map((leg) => {
                const trip = tripsById[leg.tripId];
                const route = trip ? routesById[trip.routeId] : null;
                const vehicle = trip ? vehiclesById[trip.vehicleId] : null;
                return (
                  <div
                    key={leg.id}
                    style={{
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.85rem',
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="badge badge-primary" style={{ textTransform: 'uppercase' }}>
                        {leg.legType} Journey
                      </span>
                      <span className="font-semibold">{formatCurrency(leg.fareAmount)}</span>
                    </div>
                    <div className="font-bold mt-2">
                      {route?.origin} → {route?.destination}
                    </div>
                    <div className="text-xs text-muted mt-1">
                      Departure: {trip ? formatDateTime(trip.departureTime) : '—'} • Arrival:{' '}
                      {trip ? formatDateTime(trip.arrivalTime) : '—'}
                    </div>
                    <div className="text-xs text-muted mt-1">
                      Vehicle: {vehicle?.model} ({vehicle?.plateNumber}) • Assigned Seats:{' '}
                      <strong>{leg.seatNumbers.join(', ')}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Modal>

      {/* Cancellation Policy Modal */}
      {cancelTarget && cancelCheck && !cancelCheck.allowed ? (
        <Modal
          isOpen
          onClose={() => setCancelTarget(null)}
          title="Cancellation Unavailable"
          footer={
            <button type="button" className="btn btn-navy" onClick={() => setCancelTarget(null)}>
              Understood
            </button>
          }
        >
          <div className="alert alert-danger">
            <span>{cancelCheck.reason}</span>
          </div>
        </Modal>
      ) : (
        <ConfirmationDialog
          isOpen={Boolean(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          onConfirm={() => {
            cancelBooking(cancelTarget.id, cancelCheck?.reason);
            showToast(`Booking ${cancelTarget.bookingReference} cancelled.`, 'info');
          }}
          title="Cancel Booking"
          message={`Cancel booking ${cancelTarget?.bookingReference}? Policy evaluation: ${cancelCheck?.reason || ''}`}
          confirmLabel="Confirm Cancellation"
          variant="danger"
        />
      )}
    </DashboardLayout>
  );
}
