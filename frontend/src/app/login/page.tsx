'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { formatSignInError } from '@/lib/login-guard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  const { data: session } = authClient.useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronous lock to prevent concurrent requests on rapid clicks / Enter presses
  const isSubmittingRef = useRef(false);
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    if (session?.user && !hasRedirectedRef.current && !isSubmittingRef.current) {
      hasRedirectedRef.current = true;
      window.location.assign('/dashboard');
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmittingRef.current || loading || hasRedirectedRef.current) {
      return;
    }

    setError(null);

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(formatSignInError(signInError));
        isSubmittingRef.current = false;
        setLoading(false);
        return;
      }

      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        window.location.assign('/dashboard');
      }
    } catch (err: unknown) {
      setError(formatSignInError(err));
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-6">
          <div className="w-8 h-8 rounded bg-[#172033] flex items-center justify-center text-white font-black text-sm">
            P
          </div>
          <span className="font-semibold text-[#172033] tracking-tight text-lg">PortfolioForge</span>
        </Link>
        <h2 className="text-center text-2xl font-bold text-[#172033] tracking-tight">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-[#667085]">
          Or{' '}
          <Link href="/signup" className="font-medium text-[#4F46E5] hover:text-[#4338CA]">
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-[#E7EAF0] rounded-xl sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-5">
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
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
