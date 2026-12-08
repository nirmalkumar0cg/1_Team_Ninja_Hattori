'use client';

import { useState, useMemo, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { LEVEL_TARGETS, type Level } from '@/lib/types';
import { SYMPTOMS, assignLevel } from '@/lib/symptoms/rules';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LevelBadge } from '@/components/ui/LevelBadge';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  UserPlusIcon,
} from '@/components/ui/Icons';
import { DashboardDnaBackground } from '@/components/layout/DashboardDnaBackground';

export default function ReceptionPage() {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{
    name: string;
    level: Level;
    id: string;
  } | null>(null);

  const computedLevel = useMemo<Level>(() => assignLevel(selected), [selected]);

  const toggle = (symptomName: string) => {
    setSelected((prev) =>
      prev.includes(symptomName)
        ? prev.filter((item) => item !== symptomName)
        : [...prev, symptomName],
    );
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCreated(null);

    const trimmedName = name.trim();
    const parsedAge = Number.parseInt(age, 10);
    if (!trimmedName) {
      setError('Enter the patient name.');
      return;
    }
    if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Enter a valid age between 1 and 120.');
      return;
    }

    const symptomLabels = SYMPTOMS.filter((s) => selected.includes(s.name)).map(
      (s) => s.label,
    );
    setSubmitting(true);
    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          age: parsedAge,
          symptoms: symptomLabels.length > 0 ? symptomLabels : ['General checkup'],
          level: computedLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not register patient.');
      }
      setCreated({
        name: data.patient.name,
        level: data.patient.level,
        id: data.patient.id,
      });
      setName('');
      setAge('');
      setSelected([]);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} You can also use the offline Command Center.`
          : 'Unable to register patient.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-[calc(100vh-120px)] overflow-x-hidden bg-[#e9edf0] px-4 py-8 transition-colors duration-200 dark:bg-[#0b1116] sm:px-6 lg:px-8">
      <DashboardDnaBackground />
      <div className="relative z-10 mx-auto max-w-2xl space-y-6">
        <header className="animate-tq-enter flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Reception check-in
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Register walk-in patients and assign a clinical triage level automatically.
            </p>
          </div>
          <Link href="/queue">
            <Button variant="secondary">
              Live queue
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </Link>
        </header>

        <Card className="animate-tq-scale">
          <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-400">
              <UserPlusIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--ink-primary)]">
                New walk-in patient
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Select all reported symptoms
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_120px]">
              <div>
                <label
                  htmlFor="rec-name"
                  className="block text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  Patient full name
                </label>
                <input
                  id="rec-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
                />
              </div>
              <div>
                <label
                  htmlFor="rec-age"
                  className="block text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  Age
                </label>
                <input
                  id="rec-age"
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="34"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Symptoms
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {SYMPTOMS.map((symptom) => {
                  const active = selected.includes(symptom.name);
                  return (
                    <button
                      key={symptom.name}
                      type="button"
                      onClick={() => toggle(symptom.name)}
                      className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.97] ${
                        active
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {symptom.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
              <div>
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  Computed triage priority
                </p>
                <p className="font-mono text-xs font-semibold text-[var(--ink-secondary)]">
                  Target wait:{' '}
                  {LEVEL_TARGETS[computedLevel] === 0
                    ? 'Immediate (0 min)'
                    : `${LEVEL_TARGETS[computedLevel]} min`}
                </p>
              </div>
              <LevelBadge level={computedLevel} />
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-800/80 dark:bg-red-950/60 dark:text-red-300"
                >
                  {error}{' '}
                  <Link href="/demo" className="underline">
                    Open Command Center
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {created && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs text-teal-950 dark:border-teal-800/80 dark:bg-teal-950/50 dark:text-teal-200"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      Registered <span className="font-bold">{created.name}</span> (Token{' '}
                      <span className="font-mono">{created.id.slice(-6).toUpperCase()}</span>)
                    </span>
                  </div>
                  <LevelBadge level={created.level} />
                </motion.div>
              )}
            </AnimatePresence>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Registering…' : 'Check in patient'}
            </Button>
          </form>
        </Card>
      </div>
    </main>
    </MotionConfig>
  );
}
