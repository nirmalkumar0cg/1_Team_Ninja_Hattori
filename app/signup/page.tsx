import type { Metadata } from 'next';
import { AuthPortal } from '@/components/auth/AuthPortal';

export const metadata: Metadata = {
  title: 'Create account — TriageQ',
  description: 'Create a TriageQ staff account for reception check-in or doctor triage.',
};

export default function SignupPage() {
  return <AuthPortal initialMode="signup" />;
}
