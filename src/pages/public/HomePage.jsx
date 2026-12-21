import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  Bus,
  ShieldCheck,
  Clock,
  CreditCard,
  ArrowRight,
  ArrowLeftRight,
  Star,
  CheckCircle2,
  Users,
  Phone,
  Calculator,
  ChevronDown,
  ChevronUp,
  Moon,
  Sparkles,
  ArrowUp,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import StatusBadge from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { getTripSeatSummary, isBookingOpen } from '../../services/transportLogic';
import {
  crossesMidnight,
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
  getDateInputValue,
  getDeparturePeriod,
} from '../../utils/formatters';

const VEHICLE_CATEGORIES = [
  {
    name: 'Standard Minibus',
    seats: '7 – 14 Seats',
    desc: 'Agile regional shuttle ideal for express short-haul routes and off-peak demand optimization.',
  },
  {
    name: 'Toyota Coaster',
    seats: '25 Seats',
    desc: 'Trusted Ethiopian highway workhorse balancing comfort, luggage room, and fuel efficiency.',
  },
  {
    name: 'Medium Bus',
    seats: '35 Seats',
    desc: 'Comfortable 2x2 intercity seating suited for mid-distance corridors like Adama and Hawassa.',
  },
  {
    name: 'Large Bus',
    seats: '50 Seats',
    desc: 'High-capacity intercity carrier built for peak daily passenger volumes across major cities.',
  },
  {
    name: 'Luxury Coach',
    seats: '45 Seats',
    desc: 'Reclining seats, climate control, and overnight comfort for long-haul journeys to Bahir Dar & Dire Dawa.',
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Tigist Haile (Sample Review)',
    route: 'Addis Ababa → Hawassa',
    quote:
      'Selecting my exact window seat online and paying with simulated Telebirr saved me an early-morning trip to the terminal.',
  },
  {
    name: 'Dawit Bekele (Sample Review)',
    route: 'Addis Ababa ↔ Bahir Dar',
    quote:
      'The round-trip booking kept both my outbound overnight coach and my daytime return ticket in one clean confirmation.',
  },
  {
    name: 'Meron Tadesse (Sample Review)',
    route: 'Addis Ababa → Dire Dawa',
    quote:
      'Clear departure times, midnight-crossing arrival dates, and helpful status updates made planning travel effortless.',
  },
];

const COPY = {
  en: {
    title: 'Book Intercity Buses & Coaches Across Ethiopia',
    subtitle:
      'Search morning, afternoon, evening, and overnight departures. Reserve your exact seat for one-way or round-trip journeys with transparent ETB fares.',
    oneWay: 'One-Way Trip',
    roundTrip: 'Round-Trip',
    searchBtn: 'Search Trips',
  },
  am: {
    title: 'በመላው ኢትዮጵያ የአውቶቡስ ጉዞዎን በቀላሉ ይያዙ',
    subtitle:
      'የጠዋት፣ የከሰዓት፣ የምሽት እና የሌሊት ጉዞዎችን ይፈልጉ። ወንበርዎን በመምረጥ ለአንድ ጉዞ ወይም ለደርሶ መልስ በግልጽ የብር ዋጋ ይመዝገቡ።',
    oneWay: 'የአንድ ጉዞ',
    roundTrip: 'ደርሶ መልስ',
    searchBtn: 'ጉዞ ፈልግ',
  },
};

const HERO_BACKGROUNDS = [
  '/assets/bg-highland-fleet.jpg',
  '/assets/bg-sunrise-highway.jpg',
  '/assets/bg-night-express.jpg',
];

