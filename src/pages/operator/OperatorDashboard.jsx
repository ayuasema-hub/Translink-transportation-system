import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  TrendingDown,
  Truck,
  Users,
  DollarSign,
  AlertTriangle,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import {
  evaluateTripCostAndSubstitution,
  getTripSeatSummary,
} from '../../services/transportLogic';
import { formatCurrency, formatDateTime, getDeparturePeriod } from '../../utils/formatters';

export default function OperatorDashboard() {
  const { db } = useApp();

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);

  const scheduledTrips = db.trips.filter((t) => t.status !== 'Cancelled');

  const evaluations = useMemo(() => {
    return scheduledTrips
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
      .filter(Boolean);
  }, [scheduledTrips, routesById, db.vehicles, db.vehicleSeats, db.seatReservations, db.drivers, db.trips, db.vehicleSubstitutions]);

  const recommendedSubs = evaluations.filter((e) => e.shouldRecommend);
  const totalEstRevenue = evaluations.reduce((sum, e) => sum + e.expectedRevenue, 0);
  const totalEstCost = evaluations.reduce((sum, e) => sum + e.currentCost, 0);
  const avgOccupancy =
    evaluations.length > 0
      ? Math.round(evaluations.reduce((sum, e) => sum + e.occupancyRate, 0) / evaluations.length)
      : 0;

  return (
    <DashboardLayout
      title="Transport Operator Dashboard"
      subtitle="Daily trip schedules, fleet utilization, estimated revenue vs operating cost, and substitution alerts"
      actions={
        <Link to="/operator/schedules" className="btn btn-primary btn-sm">
          <CalendarClock size={15} />
          Manage Schedules
        </Link>
      }
    >
      <div className="grid grid-4 mb-6">
        <StatCard
          label="Active Trips"
          value={scheduledTrips.length}
          sub="Across day & overnight slots"
          icon={CalendarClock}
          tone="blue"
        />
        <StatCard
          label="Avg Seat Occupancy"
          value={`${avgOccupancy}%`}
          sub="Current booked load factor"
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Est. Revenue vs Cost"
          value={formatCurrency(totalEstRevenue)}
          sub={`Est. fleet cost: ${formatCurrency(totalEstCost)}`}
          icon={DollarSign}
          tone="green"
        />
        <StatCard
          label="Substitution Alerts"
          value={recommendedSubs.length}
          sub="Trips eligible for cost savings"
          icon={TrendingDown}
          tone={recommendedSubs.length > 0 ? 'amber' : 'green'}
        />
      </div>

      {recommendedSubs.length > 0 && (
        <div className="alert alert-warning mb-6" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} />
            <div>
              <strong>Cost-Based Vehicle Substitution Recommended:</strong> {recommendedSubs.length}{' '}
              scheduled trip(s) have low seat occupancy where a smaller available vehicle significantly reduces operating costs.
            </div>
          </div>
          <Link to="/operator/substitutions" className="btn btn-navy btn-sm">
            Review Recommendations
          </Link>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="flex items-center gap-2">
            <Truck size={18} color="var(--color-primary)" />
            <h2 className="card-title">Upcoming Scheduled Departures &amp; Economics</h2>
          </div>
          <Link to="/operator/schedules" className="btn btn-outline btn-sm">
            Schedule New Trip
          </Link>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Trip</th>
                <th>Corridor</th>
                <th>Departure</th>
                <th>Vehicle</th>
                <th>Seats Booked</th>
                <th>Est. Revenue</th>
                <th>Est. Cost</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {scheduledTrips.slice(0, 8).map((trip) => {
                const route = routesById[trip.routeId];
                const vehicle = vehiclesById[trip.vehicleId];
                const summary = getTripSeatSummary(
                  trip,
                  db.vehicles,
                  db.vehicleSeats,
                  db.seatReservations
                );
                const estRev = summary.bookedCount * trip.ticketPrice;
                const estCost = vehicle?.estimatedOperatingCost || 0;
                return (
                  <tr key={trip.id}>
                    <td className="font-semibold">{trip.id}</td>
                    <td>{route ? `${route.origin} → ${route.destination}` : '—'}</td>
                    <td>
                      <div>{formatDateTime(trip.departureTime)}</div>
                      <StatusBadge status={getDeparturePeriod(trip.departureTime)} />
                    </td>
                    <td>
                      <div>{vehicle?.model}</div>
                      <div className="text-xs text-muted">{vehicle?.plateNumber}</div>
                    </td>
                    <td>
                      {summary.bookedCount} / {summary.totalSeats} ({summary.occupancyRate}%)
                    </td>
                    <td className="font-semibold">{formatCurrency(estRev)}</td>
                    <td>{formatCurrency(estCost)}</td>
                    <td>
                      <StatusBadge status={trip.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
