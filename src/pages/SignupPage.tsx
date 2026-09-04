import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Lock, Mail, User as UserIcon, ShieldCheck, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SignupPageProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onNavigate }) => {
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ message: string; demoToken?: string } | null>(null);

  // Compute password score & checks
  const checks = {
    length: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
  const passedCount = Object.values(checks).filter(Boolean).length;
  const isMatch = password && confirmPassword ? password === confirmPassword : true;

  let strengthLabel = 'Too Short';
  let strengthColor = 'bg-zinc-600';
  if (password.length >= 8) {
    if (passedCount <= 2) {
      strengthLabel = 'Weak';
      strengthColor = 'bg-orange-500';
    } else if (passedCount <= 4) {
      strengthLabel = 'Good';
      strengthColor = 'bg-yellow-500';
    } else {
      strengthLabel = 'Strong';
      strengthColor = 'bg-emerald-500';
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || name.length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid work or corporate email address.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters in length.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage('Please agree to WEBCRAFT security and service policies to proceed.');
      return;
    }

    setLoading(true);
    try {
      const res = await signup(name.trim(), email.trim(), password);
      if (res.success) {
        setSuccessInfo({
          message: 'Account created successfully! A verification token has been generated.',
          demoToken: res.demoToken,
        });
      } else {
        setErrorMessage(res.error || 'Failed to create account.');
      }
    } catch {
      setErrorMessage('Network error during registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg relative z-10">
        {/* Ambient glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/20 via-indigo-500/20 to-cyan-500/20 rounded-2xl blur-xl opacity-70 pointer-events-none" />

        <div className="relative glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/80 border border-white/15">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="relative w-16 h-16 rounded-2xl mx-auto mb-4 p-0.5 glass-card border border-white/20 shadow-xl shadow-purple-500/25 overflow-hidden">
              <img
                src="/webcraft-logo.png"
                alt="WEBCRAFT Studio"
                className="w-full h-full object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] tracking-tight text-white">
              Create Client Account
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-zinc-400">
              Join WEBCRAFT to collaborate on web development and high-impact video productions.
            </p>
          </div>

          {successInfo ? (
            /* Registration Success Banner */
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Account Ready!</h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Your account has been securely provisioned with bcrypt salt hashing.
                </p>
              </div>

              {successInfo.demoToken && (
                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-left">
                  <div className="text-xs font-semibold text-indigo-300 mb-1 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Email Verification Token Generated:</span>
                  </div>
                  <div className="font-mono text-[11px] text-zinc-300 bg-black/40 p-2 rounded border border-white/5 break-all">
                    {successInfo.demoToken}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('verify-email', { token: successInfo.demoToken! })}
                    className="mt-3 w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Click to Verify Email Now
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="w-full py-3 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                Go Directly to Dashboard
              </button>
            </div>
          ) : (
            /* Registration Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
              )}

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Vance"
                    autoComplete="name"
                    className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    className="w-full pl-10 pr-11 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-sm"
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

                {/* Password Strength Meter */}
                {password.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-400">Password strength:</span>
                      <span className="font-semibold text-zinc-300">{strengthLabel}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strengthColor}`}
                        style={{ width: `${Math.min(100, (passedCount / 5) * 100)}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[10px] text-zinc-400 pt-1">
                      <span className={checks.length ? 'text-emerald-400' : ''}>• 8+ characters</span>
                      <span className={checks.hasUpper && checks.hasLower ? 'text-emerald-400' : ''}>• Mixed case</span>
                      <span className={checks.hasNumber ? 'text-emerald-400' : ''}>• Includes number</span>
                      <span className={checks.hasSpecial ? 'text-emerald-400' : ''}>• Special character</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className={`w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border rounded-lg text-white placeholder-zinc-500 focus:outline-none transition-colors text-sm ${
                      !isMatch
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-white/10 focus:border-indigo-500'
                    }`}
                  />
                </div>
                {!isMatch && (
                  <p className="mt-1 text-[11px] text-red-400">Passwords do not match.</p>
                )}
              </div>

              {/* Terms Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-white/20 bg-white/5 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 focus:ring-offset-transparent cursor-pointer"
                  />
                  <span className="text-xs text-zinc-400 leading-relaxed">
                    I agree to the WEBCRAFT Studio Client Agreement, security terms, and confidential project brief handling.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Create My Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Sign In Link */}
              <div className="text-center pt-3">
                <p className="text-xs text-zinc-400">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="text-white font-semibold hover:text-indigo-400 transition-colors underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* Security Guarantee */}
          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80" />
            <span>Passwords securely salted & hashed with bcrypt (12 rounds)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
