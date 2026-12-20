import React, { useMemo, useState } from 'react';
import { Calendar, Bus, Users, MapPin, Moon, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { crossesMidnight, formatDate, formatTime } from '../../utils/formatters';
import { getTripSeatSummary } from '../../services/transportLogic';

const TRIP_FLOW = ['Scheduled', 'Boarding', 'Departed', 'In Transit', 'Arrived'];

export default function DriverDashboard() {
  const { db, currentUser, updateTripStatus } = useApp();
  const { showToast } = useToast();
  const [manifestTrip, setManifestTrip] = useState(null);

  const driverRecord = useMemo(
    () =>
      db.drivers.find(
        (d) =>
          d.id === currentUser?.driverId ||
          d.userId === currentUser?.id ||
          d.fullName.toLowerCase() === currentUser?.fullName?.toLowerCase()
      ) || db.drivers[0],
    [db.drivers, currentUser]
  );

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);

  const myTrips = useMemo(() => {
    if (!driverRecord) return [];
    return db.trips
      .filter((t) => t.driverId === driverRecord.id && t.status !== 'Cancelled')
      .sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
  }, [db.trips, driverRecord]);

  const manifestPassengers = useMemo(() => {
    if (!manifestTrip) return [];
    return db.seatReservations.filter(
      (r) => r.tripId === manifestTrip.id && r.status !== 'Cancelled'
    );
  }, [db.seatReservations, manifestTrip]);

  const handleProgressAdvance = (trip, nextStatus) => {
    updateTripStatus(trip.id, nextStatus);
    showToast(`Trip ${trip.id} updated to "${nextStatus}". Passengers notified.`, 'success');
  };

  return (
    <DashboardLayout
      title="Driver Duty Schedule"
      subtitle={`Assigned departures, vehicle details, and passenger manifests for ${driverRecord?.fullName || 'Driver'}`}
    >
      <div className="card mb-4" style={{ background: 'linear-gradient(135deg, #102a43 0%, #1d4e89 100%)', color: '#ffffff' }}>
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <div className="text-xs" style={{ opacity: 0.8 }}>Licensed Driver Profile</div>
            <h2 style={{ color: '#ffffff', fontSize: '1.25rem' }}>{driverRecord?.fullName}</h2>
            <div className="text-xs mt-1" style={{ opacity: 0.85 }}>
              License: {driverRecord?.licenseNumber} • Home Hub: {driverRecord?.homeLocation} • Max Daily Duty: {driverRecord?.maxDailyHours}h
            </div>
          </div>
          <StatusBadge status={driverRecord?.status || 'Available'} />
        </div>
      </div>

      {myTrips.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p className="text-muted">No trips are currently assigned to you.</p>
        </div>
      ) : (
        <div className="flex-col gap-4">
          {myTrips.map((trip) => {
            const route = routesById[trip.routeId];
            const vehicle = vehiclesById[trip.vehicleId];
            const seatSummary = getTripSeatSummary(
              trip,
              db.vehicles,
              db.vehicleSeats,
              db.seatReservations
            );
            const isNight = crossesMidnight(trip.departureTime, trip.arrivalTime);
            const currentIdx = TRIP_FLOW.indexOf(trip.status);
            const nextStatus =
              currentIdx >= 0 && currentIdx < TRIP_FLOW.length - 1
                ? TRIP_FLOW[currentIdx + 1]
                : null;

            return (
              <div key={trip.id} className="card">
                <div className="flex justify-between items-start flex-wrap gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold">{trip.id}</span>
                      <StatusBadge status={trip.status} />
                      {isNight && (
                        <span className="badge badge-navy">
                          <Moon size={12} /> Overnight (+1 Day)
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
                      <MapPin size={16} style={{ display: 'inline', marginRight: 4 }} />
                      {route?.origin} → {route?.destination}
                    </h3>
                  </div>

                  <div className="text-sm" style={{ textAlign: 'right' }}>
                    <div className="font-semibold">
                      {seatSummary.bookedCount} / {seatSummary.totalSeats} Passengers
                    </div>
                    <div className="text-xs text-muted">{route?.distanceKm} km</div>
                  </div>
                </div>

                <div className="grid grid-3 mb-4" style={{ gap: '0.85rem', padding: '0.75rem', background: 'var(--color-surface-alt)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <div className="text-xs text-muted flex items-center gap-1">
                      <Calendar size={12} /> Departure
                    </div>
                    <div className="font-semibold text-sm">{formatTime(trip.departureTime)}</div>
                    <div className="text-xs text-muted">{formatDate(trip.departureTime)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted flex items-center gap-1">
                      <Calendar size={12} /> Est. Arrival
                    </div>
                    <div className="font-semibold text-sm">{formatTime(trip.arrivalTime)}</div>
                    <div className="text-xs text-muted">{formatDate(trip.arrivalTime)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted flex items-center gap-1">
                      <Bus size={12} /> Assigned Vehicle
                    </div>
                    <div className="font-semibold text-sm">{vehicle?.model}</div>
                    <div className="text-xs text-muted">
                      {vehicle?.plateNumber} • {vehicle?.category}
                    </div>
                  </div>
                </div>

                {trip.notes && (
                  <p className="text-xs text-muted mb-3">
                    <strong>Dispatch Note:</strong> {trip.notes}
                  </p>
                )}

                <div className="flex justify-between items-center flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setManifestTrip(trip)}
                  >
                    <Users size={15} />
                    View Passenger List ({seatSummary.bookedCount})
                  </button>

                  {nextStatus ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleProgressAdvance(trip, nextStatus)}
                    >
                      <CheckCircle2 size={15} />
                      Mark as {nextStatus}
                    </button>
                  ) : (
                    <span className="badge badge-success">Trip Completed</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
        {manifestPassengers.length === 0 ? (
          <p className="text-sm text-muted">No passengers currently booked for this trip.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Seat</th>
                  <th>Passenger</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {manifestPassengers.map((p) => (
                  <tr key={p.id}>
                    <td className="font-bold">{p.seatNumber}</td>
                    <td>{p.passengerName}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
