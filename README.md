# ParkMate — Smart Parking Management System

ParkMate is a React + TypeScript + Tailwind CSS + Vite + Capacitor mobile-first web and Android application for managing college campus parking.

## Features
- **Role-Based Registration & Login**: Full Name, Current Position (Student / Faculty / Visitor), Email Address, and Password (minimum 8 chars, show/hide toggle, salted SHA-256 hashing).
- **Configurable College Email Domains**: Students & Faculty must register with configured college domains (`.env` / `src/config/appConfig.ts`); Visitors can use personal emails.
- **Role-Based Parking Fees**:
  - **Student & Faculty**: Free campus parking (no payment screen).
  - **Visitor**: ₹5/hour with duration calculator and a **Simulated Payment** screen (demo only; no real money or payment credentials).
- **Live Slot Grid & Conflict Prevention**: Four locations (`College Main Parking`, `College Block A`, `College Block B`, `Visitor Parking`) with Green (Available), Red (Occupied), and Yellow (Reserved) indicators and time-overlap validation.
- **Offline QR Parking Ticket**: Generates a scannable QR code with the **Slot Number clearly displayed below the QR code**, supports high-res PNG downloads, and remains accessible offline in `localStorage`.
- **Notifications & Profile**: Unread badge, Mark All Read, booking history, and Sign Out.

## Environment Configuration
Copy `.env.example` to `.env` to customize college domains or the visitor rate:
```env
VITE_COLLEGE_EMAIL_DOMAINS=college.edu,psgitech.ac.in,edu.in
VITE_VISITOR_HOURLY_RATE=5
VITE_APP_NAME=ParkMate
```

## Run Locally or in GitHub Codespaces
```bash
npm install
npm run dev
```

## Build for Production (Web / Vercel)
```bash
npm run build
```

## Build Android App (Capacitor)
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

## 12-Scenario Testing Checklist
1. Student registration with college domain and free booking.
2. Faculty registration with college domain and free booking.
3. Visitor registration with personal email and ₹5/hour simulated payment.
4. Invalid email validation (format & wrong domain for Student/Faculty).
5. Invalid password validation (< 8 characters).
6. Slot availability updates after booking (preventing overlapping bookings).
7. Booking cancellation releasing the slot.
8. QR ticket generation with slot number below QR.
9. Offline ticket PNG download and reload persistence.
10. Notification bell navigation and Mark All Read.
11. Profile Sign Out returning to login screen.
12. Sign in again with previously registered credentials.
