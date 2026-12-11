import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  ArrowLeft,
} from 'lucide-react';
import { APP_CONFIG, generateSlotNumbers } from '../config/appConfig';
import { Booking, SlotStatus, UserSession } from '../types/parking';
import { formatDateTime, getDefaultTimeRange, hasTimeConflict } from '../utils/storage';

interface BookingViewProps {
  session: UserSession;
  bookings: Booking[];
  initialLocationId: string;
  onConfirmBooking: (params: {
    locationId: string;
    locationName: string;
    slotNumber: string;
    arrivalTime: string;
    departureTime: string;
    durationHours: number;
    amountPaid: number;
    paymentMethod?: string;
  }) => Promise<void>;
}

export const BookingView: React.FC<BookingViewProps> = ({
  session,
  bookings,
  initialLocationId,
  onConfirmBooking,
}) => {
  const defaults = useMemo(() => getDefaultTimeRange(), []);
  const [selectedLocationId, setSelectedLocationId] = useState(
    initialLocationId || APP_CONFIG.parkingLocations[0].id
  );
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [arrivalTime, setArrivalTime] = useState(defaults.arrival);
  const [departureTime, setDepartureTime] = useState(defaults.departure);
  const [step, setStep] = useState<'select' | 'review' | 'payment'>('select');
  const [simMethod, setSimMethod] = useState<'UPI Demo' | 'Card Demo'>('UPI Demo');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const location =
    APP_CONFIG.parkingLocations.find((l) => l.id === selectedLocationId) ||
    APP_CONFIG.parkingLocations[0];

  const allSlots = useMemo(() => generateSlotNumbers(location), [location]);

  const getSlotStatus = (slotNumber: string): SlotStatus => {
    if (location.baseOccupiedSlots.includes(slotNumber)) return 'occupied';
    if (location.baseReservedSlots.includes(slotNumber)) return 'reserved';

    if (arrivalTime && departureTime) {
      if (hasTimeConflict(bookings, location.id, slotNumber, arrivalTime, departureTime)) {
        return 'reserved';
      }
    } else {
      const hasAnyActive = bookings.some(
        (b) => b.status === 'Active' && b.locationId === location.id && b.slotNumber === slotNumber
      );
      if (hasAnyActive) return 'reserved';
    }
    return 'available';
  };

  const slotCounts = useMemo(() => {
    let available = 0;
    let occupied = 0;
    let reserved = 0;
    allSlots.forEach((slot) => {
      const st = getSlotStatus(slot);
      if (st === 'available') available++;
      else if (st === 'occupied') occupied++;
      else reserved++;
    });
    return { available, occupied, reserved };
  }, [allSlots, bookings, arrivalTime, departureTime, location]);

  const durationHours = useMemo(() => {
    const start = new Date(arrivalTime).getTime();
    const end = new Date(departureTime).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
    const rawHours = (end - start) / (1000 * 60 * 60);
    return Math.max(1, Math.ceil(rawHours));
  }, [arrivalTime, departureTime]);

  const isVisitor = session.position === 'Visitor';
  const totalFee = isVisitor ? durationHours * APP_CONFIG.visitorHourlyRate : 0;

  const validateSelection = (): boolean => {
    setError(null);
    if (!selectedSlot) {
      setError('Please select an available (green) parking slot.');
      return false;
    }
    if (!arrivalTime || !departureTime) {
      setError('Please enter both expected arrival and departure times.');
      return false;
    }
    const start = new Date(arrivalTime).getTime();
    const end = new Date(departureTime).getTime();
    if (end <= start) {
      setError('Departure time must be later than arrival time.');
      return false;
    }
    const status = getSlotStatus(selectedSlot);
    if (status !== 'available') {
      setError(`Slot ${selectedSlot} is unavailable for the selected time window.`);
      return false;
    }
    if (hasTimeConflict(bookings, location.id, selectedSlot, arrivalTime, departureTime)) {
      setError(`Booking conflict: Slot ${selectedSlot} is already reserved for an overlapping time.`);
      return false;
    }
    return true;
  };

  const handleProceedToReview = () => {
    if (!validateSelection()) return;
    setStep('review');
  };

  const handleConfirmAction = async () => {
    if (!validateSelection() || !selectedSlot) return;

    if (isVisitor && step === 'review') {
      setStep('payment');
      return;
    }

    setLoading(true);
    try {
      await onConfirmBooking({
        locationId: location.id,
        locationName: location.name,
        slotNumber: selectedSlot,
        arrivalTime,
        departureTime,
        durationHours,
        amountPaid: totalFee,
        paymentMethod: isVisitor ? simMethod : undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-navy-800 text-white px-5 pt-6 pb-6 rounded-b-3xl shadow">
        <div className="flex items-center gap-3">
          {step !== 'select' && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(step === 'payment' ? 'review' : 'select');
              }}
              className="w-9 h-9 rounded-xl bg-navy-700 flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-xl font-extrabold">
              {step === 'select'
                ? 'Book Parking Slot'
                : step === 'review'
                ? 'Review Booking'
                : 'Simulated Payment'}
            </h1>
            <p className="text-xs text-navy-100 mt-0.5">
              {step === 'select'
                ? 'Choose location, time window & green slot'
                : step === 'review'
                ? 'Confirm details before generating your QR pass'
                : 'Demo payment confirmation (no real money charged)'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-5 space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-red-50 border border-red-200 px-3.5 py-3 text-sm text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {step === 'select' && (
          <>
            {/* 1. Location Selector */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                1. Select Parking Location
              </label>
              <div className="grid grid-cols-2 gap-2">
                {APP_CONFIG.parkingLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setSelectedLocationId(loc.id);
                      setSelectedSlot(null);
                      setError(null);
                    }}
                    className={`text-left p-3 rounded-xl border text-xs font-bold transition ${
                      selectedLocationId === loc.id
                        ? 'bg-navy-800 text-white border-navy-800 shadow'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-navy-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{loc.name}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Location Stats */}
              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                  <div className="text-lg font-extrabold text-navy-800">{location.totalSlots}</div>
                  <div className="text-[11px] text-slate-500 font-semibold">Total</div>
                </div>
                <div className="bg-mint-50 rounded-xl p-2.5 text-center">
                  <div className="text-lg font-extrabold text-mint-600">{slotCounts.available}</div>
                  <div className="text-[11px] text-mint-600 font-semibold">Available</div>
                </div>
                <div className="bg-red-50 rounded-xl p-2.5 text-center">
                  <div className="text-lg font-extrabold text-red-600">
                    {slotCounts.occupied + slotCounts.reserved}
                  </div>
                  <div className="text-[11px] text-red-600 font-semibold">Occupied/Res.</div>
                </div>
              </div>
            </div>

            {/* 2. Time Selection */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Clock className="w-4 h-4 text-navy-700" />
                <span>2. Expected Arrival & Departure</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Arrival Time
                  </label>
                  <input
                    type="datetime-local"
                    value={arrivalTime}
                    onChange={(e) => {
                      setArrivalTime(e.target.value);
                      setError(null);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Departure Time
                  </label>
                  <input
                    type="datetime-local"
                    value={departureTime}
                    onChange={(e) => {
                      setDepartureTime(e.target.value);
                      setError(null);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500"
                  />
                </div>
              </div>

              {durationHours > 0 && (
                <div className="flex items-center justify-between rounded-xl bg-navy-50 px-3.5 py-2.5 text-xs">
                  <span className="text-navy-700 font-semibold">
                    Estimated Duration: {durationHours} hr{durationHours > 1 ? 's' : ''}
                  </span>
                  <span className="font-extrabold text-navy-800">
                    {isVisitor
                      ? `Fee: ${APP_CONFIG.currencySymbol}${totalFee}`
                      : 'Free (Campus Pass)'}
                  </span>
                </div>
              )}
            </div>

            {/* 3. Visual Slot Grid */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  3. Select Available Slot
                </span>
                {selectedSlot && (
                  <span className="text-xs font-extrabold text-mint-600">
                    Selected: {selectedSlot}
                  </span>
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-slate-600 mb-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-red-500 inline-block" /> Occupied
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Reserved
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {allSlots.map((slot) => {
                  const status = getSlotStatus(slot);
                  const isSelected = selectedSlot === slot;

                  let styleClass =
                    'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100';
                  if (status === 'occupied') {
                    styleClass =
                      'bg-red-50 border-red-300 text-red-700 opacity-75 cursor-not-allowed';
                  } else if (status === 'reserved') {
                    styleClass =
                      'bg-amber-50 border-amber-300 text-amber-800 opacity-85 cursor-not-allowed';
                  }
                  if (isSelected && status === 'available') {
                    styleClass =
                      'bg-navy-800 border-mint-400 text-white ring-2 ring-mint-400 shadow-md';
                  }

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={status !== 'available'}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setError(null);
                      }}
                      className={`py-3 rounded-xl border-2 text-xs font-extrabold transition ${styleClass}`}
                    >
                      <div>{slot}</div>
                      <div className="text-[10px] font-semibold opacity-80 capitalize mt-0.5">
                        {isSelected ? 'Picked' : status}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToReview}
              className="w-full py-3.5 rounded-2xl bg-navy-800 hover:bg-navy-700 text-white font-extrabold text-sm shadow-lg transition"
            >
              Review Booking Details
            </button>
          </>
        )}

        {step === 'review' && selectedSlot && (
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-4">
            <h2 className="text-base font-extrabold text-navy-800">Booking Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Location</span>
                <span className="font-bold text-navy-800">{location.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Slot Number</span>
                <span className="font-extrabold text-mint-600">{selectedSlot}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Account Category</span>
                <span className="font-bold text-navy-800">{session.position}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Arrival</span>
                <span className="font-semibold text-slate-800">{formatDateTime(arrivalTime)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Departure</span>
                <span className="font-semibold text-slate-800">
                  {formatDateTime(departureTime)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Duration</span>
                <span className="font-bold text-navy-800">
                  {durationHours} hour{durationHours > 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Parking Fee</span>
                <span className="text-lg font-extrabold text-mint-600">
                  {isVisitor ? `${APP_CONFIG.currencySymbol}${totalFee}` : 'FREE'}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleConfirmAction}
              className="w-full py-3.5 rounded-2xl bg-mint-500 hover:bg-mint-600 text-navy-900 font-extrabold text-sm shadow-lg transition disabled:opacity-60"
            >
              {loading
                ? 'Generating QR Ticket...'
                : isVisitor
                ? `Proceed to Simulated Payment (${APP_CONFIG.currencySymbol}${totalFee})`
                : 'Confirm Free Booking & Generate QR'}
            </button>
          </div>
        )}

        {step === 'payment' && selectedSlot && (
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-5">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-800 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 shrink-0 text-amber-600" />
              <span>
                <strong>College Demo Payment:</strong> This is a simulated payment screen. No real
                money is collected and no payment credentials are stored.
              </span>
            </div>

            <div className="bg-navy-800 text-white rounded-2xl p-4 text-center">
              <p className="text-xs text-navy-100 uppercase tracking-wider font-semibold">
                Visitor Parking Fee ({durationHours} hr × {APP_CONFIG.currencySymbol}
                {APP_CONFIG.visitorHourlyRate}/hr)
              </p>
              <div className="text-4xl font-extrabold text-mint-400 mt-1">
                {APP_CONFIG.currencySymbol}
                {totalFee}
              </div>
              <p className="text-xs text-navy-100 mt-1">
                {location.name} • Slot {selectedSlot}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Choose Simulated Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSimMethod('UPI Demo')}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-xs font-bold transition ${
                    simMethod === 'UPI Demo'
                      ? 'border-mint-500 bg-mint-50 text-navy-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Smartphone className="w-5 h-5 text-mint-600" />
                  <span>Simulated UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSimMethod('Card Demo')}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-xs font-bold transition ${
                    simMethod === 'Card Demo'
                      ? 'border-mint-500 bg-mint-50 text-navy-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-navy-700" />
                  <span>Simulated Card</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleConfirmAction}
              className="w-full py-3.5 rounded-2xl bg-mint-500 hover:bg-mint-600 text-navy-900 font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {loading
                  ? 'Confirming Payment...'
                  : `Confirm Demo Payment (${APP_CONFIG.currencySymbol}${totalFee})`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
