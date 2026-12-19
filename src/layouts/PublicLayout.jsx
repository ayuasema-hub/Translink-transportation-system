import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, Phone, Mail, MapPin } from 'lucide-react';
import Navbar from '../components/Navbar';
import SocialLinks from '../components/SocialLinks';

export default function PublicLayout({ children }) {
  return (
    <div className="flex-col" style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <footer className="site-footer no-print">
        <div className="container">
          <div className="grid grid-4" style={{ gap: '2rem' }}>
            <div>
              <div className="brand-logo mb-2">
                <span className="brand-badge">
                  <Bus size={18} />
                </span>
                <span>
                  TransLink <span style={{ color: 'var(--color-accent)' }}>Ethiopia</span>
                </span>
              </div>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '1rem' }}>
                Modern Ethiopian intercity passenger transport booking, fleet utilization, and trip operations demonstration platform.
              </p>
              <SocialLinks />
            </div>

            <div>
              <h4>Major Corridors</h4>
              <ul className="flex-col gap-2 text-sm">
                <li><Link to="/book?origin=Addis+Ababa&destination=Hawassa">Addis Ababa → Hawassa</Link></li>
                <li><Link to="/book?origin=Addis+Ababa&destination=Bahir+Dar">Addis Ababa → Bahir Dar</Link></li>
                <li><Link to="/book?origin=Addis+Ababa&destination=Dire+Dawa">Addis Ababa → Dire Dawa</Link></li>
                <li><Link to="/book?origin=Addis+Ababa&destination=Adama">Addis Ababa → Adama</Link></li>
              </ul>
            </div>

            <div>
              <h4>Platform Portals</h4>
              <ul className="flex-col gap-2 text-sm">
                <li><Link to="/book">One-Way &amp; Round-Trip Search</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
                <li><Link to="/login">Demo Role Login</Link></li>
                <li><Link to="/register">Passenger Registration</Link></li>
              </ul>
            </div>

            <div>
              <h4>Contact (Sample)</h4>
              <ul className="flex-col gap-2 text-sm">
                <li className="flex items-center gap-2"><MapPin size={14} /> Meskel Square Hub, Addis Ababa</li>
                <li className="flex items-center gap-2"><Phone size={14} /> +251 11 555 0199 (Demo)</li>
                <li className="flex items-center gap-2"><Mail size={14} /> support@translink.et (Demo)</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 TransLink Ethiopia</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
