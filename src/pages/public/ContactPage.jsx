import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import FormInput from '../../components/FormInput';
import { useToast } from '../../context/ToastContext';

const CONTACT_STORAGE_KEY = 'translink_ethiopia_contact_inquiries_v1';

const REGIONAL_HUBS = [
  { city: 'Addis Ababa (HQ)', terminal: 'Meskel Square & Kaliti Dispatch Hub', phone: '+251 11 555 0199' },
  { city: 'Hawassa Hub', terminal: 'Hawassa Central Bus Terminal, Gate 4', phone: '+251 46 220 4412' },
  { city: 'Bahir Dar Hub', terminal: 'Tana Intercity Terminal, Counter 2', phone: '+251 58 220 7731' },
  { city: 'Dire Dawa Hub', terminal: 'Dire Dawa Station Terminal, Bay 1', phone: '+251 25 111 8920' },
];

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '+251 9',
    subject: 'Booking & Seat Inquiry',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedRef, setSubmittedRef] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Please enter a valid email address.';
    if (form.message.trim().length < 10) errs.message = 'Please enter at least 10 characters in your message.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const refId = `INQ-${Math.floor(10000 + Math.random() * 90000)}`;
    try {
      const prev = JSON.parse(localStorage.getItem(CONTACT_STORAGE_KEY) || '[]');
      localStorage.setItem(
        CONTACT_STORAGE_KEY,
        JSON.stringify([
          { id: refId, ...form, createdAt: new Date().toISOString() },
          ...prev,
        ])
      );
    } catch {
      // Ignore storage errors in demo mode
    }

    setSubmittedRef(refId);
    showToast(`Sample inquiry ${refId} recorded in browser storage.`, 'success');
    setForm({
      fullName: '',
      email: '',
      phone: '+251 9',
      subject: 'Booking & Seat Inquiry',
      message: '',
    });
  };

  return (
    <PublicLayout>
      {/* Banner with Background Image */}
      <section
        className="page-hero-banner"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(16, 42, 67, 0.82) 0%, rgba(23, 59, 94, 0.72) 100%), url('/assets/bg-twilight-coach.jpg')`,
        }}
      >
        <div className="container">
          <span className="hero-eyebrow">24/7 Passenger &amp; Fleet Support</span>
          <h1 className="hero-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>
            Contact TransLink Ethiopia
          </h1>
          <p className="hero-subtitle" style={{ marginBottom: 0 }}>
            Reach our Addis Ababa dispatch headquarters or regional terminal desks for schedule inquiries, group bookings, or fleet partnership questions.
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'start', gap: '2rem' }}>
            {/* Contact Form */}
            <div className="card" style={{ padding: '1.75rem' }}>
              <h2 className="card-title mb-2" style={{ fontSize: '1.25rem' }}>
                Send Us a Message (Demo Form)
              </h2>
              <p className="text-sm text-muted mb-4">
                Inquiries submitted here are saved locally in your browser as a demonstration. No external email server is connected.
              </p>

              {submittedRef && (
                <div className="alert alert-success mb-4">
                  <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                  <span className="text-sm">
                    Thank you! Your demonstration inquiry <strong>{submittedRef}</strong> has been logged locally.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex-col gap-3">
                <FormInput
                  label="Full Name"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  error={errors.fullName}
                  required
                  placeholder="e.g., Dawit Alemu"
                />
                <div className="grid grid-2" style={{ gap: '0.85rem' }}>
                  <FormInput
                    label="Email Address"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    error={errors.email}
                    required
                    placeholder="name@example.et"
                  />
                  <FormInput
                    label="Phone Number"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
                <FormInput
                  label="Inquiry Topic"
                  name="subject"
                  type="select"
                  value={form.subject}
                  onChange={handleChange}
                  options={[
                    { value: 'Booking & Seat Inquiry', label: 'Booking & Seat Inquiry' },
                    { value: 'Schedule & Night Trip Info', label: 'Schedule & Night Trip Info' },
                    { value: 'Refund & Cancellation Policy', label: 'Refund & Cancellation Policy' },
                    { value: 'Fleet & Operator Partnership', label: 'Fleet & Operator Partnership' },
                  ]}
                />
                <FormInput
                  label="Message"
                  name="message"
                  type="textarea"
                  value={form.message}
                  onChange={handleChange}
                  error={errors.message}
                  required
                  placeholder="How can our passenger support or dispatch team help you?"
                />
                <button type="submit" className="btn btn-primary mt-2">
                  <Send size={16} /> Submit Inquiry
                </button>
              </form>
            </div>

            {/* Contact Details & Regional Terminals */}
            <div className="flex-col gap-4">
              <div className="card" style={{ padding: '1.5rem' }}>
                <h2 className="card-title mb-3" style={{ fontSize: '1.15rem' }}>
                  Headquarters Contact Information (Sample)
                </h2>
                <div className="flex-col gap-3 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} color="var(--color-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div className="font-semibold">Head Office Address</div>
                      <div className="text-muted">Meskel Square Transport Plaza, 4th Floor, Addis Ababa, Ethiopia</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone size={18} color="var(--color-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div className="font-semibold">Dispatch &amp; Passenger Hotline</div>
                      <div className="text-muted">+251 11 555 0199 / +251 911 555 000 (Demo)</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail size={18} color="var(--color-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div className="font-semibold">Support Email</div>
                      <div className="text-muted">support@translink.et (Demo)</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock size={18} color="var(--color-secondary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div className="font-semibold">Terminal Desk Hours</div>
                      <div className="text-muted">Monday – Sunday: 5:00 AM – 11:00 PM EAT (Night trip dispatch 24/7)</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: '1.5rem' }}>
                <h2 className="card-title mb-3" style={{ fontSize: '1.15rem' }}>
                  Regional Terminal Desks
                </h2>
                <div className="flex-col gap-2">
                  {REGIONAL_HUBS.map((hub) => (
                    <div
                      key={hub.city}
                      style={{
                        padding: '0.75rem',
                        border: '1px solid var(--color-border-light)',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--color-surface-alt)',
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm">{hub.city}</span>
                        <span className="text-xs text-muted">{hub.phone}</span>
                      </div>
                      <div className="text-xs text-muted mt-1">{hub.terminal}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
