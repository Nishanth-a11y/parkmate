import React from 'react';
import {
  Briefcase,
  Calendar,
  LogOut,
  Mail,
  QrCode,
  Shield,
  User,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { Booking, TabId, UserSession } from '../types/parking';
import { formatDateTime } from '../utils/storage';

interface ProfileViewProps {
  session: UserSession;
  userBookings: Booking[];
  onSignOut: () => void;
  onNavigate: (tab: TabId) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  session,
  userBookings,
  onSignOut,
  onNavigate,
}) => {
  const activeCount = userBookings.filter((b) => b.status === 'Active').length;

  return (
    <div className="pb-24">
      <div className="bg-navy-800 text-white px-5 pt-7 pb-8 rounded-b-[2rem] shadow">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-mint-500 text-navy-900 font-black text-2xl flex items-center justify-center shadow">
            {session.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold truncate">{session.fullName}</h1>
            <p className="text-xs text-navy-100 truncate mt-0.5">{session.email}</p>
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-mint-500/20 text-mint-400 text-[11px] font-bold">
              {session.position}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {/* Account Details */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Account Details
          </h2>
          <div className="flex items-center gap-3 text-sm">
            <User className="w-4 h-4 text-navy-600" />
            <span className="text-slate-500 w-24">Full Name</span>
            <span className="font-bold text-navy-800">{session.fullName}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-navy-600" />
            <span className="text-slate-500 w-24">Email</span>
            <span className="font-semibold text-navy-800 truncate">{session.email}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Briefcase className="w-4 h-4 text-navy-600" />
            <span className="text-slate-500 w-24">Position</span>
            <span className="font-bold text-navy-800">{session.position}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Shield className="w-4 h-4 text-mint-600" />
            <span className="text-slate-500 w-24">Rate Plan</span>
            <span className="font-bold text-mint-600">
              {session.position === 'Visitor'
                ? `${APP_CONFIG.currencySymbol}${APP_CONFIG.visitorHourlyRate}/hour (Simulated)`
                : 'Free Campus Parking'}
            </span>
          </div>
        </div>

        {/* My Tickets Shortcut */}
        <button
          type="button"
          onClick={() => onNavigate('ticket')}
          className="w-full bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between hover:border-mint-400 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mint-50 text-mint-600 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-bold text-sm text-navy-800">My Offline Tickets</div>
              <div className="text-xs text-slate-500">
                {activeCount} active pass{activeCount === 1 ? '' : 'es'} ready to scan
              </div>
            </div>
          </div>
          <span className="text-xs font-extrabold text-mint-600">Open</span>
        </button>

        {/* My Bookings History */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              My Bookings ({userBookings.length})
            </h2>
            <Calendar className="w-4 h-4 text-slate-400" />
          </div>

          {userBookings.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">You have not made any bookings yet.</p>
          ) : (
            <div className="space-y-2.5">
              {userBookings.slice(0, 5).map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl bg-slate-50 p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-navy-800">
                      {b.locationName} • Slot {b.slotNumber}
                    </div>
                    <div className="text-slate-500 mt-0.5">{formatDateTime(b.arrivalTime)}</div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full font-bold ${
                      b.status === 'Active'
                        ? 'bg-mint-100 text-mint-600'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sign Out */}
        <button
          type="button"
          onClick={onSignOut}
          className="w-full py-3.5 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-sm flex items-center justify-center gap-2 border border-red-200 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
