import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, CheckCircle2, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';

interface VerifyEmailPageProps {
  initialToken?: string;
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export const VerifyEmailPage: React.FC<VerifyEmailPageProps> = ({ initialToken = '', onNavigate }) => {
  const { verifyEmail, resendVerification, user } = useAuth();

  const [token, setToken] = useState(initialToken);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendEmail, setResendEmail] = useState(user?.email || '');
  const [resendSuccess, setResendSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (initialToken) {
      handleVerification(initialToken);
    }
  }, [initialToken]);

  const handleVerification = async (verifyToken: string) => {
    if (!verifyToken.trim()) {
      setError('Please provide a verification token.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await verifyEmail(verifyToken.trim());
      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.error || 'Verification failed. The token may have expired.');
      }
    } catch {
      setError('An error occurred during verification.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;

    try {
      const res = await resendVerification(resendEmail.trim());
      if (res.success) {
        setResendSuccess('A fresh verification link has been generated.');
        if (res.demoToken) {
          setToken(res.demoToken);
        }
      }
    } catch {
      setError('Failed to resend token.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="w-full max-w-md relative z-10">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 via-indigo-500/20 to-blue-500/20 rounded-2xl blur-xl opacity-70 pointer-events-none" />

        <div className="relative bg-[#0a0a0f]/90 border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-black/80 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 mb-4 shadow-lg shadow-indigo-500/20">
            {success ? <CheckCircle2 className="w-8 h-8 text-emerald-400" /> : <Mail className="w-7 h-7" />}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] tracking-tight text-white mb-2">
            {success ? 'Email Verified!' : 'Verify Email Address'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mb-6">
            {success
              ? 'Your identity has been confirmed. Full studio and project brief capabilities are now active.'
              : 'Complete your account setup to ensure project deliverable notices reach your mailbox.'}
          </p>

          {success ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 text-left">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>Account verified and authenticated.</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="w-full py-3.5 px-4 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <span>Go to User Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {error && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Verification Token
                </label>
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste verification token"
                  className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white font-mono text-xs placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={() => handleVerification(token)}
                disabled={loading || !token.trim()}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white rounded-lg font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Confirm Email Verification</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Resend Section */}
              <div className="pt-4 border-t border-white/10 text-center">
                <p className="text-xs text-zinc-400 mb-2">Did not receive a token or link expired?</p>
                <form onSubmit={handleResend} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="Enter email to resend"
                    className="flex-1 px-3 py-2 bg-white/[0.03] border border-white/10 rounded-lg text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend</span>
                  </button>
                </form>
                {resendSuccess && (
                  <p className="text-xs text-emerald-400 mt-2">{resendSuccess}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
