import React, { useMemo, useState } from 'react';
import { TrendingDown, CheckCircle2, XCircle, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { evaluateTripCostAndSubstitution } from '../../services/transportLogic';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function OperatorSubstitutionsPage() {
  const { db, processVehicleSubstitution } = useApp();
  const { showToast } = useToast();
  const [confirmAction, setConfirmAction] = useState(null);
  const [filterMode, setFilterMode] = useState('recommended'); // 'recommended' | 'all'

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);

  const evaluations = useMemo(() => {
    return db.trips
      .filter((t) => t.status === 'Scheduled' || t.status === 'Boarding')
      .map((trip) =>
        evaluateTripCostAndSubstitution({
          trip,
          route: routesById[trip.routeId],
          vehicles: db.vehicles,
          vehicleSeats: db.vehicleSeats,
          seatReservations: db.seatReservations,
          drivers: db.drivers,
          trips: db.trips,
          substitutions: db.vehicleSubstitutions,
        })
      )
      .filter(Boolean)
      .sort((a, b) => Number(b.shouldRecommend) - Number(a.shouldRecommend));
  }, [db.trips, db.vehicles, db.vehicleSeats, db.seatReservations, db.drivers, db.vehicleSubstitutions, routesById]);

  const displayed =
    filterMode === 'recommended' ? evaluations.filter((e) => e.shouldRecommend) : evaluations;

  const handleActionConfirm = () => {
    if (!confirmAction) return;
    const { evalItem, action } = confirmAction;
    processVehicleSubstitution({
      tripId: evalItem.trip.id,
      newVehicleId: evalItem.recommendedAlternative.id,
      newDriverId: evalItem.recommendedDriver?.id,
      action,
      reason:
        action === 'Approve'
          ? `Approved substitution saving ${formatCurrency(evalItem.costSavings)} operating cost`
          : 'Operator retained originally scheduled vehicle',
    });

    showToast(
      action === 'Approve'
        ? `Substitution approved for ${evalItem.trip.id}. Confirmed passengers notified & seats preserved.`
        : `Recommendation rejected for ${evalItem.trip.id}. Original vehicle kept.`,
      action === 'Approve' ? 'success' : 'info'
    );
  };

  return (
    <DashboardLayout
      title="Vehicle Cost Evaluation & Substitution"
      subtitle="12-hour pre-departure demand analysis, operating cost comparison, and operator-approved vehicle substitution"
    >
      <div className="alert alert-info mb-4">
        <ShieldCheck size={18} style={{ flexShrink: 0 }} />
        <span className="text-sm">
          <strong>Substitution Policy:</strong> Confirmed trips never change automatically. Upon operator approval, existing bookings and ticket prices are preserved, seats are mapped to the replacement layout, and passengers receive in-app notifications.
        </span>
      </div>

      <div className="card mb-4 flex justify-between items-center flex-wrap gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            className={`btn btn-sm ${filterMode === 'recommended' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setFilterMode('recommended')}
          >
            Recommended Substitutions ({evaluations.filter((e) => e.shouldRecommend).length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filterMode === 'all' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setFilterMode('all')}
          >
            All Upcoming Trips ({evaluations.length})
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p className="font-semibold">No pending cost-based vehicle substitution recommendations.</p>
          <p className="text-sm text-muted mt-1">
            Switch to &ldquo;All Upcoming Trips&rdquo; to inspect revenue vs. operating cost across every scheduled departure.
          </p>
        </div>
      ) : (
        <div className="flex-col gap-4 mb-6">
          {displayed.map((item) => (
            <div
              key={item.trip.id}
              className="card"
              style={{
                borderLeft: `4px solid ${
                  item.shouldRecommend ? 'var(--color-warning)' : 'var(--color-success)'
                }`,
              }}
            >
              <div className="flex justify-between items-start flex-wrap gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">{item.trip.id}</span>
                    <span className="font-semibold">
                      {item.route.origin} → {item.route.destination}
                    </span>
                    {item.within12HourWindow && (
                      <span className="badge badge-gold">
                        <Clock size={12} /> Within 12h Window ({item.hoursUntilDeparture}h left)
                      </span>
                    )}
                    {item.shouldRecommend ? (
                      <StatusBadge status="Pending" />
                    ) : (
                      <span className="badge badge-success">Cost Efficient</span>
                    )}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Departure: {formatDateTime(item.trip.departureTime)} • Ticket Price:{' '}
                    {formatCurrency(item.trip.ticketPrice)}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="text-xs text-muted">Confirmed Occupancy</div>
                  <div className="font-bold">
                    {item.confirmedPassengers} / {item.capacity} seats ({item.occupancyRate}%)
                  </div>
                </div>
              </div>

              <div className="grid grid-3 mb-3" style={{ gap: '0.85rem' }}>
                <div className="card" style={{ background: 'var(--color-surface-alt)' }}>
                  <div className="text-xs text-muted">Expected Ticket Revenue</div>
                  <div className="font-bold" style={{ fontSize: '1.1rem' }}>
                    {formatCurrency(item.expectedRevenue)}
                  </div>
                  <div className="text-xs text-muted">
                    {item.confirmedPassengers} pax × {formatCurrency(item.trip.ticketPrice)}
                  </div>
                </div>

                <div className="card" style={{ background: 'var(--color-surface-alt)' }}>
                  <div className="text-xs text-muted">Current Assigned Vehicle Cost</div>
                  <div className="font-bold" style={{ fontSize: '1.1rem', color: item.netMargin < 0 ? 'var(--color-danger)' : 'var(--color-primary)' }}>
                    {formatCurrency(item.currentCost)}
                  </div>
                  <div className="text-xs text-muted">
                    {item.currentVehicle.model} ({item.currentVehicle.seatCount} seats)
                  </div>
                </div>

                <div className="card" style={{ background: 'var(--color-surface-alt)' }}>
                  <div className="text-xs text-muted">Estimated Net Margin</div>
                  <div
                    className="font-bold"
                    style={{
                      fontSize: '1.1rem',
                      color: item.netMargin < 0 ? 'var(--color-danger)' : 'var(--color-success)',
                    }}
                  >
                    {formatCurrency(item.netMargin)}
                  </div>
                  <div className="text-xs text-muted">Revenue minus operating cost</div>
                </div>
              </div>

              {item.recommendedAlternative ? (
                <div
                  style={{
                    background: 'var(--color-accent-soft)',
                    border: '1px solid #f6d58e',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-sm" style={{ color: '#78350f' }}>
                      <TrendingDown size={16} />
                      Recommended Substitution: {item.currentVehicle.model} ({item.currentVehicle.seatCount} seats)
                      <ArrowRight size={14} />
                      {item.recommendedAlternative.model} ({item.recommendedAlternative.seatCount} seats)
                    </div>
                    <div className="text-xs mt-1" style={{ color: '#78350f' }}>
                      Alternative Cost: <strong>{formatCurrency(item.recommendedAlternative.estimatedOperatingCost)}</strong> •{' '}
                      Estimated Savings: <strong>{formatCurrency(item.costSavings)}</strong> •{' '}
                      Assigned Driver: <strong>{item.recommendedDriver?.fullName}</strong> •{' '}
                      Fits all {item.confirmedPassengers} confirmed passenger(s)
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setConfirmAction({ evalItem: item, action: 'Reject' })}
                    >
                      <XCircle size={15} /> Reject
                    </button>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => setConfirmAction({ evalItem: item, action: 'Approve' })}
                    >
                      <CheckCircle2 size={15} /> Approve Substitution
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted">
                  No smaller operational vehicle at {item.route.origin} offers lower operating cost for {item.confirmedPassengers} passenger(s).
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Substitution Audit Log */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Substitution Decision Log</h2>
        </div>
        {db.vehicleSubstitutions.length === 0 ? (
          <p className="text-sm text-muted">No substitution approvals or rejections recorded yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sub ID</th>
                  <th>Trip</th>
                  <th>Original Vehicle</th>
                  <th>Proposed Vehicle</th>
                  <th>Cost Comparison</th>
                  <th>Decision</th>
                  <th>Reviewed By</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {db.vehicleSubstitutions.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td className="font-semibold">{s.tripId}</td>
                    <td>{vehiclesById[s.originalVehicleId]?.model || s.originalVehicleId}</td>
                    <td>{vehiclesById[s.proposedVehicleId]?.model || s.proposedVehicleId}</td>
                    <td>
                      {formatCurrency(s.originalCost)} → {formatCurrency(s.proposedCost)}
                    </td>
                    <td>
                      <StatusBadge status={s.status} />
                    </td>
                    <td>{s.reviewedBy}</td>
                    <td>{formatDateTime(s.reviewedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleActionConfirm}
        title={
          confirmAction?.action === 'Approve'
            ? 'Approve Vehicle Substitution'
            : 'Reject Vehicle Substitution'
        }
        message={
          confirmAction?.action === 'Approve'
            ? `Switch trip ${confirmAction?.evalItem?.trip?.id} from ${confirmAction?.evalItem?.currentVehicle?.model} to ${confirmAction?.evalItem?.recommendedAlternative?.model}? Confirmed passenger bookings and ticket prices will be preserved, seats reassigned, and passengers notified.`
            : `Reject substitution recommendation for ${confirmAction?.evalItem?.trip?.id} and retain the current vehicle?`
        }
        confirmLabel={confirmAction?.action === 'Approve' ? 'Approve & Notify Passengers' : 'Reject Recommendation'}
        variant={confirmAction?.action === 'Approve' ? 'success' : 'danger'}
      />
    </DashboardLayout>
  );
}
