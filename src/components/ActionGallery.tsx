import React, { useEffect, useState } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { GALLERY_SNAPSHOTS } from '../data/taggoData';

export const ActionGallery: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % GALLERY_SNAPSHOTS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = GALLERY_SNAPSHOTS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + GALLERY_SNAPSHOTS.length) % GALLERY_SNAPSHOTS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % GALLERY_SNAPSHOTS.length);
  };

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section id="gallery" className="py-20 border-b border-[#DCE2EA] bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#4B5768] mb-2">
              03. Animated Action Gallery · Singapore Match Snapshots
            </p>
            <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight text-[#101622] leading-[1.02]">
              How 90-Minute Sessions Look Across the Island
            </h2>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#101622] bg-[#F7F8FA] hover:bg-[#EEF1F5] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={isPlaying ? 'Pause gallery pan and slideshow' : 'Play gallery pan and slideshow'}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" />
                  <span>Pause Motion</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" />
                  <span>Play Motion</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous snapshot"
              className="p-2.5 text-[#101622] bg-[#F7F8FA] hover:bg-[#EEF1F5] border border-[#DCE2EA] rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next snapshot"
              className="p-2.5 text-[#101622] bg-[#F7F8FA] hover:bg-[#EEF1F5] border border-[#DCE2EA] rounded-lg transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Animated 16:9 Stage */}
        <div className="relative rounded-xl overflow-hidden border border-[#DCE2EA] bg-[#101622] aspect-[16/9]">
          {!failedImages[current.id] ? (
            <img
              key={current.id}
              src={current.imageUrl}
              alt={`${current.title} — ${current.venueLabel}`}
              referrerPolicy="no-referrer"
              onError={() => markFailed(current.id)}
              className={`w-full h-full object-cover ${
                current.panVariant === 'a' ? 'gallery-pan-a' : 'gallery-pan-b'
              } ${!isPlaying ? 'gallery-pan-paused' : ''}`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1A2433] to-[#101622] text-white p-8 text-center">
              <Camera className="w-10 h-10 text-[#94A3B8] mb-3" />
              <p className="font-[var(--font-display)] text-2xl font-bold">{current.title}</p>
              <p className="text-sm text-[#CBD5E1] mt-1">{current.venueLabel}</p>
            </div>
          )}

          {/* Measured Dark Contrast Scrim */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Caption Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-white/80 mb-1.5">
                {current.venueLabel} · {current.sessionMeta}
              </p>
              <h3 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-white/85 mt-1.5 leading-relaxed">
                {current.caption}
              </p>
            </div>

            <div className="font-mono tabular-nums text-xs text-white/80 whitespace-nowrap shrink-0">
              {String(activeIndex + 1).padStart(2, '0')} / {String(GALLERY_SNAPSHOTS.length).padStart(2, '0')} ·{' '}
              {isPlaying ? 'Camera Pan Active' : 'Paused'}
            </div>
          </div>
        </div>

        {/* Interactive 4-Snapshot Selector Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          {GALLERY_SNAPSHOTS.map((snap, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={snap.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group text-left rounded-lg overflow-hidden border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E03E1F] bg-[#FAFBFD]'
                    : 'border-[#DCE2EA] bg-white hover:border-[#94A3B8]'
                }`}
              >
                <div className="relative aspect-[16/9] bg-[#1A2433] overflow-hidden">
                  {!failedImages[snap.id] ? (
                    <img
                      src={snap.imageUrl}
                      alt={snap.title}
                      referrerPolicy="no-referrer"
                      onError={() => markFailed(snap.id)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/70 text-xs">
                      {snap.title}
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-xs font-mono text-[#4B5768] truncate">{snap.venueLabel}</p>
                  <p
                    className={`text-sm font-semibold mt-0.5 truncate ${
                      active ? 'text-[#E03E1F]' : 'text-[#101622]'
                    }`}
                  >
                    0{idx + 1}. {snap.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
