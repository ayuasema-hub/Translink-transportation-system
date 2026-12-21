
import { describe, it, expect } from 'vitest';

import {
  isBookingOpen,
  getTripSeatSummary,
  calculateTotalFare,
  validateVehicleAvailability,
  validateDriverAvailability,
} from '../services/transportLogic.js';

describe('TransLink Transport Logic Tests', () => {

  // 1. Booking deadline tests
  describe('isBookingOpen()', () => {
    const referenceTime = new Date('2026-12-20T08:00:00');

    it('should allow booking before the deadline', () => {
      const trip = {
        status: 'Scheduled',
        bookingDeadline: '2026-12-20T10:00:00',
      };

      expect(isBookingOpen(trip, referenceTime)).toBe(true);
    });

    it('should reject booking after the deadline', () => {
      const trip = {
        status: 'Scheduled',
        bookingDeadline: '2026-12-20T07:00:00',
      };

      expect(isBookingOpen(trip, referenceTime)).toBe(false);
    });

    it('should reject cancelled trips', () => {
      const trip = {
        status: 'Cancelled',
        bookingDeadline: '2026-12-20T10:00:00',
      };

      expect(isBookingOpen(trip, referenceTime)).toBe(false);
    });
  });

  // 2. Seat availability tests
  describe('getTripSeatSummary()', () => {
    const trip = { id: 'T001', vehicleId: 'V001' };

    const vehicles = [
      { id: 'V001', seatCount: 25 },
    ];

    const reservations = [
      { tripId: 'T001', seatNumber: 1, status: 'Occupied' },
      { tripId: 'T001', seatNumber: 2, status: 'Reserved' },
      { tripId: 'T001', seatNumber: 3, status: 'Cancelled' },
    ];

    it('should calculate occupied and reserved seats correctly', () => {
      const result = getTripSeatSummary(
        trip, vehicles, [], reservations
      );

      expect(result.occupiedSeatNumbers).toEqual([1]);
      expect(result.reservedSeatNumbers).toEqual([2]);
      expect(result.bookedCount).toBe(2);
    });

    it('should calculate available seats correctly', () => {
      const result = getTripSeatSummary(
        trip, vehicles, [], reservations
      );

      expect(result.totalSeats).toBe(25);
      expect(result.availableCount).toBe(23);
      expect(result.occupancyRate).toBe(8);
    });
  });

  // 3. Fare calculation tests
  describe('calculateTotalFare()', () => {
    it('should calculate the total fare for multiple legs', () => {
      const legs = [
        { fareAmount: 500 },
        { fareAmount: 300 },
        { fareAmount: 200 },
      ];

      expect(calculateTotalFare(legs)).toBe(1000);
    });

    it('should return zero for an empty booking', () => {
      expect(calculateTotalFare([])).toBe(0);
    });
  });

  // 4. Vehicle availability tests
  describe('validateVehicleAvailability()', () => {
    const vehicle = {
      id: 'V001',
      plateNumber: 'AA-12345',
      status: 'Operational',
    };

    const proposedTrip = {
      departureTime: '2026-12-21T10:00:00',
      arrivalTime: '2026-12-21T12:00:00',
      originLocation: 'Debre Berhan',
    };

    it('should allow an operational vehicle with no conflicting trips', () => {
      const result = validateVehicleAvailability({
        vehicle,
        ...proposedTrip,
        trips: [],
      });

      expect(result.valid).toBe(true);
    });

    it('should reject a vehicle that is not operational', () => {
      const result = validateVehicleAvailability({
        vehicle: { ...vehicle, status: 'Maintenance' },
        ...proposedTrip,
      });

      expect(result.valid).toBe(false);
    });

    it('should reject an overlapping vehicle schedule', () => {
      const trips = [{
        id: 'T002',
        vehicleId: 'V001',
        departureTime: '2026-12-21T08:00:00',
        arrivalTime: '2026-12-21T09:30:00',
        status: 'Scheduled',
      }];

      const result = validateVehicleAvailability({
        vehicle,
        ...proposedTrip,
        trips,
      });

      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Schedule conflict');
    });
  });

  // 5. Driver availability tests
  describe('validateDriverAvailability()', () => {
    const driver = {
      id: 'D001',
      fullName: 'Test Driver',
      status: 'Available',
      maxDailyHours: 10,
    };

    const proposedTrip = {
      departureTime: '2026-12-21T10:00:00',
      arrivalTime: '2026-12-21T12:00:00',
    };

    it('should allow an available driver without conflicts', () => {
      const result = validateDriverAvailability({
        driver,
        ...proposedTrip,
        trips: [],
      });

      expect(result.valid).toBe(true);
    });

    it('should reject an unavailable driver', () => {
      const result = validateDriverAvailability({
        driver: { ...driver, status: 'Inactive' },
        ...proposedTrip,
      });

      expect(result.valid).toBe(false);
    });
  });

});
