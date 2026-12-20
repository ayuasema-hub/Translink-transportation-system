import { createSeedData } from '../data/seedData.js';

const STORAGE_KEY = 'translink_ethiopia_demo_db_v2';
const SESSION_KEY = 'translink_ethiopia_demo_session_v1';

export const COLLECTION_NAMES = [
  'roles',
  'users',
  'locations',
  'routes',
  'vehicles',
  'vehicleSeats',
  'drivers',
  'trips',
  'bookings',
  'bookingLegs',
  'seatReservations',
  'payments',
  'vehicleAssignments',
  'vehicleSubstitutions',
  'notifications',
];

export function initializeDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    // Ensure all 15 collections exist even if partial data was stored
    const seed = createSeedData();
    const merged = {};
    for (const key of COLLECTION_NAMES) {
      merged[key] = Array.isArray(parsed[key]) ? parsed[key] : seed[key];
    }
    return merged;
  } catch (err) {
    console.error('Failed to read demonstration storage:', err);
    const seed = createSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveDatabase(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDatabase() {
  const seed = createSeedData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

export function getSessionUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSessionUser(user, remember = true) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  if (remember) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export function clearSessionUser() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}
