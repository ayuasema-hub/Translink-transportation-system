import React, { useState } from 'react';
import { Menu, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useApp } from '../context/AppContext';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, db } = useApp();

  const unreadCount = db.notifications.filter(
    (n) => n.userId === currentUser?.id && !n.read
  ).length;

  return (
    <div className="dashboard-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <header className="dashboard-topbar no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: '1.15rem' }}>{title}</h1>
              {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {actions}
            {currentUser?.role === 'Passenger' && (
              <Link to="/passenger/notifications" className="btn btn-outline btn-sm" title="Notifications">
                <Bell size={16} />
                {unreadCount > 0 && <span className="badge badge-primary">{unreadCount}</span>}
              </Link>
            )}
            <div style={{ textAlign: 'right' }}>
              <div className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                {currentUser?.fullName}
              </div>
              <div className="text-xs text-muted">{currentUser?.email}</div>
            </div>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
