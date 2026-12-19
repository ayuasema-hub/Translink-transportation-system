import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bus,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  User,
  Globe,
  CreditCard,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function getRoleDashboardPath(role) {
  switch (role) {
    case 'Admin':
      return '/admin';
    case 'Operator':
      return '/operator';
    case 'Driver':
      return '/driver';
    default:
      return '/passenger';
  }
}

const CHECKOUT_OPTIONS = [
  { name: 'Telebirr', desc: 'Simulated instant Ethiopian mobile wallet checkout' },
  { name: 'CBE Birr', desc: 'Simulated Commercial Bank of Ethiopia wallet' },
  { name: 'Amole', desc: 'Simulated Dashen Bank Amole digital payment' },
  { name: 'Cash at Terminal', desc: 'Reserve seat online and pay cash before boarding' },
];

export default function Navbar() {
  const { currentUser, logout, language, toggleLanguage } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const checkoutRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (checkoutRef.current && !checkoutRef.current.contains(e.target)) {
        setCheckoutOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="no-print">
      <nav className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
            <span className="brand-badge">
              <Bus size={20} />
            </span>
            <span>
              TransLink <span style={{ color: 'var(--color-accent)' }}>Ethiopia</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <div className="nav-item-wrap">
              <NavLink to="/" className="nav-link" end onClick={() => setMenuOpen(false)}>
                Home
              </NavLink>
              <div className="nav-hover-card">
                <div className="nav-hover-title">TransLink Home</div>
                <div className="nav-hover-desc">
                  Search intercity routes, preview live upcoming departures, and calculate instant ETB fares.
                </div>
              </div>
            </div>

            <div className="nav-item-wrap">
              <NavLink to="/book" className="nav-link" onClick={() => setMenuOpen(false)}>
                Book Trip
              </NavLink>
              <div className="nav-hover-card">
                <div className="nav-hover-title">Interactive Booking</div>
                <div className="nav-hover-desc">
                  One-way &amp; round-trip booking, live seat map selection, specific city terminals, and printable receipts.
                </div>
              </div>
            </div>

            <div className="nav-item-wrap">
              <NavLink to="/about" className="nav-link" onClick={() => setMenuOpen(false)}>
                About Us
              </NavLink>
              <div className="nav-hover-card">
                <div className="nav-hover-title">Our Fleet &amp; Mission</div>
                <div className="nav-hover-desc">
                  Learn about our 5 vehicle tiers, 7+ connected Ethiopian hubs, and 12-hour cost optimization.
                </div>
              </div>
            </div>

            <div className="nav-item-wrap">
              <NavLink to="/contact" className="nav-link" onClick={() => setMenuOpen(false)}>
                Contact Us
              </NavLink>
              <div className="nav-hover-card">
                <div className="nav-hover-title">Support &amp; Terminals</div>
                <div className="nav-hover-desc">
                  Reach our Addis Ababa HQ, regional terminal desks (Hawassa, Bahir Dar, Dire Dawa), or send an inquiry.
                </div>
              </div>
            </div>

            {/* Simulated Ethiopian Checkout Dropdown */}
            <div
              className="checkout-dropdown-wrap"
              ref={checkoutRef}
              onMouseEnter={() => setCheckoutOpen(true)}
              onMouseLeave={() => setCheckoutOpen(false)}
            >
              <button
                type="button"
                className="nav-link flex items-center gap-1"
                style={{ background: checkoutOpen ? 'rgba(255,255,255,0.14)' : 'transparent', border: 'none' }}
                onClick={() => setCheckoutOpen((o) => !o)}
                aria-expanded={checkoutOpen}
              >
                <CreditCard size={14} />
                <span>Checkout</span>
                <ChevronDown size={14} />
              </button>

              {checkoutOpen && (
                <div className="checkout-dropdown-menu">
                  <div
                    className="text-xs font-bold"
                    style={{
                      padding: '0.35rem 0.65rem 0.5rem',
                      color: 'var(--color-primary)',
                      borderBottom: '1px solid var(--color-border-light)',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Simulated Ethiopian Checkout
                  </div>
                  {CHECKOUT_OPTIONS.map((opt) => (
                    <Link
                      key={opt.name}
                      to="/book"
                      className="checkout-item"
                      onClick={() => {
                        setCheckoutOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      <span className="font-bold text-sm" style={{ color: 'var(--color-primary)' }}>
                        {opt.name}
                      </span>
                      <span className="text-xs text-muted">{opt.desc}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Language Switcher with Hover Feature Card */}
            <div className="nav-item-wrap">
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.28)',
                }}
                onClick={() => {
                  toggleLanguage();
                  setMenuOpen(false);
                }}
              >
                <Globe size={14} />
                {language === 'en' ? 'አማርኛ (AM)' : 'English (EN)'}
              </button>
              <div className="nav-hover-card align-right">
                <div className="nav-hover-title">Bilingual Interface</div>
                <div className="nav-hover-desc">
                  Click to switch immediately between English and አማርኛ (Amharic) homepage text.
                </div>
              </div>
            </div>

            {currentUser ? (
              <>
                <Link
                  to={getRoleDashboardPath(currentUser.role)}
                  className="btn btn-accent btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  <LayoutDashboard size={15} />
                  {currentUser.role} Portal
                </Link>
                <span
                  className="text-sm"
                  style={{
                    color: 'rgba(255,255,255,0.85)',
                    padding: '0 0.4rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <User size={14} /> {currentUser.fullName}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
                  onClick={handleLogout}
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="nav-item-wrap">
                  <NavLink to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Demo Login
                  </NavLink>
                  <div className="nav-hover-card align-right">
                    <div className="nav-hover-title">4 Demonstration Roles</div>
                    <div className="nav-hover-desc">
                      Sign in as Passenger, Transport Operator, Driver, or System Administrator with 1 click.
                    </div>
                  </div>
                </div>
                <div className="nav-item-wrap">
                  <Link
                    to="/register"
                    className="btn btn-accent btn-sm"
                    onClick={() => setMenuOpen(false)}
                  >
                    Register
                  </Link>
                  <div className="nav-hover-card align-right">
                    <div className="nav-hover-title">Passenger Sign Up</div>
                    <div className="nav-hover-desc">
                      Create a new local passenger account to track bookings, receipts, and trip alerts.
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
