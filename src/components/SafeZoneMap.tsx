import React, { useState } from 'react';
import {
  Compass,
  MapPin,
  ShieldAlert,
  Flag,
  Droplets,
  SquareDashed,
  ArrowRight,
  Clock,
  Users,
} from 'lucide-react';
import { VENUES, VenueId, MapMarker, HazardPolygon } from '../data/taggoData';

interface SafeZoneMapProps {
  selectedVenueId: VenueId;
  onSelectVenue: (id: VenueId) => void;
  onBookVenue: (id: VenueId) => void;
}

interface LayerState {
  playable: boolean;
  respawn: boolean;
  marshal: boolean;
  hazard: boolean;
}

type SelectedFeature =
  | { kind: 'marker'; item: MapMarker }
  | { kind: 'hazard'; item: HazardPolygon }
  | null;

export const SafeZoneMap: React.FC<SafeZoneMapProps> = ({
  selectedVenueId,
  onSelectVenue,
  onBookVenue,
}) => {
  const [layers, setLayers] = useState<LayerState>({
    playable: true,
    respawn: true,
    marshal: true,
    hazard: true,
  });
  const [selectedFeature, setSelectedFeature] = useState<SelectedFeature>(null);

  const venue = VENUES.find((v) => v.id === selectedVenueId) ?? VENUES[0];

  const handleVenueChange = (id: VenueId) => {
    onSelectVenue(id);
    setSelectedFeature(null);
  };

  const toggleLayer = (key: keyof LayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const layerToggles: Array<{
    key: keyof LayerState;
    label: string;
    swatchClass: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'playable',
      label: 'Playable Boundaries',
      swatchClass: 'bg-[#0D7A5F]',
      icon: <SquareDashed className="w-4 h-4 shrink-0" />,
    },
    {
      key: 'respawn',
      label: 'Respawn Bases',
      swatchClass: 'bg-[#E03E1F]',
      icon: <Flag className="w-4 h-4 shrink-0" />,
    },
    {
      key: 'marshal',
      label: 'Marshal & Hydration',
      swatchClass: 'bg-[#1D4ED8]',
      icon: <Droplets className="w-4 h-4 shrink-0" />,
    },
    {
      key: 'hazard',
      label: 'Hazard Buffers',
      swatchClass: 'bg-[#B45309]',
      icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <section id="arenas" className="py-20 border-b border-[#DCE2EA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Section Heading & Venue Segmented Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#4B5768] mb-2">
              01. Interactive Safe-Zone Maps · Verified NParks &amp; Sports Hub Layouts
            </p>
            <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight text-[#101622] leading-[1.02]">
              Inspect Playable Turf, Respawn Pads &amp; Hazard Buffers
            </h2>
          </div>

          {/* Functional Segmented Arena Selector */}
          <div
            role="tablist"
            aria-label="Select Singapore Arena"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF1F5] rounded-lg border border-[#DCE2EA]"
          >
            {VENUES.map((v) => {
              const active = v.id === venue.id;
              return (
                <button
                  key={v.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleVenueChange(v.id)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#101622] shadow-xs'
                      : 'text-[#4B5768] hover:text-[#101622]'
                  }`}
                >
                  {v.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Layer Toggle Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#DCE2EA]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#4B5768] mr-2">Map Layers:</span>
            {layerToggles.map((item) => {
              const active = layers[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleLayer(item.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#101622] text-white border-[#101622]'
                      : 'bg-white text-[#4B5768] border-[#DCE2EA] hover:border-[#94A3B8] hover:text-[#101622]'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-xs shrink-0 ${
                      active ? item.swatchClass : 'bg-[#CBD5E1]'
                    }`}
                    aria-hidden="true"
                  />
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-xs font-mono tabular-nums text-[#4B5768]">
            {venue.coordinates} · {venue.dimensions}
          </div>
        </div>

        {/* Main 12-Col Split: Tactical SVG Canvas (8 cols) + Arena Dossier (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-8 flex flex-col bg-white border border-[#DCE2EA] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#DCE2EA] bg-[#FAFBFD]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#101622] truncate">
                <MapPin className="w-4 h-4 text-[#E03E1F] shrink-0" />
                <span className="truncate">
                  {venue.name} — {venue.subArea}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#4B5768] whitespace-nowrap shrink-0">
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>North Up · Click any pin</span>
              </div>
            </div>

            <div className="relative bg-[#F1F5F2] flex-1 min-h-[340px] sm:min-h-[420px]">
              <svg
                viewBox="0 0 720 410"
                className="w-full h-full block select-none"
                role="img"
                aria-label={`Interactive safe-zone map for ${venue.name} ${venue.subArea}`}
              >
                <defs>
                  <pattern id="grid20" width="36" height="36" patternUnits="userSpaceOnUse">
                    <path
                      d="M 36 0 L 0 0 0 36"
                      fill="none"
                      stroke="#D5DFD8"
                      strokeWidth="1"
                    />
                  </pattern>
                  <pattern
                    id="hazardStripe"
                    width="10"
                    height="10"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="10"
                      stroke="#D97706"
                      strokeWidth="3"
                      strokeOpacity="0.28"
                    />
                  </pattern>
                </defs>

                {/* Base Topographic Grid */}
                <rect width="720" height="410" fill="#EDF3EE" />
                <rect width="720" height="410" fill="url(#grid20)" />

                {/* Venue-specific Architectural Context Silhouettes */}
                {venue.id === 'kallang' && (
                  <g opacity="0.55">
                    <path
                      d="M 110 58 Q 355 -18 600 58"
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="3"
                    />
                    <path
                      d="M 155 58 Q 355 5 555 58"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                      strokeDasharray="6 4"
                    />
                    <rect
                      x="90"
                      y="355"
                      width="530"
                      height="36"
                      rx="4"
                      fill="#E2E8F0"
                      stroke="#CBD5E1"
                    />
                  </g>
                )}

                {venue.id === 'jurong' && (
                  <g>
                    <path
                      d="M 595 0 C 570 110, 610 240, 565 410 L 720 410 L 720 0 Z"
                      fill="#CDE5EE"
                      stroke="#93C5D8"
                      strokeWidth="2"
                    />
                    <path
                      d="M 580 0 C 555 110, 595 240, 550 410"
                      fill="none"
                      stroke="#B48A60"
                      strokeWidth="4"
                      strokeDasharray="10 4"
                      opacity="0.65"
                    />
                  </g>
                )}

                {venue.id === 'barrage' && (
                  <g>
                    <path
                      d="M 85 58 Q 355 18 625 58"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M 0 0 L 720 0 L 720 48 Q 355 8 0 48 Z"
                      fill="#D5E8F0"
                      opacity="0.7"
                    />
                    <path
                      d="M 90 360 Q 355 390 620 360"
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="2"
                      strokeDasharray="5 5"
                    />
                  </g>
                )}

                {/* Landmark Labels */}
                {venue.landmarks.map((lm) => (
                  <text
                    key={lm.label}
                    x={lm.x}
                    y={lm.y}
                    textAnchor="middle"
                    fill="#526071"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="600"
                    letterSpacing="0.08em"
                  >
                    {lm.label}
                  </text>
                ))}

                {/* Layer 1: Playable Safe-Zone Boundary */}
                {layers.playable && (
                  <g>
                    <polygon
                      points={venue.playablePolygon}
                      fill="#0D7A5F"
                      fillOpacity="0.16"
                      stroke="#0D7A5F"
                      strokeWidth="2.5"
                      strokeDasharray="10 6"
                    />
                    {venue.sprintLines.map((line, idx) => (
                      <line
                        key={idx}
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                        stroke="#0D7A5F"
                        strokeWidth="1"
                        strokeOpacity="0.35"
                        strokeDasharray="4 4"
                      />
                    ))}
                    <text
                      x="355"
                      y="196"
                      textAnchor="middle"
                      fill="#0A5C47"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                    >
                      PLAYABLE SAFE ZONE ({venue.dimensions.split(' ')[0]} ×{' '}
                      {venue.dimensions.split(' ')[2]})
                    </text>
                  </g>
                )}

                {/* Layer 4: Out-of-Bounds Hazard Buffers */}
                {layers.hazard &&
                  venue.hazards.map((haz) => {
                    const isSelected =
                      selectedFeature?.kind === 'hazard' && selectedFeature.item.id === haz.id;
                    return (
                      <g
                        key={haz.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedFeature({ kind: 'hazard', item: haz })}
                      >
                        <polygon
                          points={haz.points}
                          fill="url(#hazardStripe)"
                          stroke={isSelected ? '#92400E' : '#B45309'}
                          strokeWidth={isSelected ? '2.5' : '1.5'}
                        />
                        <rect
                          x={haz.labelX - 68}
                          y={haz.labelY - 11}
                          width="136"
                          height="20"
                          rx="3"
                          fill="#FEF3C7"
                          stroke="#D97706"
                          strokeWidth="1"
                        />
                        <text
                          x={haz.labelX}
                          y={haz.labelY + 3}
                          textAnchor="middle"
                          fill="#92400E"
                          fontSize="10"
                          fontFamily="DM Sans, sans-serif"
                          fontWeight="600"
                        >
                          OOB · {haz.label}
                        </text>
                      </g>
                    );
                  })}

                {/* Interactive Markers: Respawn, Marshal/Hydration, Spot Hazards */}
                {venue.markers.map((marker) => {
                  if (marker.layer === 'respawn' && !layers.respawn) return null;
                  if (marker.layer === 'marshal' && !layers.marshal) return null;
                  if (marker.layer === 'hazard' && !layers.hazard) return null;

                  const isSelected =
                    selectedFeature?.kind === 'marker' && selectedFeature.item.id === marker.id;

                  const colorMap = {
                    respawn: { fill: '#E03E1F', ring: '#FCA5A5' },
                    marshal: { fill: '#1D4ED8', ring: '#93C5FD' },
                    hazard: { fill: '#B45309', ring: '#FCD34D' },
                  }[marker.layer];

                  return (
                    <g
                      key={marker.id}
                      transform={`translate(${marker.x}, ${marker.y})`}
                      className="cursor-pointer"
                      onClick={() => setSelectedFeature({ kind: 'marker', item: marker })}
                    >
                      {isSelected && (
                        <circle
                          r="22"
                          fill={colorMap.ring}
                          fillOpacity="0.45"
                          stroke={colorMap.fill}
                          strokeWidth="1.5"
                        />
                      )}
                      <circle
                        r="14"
                        fill={colorMap.fill}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <text
                        y="4"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight="600"
                      >
                        {marker.code}
                      </text>
                    </g>
                  );
                })}

                {/* Scale Bar */}
                <g transform="translate(24, 378)">
                  <line x1="0" y1="8" x2="72" y2="8" stroke="#101622" strokeWidth="2" />
                  <line x1="0" y1="3" x2="0" y2="11" stroke="#101622" strokeWidth="2" />
                  <line x1="72" y1="3" x2="72" y2="11" stroke="#101622" strokeWidth="2" />
                  <text
                    x="36"
                    y="2"
                    textAnchor="middle"
                    fill="#101622"
                    fontSize="9"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    20m Scale
                  </text>
                </g>
              </svg>
            </div>

            {/* Interactive Selected Marker / Hazard Readout Strip */}
            <div className="px-5 py-4 border-t border-[#DCE2EA] bg-white">
              {selectedFeature ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-[#4B5768] mb-0.5">
                      {selectedFeature.kind === 'marker'
                        ? `Marker ${selectedFeature.item.code} · ${
                            selectedFeature.item.layer === 'respawn'
                              ? 'Respawn Base'
                              : selectedFeature.item.layer === 'marshal'
                              ? 'Marshal & Hydration Station'
                              : 'Spot Hazard Buffer'
                          }`
                        : 'Out-of-Bounds Buffer Zone'}
                    </p>
                    <p className="text-sm font-semibold text-[#101622]">
                      {selectedFeature.kind === 'marker'
                        ? selectedFeature.item.title
                        : selectedFeature.item.label}
                    </p>
                    <p className="text-sm text-[#4B5768] mt-0.5">
                      {selectedFeature.item.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFeature(null)}
                    className="text-xs font-medium text-[#4B5768] hover:text-[#101622] underline underline-offset-4 self-start sm:self-center whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear selection
                  </button>
                </div>
              ) : (
                <p className="text-sm text-[#4B5768]">
                  Select any respawn marker (<span className="font-mono text-[#101622]">R1–R2</span>),
                  marshal post (<span className="font-mono text-[#101622]">M1 / H1</span>), or
                  amber hazard buffer on the map to inspect field rules and safety setbacks.
                </p>
              )}
            </div>
          </div>

          {/* Right Dossier Column */}
          <div className="lg:col-span-4 flex flex-col justify-between bg-white border border-[#DCE2EA] rounded-xl p-6">
            <div>
              <p className="text-xs font-mono text-[#4B5768] mb-1">
                {venue.district} · {venue.postalCode}
              </p>
              <h3 className="font-[var(--font-display)] text-3xl font-bold text-[#101622] tracking-tight">
                {venue.name} ({venue.subArea})
              </h3>
              <p className="text-sm text-[#4B5768] leading-relaxed mt-3">{venue.summary}</p>

              {/* Spec List with Clean Hairline Dividers */}
              <dl className="mt-6 divide-y divide-[#EEF1F5] border-t border-b border-[#EEF1F5] text-sm">
                <div className="py-3 flex items-start justify-between gap-4">
                  <dt className="text-[#4B5768] shrink-0">MRT Access</dt>
                  <dd className="text-right font-medium text-[#101622]">{venue.mrt}</dd>
                </div>
                <div className="py-3 flex items-start justify-between gap-4">
                  <dt className="text-[#4B5768] shrink-0 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Squad Size</span>
                  </dt>
                  <dd className="text-right font-mono tabular-nums font-medium text-[#101622]">
                    {venue.minPax}–{venue.maxPax} pax
                  </dd>
                </div>
                <div className="py-3 flex items-start justify-between gap-4">
                  <dt className="text-[#4B5768] shrink-0">Surface</dt>
                  <dd className="text-right font-medium text-[#101622]">{venue.surface}</dd>
                </div>
                <div className="py-3 flex items-start justify-between gap-4">
                  <dt className="text-[#4B5768] shrink-0 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Lighting</span>
                  </dt>
                  <dd className="text-right font-medium text-[#101622]">{venue.lighting}</dd>
                </div>
                <div className="py-3 flex items-start justify-between gap-4">
                  <dt className="text-[#4B5768] shrink-0">CAT 1 Shelter</dt>
                  <dd className="text-right font-medium text-[#101622]">{venue.shelterPoint}</dd>
                </div>
              </dl>

              {/* Park Etiquette Highlights */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-[#101622] mb-2">
                  Venue Etiquette Notes
                </p>
                <ul className="space-y-1.5 text-xs text-[#4B5768] leading-relaxed">
                  {venue.etiquette.map((rule, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="font-mono text-[#101622] shrink-0">0{index + 1}.</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookVenue(venue.id)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#E03E1F] hover:bg-[#C73317] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Book {venue.name} Slot</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
