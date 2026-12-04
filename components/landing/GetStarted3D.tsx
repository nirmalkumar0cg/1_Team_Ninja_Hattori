'use client';

import Link from 'next/link';
import { DnaCanvas } from '@/components/three/DnaCanvas';
import { ArrowRightIcon } from '@/components/ui/Icons';

export function GetStarted3D() {
  return (
    <section
      id="get-started"
      className="relative flex min-h-[82vh] items-center justify-center overflow-hidden border-b border-[var(--border-subtle)] bg-[#e8ebed] px-4 py-24 text-[var(--ink-primary)] transition-colors duration-200 dark:bg-[#0b1116] sm:px-6 lg:px-8"
    >
      {/* 3D Rotating Radiating DNA Helices */}
      <DnaCanvas
        variant="radial"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Soft radial highlight behind center copy for crisp legibility in both themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,235,237,0.88)_0%,rgba(232,235,237,0.4)_38%,transparent_72%)] dark:bg-[radial-gradient(circle_at_center,rgba(11,17,22,0.86)_0%,rgba(11,17,22,0.42)_42%,transparent_75%)]"
      />

      <div className="animate-tq-enter relative z-10 mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-[var(--ink-secondary)] backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
          TriageQ · Fair Single-Doctor Clinic Queue
        </p>

        <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
          Let&apos;s build the{' '}
          <span className="font-serif font-normal italic text-teal-800 dark:text-teal-300">
            future
          </span>{' '}
          of patient care,{' '}
          <span className="font-serif font-normal italic text-teal-800 dark:text-teal-300">
            together.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-[var(--ink-secondary)] sm:text-base">
          Urgency-first triage and wait-time protection for single-doctor clinics—critical
          patients are seen immediately, and mild cases are never left waiting forever.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/demo"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-[0_8px_28px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/10 transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-teal-700 hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-600 dark:text-white dark:ring-teal-400/30 dark:hover:bg-teal-500 dark:focus-visible:outline-teal-400"
          >
            Get started
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <a
            href="#hero"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] backdrop-blur-md transition-colors hover:bg-[var(--bg-surface)]"
          >
            See live preview
          </a>
        </div>
      </div>
    </section>
  );
}
