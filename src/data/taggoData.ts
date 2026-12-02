import heroMarinaImg from '../assets/images/hero_marina_tag_1796196943857.jpg';
import snap1KallangImg from '../assets/images/snap1_kallang_sprint_1796196947285.jpg';
import snap2JurongImg from '../assets/images/snap2_jurong_turf_1796196947719.jpg';
import snap3BarrageImg from '../assets/images/snap3_barrage_twilight_1796196949248.jpg';
import snap4HydrationImg from '../assets/images/snap4_hydration_marshal_1796196950479.jpg';

export type VenueId = 'kallang' | 'jurong' | 'barrage';

export type BookingStatus = 'pending' | 'deposit_requested' | 'approved';

export type GameVariant =
  | 'Classic Freeze Tag'
  | 'Infection Relay'
  | 'Capture the Cone'
  | 'Chain Tag Showdown';

export interface MapMarker {
  id: string;
  layer: 'respawn' | 'marshal' | 'hazard';
  code: string;
  title: string;
  x: number;
  y: number;
  detail: string;
}

export interface HazardPolygon {
  id: string;
  label: string;
  points: string;
  labelX: number;
  labelY: number;
  detail: string;
}

export interface VenueSpec {
  id: VenueId;
  name: string;
  subArea: string;
  district: string;
  mrt: string;
  postalCode: string;
  coordinates: string;
  surface: string;
  dimensions: string;
  minPax: number;
  maxPax: number;
  lighting: string;
  shelterPoint: string;
  summary: string;
  etiquette: string[];
  playablePolygon: string;
  sprintLines: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  landmarks: Array<{ label: string; x: number; y: number }>;
  hazards: HazardPolygon[];
  markers: MapMarker[];
}

export interface TimeSlot {
  id: string;
  label: string;
  windowLabel: string;
  heatAdvisory: string;
}

export interface SquadBooking {
  id: string;
  venueId: VenueId;
  date: string;
  slotId: string;
  pax: number;
  squadName: string;
  organizerName: string;
  whatsapp: string;
  email: string;
  variant: GameVariant;
  status: BookingStatus;
  depositSgd: number;
  totalSgd: number;
  createdAt: string;
  waiverAccepted: boolean;
}

export interface OpenLobby {
  id: string;
  venueId: VenueId;
  date: string;
  slotId: string;
  title: string;
  hostName: string;
  variant: GameVariant;
  capacity: number;
  filled: number;
  feePerPaxSgd: number;
  skillNote: string;
  userReserved?: {
    playerName: string;
    whatsapp: string;
  };
}

export interface GallerySnapshot {
  id: string;
  fileTag: string;
  title: string;
  venueLabel: string;
  sessionMeta: string;
  caption: string;
  imageUrl: string;
  panVariant: 'a' | 'b';
}

export const HERO_IMAGE = heroMarinaImg;

export const PAYNOW_UEN = '2026TAGGOSG';

export const GAME_VARIANTS: GameVariant[] = [
  'Classic Freeze Tag',
  'Infection Relay',
  'Capture the Cone',
  'Chain Tag Showdown',
];

export const TIME_SLOTS: TimeSlot[] = [
  {
    id: '0730',
    label: '07:30 – 09:00',
    windowLabel: 'Early Morning',
    heatAdvisory: 'Low UV index · Coolest sprint window',
  },
  {
    id: '0930',
    label: '09:30 – 11:00',
    windowLabel: 'Late Morning',
    heatAdvisory: 'Mandatory 15-min hydration intervals',
  },
  {
    id: '1630',
    label: '16:30 – 18:00',
    windowLabel: 'Late Afternoon',
    heatAdvisory: 'Golden hour turf · Cross-breeze active',
  },
  {
    id: '1830',
    label: '18:30 – 20:00',
    windowLabel: 'Twilight Session',
    heatAdvisory: 'Floodlit & skyline glow · Reflective bibs issued',
  },
];

