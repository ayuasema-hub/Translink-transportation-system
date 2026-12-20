import { getDurationMinutes } from '../utils/formatters.js';

/**
 * Check if a trip's booking deadline is still open relative to referenceTime (defaults to now).
 */
export function isBookingOpen(trip, referenceTime = new Date()) {
  if (!trip) return false;
  if (trip.status === 'Cancelled' || trip.status === 'Completed' || trip.status === 'Arrived') {
    return false;
  }
  const deadline = new Date(trip.bookingDeadline).getTime();
  return referenceTime.getTime() <= deadline;
}

/**
 * Compute taken, reserved, occupied, and available seat numbers for a given trip.
 */
export function getTripSeatSummary(trip, vehicles = [], vehicleSeats = [], seatReservations = []) {
  const vehicle = vehicles.find((v) => v.id === trip?.vehicleId);
  const seats = vehicleSeats.filter((s) => s.vehicleId === trip?.vehicleId);
  const activeRes = seatReservations.filter(
    (r) => r.tripId === trip?.id && r.status !== 'Cancelled'
  );

  const occupiedSeatNumbers = activeRes
    .filter((r) => r.status === 'Occupied')
    .map((r) => r.seatNumber);

  const reservedSeatNumbers = activeRes
    .filter((r) => r.status === 'Reserved')
    .map((r) => r.seatNumber);

  const takenSet = new Set([...occupiedSeatNumbers, ...reservedSeatNumbers]);
  const totalSeats = vehicle?.seatCount || seats.length || 0;
  const availableCount = Math.max(0, totalSeats - takenSet.size);

  return {
    vehicle,
    seats,
    occupiedSeatNumbers,
    reservedSeatNumbers,
    takenSeatNumbers: Array.from(takenSet),
    totalSeats,
    bookedCount: takenSet.size,
    availableCount,
    occupancyRate: totalSeats > 0 ? Math.round((takenSet.size / totalSeats) * 100) : 0,
  };
}

/**
 * Calculate total fare for selected legs.
 */
export function calculateTotalFare(legs = []) {
  return legs.reduce((sum, leg) => sum + Number(leg.fareAmount || 0), 0);
}

/**
 * Check if two time windows overlap with an added turnaround buffer (minutes).
 */
function windowsOverlap(startA, endA, startB, endB, bufferMinutes = 60) {
  const a1 = new Date(startA).getTime();
  const a2 = new Date(endA).getTime() + bufferMinutes * 60000;
  const b1 = new Date(startB).getTime();
  const b2 = new Date(endB).getTime() + bufferMinutes * 60000;
  return a1 < b2 && b1 < a2;
}

/**
 * Validate whether a vehicle can be assigned to a proposed trip.
 * Checks: operational status, schedule overlap + 90-min turnaround/repositioning buffer,
 * and location continuity with its prior trip.
 */
export function validateVehicleAvailability({
  vehicle,
  departureTime,
  arrivalTime,
  originLocation,
  trips = [],
  routes = [],
  ignoreTripId = null,
}) {
  if (!vehicle) {
    return { valid: false, reason: 'No vehicle selected.' };
  }
  if (vehicle.status !== 'Operational') {
    return { valid: false, reason: `Vehicle ${vehicle.plateNumber} is currently ${vehicle.status}.` };
  }

  const routesById = Object.fromEntries(routes.map((r) => [r.id, r]));
  const vehicleTrips = trips
    .filter(
      (t) =>
        t.vehicleId === vehicle.id &&
        t.id !== ignoreTripId &&
        t.status !== 'Cancelled'
    )
    .sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));

  for (const existing of vehicleTrips) {
    if (windowsOverlap(existing.departureTime, existing.arrivalTime, departureTime, arrivalTime, 90)) {
      const r = routesById[existing.routeId];
      return {
        valid: false,
        reason: `Schedule conflict with ${existing.id} (${r?.origin || ''} → ${r?.destination || ''}) including 90-min turnaround buffer.`,
      };
    }
  }

  // Location continuity check against latest preceding trip
  const depTs = new Date(departureTime).getTime();
  const priorTrips = vehicleTrips.filter((t) => new Date(t.arrivalTime).getTime() <= depTs);
  if (priorTrips.length > 0) {
    const latestPrior = priorTrips[priorTrips.length - 1];
    const priorRoute = routesById[latestPrior.routeId];
    if (priorRoute && originLocation && priorRoute.destination !== originLocation) {
      const gapMinutes = (depTs - new Date(latestPrior.arrivalTime).getTime()) / 60000;
      if (gapMinutes < 360) {
        return {
          valid: false,
          reason: `Vehicle ends previous trip ${latestPrior.id} in ${priorRoute.destination} and cannot reposition to ${originLocation} in ${Math.round(gapMinutes)} mins.`,
        };
      }
    }
  }

  return { valid: true, reason: 'Available for assignment' };
}