const TOP_TRAVELED_ROUTES = [
  {
    origin: 'Addis Ababa',
    destination: 'Hawassa',
    terminals: 'Kaliti / Bole → Hawassa Central',
    price: 450,
    duration: '4.5 hrs',
    image: '/assets/route-hawassa.jpg',
    tag: 'Most Popular',
  },
  {
    origin: 'Addis Ababa',
    destination: 'Bahir Dar',
    terminals: 'Autobus Tera / Merkato → Tana Terminal',
    price: 920,
    duration: '8.5 hrs',
    image: '/assets/route-bahirdar.jpg',
    tag: 'Overnight Coach',
  },
  {
    origin: 'Addis Ababa',
    destination: 'Dire Dawa',
    terminals: 'Megenagna → Dire Dawa Station',
    price: 850,
    duration: '7.5 hrs',
    image: '/assets/route-diredawa.jpg',
    tag: 'Eastern Express',
  },
  {
    origin: 'Addis Ababa',
    destination: 'Adama',
    terminals: 'Bole / Megenagna → Adama Express',
    price: 180,
    duration: '1.5 hrs',
    image: '/assets/route-adama.jpg',
    tag: 'Hourly Shuttle',
  },
];

const FAQS = [
  {
    q: 'How do overnight and midnight-crossing trips work?',
    a: 'All trips store complete departure and arrival date-times. For example, a 10:00 PM departure arriving at 3:00 AM the next morning is clearly flagged as Overnight (+1 Day) across search, tickets, and driver manifests.',
  },
  {
    q: 'Can I book separate vehicles and seats for a round-trip?',
    a: 'Yes. Round-trip bookings pair two independent trip legs (outbound and return), each with its own vehicle, departure schedule, boarding terminal, and interactive seat selection under one parent booking reference.',
  },
  {
    q: 'What happens if a booking deadline has passed?',
    a: 'Every departure has an operator-configured booking cutoff. Once that timestamp passes, the booking button locks automatically so passengers only reserve active departures.',
  },
  {
    q: 'How does the cancellation policy work in the demonstration?',
    a: 'Confirmed bookings cancelled 24+ hours before departure receive a 100% simulated refund; cancellations between 2 and 24 hours receive an 85% simulated refund; cancellations within 2 hours of departure are closed.',
  },
];

