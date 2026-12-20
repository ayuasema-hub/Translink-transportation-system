import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Bus, Users, MapPin, Award, Clock, ArrowRight } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Page Banner with Background Image */}
      <section
        className="page-hero-banner"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(16, 42, 67, 0.82) 0%, rgba(23, 59, 94, 0.72) 100%), url('/assets/bg-sunrise-highway.jpg')`,
        }}
      >
        <div className="container">
          <span className="hero-eyebrow">About TransLink Ethiopia</span>
          <h1 className="hero-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>
            Modernizing Intercity Mobility Across Ethiopia
          </h1>
          <p className="hero-subtitle" style={{ marginBottom: 0 }}>
            Connecting Addis Ababa, Hawassa, Bahir Dar, Dire Dawa, Adama, and Dessie through coordinated fleet scheduling, seat transparency, and cost-efficient operations.
          </p>
        </div>
      </section>

      {/* Mission & Fleet Showcase */}
      <section className="section-block">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center', gap: '2.5rem' }}>
            <div>
              <span className="badge badge-gold mb-2">Our Mission</span>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
                Safe, Predictable, and Transparent Passenger Transport
              </h2>
              <p className="text-muted mb-4">
                TransLink Ethiopia is a comprehensive transport booking and fleet management platform designed specifically for Ethiopian intercity corridors. Passengers can reserve seats online for daytime and overnight trips, while operators optimize vehicle utilization and protect driver duty hours.
              </p>
              <p className="text-muted mb-6">
                By combining real-time seat mapping, configurable booking deadlines, and 12-hour pre-departure cost evaluation, our platform reduces empty-seat losses without compromising confirmed passenger fares or comfort.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link to="/book" className="btn btn-primary">
                  Search &amp; Book a Trip <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="btn btn-outline">
                  Contact Our Team
                </Link>
              </div>
            </div>

            <div className="card" style={{ padding: '0.65rem', overflow: 'hidden' }}>
              <img
                src="/assets/about-fleet.jpg"
                alt="TransLink Ethiopia intercity fleet at terminal"
                style={{
                  width: '100%',
                  height: '340px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section
        className="section-block"
        style={{
          background: '#ffffff',
          borderTop: '1px solid var(--color-border-light)',
          borderBottom: '1px solid var(--color-border-light)',
        }}
      >
        <div className="container">
          <div className="section-header">
            <h2>What Sets Our Platform Apart</h2>
            <p>Four integrated capabilities uniting passengers, operators, drivers, and administrators.</p>
          </div>

          <div className="grid grid-4">
            <div className="card">
              <div className="stat-icon navy mb-3">
                <Bus size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>Diverse Fleet Tiers</h3>
              <p className="text-sm text-muted mt-2">
                From 7-seat executive vans and 14-seat minibuses to 25-seat Toyota Coasters and 45-seat Luxury Coaches.
              </p>
            </div>

            <div className="card">
              <div className="stat-icon blue mb-3">
                <Clock size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>24/7 Day &amp; Night Trips</h3>
              <p className="text-sm text-muted mt-2">
                Accurate date-time scheduling supports morning express shuttles and overnight midnight-crossing journeys.
              </p>
            </div>

            <div className="card">
              <div className="stat-icon gold mb-3">
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>Operator Governance</h3>
              <p className="text-sm text-muted mt-2">
                Automated conflict checks for vehicle turnaround buffers, location continuity, and driver rest hours.
              </p>
            </div>

            <div className="card">
              <div className="stat-icon green mb-3">
                <Award size={22} />
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>Local Payment Demos</h3>
              <p className="text-sm text-muted mt-2">
                Simulated checkout supporting Telebirr, CBE Birr, Amole, and terminal cash reservations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Network */}
      <section className="section-block">
        <div className="container">
          <div className="grid grid-3">
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <MapPin size={28} color="var(--color-secondary)" style={{ margin: '0 auto 0.5rem' }} />
              <div className="stat-value">7+ Cities</div>
              <p className="text-sm text-muted mt-1">Major Ethiopian regional terminals connected</p>
            </div>
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <Users size={28} color="var(--color-accent)" style={{ margin: '0 auto 0.5rem' }} />
              <div className="stat-value">4 Portals</div>
              <p className="text-sm text-muted mt-1">Passenger, Operator, Driver &amp; Admin experiences</p>
            </div>
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <ShieldCheck size={28} color="var(--color-success)" style={{ margin: '0 auto 0.5rem' }} />
              <div className="stat-value">100% Frontend</div>
              <p className="text-sm text-muted mt-1">Browser-based academic demonstration system</p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
