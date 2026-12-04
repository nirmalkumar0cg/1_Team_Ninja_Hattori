import type { Level, Patient } from './types';
import { pickNext } from './priority';

const STORAGE_KEY = 'triageq_patients';

function toEpochMs(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

/**
 * Reads all patients from localStorage.
 * Returns [] on the server or if stored JSON is invalid.
 */
export function getPatients(): Patient[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persists the full patient list to localStorage.
 */
export function savePatients(patients: Patient[]): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  } catch {
    // Ignore storage quota or access errors
  }
}

/**
 * Creates a new waiting patient, saves it to localStorage, and returns it.
 */
export function addPatient(input: {
  name: string;
  age: number;
  symptoms: string;
  level: Level;
  arrivedAt?: number;
}): Patient {
  const arrivedMs =
    typeof input.arrivedAt === 'number' && Number.isFinite(input.arrivedAt)
      ? input.arrivedAt
      : Date.now();

  const patient = {
    id: crypto.randomUUID(),
    name: input.name,
    age: input.age,
    symptoms: input.symptoms,
    level: input.level,
    status: 'waiting',
    arrivedAt: arrivedMs,
  } as unknown as Patient;

  const patients = getPatients();
  patients.push(patient);
  savePatients(patients);

  return patient;
}

/**
 * Updates a patient record by id and saves the updated list.
 */
export function updatePatient(id: string, changes: Partial<Patient>): void {
  const patients = getPatients();
  const updated = patients.map((p) => (p.id === id ? { ...p, ...changes } : p));
  savePatients(updated);
}

/**
 * Picks the next waiting patient using priority logic, marks them in_consultation, and saves.
 */
export function callNext(): { patient: Patient; reason: string } | null {
  const patients = getPatients();
  const waiting = patients
    .filter((p) => p.status === 'waiting')
    .map((p) => ({
      ...p,
      arrivedAt: toEpochMs(p.arrivedAt),
    }));

  const result = pickNext(waiting);
  if (!result) return null;

  const calledPatient = {
    ...result.patient,
    status: 'in_consultation',
    calledAt: new Date().toISOString(),
  } as unknown as Patient;

  const updated = patients.map((p) =>
    p.id === calledPatient.id ? calledPatient : p,
  );
  savePatients(updated);

  return { patient: calledPatient, reason: result.reason };
}

/**
 * Marks a patient as done with a completion timestamp and saves.
 */
export function markDone(id: string): void {
  updatePatient(id, {
    status: 'done',
    doneAt: new Date().toISOString(),
  } as Partial<Patient>);
}

/**
 * Shifts waiting patients' arrival timestamps back by `minutes` to simulate elapsed time.
 */
export function fastForwardMinutes(minutes: number): void {
  if (!Number.isFinite(minutes) || minutes <= 0) return;
  const shiftMs = minutes * 60_000;
  const patients = getPatients();
  const updated = patients.map((p) =>
    p.status === 'waiting'
      ? ({ ...p, arrivedAt: toEpochMs(p.arrivedAt) - shiftMs } as Patient)
      : p,
  );
  savePatients(updated);
}

/**
 * Clears all stored demo patients from localStorage.
 */
export function clearPatients(): void {
  savePatients([]);
}
