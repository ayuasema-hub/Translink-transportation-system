import React from 'react';

const STATUS_MAP = {
  // General / Vehicle / Route
  Active: 'badge-success',
  Operational: 'badge-success',
  Available: 'badge-success',
  Confirmed: 'badge-success',
  Paid: 'badge-success',
  Approved: 'badge-success',
  Completed: 'badge-success',

  // Pending / Scheduled / Maintenance
  Scheduled: 'badge-primary',
  Pending: 'badge-warning',
  Maintenance: 'badge-warning',
  'Under Maintenance': 'badge-warning',
  'In Transit': 'badge-info',
  Boarding: 'badge-info',
  Departed: 'badge-info',
  Arrived: 'badge-success',
  'On Duty': 'badge-primary',

  // Negative / Cancelled / Failed
  Cancelled: 'badge-danger',
  Inactive: 'badge-danger',
  Failed: 'badge-danger',
  Rejected: 'badge-danger',
  Closed: 'badge-danger',
  'Out of Service': 'badge-danger',
  Refunded: 'badge-navy',

  // Roles / Periods
  Admin: 'badge-navy',
  Operator: 'badge-primary',
  Driver: 'badge-gold',
  Passenger: 'badge-info',
  Morning: 'badge-gold',
  Afternoon: 'badge-info',
  Evening: 'badge-primary',
  Night: 'badge-navy',
};

export default function StatusBadge({ status, className = '' }) {
  const variant = STATUS_MAP[status] || 'badge-navy';
  return <span className={`badge ${variant} ${className}`}>{status}</span>;
}
