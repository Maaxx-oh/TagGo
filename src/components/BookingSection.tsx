import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Users,
  Clock,
  Minus,
  Plus,
  UserPlus,
  X,
} from 'lucide-react';
import {
  VENUES,
  TIME_SLOTS,
  GAME_VARIANTS,
  VenueId,
  GameVariant,
  SquadBooking,
  OpenLobby,
  calculateSquadPricing,
  getUpcomingDate,
} from '../data/taggoData';

interface BookingSectionProps {
  selectedVenueId: VenueId;
  onSelectVenue: (id: VenueId) => void;
  bookings: SquadBooking[];
  onCreateBooking: (booking: Omit<SquadBooking, 'id' | 'status' | 'createdAt'>) => SquadBooking;
  lobbies: OpenLobby[];
  onReserveLobbySpot: (lobbyId: string, playerName: string, whatsapp: string) => void;
  onCancelLobbySpot: (lobbyId: string) => void;
  onOpenQueue: () => void;
  onOpenWaiverModal: () => void;
}

type BookingMode = 'squad' | 'lobby';

const SG_PHONE_REGEX = /^(\+65\s?)?[689]\d{3}\s?\d{4}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const BookingSection: React.FC<BookingSectionProps> = ({
  selectedVenueId,
  onSelectVenue,
  bookings,
  onCreateBooking,
  lobbies,
  onReserveLobbySpot,
  onCancelLobbySpot,
  onOpenQueue,
  onOpenWaiverModal,
}) => {
  const [mode, setMode] = useState<BookingMode>('squad');

  // Squad booking state
  const [date, setDate] = useState<string>(() => {
    const firstExisting = bookings[0]?.date;
    return firstExisting || getUpcomingDate(3);
  });
  const [slotId, setSlotId] = useState<string>('0930');
  const [pax, setPax] = useState<number>(24);
  const [variant, setVariant] = useState<GameVariant>('Classic Freeze Tag');
  const [squadName, setSquadName] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [waiverAccepted, setWaiverAccepted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<SquadBooking | null>(null);

  // Open lobby single-spot modal state
  const [reservingLobbyId, setReservingLobbyId] = useState<string | null>(null);
  const [lobbyPlayerName, setLobbyPlayerName] = useState('');
  const [lobbyWhatsapp, setLobbyWhatsapp] = useState('');
  const [lobbyError, setLobbyError] = useState<string | null>(null);

  const venue = VENUES.find((v) => v.id === selectedVenueId) ?? VENUES[0];
  const effectivePax = Math.min(Math.max(pax, venue.minPax), venue.maxPax);
  const pricing = calculateSquadPricing(effectivePax);

  // Check conflicts for each slot on the chosen venue + date
  const slotConflicts = useMemo(() => {
    const map: Record<string, SquadBooking> = {};
    for (const b of bookings) {
      if (b.venueId === selectedVenueId && b.date === date) {
        map[b.slotId] = b;
      }
    }
    return map;
  }, [bookings, selectedVenueId, date]);

  const currentSlotConflict = slotConflicts[slotId] ?? null;

  const handleVenueSwitch = (id: VenueId) => {
    onSelectVenue(id);
    const nextVenue = VENUES.find((v) => v.id === id);
    if (nextVenue && pax > nextVenue.maxPax) {
      setPax(nextVenue.maxPax);
    }
    setFormError(null);
  };

  const handleSquadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLastCreated(null);

    if (currentSlotConflict) {
      setFormError(
        `Double-booking conflict detected: ${venue.name} on ${date} (${
          TIME_SLOTS.find((s) => s.id === slotId)?.label
        }) is already reserved by "${currentSlotConflict.squadName}" (${currentSlotConflict.id}). Choose an open 90-minute slot or another date.`
      );
      return;
    }

    if (!squadName.trim() || squadName.trim().length < 2) {
      setFormError('Enter your squad or organization name.');
      return;
    }
    if (!organizerName.trim() || organizerName.trim().length < 2) {
      setFormError('Enter the primary organizer’s full name.');
      return;
    }
    if (!SG_PHONE_REGEX.test(whatsapp.trim())) {
      setFormError('Enter a valid Singapore WhatsApp number (e.g. +65 9123 4567).');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setFormError('Enter a valid email address for booking receipts and weather alerts.');
      return;
    }
    if (!waiverAccepted) {
      setFormError('Confirm the Singapore PDPA & Outdoor Activity Safety Waiver before submitting.');
      return;
    }

    const created = onCreateBooking({
      venueId: selectedVenueId,
      date,
      slotId,
      pax: effectivePax,
      squadName: squadName.trim(),
      organizerName: organizerName.trim(),
      whatsapp: whatsapp.trim().startsWith('+65') ? whatsapp.trim() : `+65 ${whatsapp.trim()}`,
      email: email.trim(),
      variant,
      depositSgd: pricing.depositSgd,
      totalSgd: pricing.totalSgd,
      waiverAccepted: true,
    });

    setLastCreated(created);
    setSquadName('');
    setOrganizerName('');
    setWhatsapp('');
    setEmail('');
    setWaiverAccepted(false);
  };

  const handleConfirmLobbySpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservingLobbyId) return;
    setLobbyError(null);

    if (!lobbyPlayerName.trim() || lobbyPlayerName.trim().length < 2) {
      setLobbyError('Enter your name to hold a spot on the marshal roster.');
      return;
    }
    if (!SG_PHONE_REGEX.test(lobbyWhatsapp.trim())) {
      setLobbyError('Enter a valid Singapore WhatsApp number (e.g. +65 8123 4567).');
      return;
    }

    onReserveLobbySpot(
      reservingLobbyId,
      lobbyPlayerName.trim(),
      lobbyWhatsapp.trim().startsWith('+65')
        ? lobbyWhatsapp.trim()
        : `+65 ${lobbyWhatsapp.trim()}`
    );
    setReservingLobbyId(null);
    setLobbyPlayerName('');
    setLobbyWhatsapp('');
  };

  return (
    <section id="booking" className="py-20 border-b border-[#DCE2EA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header & Mode Switch */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#4B5768] mb-2">
              02. Squad Booking &amp; Open Lobbies · Live Double-Booking Protection
            </p>
            <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight text-[#101622] leading-[1.02]">
              Lock a 90-Minute Arena Slot or Join an Open Run
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Booking mode"
            className="inline-flex items-center gap-1 p-1 bg-[#EEF1F5] rounded-lg border border-[#DCE2EA] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'squad'}
              onClick={() => setMode('squad')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'squad'
                  ? 'bg-white text-[#101622] shadow-xs'
                  : 'text-[#4B5768] hover:text-[#101622]'
              }`}
            >
              Private Squad (10–50 Pax)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'lobby'}
              onClick={() => setMode('lobby')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'lobby'
                  ? 'bg-white text-[#101622] shadow-xs'
                  : 'text-[#4B5768] hover:text-[#101622]'
              }`}
            >
              Open Lobbies (Single Spot)
            </button>
          </div>
        </div>

        {mode === 'squad' ? (
          <form
            onSubmit={handleSquadSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left 7 Cols: Arena, Date, 90-Min Slots & Pax */}
            <div className="lg:col-span-7 bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-7">
              {/* Step A: Arena & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-venue"
                    className="block text-xs font-semibold text-[#101622] mb-2"
                  >
                    Singapore Arena Zone
                  </label>
                  <select
                    id="booking-venue"
                    value={selectedVenueId}
                    onChange={(e) => handleVenueSwitch(e.target.value as VenueId)}
                    className="w-full px-3.5 py-2.5 text-sm text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                  >
                    {VENUES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.subArea}) — Max {v.maxPax} pax
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-semibold text-[#101622] mb-2"
                  >
                    Session Date
                  </label>
                  <div className="relative">
                    <input
                      id="booking-date"
                      type="date"
                      value={date}
                      min={getUpcomingDate(0)}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setFormError(null);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                    />
                  </div>
                </div>
              </div>

              {/* Step B: 90-Minute Slot Selector with Live Conflict Detection */}
              <div>
                <div className="flex items-center justify-between gap-4 mb-2.5">
                  <span className="text-xs font-semibold text-[#101622]">
                    90-Minute Time Slot (Conflict-Checked)
                  </span>
                  <span className="text-xs text-[#4B5768] font-mono tabular-nums">
                    {Object.keys(slotConflicts).length} / {TIME_SLOTS.length} booked on {date}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const conflict = slotConflicts[slot.id];
                    const selected = slotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSlotId(slot.id);
                          setFormError(null);
                        }}
                        className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                          conflict
                            ? selected
                              ? 'border-[#B91C1C] bg-[#FEF2F2]'
                              : 'border-[#FECACA] bg-[#FFF8F8] hover:border-[#F87171]'
                            : selected
                            ? 'border-[#101622] bg-[#101622] text-white'
                            : 'border-[#DCE2EA] bg-[#FAFBFD] hover:border-[#94A3B8] text-[#101622]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono tabular-nums text-sm font-semibold">
                            {slot.label}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              conflict
                                ? 'text-[#B91C1C]'
                                : selected
                                ? 'text-white/80'
                                : 'text-[#0D7A5F]'
                            }`}
                          >
                            {conflict ? 'Conflict · Booked' : 'Available'}
                          </span>
                        </div>
                        <p
                          className={`text-xs mt-1 ${
                            conflict
                              ? 'text-[#7F1D1D]'
                              : selected
                              ? 'text-white/75'
                              : 'text-[#4B5768]'
                          }`}
                        >
                          {conflict
                            ? `Held by ${conflict.squadName} (${conflict.pax} pax)`
                            : `${slot.windowLabel} · ${slot.heatAdvisory}`}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {currentSlotConflict && (
                  <div
                    role="alert"
                    className="mt-3 p-3.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] flex items-start gap-2.5 text-sm text-[#991B1B]"
                  >
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Slot already held by {currentSlotConflict.squadName}</p>
                      <p className="text-xs text-[#7F1D1D] mt-0.5">
                        Double-booking is automatically blocked for {venue.name} on {date}. Pick
                        another available 90-minute slot or release the existing hold in the
                        Organizer Queue.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Step C: Group Size (10-50 pax) + Game Variant */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#EEF1F5]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="booking-pax" className="text-xs font-semibold text-[#101622]">
                      Squad Size ({venue.minPax}–{venue.maxPax} Pax)
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#101622]">
                      {effectivePax} players
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPax(Math.max(venue.minPax, effectivePax - 2))}
                      aria-label="Decrease players"
                      className="p-2 border border-[#DCE2EA] rounded-md hover:bg-[#F7F8FA] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      id="booking-pax"
                      type="range"
                      min={venue.minPax}
                      max={venue.maxPax}
                      value={effectivePax}
                      onChange={(e) => setPax(Number(e.target.value))}
                      className="flex-1 accent-[#E03E1F] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setPax(Math.min(venue.maxPax, effectivePax + 2))}
                      aria-label="Increase players"
                      className="p-2 border border-[#DCE2EA] rounded-md hover:bg-[#F7F8FA] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#4B5768] mt-1.5">
                    Includes sanitized numbered bibs, agility cones, and 2× 18L isotonic coolers.
                  </p>
                </div>

                <div>
                  <label htmlFor="booking-variant" className="block text-xs font-semibold text-[#101622] mb-2">
                    Primary Game Format
                  </label>
                  <select
                    id="booking-variant"
                    value={variant}
                    onChange={(e) => setVariant(e.target.value as GameVariant)}
                    className="w-full px-3.5 py-2.5 text-sm text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                  >
                    {GAME_VARIANTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-[#4B5768] mt-1.5">
                    Marshals can rotate formats mid-session during water breaks.
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Organizer Contact, Summary & Submit */}
            <div className="lg:col-span-5 bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-5">
              <div>
                <h3 className="font-[var(--font-display)] text-2xl font-bold text-[#101622]">
                  Organizer Details &amp; Deposit Estimate
                </h3>
                <p className="text-xs text-[#4B5768] mt-1">
                  Bookings enter the Organizer Approval Queue immediately; no online card charge.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label htmlFor="squad-name" className="block text-xs font-semibold text-[#101622] mb-1.5">
                    Squad or Company Name
                  </label>
                  <input
                    id="squad-name"
                    type="text"
                    placeholder="e.g. Raffles Place Runners Club"
                    value={squadName}
                    onChange={(e) => setSquadName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                  />
                </div>

                <div>
                  <label htmlFor="organizer-name" className="block text-xs font-semibold text-[#101622] mb-1.5">
                    Lead Organizer Full Name
                  </label>
                  <input
                    id="organizer-name"
                    type="text"
                    placeholder="e.g. Rachel Tan"
                    value={organizerName}
                    onChange={(e) => setOrganizerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="organizer-wa" className="block text-xs font-semibold text-[#101622] mb-1.5">
                      SG WhatsApp Number
                    </label>
                    <input
                      id="organizer-wa"
                      type="tel"
                      placeholder="+65 9123 4567"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                    />
                  </div>

                  <div>
                    <label htmlFor="organizer-email" className="block text-xs font-semibold text-[#101622] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="organizer-email"
                      type="email"
                      placeholder="rachel@example.sg"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm text-[#101622] bg-[#FAFBFD] border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                    />
                  </div>
                </div>
              </div>

              {/* Transparent Pricing Ledger */}
              <div className="pt-4 border-t border-b border-[#EEF1F5] py-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#4B5768]">
                  <span>Marshal, Cones &amp; Safety Kit (90 mins)</span>
                  <span className="font-mono tabular-nums text-[#101622]">S$40</span>
                </div>
                <div className="flex justify-between text-[#4B5768]">
                  <span>Bibs &amp; Hydration ({effectivePax} pax × S$2)</span>
                  <span className="font-mono tabular-nums text-[#101622]">
                    S${effectivePax * 2}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-[#101622] pt-2 border-t border-[#EEF1F5]">
                  <span>Estimated Total · 50% PayNow Deposit</span>
                  <span className="font-mono tabular-nums">
                    S${pricing.totalSgd} · <span className="text-[#E03E1F]">S${pricing.depositSgd}</span>
                  </span>
                </div>
              </div>

              {/* PDPA & Waiver Checkbox */}
              <label className="flex items-start gap-2.5 text-xs text-[#4B5768] cursor-pointer">
                <input
                  type="checkbox"
                  checked={waiverAccepted}
                  onChange={(e) => setWaiverAccepted(e.target.checked)}
                  className="mt-0.5 accent-[#E03E1F] rounded"
                />
                <span>
                  I accept the{' '}
                  <button
                    type="button"
                    onClick={onOpenWaiverModal}
                    className="text-[#101622] font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    SG PDPA &amp; Outdoor Safety Waiver
                  </button>{' '}
                  and NEA CAT 1 lightning hold rules on behalf of my squad.
                </span>
              </label>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] text-xs text-[#991B1B]"
                >
                  {formError}
                </div>
              )}

              {lastCreated && (
                <div className="p-4 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] text-sm text-[#065F46] space-y-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Booking {lastCreated.id} added to Approval Queue</span>
                  </div>
                  <p className="text-xs text-[#047857]">
                    Slot held for {lastCreated.squadName} ({lastCreated.pax} pax) on{' '}
                    {lastCreated.date}. Open the Organizer Queue to approve or copy the WhatsApp
                    confirmation.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenQueue}
                    className="text-xs font-semibold text-[#065F46] underline underline-offset-4 cursor-pointer"
                  >
                    Inspect in Organizer Approval Queue
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={Boolean(currentSlotConflict)}
                className={`w-full py-3 px-5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  currentSlotConflict
                    ? 'bg-[#CBD5E1] text-[#64748B] cursor-not-allowed'
                    : 'bg-[#E03E1F] hover:bg-[#C73317] text-white cursor-pointer'
                }`}
              >
                {currentSlotConflict ? 'Resolve Slot Conflict First' : 'Submit Squad Booking'}
              </button>
            </div>
          </form>
        ) : (
          /* Open Lobbies Single-Spot View */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {lobbies.map((lobby) => {
              const lobbyVenue = VENUES.find((v) => v.id === lobby.venueId) ?? VENUES[0];
              const slotInfo = TIME_SLOTS.find((s) => s.id === lobby.slotId);
              const spotsLeft = Math.max(0, lobby.capacity - lobby.filled);
              const fillPct = Math.round((lobby.filled / lobby.capacity) * 100);
              const isFull = spotsLeft === 0 && !lobby.userReserved;

              return (
                <article
                  key={lobby.id}
                  className="bg-white border border-[#DCE2EA] rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-mono text-[#4B5768]">
                      {lobbyVenue.name} · {lobby.variant}
                    </p>
                    <h3 className="font-[var(--font-display)] text-2xl font-bold text-[#101622] mt-1">
                      {lobby.title}
                    </h3>
                    <p className="text-xs text-[#4B5768] mt-1">{lobby.skillNote}</p>

                    <dl className="mt-5 space-y-2.5 text-sm border-t border-[#EEF1F5] pt-4">
                      <div className="flex items-center justify-between">
                        <dt className="text-[#4B5768] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Date</span>
                        </dt>
                        <dd className="font-mono tabular-nums font-medium text-[#101622]">
                          {lobby.date}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#4B5768] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>90-Min Slot</span>
                        </dt>
                        <dd className="font-mono tabular-nums font-medium text-[#101622]">
                          {slotInfo?.label}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-[#4B5768] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          <span>Roster</span>
                        </dt>
                        <dd className="font-mono tabular-nums font-medium text-[#101622]">
                          {lobby.filled} / {lobby.capacity} pax ({spotsLeft} left)
                        </dd>
                      </div>
                    </dl>

                    {/* Clean Progress Bar */}
                    <div className="mt-3 h-1.5 w-full bg-[#EEF1F5] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0D7A5F] transition-all duration-200"
                        style={{ width: `${Math.min(100, fillPct)}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#4B5768] mt-2">
                      Host: {lobby.hostName} · S${lobby.feePerPaxSgd} / pax via PayNow on-site
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EEF1F5]">
                    {lobby.userReserved ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#0D7A5F]">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Spot Reserved for {lobby.userReserved.playerName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onCancelLobbySpot(lobby.id)}
                          className="w-full py-2.5 px-4 text-xs font-semibold text-[#4B5768] hover:text-[#101622] border border-[#DCE2EA] rounded-lg transition-colors cursor-pointer"
                        >
                          Release My Spot
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => {
                          setReservingLobbyId(lobby.id);
                          setLobbyError(null);
                        }}
                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          isFull
                            ? 'bg-[#EEF1F5] text-[#94A3B8] cursor-not-allowed'
                            : 'bg-[#101622] hover:bg-[#1E293B] text-white cursor-pointer'
                        }`}
                      >
                        <UserPlus className="w-4 h-4 shrink-0" />
                        <span>{isFull ? 'Lobby Full' : `Reserve 1 Spot · S$${lobby.feePerPaxSgd}`}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Single-Spot Open Lobby Reservation Dialog */}
      {reservingLobbyId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lobby-reserve-title"
        >
          <div className="w-full max-w-md bg-white border border-[#DCE2EA] rounded-xl p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-mono text-[#4B5768]">Open Lobby Registration</p>
                <h3
                  id="lobby-reserve-title"
                  className="font-[var(--font-display)] text-2xl font-bold text-[#101622]"
                >
                  {lobbies.find((l) => l.id === reservingLobbyId)?.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReservingLobbyId(null)}
                aria-label="Close registration modal"
                className="p-1.5 text-[#4B5768] hover:text-[#101622] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmLobbySpot} className="space-y-4">
              <div>
                <label htmlFor="lobby-player-name" className="block text-xs font-semibold text-[#101622] mb-1.5">
                  Your Full Name
                </label>
                <input
                  id="lobby-player-name"
                  type="text"
                  placeholder="e.g. Darren Lim"
                  value={lobbyPlayerName}
                  onChange={(e) => setLobbyPlayerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                />
              </div>

              <div>
                <label htmlFor="lobby-player-wa" className="block text-xs font-semibold text-[#101622] mb-1.5">
                  Singapore WhatsApp Number
                </label>
                <input
                  id="lobby-player-wa"
                  type="tel"
                  placeholder="+65 8123 4567"
                  value={lobbyWhatsapp}
                  onChange={(e) => setLobbyWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                />
              </div>

              {lobbyError && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {lobbyError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReservingLobbyId(null)}
                  className="px-4 py-2 text-sm font-medium text-[#4B5768] hover:text-[#101622] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#E03E1F] hover:bg-[#C73317] rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Spot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
