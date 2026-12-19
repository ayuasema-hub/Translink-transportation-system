import React, { useMemo } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import NotificationPanel from '../../components/NotificationPanel';
import { useApp } from '../../context/AppContext';

export default function PassengerNotificationsPage() {
  const { db, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();

  const myNotifications = useMemo(
    () =>
      db.notifications
        .filter((n) => n.userId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [db.notifications, currentUser?.id]
  );

  return (
    <DashboardLayout
      title="Notifications & Alerts"
      subtitle="Booking confirmations, payment receipts, vehicle substitution notices, and trip reminders"
    >
      <NotificationPanel
        notifications={myNotifications}
        onMarkRead={markNotificationRead}
        onMarkAllRead={() => markAllNotificationsRead(currentUser?.id)}
      />
    </DashboardLayout>
  );
}
