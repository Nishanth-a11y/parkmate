import React, { useState } from 'react';
import {
  Download,
  QrCode,
  Trash2,
  WifiOff,
  CalendarPlus,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { Booking, TabId } from '../types/parking';
import { downloadOfflineTicketPng } from '../utils/qrGenerator';
import { formatDateTime } from '../utils/storage';

interface TicketViewProps {
  userBookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onNavigate: (tab: TabId) => void;
}

export const TicketView: React.FC<TicketViewProps> = ({
  userBookings,
  onCancelBooking,
  onNavigate,
}) => {
  const sortedBookings = [...userBookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const [selectedId, setSelectedId] = useState<string | null>(sortedBookings[0]?.id || null);
  const [downloading, setDownloading] = useState(false);

  const activeTicket =
    sortedBookings.find((b) => b.id === selectedId) || sortedBookings[0] || null;

  const handleDownload = async (booking: Booking) => {
    setDownloading(true);
    try {
      await downloadOfflineTicketPng(booking);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="pb-24">
      <div className="bg-navy-800 text-white px-5 pt-6 pb-6 rounded-b-3xl shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold">My QR Ticket</h1>
            <p className="text-xs text-navy-100 mt-0.5">
              Saved locally for instant offline gate access
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-mint-500/20 text-mint-400 text-[11px] font-bold">
            <WifiOff className="w-3.5 h-3.5" /> Offline Ready
          </span>
        </div>
      </div>

      <div className="px-4 mt-5 space-y-4">
        {!activeTicket ? (
          <div className="bg-white rounded-3xl p-8 text-center shadow-sm border border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-navy-50 text-navy-700 flex items-center justify-center mx-auto mb-4">
              <QrCode className="w-8 h-8" />
            </div>
            <h2 className="font-extrabold text-navy-800 text-base">No Parking Tickets Yet</h2>
            <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto">
              Book an available campus slot to generate your scannable offline QR parking ticket.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-navy-800 text-white text-xs font-extrabold shadow"
            >
              <CalendarPlus className="w-4 h-4" /> Book a Slot
            </button>
          </div>
        ) : (
          <>
            {/* Selector if multiple tickets exist */}
            {sortedBookings.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {sortedBookings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      activeTicket.id === b.id
                        ? 'bg-navy-800 text-white border-navy-800'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {b.slotNumber} • {b.status}
                  </button>
                ))}
              </div>
            )}

            {/* Main QR Ticket Card */}
            <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
              <div className="bg-navy-800 px-5 py-4 text-white flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-mint-400 font-bold">
                    Booking ID
                  </div>
                  <div className="font-mono font-extrabold text-sm mt-0.5">{activeTicket.id}</div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold ${
                    activeTicket.status === 'Active'
                      ? 'bg-mint-500 text-navy-900'
                      : 'bg-red-500/20 text-red-200'
                  }`}
                >
                  {activeTicket.status === 'Active' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {activeTicket.status}
                </span>
              </div>

              {/* QR Code + Slot Number BELOW QR */}
              <div className="p-6 flex flex-col items-center border-b border-dashed border-slate-200">
                <div className="p-3 bg-white rounded-2xl border-2 border-navy-100 shadow-inner">
                  {activeTicket.qrDataUrl ? (
                    <img
                      src={activeTicket.qrDataUrl}
                      alt={`QR ticket for slot ${activeTicket.slotNumber}`}
                      className="w-48 h-48 object-contain"
                    />
                  ) : (
                    <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs">
                      QR unavailable
                    </div>
                  )}
                </div>

                {/* Slot number prominently BELOW the QR code */}
                <div className="mt-4 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Parking Slot Number
                  </div>
                  <div className="text-4xl font-black text-navy-800 tracking-tight mt-0.5">
                    {activeTicket.slotNumber}
                  </div>
                </div>
              </div>

              {/* Ticket Metadata */}
              <div className="p-5 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Location</span>
                  <span className="font-bold text-navy-800 text-right">
                    {activeTicket.locationName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Arrival</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {formatDateTime(activeTicket.arrivalTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Departure</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {formatDateTime(activeTicket.departureTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Status</span>
                  <span className="font-bold text-mint-600 text-right">
                    {activeTicket.amountPaid > 0
                      ? `${activeTicket.paymentStatus} (${APP_CONFIG.currencySymbol}${activeTicket.amountPaid})`
                      : activeTicket.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 pb-5 grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => handleDownload(activeTicket)}
                  className="w-full py-3 rounded-2xl bg-mint-500 hover:bg-mint-600 text-navy-900 font-extrabold text-sm flex items-center justify-center gap-2 shadow transition"
                >
                  <Download className="w-4 h-4" />
                  <span>{downloading ? 'Saving PNG...' : 'Download Offline Ticket'}</span>
                </button>

                {activeTicket.status === 'Active' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Cancel booking for slot ${activeTicket.slotNumber}?`)) {
                        onCancelBooking(activeTicket.id);
                      }
                    }}
                    className="w-full py-3 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Cancel Booking</span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