/**
 * Validate whether a driver can be assigned to a proposed trip.
 * Checks: active status, overlapping trips + required 120-min rest period, and daily working-hour limit.
 */
export function validateDriverAvailability({
  driver,
  departureTime,
  arrivalTime,
  trips = [],
  ignoreTripId = null,
}) {
  if (!driver) {
    return { valid: false, reason: 'No driver selected.' };
  }
  if (driver.status !== 'Available' && driver.status !== 'On Duty') {
    return { valid: false, reason: `Driver ${driver.fullName} is currently ${driver.status}.` };
  }

  const driverTrips = trips.filter(
    (t) =>
      t.driverId === driver.id &&
      t.id !== ignoreTripId &&
      t.status !== 'Cancelled'
  );

  for (const existing of driverTrips) {
    if (windowsOverlap(existing.departureTime, existing.arrivalTime, departureTime, arrivalTime, 120)) {
      return {
        valid: false,
        reason: `Driver has conflict or insufficient 2-hour rest period with trip ${existing.id}.`,
      };
    }
  }

  // Working-hour check on departure date
  const depDay = new Date(departureTime).toDateString();
  const existingMinutesSameDay = driverTrips
    .filter((t) => new Date(t.departureTime).toDateString() === depDay)
    .reduce((sum, t) => sum + getDurationMinutes(t.departureTime, t.arrivalTime), 0);

  const proposedMinutes = getDurationMinutes(departureTime, arrivalTime);
  const totalHours = (existingMinutesSameDay + proposedMinutes) / 60;
  const maxHours = driver.maxDailyHours || 10;

  if (totalHours > maxHours) {
    return {
      valid: false,
      reason: `Assigning this trip would exceed driver's ${maxHours}h daily limit (${totalHours.toFixed(1)}h total).`,
    };
  }

  return { valid: true, reason: 'Driver available' };
}

/**
 * Module 10: Vehicle Cost Evaluation and Substitution Engine.
 * Evaluates trips within 12 hours of departure (or any upcoming scheduled trip on demand),
 * calculates revenue vs operating cost, and recommends smaller/cheaper operational vehicles
 * that can fit all confirmed passengers and pass scheduling & driver checks.
 */
