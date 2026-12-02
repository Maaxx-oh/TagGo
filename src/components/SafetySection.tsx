import React, { useState } from 'react';
import { CloudLightning, ShieldCheck, FileText, CheckCircle2, X } from 'lucide-react';
import { VENUES } from '../data/taggoData';

export interface SignedWaiverRecord {
  signerName: string;
  nricLast4: string;
  signedAt: string;
}

interface SafetySectionProps {
  waiverRecord: SignedWaiverRecord | null;
  onSignWaiver: (record: SignedWaiverRecord) => void;
  waiverModalOpen: boolean;
  onSetWaiverModalOpen: (open: boolean) => void;
}

export const SafetySection: React.FC<SafetySectionProps> = ({
  waiverRecord,
  onSignWaiver,
  waiverModalOpen,
  onSetWaiverModalOpen,
}) => {
  const [signerName, setSignerName] = useState('');
  const [nricLast4, setNricLast4] = useState('');
  const [agreedPdpa, setAgreedPdpa] = useState(false);
  const [agreedRisk, setAgreedRisk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleWaiverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (signerName.trim().length < 2) {
      setError('Enter your full legal name.');
      return;
    }
    if (!/^[0-9]{3}[A-Za-z]$/.test(nricLast4.trim())) {
      setError('Enter the last 4 characters of your NRIC/FIN (e.g. 482K) for emergency roster verification.');
      return;
    }
    if (!agreedPdpa || !agreedRisk) {
      setError('Acknowledge both the PDPA notice and outdoor activity indemnity terms.');
      return;
    }

    onSignWaiver({
      signerName: signerName.trim(),
      nricLast4: nricLast4.trim().toUpperCase(),
      signedAt: new Date().toLocaleString('en-SG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    });
    setSignerName('');
    setNricLast4('');
    setAgreedPdpa(false);
    setAgreedRisk(false);
    onSetWaiverModalOpen(false);
  };

  return (
    <section id="safety" className="py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#4B5768] mb-2">
              04. SG Safety &amp; Rules Code · NEA CAT 1, NParks Etiquette &amp; PDPA
            </p>
            <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold tracking-tight text-[#101622] leading-[1.02]">
              Built for Singapore Weather, Public Spaces &amp; Clean Play
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSetWaiverModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#101622] bg-white hover:bg-[#EEF1F5] border border-[#DCE2EA] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>{waiverRecord ? 'View Signed PDPA Waiver' : 'Sign PDPA & Safety Waiver'}</span>
          </button>
        </div>

        {/* Asymmetric 2-Row Editorial Grid (no icon-on-top 3-column cliché) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 7 Cols: NEA CAT 1 + Zero-Tackle Play Code */}
          <div className="lg:col-span-7 bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 space-y-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309] mb-2">
                <CloudLightning className="w-4 h-4 shrink-0" />
                <span>NEA CAT 1 Lightning Risk Protocol</span>
              </div>
              <h3 className="font-[var(--font-display)] text-2xl font-bold text-[#101622]">
                Automatic 30-Minute Shelter Hold &amp; Free Rain Reschedule
              </h3>
              <p className="text-sm text-[#4B5768] leading-relaxed mt-2">
                Marshals monitor the live NEA Lightning Information Service throughout every
                90-minute booking. One long air-horn blast pauses play immediately whenever a CAT 1
                alert activates within 5km of the venue.
              </p>

              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EEF1F5] text-sm">
                <div>
                  <dt className="font-mono tabular-nums text-xs text-[#4B5768]">Trigger Radius</dt>
                  <dd className="font-semibold text-[#101622] mt-0.5">5 km NEA CAT 1</dd>
                </div>
                <div>
                  <dt className="font-mono tabular-nums text-xs text-[#4B5768]">All-Clear Timer</dt>
                  <dd className="font-semibold text-[#101622] mt-0.5">30 mins post-alert</dd>
                </div>
                <div>
                  <dt className="font-mono tabular-nums text-xs text-[#4B5768]">Washout Credit</dt>
                  <dd className="font-semibold text-[#101622] mt-0.5">100% Free Rebook</dd>
                </div>
              </dl>
            </div>

            <div className="pt-6 border-t border-[#EEF1F5]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0D7A5F] mb-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Two-Hand Non-Contact Tag Standard</span>
              </div>
              <h3 className="font-[var(--font-display)] text-2xl font-bold text-[#101622]">
                Safe Urban Catching Rules for 10–50 Pax Squads
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#4B5768]">
                <li>
                  <strong className="text-[#101622]">Shoulder &amp; upper-back tags only:</strong>{' '}
                  Zero shirt-pulling, tripping, or body blocking. Violations trigger a 2-minute
                  marshal cool-off.
                </li>
                <li>
                  <strong className="text-[#101622]">Mandatory 15-minute hydration breaks:</strong>{' '}
                  Every round pauses on the marshal’s whistle for chilled isotonic water and heat
                  checks under Singapore humidity.
                </li>
                <li>
                  <strong className="text-[#101622]">PDPA Data Minimization:</strong> WhatsApp
                  numbers and masked NRIC last-4 identifiers are used solely for weather alerts and
                  emergency next-of-kin verification, purged 14 days post-session.
                </li>
              </ul>
            </div>
          </div>

          {/* Right 5 Cols: Park-Specific Etiquette + Digital Waiver Status */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8">
            <div>
              <h3 className="font-[var(--font-display)] text-2xl font-bold text-[#101622]">
                Park-Specific Etiquette Matrix
              </h3>
              <p className="text-xs text-[#4B5768] mt-1">
                TagGo squads share public spaces responsibly with commuters, families, and NParks
                wildlife.
              </p>

              <div className="mt-5 divide-y divide-[#EEF1F5] border-t border-b border-[#EEF1F5]">
                {VENUES.map((v) => (
                  <div key={v.id} className="py-4">
                    <p className="text-sm font-semibold text-[#101622]">
                      {v.name} · <span className="font-normal text-[#4B5768]">{v.subArea}</span>
                    </p>
                    <p className="text-xs text-[#4B5768] mt-1 leading-relaxed">{v.etiquette[0]}</p>
                    <p className="text-xs font-mono text-[#4B5768] mt-1">
                      Shelter: {v.shelterPoint}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Waiver Receipt Status */}
            <div className="mt-6 pt-5 border-t border-[#EEF1F5]">
              {waiverRecord ? (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D7A5F] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#101622]">
                        PDPA &amp; Safety Waiver Signed
                      </p>
                      <p className="text-xs font-mono text-[#4B5768] mt-0.5">
                        {waiverRecord.signerName} · ****{waiverRecord.nricLast4} ·{' '}
                        {waiverRecord.signedAt}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetWaiverModalOpen(true)}
                    className="text-xs font-semibold text-[#101622] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Update
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs text-[#4B5768]">
                    Individual players and squad captains can pre-sign the digital SG waiver before
                    arrival.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSetWaiverModalOpen(true)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#101622] hover:bg-[#1E293B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PDPA & Safety Waiver Modal */}
      {waiverModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="waiver-modal-title"
        >
          <div className="w-full max-w-lg bg-white border border-[#DCE2EA] rounded-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-mono text-[#4B5768]">Singapore PDPA &amp; Indemnity Code</p>
                <h3
                  id="waiver-modal-title"
                  className="font-[var(--font-display)] text-2xl font-bold text-[#101622]"
                >
                  TagGo Participant Safety Waiver
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSetWaiverModalOpen(false)}
                aria-label="Close waiver modal"
                className="p-1.5 text-[#4B5768] hover:text-[#101622] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-lg bg-[#F7F8FA] border border-[#DCE2EA] text-xs text-[#4B5768] space-y-2.5 leading-relaxed mb-5">
              <p>
                <strong className="text-[#101622]">1. Physical Readiness:</strong> I confirm that I
                am physically fit for outdoor sprint-and-evasion activity under tropical conditions
                and will wear enclosed non-stud athletic footwear.
              </p>
              <p>
                <strong className="text-[#101622]">2. NEA CAT 1 &amp; Marshal Authority:</strong> I
                agree to stop play immediately upon any marshal whistle or NEA CAT 1 lightning alert
                and remain inside designated park boundaries away from hazard buffers.
              </p>
              <p>
                <strong className="text-[#101622]">3. PDPA Consent (Singapore):</strong> TagGo
                collects your name, WhatsApp contact, and masked NRIC last-4 solely for session
                check-in, lightning alerts, and incident reporting. Records are deleted 14 days
                after your session.
              </p>
            </div>

            <form onSubmit={handleWaiverSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="waiver-name" className="block text-xs font-semibold text-[#101622] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="waiver-name"
                    type="text"
                    placeholder="e.g. Joshua Koh"
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                  />
                </div>
                <div>
                  <label htmlFor="waiver-nric" className="block text-xs font-semibold text-[#101622] mb-1.5">
                    Masked NRIC/FIN (Last 4)
                  </label>
                  <input
                    id="waiver-nric"
                    type="text"
                    maxLength={4}
                    placeholder="e.g. 482K"
                    value={nricLast4}
                    onChange={(e) => setNricLast4(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono uppercase border border-[#DCE2EA] rounded-lg focus:outline-none focus:border-[#101622]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#4B5768] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedRisk}
                  onChange={(e) => setAgreedRisk(e.target.checked)}
                  className="mt-0.5 accent-[#E03E1F]"
                />
                <span>I accept the outdoor safety rules, two-hand non-contact standard, and CAT 1 weather stops.</span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-[#4B5768] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedPdpa}
                  onChange={(e) => setAgreedPdpa(e.target.checked)}
                  className="mt-0.5 accent-[#E03E1F]"
                />
                <span>I consent to TagGo processing my contact details under Singapore PDPA guidelines.</span>
              </label>

              {error && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSetWaiverModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#4B5768] hover:text-[#101622] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#E03E1F] hover:bg-[#C73317] rounded-lg transition-colors cursor-pointer"
                >
                  Save Signed Waiver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