export default function HomePage() {
  const { db, language } = useApp();
  const navigate = useNavigate();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const returnDefault = new Date();
  returnDefault.setDate(returnDefault.getDate() + 3);

  const [bgIndex, setBgIndex] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % HERO_BACKGROUNDS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [tripType, setTripType] = useState('one-way');
  const [origin, setOrigin] = useState('Addis Ababa');
  const [destination, setDestination] = useState('Hawassa');
  const [departureDate, setDepartureDate] = useState(getDateInputValue(tomorrow.toISOString()));
  const [returnDate, setReturnDate] = useState(getDateInputValue(returnDefault.toISOString()));
  const [passengers, setPassengers] = useState(1);
  const [searchError, setSearchError] = useState('');

  // Interactive Fare Estimator state
  const [estRouteId, setEstRouteId] = useState(db.routes[0]?.id || '');
  const [estTripType, setEstTripType] = useState('one-way');
  const [estPax, setEstPax] = useState(1);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState(0);

  const t = COPY[language] || COPY.en;
  const activeLocations = db.locations.filter((l) => l.status === 'Active');

  const routesById = useMemo(
    () => Object.fromEntries(db.routes.map((r) => [r.id, r])),
    [db.routes]
  );
  const vehiclesById = useMemo(
    () => Object.fromEntries(db.vehicles.map((v) => [v.id, v])),
    [db.vehicles]
  );

  const liveDepartures = useMemo(() => {
    return db.trips
      .filter((tr) => tr.status === 'Scheduled' && isBookingOpen(tr))
      .sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime))
      .slice(0, 4);
  }, [db.trips]);

  const estRoute = routesById[estRouteId] || db.routes[0];
  const estTotal =
    (estRoute?.basePrice || 0) * estPax * (estTripType === 'round-trip' ? 2 : 1);

  const handleSwapCities = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!origin || !destination) {
      setSearchError('Please select both an origin and a destination.');
      return;
    }
    if (origin === destination) {
      setSearchError('Origin and destination must be different cities.');
      return;
    }
    setSearchError('');
    const params = new URLSearchParams({
      tripType,
      origin,
      destination,
      departureDate,
      passengers: String(passengers),
    });
    if (tripType === 'round-trip' && returnDate) {
      params.set('returnDate', returnDate);
    }
    navigate(`/book?${params.toString()}`);
  };

  return (
    <PublicLayout>
      {/* Hero Section with Background Image */}
      <section
        className="hero-section"
        style={{
          backgroundImage: `linear-gradient(125deg, rgba(10, 25, 41, 0.80) 0%, rgba(16, 42, 67, 0.70) 55%, rgba(29, 78, 137, 0.62) 100%), url('${HERO_BACKGROUNDS[bgIndex]}')`,
        }}
      >
        <div className="container">
          <div className="hero-layout">
            {/* Left: Brand Headline */}
            <div>
              <h1 className="hero-title">{t.title}</h1>
              <p className="hero-subtitle" style={{ marginBottom: '1.5rem' }}>{t.subtitle}</p>

              <div className="flex items-center gap-2 mt-4">
                {HERO_BACKGROUNDS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Background slide ${idx + 1}`}
                    onClick={() => setBgIndex(idx)}
                    style={{
                      width: bgIndex === idx ? '26px' : '10px',
                      height: '10px',
                      borderRadius: '999px',
                      border: 'none',
                      background: bgIndex === idx ? 'var(--color-accent)' : 'rgba(255,255,255,0.45)',
                      transition: 'all 0.2s ease',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Right: Search Booking Card */}
            <form className="search-box-card" onSubmit={handleSearch}>
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={`btn btn-sm ${tripType === 'one-way' ? 'btn-navy' : 'btn-outline'}`}
                    onClick={() => setTripType('one-way')}
                  >
                    {t.oneWay}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${tripType === 'round-trip' ? 'btn-navy' : 'btn-outline'}`}
                    onClick={() => setTripType('round-trip')}
                  >
                    {t.roundTrip}
                  </button>
                </div>
                <button
                  type="button"
                  className="corridor-chip"
                  onClick={handleSwapCities}
                  title="Swap Origin and Destination"
                >
                  <ArrowLeftRight size={12} /> Swap Cities
                </button>
              </div>

              <div className="flex items-center flex-wrap gap-1 mb-3">
                <span className="text-xs text-muted" style={{ marginRight: '0.25rem' }}>Quick select:</span>
                {[
                  ['Addis Ababa', 'Hawassa'],
                  ['Addis Ababa', 'Bahir Dar'],
                  ['Addis Ababa', 'Adama'],
                ].map(([from, to]) => (
                  <button
                    key={`${from}-${to}`}
                    type="button"
                    className="corridor-chip"
                    onClick={() => {
                      setOrigin(from);
                      setDestination(to);
                    }}
                  >
                    {from} → {to}
                  </button>
                ))}
              </div>

              {searchError && (
                <div className="alert alert-danger mb-3">
                  <span>{searchError}</span>
                </div>
              )}

              <div className="grid grid-2" style={{ gap: '0.85rem', alignItems: 'end' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="hero-origin">Origin City</label>
                  <select
                    id="hero-origin"
                    className="form-control"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  >
                    {activeLocations.map((loc) => (
                      <option key={loc.id} value={loc.name}>{loc.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="hero-destination">Destination City</label>
                  <select
                    id="hero-destination"
                    className="form-control"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  >
                    {activeLocations.map((loc) => (
                      <option key={loc.id} value={loc.name}>{loc.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="hero-dep-date">Departure Date</label>
                  <input
                    id="hero-dep-date"
                    type="date"
                    className="form-control"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                  />
                </div>

                {tripType === 'round-trip' ? (
                  <div className="form-group">
                    <label className="form-label" htmlFor="hero-ret-date">Return Date</label>
                    <input
                      id="hero-ret-date"
                      type="date"
                      className="form-control"
                      value={returnDate}
                      min={departureDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <label className="form-label" htmlFor="hero-passengers">Passengers</label>
                    <select
                      id="hero-passengers"
                      className="form-control"
                      value={passengers}
                      onChange={(e) => setPassengers(Number(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
                      ))}
                    </select>
                  </div>
                )}

                {tripType === 'round-trip' && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="hero-passengers">Passengers</label>
                    <select
                      id="hero-passengers"
                      className="form-control"
                      value={passengers}
                      onChange={(e) => setPassengers(Number(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-full"
                  style={{
                    height: '42px',
                    gridColumn: tripType === 'round-trip' ? 'auto' : '1 / -1',
                  }}
                >
                  <Search size={18} />
                  {t.searchBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Live Network Trust Strip */}
      <section className="trust-strip">
        <div className="container">
          <div className="trust-grid">
            <div className="trust-item">
              <div className="trust-icon"><Bus size={20} /></div>
              <div>
                <div className="font-bold" style={{ fontSize: '1.15rem' }}>{db.vehicles.length} Fleet Vehicles</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>Coasters, Coaches &amp; Minibuses</div>
              </div>
            </div>
            <div className="trust-item">
              <div className="trust-icon"><MapPin size={20} /></div>
              <div>
                <div className="font-bold" style={{ fontSize: '1.15rem' }}>{activeLocations.length} Ethiopian Cities</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>Named city boarding terminals</div>
              </div>
            </div>
            <div className="trust-item">
              <div className="trust-icon"><Clock size={20} /></div>
              <div>
                <div className="font-bold" style={{ fontSize: '1.15rem' }}>{db.trips.length} Active Departures</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>Morning, Afternoon &amp; Overnight</div>
              </div>
            </div>
            <div className="trust-item">
              <div className="trust-icon"><ShieldCheck size={20} /></div>
              <div>
                <div className="font-bold" style={{ fontSize: '1.15rem' }}>4 Local Pay Options</div>
                <div className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>Telebirr, CBE Birr, Amole &amp; Cash</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Upcoming Departures Board */}
      <section className="section-block" style={{ background: '#ffffff', borderBottom: '1px solid var(--color-border-light)' }}>
        <div className="container">
          <div className="flex justify-between items-end flex-wrap gap-3 mb-4">
            <div>
              <span className="badge badge-primary mb-2">
                <Sparkles size={12} /> Live Schedule Board
              </span>
              <h2 style={{ fontSize: '1.55rem' }}>Next Upcoming Departures</h2>
              <p className="text-sm text-muted mt-1">
                Real-time seat availability pulled from your local demonstration schedule.
              </p>
            </div>
            <Link to="/book" className="btn btn-outline btn-sm">
              Browse Full Schedule <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-2">
            {liveDepartures.map((trip) => {
              const r = routesById[trip.routeId];
              const v = vehiclesById[trip.vehicleId];
              const seatInfo = getTripSeatSummary(
                trip,
                db.vehicles,
                db.vehicleSeats,
                db.seatReservations
              );
              const isNight = crossesMidnight(trip.departureTime, trip.arrivalTime);
              return (
                <div key={trip.id} className="card hover-lift flex-col justify-between gap-3">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold" style={{ color: 'var(--color-primary)', fontSize: '1.05rem' }}>
                          {r?.origin} → {r?.destination}
                        </span>
                        <StatusBadge status={getDeparturePeriod(trip.departureTime)} />
                        {isNight && (
                          <span className="badge badge-navy">
                            <Moon size={11} /> +1 Day
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted mt-1">
                        {r?.originTerminal || r?.origin} → {r?.destinationTerminal || r?.destination}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="font-bold" style={{ fontSize: '1.15rem', color: 'var(--color-primary)' }}>
                        {formatCurrency(trip.ticketPrice)}
                      </div>
                      <div className="text-xs text-muted">{seatInfo.availableCount} seats open</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center flex-wrap gap-2 pt-2" style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: '0.65rem' }}>
                    <div className="text-xs text-muted">
                      <strong>{formatDate(trip.departureTime)}</strong> • {formatTime(trip.departureTime)} ({v?.model})
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        navigate(
                          `/book?origin=${encodeURIComponent(r?.origin || '')}&destination=${encodeURIComponent(r?.destination || '')}&tripType=one-way`
                        )
                      }
                    >
                      Book Seat <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Traveled Routes with Clickable Destination Images */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <h2>Top Traveled Routes</h2>
            <p>Click any destination photo to view departures and reserve your seat on that corridor.</p>
          </div>

          <div className="grid grid-4">
            {TOP_TRAVELED_ROUTES.map((item) => (
              <button
                key={`${item.origin}-${item.destination}`}
                type="button"
                className="route-photo-card"
                onClick={() =>
                  navigate(
                    `/book?origin=${encodeURIComponent(item.origin)}&destination=${encodeURIComponent(item.destination)}&tripType=one-way`
                  )
                }
              >
                <img
                  src={item.image}
                  alt={`${item.origin} to ${item.destination}`}
                  className="route-photo-img"
                />
                <div className="route-photo-overlay">
                  <div className="flex justify-between items-center gap-2">
                    <span className="badge badge-gold">{item.tag}</span>
                    <span className="badge" style={{ background: 'rgba(16,42,67,0.75)', color: '#ffffff' }}>
                      {item.duration}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                      {item.origin} → {item.destination}
                    </div>
                    <div className="text-xs" style={{ color: 'rgba(255,255,255,0.82)', marginTop: '0.2rem' }}>
                      {item.terminals}
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span style={{ color: 'var(--color-accent)', fontWeight: 700 }}>
                        From {formatCurrency(item.price)}
                      </span>
                      <span className="text-xs flex items-center gap-1" style={{ fontWeight: 700 }}>
                        Book Now <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="section-block" style={{ paddingTop: '0.5rem' }}>
        <div className="container">
          <div className="section-header">
            <h2>Popular Ethiopian Routes</h2>
            <p>Sample intercity corridors served by daily morning, afternoon, evening, and overnight departures.</p>
          </div>

          <div className="grid grid-3">
            {db.routes
              .filter((r) => r.origin === 'Addis Ababa' && r.status === 'Active')
              .slice(0, 6)
              .map((route) => (
                <div key={route.id} className="card hover-lift flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="badge badge-primary">{route.distanceKm} km</span>
                      <span className="font-bold" style={{ color: 'var(--color-primary)' }}>
                        {formatCurrency(route.basePrice)}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.1rem' }}>
                      {route.origin} → {route.destination}
                    </h3>
                    {(route.originTerminal || route.destinationTerminal) && (
                      <p className="text-xs font-semibold mt-1" style={{ color: 'var(--color-secondary)' }}>
                        {route.originTerminal} → {route.destinationTerminal}
                      </p>
                    )}
                    <p className="text-sm text-muted mt-1">
                      Est. {(route.estimatedMinutes / 60).toFixed(1)} hrs
                      {route.boardingPoints?.length ? ` • Pickups: ${route.boardingPoints.join(', ')}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm w-full"
                    onClick={() =>
                      navigate(
                        `/book?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}&tripType=one-way`
                      )
                    }
                  >
                    View Departures <ArrowRight size={14} />
                  </button>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* Available Vehicle Categories */}
      <section className="section-block" style={{ background: '#ffffff', borderTop: '1px solid var(--color-border-light)', borderBottom: '1px solid var(--color-border-light)' }}>
        <div className="container">
          <div className="section-header">
            <h2>Modern Fleet Categories</h2>
            <p>Right-sized vehicles matched to passenger demand and route distance.</p>
          </div>

          <div className="grid grid-3">
            {VEHICLE_CATEGORIES.map((cat) => (
              <div key={cat.name} className="card" style={{ background: 'var(--color-surface-alt)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="stat-icon navy" style={{ width: 38, height: 38 }}>
                    <Bus size={20} />
                  </span>
                  <span className="badge badge-gold">{cat.seats}</span>
                </div>
                <h3 style={{ fontSize: '1.05rem' }}>{cat.name}</h3>
                <p className="text-sm text-muted mt-2">{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <h2>How Booking Works</h2>
            <p>Complete your intercity journey reservation in four straightforward steps.</p>
          </div>

          <div className="grid grid-4">
            {[
              { step: '01', title: 'Search Corridor', desc: 'Choose origin, destination, date, and one-way or round-trip option.', icon: MapPin },
              { step: '02', title: 'Pick Your Seat', desc: 'Inspect real-time seat availability on an interactive vehicle seat map.', icon: Users },
              { step: '03', title: 'Simulate Payment', desc: 'Select Telebirr, CBE Birr, Amole, or Cash demo payment to test checkout.', icon: CreditCard },
              { step: '04', title: 'Digital Receipt', desc: 'Receive instant booking reference, leg details, and printable receipt.', icon: CheckCircle2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card">
                  <div className="flex items-center justify-between mb-3">
                    <span className="badge badge-navy">Step {item.step}</span>
                    <Icon size={20} color="var(--color-secondary)" />
                  </div>
                  <h3 style={{ fontSize: '1rem' }}>{item.title}</h3>
                  <p className="text-sm text-muted mt-2">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Us Section Preview */}
      <section
        className="section-block"
        style={{
          background: '#ffffff',
          borderTop: '1px solid var(--color-border-light)',
          borderBottom: '1px solid var(--color-border-light)',
        }}
      >
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center', gap: '2rem' }}>
            <div className="card" style={{ padding: '0.55rem', overflow: 'hidden' }}>
              <img
                src="/assets/about-fleet.jpg"
                alt="TransLink Ethiopia Fleet"
                style={{
                  width: '100%',
                  height: '300px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                }}
              />
            </div>

            <div>
              <span className="badge badge-primary mb-2">About Us</span>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.85rem' }}>
                Built for Ethiopian Intercity Passengers &amp; Operators
              </h2>
              <p className="text-muted mb-4">
                TransLink Ethiopia connects major regional hubs with dependable daytime and overnight schedules, interactive seat selection, and intelligent fleet utilization that keeps routes sustainable.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/about" className="btn btn-navy">
                  Learn More About Us <ArrowRight size={15} />
                </Link>
                <Link to="/contact" className="btn btn-outline">
                  <Phone size={15} /> Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Services (Twilight Coach Background) */}
      <section
        className="section-block"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(10, 25, 41, 0.88) 0%, rgba(16, 42, 67, 0.82) 100%), url('/assets/bg-twilight-coach.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#ffffff',
        }}
      >
        <div className="container">
          <div className="section-header">
            <h2 style={{ color: '#ffffff' }}>Operational Reliability &amp; Fleet Intelligence</h2>
            <p style={{ color: 'rgba(255,255,255,0.75)' }}>
              Designed for passengers, fleet administrators, dispatch operators, and drivers.
            </p>
          </div>

          <div className="grid grid-3">
            <div className="card" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)', color: '#ffffff' }}>
              <Clock size={24} color="var(--color-accent)" />
              <h3 style={{ color: '#ffffff', marginTop: '0.75rem', fontSize: '1.05rem' }}>Day &amp; Midnight-Crossing Trips</h3>
              <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.78)' }}>
                Full date-time scheduling accurately handles late-night departures arriving early the next morning.
              </p>
            </div>
            <div className="card" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)', color: '#ffffff' }}>
              <ShieldCheck size={24} color="var(--color-accent)" />
              <h3 style={{ color: '#ffffff', marginTop: '0.75rem', fontSize: '1.05rem' }}>Scheduling &amp; Rest Validation</h3>
              <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.78)' }}>
                Prevents overlapping vehicle assignments, enforces turnaround buffers, and protects driver rest hours.
              </p>
            </div>
            <div className="card" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)', color: '#ffffff' }}>
              <Bus size={24} color="var(--color-accent)" />
              <h3 style={{ color: '#ffffff', marginTop: '0.75rem', fontSize: '1.05rem' }}>Cost-Based Fleet Substitution</h3>
              <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.78)' }}>
                Evaluates 12-hour pre-departure occupancy to recommend cost-saving right-sized vehicles with operator approval.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <h2>Sample Passenger Feedback</h2>
            <p>Illustrative sample testimonials demonstrating passenger experience across Ethiopian corridors.</p>
          </div>

          <div className="grid grid-3">
            {SAMPLE_TESTIMONIALS.map((tItem) => (
              <div key={tItem.name} className="card hover-lift flex-col justify-between gap-3">
                <div>
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={15} fill="var(--color-accent)" color="var(--color-accent)" />
                    ))}
                  </div>
                  <p className="text-sm">“{tItem.quote}”</p>
                </div>
                <div style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: '0.75rem' }}>
                  <div className="font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>{tItem.name}</div>
                  <div className="text-xs text-muted">{tItem.route}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Fare Estimator & FAQ */}
      <section
        className="section-block"
        style={{
          background: '#ffffff',
          borderTop: '1px solid var(--color-border-light)',
        }}
      >
        <div className="container">
          <div className="grid grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
            {/* Interactive Fare Calculator */}
            <div className="card" style={{ padding: '1.65rem', background: 'var(--color-surface-alt)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Calculator size={20} color="var(--color-secondary)" />
                <h2 style={{ fontSize: '1.25rem' }}>Instant Fare &amp; Travel Time Estimator</h2>
              </div>
              <p className="text-sm text-muted mb-4">
                Calculate distance, estimated travel duration, and total ETB fare before booking.
              </p>

              <div className="flex-col gap-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="est-route">Select Corridor</label>
                  <select
                    id="est-route"
                    className="form-control"
                    value={estRoute?.id || ''}
                    onChange={(e) => setEstRouteId(e.target.value)}
                  >
                    {db.routes.filter((r) => r.status === 'Active').map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.origin} ({r.originTerminal || r.origin}) → {r.destination} ({r.destinationTerminal || r.destination})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-2" style={{ gap: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="est-type">Journey Type</label>
                    <select
                      id="est-type"
                      className="form-control"
                      value={estTripType}
                      onChange={(e) => setEstTripType(e.target.value)}
                    >
                      <option value="one-way">One-Way</option>
                      <option value="round-trip">Round-Trip</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="est-pax">Passengers</label>
                    <select
                      id="est-pax"
                      className="form-control"
                      value={estPax}
                      onChange={(e) => setEstPax(Number(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {estRoute && (
                  <div
                    className="card mt-1"
                    style={{
                      background: 'var(--color-primary)',
                      color: '#ffffff',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>
                        {estRoute.distanceKm} km • Est. {formatDuration(estRoute.estimatedMinutes)} per leg
                      </div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                        {formatCurrency(estTotal)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-accent btn-sm"
                      onClick={() =>
                        navigate(
                          `/book?origin=${encodeURIComponent(estRoute.origin)}&destination=${encodeURIComponent(estRoute.destination)}&tripType=${estTripType}&passengers=${estPax}`
                        )
                      }
                    >
                      Book This Estimate <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-muted mb-4">
                Quick answers about schedules, round-trip bookings, and demo policies.
              </p>

              <div className="flex-col gap-2">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="faq-item">
                      <button
                        type="button"
                        className="faq-trigger"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                      >
                        <span>{item.q}</span>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                      {isOpen && <div className="faq-body">{item.a}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {showTopBtn && (
        <button
          type="button"
          className="back-to-top-btn no-print"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={18} />
        </button>
      )}
    </PublicLayout>
  );
}
