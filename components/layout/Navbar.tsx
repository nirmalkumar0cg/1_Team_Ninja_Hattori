'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { LogOutIcon, PulseIcon } from '@/components/ui/Icons';
import ThemeToggle from '@/components/layout/ThemeToggle';

const links = [
  { href: '/demo', label: 'Command Center' },
  { href: '/reception', label: 'Reception' },
  { href: '/queue', label: 'Live Queue' },
  { href: '/doctor', label: 'Doctor' },
];

interface NavUser {
  id: string;
  name: string;
  email: string;
  role: 'doctor' | 'reception';
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      // Ignore transient network errors
    } finally {
      setAuthLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadSession();
    const handler = () => void loadSession();
    window.addEventListener('triageq-auth-changed', handler);
    return () => window.removeEventListener('triageq-auth-changed', handler);
  }, [loadSession, pathname]);

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      window.dispatchEvent(new Event('triageq-auth-changed'));
      router.refresh();
    } catch {
      // Ignore
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md transition-colors duration-200">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
          aria-label="TriageQ home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white dark:bg-teal-600">
            <PulseIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[var(--ink-primary)]">
            Triage<span className="text-teal-700 dark:text-teal-400">Q</span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400 ${
                  isActive
                    ? 'text-teal-800 dark:text-teal-300'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-teal-50 ring-1 ring-inset ring-teal-200 dark:bg-teal-950/60 dark:ring-teal-800"
                  />
                )}
                {link.label}
              </Link>
            );
          })}

          <div className="mx-1 hidden h-5 w-px bg-[var(--border-subtle)] sm:block" />

          {authLoaded && user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href={user.role === 'doctor' ? '/doctor' : '/reception'}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-teal-300 dark:hover:border-teal-700"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-700 text-[10px] font-bold text-white dark:bg-teal-600">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline">{user.name}</span>
                <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:bg-red-50 hover:text-red-700 active:scale-95 dark:hover:bg-red-950/50 dark:hover:text-red-300"
              >
                <LogOutIcon className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                  pathname === '/login'
                    ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-800'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-teal-700 px-3.5 py-1.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-teal-800 active:scale-[0.98] dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                Sign up
              </Link>
            </div>
          )}

          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
