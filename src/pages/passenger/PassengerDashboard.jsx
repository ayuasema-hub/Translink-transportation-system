import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, CheckCircle2, Bell, CreditCard, Search } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import BookingCard from '../../components/BookingCard';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';

export default function PassengerDashboard() {
  const { db, currentUser } = useApp();

  const myBookings = useMemo(
    () => db.bookings.filter((b) => b.userId === currentUser?.id),
    [db.bookings, currentUser?.id]
  );

  const confirmedCount = myBookings.filter((b) => b.status === 'Confirmed').length;
  const totalSpent = myBookings
    .filter((b) => b.status === 'Confirmed')
    .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

  const unreadNotifs = db.notifications.filter(
    (n) => n.userId === currentUser?.id && !n.read
  ).length;

  const tripsById = useMemo(() => Object.fromEntries(db.trips.map((t) => [t.id, t])), [db.trips]);
  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);

  return (
    <DashboardLayout
      title={`Welcome, ${currentUser?.fullName || 'Passenger'}`}
      subtitle="Manage your intercity reservations, upcoming departures, and notifications"
      actions={
        <Link to="/book" className="btn btn-primary btn-sm">
          <Search size={15} />
          Book New Trip
        </Link>
      }
    >
      <div className="grid grid-4 mb-6">
        <StatCard label="Total Bookings" value={myBookings.length} icon={Ticket} tone="blue" />
        <StatCard
          label="Confirmed Trips"
          value={confirmedCount}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Total Simulated Fare"
          value={formatCurrency(totalSpent)}
          icon={CreditCard}
          tone="gold"
        />
        <StatCard label="Unread Alerts" value={unreadNotifs} icon={Bell} tone="navy" />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Bookings</h2>
          <Link to="/passenger/bookings" className="btn btn-outline btn-sm">
            View All Bookings
          </Link>
        </div>

        {myBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p className="text-muted mb-3">You have not made any demonstration bookings yet.</p>
            <Link to="/book" className="btn btn-primary btn-sm">
              Search Available Trips
            </Link>
          </div>
        ) : (
          <div className="flex-col gap-3">
            {myBookings.slice(0, 3).map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                legs={db.bookingLegs.filter((l) => l.bookingId === b.id)}
                tripsById={tripsById}
                routesById={routesById}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
