import React, { useEffect, useMemo, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { BookingView } from './components/BookingView';
import { HomeView } from './components/HomeView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { TicketView } from './components/TicketView';
import { APP_CONFIG } from './config/appConfig';
import { AppNotification, Booking, TabId, UserAccount, UserSession } from './types/parking';
import { generateBookingQrDataUrl } from './utils/qrGenerator';
import {
  loadBookings,
  loadNotifications,
  loadSession,
  loadUsers,
  saveBookings,
  saveNotifications,
  saveSession,
  saveUsers,
} from './utils/storage';

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadNotifications());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [preferredLocationId, setPreferredLocationId] = useState<string>(
    APP_CONFIG.parkingLocations[0].id
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => saveUsers(users), [users]);
  useEffect(() => saveSession(session), [session]);
  useEffect(() => saveBookings(bookings), [bookings]);
  useEffect(() => saveNotifications(notifications), [notifications]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const pushNotification = (
    userId: string,
    title: string,
    message: string,
    type: AppNotification['type']
  ) => {
    const item: AppNotification = {
      id: `NTF-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const handleRegisterSuccess = (account: UserAccount, newSession: UserSession) => {
    setUsers((prev) => [...prev, account]);
    setSession(newSession);
    setActiveTab('home');
    pushNotification(
      newSession.id,
      'Welcome to ParkMate!',
      `Account active as ${newSession.position}. ${
        newSession.position === 'Visitor'
          ? `Visitor rate is ${APP_CONFIG.currencySymbol}${APP_CONFIG.visitorHourlyRate}/hour (simulated payment).`
          : 'You enjoy free campus parking across all zones.'
      }`,
      'update'
    );
    setToast(`Welcome, ${newSession.fullName}!`);
  };

  const handleLoginSuccess = (existingSession: UserSession) => {
    setSession(existingSession);
    setActiveTab('home');
    setToast(`Signed in as ${existingSession.fullName}`);
  };

  const handleSignOut = () => {
    setSession(null);
    setActiveTab('home');
    setToast('Signed out successfully.');
  };

  const handleConfirmBooking = async (params: {
    locationId: string;
    locationName: string;
    slotNumber: string;
    arrivalTime: string;
    departureTime: string;
    durationHours: number;
    amountPaid: number;
    paymentMethod?: string;
  }) => {
    if (!session) return;

    const bookingId = `PM-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const baseBooking: Booking = {
      id: bookingId,
      userId: session.id,
      userName: session.fullName,
      userEmail: session.email,
      userRole: session.position,
      locationId: params.locationId,
      locationName: params.locationName,
      slotNumber: params.slotNumber,
      arrivalTime: params.arrivalTime,
      departureTime: params.departureTime,
      durationHours: params.durationHours,
      amountPaid: params.amountPaid,
      paymentStatus: params.amountPaid > 0 ? 'Paid (Simulated)' : 'Free (Campus Pass)',
      paymentMethod: params.paymentMethod,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };

    const qrDataUrl = await generateBookingQrDataUrl(baseBooking);
    const completedBooking: Booking = { ...baseBooking, qrDataUrl };

    setBookings((prev) => [completedBooking, ...prev]);

    if (params.amountPaid > 0) {
      pushNotification(
        session.id,
        'Simulated Payment Confirmed',
        `Demo payment of ${APP_CONFIG.currencySymbol}${params.amountPaid} (${params.paymentMethod}) confirmed for slot ${params.slotNumber}.`,
        'payment'
      );
    }

    pushNotification(
      session.id,
      'Booking Confirmed',
      `Slot ${params.slotNumber} at ${params.locationName} is reserved. Your offline QR pass is ready.`,
      'booking'
    );

    setActiveTab('ticket');
    setToast(`Slot ${params.slotNumber} booked!`);
  };

  const handleCancelBooking = (bookingId: string) => {
    if (!session) return;
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled', paymentStatus: 'Cancelled' } : b
      )
    );
    if (target) {
      pushNotification(
        session.id,
        'Booking Cancelled',
        `Your reservation for slot ${target.slotNumber} at ${target.locationName} was cancelled and released.`,
        'cancellation'
      );
      setToast(`Booking ${target.slotNumber} cancelled.`);
    }
  };

  const userBookings = useMemo(
    () => (session ? bookings.filter((b) => b.userId === session.id) : []),
    [bookings, session]
  );

  const userNotifications = useMemo(
    () => (session ? notifications.filter((n) => n.userId === session.id) : []),
    [notifications, session]
  );

  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  if (!session) {
    return (
      <AuthScreen
        users={users}
        onRegisterSuccess={handleRegisterSuccess}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-md mx-auto min-h-screen bg-slate-50 shadow-xl relative">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-navy-900 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg border border-mint-500/40">
            {toast}
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            session={session}
            bookings={bookings}
            unreadCount={unreadCount}
            onNavigate={setActiveTab}
            onSelectLocationForBooking={(locId) => {
              setPreferredLocationId(locId);
              setActiveTab('booking');
            }}
          />
        )}

        {activeTab === 'booking' && (
          <BookingView
            session={session}
            bookings={bookings}
            initialLocationId={preferredLocationId}
            onConfirmBooking={handleConfirmBooking}
          />
        )}

        {activeTab === 'ticket' && (
          <TicketView
            userBookings={userBookings}
            onCancelBooking={handleCancelBooking}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'notifications' && (
          <NotificationsView
            notifications={userNotifications}
            onMarkAllRead={() =>
              setNotifications((prev) =>
                prev.map((n) => (n.userId === session.id ? { ...n, read: true } : n))
              )
            }
            onMarkOneRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            session={session}
            userBookings={userBookings}
            onSignOut={handleSignOut}
            onNavigate={setActiveTab}
          />
        )}

        <BottomNav activeTab={activeTab} unreadCount={unreadCount} onChange={setActiveTab} />
      </div>
    </div>
  );
}
