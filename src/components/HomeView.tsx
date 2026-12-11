import React from 'react';
import {
  Bell,
  Car,
  ChevronRight,
  MapPin,
  QrCode,
  UserCircle2,
  Sparkles,
  CalendarPlus,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { Booking, TabId, UserSession } from '../types/parking';

interface HomeViewProps {
  session: UserSession;
  bookings: Booking[];
  unreadCount: number;
  onNavigate: (tab: TabId) => void;
  onSelectLocationForBooking: (locationId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  session,
  bookings,
  unreadCount,
  onNavigate,
  onSelectLocationForBooking,
}) => {
  const activeBookings = bookings.filter((b) => b.status === 'Active');
  const myActiveBooking = activeBookings.find((b) => b.userId === session.id);

  const getFreeSlotsCount = (locationId: string) => {
    const loc = APP_CONFIG.parkingLocations.find((l) => l.id === locationId);
    if (!loc) return 0;
    const bookedSlots = new Set(
      activeBookings.filter((b) => b.locationId === locationId).map((b) => b.slotNumber)
    );
    const unavailable = new Set([
      ...loc.baseOccupiedSlots,
      ...loc.baseReservedSlots,
      ...bookedSlots,
    ]);
    return Math.max(0, loc.totalSlots - unavailable.size);
  };

  return (
    <div className="pb-24">
      {/* Navy Top Header */}
      <div className="bg-navy-800 text-white px-5 pt-6 pb-8 rounded-b-[2rem] shadow-lg">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-mint-500 text-navy-900 flex items-center justify-center shadow">
              <Car className="w-6 h-6" strokeWidth={2.4} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight tracking-tight">
                {APP_CONFIG.appName}
              </h1>
              <p className="text-[11px] text-mint-400 font-medium">Smart Campus Parking</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Profile shortcut"
              className="w-10 h-10 rounded-xl bg-navy-700 hover:bg-navy-600 flex items-center justify-center text-white transition"
            >
              <UserCircle2 className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-xl bg-navy-700 hover:bg-navy-600 flex items-center justify-center text-white transition"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-mint-500 text-navy-900 text-[11px] font-extrabold flex items-center justify-center shadow">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Welcome Greeting */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-navy-100 text-xs uppercase tracking-wider font-semibold">
              Welcome back
            </p>
            <h2 className="text-2xl font-bold mt-0.5">{session.fullName}</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-mint-500/20 border border-mint-400/40 text-mint-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            {session.position}
          </span>
        </div>

        {/* Pricing Badge */}
        <div className="mt-4 rounded-2xl bg-navy-700/80 border border-white/10 px-4 py-3 flex items-center justify-between text-xs">
          <span className="text-navy-100">Parking Privilege</span>
          <span className="font-bold text-mint-400">
            {session.position === 'Visitor'
              ? `${APP_CONFIG.currencySymbol}${APP_CONFIG.visitorHourlyRate}/hour (Simulated Pay)`
              : 'Free Campus Parking'}
          </span>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-5">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className="bg-mint-500 hover:bg-mint-600 text-navy-900 rounded-2xl p-4 shadow-md flex flex-col items-start gap-2 transition active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-white/30 flex items-center justify-center">
              <CalendarPlus className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-sm">Quick Booking</div>
              <div className="text-[11px] text-navy-900/80 font-medium">Reserve a slot now</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ticket')}
            className="bg-white hover:bg-slate-50 text-navy-800 rounded-2xl p-4 shadow-md border border-slate-100 flex flex-col items-start gap-2 transition active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-sm">My Ticket</div>
              <div className="text-[11px] text-slate-500 font-medium">
                {myActiveBooking ? `Slot ${myActiveBooking.slotNumber}` : 'View offline passes'}
              </div>
            </div>
          </button>
        </div>

        {/* Active Pass Banner */}
        {myActiveBooking && (
          <button
            type="button"
            onClick={() => onNavigate('ticket')}
            className="w-full text-left bg-navy-50 border border-navy-100 rounded-2xl p-4 flex items-center justify-between"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-mint-600">
                Active Parking Pass
              </span>
              <p className="font-bold text-navy-800 text-sm mt-0.5">
                {myActiveBooking.locationName} • Slot {myActiveBooking.slotNumber}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">ID: {myActiveBooking.id}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-navy-600" />
          </button>
        )}

        {/* Available Parking Locations */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-extrabold text-navy-800">Parking Locations</h3>
            <span className="text-xs text-slate-500 font-medium">Live availability</span>
          </div>

          <div className="space-y-3">
            {APP_CONFIG.parkingLocations.map((loc) => {
              const freeCount = getFreeSlotsCount(loc.id);
              const percentFree = Math.round((freeCount / loc.totalSlots) * 100);

              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocationForBooking(loc.id)}
                  className="w-full text-left bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:border-mint-400 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-navy-800 text-sm">{loc.name}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{loc.subtitle}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-extrabold ${
                          freeCount > 0
                            ? 'bg-mint-50 text-mint-600'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {freeCount} Free
                      </span>
                      <div className="text-[11px] text-slate-400 mt-1">
                        of {loc.totalSlots} slots
                      </div>
                    </div>
                  </div>

                  {/* Occupancy bar */}
                  <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-mint-500 rounded-full transition-all"
                      style={{ width: `${percentFree}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
