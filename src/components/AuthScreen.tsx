import React, { useState } from 'react';
import {
  Car,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Briefcase,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { UserAccount, UserRole, UserSession } from '../types/parking';
import {
  generateSalt,
  hashPassword,
  isValidEmailFormat,
  validateEmailForRole,
  validatePassword,
} from '../utils/auth';

interface AuthScreenProps {
  users: UserAccount[];
  onRegisterSuccess: (account: UserAccount, session: UserSession) => void;
  onLoginSuccess: (session: UserSession) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  users,
  onRegisterSuccess,
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'register' | 'login'>('register');

  // Registration state (strict order: Full Name, Current Position, Email, Password)
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState<UserRole>('Student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!fullName.trim()) {
      setError('Full Name is required.');
      return;
    }
    if (!position) {
      setError('Current Position is required.');
      return;
    }

    const emailErr = validateEmailForRole(email, position);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      setError('An account with this email already exists. Please sign in instead.');
      return;
    }

    setSubmitting(true);
    try {
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const createdAt = new Date().toISOString();
      const id = `USR-${Date.now().toString(36).toUpperCase()}`;

      const newAccount: UserAccount = {
        id,
        fullName: fullName.trim(),
        position,
        email: normalizedEmail,
        passwordSalt: salt,
        passwordHash,
        createdAt,
      };

      const session: UserSession = {
        id,
        fullName: newAccount.fullName,
        position: newAccount.position,
        email: newAccount.email,
        createdAt,
      };

      setSuccess('Account created! Signing you in...');
      onRegisterSuccess(newAccount, session);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (!isValidEmailFormat(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const account = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!account) {
      setError('No account found with this email. Please register first.');
      return;
    }

    setSubmitting(true);
    try {
      const computedHash = await hashPassword(password, account.passwordSalt);
      if (computedHash !== account.passwordHash) {
        setError('Incorrect password. Please try again.');
        return;
      }

      const session: UserSession = {
        id: account.id,
        fullName: account.fullName,
        position: account.position,
        email: account.email,
        createdAt: account.createdAt,
      };

      onLoginSuccess(session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-800 flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-mint-500 text-navy-900 shadow-lg shadow-mint-500/30 mb-3">
            <Car className="w-9 h-9" strokeWidth={2.3} />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            {APP_CONFIG.appName}
          </h1>
          <p className="text-navy-100 text-sm mt-1">
            Smart Campus Parking Management System
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                resetMessages();
              }}
              className={`py-2.5 text-sm font-semibold rounded-xl transition ${
                mode === 'register'
                  ? 'bg-navy-800 text-white shadow'
                  : 'text-slate-600 hover:text-navy-800'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                resetMessages();
              }}
              className={`py-2.5 text-sm font-semibold rounded-xl transition ${
                mode === 'login'
                  ? 'bg-navy-800 text-white shadow'
                  : 'text-slate-600 hover:text-navy-800'
              }`}
            >
              Sign In
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl bg-red-50 border border-red-200 px-3.5 py-3 text-sm text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl bg-mint-50 border border-mint-400 px-3.5 py-3 text-sm text-mint-600">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              {/* 1. Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  1. Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-mint-500"
                  />
                </div>
              </div>

              {/* 2. Current Position */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  2. Current Position *
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value as UserRole)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-mint-500"
                  >
                    <option value="Student">Student (Free Parking)</option>
                    <option value="Faculty">Faculty (Free Parking)</option>
                    <option value="Visitor">
                      Visitor ({APP_CONFIG.currencySymbol}
                      {APP_CONFIG.visitorHourlyRate}/hour)
                    </option>
                  </select>
                </div>
              </div>

              {/* 3. Email Address */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  3. Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      position === 'Visitor'
                        ? 'you@gmail.com'
                        : `name@${APP_CONFIG.allowedCollegeDomains[0]}`
                    }
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-mint-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  {position === 'Visitor'
                    ? 'Visitors can use any personal email address.'
                    : `College domain required: ${APP_CONFIG.allowedCollegeDomains
                        .map((d) => `@${d}`)
                        .join(', ')}`}
                </p>
              </div>

              {/* 4. Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  4. Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-mint-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-800 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-navy-800 hover:bg-navy-700 text-white font-bold text-sm shadow-lg shadow-navy-800/20 transition disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create ParkMate Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-mint-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-mint-500 focus:border-mint-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-800 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-2xl bg-navy-800 hover:bg-navy-700 text-white font-bold text-sm shadow-lg shadow-navy-800/20 transition disabled:opacity-60"
              >
                {submitting ? 'Signing In...' : 'Sign In to ParkMate'}
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-mint-500 shrink-0" />
            <span>Passwords are salted & SHA-256 hashed. Never stored in plaintext.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
