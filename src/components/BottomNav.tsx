import React from 'react';
import { Bell, CalendarPlus, Home, QrCode, User } from 'lucide-react';
import { TabId } from '../types/parking';

interface BottomNavProps {
  activeTab: TabId;
  unreadCount: number;
  onChange: (tab: TabId) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, unreadCount, onChange }) => {
  const items: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'booking', label: 'Booking', icon: <CalendarPlus className="w-5 h-5" /> },
    { id: 'ticket', label: 'My Ticket', icon: <QrCode className="w-5 h-5" /> },
    { id: 'notifications', label: 'Alerts', icon: <Bell className="w-5 h-5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200">
      <div className="max-w-md mx-auto grid grid-cols-5 py-2 px-1">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition ${
                active ? 'text-navy-800 font-extrabold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-mint-500 ring-2 ring-white" />
                )}
              </div>
              <span className="text-[10px] mt-1">{item.label}</span>
              {active && <span className="w-5 h-1 rounded-full bg-mint-500 mt-0.5" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
