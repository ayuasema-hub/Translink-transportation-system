import React from 'react';
import { Clock, MapPin, Bus, Users, Moon, AlertCircle, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  formatCurrency,
  formatDate,
  formatTime,
  formatDuration,
  getDurationMinutes,
  getDeparturePeriod,
  crossesMidnight,
} from '../utils/formatters';

export default function TripCard({
  trip,
  route,
  vehicle,
  availableSeatsCount,
  isSelected = false,
  onSelect,
  actionLabel = 'Select Trip',
  disabled = false,
}) {
  const period = getDeparturePeriod(trip.departureTime);
  const durationMins = getDurationMinutes(trip.departureTime, trip.arrivalTime);
  const isOvernight = crossesMidnight(trip.departureTime, trip.arrivalTime);
  const now = new Date();
  const deadlinePassed = new Date(trip.bookingDeadline).getTime() < now.getTime();
  const noSeats = availableSeatsCount <= 0;
  const closedMessage = deadlinePassed
    ? 'Booking for this trip is closed. Please select another departure.'
    : noSeats
      ? 'No seats available on this departure.'
      : null;

  return (
    <div
      className="card"
      style={{
        borderColor: isSelected ? 'var(--color-secondary)' : 'var(--color-border-light)',
        borderWidth: isSelected ? '2px' : '1px',
        background: isSelected ? '#f8fbff' : 'var(--color-surface)',
      }}
    >
      <div className="flex justify-between items-center flex-wrap gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold" style={{ color: 'var(--color-primary)' }}>
              {route?.origin} → {route?.destination}
            </span>
            <StatusBadge status={period} />
            {isOvernight && (
              <span className="badge badge-navy">
                <Moon size={12} /> Overnight (+1 Day)
              </span>
            )}
            <StatusBadge status={trip.status} />
          </div>
          {(route?.originTerminal || route?.destinationTerminal) && (
            <div className="text-xs text-muted mt-1 flex items-center gap-1 flex-wrap">
              <MapPin size={12} color="var(--color-secondary)" />
              <span>
                <strong>{route?.originTerminal || route?.origin}</strong> →{' '}
                <strong>{route?.destinationTerminal || route?.destination}</strong>
              </span>
              {route?.boardingPoints?.length > 1 && (
                <span>• Pickup options: {route.boardingPoints.join(', ')}</span>
              )}
            </div>
          )}
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)' }}>
            {formatCurrency(trip.ticketPrice)}
          </div>
          <div className="text-xs text-muted">per passenger</div>
        </div>
      </div>

      <div className="grid grid-3" style={{ gap: '0.85rem', padding: '0.75rem 0', borderTop: '1px solid var(--color-border-light)', borderBottom: '1px solid var(--color-border-light)' }}>
        <div>
          <div className="text-xs text-muted flex items-center gap-1">
            <Calendar size={13} /> Departure
          </div>
          <div className="font-semibold mt-1">{formatTime(trip.departureTime)}</div>
          <div className="text-xs text-muted">{formatDate(trip.departureTime)}</div>
        </div>

        <div>
          <div className="text-xs text-muted flex items-center gap-1">
            <Clock size={13} /> Arrival ({formatDuration(durationMins)})
          </div>
          <div className="font-semibold mt-1">{formatTime(trip.arrivalTime)}</div>
          <div className="text-xs text-muted">{formatDate(trip.arrivalTime)}</div>
        </div>

        <div>
          <div className="text-xs text-muted flex items-center gap-1">
            <Bus size={13} /> Vehicle & Seats
          </div>
          <div className="font-semibold mt-1">{vehicle?.model || 'Assigned Bus'}</div>
          <div className="text-xs text-muted">
            {vehicle?.category} • {availableSeatsCount} of {vehicle?.seatCount || 0} seats left
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-3 mt-3">
        <div className="text-xs text-muted flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1">
            <MapPin size={13} /> {route?.distanceKm} km
          </span>
          <span>•</span>
          <span>
            Booking deadline: <strong>{formatDate(trip.bookingDeadline)} {formatTime(trip.bookingDeadline)}</strong>
          </span>
        </div>

        {closedMessage ? (
          <div className="alert alert-danger" style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}>
            <AlertCircle size={15} />
            <span>{closedMessage}</span>
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            className={`btn ${isSelected ? 'btn-navy' : 'btn-primary'} btn-sm`}
            onClick={() => onSelect && onSelect(trip)}
          >
            <Users size={15} />
            {isSelected ? 'Selected' : actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
