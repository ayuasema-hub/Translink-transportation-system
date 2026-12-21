import React, { useMemo, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/DataTable';
import SearchBar from '../../components/SearchBar';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils/formatters';

export default function OperatorHistoryPage() {
  const { db } = useApp();
  const [search, setSearch] = useState('');

  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);
  const driversById = useMemo(() => Object.fromEntries(db.drivers.map((d) => [d.id, d])), [db.drivers]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return db.vehicleAssignments.filter((a) => {
      const v = vehiclesById[a.vehicleId];
      const d = driversById[a.driverId];
      return (
        !q ||
        a.tripId.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q) ||
        v?.model.toLowerCase().includes(q) ||
        d?.fullName.toLowerCase().includes(q)
      );
    });
  }, [db.vehicleAssignments, vehiclesById, driversById, search]);

  const columns = [
    { key: 'id', label: 'Log ID', sortable: true },
    { key: 'tripId', label: 'Trip ID', sortable: true },
    {
      key: 'vehicleId',
      label: 'Vehicle',
      render: (a) => {
        const v = vehiclesById[a.vehicleId];
        return v ? `${v.model} (${v.plateNumber})` : a.vehicleId;
      },
    },
    {
      key: 'driverId',
      label: 'Driver',
      render: (a) => driversById[a.driverId]?.fullName || a.driverId,
    },
    { key: 'reason', label: 'Assignment Reason' },
    { key: 'assignedBy', label: 'Recorded By' },
    {
      key: 'assignedAt',
      label: 'Timestamp',
      sortable: true,
      render: (a) => formatDateTime(a.assignedAt),
    },
    {
      key: 'status',
      label: 'Status',
      render: (a) => <StatusBadge status={a.status} />,
    },
  ];

  return (
    <DashboardLayout
      title="Vehicle Assignment History"
      subtitle="Audit trail of initial vehicle allocations and approved cost-based substitutions"
    >
      <div className="card mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search trip ID, vehicle, driver, or reason..."
        />
      </div>

      <DataTable columns={columns} data={filtered} />
    </DashboardLayout>
  );
}
