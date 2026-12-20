import React from 'react';
import { Disc } from 'lucide-react';

/**
 * Interactive visual seat map supporting different vehicle seat layouts (e.g., 7-seat van,
 * 14-seat minibus, 25-seat coaster, 45-50 seat bus/coach).
 */
export default function SeatMap({
  seats = [],
  selectedSeatNumbers = [],
  reservedSeatNumbers = [],
  occupiedSeatNumbers = [],
  maxSelect = 1,
  onToggleSeat,
  readOnly = false,
}) {
  // Determine columns based on total seat count for realistic bus/minibus layout
  const total = seats.length;
  let colsPerRow = 4; // 2 + aisle + 2
  let aisleAfterIndex = 2;

  if (total <= 8) {
    colsPerRow = 3; // 1 + aisle + 2
    aisleAfterIndex = 1;
  } else if (total <= 16) {
    colsPerRow = 3;
    aisleAfterIndex = 1;
  }

  const rows = [];
  for (let i = 0; i < seats.length; i += colsPerRow) {
    rows.push(seats.slice(i, i + colsPerRow));
  }

  const getSeatState = (seatNumber) => {
    if (occupiedSeatNumbers.includes(seatNumber)) return 'occupied';
    if (reservedSeatNumbers.includes(seatNumber)) return 'reserved';
    if (selectedSeatNumbers.includes(seatNumber)) return 'selected';
    return 'available';
  };

  return (
    <div>
      <div className="seat-bus-frame">
        <div className="seat-cockpit">
          <span>Front Entrance</span>
          <span className="flex items-center gap-1">
            <Disc size={16} /> Driver
          </span>
        </div>

        <div className="flex-col gap-2">
          {rows.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="seat-grid"
              style={{
                gridTemplateColumns:
                  colsPerRow === 3
                    ? '1fr 26px 1fr 1fr'
                    : '1fr 1fr 26px 1fr 1fr',
              }}
            >
              {row.map((seat, idx) => {
                const state = getSeatState(seat.seatNumber);
                const disabled = readOnly || state === 'occupied' || state === 'reserved';
                const canSelectMore =
                  state === 'selected' || selectedSeatNumbers.length < maxSelect;

                const buttonEl = (
                  <button
                    key={seat.id || seat.seatNumber}
                    type="button"
                    disabled={disabled || (!canSelectMore && !readOnly)}
                    onClick={() => onToggleSeat && onToggleSeat(seat.seatNumber)}
                    title={`Seat ${seat.seatNumber} (${state})`}
                    className={`seat-btn ${state}`}
                  >
                    {seat.seatNumber}
                  </button>
                );

                if (idx === aisleAfterIndex - 1) {
                  return (
                    <React.Fragment key={seat.seatNumber}>
                      {buttonEl}
                      <div className="seat-aisle" aria-hidden="true" />
                    </React.Fragment>
                  );
                }
                return buttonEl;
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="seat-legend">
        <div className="seat-legend-item">
          <span className="seat-swatch" style={{ background: '#ffffff' }} />
          <span>Available</span>
        </div>
        <div className="seat-legend-item">
          <span className="seat-swatch" style={{ background: 'var(--color-secondary)', borderColor: 'var(--color-secondary)' }} />
          <span>Selected</span>
        </div>
        <div className="seat-legend-item">
          <span className="seat-swatch" style={{ background: 'var(--color-warning-soft)', borderColor: '#f59e0b' }} />
          <span>Reserved</span>
        </div>
        <div className="seat-legend-item">
          <span className="seat-swatch" style={{ background: '#e2e8f0', borderColor: '#cbd5e1' }} />
          <span>Occupied</span>
        </div>
      </div>
    </div>
  );
}
