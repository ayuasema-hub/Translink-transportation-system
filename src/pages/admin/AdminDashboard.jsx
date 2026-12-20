import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  Users,
  Map,
  Ticket,
  CreditCard,
  RotateCcw,
  Activity,
  CalendarClock,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const { db, resetDemoData } = useApp();
  const { showToast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  const confirmedBookings = db.bookings.filter((b) => b.status === 'Confirmed');
  const paidRevenue = db.payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const operationalVehicles = db.vehicles.filter((v) => v.status === 'Operational').length;
  const maintenanceVehicles = db.vehicles.filter((v) => v.status === 'Under Maintenance').length;

  const recentActivities = [
    ...db.bookings.slice(0, 4).map((b) => ({
      id: b.id,
      title: `Booking ${b.bookingReference} (${b.tripType})`,
      detail: `${b.passengerName} • ${formatCurrency(b.totalAmount)}`,
      status: b.status,
      time: b.createdAt,
    })),
    ...db.vehicleAssignments.slice(0, 3).map((a) => ({
      id: a.id,
      title: `Fleet Assignment on ${a.tripId}`,
      detail: `${a.reason}`,
      status: a.status,
      time: a.assignedAt,
    })),
  ].sort((a, b) => new Date(b.time) - new Date(a.time));

  const handleReset = () => {
    resetDemoData();
    showToast('Demonstration dataset restored to factory defaults.', 'success');
  };

  return (
    <DashboardLayout
      title="Administrator Dashboard"
      subtitle="System-wide fleet status, routes, demonstration accounts, and simulated revenue"
      actions={
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setConfirmReset(true)}
        >
          <RotateCcw size={15} />
          Reset Demo Data
        </button>
      }
    >
      <div className="grid grid-4 mb-6">
        <StatCard
          label="Fleet Vehicles"
          value={db.vehicles.length}
          sub={`${operationalVehicles} Operational • ${maintenanceVehicles} Maintenance`}
          icon={Truck}
          tone="navy"
        />
        <StatCard
          label="Active Routes"
          value={db.routes.filter((r) => r.status === 'Active').length}
          sub={`Across ${db.locations.length} Ethiopian cities`}
          icon={Map}
          tone="blue"
        />
        <StatCard
          label="Confirmed Bookings"
          value={confirmedBookings.length}
          sub={`${db.bookings.length} total booking records`}
          icon={Ticket}
          tone="gold"
        />
        <StatCard
          label="Simulated Revenue"
          value={formatCurrency(paidRevenue)}
          sub="From demonstration payments"
          icon={CreditCard}
          tone="green"
        />
      </div>

      <div className="grid grid-2">
        {/* Vehicle Status Monitor */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <Truck size={18} color="var(--color-primary)" />
              <h2 className="card-title">Fleet Status Monitor</h2>
            </div>
            <Link to="/admin/vehicles" className="btn btn-outline btn-sm">
              Manage Fleet
            </Link>
          </div>

          <div className="flex-col gap-2">
            {db.vehicles.map((veh) => (
              <div
                key={veh.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.65rem 0.85rem',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div>
                  <div className="font-semibold text-sm">{veh.model}</div>
                  <div className="text-xs text-muted">
                    {veh.plateNumber} • {veh.category} ({veh.seatCount} seats) • Location: {veh.currentLocation}
                  </div>
                </div>
                <StatusBadge status={veh.status} />
              </div>
            ))}
          </div>
        </div>

        {/* System Activity Summary & Quick Actions */}
        <div className="flex-col gap-4">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center gap-2">
                <Activity size={18} color="var(--color-secondary)" />
                <h2 className="card-title">System Activity Summary</h2>
              </div>
            </div>
            <div className="flex-col gap-3">
              {recentActivities.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    paddingBottom: '0.6rem',
                    borderBottom: '1px solid var(--color-border-light)',
                  }}
                >
                  <div>
                    <div className="font-semibold text-sm">{act.title}</div>
                    <div className="text-xs text-muted">{act.detail}</div>
                    <div className="text-xs text-muted">{formatDateTime(act.time)}</div>
                  </div>
                  <StatusBadge status={act.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Administrative Quick Links</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/admin/vehicles" className="btn btn-outline btn-sm">
                <Truck size={15} /> Vehicles
              </Link>
              <Link to="/admin/drivers" className="btn btn-outline btn-sm">
                <Users size={15} /> Drivers
              </Link>
              <Link to="/admin/routes" className="btn btn-outline btn-sm">
                <Map size={15} /> Locations &amp; Routes
              </Link>
              <Link to="/admin/operations" className="btn btn-outline btn-sm">
                <CalendarClock size={15} /> Trips &amp; Payments
              </Link>
              <Link to="/admin/reports" className="btn btn-primary btn-sm">
                View System Reports
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        title="Reset Demonstration Data"
        message="This will restore all LocalStorage collections (vehicles, trips, bookings, payments, substitutions, and notifications) back to their initial sample state. Continue?"
        confirmLabel="Reset Demo Data"
        variant="warning"
      />
    </DashboardLayout>
  );
}
