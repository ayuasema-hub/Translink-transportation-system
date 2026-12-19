import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

export default function NotificationPanel({ notifications = [], onMarkRead, onMarkAllRead }) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <Bell size={18} color="var(--color-secondary)" />
          <h3 className="card-title">Notifications</h3>
          {unreadCount > 0 && <span className="badge badge-primary">{unreadCount} unread</span>}
        </div>
        {unreadCount > 0 && onMarkAllRead && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onMarkAllRead}>
            <CheckCheck size={15} />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-muted">No notifications at this time.</p>
      ) : (
        <div className="flex-col gap-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-light)',
                background: notif.read ? 'var(--color-surface)' : 'var(--color-secondary-soft)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '0.75rem',
              }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>
                    {notif.title}
                  </span>
                  {!notif.read && (
                    <span className="badge badge-primary" style={{ fontSize: '0.68rem' }}>
                      New
                    </span>
                  )}
                </div>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text)' }}>
                  {notif.message}
                </p>
                <span className="text-xs text-muted mt-1" style={{ display: 'inline-block' }}>
                  {formatDateTime(notif.createdAt)} • {notif.type}
                </span>
              </div>
              {!notif.read && onMarkRead && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onMarkRead(notif.id)}
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
