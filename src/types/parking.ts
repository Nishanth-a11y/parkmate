export type UserRole = 'Student' | 'Faculty' | 'Visitor';

export interface UserAccount {
  id: string;
  fullName: string;
  position: UserRole;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface UserSession {
  id: string;
  fullName: string;
  position: UserRole;
  email: string;
  createdAt: string;
}

export type SlotStatus = 'available' | 'occupied' | 'reserved';

export interface ParkingLocation {
  id: string;
  name: string;
  shortCode: string;
  subtitle: string;
  totalSlots: number;
  baseOccupiedSlots: string[];
  baseReservedSlots: string[];
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  locationId: string;
  locationName: string;
  slotNumber: string;
  arrivalTime: string;
  departureTime: string;
  durationHours: number;
  amountPaid: number;
  paymentStatus: 'Free (Campus Pass)' | 'Paid (Simulated)' | 'Cancelled';
  paymentMethod?: string;
  status: 'Active' | 'Cancelled';
  createdAt: string;
  qrDataUrl?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'cancellation' | 'update';
  read: boolean;
  createdAt: string;
}

export type TabId = 'home' | 'booking' | 'ticket' | 'notifications' | 'profile';
