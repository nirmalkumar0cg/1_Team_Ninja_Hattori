import type { Metadata } from 'next';
import { AuthPortal } from '@/components/auth/AuthPortal';

export const metadata: Metadata = {
  title: 'Sign in — TriageQ',
  description: 'Sign in to your TriageQ doctor or reception clinic workspace.',
};

export default function LoginPage() {
  return <AuthPortal initialMode="login" />;
}
