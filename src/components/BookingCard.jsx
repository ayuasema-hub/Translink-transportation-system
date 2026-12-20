import React from 'react';
import { Calendar, ArrowRight, Ticket, Eye, XCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';

export default function BookingCard({
  booking,
  legs = [],
  tripsById = {},
  routesById = {},
  onViewDetails,
  onCancel,
}) {
  return (
    <div className="card">
      <div className="flex justify-between items-center flex-wrap gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Ticket size={18} color="var(--color-secondary)" />
          <span className="font-bold" style={{ color: 'var(--color-primary)' }}>
            {booking.bookingReference}
          </span>
          <StatusBadge status={booking.tripType === 'round-trip' ? 'Round-Trip' : 'One-Way'} />
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>

        <div className="font-bold" style={{ fontSize: '1.1rem', color: 'var(--color-primary)' }}>
          {formatCurrency(booking.totalAmount)}
        </div>
      </div>

      <div className="flex-col gap-2">
        {legs.map((leg, index) => {
          const trip = tripsById[leg.tripId];
          const route = trip ? routesById[trip.routeId] : null;
          return (
            <div
              key={leg.id}
              style={{
                padding: '0.65rem 0.85rem',
                background: 'var(--color-surface-alt)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div>
                <div className="text-xs text-muted font-semibold uppercase">
                  {leg.legType === 'return' ? 'Return Journey' : legs.length > 1 ? 'Outbound Journey' : `Leg ${index + 1}`}
                </div>
                <div className="font-semibold flex items-center gap-1 mt-1">
                  <span>{route?.origin || 'Origin'}</span>
                  <ArrowRight size={14} />
                  <span>{route?.destination || 'Destination'}</span>
                </div>
                {(leg.boardingPoint || route?.originTerminal) && (
                  <div className="text-xs text-muted mt-1">
                    {leg.boardingPoint || route?.originTerminal} →{' '}
                    {leg.dropoffPoint || route?.destinationTerminal || route?.destination}
                  </div>
                )}
              </div>
              <div className="text-sm" style={{ textAlign: 'right' }}>
                <div className="flex items-center gap-1 justify-center">
                  <Calendar size={13} />
                  <span>
                    {trip ? `${formatDate(trip.departureTime)} • ${formatTime(trip.departureTime)}` : '—'}
                  </span>
                </div>
                <div className="text-xs text-muted mt-1">
                  Seats: <strong>{leg.seatNumbers?.join(', ') || '—'}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center flex-wrap gap-2 mt-4">
        <span className="text-xs text-muted">
          Booked on {formatDate(booking.createdAt)} • {booking.passengerCount} passenger(s)
        </span>
        <div className="flex gap-2">
          {onViewDetails && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onViewDetails(booking)}>
              <Eye size={14} />
              View Details & Receipt
            </button>
          )}
          {onCancel && booking.status === 'Confirmed' && (
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onCancel(booking)}>
              <XCircle size={14} />
              Cancel Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
