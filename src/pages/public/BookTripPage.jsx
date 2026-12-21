import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  AlertTriangle,
  Printer,
  Bus,
  RefreshCw,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import TripCard from '../../components/TripCard';
import SeatMap from '../../components/SeatMap';
import StatusBadge from '../../components/StatusBadge';
import FormInput from '../../components/FormInput';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { getTripSeatSummary, isBookingOpen } from '../../services/transportLogic';
import {
  formatCurrency,
  formatDateTime,
  getDateInputValue,
  getDeparturePeriod,
} from '../../utils/formatters';

const PAYMENT_METHODS = [
  { id: 'Telebirr', label: 'Telebirr Mobile Money (Demo)', desc: 'Simulated instant mobile wallet transfer' },
  { id: 'CBE Birr', label: 'CBE Birr (Demo)', desc: 'Simulated Commercial Bank of Ethiopia wallet' },
  { id: 'Amole', label: 'Amole Digital Wallet (Demo)', desc: 'Simulated Dashen Bank Amole checkout' },
  { id: 'Cash', label: 'Cash at Terminal (Demo)', desc: 'Reserve seat now and pay cash before boarding' },
];

export default function BookTripPage() {
  const { db, currentUser, login, createBookingWithPayment } = useApp();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const returnDefault = new Date();
  returnDefault.setDate(returnDefault.getDate() + 3);

  const [tripType, setTripType] = useState(searchParams.get('tripType') || 'one-way');
  const [origin, setOrigin] = useState(searchParams.get('origin') || 'Addis Ababa');
  const [destination, setDestination] = useState(searchParams.get('destination') || 'Hawassa');
  const [departureDate, setDepartureDate] = useState(
    searchParams.get('departureDate') || getDateInputValue(tomorrow.toISOString())
  );
  const [returnDate, setReturnDate] = useState(
    searchParams.get('returnDate') || getDateInputValue(returnDefault.toISOString())
  );
  const [matchExactDate, setMatchExactDate] = useState(false);
  const [periodFilter, setPeriodFilter] = useState('All');
  const [passengerCount, setPassengerCount] = useState(
    Number(searchParams.get('passengers')) || 1
  );

  // Booking wizard state
  const [step, setStep] = useState(1); // 1: Search/Select Trips, 2: Select Seats, 3: Review & Payment, 4: Confirmation
  const [selectedOutbound, setSelectedOutbound] = useState(null);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [outboundSeats, setOutboundSeats] = useState([]);
  const [returnSeats, setReturnSeats] = useState([]);
  const [outboundBoardingPoint, setOutboundBoardingPoint] = useState('');
  const [returnBoardingPoint, setReturnBoardingPoint] = useState('');

  const [passengerName, setPassengerName] = useState(currentUser?.fullName || '');
  const [passengerPhone, setPassengerPhone] = useState(currentUser?.phone || '+251 9');
  const [paymentMethod, setPaymentMethod] = useState('Telebirr');
  const [paymentError, setPaymentError] = useState('');
  const [confirmedResult, setConfirmedResult] = useState(null);

  const routesById = useMemo(() => Object.fromEntries(db.routes.map((r) => [r.id, r])), [db.routes]);
  const vehiclesById = useMemo(() => Object.fromEntries(db.vehicles.map((v) => [v.id, v])), [db.vehicles]);

  const filterTrips = (fromCity, toCity, dateVal) => {
    return db.trips
      .filter((t) => {
        if (t.status === 'Cancelled' || t.status === 'Arrived') return false;
        const route = routesById[t.routeId];
        if (!route || route.origin !== fromCity || route.destination !== toCity) return false;
        if (matchExactDate && dateVal && getDateInputValue(t.departureTime) !== dateVal) return false;
        if (periodFilter !== 'All' && getDeparturePeriod(t.departureTime) !== periodFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
  };

  const outboundTrips = useMemo(
    () => filterTrips(origin, destination, departureDate),
    [origin, destination, departureDate, matchExactDate, periodFilter, db.trips, routesById]
  );

  const returnTrips = useMemo(() => {
    if (tripType !== 'round-trip') return [];
    return filterTrips(destination, origin, returnDate).filter((t) => {
      if (!selectedOutbound) return true;
      return new Date(t.departureTime) > new Date(selectedOutbound.arrivalTime);
    });
  }, [tripType, destination, origin, returnDate, selectedOutbound, matchExactDate, periodFilter, db.trips, routesById]);

  const resetSelection = () => {
    setSelectedOutbound(null);
    setSelectedReturn(null);
    setOutboundSeats([]);
    setReturnSeats([]);
    setOutboundBoardingPoint('');
    setReturnBoardingPoint('');
    setStep(1);
    setPaymentError('');
    setConfirmedResult(null);
  };

  const handlePassengerCountChange = (val) => {
    const num = Number(val);
    setPassengerCount(num);
    setOutboundSeats([]);
    setReturnSeats([]);
  };

  const toggleSeat = (leg, seatNumber) => {
    const setter = leg === 'outbound' ? setOutboundSeats : setReturnSeats;
    setter((prev) => {
      if (prev.includes(seatNumber)) {
        return prev.filter((s) => s !== seatNumber);
      }
      if (prev.length >= passengerCount) {
        return [...prev.slice(1), seatNumber];
      }
      return [...prev, seatNumber];
    });
  };

  const outboundSummary = useMemo(() => {
    if (!selectedOutbound) return null;
    return getTripSeatSummary(
      selectedOutbound,
      db.vehicles,
      db.vehicleSeats,
      db.seatReservations
    );
  }, [selectedOutbound, db.vehicles, db.vehicleSeats, db.seatReservations]);

  const returnSummary = useMemo(() => {
    if (!selectedReturn) return null;
    return getTripSeatSummary(
      selectedReturn,
      db.vehicles,
      db.vehicleSeats,
      db.seatReservations
    );
  }, [selectedReturn, db.vehicles, db.vehicleSeats, db.seatReservations]);

  const outboundFare = selectedOutbound ? selectedOutbound.ticketPrice * passengerCount : 0;
  const returnFare =
    tripType === 'round-trip' && selectedReturn ? selectedReturn.ticketPrice * passengerCount : 0;
  const totalFare = outboundFare + returnFare;

  const canProceedToSeats =
    Boolean(selectedOutbound) &&
    isBookingOpen(selectedOutbound) &&
    (tripType === 'one-way' || (Boolean(selectedReturn) && isBookingOpen(selectedReturn)));

  const canProceedToPayment =
    outboundSeats.length === passengerCount &&
    (tripType === 'one-way' || returnSeats.length === passengerCount);

  const handleQuickDemoPassenger = () => {
    const res = login('passenger@translink.et', 'demo123');
    if (res.ok) {
      setPassengerName(res.user.fullName);
      setPassengerPhone(res.user.phone);
      showToast('Signed in as Abebe Kebede (Demo Passenger).', 'success');
    }
  };

  const handleCheckout = (simulateFailure = false) => {
    setPaymentError('');
    const activeName = (passengerName || currentUser?.fullName || '').trim();
    const activePhone = (passengerPhone || currentUser?.phone || '').trim();

    if (!activeName || activePhone.length < 7) {
      setPaymentError('Please enter passenger full name and phone number.');
      return;
    }

    if (tripType === 'round-trip' && !selectedReturn) {
      setPaymentError('Round-trip booking cannot be confirmed without a selected return leg.');
      return;
    }

    const outboundRoute = routesById[selectedOutbound.routeId];
    const returnRoute = selectedReturn ? routesById[selectedReturn.routeId] : null;

    const legsPayload = [
      {
        tripId: selectedOutbound.id,
        legType: 'outbound',
        seatNumbers: outboundSeats,
        fareAmount: outboundFare,
        boardingPoint: outboundBoardingPoint || outboundRoute?.originTerminal || outboundRoute?.origin,
        dropoffPoint: outboundRoute?.destinationTerminal || outboundRoute?.destination,
      },
    ];

    if (tripType === 'round-trip' && selectedReturn) {
      legsPayload.push({
        tripId: selectedReturn.id,
        legType: 'return',
        seatNumbers: returnSeats,
        fareAmount: returnFare,
        boardingPoint: returnBoardingPoint || returnRoute?.originTerminal || returnRoute?.origin,
        dropoffPoint: returnRoute?.destinationTerminal || returnRoute?.destination,
      });
    }

    const res = createBookingWithPayment({
      passengerUserId: currentUser?.id || 'USR-101',
      passengerName: activeName,
      passengerPhone: activePhone,
      tripType,
      passengerCount,
      legsPayload,
      paymentMethod,
      simulateFailure,
    });

    if (!res.ok) {
      setPaymentError(res.error);
      showToast(res.error, 'danger');
      return;
    }

    setConfirmedResult(res);
    setStep(4);
    showToast(`Booking ${res.booking.bookingReference} confirmed!`, 'success');
  };

  const activeLocations = db.locations.filter((l) => l.status === 'Active');

  return (
    <PublicLayout>
      <div className="container" style={{ padding: '2rem 1.25rem 3.5rem' }}>
        <div className="flex justify-between items-center flex-wrap gap-3 mb-4 no-print">
          <div>
            <h1 style={{ fontSize: '1.65rem' }}>Search &amp; Book Intercity Trips</h1>
            <p className="text-sm text-muted">
              Select one-way or round-trip journeys, inspect seat availability, and simulate payment.
            </p>
          </div>
          {step > 1 && step < 4 && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setStep(1)}>
              <RefreshCw size={14} /> Change Selected Trips
            </button>
          )}
        </div>

        {/* Step Indicator */}
        <div className="card mb-6 no-print" style={{ padding: '0.85rem 1.25rem' }}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            {[
              { num: 1, label: '1. Select Trip(s)' },
              { num: 2, label: '2. Interactive Seat Map' },
              { num: 3, label: '3. Review & Payment Simulation' },
              { num: 4, label: '4. Confirmation & Receipt' },
            ].map((s) => (
              <div
                key={s.num}
                className={`badge ${
                  step === s.num ? 'badge-primary' : step > s.num ? 'badge-success' : 'badge-navy'
                }`}
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}
              >
                {s.label}
              </div>
            ))}
          </div>
        </div>

        {/* STEP 1: Search & Select Trips */}
        {step === 1 && (
          <>
            <div className="card mb-6">
              <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={`btn btn-sm ${tripType === 'one-way' ? 'btn-navy' : 'btn-outline'}`}
                    onClick={() => {
                      setTripType('one-way');
                      setSelectedReturn(null);
                      setReturnSeats([]);
                    }}
                  >
                    One-Way Booking
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${tripType === 'round-trip' ? 'btn-navy' : 'btn-outline'}`}
                    onClick={() => setTripType('round-trip')}
                  >
                    Round-Trip Booking
                  </button>
                </div>

                <label className="flex items-center gap-2 text-sm" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={matchExactDate}
                    onChange={(e) => setMatchExactDate(e.target.checked)}
                  />
                  Filter by exact date only (uncheck to browse all upcoming departures)
                </label>
              </div>

              <div
                className="grid"
                style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}
              >
                <FormInput
                  label="Origin"
                  name="origin"
                  type="select"
                  value={origin}
                  onChange={(e) => {
                    setOrigin(e.target.value);
                    resetSelection();
                  }}
                  options={activeLocations.map((l) => ({ value: l.name, label: l.name }))}
                />
                <FormInput
                  label="Destination"
                  name="destination"
                  type="select"
                  value={destination}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    resetSelection();
                  }}
                  options={activeLocations.map((l) => ({ value: l.name, label: l.name }))}
                />
                <FormInput
                  label="Outbound Date"
                  name="departureDate"
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                />
                {tripType === 'round-trip' && (
                  <FormInput
                    label="Return Date"
                    name="returnDate"
                    type="date"
                    min={departureDate}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                  />
                )}
                <FormInput
                  label="Passengers"
                  name="passengerCount"
                  type="select"
                  value={passengerCount}
                  onChange={(e) => handlePassengerCountChange(e.target.value)}
                  options={[1, 2, 3, 4, 5].map((n) => ({
                    value: n,
                    label: `${n} Passenger${n > 1 ? 's' : ''}`,
                  }))}
                />
                <FormInput
                  label="Departure Period"
                  name="periodFilter"
                  type="select"
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value)}
                  options={[
                    { value: 'All', label: 'All Periods' },
                    { value: 'Morning', label: 'Morning' },
                    { value: 'Afternoon', label: 'Afternoon' },
                    { value: 'Evening', label: 'Evening' },
                    { value: 'Night', label: 'Night / Midnight' },
                  ]}
                />
              </div>
            </div>

            {/* Outbound Results */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <h2 style={{ fontSize: '1.2rem' }}>
                  {tripType === 'round-trip' ? 'Step 1A: Outbound Departures' : 'Available Departures'} —{' '}
                  {origin} → {destination}
                </h2>
                <span className="text-sm text-muted">{outboundTrips.length} trip(s) found</span>
              </div>

              {outboundTrips.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                  <Search size={28} color="var(--color-text-light)" style={{ margin: '0 auto 0.5rem' }} />
                  <p className="font-semibold">No outbound trips match your current corridor/filter.</p>
                  <p className="text-sm text-muted mt-1">
                    Try unchecking &ldquo;Filter by exact date only&rdquo; or selecting Addis Ababa → Hawassa / Bahir Dar / Dire Dawa / Adama.
                  </p>
                </div>
              ) : (
                <div className="flex-col gap-3">
                  {outboundTrips.map((trip) => {
                    const summary = getTripSeatSummary(
                      trip,
                      db.vehicles,
                      db.vehicleSeats,
                      db.seatReservations
                    );
                    return (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        route={routesById[trip.routeId]}
                        vehicle={vehiclesById[trip.vehicleId]}
                        availableSeatsCount={summary.availableCount}
                        isSelected={selectedOutbound?.id === trip.id}
                        disabled={summary.availableCount < passengerCount}
                        actionLabel="Select Outbound"
                        onSelect={(t) => {
                          setSelectedOutbound(t);
                          setOutboundSeats([]);
                          setSelectedReturn(null);
                          setReturnSeats([]);
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Return Results for Round-Trip */}
            {tripType === 'round-trip' && (
              <div className="mb-6">
                <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
                  <h2 style={{ fontSize: '1.2rem' }}>
                    Step 1B: Return Departures — {destination} → {origin}
                  </h2>
                  {!selectedOutbound && (
                    <span className="text-xs text-muted">Select an outbound departure first</span>
                  )}
                </div>

                {!selectedOutbound ? (
                  <div className="alert alert-info">
                    <span>Choose your outbound trip above to view compatible return departures.</span>
                  </div>
                ) : returnTrips.length === 0 ? (
                  <div className="card">
                    <div className="alert alert-warning mb-3">
                      <AlertTriangle size={18} />
                      <span>
                        No return trips are available after your selected outbound arrival for {destination} → {origin}. Round-trip bookings require both legs.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => setTripType('one-way')}
                    >
                      Continue as One-Way Booking Instead
                    </button>
                  </div>
                ) : (
                  <div className="flex-col gap-3">
                    {returnTrips.map((trip) => {
                      const summary = getTripSeatSummary(
                        trip,
                        db.vehicles,
                        db.vehicleSeats,
                        db.seatReservations
                      );
                      return (
                        <TripCard
                          key={trip.id}
                          trip={trip}
                          route={routesById[trip.routeId]}
                          vehicle={vehiclesById[trip.vehicleId]}
                          availableSeatsCount={summary.availableCount}
                          isSelected={selectedReturn?.id === trip.id}
                          disabled={summary.availableCount < passengerCount}
                          actionLabel="Select Return"
                          onSelect={(t) => {
                            setSelectedReturn(t);
                            setReturnSeats([]);
                          }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Sticky Proceed Bar */}
            {selectedOutbound && (
              <div
                className="card"
                style={{
                  borderColor: 'var(--color-secondary)',
                  background: '#f8fbff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                    {tripType === 'round-trip'
                      ? selectedReturn
                        ? 'Outbound & Return Trips Selected'
                        : 'Outbound Selected — Now Select Return Trip'
                      : 'Outbound Trip Selected'}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Estimated Total for {passengerCount} passenger(s): <strong>{formatCurrency(totalFare)}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!canProceedToSeats}
                  onClick={() => setStep(2)}
                >
                  Continue to Seat Selection <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: Interactive Seat Selection */}
        {step === 2 && selectedOutbound && (
          <div className="flex-col gap-6">
            <div className={`grid ${tripType === 'round-trip' && selectedReturn ? 'grid-2' : ''}`}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">
                      Outbound Seat Map ({routesById[selectedOutbound.routeId]?.origin} →{' '}
                      {routesById[selectedOutbound.routeId]?.destination})
                    </h2>
                    <p className="text-xs text-muted mt-1">
                      {vehiclesById[selectedOutbound.vehicleId]?.model} • Select {passengerCount} seat(s).
                      Selected: <strong>{outboundSeats.join(', ') || 'None'}</strong>
                    </p>
                  </div>
                </div>
                <SeatMap
                  seats={outboundSummary?.seats || []}
                  selectedSeatNumbers={outboundSeats}
                  reservedSeatNumbers={outboundSummary?.reservedSeatNumbers || []}
                  occupiedSeatNumbers={outboundSummary?.occupiedSeatNumbers || []}
                  maxSelect={passengerCount}
                  onToggleSeat={(num) => toggleSeat('outbound', num)}
                />
              </div>

              {tripType === 'round-trip' && selectedReturn && (
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">
                        Return Seat Map ({routesById[selectedReturn.routeId]?.origin} →{' '}
                        {routesById[selectedReturn.routeId]?.destination})
                      </h2>
                      <p className="text-xs text-muted mt-1">
                        {vehiclesById[selectedReturn.vehicleId]?.model} • Select {passengerCount} seat(s).
                        Selected: <strong>{returnSeats.join(', ') || 'None'}</strong>
                      </p>
                    </div>
                  </div>
                  <SeatMap
                    seats={returnSummary?.seats || []}
                    selectedSeatNumbers={returnSeats}
                    reservedSeatNumbers={returnSummary?.reservedSeatNumbers || []}
                    occupiedSeatNumbers={returnSummary?.occupiedSeatNumbers || []}
                    maxSelect={passengerCount}
                    onToggleSeat={(num) => toggleSeat('return', num)}
                  />
                </div>
              )}
            </div>

            <div className="card flex justify-between items-center flex-wrap gap-3">
              <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                Back to Trip List
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!canProceedToPayment}
                onClick={() => setStep(3)}
              >
                Review Booking &amp; Simulate Payment <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Review & Simulated Payment */}
        {step === 3 && selectedOutbound && (
          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <div className="card flex-col gap-4">
              <h2 className="card-title">Review Booking Details</h2>

              <div className="card" style={{ background: 'var(--color-surface-alt)' }}>
                <div className="flex justify-between items-center mb-1">
                  <span className="badge badge-primary">Outbound Journey</span>
                  <span className="font-bold">{formatCurrency(outboundFare)}</span>
                </div>
                <div className="font-semibold">
                  {routesById[selectedOutbound.routeId]?.origin} →{' '}
                  {routesById[selectedOutbound.routeId]?.destination}
                </div>
                <div className="text-xs text-muted mt-1">
                  Drop-off: <strong>{routesById[selectedOutbound.routeId]?.destinationTerminal || routesById[selectedOutbound.routeId]?.destination}</strong> • Departure: {formatDateTime(selectedOutbound.departureTime)}
                </div>
                <div className="text-xs text-muted">
                  Vehicle: {vehiclesById[selectedOutbound.vehicleId]?.model} • Seats:{' '}
                  <strong>{outboundSeats.join(', ')}</strong>
                </div>
                <div className="mt-2">
                  <FormInput
                    label="Select Outbound Boarding Terminal"
                    name="outboundBoardingPoint"
                    type="select"
                    value={
                      outboundBoardingPoint ||
                      routesById[selectedOutbound.routeId]?.originTerminal ||
                      ''
                    }
                    onChange={(e) => setOutboundBoardingPoint(e.target.value)}
                    options={(
                      routesById[selectedOutbound.routeId]?.boardingPoints ||
                      [routesById[selectedOutbound.routeId]?.originTerminal || routesById[selectedOutbound.routeId]?.origin]
                    ).map((pt) => ({ value: pt, label: pt }))}
                  />
                </div>
              </div>

              {tripType === 'round-trip' && selectedReturn && (
                <div className="card" style={{ background: 'var(--color-surface-alt)' }}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="badge badge-gold">Return Journey</span>
                    <span className="font-bold">{formatCurrency(returnFare)}</span>
                  </div>
                  <div className="font-semibold">
                    {routesById[selectedReturn.routeId]?.origin} →{' '}
                    {routesById[selectedReturn.routeId]?.destination}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    Drop-off: <strong>{routesById[selectedReturn.routeId]?.destinationTerminal || routesById[selectedReturn.routeId]?.destination}</strong> • Departure: {formatDateTime(selectedReturn.departureTime)}
                  </div>
                  <div className="text-xs text-muted">
                    Vehicle: {vehiclesById[selectedReturn.vehicleId]?.model} • Seats:{' '}
                    <strong>{returnSeats.join(', ')}</strong>
                  </div>
                  <div className="mt-2">
                    <FormInput
                      label="Select Return Boarding Terminal"
                      name="returnBoardingPoint"
                      type="select"
                      value={
                        returnBoardingPoint ||
                        routesById[selectedReturn.routeId]?.originTerminal ||
                        ''
                      }
                      onChange={(e) => setReturnBoardingPoint(e.target.value)}
                      options={(
                        routesById[selectedReturn.routeId]?.boardingPoints ||
                        [routesById[selectedReturn.routeId]?.originTerminal || routesById[selectedReturn.routeId]?.origin]
                      ).map((pt) => ({ value: pt, label: pt }))}
                    />
                  </div>
                </div>
              )}

              <div
                style={{
                  borderTop: '2px solid var(--color-border-light)',
                  paddingTop: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="font-bold">Total Ticket Price</span>
                <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                  {formatCurrency(totalFare)}
                </span>
              </div>

              <div className="flex-col gap-3">
                {!currentUser && (
                  <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="text-xs">
                      Sign in as our demo passenger to track this booking in your account history.
                    </span>
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={handleQuickDemoPassenger}
                    >
                      Use Demo Passenger
                    </button>
                  </div>
                )}

                <FormInput
                  label="Lead Passenger Full Name"
                  name="passengerName"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  required
                  placeholder="Enter passenger full name"
                />
                <FormInput
                  label="Contact Phone Number"
                  name="passengerPhone"
                  value={passengerPhone}
                  onChange={(e) => setPassengerPhone(e.target.value)}
                  required
                  placeholder="+251 911 000 000"
                />
              </div>
            </div>

            <div className="card flex-col gap-4">
              <div className="flex items-center gap-2">
                <CreditCard size={20} color="var(--color-secondary)" />
                <h2 className="card-title">Frontend Payment Simulation</h2>
              </div>

              <div className="alert alert-warning">
                <span className="text-xs">
                  <strong>Demonstration Only:</strong> Select a simulated Ethiopian payment method below. No real funds, bank accounts, or external payment gateways are contacted.
                </span>
              </div>

              {paymentError && (
                <div className="alert alert-danger">
                  <span>{paymentError}</span>
                </div>
              )}

              <div className="flex-col gap-2">
                {PAYMENT_METHODS.map((pm) => (
                  <label
                    key={pm.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.85rem',
                      border: `1.5px solid ${
                        paymentMethod === pm.id ? 'var(--color-secondary)' : 'var(--color-border)'
                      }`,
                      borderRadius: 'var(--radius-sm)',
                      background: paymentMethod === pm.id ? 'var(--color-secondary-soft)' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                    />
                    <div>
                      <div className="font-semibold text-sm">{pm.label}</div>
                      <div className="text-xs text-muted">{pm.desc}</div>
                    </div>
                  </label>
                ))}
              </div>

              <div className="flex-col gap-2 mt-2">
                <button
                  type="button"
                  className="btn btn-success btn-lg w-full"
                  onClick={() => handleCheckout(false)}
                >
                  <CheckCircle2 size={18} />
                  Simulate Successful Payment ({formatCurrency(totalFare)})
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm w-full"
                  onClick={() => handleCheckout(true)}
                >
                  Simulate Failed Payment (Test Error Handling)
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(2)}>
                  Back to Seat Map
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Confirmation & Digital Receipt */}
        {step === 4 && confirmedResult && (
          <div className="card" style={{ maxWidth: '720px', margin: '0 auto', padding: '2rem' }}>
            <div className="flex justify-between items-start flex-wrap gap-3 mb-4">
              <div className="flex items-center gap-3">
                <span className="stat-icon green">
                  <CheckCircle2 size={24} />
                </span>
                <div>
                  <h2 style={{ fontSize: '1.35rem' }}>Booking Confirmed (Demo Receipt)</h2>
                  <p className="text-sm text-muted">
                    Reference: <strong>{confirmedResult.booking.bookingReference}</strong>
                  </p>
                </div>
              </div>
              <StatusBadge status={confirmedResult.payment.status} />
            </div>

            <div className="grid grid-2 mb-4" style={{ background: 'var(--color-surface-alt)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <div className="text-xs text-muted">Passenger</div>
                <div className="font-semibold">{confirmedResult.booking.passengerName}</div>
                <div className="text-xs text-muted">{confirmedResult.booking.passengerPhone}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Simulated Payment Details</div>
                <div className="font-semibold">
                  {confirmedResult.payment.method} • {formatCurrency(confirmedResult.payment.amount)}
                </div>
                <div className="text-xs text-muted">
                  Txn Ref: <code>{confirmedResult.payment.transactionRef}</code>
                </div>
              </div>
            </div>

            <div className="flex-col gap-3 mb-6">
              {confirmedResult.legs.map((leg) => {
                const t = db.trips.find((tr) => tr.id === leg.tripId);
                const r = t ? routesById[t.routeId] : null;
                const v = t ? vehiclesById[t.vehicleId] : null;
                return (
                  <div
                    key={leg.id}
                    style={{
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.9rem 1rem',
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="badge badge-navy" style={{ textTransform: 'uppercase' }}>
                        {leg.legType} Leg
                      </span>
                      <span className="font-bold">{formatCurrency(leg.fareAmount)}</span>
                    </div>
                    <div className="font-bold mt-2">
                      {r?.origin} → {r?.destination}
                    </div>
                    {(leg.boardingPoint || r?.originTerminal) && (
                      <div className="text-xs font-semibold mt-1" style={{ color: 'var(--color-secondary)' }}>
                        Boarding: {leg.boardingPoint || r?.originTerminal} → Drop-off:{' '}
                        {leg.dropoffPoint || r?.destinationTerminal || r?.destination}
                      </div>
                    )}
                    <div className="text-sm text-muted mt-1">
                      Departure: {t ? formatDateTime(t.departureTime) : '—'}
                    </div>
                    <div className="text-sm text-muted">
                      <Bus size={13} style={{ display: 'inline', marginRight: 4 }} />
                      {v?.model} ({v?.plateNumber}) • Seats:{' '}
                      <strong>{leg.seatNumbers.join(', ')}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center flex-wrap gap-3 no-print">
              <div className="flex gap-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <Printer size={15} /> Print Receipt
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetSelection}>
                  Book Another Trip
                </button>
              </div>
              {currentUser?.role === 'Passenger' && (
                <Link to="/passenger/bookings" className="btn btn-primary btn-sm">
                  View My Booking History
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