export function evaluateTripCostAndSubstitution({
  trip,
  route,
  vehicles = [],
  vehicleSeats = [],
  seatReservations = [],
  drivers = [],
  trips = [],
  substitutions = [],
}) {
  const summary = getTripSeatSummary(trip, vehicles, vehicleSeats, seatReservations);
  const currentVehicle = summary.vehicle;
  if (!currentVehicle || !route) return null;

  const hoursUntilDeparture = (new Date(trip.departureTime).getTime() - Date.now()) / 3600000;
  const within12HourWindow = hoursUntilDeparture <= 12 && hoursUntilDeparture > -1;

  const confirmedPassengers = summary.bookedCount;
  const expectedRevenue = confirmedPassengers * Number(trip.ticketPrice || 0);
  const currentCost = Number(currentVehicle.estimatedOperatingCost || 0);
  const netMargin = expectedRevenue - currentCost;

  // Check if already evaluated/substituted
  const existingSub = substitutions.find(
    (s) => s.tripId === trip.id && s.status === 'Pending'
  );

  // Find suitable cheaper alternative vehicles
  const candidates = vehicles
    .filter((v) => {
      if (v.id === currentVehicle.id) return false;
      if (v.status !== 'Operational') return false;
      if (v.seatCount < confirmedPassengers) return false;
      if (Number(v.estimatedOperatingCost) >= currentCost) return false;
      // Prefer vehicles stationed at route origin (or unassigned at origin)
      if (v.currentLocation && route.origin && v.currentLocation !== route.origin) return false;
      const vehCheck = validateVehicleAvailability({
        vehicle: v,
        departureTime: trip.departureTime,
        arrivalTime: trip.arrivalTime,
        originLocation: route.origin,
        trips,
        routes: [route],
        ignoreTripId: trip.id,
      });
      return vehCheck.valid;
    })
    .sort((a, b) => Number(a.estimatedOperatingCost) - Number(b.estimatedOperatingCost));

  let recommendedAlternative = null;
  let recommendedDriver = null;

  for (const cand of candidates) {
    // Verify current trip driver or an available driver can operate this candidate
    const currentDriver = drivers.find((d) => d.id === trip.driverId);
    const currentDriverCheck = currentDriver
      ? validateDriverAvailability({
          driver: currentDriver,
          departureTime: trip.departureTime,
          arrivalTime: trip.arrivalTime,
          trips,
          ignoreTripId: trip.id,
        })
      : { valid: false };

    if (currentDriverCheck.valid) {
      recommendedAlternative = cand;
      recommendedDriver = currentDriver;
      break;
    }

    const altDriver = drivers.find((d) => {
      if (d.homeLocation && d.homeLocation !== route.origin) return false;
      return validateDriverAvailability({
        driver: d,
        departureTime: trip.departureTime,
        arrivalTime: trip.arrivalTime,
        trips,
      }).valid;
    });

    if (altDriver) {
      recommendedAlternative = cand;
      recommendedDriver = altDriver;
      break;
    }
  }

  const costSavings = recommendedAlternative
    ? currentCost - Number(recommendedAlternative.estimatedOperatingCost)
    : 0;

  const shouldRecommend =
    Boolean(recommendedAlternative) &&
    costSavings > 0 &&
    (expectedRevenue < currentCost || summary.occupancyRate < 40);

  return {
    trip,
    route,
    currentVehicle,
    confirmedPassengers,
    capacity: currentVehicle.seatCount,
    occupancyRate: summary.occupancyRate,
    expectedRevenue,
    currentCost,
    netMargin,
    hoursUntilDeparture: Math.round(hoursUntilDeparture * 10) / 10,
    within12HourWindow,
    recommendedAlternative,
    recommendedDriver,
    costSavings,
    shouldRecommend,
    existingPendingSub: existingSub || null,
  };
}

/**
 * Demonstration cancellation policy:
 * Bookings may be cancelled while Confirmed and at least 2 hours before earliest leg departure.
 */
export function evaluateCancellationPolicy(booking, legs = [], tripsById = {}) {
  if (!booking || booking.status !== 'Confirmed') {
    return { allowed: false, reason: 'Only confirmed bookings can be cancelled.' };
  }
  const depTimes = legs
    .map((l) => tripsById[l.tripId]?.departureTime)
    .filter(Boolean)
    .map((iso) => new Date(iso).getTime());

  if (depTimes.length === 0) {
    return { allowed: true, refundPercent: 90, reason: '90% simulated refund applies.' };
  }

  const earliest = Math.min(...depTimes);
  const hoursRemaining = (earliest - Date.now()) / 3600000;

  if (hoursRemaining < 2) {
    return {
      allowed: false,
      reason: 'Cancellation closed within 2 hours of departure under demonstration policy.',
    };
  }
  if (hoursRemaining >= 24) {
    return {
      allowed: true,
      refundPercent: 100,
      reason: 'Full 100% simulated refund (cancelled 24+ hours before departure).',
    };
  }
  return {
    allowed: true,
    refundPercent: 85,
    reason: '85% simulated refund (15% late-cancellation fee within 24 hours).',
  };
}