export function getUpcomingDate(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getNextWeekendDate(offsetDays = 0): string {
  const today = new Date();
  const day = today.getDay();
  const daysUntilSat = (6 - day + 7) % 7 || 7;
  return getUpcomingDate(daysUntilSat + offsetDays);
}

export function calculateSquadPricing(pax: number): { totalSgd: number; depositSgd: number } {
  const baseMarshalFee = 40;
  const perPaxKitFee = 2;
  const totalSgd = baseMarshalFee + pax * perPaxKitFee;
  const depositSgd = Math.round(totalSgd * 0.5);
  return { totalSgd, depositSgd };
}

export const VENUES: VenueSpec[] = [
  {
    id: 'kallang',
    name: 'The Kallang',
    subArea: 'OCBC Square',
    district: 'Kallang Basin',
    mrt: 'Stadium MRT (CC6) · Exit A, 2 min walk',
    postalCode: 'Singapore 397629',
    coordinates: '1.3029° N, 103.8742° E',
    surface: 'Textured architectural concrete & sheltered concourse',
    dimensions: '68m × 42m mapped sprint rectangle',
    minPax: 10,
    maxPax: 50,
    lighting: 'Full plaza floodlights until 22:00',
    shelterPoint: 'National Stadium Gate 2 covered concourse (45m west)',
    summary:
      'High-traction urban concourse flanked by the National Stadium dome. Ideal for fast pivots, 40–50 pax corporate squads, and sheltered standby during sudden showers.',
    etiquette: [
      'Keep the 4-meter pedestrian spine from Stadium MRT Exit A completely unobstructed.',
      'No metal cleats or hard-plastic studs; rubber-soled running or court shoes only.',
      'Yield immediately to families, cyclists dismounting, and Kallang Wave Mall foot traffic.',
    ],
    playablePolygon: '145,105 560,105 585,310 130,310',
    sprintLines: [
      { x1: 275, y1: 105, x2: 270, y2: 310 },
      { x1: 425, y1: 105, x2: 430, y2: 310 },
      { x1: 138, y1: 208, x2: 572, y2: 208 },
    ],
    landmarks: [
      { label: 'NATIONAL STADIUM DOME', x: 355, y: 48 },
      { label: 'STADIUM MRT EXIT A', x: 645, y: 215 },
      { label: 'KALLANG WAVE MALL CONCOURSE', x: 355, y: 378 },
    ],
    hazards: [
      {
        id: 'k-haz-1',
        label: 'MRT Commuter Spine',
        points: '585,90 685,90 685,330 600,330',
        labelX: 638,
        labelY: 165,
        detail: 'Strict out-of-bounds commuter walkway connecting Stadium MRT Exit A to the mall.',
      },
      {
        id: 'k-haz-2',
        label: 'Dome Steps & Planters',
        points: '115,64 580,64 568,96 135,96',
        labelX: 355,
        labelY: 84,
        detail: 'Raised granite stair risers and ornamental shrub planters along the stadium edge.',
      },
    ],
    markers: [
      {
        id: 'k-r1',
        layer: 'respawn',
        code: 'R1',
        title: 'West Dome Respawn Base',
        x: 180,
        y: 208,
        detail: '10-second cool-down pad marked with 4 high-vis cones. Tagged players high-five an untagged runner to re-enter.',
      },
      {
        id: 'k-r2',
        layer: 'respawn',
        code: 'R2',
        title: 'East Plaza Respawn Base',
        x: 525,
        y: 208,
        detail: 'Secondary jail & respawn zone for 30–50 pax matches to prevent bottleneck collisions.',
      },
      {
        id: 'k-m1',
        layer: 'marshal',
        code: 'M1',
        title: 'Chief Marshal & First Aid Desk',
        x: 355,
        y: 332,
        detail: 'Equipped with NEA CAT 1 lightning horn, AED access route, ice packs, and 20L chilled isotonic dispenser.',
      },
      {
        id: 'k-m2',
        layer: 'marshal',
        code: 'H1',
        title: 'Water Refill & Bag Drop',
        x: 100,
        y: 295,
        detail: 'Shaded column bay for squad backpacks, spare bibs, and Stadium water cooler refill point.',
      },
      {
        id: 'k-h1',
        layer: 'hazard',
        code: 'X1',
        title: 'Drainage Grate Buffer',
        x: 590,
        y: 280,
        detail: 'Stainless steel trench grate near the eastern exit; coned off with a 2-meter safety margin.',
      },
    ],
  },
  {
    id: 'jurong',
    name: 'Jurong Lake Gardens',
    subArea: 'Lakeside Field',
    district: 'Jurong West',
    mrt: 'Lakeside MRT (EW26) · Exit A, 6 min walk',
    postalCode: 'Singapore 619234',
    coordinates: '1.3396° N, 103.7262° E',
    surface: 'Flat manicured cowgrass turf lawn',
    dimensions: '82m × 54m open meadow grid',
    minPax: 10,
    maxPax: 50,
    lighting: 'Perimeter park lamps; twilight cutoff 19:45',
    shelterPoint: 'PAssion WaVe @ Jurong Lake Gardens pavilion (90m north)',
    summary:
      'Singapore’s widest unobstructed park meadow for full-speed 50-pax Infection Relay and Capture the Cone. Soft turf cushioning with clear 360-degree sightlines.',
    etiquette: [
      'Maintain a 12-meter wildlife & otter buffer from the Rasau Walk shoreline at all times.',
      'Avoid trampling newly seeded turf patches flagged by NParks groundskeepers.',
      'Pack out all sports tape, cup sleeves, and hydration bottles before clearing the lawn.',
    ],
    playablePolygon: '130,98 555,112 535,322 145,305',
    sprintLines: [
      { x1: 270, y1: 102, x2: 275, y2: 310 },
      { x1: 412, y1: 107, x2: 405, y2: 316 },
      { x1: 138, y1: 204, x2: 545, y2: 215 },
    ],
    landmarks: [
      { label: 'JURONG LAKE WATERFRONT', x: 645, y: 205 },
      { label: 'PASSION WAVE PAVILION', x: 245, y: 48 },
      { label: 'YUAN CHING RD PARK TRACK', x: 350, y: 380 },
    ],
    hazards: [
      {
        id: 'j-haz-1',
        label: 'Rasau Walk Lake Buffer',
        points: '572,72 695,72 695,345 552,345',
        labelX: 632,
        labelY: 145,
        detail: '12-meter safety setback from timber boardwalk and open lake shoreline.',
      },
      {
        id: 'j-haz-2',
        label: 'PCN Cycling Track',
        points: '70,335 545,342 545,368 70,362',
        labelX: 300,
        labelY: 354,
        detail: 'Active Park Connector cycling lane; zero crossing during live rounds.',
      },
    ],
    markers: [
      {
        id: 'j-r1',
        layer: 'respawn',
        code: 'R1',
        title: 'North Pavilion Respawn Pad',
        x: 225,
        y: 145,
        detail: 'Soft-cone square for Freeze Tag unfreeze chains and relay baton swaps.',
      },
      {
        id: 'j-r2',
        layer: 'respawn',
        code: 'R2',
        title: 'South Banyan Respawn Pad',
        x: 455,
        y: 268,
        detail: 'Opposing team home base positioned 55m diagonally from R1 for balanced chase arcs.',
      },
      {
        id: 'j-m1',
        layer: 'marshal',
        code: 'M1',
        title: 'Lakeside Field Marshal Post',
        x: 92,
        y: 205,
        detail: 'Central whistle control, digital match timer, first-aid kit, and lightning risk monitor.',
      },
      {
        id: 'j-m2',
        layer: 'marshal',
        code: 'H1',
        title: 'Shade Tree Hydration Bay',
        x: 215,
        y: 325,
        detail: 'Two insulated 18L water coolers and biodegradable cup bin under rain-tree canopy.',
      },
      {
        id: 'j-h1',
        layer: 'hazard',
        code: 'X1',
        title: 'Sprinkler Valve Box',
        x: 345,
        y: 118,
        detail: 'Recessed turf irrigation hatch marked with a bright orange dome cone before kick-off.',
      },
    ],
  },
  {
    id: 'barrage',
    name: 'Marina Barrage',
    subArea: 'Green Roof',
    district: 'Marina South',
    mrt: 'Gardens by the Bay MRT (TE22) · Exit 1, 7 min walk',
    postalCode: 'Singapore 018951',
    coordinates: '1.2805° N, 103.8710° E',
    surface: 'Elevated rooftop lawn with gentle 3° crown',
    dimensions: '64m × 38m central skyline deck',
    minPax: 10,
    maxPax: 40,
    lighting: 'Skyline ambient + perimeter bollards until 21:30',
    shelterPoint: 'Marina Barrage Courtyard & Sustainable Singapore Gallery (1 floor down)',
    summary:
      'Breezy rooftop turf overlooking Marina Bay Sands and the Straits of Singapore. Capped at 40 pax to preserve generous buffers around picnic mats and kite flyers.',
    etiquette: [
      'Stay strictly inside the central inner turf ring — minimum 10m away from parapet railings.',
      'Give active kite-flying clusters a wide berth and watch for low-hanging taut strings.',
      'No megaphones or amplified speakers; marshals use hand signals and short referee whistles.',
    ],
    playablePolygon: '175,112 535,112 565,288 145,288',
    sprintLines: [
      { x1: 295, y1: 112, x2: 285, y2: 288 },
      { x1: 420, y1: 112, x2: 430, y2: 288 },
      { x1: 160, y1: 200, x2: 550, y2: 200 },
    ],
    landmarks: [
      { label: 'MARINA BAY SKYLINE VIEW', x: 355, y: 45 },
      { label: 'SPIRAL RAMP ACCESS', x: 110, y: 365 },
      { label: 'STRAITS SEA BREEZE EDGE', x: 355, y: 382 },
    ],
    hazards: [
      {
        id: 'b-haz-1',
        label: 'North Parapet & Kite Zone',
        points: '125,64 585,64 560,100 150,100',
        labelX: 355,
        labelY: 85,
        detail: '10-meter mandatory setback from elevated rooftop parapet and kite launch strip.',
      },
      {
        id: 'b-haz-2',
        label: 'Picnic & Ramp Slope',
        points: '125,300 585,300 605,345 105,345',
        labelX: 355,
        labelY: 325,
        detail: 'Public picnic lawn and sloped ramp descending to Courtyard Level 1.',
      },
    ],
    markers: [
      {
        id: 'b-r1',
        layer: 'respawn',
        code: 'R1',
        title: 'West Skyline Respawn Base',
        x: 215,
        y: 200,
        detail: 'Flat turf respawn zone with 4 soft saucer markers; zero-tackle two-hand shoulder tag enforced.',
      },
      {
        id: 'b-r2',
        layer: 'respawn',
        code: 'R2',
        title: 'East Sea-Breeze Base',
        x: 495,
        y: 200,
        detail: 'Opposite base oriented along the bay breeze for twilight relay rounds.',
      },
      {
        id: 'b-m1',
        layer: 'marshal',
        code: 'M1',
        title: 'Rooftop Marshal & Wind Check',
        x: 355,
        y: 294,
        detail: 'Controls round intervals, monitors kite drift & lightning alerts, and directs shelter evacuation via Ramp A.',
      },
      {
        id: 'b-m2',
        layer: 'marshal',
        code: 'H1',
        title: 'Courtyard Water Cooler Link',
        x: 120,
        y: 258,
        detail: 'Squad gear staging area with direct 60-second walk down to Level 1 chilled water dispensers.',
      },
      {
        id: 'b-h1',
        layer: 'hazard',
        code: 'X1',
        title: 'Recessed Rooftop Skylight',
        x: 562,
        y: 182,
        detail: 'Architectural skylight perimeter coned off with a 3-meter no-run buffer.',
      },
    ],
  },
];

export const GALLERY_SNAPSHOTS: GallerySnapshot[] = [
  {
    id: 'snap1',
    fileTag: 'assets/snap1.jpg',
    title: 'OCBC Square Breakaway Sprint',
    venueLabel: 'The Kallang (OCBC Square)',
    sessionMeta: '07:30 Morning · 36 Pax · Infection Relay',
    caption:
      'High-speed evasion across the textured concrete lanes outside National Stadium before the morning heat peaks.',
    imageUrl: snap1KallangImg,
    panVariant: 'a',
  },
  {
    id: 'snap2',
    fileTag: 'assets/snap2.jpg',
    title: 'Lakeside Respawn Unfreeze Chain',
    venueLabel: 'Jurong Lake Gardens (Lakeside Field)',
    sessionMeta: '09:30 Morning · 44 Pax · Classic Freeze Tag',
    caption:
      'Squad runners sprint to liberate tagged teammates inside the orange cone respawn square beside Jurong Lake.',
    imageUrl: snap2JurongImg,
    panVariant: 'b',
  },
  {
    id: 'snap3',
    fileTag: 'assets/snap3.jpg',
    title: 'Golden-Hour Skyline Tag Relay',
    venueLabel: 'Marina Barrage (Green Roof)',
    sessionMeta: '18:30 Twilight · 32 Pax · Capture the Cone',
    caption:
      'Numbered bibs and cool bay crosswinds define late-afternoon chases overlooking Marina Bay Sands.',
    imageUrl: snap3BarrageImg,
    panVariant: 'a',
  },
  {
    id: 'snap4',
    fileTag: 'assets/snap4.jpg',
    title: 'Marshal Post & Isotonic Reset',
    venueLabel: 'All Singapore Arenas',
    sessionMeta: 'Every 15 Mins · Mandatory Hydration Pause',
    caption:
      'Every TagGo session runs with a dedicated marshal table, chilled water coolers, sanitized bibs, and first-aid standby.',
    imageUrl: snap4HydrationImg,
    panVariant: 'b',
  },
];

const nextSat = getNextWeekendDate(0);
const nextSun = getNextWeekendDate(1);
const followingSat = getNextWeekendDate(7);

export const INITIAL_BOOKINGS: SquadBooking[] = [
  {
    id: 'TG-2601',
    venueId: 'kallang',
    date: nextSat,
    slotId: '0730',
    pax: 34,
    squadName: 'NUS Computing House Run',
    organizerName: 'Marcus Tan',
    whatsapp: '+65 9124 8831',
    email: 'marcus.tan@u.nus.edu',
    variant: 'Infection Relay',
    status: 'approved',
    depositSgd: 54,
    totalSgd: 108,
    createdAt: '2 hours ago',
    waiverAccepted: true,
  },
  {
    id: 'TG-2602',
    venueId: 'barrage',
    date: nextSat,
    slotId: '1630',
    pax: 26,
    squadName: 'Tanjong Pagar Product Team',
    organizerName: 'Priya Nair',
    whatsapp: '+65 8419 2045',
    email: 'priya.nair@harbourtech.sg',
    variant: 'Classic Freeze Tag',
    status: 'deposit_requested',
    depositSgd: 46,
    totalSgd: 92,
    createdAt: '45 mins ago',
    waiverAccepted: true,
  },
  {
    id: 'TG-2603',
    venueId: 'jurong',
    date: nextSun,
    slotId: '0930',
    pax: 42,
    squadName: 'West Side Track Collective',
    organizerName: 'Danial Hakim',
    whatsapp: '+65 9782 5104',
    email: 'danial@westsidetrack.sg',
    variant: 'Capture the Cone',
    status: 'pending',
    depositSgd: 62,
    totalSgd: 124,
    createdAt: '12 mins ago',
    waiverAccepted: true,
  },
];

export const INITIAL_OPEN_LOBBIES: OpenLobby[] = [
  {
    id: 'LOB-101',
    venueId: 'kallang',
    date: nextSat,
    slotId: '1830',
    title: 'Saturday Twilight Freeze Tag Mixer',
    hostName: 'Cheryl Lim (Lead Marshal)',
    variant: 'Classic Freeze Tag',
    capacity: 36,
    filled: 27,
    feePerPaxSgd: 8,
    skillNote: 'All paces welcome · Bibs & chilled water provided',
  },
  {
    id: 'LOB-102',
    venueId: 'jurong',
    date: nextSun,
    slotId: '0730',
    title: 'Lakeside Sunrise Infection Relay',
    hostName: 'Wei Jie Koh (Marshal)',
    variant: 'Infection Relay',
    capacity: 40,
    filled: 31,
    feePerPaxSgd: 8,
    skillNote: 'Cardio-focused rounds · 5-min water breaks',
  },
  {
    id: 'LOB-103',
    venueId: 'barrage',
    date: followingSat,
    slotId: '1630',
    title: 'Skyline Capture the Cone Social',
    hostName: 'Aisha Rahman (Marshal)',
    variant: 'Capture the Cone',
    capacity: 32,
    filled: 19,
    feePerPaxSgd: 9,
    skillNote: 'Mixed squads balanced on-site · Beginners encouraged',
  },
];
