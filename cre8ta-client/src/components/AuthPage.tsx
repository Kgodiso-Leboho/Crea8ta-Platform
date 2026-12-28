import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Briefcase, Camera } from 'lucide-react';
import { useCre8ta } from '../context/Cre8taContext';
import { ASSETS } from '../data/seedData';
import { authApi } from '../lib/apiClient';
import type { RoutePage, UserRole } from '../types/cre8ta';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  onNavigate: (page: RoutePage, options?: { authenticated?: boolean }) => void;
}

export default function AuthPage({ initialMode, onNavigate }: AuthPageProps) {
  const { login, register, enterDemoWorkspace, isLiveBackend } = useCre8ta();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [role, setRole] = useState<UserRole>('creator');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setNotice('');
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setNotice('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        await authApi.forgotPassword(cleanEmail);
        setNotice(`Recovery link prepared for ${cleanEmail}. Check your inbox.`);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to send recovery email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError(role === 'brand' ? 'Enter your brand or company name.' : 'Enter your full name.');
        return;
      }
      setSubmitting(true);
      const result = await register(name, cleanEmail, role, password);
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onNavigate(result.user.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard', {
        authenticated: true,
      });
      return;
    }

    setSubmitting(true);
    const result = await login(cleanEmail, password, role);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onNavigate(result.user.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard', {
      authenticated: true,
    });
  };

  const quickEnter = (targetRole: UserRole) => {
    const demoUser = enterDemoWorkspace(targetRole);
    onNavigate(demoUser.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard', {
      authenticated: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-[1040px]">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#525866] transition-colors hover:text-[#0C0D10]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cre8ta
        </button>

        <div className="mt-6 grid items-stretch gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12">
          <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white lg:col-span-6">
            <div className="h-48 overflow-hidden border-b border-neutral-200 bg-[#F7F7F8] sm:h-64 lg:h-auto lg:flex-1">
              <img
                src={role === 'brand' ? ASSETS.illusWorkflowCollab : ASSETS.illusCreatorMatching}
                alt="Editorial illustration of South African creator-brand collaboration"
                referrerPolicy="no-referrer"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="p-5 sm:p-8">
              <p className="text-xs font-semibold text-[#EA580C]">Cre8ta South Africa</p>
              <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[#0C0D10] sm:text-2xl">
                Direct partnerships between verified creators and brands.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                Manage briefs, pitch campaigns, generate studio-grade copy with AI, and settle
                payouts in ZAR without friction.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:col-span-6">
          <div className="font-display text-2xl font-extrabold tracking-tight text-[#0C0D10] sm:text-[26px]">
            Cre<span className="text-[#EA580C]">8</span>ta<span className="text-[#EA580C]">.</span>
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#0C0D10]">
            {mode === 'login'
              ? 'Sign in to your workspace'
              : mode === 'register'
                ? 'Create your account'
                : 'Reset your password'}
          </h1>
          <p className="mt-1.5 text-sm text-[#525866]">
            {mode === 'login'
              ? 'Access your campaigns, analytics, and payouts.'
              : mode === 'register'
                ? 'Choose your role to tailor your Cre8ta workspace.'
                : 'Enter your account email and we will send recovery instructions.'}
          </p>

          {mode !== 'forgot' && (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('creator')}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-semibold transition-colors duration-150 ${
                  role === 'creator'
                    ? 'border-[#EA580C] bg-[#EA580C]/5 text-[#0C0D10]'
                    : 'border-neutral-200 bg-white text-[#525866] hover:border-neutral-300'
                }`}
              >
                <Camera className={`h-4 w-4 ${role === 'creator' ? 'text-[#EA580C]' : ''}`} />
                Creator
              </button>
              <button
                type="button"
                onClick={() => setRole('brand')}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-semibold transition-colors duration-150 ${
                  role === 'brand'
                    ? 'border-[#EA580C] bg-[#EA580C]/5 text-[#0C0D10]'
                    : 'border-neutral-200 bg-white text-[#525866] hover:border-neutral-300'
                }`}
              >
                <Briefcase className={`h-4 w-4 ${role === 'brand' ? 'text-[#EA580C]' : ''}`} />
                Brand
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#0C0D10]" htmlFor="auth-name">
                  {role === 'brand' ? 'Brand or company name' : 'Full name'}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'brand' ? 'e.g. Solo Collective SA' : 'e.g. Tshepiso Malema'}
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#0C0D10]" htmlFor="auth-email">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.co.za"
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between">
                  <label
                    className="block text-xs font-medium text-[#0C0D10]"
                    htmlFor="auth-password"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setNotice('');
                        setMode('forgot');
                      }}
                      className="cursor-pointer text-xs font-medium text-[#EA580C] hover:text-[#C2410C]"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#0C0D10] placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            {notice && (
              <p role="status" className="rounded-lg bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : mode === 'register'
                    ? 'Creating account...'
                    : 'Sending...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Send Recovery Link'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {!isLiveBackend && (
            <div className="mt-6 border-t border-neutral-200 pt-5">
              <p className="text-xs font-medium text-[#525866]">Instant workspace preview</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => quickEnter('creator')}
                  className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-[#0C0D10]"
                >
                  Demo Creator
                </button>
                <button
                  type="button"
                  onClick={() => quickEnter('brand')}
                  className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-[#0C0D10] transition-colors hover:border-[#0C0D10]"
                >
                  Demo Brand
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 text-center text-xs text-[#525866]">
            {mode === 'login' ? (
              <>
                New to Cre8ta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setNotice('');
                    setMode('register');
                  }}
                  className="cursor-pointer font-semibold text-[#0C0D10] underline underline-offset-4"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setNotice('');
                    setMode('login');
                  }}
                  className="cursor-pointer font-semibold text-[#0C0D10] underline underline-offset-4"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
