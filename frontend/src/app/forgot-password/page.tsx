'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, MailCheck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: '/reset-password',
      });
      if (resetError) {
        setError(resetError.message || 'Unable to send reset email.');
        return;
      }
      setSent(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white p-8 rounded-xl border border-[#E7EAF0] shadow-sm">
        {sent ? (
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mx-auto mb-4">
              <MailCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#172033]">Check your email</h2>
            <p className="mt-2 text-sm text-[#667085]">
              If an account exists for <span className="font-medium text-[#172033]">{email}</span>, a password reset link has been sent.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center justify-center w-full h-10 rounded-md bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-medium"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-[#172033]">Reset your password</h2>
            <p className="mt-1 text-sm text-[#667085]">
              Enter your email address and we will send you a reset link.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {error}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white">
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Send Reset Link
              </Button>
              <div className="text-center">
                <Link href="/login" className="text-xs font-medium text-[#667085] hover:text-[#172033]">
                  Back to Sign In
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
