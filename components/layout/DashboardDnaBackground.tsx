'use client';

import { DnaCanvas } from '@/components/three/DnaCanvas';

export function DashboardDnaBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#e9edf0] transition-colors duration-200 dark:bg-[#0b1116]"
    >
      <DnaCanvas variant="macro" className="h-full w-full opacity-90 dark:opacity-55" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(233,237,240,0.22)_0%,rgba(233,237,240,0.55)_100%)] dark:bg-[radial-gradient(circle_at_center,rgba(11,17,22,0.28)_0%,rgba(11,17,22,0.72)_100%)]" />
    </div>
  );
}
