/**
 * Mulwa Brews — Visit & Table Reservations Page
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useState } from 'react';
import { Check, Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  BAR_ADDRESS,
  BAR_HOURS,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  SOCIAL_LINKS,
} from '../lib/teas';
import {
  createReservationRecord,
  loadReservations,
  saveReservation,
  validateReservation,
  type ReservationInput,
  type ReservationRecord,
} from '../lib/reservations';
import {
  InstagramIcon,
  MastercardBadge,
  MpesaBadge,
  TikTokIcon,
  VisaBadge,
  WhatsAppIcon,
  XSocialIcon,
} from '../components/BrandIcons';
import { Footer, type PageRoute } from '../components/Footer';

interface VisitPageProps {
  onNavigate: (route: PageRoute) => void;
}

const DEFAULT_FORM: ReservationInput = {
  name: '',
  email: '',
  phone: '',
  date: new Date().toISOString().slice(0, 10),
  time: '19:30',
  guests: 2,
  area: 'Garden Patio',
  note: '',
};

export const VisitPage: React.FC<VisitPageProps> = ({ onNavigate }) => {
  const [form, setForm] = useState<ReservationInput>(DEFAULT_FORM);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ReservationRecord | null>(null);
  const [history, setHistory] = useState<ReservationRecord[]>(() => loadReservations());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateReservation(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    const record = createReservationRecord(form);
    const updated = saveReservation(record);
    setHistory(updated);
    setConfirmed(record);
    setForm(DEFAULT_FORM);
  };

  return (
    <main
      className="min-h-[100dvh] w-full flex flex-col"
      style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
    >
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-10 pt-24 sm:pt-28 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-col text-sm">
              <div className="flex items-start gap-3 pb-4 border-b border-[#2b0d07]/12">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#e04d1f]" />
                <div>
                  <div className="opacity-55 text-xs">Address</div>
                  <div className="mt-0.5 font-medium">{BAR_ADDRESS}</div>
                </div>
              </div>
              <div className="flex items-start gap-3 py-4 border-b border-[#2b0d07]/12">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#e04d1f]" />
                <div>
                  <div className="opacity-55 text-xs">Hours</div>
                  <div className="mt-0.5 font-medium">{BAR_HOURS}</div>
                </div>
              </div>
              <div className="flex items-start gap-3 py-4 border-b border-[#2b0d07]/12">
                <Phone className="w-4 h-4 shrink-0 mt-0.5 text-[#e04d1f]" />
                <div>
                  <div className="opacity-55 text-xs">Phone</div>
                  <a
                    href={CONTACT_PHONE_HREF}
                    className="mt-0.5 inline-block font-semibold hover:underline"
                    style={{ color: '#e04d1f' }}
                  >
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 py-4 border-b border-[#2b0d07]/12">
                <Mail className="w-4 h-4 shrink-0 mt-0.5 text-[#e04d1f]" />
                <div>
                  <div className="opacity-55 text-xs">Email</div>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="mt-0.5 inline-block font-medium hover:underline"
                    style={{ color: '#2b0d07' }}
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>

              <div className="pt-5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <InstagramIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="TikTok"
                    className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <TikTokIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.x}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="X"
                    className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <XSocialIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <WhatsAppIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
                  </a>
                </div>
                <div className="flex items-center gap-1.5">
                  <MpesaBadge className="h-5 w-auto" />
                  <VisaBadge className="h-5 w-auto" />
                  <MastercardBadge className="h-5 w-auto" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-10">
            <section>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight m-0 mb-8">
                Reserve a table
              </h1>

              {confirmed ? (
                <div className="py-10 px-8 bg-[#f7d55a] border-y border-[#2b0d07]/25">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold mb-2">
                    <Check className="w-4 h-4" />
                    <span>Confirmed</span>
                  </div>
                  <h3 className="font-display font-extrabold text-3xl m-0">
                    Table reserved · {confirmed.code}
                  </h3>
                  <p className="text-sm opacity-85 mt-2 mb-6">
                    {confirmed.name} · {confirmed.guests}{' '}
                    {confirmed.guests === 1 ? 'guest' : 'guests'} · {confirmed.date} at{' '}
                    {confirmed.time} ({confirmed.area})
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmed(null)}
                    className="bb-btn-sharp px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
                  >
                    Make another booking
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6"
                >
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium opacity-70">Full name</span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Amani Ochieng"
                      className="bb-input-line text-base"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium opacity-70">Email address</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="bb-input-line text-base"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium opacity-70">Phone (optional)</span>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+254 7XX XXX XXX"
                      className="bb-input-line text-base"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium opacity-70">Seating area</span>
                    <select
                      value={form.area}
                      onChange={(e) =>
                        setForm({ ...form, area: e.target.value as ReservationInput['area'] })
                      }
                      className="bb-input-line text-base cursor-pointer"
                    >
                      <option value="Garden Patio">Garden Patio</option>
                      <option value="Main Bar">Main Bar</option>
                      <option value="Lounge Booth">Lounge Booth</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-medium opacity-70">Date</span>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className="bb-input-line text-base"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-6">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium opacity-70">Time</span>
                      <input
                        type="time"
                        value={form.time}
                        onChange={(e) => setForm({ ...form, time: e.target.value })}
                        className="bb-input-line text-base"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium opacity-70">Guests</span>
                      <input
                        type="number"
                        min={1}
                        max={16}
                        value={form.guests}
                        onChange={(e) =>
                          setForm({ ...form, guests: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="bb-input-line text-base tabular-nums"
                      />
                    </label>
                  </div>
                  <label className="sm:col-span-2 flex flex-col gap-1">
                    <span className="text-xs font-medium opacity-70">Notes (optional)</span>
                    <textarea
                      rows={2}
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                      placeholder="Birthday toast, dietary preference, or quiet corner…"
                      className="bb-input-line text-base resize-none"
                    />
                  </label>

                  {error && (
                    <div className="sm:col-span-2 text-xs font-semibold text-[#c1271b]" role="alert">
                      {error}
                    </div>
                  )}

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="bb-btn-coral w-full sm:w-auto px-10 py-3.5 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
                    >
                      Confirm reservation
                    </button>
                  </div>
                </form>
              )}
            </section>

            {history.length > 0 && (
              <section className="pt-6 border-t border-[#2b0d07]/15">
                <h3 className="font-display font-bold text-sm m-0 mb-3">Recent bookings</h3>
                <div className="flex flex-col text-sm">
                  {history.map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center justify-between gap-3 py-2.5 border-b border-[#2b0d07]/10"
                    >
                      <span className="font-medium">
                        {item.code} · {item.name}
                      </span>
                      <span className="opacity-70 tabular-nums text-xs">
                        {item.date} {item.time} · {item.guests} pax
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
      <Footer onNavigate={onNavigate} />
    </main>
  );
};
