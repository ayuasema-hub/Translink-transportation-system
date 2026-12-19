import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bus,
  LogOut,
  Home,
  LayoutDashboard,
  Ticket,
  Bell,
  User,
  Truck,
  Users,
  Map,
  CalendarClock,
  TrendingDown,
  History,
  BarChart3,
  ClipboardCheck,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const ROLE_MENUS = {
  Passenger: [
    { to: '/passenger', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/book', label: 'Search & Book Trip', icon: Ticket },
    { to: '/passenger/bookings', label: 'Booking History', icon: History },
    { to: '/passenger/notifications', label: 'Notifications', icon: Bell },
    { to: '/passenger/profile', label: 'My Profile', icon: User },
  ],
  Admin: [
    { to: '/admin', label: 'System Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/vehicles', label: 'Vehicle Fleet', icon: Truck },
    { to: '/admin/drivers', label: 'Drivers', icon: Users },
    { to: '/admin/routes', label: 'Locations & Routes', icon: Map },
    { to: '/admin/users', label: 'Users & Roles', icon: ShieldCheck },
    { to: '/admin/operations', label: 'Trips & Bookings', icon: ClipboardCheck },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  ],
  Operator: [
    { to: '/operator', label: 'Daily Operations', icon: LayoutDashboard, end: true },
    { to: '/operator/schedules', label: 'Trip Scheduling', icon: CalendarClock },
    { to: '/operator/availability', label: 'Fleet & Driver Check', icon: ClipboardCheck },
    { to: '/operator/substitutions', label: 'Cost & Substitution', icon: TrendingDown },
    { to: '/operator/history', label: 'Assignment History', icon: History },
    { to: '/operator/reports', label: 'Operational Reports', icon: BarChart3 },
  ],
  Driver: [
    { to: '/driver', label: 'My Assigned Trips', icon: CalendarClock, end: true },
    { to: '/driver/profile', label: 'Driver Profile', icon: User },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { currentUser, logout, db } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const menuItems = ROLE_MENUS[currentUser.role] || ROLE_MENUS.Passenger;
  const unreadCount = db.notifications.filter(
    (n) => n.userId === currentUser.id && !n.read
  ).length;

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/');
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar no-print ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <Link to="/" className="brand-logo" onClick={onClose}>
            <span className="brand-badge">
              <Bus size={19} />
            </span>
            <span>
              TransLink <span style={{ color: 'var(--color-accent)' }}>ET</span>
            </span>
          </Link>
          <span className="sidebar-role-tag">{currentUser.role} Workspace</span>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.label === 'Notifications' && unreadCount > 0 && (
                  <span className="badge badge-gold">{unreadCount}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer flex-col gap-2">
          <Link to="/" className="sidebar-item" onClick={onClose}>
            <Home size={17} />
            <span>Public Homepage</span>
          </Link>
          <button type="button" className="sidebar-item" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
