import React from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';

export default function DriverProfilePage() {
  const { currentUser, db } = useApp();
  const driverRecord =
    db.drivers.find(
      (d) =>
        d.id === currentUser?.driverId ||
        d.userId === currentUser?.id ||
        d.fullName.toLowerCase() === currentUser?.fullName?.toLowerCase()
    ) || db.drivers[0];

  return (
    <DashboardLayout
      title="Driver Profile"
      subtitle="Read-only driver licensing and home hub details"
    >
      <div className="card" style={{ maxWidth: '580px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">{driverRecord?.fullName}</h2>
            <span className="text-xs text-muted">{currentUser?.email}</span>
          </div>
          <StatusBadge status={driverRecord?.status || 'Available'} />
        </div>

        <div className="grid grid-2" style={{ gap: '1rem' }}>
          <div>
            <div className="text-xs text-muted">Driver ID</div>
            <div className="font-semibold">{driverRecord?.id}</div>
          </div>
          <div>
            <div className="text-xs text-muted">License Number</div>
            <div className="font-semibold">{driverRecord?.licenseNumber}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Home Hub</div>
            <div className="font-semibold">{driverRecord?.homeLocation}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Experience</div>
            <div className="font-semibold">{driverRecord?.experienceYears} Years</div>
          </div>
          <div>
            <div className="text-xs text-muted">Phone</div>
            <div className="font-semibold">{driverRecord?.phone}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Max Daily Hours</div>
            <div className="font-semibold">{driverRecord?.maxDailyHours} hours</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
