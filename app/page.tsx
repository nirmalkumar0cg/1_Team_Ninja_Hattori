import { GetStarted3D } from '@/components/landing/GetStarted3D';
import { Hero } from '@/components/landing/Hero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Features } from '@/components/landing/Features';

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <GetStarted3D />
      <Hero />
      <HowItWorks />
      <Features />
    </main>
  );
}
