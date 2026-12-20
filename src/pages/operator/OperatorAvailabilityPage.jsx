import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import DateTimePicker from '../../components/DateTimePicker';
import FormInput from '../../components/FormInput';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import {
  validateDriverAvailability,
  validateVehicleAvailability,
} from '../../services/transportLogic';
import { getDateTimeLocalValue } from '../../utils/formatters';

export default function OperatorAvailabilityPage() {
  const { db } = useApp();

  const defaultStart = new Date();
  defaultStart.setDate(defaultStart.getDate() + 1);
  defaultStart.setHours(8, 0, 0, 0);
  const defaultEnd = new Date(defaultStart.getTime() + 4.5 * 3600000);

  const [origin, setOrigin] = useState('Addis Ababa');
  const [departureTime, setDepartureTime] = useState(
    getDateTimeLocalValue(defaultStart.toISOString())
  );
  const [arrivalTime, setArrivalTime] = useState(getDateTimeLocalValue(defaultEnd.toISOString()));

  const vehicleChecks = useMemo(() => {
    const depIso = new Date(departureTime).toISOString();
    const arrIso = new Date(arrivalTime).toISOString();
    return db.vehicles.map((vehicle) => ({
      vehicle,
      check: validateVehicleAvailability({
        vehicle,
        departureTime: depIso,
        arrivalTime: arrIso,
        originLocation: origin,
        trips: db.trips,
        routes: db.routes,
      }),
    }));
  }, [db.vehicles, db.trips, db.routes, origin, departureTime, arrivalTime]);

  const driverChecks = useMemo(() => {
    const depIso = new Date(departureTime).toISOString();
    const arrIso = new Date(arrivalTime).toISOString();
    return db.drivers.map((driver) => ({
      driver,
      check: validateDriverAvailability({
        driver,
        departureTime: depIso,
        arrivalTime: arrIso,
        trips: db.trips,
      }),
    }));
  }, [db.drivers, db.trips, departureTime, arrivalTime]);

  return (
    <DashboardLayout
      title="Vehicle & Driver Availability Checker"
      subtitle="Validate fleet turnaround buffers, location continuity, maintenance status, and driver rest/working-hour limits"
    >
      <div className="card mb-6">
        <div className="grid grid-3" style={{ gap: '1rem' }}>
          <FormInput
            label="Planned Origin Hub"
            name="origin"
            type="select"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            options={db.locations.map((l) => ({ value: l.name, label: l.name }))}
          />
          <DateTimePicker
            label="Proposed Departure"
            name="departureTime"
            value={departureTime}
            onChange={(e) => setDepartureTime(e.target.value)}
          />
          <DateTimePicker
            label="Proposed Arrival"
            name="arrivalTime"
            value={arrivalTime}
            onChange={(e) => setArrivalTime(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Vehicle Availability Matrix</h2>
            <span className="text-xs text-muted">Includes 90-min turnaround check</span>
          </div>
          <div className="flex-col gap-3">
            {vehicleChecks.map(({ vehicle, check }) => (
              <div
                key={vehicle.id}
                style={{
                  padding: '0.85rem',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div className="font-semibold text-sm">
                    {vehicle.model} ({vehicle.seatCount} seats)
                  </div>
                  <div className="text-xs text-muted">
                    {vehicle.plateNumber} • Station: {vehicle.currentLocation}
                  </div>
                  <div
                    className="text-xs mt-1"
                    style={{ color: check.valid ? 'var(--color-success-text)' : 'var(--color-danger-text)' }}
                  >
                    {check.reason}
                  </div>
                </div>
                {check.valid ? (
                  <span className="badge badge-success">
                    <CheckCircle2 size={13} /> Eligible
                  </span>
                ) : (
                  <span className="badge badge-danger">
                    <XCircle size={13} /> Unavailable
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Driver Duty &amp; Rest Validation</h2>
            <span className="text-xs text-muted">Includes 2h rest &amp; daily hour limit</span>
          </div>
          <div className="flex-col gap-3">
            {driverChecks.map(({ driver, check }) => (
              <div
                key={driver.id}
                style={{
                  padding: '0.85rem',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{driver.fullName}</span>
                    <StatusBadge status={driver.status} />
                  </div>
                  <div className="text-xs text-muted">
                    Hub: {driver.homeLocation} • Max {driver.maxDailyHours}h/day
                  </div>
                  <div
                    className="text-xs mt-1"
                    style={{ color: check.valid ? 'var(--color-success-text)' : 'var(--color-danger-text)' }}
                  >
                    {check.reason}
                  </div>
                </div>
                {check.valid ? (
                  <span className="badge badge-success">
                    <Clock size={13} /> Ready
                  </span>
                ) : (
                  <span className="badge badge-danger">
                    <XCircle size={13} /> Blocked
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
