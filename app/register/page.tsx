import type { Metadata } from 'next';
import RegistrationForm from '@/components/RegistrationForm';

export const instant = false;

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create an account to manage sacrament meeting programs.',
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <RegistrationForm callbackUrl={params.callbackUrl} />
    </div>
  );
}
