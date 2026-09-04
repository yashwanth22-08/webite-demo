import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, ArrowRight, Sparkles, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LoginPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, login2FA } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 2FA Challenge State
  const [is2FAStage, setIs2FAStage] = useState(false);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password, rememberMe);
      if (!res.success) {
        setErrorMessage(res.error || 'Invalid email or password.');
      } else if (res.require2FA && res.challengeToken) {
        setIs2FAStage(true);
        setChallengeToken(res.challengeToken);
      } else {
        if (res.user?.role === 'admin') {
          onNavigate('admin');
        } else {
          onNavigate('dashboard');
        }
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken || !totpCode.trim()) {
      setTwoFactorError('Please enter your verification code.');
      return;
    }

    setTwoFactorLoading(true);
    setTwoFactorError(null);
    try {
      const res = await login2FA(challengeToken, totpCode.trim(), useBackupCode);
      if (res.success) {
        if (res.user?.role === 'admin') {
          onNavigate('admin');
        } else {
          onNavigate('dashboard');
        }
      } else {
        setTwoFactorError(res.error || 'Verification code failed. Please check your app.');
      }
    } catch {
      setTwoFactorError('Verification failed. Please retry.');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const fillQuickAdmin = () => {
    setEmail('admin@webcraft.studio');
    setPassword('Admin@Webcraft2026!');
    setErrorMessage(null);
  };

  const fillQuickClient = () => {
    setEmail('client@webcraft.studio');
    setPassword('Client@Webcraft2026!');
    setErrorMessage(null);
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="w-full max-w-md relative z-10">
        {/* Glow ambient background behind card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-blue-500/20 rounded-2xl blur-xl opacity-70 pointer-events-none" />

        <div className="relative glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/80 border border-white/15">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="relative w-16 h-16 rounded-2xl mx-auto mb-4 p-0.5 glass-card border border-white/20 shadow-xl shadow-indigo-500/25 overflow-hidden">
              <img
                src="/webcraft-logo.png"
                alt="WEBCRAFT Studio"
                className="w-full h-full object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] tracking-tight text-white">
              {is2FAStage ? 'Two-Factor Verification' : 'Welcome to WEBCRAFT'}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400">
              {is2FAStage
                ? 'Enter the 6-digit TOTP code from your authenticator app.'
                : 'Sign in to access your client portal, active projects, and agency dashboard.'}
            </p>
          </div>

          {/* 2FA Challenge View */}
          {is2FAStage ? (
            <form onSubmit={handle2FASubmit} className="space-y-5">
              {twoFactorError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{twoFactorError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                  {useBackupCode ? 'Backup Recovery Code' : '6-Digit Authenticator Code'}
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder={useBackupCode ? 'e.g. ABCD-1234' : '000000'}
                    maxLength={useBackupCode ? 12 : 6}
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-center tracking-[0.25em] font-mono text-lg font-bold"
                  />
                </div>
                <div className="mt-2 flex justify-between items-center text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setUseBackupCode(!useBackupCode);
                      setTotpCode('');
                      setTwoFactorError(null);
                    }}
                    className="text-indigo-400 hover:text-indigo-300 transition-colors underline cursor-pointer"
                  >
                    {useBackupCode ? 'Use 6-digit authenticator code' : 'Lost device? Use backup recovery code'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={twoFactorLoading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {twoFactorLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Confirm & Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIs2FAStage(false);
                  setChallengeToken(null);
                  setTotpCode('');
                }}
                className="w-full py-2 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Back to email and password
              </button>
            </form>
          ) : (
            /* Standard Login Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMessage && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
              )}

              {/* Email field */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Work or Client Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm"
                  />
                </div>
              </div>

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigate('forgot-password')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-11 py-3 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-white/5 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 focus:ring-offset-transparent cursor-pointer"
                  />
                  <span className="text-xs text-zinc-300">Remember session (7 days)</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In to WEBCRAFT</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Sign Up Link */}
              <div className="text-center pt-2">
                <p className="text-xs text-zinc-400">
                  New to WEBCRAFT?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('signup')}
                    className="text-white font-semibold hover:text-indigo-400 transition-colors underline cursor-pointer"
                  >
                    Create a Client Account
                  </button>
                </p>
              </div>

              {/* Demo Helper Box for instant evaluation */}
              <div className="mt-6 pt-5 border-t border-white/10">
                <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Quick-Fill Demo Credentials</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-normal">Click to auto-fill</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={fillQuickAdmin}
                    className="px-3 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-lg text-left transition-colors cursor-pointer group"
                    title="Click to fill: admin@webcraft.studio / Admin@Webcraft2026!"
                  >
                    <div className="text-xs font-bold text-indigo-300 group-hover:text-indigo-200 flex items-center justify-between">
                      <span>Agency Admin</span>
                      <span className="text-[10px] text-indigo-400/70 font-normal">Fill</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 font-mono truncate">
                      admin@webcraft.studio
                    </div>
                    <div className="text-[9px] text-zinc-500 font-mono mt-0.5">
                      Admin@Webcraft2026!
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={fillQuickClient}
                    className="px-3 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-lg text-left transition-colors cursor-pointer group"
                    title="Click to fill: client@webcraft.studio / Client@Webcraft2026!"
                  >
                    <div className="text-xs font-bold text-emerald-400 group-hover:text-emerald-300 flex items-center justify-between">
                      <span>Demo Client</span>
                      <span className="text-[10px] text-emerald-400/70 font-normal">Fill</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 font-mono truncate">
                      client@webcraft.studio
                    </div>
                    <div className="text-[9px] text-zinc-500 font-mono mt-0.5">
                      Client@Webcraft2026!
                    </div>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Security Compliance Guarantee */}
          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80" />
            <span>OWASP-compliant HttpOnly session security</span>
          </div>
        </div>
      </div>
    </div>
  );
};
