'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { StaffRole } from '@/lib/auth';
import { DashboardDnaBackground } from '@/components/layout/DashboardDnaBackground';
import { LevelBadge } from '@/components/ui/LevelBadge';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  PulseIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  UserIcon,
  UserPlusIcon,
} from '@/components/ui/Icons';

export interface AuthPortalProps {
  initialMode: 'login' | 'signup';
}

const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  barClass: string;
} {
  if (!pw) return { score: 0, label: '', barClass: 'bg-transparent' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) {
    return { score: 1, label: 'Weak', barClass: 'bg-red-500' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', barClass: 'bg-amber-500' };
  }
  if (score === 3) {
    return { score: 3, label: 'Good', barClass: 'bg-teal-500' };
  }
  return { score: 4, label: 'Strong', barClass: 'bg-emerald-500' };
}

export function AuthPortal({ initialMode }: AuthPortalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [role, setRole] = useState<StaffRole>('doctor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError(null);
    setSucceeded(false);
    if (typeof window !== 'undefined') {
      const targetPath = nextMode === 'login' ? '/login' : '/signup';
      if (window.location.pathname !== targetPath) {
        window.history.replaceState(null, '', targetPath);
      }
    }
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!trimmedEmail) {
      setError('Enter your clinic email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? { name: name.trim(), email: trimmedEmail, password, role }
          : { email: trimmedEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please try again.');
        return;
      }

      setSucceeded(true);
      window.dispatchEvent(new Event('triageq-auth-changed'));

      const userRole: StaffRole = data.user?.role === 'doctor' ? 'doctor' : 'reception';
      const destination = userRole === 'doctor' ? '/doctor' : '/reception';

      window.setTimeout(() => {
        router.push(destination);
        router.refresh();
      }, 650);
    } catch {
      setError('Network error. Please verify the server is running.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-[calc(100vh-120px)] items-center justify-center overflow-x-hidden bg-[#e9edf0] px-4 py-10 transition-colors duration-200 dark:bg-[#0b1116] sm:px-6 lg:px-8">
        <DashboardDnaBackground />

        <div className="relative z-10 mx-auto w-full max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: EXPO_EASE }}
            className="grid overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/88 shadow-[0_24px_64px_rgba(15,23,42,0.10)] backdrop-blur-xl transition-colors duration-200 dark:shadow-[0_24px_72px_rgba(0,0,0,0.55)] lg:grid-cols-[1.02fr_1fr]"
          >
            {/* Left Showcase Panel */}
            <div className="relative flex flex-col justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-7 sm:p-10 lg:border-r lg:border-b-0">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.08, ease: EXPO_EASE }}
                  className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/90 px-3 py-1 text-xs font-semibold text-teal-800 dark:border-teal-800/80 dark:bg-teal-950/70 dark:text-teal-300"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600 dark:bg-teal-400" />
                  </span>
                  TriageQ Clinical Access
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.14, ease: EXPO_EASE }}
                  className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl sm:leading-[1.12]"
                >
                  {mode === 'login' ? (
                    <>
                      Welcome back to the{' '}
                      <span className="font-serif font-normal italic text-teal-700 dark:text-teal-400">
                        clinic floor.
                      </span>
                    </>
                  ) : (
                    <>
                      Set up your{' '}
                      <span className="font-serif font-normal italic text-teal-700 dark:text-teal-400">
                        triage desk
                      </span>{' '}
                      in seconds.
                    </>
                  )}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2, ease: EXPO_EASE }}
                  className="mt-3 text-sm leading-6 text-[var(--ink-secondary)]"
                >
                  {mode === 'signup' && role === 'doctor'
                    ? 'Doctor workspace unlocks live consultation locking, transparent next-patient explanations, and SLA overdue alerts.'
                    : mode === 'signup' && role === 'reception'
                      ? 'Reception desk unlocks rapid symptom intake, automatic L1–L4 severity scoring, and live waiting room sync.'
                      : 'Sign in to coordinate walk-in intake, monitor real-time urgency ratios, and call the next patient fairly.'}
                </motion.p>
              </div>

              {/* Animated Live Queue Micro-Preview Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.26, ease: EXPO_EASE }}
                className="my-8 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white dark:bg-teal-600">
                      <PulseIcon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-[var(--ink-primary)]">
                      Priority Engine Snapshot
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    Active SLA
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-xl border border-teal-200/80 bg-teal-50/60 px-3 py-2 dark:border-teal-800/70 dark:bg-teal-950/45">
                    <div>
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        #1 · Aarav Mehta
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        Chest pain · Immediate bypass
                      </p>
                    </div>
                    <LevelBadge level={1} />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-3 py-2">
                    <div>
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        #2 · Ananya Sen
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        Waited 62m · 1.03× Overdue boost
                      </p>
                    </div>
                    <LevelBadge level={4} />
                  </div>
                </div>
              </motion.div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheckIcon className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                  Encrypted JWT cookie session
                </span>
                <span>·</span>
                <Link
                  href="/demo"
                  className="font-semibold text-teal-700 underline-offset-4 hover:underline dark:text-teal-400"
                >
                  Try offline Command Center →
                </Link>
              </div>
            </div>

            {/* Right Auth Form Panel */}
            <div className="flex flex-col justify-center p-7 sm:p-10">
              {/* Animated Tab Switcher */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="relative grid grid-cols-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1"
              >
                {(['login', 'signup'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => switchMode(tab)}
                      className={`relative cursor-pointer rounded-xl py-2.5 text-sm font-semibold transition-colors duration-150 ${
                        active
                          ? 'text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                          className="absolute inset-0 z-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === 'login' ? 'Sign in' : 'Create account'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <motion.form
                layout
                transition={{ duration: 0.24, ease: EXPO_EASE }}
                onSubmit={handleSubmit}
                className="mt-6 space-y-4"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {mode === 'signup' && (
                    <motion.div
                      key="signup-fields"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: EXPO_EASE }}
                      className="space-y-4"
                    >
                      {/* Role selector */}
                      <div>
                        <span className="block text-xs font-semibold text-[var(--ink-secondary)]">
                          Select clinic role
                        </span>
                        <div className="mt-2 grid grid-cols-2 gap-2.5">
                          {(
                            [
                              {
                                id: 'doctor',
                                label: 'Doctor',
                                sub: 'Consultation room',
                                Icon: StethoscopeIcon,
                              },
                              {
                                id: 'reception',
                                label: 'Reception',
                                sub: 'Patient check-in',
                                Icon: UserPlusIcon,
                              },
                            ] as const
                          ).map(({ id, label, sub, Icon }) => {
                            const selected = role === id;
                            return (
                              <motion.button
                                key={id}
                                type="button"
                                whileTap={{ scale: 0.97 }}
                                onClick={() => setRole(id)}
                                className={`relative flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 ${
                                  selected
                                    ? 'border-teal-600 bg-teal-50/70 text-[var(--ink-primary)] dark:border-teal-500 dark:bg-teal-950/55'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                                }`}
                              >
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                    selected
                                      ? 'bg-teal-700 text-white dark:bg-teal-600'
                                      : 'bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                                  }`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-xs font-bold">
                                    {label}
                                  </span>
                                  <span className="block truncate text-[11px] text-[var(--ink-muted)]">
                                    {sub}
                                  </span>
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="block text-xs font-semibold text-[var(--ink-secondary)]"
                        >
                          Full name
                        </label>
                        <div className="relative mt-1.5">
                          <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                          <input
                            id="auth-name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={
                              role === 'doctor' ? 'Dr. Aarav Sharma' : 'Neha Kapoor'
                            }
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 py-2.5 pr-3.5 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-teal-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-[var(--ink-secondary)]"
                  >
                    Clinic email
                  </label>
                  <div className="relative mt-1.5">
                    <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="doctor@triageq.clinic"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 py-2.5 pr-3.5 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-teal-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-[var(--ink-secondary)]"
                    >
                      Password
                    </label>
                    {mode === 'signup' && password.length > 0 && (
                      <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                        {strength.label}
                      </span>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <LockIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={
                        mode === 'signup' ? 'new-password' : 'current-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 py-2.5 pr-10 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-teal-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                    >
                      {showPassword ? (
                        <EyeOffIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Animated Password Strength Meter on Signup */}
                  {mode === 'signup' && password.length > 0 && (
                    <div className="mt-2 grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className="h-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              strength.score >= step
                                ? strength.barClass
                                : 'w-0 bg-transparent'
                            }`}
                            style={{ width: strength.score >= step ? '100%' : '0%' }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Error Alert */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.18 }}
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-800/80 dark:bg-red-950/60 dark:text-red-300"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Primary CTA */}
                <motion.button
                  type="submit"
                  disabled={submitting || succeeded}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  className="mt-2 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(15,118,110,0.25)] transition-colors duration-150 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-teal-600 dark:hover:bg-teal-500 dark:focus-visible:outline-teal-400"
                >
                  {succeeded ? (
                    <>
                      <CheckCircleIcon className="h-4 w-4" />
                      {mode === 'signup' ? 'Account ready — entering…' : 'Signed in — entering…'}
                    </>
                  ) : submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      {mode === 'signup' ? 'Creating account…' : 'Signing in…'}
                    </>
                  ) : (
                    <>
                      {mode === 'signup'
                        ? `Create ${role} account`
                        : 'Sign in to workspace'}
                      <ArrowRightIcon className="h-4 w-4" />
                    </>
                  )}
                </motion.button>
              </motion.form>

              <p className="mt-6 text-center text-xs text-[var(--ink-muted)]">
                {mode === 'login' ? (
                  <>
                    New clinic staff member?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="cursor-pointer font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="cursor-pointer font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>
          </motion.div>
        </div>
      </main>
    </MotionConfig>
  );
}
