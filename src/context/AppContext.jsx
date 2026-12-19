import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  initializeDatabase,
  saveDatabase,
  resetDatabase,
  getSessionUser,
  setSessionUser,
  clearSessionUser,
} from '../services/storageService';
import { buildVehicleSeats } from '../data/seedData';
import { generateId, generateReference } from '../utils/idGenerator';
import {
  isBookingOpen,
  getTripSeatSummary,
  validateVehicleAvailability,
  validateDriverAvailability,
} from '../services/transportLogic';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => initializeDatabase());
  const [currentUser, setCurrentUser] = useState(() => getSessionUser());
  const [language, setLanguage] = useState('en');

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'am' : 'en'));
  }, []);

  const updateDb = useCallback((updater) => {
    setDb((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveDatabase(next);
      return next;
    });
  }, []);

  // --- Auth Actions (Demonstration Only) ---
  const login = useCallback(
    (email, password) => {
      const normalized = email.trim().toLowerCase();
      const found = db.users.find(
        (u) => u.email.toLowerCase() === normalized && u.password === password
      );
      if (!found) {
        return { ok: false, error: 'Invalid demonstration email or password.' };
      }
      if (found.status !== 'Active') {
        return { ok: false, error: 'This demonstration account is currently inactive.' };
      }
      setSessionUser(found, true);
      setCurrentUser(found);
      return { ok: true, user: found };
    },
    [db.users]
  );

  const register = useCallback(
    ({ fullName, email, phone, password, city }) => {
      const normalized = email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser = {
        id: generateId('USR'),
        fullName: fullName.trim(),
        email: normalized,
        phone: phone.trim(),
        password,
        role: 'Passenger',
        status: 'Active',
        city: city?.trim() || 'Addis Ababa',
        createdAt: new Date().toISOString(),
      };
      updateDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        notifications: [
          {
            id: generateId('NTF'),
            userId: newUser.id,
            title: 'Welcome to TransLink Ethiopia',
            message: 'Your demonstration passenger account is ready. Search intercity trips to get started.',
            type: 'Account',
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      setSessionUser(newUser, true);
      setCurrentUser(newUser);
      return { ok: true, user: newUser };
    },
    [db.users, updateDb]
  );

  const logout = useCallback(() => {
    clearSessionUser();
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    (userId, updates) => {
      updateDb((prev) => {
        const users = prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u));
        return { ...prev, users };
      });
      if (currentUser?.id === userId) {
        const updated = { ...currentUser, ...updates };
        setSessionUser(updated, true);
        setCurrentUser(updated);
      }
    },
    [currentUser, updateDb]
  );

  // --- Admin: Users & Roles ---
  const saveUser = useCallback(
    (userPayload) => {
      updateDb((prev) => {
        const exists = prev.users.some((u) => u.id === userPayload.id);
        const users = exists
          ? prev.users.map((u) => (u.id === userPayload.id ? { ...u, ...userPayload } : u))
          : [
              ...prev.users,
              {
                ...userPayload,
                id: generateId('USR'),
                createdAt: new Date().toISOString(),
              },
            ];
        return { ...prev, users };
      });
    },
    [updateDb]
  );

  const deleteUser = useCallback(
    (userId) => {
      updateDb((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
      }));
    },
    [updateDb]
  );

  // --- Vehicles ---
  const saveVehicle = useCallback(
    (vehiclePayload) => {
      updateDb((prev) => {
        const exists = prev.vehicles.some((v) => v.id === vehiclePayload.id);
        if (exists) {
          const old = prev.vehicles.find((v) => v.id === vehiclePayload.id);
          const seatCountChanged = Number(old.seatCount) !== Number(vehiclePayload.seatCount);
          const vehicles = prev.vehicles.map((v) =>
            v.id === vehiclePayload.id
              ? { ...v, ...vehiclePayload, capacity: Number(vehiclePayload.seatCount) }
              : v
          );
          const vehicleSeats = seatCountChanged
            ? [
                ...prev.vehicleSeats.filter((s) => s.vehicleId !== vehiclePayload.id),
                ...buildVehicleSeats(vehiclePayload.id, Number(vehiclePayload.seatCount)),
              ]
            : prev.vehicleSeats;
          return { ...prev, vehicles, vehicleSeats };
        }

        const newId = generateId('VEH');
        const newVehicle = {
          ...vehiclePayload,
          id: newId,
          capacity: Number(vehiclePayload.seatCount),
          seatCount: Number(vehiclePayload.seatCount),
        };
        return {
          ...prev,
          vehicles: [...prev.vehicles, newVehicle],
          vehicleSeats: [
            ...prev.vehicleSeats,
            ...buildVehicleSeats(newId, Number(vehiclePayload.seatCount)),
          ],
        };
      });
    },
    [updateDb]
  );

  const deleteVehicle = useCallback(
    (vehicleId) => {
      updateDb((prev) => ({
        ...prev,
        vehicles: prev.vehicles.filter((v) => v.id !== vehicleId),
        vehicleSeats: prev.vehicleSeats.filter((s) => s.vehicleId !== vehicleId),
      }));
    },
    [updateDb]
  );

  // --- Drivers ---
  const saveDriver = useCallback(
    (driverPayload) => {
      updateDb((prev) => {
        const exists = prev.drivers.some((d) => d.id === driverPayload.id);
        const drivers = exists
          ? prev.drivers.map((d) => (d.id === driverPayload.id ? { ...d, ...driverPayload } : d))
          : [...prev.drivers, { ...driverPayload, id: generateId('DRV') }];
        return { ...prev, drivers };
      });
    },
    [updateDb]
  );

  const deleteDriver = useCallback(
    (driverId) => {
      updateDb((prev) => ({
        ...prev,
        drivers: prev.drivers.filter((d) => d.id !== driverId),
      }));
    },
    [updateDb]
  );

  // --- Locations ---
  const saveLocation = useCallback(
    (locPayload) => {
      updateDb((prev) => {
        const exists = prev.locations.some((l) => l.id === locPayload.id);
        const locations = exists
          ? prev.locations.map((l) => (l.id === locPayload.id ? { ...l, ...locPayload } : l))
          : [...prev.locations, { ...locPayload, id: generateId('LOC') }];
        return { ...prev, locations };
      });
    },
    [updateDb]
  );

  const deleteLocation = useCallback(
    (locId) => {
      updateDb((prev) => ({
        ...prev,
        locations: prev.locations.filter((l) => l.id !== locId),
      }));
    },
    [updateDb]
  );

  // --- Routes ---
  const saveRoute = useCallback(
    (routePayload) => {
      updateDb((prev) => {
        const exists = prev.routes.some((r) => r.id === routePayload.id);
        const routes = exists
          ? prev.routes.map((r) => (r.id === routePayload.id ? { ...r, ...routePayload } : r))
          : [...prev.routes, { ...routePayload, id: generateId('RTE') }];
        return { ...prev, routes };
      });
    },
    [updateDb]
  );

  const deleteRoute = useCallback(
    (routeId) => {
      updateDb((prev) => ({
        ...prev,
        routes: prev.routes.filter((r) => r.id !== routeId),
      }));
    },
    [updateDb]
  );

  // --- Trips & Scheduling (with strict Vehicle & Driver validation) ---
  const saveTrip = useCallback(
    (tripPayload) => {
      const route = db.routes.find((r) => r.id === tripPayload.routeId);
      const vehicle = db.vehicles.find((v) => v.id === tripPayload.vehicleId);
      const driver = db.drivers.find((d) => d.id === tripPayload.driverId);

      if (!route) return { ok: false, error: 'Selected route was not found.' };
      if (new Date(tripPayload.arrivalTime) <= new Date(tripPayload.departureTime)) {
        return { ok: false, error: 'Arrival date/time must be after departure date/time.' };
      }
      if (new Date(tripPayload.bookingDeadline) >= new Date(tripPayload.departureTime)) {
        return { ok: false, error: 'Booking deadline must be earlier than departure time.' };
      }

      const vehCheck = validateVehicleAvailability({
        vehicle,
        departureTime: tripPayload.departureTime,
        arrivalTime: tripPayload.arrivalTime,
        originLocation: route.origin,
        trips: db.trips,
        routes: db.routes,
        ignoreTripId: tripPayload.id || null,
      });
      if (!vehCheck.valid) return { ok: false, error: vehCheck.reason };

      const drvCheck = validateDriverAvailability({
        driver,
        departureTime: tripPayload.departureTime,
        arrivalTime: tripPayload.arrivalTime,
        trips: db.trips,
        ignoreTripId: tripPayload.id || null,
      });
      if (!drvCheck.valid) return { ok: false, error: drvCheck.reason };

      const isEdit = Boolean(tripPayload.id && db.trips.some((t) => t.id === tripPayload.id));
      const tripId = isEdit ? tripPayload.id : generateId('TRP');

      updateDb((prev) => {
        const trips = isEdit
          ? prev.trips.map((t) => (t.id === tripId ? { ...t, ...tripPayload } : t))
          : [...prev.trips, { ...tripPayload, id: tripId }];

        const assignmentRecord = {
          id: generateId('ASN'),
          tripId,
          vehicleId: tripPayload.vehicleId,
          driverId: tripPayload.driverId,
          assignedAt: new Date().toISOString(),
          assignedBy: currentUser?.fullName || 'Operator',
          reason: isEdit ? 'Trip schedule/assignment updated' : 'New scheduled trip allocation',
          status: 'Active',
        };

        return {
          ...prev,
          trips,
          vehicleAssignments: [assignmentRecord, ...prev.vehicleAssignments],
        };
      });

      return { ok: true, tripId };
    },
    [currentUser, db.drivers, db.routes, db.trips, db.vehicles, updateDb]
  );

  const updateTripStatus = useCallback(
    (tripId, status) => {
      updateDb((prev) => {
        const trips = prev.trips.map((t) => (t.id === tripId ? { ...t, status } : t));
        const trip = prev.trips.find((t) => t.id === tripId);
        const route = trip ? prev.routes.find((r) => r.id === trip.routeId) : null;

        // Notify booked passengers of trip status milestones
        const relatedBookingIds = Array.from(
          new Set(prev.bookingLegs.filter((l) => l.tripId === tripId).map((l) => l.bookingId))
        );
        const affectedUserIds = Array.from(
          new Set(
            prev.bookings
              .filter((b) => relatedBookingIds.includes(b.id) && b.status === 'Confirmed')
              .map((b) => b.userId)
          )
        );

        const newNotifications = affectedUserIds.map((uid) => ({
          id: generateId('NTF'),
          userId: uid,
          title: `Trip Status Update: ${status}`,
          message: `Your trip ${route?.origin || ''} → ${route?.destination || ''} (${tripId}) is now marked as ${status}.`,
          type: 'Trip Schedule Change',
          read: false,
          createdAt: new Date().toISOString(),
        }));

        // Update vehicle currentLocation upon arrival
        let vehicles = prev.vehicles;
        if (status === 'Arrived' && trip && route) {
          vehicles = prev.vehicles.map((v) =>
            v.id === trip.vehicleId ? { ...v, currentLocation: route.destination } : v
          );
        }

        return {
          ...prev,
          trips,
          vehicles,
          notifications: [...newNotifications, ...prev.notifications],
        };
      });
    },
    [updateDb]
  );

  // --- Booking & Payment Simulation (One-Way & Round-Trip) ---
  const createBookingWithPayment = useCallback(
    ({
      passengerUserId,
      passengerName,
      passengerPhone,
      tripType, // 'one-way' | 'round-trip'
      passengerCount,
      legsPayload, // [{ tripId, legType, seatNumbers, fareAmount }]
      paymentMethod,
      simulateFailure = false,
    }) => {
      if (!legsPayload || legsPayload.length === 0) {
        return { ok: false, error: 'No trip legs provided.' };
      }
      if (tripType === 'round-trip' && legsPayload.length !== 2) {
        return {
          ok: false,
          error: 'Round-trip booking requires both an outbound and a return journey.',
        };
      }

      // Validate deadlines & seat availability for every leg before confirming
      for (const leg of legsPayload) {
        const trip = db.trips.find((t) => t.id === leg.tripId);
        if (!trip) return { ok: false, error: 'Selected trip no longer exists.' };
        if (!isBookingOpen(trip)) {
          return {
            ok: false,
            error: 'Booking for this trip is closed. Please select another departure.',
          };
        }
        if (!leg.seatNumbers || leg.seatNumbers.length !== passengerCount) {
          return {
            ok: false,
            error: `Please select ${passengerCount} seat(s) for the ${leg.legType} journey.`,
          };
        }
        const seatSummary = getTripSeatSummary(
          trip,
          db.vehicles,
          db.vehicleSeats,
          db.seatReservations
        );
        const conflict = leg.seatNumbers.find((s) => seatSummary.takenSeatNumbers.includes(s));
        if (conflict) {
          return {
            ok: false,
            error: `Seat ${conflict} on ${leg.legType} trip was just reserved. Please pick another seat.`,
          };
        }
      }

      const totalAmount = legsPayload.reduce((sum, l) => sum + Number(l.fareAmount), 0);

      // If payment failure simulation requested
      if (simulateFailure) {
        const failedPayment = {
          id: generateId('PAY'),
          bookingId: null,
          bookingReference: 'N/A',
          userId: passengerUserId,
          method: paymentMethod,
          amount: totalAmount,
          status: 'Failed',
          transactionRef: generateReference('FAIL'),
          paidAt: new Date().toISOString(),
        };
        updateDb((prev) => ({
          ...prev,
          payments: [failedPayment, ...prev.payments],
        }));
        return {
          ok: false,
          paymentFailed: true,
          payment: failedPayment,
          error: `Simulated ${paymentMethod} payment declined. No booking was confirmed.`,
        };
      }

      const bookingId = generateId('BKG');
      const bookingReference = generateReference('TL');
      const nowIso = new Date().toISOString();

      const newBooking = {
        id: bookingId,
        bookingReference,
        userId: passengerUserId,
        passengerName,
        passengerPhone,
        tripType,
        passengerCount,
        totalAmount,
        status: 'Confirmed',
        paymentStatus: paymentMethod === 'Cash' ? 'Pending' : 'Paid',
        createdAt: nowIso,
      };

      const newLegs = legsPayload.map((l) => ({
        id: generateId('LEG'),
        bookingId,
        tripId: l.tripId,
        legType: l.legType,
        seatNumbers: l.seatNumbers,
        fareAmount: l.fareAmount,
        boardingPoint: l.boardingPoint || '',
        dropoffPoint: l.dropoffPoint || '',
      }));

      const newReservations = [];
      newLegs.forEach((leg) => {
        leg.seatNumbers.forEach((seatNum) => {
          newReservations.push({
            id: generateId('RES'),
            tripId: leg.tripId,
            bookingId,
            legId: leg.id,
            seatNumber: seatNum,
            passengerName,
            status: paymentMethod === 'Cash' ? 'Reserved' : 'Occupied',
          });
        });
      });

      const methodPrefix =
        paymentMethod === 'Telebirr'
          ? 'TB'
          : paymentMethod === 'CBE Birr'
            ? 'CBE'
            : paymentMethod === 'Amole'
              ? 'AML'
              : 'CASH';

      const newPayment = {
        id: generateId('PAY'),
        bookingId,
        bookingReference,
        userId: passengerUserId,
        method: paymentMethod,
        amount: totalAmount,
        status: paymentMethod === 'Cash' ? 'Pending' : 'Paid',
        transactionRef: generateReference(methodPrefix),
        paidAt: nowIso,
      };

      const newNotifications = [
        {
          id: generateId('NTF'),
          userId: passengerUserId,
          title: `Booking Confirmed — ${bookingReference}`,
          message: `Your ${tripType} booking (${passengerCount} passenger${passengerCount > 1 ? 's' : ''}) totaling ${totalAmount} ETB is confirmed.`,
          type: 'Booking Confirmation',
          read: false,
          createdAt: nowIso,
        },
        {
          id: generateId('NTF'),
          userId: passengerUserId,
          title: `Payment Simulation (${paymentMethod})`,
          message: `Transaction Ref ${newPayment.transactionRef} for ${totalAmount} ETB (${newPayment.status}).`,
          type: 'Payment Confirmation',
          read: false,
          createdAt: nowIso,
        },
      ];

      updateDb((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        bookingLegs: [...prev.bookingLegs, ...newLegs],
        seatReservations: [...prev.seatReservations, ...newReservations],
        payments: [newPayment, ...prev.payments],
        notifications: [...newNotifications, ...prev.notifications],
      }));

      return {
        ok: true,
        booking: newBooking,
        legs: newLegs,
        payment: newPayment,
      };
    },
    [db.seatReservations, db.trips, db.vehicleSeats, db.vehicles, updateDb]
  );

  const cancelBooking = useCallback(
    (bookingId, reasonText = 'Cancelled by passenger under demonstration policy') => {
      updateDb((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target) return prev;

        const bookings = prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'Cancelled',
                paymentStatus: b.paymentStatus === 'Paid' ? 'Refunded' : 'Cancelled',
              }
            : b
        );
        const seatReservations = prev.seatReservations.map((r) =>
          r.bookingId === bookingId ? { ...r, status: 'Cancelled' } : r
        );
        const payments = prev.payments.map((p) =>
          p.bookingId === bookingId && p.status === 'Paid' ? { ...p, status: 'Refunded' } : p
        );
        const notif = {
          id: generateId('NTF'),
          userId: target.userId,
          title: `Booking Cancelled — ${target.bookingReference}`,
          message: `${reasonText}. Seats have been released back to trip inventory.`,
          type: 'Booking Cancellation',
          read: false,
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          bookings,
          seatReservations,
          payments,
          notifications: [notif, ...prev.notifications],
        };
      });
    },
    [updateDb]
  );

  // --- Module 10: Vehicle Substitution Approval / Rejection ---
  const processVehicleSubstitution = useCallback(
    ({ tripId, newVehicleId, newDriverId, action, reason = '' }) => {
      updateDb((prev) => {
        const trip = prev.trips.find((t) => t.id === tripId);
        if (!trip) return prev;
        const oldVehicle = prev.vehicles.find((v) => v.id === trip.vehicleId);
        const newVehicle = prev.vehicles.find((v) => v.id === newVehicleId);
        const route = prev.routes.find((r) => r.id === trip.routeId);
        const nowIso = new Date().toISOString();

        const subRecord = {
          id: generateId('SUB'),
          tripId,
          originalVehicleId: trip.vehicleId,
          proposedVehicleId: newVehicleId,
          originalDriverId: trip.driverId,
          proposedDriverId: newDriverId || trip.driverId,
          originalCost: oldVehicle?.estimatedOperatingCost || 0,
          proposedCost: newVehicle?.estimatedOperatingCost || 0,
          status: action === 'Approve' ? 'Approved' : 'Rejected',
          reviewedBy: currentUser?.fullName || 'Operator',
          reviewedAt: nowIso,
          notes: reason,
        };

        if (action !== 'Approve') {
          return {
            ...prev,
            vehicleSubstitutions: [subRecord, ...prev.vehicleSubstitutions],
          };
        }

        // Preserve all active bookings & ticket prices; remap seats sequentially onto the new vehicle layout
        const newSeats = prev.vehicleSeats
          .filter((s) => s.vehicleId === newVehicleId)
          .map((s) => s.seatNumber);

        const activeTripReservations = prev.seatReservations.filter(
          (r) => r.tripId === tripId && r.status !== 'Cancelled'
        );

        let seatCursor = 0;
        const remappedSeatByResId = {};
        const remappedSeatsByLegId = {};

        activeTripReservations.forEach((res) => {
          const assignedSeat = newSeats[seatCursor] || res.seatNumber;
          seatCursor += 1;
          remappedSeatByResId[res.id] = assignedSeat;
          if (!remappedSeatsByLegId[res.legId]) remappedSeatsByLegId[res.legId] = [];
          remappedSeatsByLegId[res.legId].push(assignedSeat);
        });

        const seatReservations = prev.seatReservations.map((r) =>
          remappedSeatByResId[r.id] ? { ...r, seatNumber: remappedSeatByResId[r.id] } : r
        );

        const bookingLegs = prev.bookingLegs.map((l) =>
          remappedSeatsByLegId[l.id] ? { ...l, seatNumbers: remappedSeatsByLegId[l.id] } : l
        );

        // Update trip vehicle & driver (DO NOT change ticketPrice!)
        const trips = prev.trips.map((t) =>
          t.id === tripId
            ? { ...t, vehicleId: newVehicleId, driverId: newDriverId || t.driverId }
            : t
        );

        // Preserve vehicle assignment history
        const assignmentRecord = {
          id: generateId('ASN'),
          tripId,
          vehicleId: newVehicleId,
          driverId: newDriverId || trip.driverId,
          assignedAt: nowIso,
          assignedBy: currentUser?.fullName || 'Operator',
          reason: `Cost-optimized substitution from ${oldVehicle?.model} (${oldVehicle?.plateNumber})`,
          status: 'Active',
        };

        // Notify all affected confirmed passengers
        const affectedBookingIds = Array.from(
          new Set(prev.bookingLegs.filter((l) => l.tripId === tripId).map((l) => l.bookingId))
        );
        const affectedUsers = Array.from(
          new Set(
            prev.bookings
              .filter((b) => affectedBookingIds.includes(b.id) && b.status === 'Confirmed')
              .map((b) => b.userId)
          )
        );

        const passengerNotifs = affectedUsers.map((uid) => ({
          id: generateId('NTF'),
          userId: uid,
          title: `Vehicle Update for ${route?.origin || ''} → ${route?.destination || ''}`,
          message: `Your trip ${tripId} will now operate using ${newVehicle?.model} (${newVehicle?.plateNumber}). Your ticket price remains unchanged and your seat has been updated seamlessly.`,
          type: 'Vehicle Substitution',
          read: false,
          createdAt: nowIso,
        }));

        return {
          ...prev,
          trips,
          seatReservations,
          bookingLegs,
          vehicleSubstitutions: [subRecord, ...prev.vehicleSubstitutions],
          vehicleAssignments: [assignmentRecord, ...prev.vehicleAssignments],
          notifications: [...passengerNotifs, ...prev.notifications],
        };
      });
    },
    [currentUser, updateDb]
  );

  // --- Notifications ---
  const markNotificationRead = useCallback(
    (notifId) => {
      updateDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notifId ? { ...n, read: true } : n
        ),
      }));
    },
    [updateDb]
  );

  const markAllNotificationsRead = useCallback(
    (userId) => {
      updateDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.userId === userId ? { ...n, read: true } : n
        ),
      }));
    },
    [updateDb]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetDatabase();
    setDb(fresh);
    if (currentUser) {
      const matching = fresh.users.find((u) => u.email === currentUser.email) || null;
      if (matching) {
        setSessionUser(matching, true);
        setCurrentUser(matching);
      } else {
        clearSessionUser();
        setCurrentUser(null);
      }
    }
  }, [currentUser]);

  const value = useMemo(
    () => ({
      db,
      currentUser,
      language,
      toggleLanguage,
      login,
      register,
      logout,
      updateProfile,
      saveUser,
      deleteUser,
      saveVehicle,
      deleteVehicle,
      saveDriver,
      deleteDriver,
      saveLocation,
      deleteLocation,
      saveRoute,
      deleteRoute,
      saveTrip,
      updateTripStatus,
      createBookingWithPayment,
      cancelBooking,
      processVehicleSubstitution,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    }),
    [
      db,
      currentUser,
      language,
      toggleLanguage,
      login,
      register,
      logout,
      updateProfile,
      saveUser,
      deleteUser,
      saveVehicle,
      deleteVehicle,
      saveDriver,
      deleteDriver,
      saveLocation,
      deleteLocation,
      saveRoute,
      deleteRoute,
      saveTrip,
      updateTripStatus,
      createBookingWithPayment,
      cancelBooking,
      processVehicleSubstitution,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
