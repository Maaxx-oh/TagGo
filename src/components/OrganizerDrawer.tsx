import React, { useState } from 'react';
import {
  X,
  Check,
  Copy,
  CreditCard,
  Trash2,
  MessageSquare,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  SquadBooking,
  BookingStatus,
  VENUES,
  TIME_SLOTS,
  PAYNOW_UEN,
} from '../data/taggoData';

interface OrganizerDrawerProps {
  open: boolean;
  onClose: () => void;
  bookings: SquadBooking[];
  onUpdateStatus: (bookingId: string, status: BookingStatus) => void;
  onDeleteBooking: (bookingId: string) => void;
}

type FilterStatus = 'all' | BookingStatus;

export const OrganizerDrawer: React.FC<OrganizerDrawerProps> = ({
  open,
  onClose,
  bookings,
  onUpdateStatus,
  onDeleteBooking,
}) => {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const filtered =
    filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const depositCount = bookings.filter((b) => b.status === 'deposit_requested').length;
  const approvedCount = bookings.filter((b) => b.status === 'approved').length;

  const buildWhatsAppMessage = (booking: SquadBooking): string => {
    const venue = VENUES.find((v) => v.id === booking.venueId) ?? VENUES[0];
    const slot = TIME_SLOTS.find((s) => s.id === booking.slotId);
    const statusLine =
      booking.status === 'approved'
        ? 'CONFIRMED — Marshal Assigned'
        : booking.status === 'deposit_requested'
        ? `PENDING PAYNOW DEPOSIT (S$${booking.depositSgd} to UEN ${PAYNOW_UEN})`
        : 'RECEIVED — Pending Organizer Approval';

    return [
      `TagGo SG Arena Confirmation [${booking.id}]`,
      `Status: ${statusLine}`,
      ``,
      `Squad: ${booking.squadName} (${booking.pax} pax)`,
      `Format: ${booking.variant}`,
      `Arena: ${venue.name} (${venue.subArea})`,
      `MRT: ${venue.mrt}`,
      `Date: ${booking.date}`,
      `Slot: ${slot?.label ?? booking.slotId} (90 mins)`,
      `Deposit / Total: S$${booking.depositSgd} PayNow / S$${booking.totalSgd} total`,
      `PayNow UEN: ${PAYNOW_UEN} (Ref: ${booking.id})`,
      ``,
      `Safety Reminder: Enclosed running shoes only. NEA CAT 1 lightning alerts trigger an immediate 30-min shelter hold at ${venue.shelterPoint}.`,
    ].join('\n');
  };

  const handleCopyWhatsApp = async (booking: SquadBooking) => {
    const text = buildWhatsAppMessage(booking);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(booking.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === booking.id ? null : prev));
    }, 2400);
  };

  const statusMeta = (status: BookingStatus) => {
    switch (status) {
      case 'approved':
        return {
          label: 'Approved & Confirmed',
          className: 'text-[#0D7A5F]',
          icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
        };
      case 'deposit_requested':
        return {
          label: 'PayNow Deposit Requested',
          className: 'text-[#B45309]',
          icon: <CreditCard className="w-3.5 h-3.5 shrink-0" />,
        };
      default:
        return {
          label: 'Pending Marshal Review',
          className: 'text-[#4B5768]',
          icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
        };
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="organizer-drawer-title"
    >
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Slide-Over Admin Panel */}
      <aside className="w-full max-w-xl bg-[#F7F8FA] border-l border-[#DCE2EA] h-full flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 bg-white border-b border-[#DCE2EA]">
          <div>
            <p className="text-xs font-mono text-[#4B5768]">
              Organizer Approval Queue · UEN {PAYNOW_UEN}
            </p>
            <h2
              id="organizer-drawer-title"
              className="font-[var(--font-display)] text-3xl font-bold text-[#101622] mt-0.5"
            >
              Squad Bookings &amp; PayNow Dispatch
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Organizer Approval Queue"
            className="p-2 text-[#4B5768] hover:text-[#101622] rounded-lg hover:bg-[#F7F8FA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3.5 bg-white border-b border-[#DCE2EA] flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all' as FilterStatus, label: `All (${bookings.length})` },
            { key: 'pending' as FilterStatus, label: `Pending (${pendingCount})` },
            { key: 'deposit_requested' as FilterStatus, label: `PayNow (${depositCount})` },
            { key: 'approved' as FilterStatus, label: `Approved (${approvedCount})` },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#101622] text-white'
                    : 'bg-[#EEF1F5] text-[#4B5768] hover:text-[#101622]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Queue List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#DCE2EA] rounded-xl p-8 text-center">
              <p className="text-sm font-semibold text-[#101622]">No bookings in this view</p>
              <p className="text-xs text-[#4B5768] mt-1">
                Submit a new squad booking in the main form to test live conflict locking and
                WhatsApp dispatch.
              </p>
            </div>
          ) : (
            filtered.map((booking) => {
              const venue = VENUES.find((v) => v.id === booking.venueId) ?? VENUES[0];
              const slot = TIME_SLOTS.find((s) => s.id === booking.slotId);
              const meta = statusMeta(booking.status);
              const isCopied = copiedId === booking.id;

              return (
                <article
                  key={booking.id}
                  className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-4"
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-[#4B5768]">
                        {booking.id} · {booking.createdAt}
                      </p>
                      <h3 className="text-base font-semibold text-[#101622] mt-0.5">
                        {booking.squadName}
                      </h3>
                      <p className="text-xs text-[#4B5768] mt-0.5">
                        {booking.organizerName} · {booking.whatsapp}
                      </p>
                    </div>
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${meta.className}`}
                    >
                      {meta.icon}
                      <span>{meta.label}</span>
                    </div>
                  </div>

                  {/* Specs */}
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 py-3 border-t border-b border-[#EEF1F5] text-xs">
                    <div>
                      <dt className="text-[#4B5768]">Arena</dt>
                      <dd className="font-medium text-[#101622] mt-0.5">
                        {venue.name} ({venue.subArea})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5768]">Date &amp; 90-Min Slot</dt>
                      <dd className="font-mono tabular-nums font-medium text-[#101622] mt-0.5">
                        {booking.date} · {slot?.label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5768]">Squad Size &amp; Format</dt>
                      <dd className="font-medium text-[#101622] mt-0.5 tabular-nums">
                        {booking.pax} pax · {booking.variant}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B5768]">PayNow Deposit / Total</dt>
                      <dd className="font-mono tabular-nums font-semibold text-[#101622] mt-0.5">
                        S${booking.depositSgd} / S${booking.totalSgd}
                      </dd>
                    </div>
                  </dl>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    {booking.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(booking.id, 'approved')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0D7A5F] hover:bg-[#0A614B] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Approve Booking</span>
                      </button>
                    )}

                    {booking.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(booking.id, 'deposit_requested')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#101622] bg-[#F7F8FA] hover:bg-[#EEF1F5] border border-[#DCE2EA] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5 shrink-0" />
                        <span>Request PayNow</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyWhatsApp(booking)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#101622] bg-[#F7F8FA] hover:bg-[#EEF1F5] border border-[#DCE2EA] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0D7A5F] shrink-0" />
                          <span className="text-[#0D7A5F]">WhatsApp Copy Ready</span>
                        </>
                      ) : (
                        <>
                          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                          <Copy className="w-3 h-3 shrink-0" />
                          <span>Copy WhatsApp Confirmation</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteBooking(booking.id)}
                      title="Cancel booking and release time slot"
                      className="ml-auto inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Release Slot</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
