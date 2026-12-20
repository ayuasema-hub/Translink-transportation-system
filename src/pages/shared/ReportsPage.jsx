import React, { useMemo } from 'react';
import { Ticket, CheckCircle2, XCircle, DollarSign } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import ReportChart from '../../components/ReportChart';
import { useApp } from '../../context/AppContext';
import { formatCurrency, getDeparturePeriod } from '../../utils/formatters';
import { getTripSeatSummary } from '../../services/transportLogic';

export default function ReportsPage() {
  const { db } = useApp();

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);

  const totalBookings = db.bookings.length;
  const confirmedBookings = db.bookings.filter((b) => b.status === 'Confirmed').length;
  const cancelledBookings = db.bookings.filter((b) => b.status === 'Cancelled').length;
  const totalRevenue = db.payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  // Trips by route
  const tripsByRoute = useMemo(() => {
    const counts = {};
    db.trips.forEach((t) => {
      const r = routesById[t.routeId];
      const key = r ? `${r.origin} → ${r.destination}` : t.routeId;
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([label, value]) => ({ label, value, tone: 'navy' }))
      .sort((a, b) => b.value - a.value);
  }, [db.trips, routesById]);

  // Trips by departure period
  const tripsByPeriod = useMemo(() => {
    const periods = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };
    db.trips.forEach((t) => {
      const p = getDeparturePeriod(t.departureTime);
      periods[p] = (periods[p] || 0) + 1;
    });
    return [
      { label: 'Morning', value: periods.Morning, tone: 'gold' },
      { label: 'Afternoon', value: periods.Afternoon, tone: '' },
      { label: 'Evening', value: periods.Evening, tone: 'navy' },
      { label: 'Night / Midnight', value: periods.Night, tone: 'green' },
    ];
  }, [db.trips]);

  // Vehicle utilization (%)
  const vehicleUtilization = useMemo(() => {
    return db.vehicles.map((veh) => {
      const vehTrips = db.trips.filter((t) => t.vehicleId === veh.id && t.status !== 'Cancelled');
      if (vehTrips.length === 0) {
        return { label: `${veh.model} (${veh.seatCount}s)`, value: 0, tone: 'navy' };
      }
      const avgOcc = Math.round(
        vehTrips.reduce((sum, t) => {
          const s = getTripSeatSummary(t, db.vehicles, db.vehicleSeats, db.seatReservations);
          return sum + s.occupancyRate;
        }, 0) / vehTrips.length
      );
      return {
        label: `${veh.model} (${veh.seatCount}s)`,
        value: avgOcc,
        tone: avgOcc >= 60 ? 'green' : avgOcc >= 30 ? 'gold' : '',
      };
    });
  }, [db.vehicles, db.trips, db.vehicleSeats, db.seatReservations]);

  // Operating cost comparison across fleet
  const operatingCostComparison = useMemo(() => {
    return db.vehicles
      .map((v) => ({
        label: `${v.model} (${v.seatCount}s)`,
        value: Number(v.estimatedOperatingCost || 0),
        tone: Number(v.estimatedOperatingCost) <= 3000 ? 'green' : 'navy',
      }))
      .sort((a, b) => b.value - a.value);
  }, [db.vehicles]);

  return (
    <DashboardLayout
      title="Reports & Fleet Analytics"
      subtitle="Live calculations computed directly from browser demonstration records"
    >
      <div className="grid grid-4 mb-6">
        <StatCard label="Total Bookings" value={totalBookings} icon={Ticket} tone="navy" />
        <StatCard
          label="Confirmed Bookings"
          value={confirmedBookings}
          sub={`${totalBookings ? Math.round((confirmedBookings / totalBookings) * 100) : 0}% confirmation rate`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Cancelled Bookings"
          value={cancelledBookings}
          icon={XCircle}
          tone="red"
        />
        <StatCard
          label="Simulated Revenue"
          value={formatCurrency(totalRevenue)}
          sub="Paid simulated transactions"
          icon={DollarSign}
          tone="gold"
        />
      </div>

      <div className="grid grid-2 mb-6">
        <ReportChart
          title="Scheduled Trips by Route"
          subtitle="Number of departures per Ethiopian intercity corridor"
          items={tripsByRoute}
          formatValue={(v) => `${v} trip(s)`}
        />
        <ReportChart
          title="Trips by Departure Period"
          subtitle="Distribution across Morning, Afternoon, Evening, and Night/Midnight"
          items={tripsByPeriod}
          formatValue={(v) => `${v} trip(s)`}
        />
      </div>

      <div className="grid grid-2">
        <ReportChart
          title="Average Vehicle Seat Utilization"
          subtitle="Average booked occupancy across assigned trips"
          items={vehicleUtilization}
          formatValue={(v) => `${v}%`}
        />
        <ReportChart
          title="Estimated Trip Operating Cost Comparison"
          subtitle="Per-trip operating cost baseline by fleet vehicle (ETB)"
          items={operatingCostComparison}
          formatValue={(v) => formatCurrency(v)}
        />
      </div>
    </DashboardLayout>
  );
}
