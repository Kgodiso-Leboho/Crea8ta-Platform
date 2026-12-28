import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, MailCheck, XCircle } from 'lucide-react';
import { useCre8ta } from '../context/Cre8taContext';
import type { RoutePage } from '../types/cre8ta';

interface VerifyEmailPageProps {
  token: string | null;
  onNavigate: (page: RoutePage) => void;
  onClearToken: () => void;
}

type VerifyStatus = 'idle' | 'verifying' | 'success' | 'error';

export default function VerifyEmailPage({
  token,
  onNavigate,
  onClearToken,
}: VerifyEmailPageProps) {
  const { user, verifyEmail } = useCre8ta();
  const [status, setStatus] = useState<VerifyStatus>(token ? 'verifying' : 'idle');
  const [message, setMessage] = useState<string>(
    token
      ? 'Confirming your verification link...'
      : 'Paste the verification token from your Cre8ta email to confirm your account.'
  );
  const [manualToken, setManualToken] = useState('');
  const attemptedTokenRef = useRef<string | null>(null);

  const runVerification = async (rawToken: string) => {
    const clean = rawToken.trim();
    if (!clean) {
      setStatus('error');
      setMessage('Please enter a valid verification token.');
      return;
    }

    setStatus('verifying');
    setMessage('Confirming your verification link...');

    const result = await verifyEmail(clean);
    if (result.ok) {
      setStatus('success');
      setMessage(result.message || 'Your email address has been verified.');
      onClearToken();
    } else {
      setStatus('error');
      setMessage(result.message || 'This verification link is invalid or has already been used.');
    }
  };

  useEffect(() => {
    if (!token || attemptedTokenRef.current === token) return;
    attemptedTokenRef.current = token;
    void runVerification(token);
  }, [token]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runVerification(manualToken);
  };

  const handleContinue = () => {
    onClearToken();
    if (user) {
      onNavigate(user.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard');
    } else {
      onNavigate('login');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F8] text-[#0C0D10]">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              onClearToken();
              onNavigate('landing');
            }}
            className="cursor-pointer font-display text-2xl font-extrabold tracking-tight text-[#0C0D10]"
          >
            Cre<span className="text-[#EA580C]">8</span>ta<span className="text-[#EA580C]">.</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="cursor-pointer text-sm font-semibold text-[#525866] transition-colors hover:text-[#0C0D10]"
          >
            {user ? 'Back to Workspace' : 'Sign In'}
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            {status === 'verifying' && (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-[#EA580C]">
                <Loader2 className="h-5 w-5 animate-spin" />
              </span>
            )}
            {status === 'success' && (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </span>
            )}
            {status === 'error' && (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-700">
                <XCircle className="h-5 w-5" />
              </span>
            )}
            {status === 'idle' && (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#EA580C]">
                <MailCheck className="h-5 w-5" />
              </span>
            )}

            <div>
              <p className="text-xs font-semibold text-[#EA580C]">Account Security</p>
              <h1 className="font-display text-xl font-bold tracking-tight text-[#0C0D10]">
                {status === 'verifying' && 'Verifying your email'}
                {status === 'success' && 'Email verified'}
                {status === 'error' && 'Verification could not be completed'}
                {status === 'idle' && 'Verify your email'}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#525866]">{message}</p>

          {status === 'success' && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handleContinue}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
              >
                {user ? 'Open Workspace' : 'Continue to Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {(status === 'idle' || status === 'error') && (
            <form onSubmit={handleManualSubmit} className="mt-6 space-y-3">
              <div>
                <label
                  htmlFor="verify-token-input"
                  className="block text-xs font-semibold text-[#0C0D10]"
                >
                  Verification token
                </label>
                <input
                  id="verify-token-input"
                  type="text"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Paste token from your verification email"
                  autoComplete="off"
                  className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 font-mono text-xs text-[#0C0D10] placeholder:font-sans placeholder:text-neutral-400 focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!manualToken.trim()}
                className="w-full cursor-pointer rounded-lg bg-[#0C0D10] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Verify Email
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleContinue}
                  className="cursor-pointer text-xs font-semibold text-[#525866] underline decoration-neutral-300 underline-offset-4 hover:text-[#0C0D10]"
                >
                  {user
                    ? 'Return to workspace to resend link'
                    : 'Sign in to request a new verification email'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
