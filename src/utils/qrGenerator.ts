import QRCode from 'qrcode';
import { Booking } from '../types/parking';
import { formatDateTime } from './storage';

export async function generateBookingQrDataUrl(booking: Booking): Promise<string> {
  const payload = JSON.stringify({
    app: 'ParkMate',
    bookingId: booking.id,
    location: booking.locationName,
    slot: booking.slotNumber,
    user: booking.userName,
    role: booking.userRole,
    arrival: booking.arrivalTime,
    departure: booking.departureTime,
    payment: booking.paymentStatus,
  });

  return QRCode.toDataURL(payload, {
    width: 320,
    margin: 2,
    color: {
      dark: '#0B1F3A',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M',
  });
}

export async function downloadOfflineTicketPng(booking: Booking): Promise<void> {
  const qrDataUrl = booking.qrDataUrl || (await generateBookingQrDataUrl(booking));

  const canvas = document.createElement('canvas');
  const width = 720;
  const height = 1040;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  // Header
  ctx.fillStyle = '#0B1F3A';
  ctx.fillRect(0, 0, width, 160);

  // Mint accent bar
  ctx.fillStyle = '#10B981';
  ctx.fillRect(0, 152, width, 8);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('ParkMate', 44, 72);

  ctx.fillStyle = '#34D399';
  ctx.font = '600 20px sans-serif';
  ctx.fillText('OFFLINE SMART PARKING TICKET', 44, 112);

  // Booking ID badge
  ctx.fillStyle = '#163A6B';
  ctx.fillRect(width - 250, 48, 206, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(booking.id, width - 234, 83);

  // White QR container
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(44, 196, width - 88, 430);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 196, width - 88, 430);

  // Draw QR Code
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrDataUrl;
  });

  const qrSize = 280;
  ctx.drawImage(qrImg, (width - qrSize) / 2, 224, qrSize, qrSize);

  // Slot Number clearly BELOW the QR code
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ASSIGNED PARKING SLOT', width / 2, 540);

  ctx.fillStyle = '#0B1F3A';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText(booking.slotNumber, width / 2, 600);

  // Ticket details card
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(44, 654, width - 88, 326);
  ctx.strokeStyle = '#E2E8F0';
  ctx.strokeRect(44, 654, width - 88, 326);

  const rows: [string, string][] = [
    ['Location', booking.locationName],
    ['Holder', `${booking.userName} (${booking.userRole})`],
    ['Arrival', formatDateTime(booking.arrivalTime)],
    ['Departure', formatDateTime(booking.departureTime)],
    [
      'Payment Status',
      booking.amountPaid > 0
        ? `${booking.paymentStatus} — ₹${booking.amountPaid}`
        : booking.paymentStatus,
    ],
    ['Status', booking.status.toUpperCase()],
  ];

  rows.forEach(([label, value], idx) => {
    const y = 706 + idx * 48;
    ctx.fillStyle = '#64748B';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(label, 72, y);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(value, 250, y);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = '#F1F5F9';
      ctx.beginPath();
      ctx.moveTo(72, y + 16);
      ctx.lineTo(width - 72, y + 16);
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#64748B';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Show this pass at the campus parking gate. Accessible offline.', width / 2, 1012);

  const link = document.createElement('a');
  link.download = `ParkMate-Ticket-${booking.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
