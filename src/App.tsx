import { useEffect, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import {
  HERO_IMAGE,
  INITIAL_BOOKINGS,
  INITIAL_OPEN_LOBBIES,
  VenueId,
  SquadBooking,
  BookingStatus,
  OpenLobby,
} from './data/taggoData';
import { SafeZoneMap } from './components/SafeZoneMap';
import { BookingSection } from './components/BookingSection';
import { ActionGallery } from './components/ActionGallery';
import { SafetySection, SignedWaiverRecord } from './components/SafetySection';
import { OrganizerDrawer } from './components/OrganizerDrawer';

const STORAGE_KEYS = {
  bookings: 'taggo_sg_bookings_v1',
  lobbies: 'taggo_sg_lobbies_v1',
  waiver: 'taggo_sg_waiver_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [selectedVenueId, setSelectedVenueId] = useState<VenueId>('kallang');
  const [bookings, setBookings] = useState<SquadBooking[]>(() =>
    loadFromStorage(STORAGE_KEYS.bookings, INITIAL_BOOKINGS)
  );
  const [lobbies, setLobbies] = useState<OpenLobby[]>(() =>
    loadFromStorage(STORAGE_KEYS.lobbies, INITIAL_OPEN_LOBBIES)
  );
  const [waiverRecord, setWaiverRecord] = useState<SignedWaiverRecord | null>(() =>
    loadFromStorage(STORAGE_KEYS.waiver, null)
  );
  const [queueOpen, setQueueOpen] = useState(false);
  const [waiverModalOpen, setWaiverModalOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors in restricted iframe environments
    }
  }, [bookings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lobbies, JSON.stringify(lobbies));
    } catch {
      // Ignore storage quota errors
    }
  }, [lobbies]);

  useEffect(() => {
    try {
      if (waiverRecord) {
        window.localStorage.setItem(STORAGE_KEYS.waiver, JSON.stringify(waiverRecord));
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [waiverRecord]);

  const handleBookFromMap = (id: VenueId) => {
    setSelectedVenueId(id);
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCreateBooking = (
    payload: Omit<SquadBooking, 'id' | 'status' | 'createdAt'>
  ): SquadBooking => {
    const nextNumber = 2604 + bookings.length;
    const newBooking: SquadBooking = {
      ...payload,
      id: `TG-${nextNumber}`,
      status: 'pending',
      createdAt: 'Just now',
    };
    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
  };

  const handleDeleteBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const handleReserveLobbySpot = (
    lobbyId: string,
    playerName: string,
    whatsapp: string
  ) => {
    setLobbies((prev) =>
      prev.map((lobby) => {
        if (lobby.id !== lobbyId || lobby.userReserved || lobby.filled >= lobby.capacity) {
          return lobby;
        }
        return {
          ...lobby,
          filled: lobby.filled + 1,
          userReserved: { playerName, whatsapp },
        };
      })
    );
  };

  const handleCancelLobbySpot = (lobbyId: string) => {
    setLobbies((prev) =>
      prev.map((lobby) => {
        if (lobby.id !== lobbyId || !lobby.userReserved) return lobby;
        const { userReserved: _removed, ...rest } = lobby;
        return {
          ...rest,
          filled: Math.max(0, lobby.filled - 1),
        };
      })
    );
  };

  const [activeVersion, setActiveVersion] = useState<'attached' | 'react'>('attached');
  const [switcherMinimized, setSwitcherMinimized] = useState(false);

  const pendingQueueCount = bookings.filter((b) => b.status !== 'approved').length;

  const versionSwitcher = (
    <div className="fixed bottom-4 left-4 z-50">
      {switcherMinimized ? (
        <button
          type="button"
          onClick={() => setSwitcherMinimized(false)}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#101622]/95 hover:bg-[#101622] border border-white/15 rounded-lg shadow-lg whitespace-nowrap cursor-pointer"
        >
          Compare Versions
        </button>
      ) : (
        <div
          role="region"
          aria-label="Preview version switcher"
          className="inline-flex items-center gap-1 p-1 bg-[#101622]/95 text-white border border-white/15 rounded-lg shadow-lg backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setActiveVersion('attached')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeVersion === 'attached'
                ? 'bg-white text-[#101622]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            Attached HTML
          </button>
          <button
            type="button"
            onClick={() => setActiveVersion('react')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeVersion === 'react'
                ? 'bg-white text-[#101622]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            React Version
          </button>
          <button
            type="button"
            onClick={() => setSwitcherMinimized(true)}
            aria-label="Hide version switcher"
            className="px-2 py-1.5 text-xs text-white/60 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hide
          </button>
        </div>
      )}
    </div>
  );

  if (activeVersion === 'attached') {
    return (
      <div className="w-screen h-screen overflow-hidden bg-slate-950">
        <iframe
          src="/assets/aistudio/index_9daf9b20.html"
          title="Attached TagGo HTML Preview"
          className="w-full h-full border-0 block"
        />
        {versionSwitcher}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#101622]">
      {versionSwitcher}
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#DCE2EA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-[#101622] whitespace-nowrap shrink-0"
          >
            TagGo
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5768]"
          >
            <a
              href="#arenas"
              className="hover:text-[#101622] transition-colors whitespace-nowrap shrink-0"
            >
              Arenas
            </a>
            <a
              href="#booking"
              className="hover:text-[#101622] transition-colors whitespace-nowrap shrink-0"
            >
              Booking
            </a>
            <a
              href="#gallery"
              className="hover:text-[#101622] transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#safety"
              className="hover:text-[#101622] transition-colors whitespace-nowrap shrink-0"
            >
              Safety
            </a>
            <button
              type="button"
              onClick={() => setQueueOpen(true)}
              className="hover:text-[#101622] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Organizer ({pendingQueueCount})
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <a
              href="#booking"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#E03E1F] hover:bg-[#C73317] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Book Arena
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section: Balanced 2-Column Split + Full-Width 4-Col Facts Strip Below */}
        <section className="pt-12 pb-16 lg:pt-16 lg:pb-20 border-b border-[#DCE2EA] bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Copy Column */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-mono text-[#4B5768] mb-3">
                  Singapore Outdoor Catching &amp; Tag Arena · 10–50 Pax
                </p>
                <h1 className="font-[var(--font-display)] text-[clamp(2.5rem,4.5vw,4.1rem)] font-bold tracking-tight text-[#101622] leading-[0.98]">
                  Mapped Outdoor Tag Arenas Across Iconic Singapore Spaces
                </h1>
                <p className="text-base text-[#4B5768] leading-relaxed mt-5 max-w-xl">
                  Organize 90-minute catching and freeze tag sessions at{' '}
                  <strong className="text-[#101622] font-semibold">The Kallang (OCBC Square)</strong>,{' '}
                  <strong className="text-[#101622] font-semibold">Jurong Lake Gardens</strong>, and{' '}
                  <strong className="text-[#101622] font-semibold">Marina Barrage</strong> with
                  conflict-checked booking, marshal hydration posts, and NEA CAT 1 safety holds.
                </p>

                <div className="flex flex-wrap items-center gap-4 mt-8">
                  <a
                    href="#booking"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#E03E1F] hover:bg-[#C73317] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Reserve a 90-Min Slot</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setQueueOpen(true)}
                    className="px-4 py-3 text-sm font-semibold text-[#101622] hover:text-[#E03E1F] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Organizer Queue ({bookings.length})
                  </button>
                </div>
              </div>

              {/* Right 16:9 Media Column (stretches cleanly to match left column) */}
              <div className="lg:col-span-6">
                <div className="relative w-full h-full min-h-[260px] lg:min-h-[380px] rounded-xl overflow-hidden border border-[#DCE2EA] bg-[#101622]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Players sprinting during an organized TagGo outdoor tag session on Marina Barrage Green Roof overlooking the Singapore skyline"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#162231] to-[#0D141F] text-white p-8 text-center">
                      <MapPin className="w-8 h-8 text-[#E03E1F] mb-2" />
                      <p className="font-[var(--font-display)] text-2xl font-bold">
                        Marina Barrage · The Kallang · Jurong Lake Gardens
                      </p>
                    </div>
                  )}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-xs text-white/90 font-mono">
                    <span>Marina Barrage · Green Roof Deck</span>
                    <span className="tabular-nums">1.2805° N, 103.8710° E</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Arena Operations Strip Below Hero Split */}
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-[#DCE2EA]">
              <div>
                <dt className="text-xs text-[#4B5768]">Mapped Public Venues</dt>
                <dd className="font-[var(--font-display)] text-3xl font-bold text-[#101622] tabular-nums mt-1">
                  3 Singapore Arenas
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5768]">Squad Capacity</dt>
                <dd className="font-[var(--font-display)] text-3xl font-bold text-[#101622] tabular-nums mt-1">
                  10 – 50 Pax
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5768]">Standard Session Window</dt>
                <dd className="font-[var(--font-display)] text-3xl font-bold text-[#101622] tabular-nums mt-1">
                  90-Min Slots
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5768]">Weather Safeguard</dt>
                <dd className="font-[var(--font-display)] text-3xl font-bold text-[#101622] tabular-nums mt-1">
                  NEA CAT 1 Hold
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Section 01: Interactive Safe-Zone Maps */}
        <SafeZoneMap
          selectedVenueId={selectedVenueId}
          onSelectVenue={setSelectedVenueId}
          onBookVenue={handleBookFromMap}
        />

        {/* Section 02: Squad Booking & Open Lobbies */}
        <BookingSection
          selectedVenueId={selectedVenueId}
          onSelectVenue={setSelectedVenueId}
          bookings={bookings}
          onCreateBooking={handleCreateBooking}
          lobbies={lobbies}
          onReserveLobbySpot={handleReserveLobbySpot}
          onCancelLobbySpot={handleCancelLobbySpot}
          onOpenQueue={() => setQueueOpen(true)}
          onOpenWaiverModal={() => setWaiverModalOpen(true)}
        />

        {/* Section 03: Animated Action Gallery */}
        <ActionGallery />

        {/* Section 04: SG Safety & Rules Code */}
        <SafetySection
          waiverRecord={waiverRecord}
          onSignWaiver={setWaiverRecord}
          waiverModalOpen={waiverModalOpen}
          onSetWaiverModalOpen={setWaiverModalOpen}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-[#DCE2EA] py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-[var(--font-display)] text-xl font-bold text-[#101622]">TagGo</p>
            <p className="text-xs text-[#4B5768] mt-1">
              Singapore Outdoor Catching &amp; Tag Arena · The Kallang, Jurong Lake Gardens &amp;
              Marina Barrage
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4B5768]">
            <a href="#arenas" className="hover:text-[#101622]">
              Safe-Zone Maps
            </a>
            <a href="#booking" className="hover:text-[#101622]">
              Squad Booking
            </a>
            <a href="#gallery" className="hover:text-[#101622]">
              Action Gallery
            </a>
            <a href="#safety" className="hover:text-[#101622]">
              Safety &amp; PDPA
            </a>
            <button
              type="button"
              onClick={() => setQueueOpen(true)}
              className="text-[#101622] hover:text-[#E03E1F] cursor-pointer"
            >
              Organizer Approval Queue
            </button>
          </div>
        </div>
      </footer>

      {/* Slide-Over Organizer Approval Queue */}
      <OrganizerDrawer
        open={queueOpen}
        onClose={() => setQueueOpen(false)}
        bookings={bookings}
        onUpdateStatus={handleUpdateBookingStatus}
        onDeleteBooking={handleDeleteBooking}
      />
    </div>
  );
}

export default App;
