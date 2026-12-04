import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm';

export const instant = false;

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to manage sacrament meeting programs.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <LoginForm callbackUrl={params.callbackUrl} />
    </div>
  );
}
