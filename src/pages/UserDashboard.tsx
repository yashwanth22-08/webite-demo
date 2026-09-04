import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ProjectEnquiry, ActiveSession } from '../types/auth';
import {
  User as UserIcon,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Key,
  Smartphone,
  Laptop,
  LogOut,
  FolderGit2,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Copy,
  Download,
  Trash2,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface UserDashboardProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ onNavigate }) => {
  const {
    user,
    logout,
    updateProfile,
    changePassword,
    setup2FA,
    confirm2FA,
    disable2FA,
    getSessions,
    revokeSession,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'profile' | 'security'>('overview');

  // Profile Form
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // 2FA Setup Modal & State
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState<{
    secret?: string;
    qrCodeDataUrl?: string;
    backupCodes?: string[];
  } | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorFeedback, setTwoFactorFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // 2FA Disable State
  const [showDisable2FAModal, setShowDisable2FAModal] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  const [disableLoading, setDisableLoading] = useState(false);

  // Sessions State
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  // Enquiries State
  const [enquiries, setEnquiries] = useState<ProjectEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [showNewBriefModal, setShowNewBriefModal] = useState(false);
  const [briefService, setBriefService] = useState('Website Development');
  const [briefBudget, setBriefBudget] = useState('$5k - $10k');
  const [briefTimeline, setBriefTimeline] = useState('4 - 6 Weeks');
  const [briefDescription, setBriefDescription] = useState('');
  const [briefPhone, setBriefPhone] = useState(user?.phone || '');
  const [submittingBrief, setSubmittingBrief] = useState(false);

  // Load Sessions & Enquiries
  useEffect(() => {
    if (activeTab === 'security') {
      loadSessions();
    }
    if (activeTab === 'overview' || activeTab === 'projects') {
      loadEnquiries();
    }
  }, [activeTab]);

  const loadSessions = async () => {
    setLoadingSessions(true);
    const data = await getSessions();
    setSessions(data);
    setLoadingSessions(false);
  };

  const loadEnquiries = async () => {
    setLoadingEnquiries(true);
    try {
      const res = await fetch('/api/enquiries/my', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setEnquiries(data.enquiries || []);
      }
    } catch (err) {
      console.error('Failed to load enquiries:', err);
    } finally {
      setLoadingEnquiries(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileFeedback(null);
    const res = await updateProfile(profileName, profilePhone);
    if (res.success) {
      setProfileFeedback({ success: true, message: 'Profile updated successfully!' });
    } else {
      setProfileFeedback({ success: false, message: res.error || 'Failed to update profile.' });
    }
    setProfileSaving(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      setPasswordFeedback({ success: false, message: 'New passwords do not match.' });
      return;
    }
    setPasswordSaving(true);
    setPasswordFeedback(null);
    const res = await changePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordFeedback({ success: true, message: 'Password updated! Other sessions invalidated.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } else {
      setPasswordFeedback({ success: false, message: res.error || 'Failed to change password.' });
    }
    setPasswordSaving(false);
  };

  const start2FASetup = async () => {
    setTwoFactorLoading(true);
    const res = await setup2FA();
    if (res.success) {
      setTwoFactorData(res);
      setShow2FAModal(true);
      setTwoFactorFeedback(null);
      setTwoFactorCode('');
    } else {
      alert(res.error || 'Failed to initialize 2FA');
    }
    setTwoFactorLoading(false);
  };

  const confirm2FAHandler = async () => {
    if (!twoFactorCode.trim()) return;
    setTwoFactorLoading(true);
    const res = await confirm2FA(twoFactorCode.trim());
    if (res.success) {
      setShow2FAModal(false);
      setTwoFactorFeedback({ success: true, message: 'Two-Factor Authentication is now active!' });
    } else {
      setTwoFactorFeedback({ success: false, message: res.error || 'Invalid code' });
    }
    setTwoFactorLoading(false);
  };

  const disable2FAHandler = async () => {
    if (!disablePassword) return;
    setDisableLoading(true);
    const res = await disable2FA(disablePassword);
    if (res.success) {
      setShowDisable2FAModal(false);
      setDisablePassword('');
      alert('Two-factor authentication disabled.');
    } else {
      alert(res.error || 'Failed to disable 2FA');
    }
    setDisableLoading(false);
  };

  const handleCreateBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingBrief(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: user?.name || 'Client',
          email: user?.email || '',
          phone: briefPhone,
          serviceRequired: briefService,
          budget: briefBudget,
          timeline: briefTimeline,
          projectDescription: briefDescription,
        }),
      });
      if (res.ok) {
        setShowNewBriefModal(false);
        setBriefDescription('');
        loadEnquiries();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingBrief(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (!confirm('Are you sure you want to terminate this session?')) return;
    const res = await revokeSession(sessionId);
    if (res.success) {
      loadSessions();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Banner Header */}
      <div className="bg-[#0a0a0f] border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-white">
                Client Portal: {user?.name}
              </h1>
              {user?.role === 'admin' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Agency Admin
                </span>
              )}
              {user?.emailVerified ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('verify-email')}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 hover:bg-amber-500/30 cursor-pointer"
                >
                  <ShieldAlert className="w-3 h-3" /> Verify Email Now
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm text-zinc-400">
              Account: <span className="text-white font-mono">{user?.email}</span> • Member since{' '}
              {user ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-purple-600/30 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Admin Studio</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                onNavigate('home');
              }}
              className="px-4 py-2.5 bg-white/[0.05] hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 text-zinc-300 hover:text-red-300 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex gap-2 border-t border-white/10 mt-8 pt-4 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: FolderGit2 },
            { id: 'projects', label: 'My Project Briefs', icon: PlusCircle },
            { id: 'profile', label: 'Profile Details', icon: UserIcon },
            { id: 'security', label: 'Security & 2FA', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-indigo-600/30 border border-indigo-500/50 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-5">
              <div className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Account Role</div>
              <div className="text-xl font-bold text-white uppercase">{user?.role}</div>
              <div className="text-xs text-zinc-500 mt-2">Full access to WEBCRAFT creative specs</div>
            </div>

            <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-5">
              <div className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Project Briefs</div>
              <div className="text-xl font-bold text-white">{enquiries.length} Submitted</div>
              <div className="text-xs text-zinc-500 mt-2">Websites & Video Productions</div>
            </div>

            <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-5">
              <div className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Two-Factor Auth</div>
              <div className={`text-xl font-bold ${user?.twoFactorEnabled ? 'text-emerald-400' : 'text-amber-400'}`}>
                {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </div>
              <div className="text-xs text-zinc-500 mt-2">
                {user?.twoFactorEnabled ? 'TOTP Authenticator Active' : 'Setup in Security Tab'}
              </div>
            </div>

            <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-5">
              <div className="text-xs text-zinc-400 uppercase tracking-wider mb-1">Session Protocol</div>
              <div className="text-xl font-bold text-indigo-400">HttpOnly AES</div>
              <div className="text-xs text-zinc-500 mt-2">Auto-expires after inactivity</div>
            </div>
          </div>

          {/* Recent Briefs section */}
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Submitted Creative Briefs</h3>
                <p className="text-xs text-zinc-400">Track milestones, scope reviews, and delivery schedules</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewBriefModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit New Brief</span>
              </button>
            </div>

            {enquiries.length === 0 ? (
              <div className="py-12 text-center text-zinc-500">
                <FolderGit2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p className="text-sm">You haven't submitted any project briefs yet.</p>
                <button
                  type="button"
                  onClick={() => setShowNewBriefModal(true)}
                  className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline cursor-pointer"
                >
                  Start a new website or video project brief now
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {enquiries.map((brief) => (
                  <div
                    key={brief.id}
                    className="p-4 bg-white/[0.02] border border-white/10 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-indigo-500/30 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{brief.serviceRequired}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            brief.status === 'new'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              : brief.status === 'in_review'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : brief.status === 'in_progress'
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {brief.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-1">{brief.projectDescription}</p>
                      <div className="flex gap-4 text-[11px] text-zinc-500 font-mono">
                        <span>Budget: {brief.budget}</span>
                        <span>Timeline: {brief.timeline}</span>
                        <span>Created: {new Date(brief.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {brief.adminNotes && (
                      <div className="p-2.5 bg-indigo-950/40 border border-indigo-500/20 rounded-lg text-xs text-indigo-300 max-w-sm">
                        <span className="font-semibold text-white">Agency Note:</span> {brief.adminNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MY PROJECT BRIEFS */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Project Pipeline</h2>
                <p className="text-xs text-zinc-400">All submissions for web development and video productions</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewBriefModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Project Brief</span>
              </button>
            </div>

            <div className="space-y-4">
              {enquiries.map((brief) => (
                <div key={brief.id} className="p-5 bg-white/[0.02] border border-white/10 rounded-xl space-y-3">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <span className="text-base font-bold text-white">{brief.serviceRequired}</span>
                      <p className="text-xs text-zinc-400">ID: {brief.id}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Status: {brief.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-300 bg-black/40 p-3 rounded-lg border border-white/5">
                    {brief.projectDescription}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-zinc-400 pt-2 border-t border-white/5">
                    <div><span className="text-zinc-500">Budget:</span> {brief.budget}</div>
                    <div><span className="text-zinc-500">Timeline:</span> {brief.timeline}</div>
                    <div><span className="text-zinc-500">Contact:</span> {brief.email}</div>
                    <div><span className="text-zinc-500">Phone:</span> {brief.phone || 'N/A'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE DETAILS */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl bg-[#0a0a0f] border border-white/10 rounded-xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white mb-1">Profile & Contact Information</h2>
          <p className="text-xs text-zinc-400 mb-6">Manage how you are identified across WEBCRAFT project communications.</p>

          {profileFeedback && (
            <div
              className={`p-3.5 rounded-lg mb-6 text-xs flex items-center gap-2 ${
                profileFeedback.success
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border border-red-500/30 text-red-300'
              }`}
            >
              {profileFeedback.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{profileFeedback.message}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Email Address (Primary Identity)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 bg-white/[0.01] border border-white/5 rounded-lg text-zinc-500 text-sm cursor-not-allowed"
              />
              <p className="mt-1 text-[11px] text-zinc-500">Contact studio support to request an email change.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Phone Number (Production Notifications)
              </label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="mt-4 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {profileSaving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: SECURITY & 2FA */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Two-Factor Authentication Card */}
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white">Two-Factor Authentication (TOTP)</h3>
                  {user?.twoFactorEnabled ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Active
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-500/20 text-zinc-400 border border-white/10">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Add an extra layer of defense using Google Authenticator, 1Password, or Authy.
                </p>
              </div>

              {user?.twoFactorEnabled ? (
                <button
                  type="button"
                  onClick={() => setShowDisable2FAModal(true)}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Disable 2FA
                </button>
              ) : (
                <button
                  type="button"
                  onClick={start2FASetup}
                  disabled={twoFactorLoading}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Configure 2FA</span>
                </button>
              )}
            </div>

            {twoFactorFeedback && (
              <div
                className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                  twoFactorFeedback.success ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'
                }`}
              >
                {twoFactorFeedback.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{twoFactorFeedback.message}</span>
              </div>
            )}
          </div>

          {/* Change Password Card */}
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-1">Update Account Password</h3>
            <p className="text-xs text-zinc-400 mb-5">
              Updating your password will immediately invalidate all other active browser sessions.
            </p>

            {passwordFeedback && (
              <div
                className={`p-3.5 rounded-lg mb-4 text-xs flex items-center gap-2 ${
                  passwordFeedback.success
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/10 border border-red-500/30 text-red-300'
                }`}
              >
                {passwordFeedback.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{passwordFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={passwordSaving}
                className="px-6 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                {passwordSaving ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>

          {/* Active Sessions Card */}
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Active Device Sessions</h3>
                <p className="text-xs text-zinc-400">
                  Signed-in devices secured with HttpOnly cookies and automatic inactivity expiry.
                </p>
              </div>
              <button
                type="button"
                onClick={loadSessions}
                className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                Refresh List
              </button>
            </div>

            {loadingSessions ? (
              <div className="py-6 text-center text-zinc-500 text-xs">Loading active sessions...</div>
            ) : (
              <div className="space-y-3">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="p-4 bg-white/[0.02] border border-white/10 rounded-xl flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <Laptop className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white line-clamp-1 max-w-xs sm:max-w-md">
                            {sess.userAgent}
                          </span>
                          {sess.isCurrent && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              Current Device
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 flex gap-3 mt-1">
                          <span>IP: {sess.ipAddress}</span>
                          <span>Last active: {new Date(sess.lastActiveAt).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {!sess.isCurrent && (
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(sess.id)}
                        className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Terminate session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: 2FA SETUP */}
      {show2FAModal && twoFactorData && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0f] border border-white/10 rounded-2xl max-w-md w-full p-6 space-y-5">
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto mb-3">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Scan Authenticator QR Code</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Scan with Google Authenticator, Authy, or 1Password.
              </p>
            </div>

            {/* QR Image */}
            {twoFactorData.qrCodeDataUrl && (
              <div className="bg-white p-3 rounded-xl w-48 h-48 mx-auto flex items-center justify-center shadow-lg">
                <img src={twoFactorData.qrCodeDataUrl} alt="2FA QR Code" className="w-full h-full" />
              </div>
            )}

            {/* Secret key */}
            <div className="bg-white/[0.03] p-2.5 rounded-lg border border-white/10 text-center">
              <div className="text-[10px] uppercase text-zinc-500 font-semibold mb-1">Manual Entry Secret</div>
              <div className="font-mono text-xs text-indigo-300 font-bold tracking-widest flex items-center justify-center gap-2">
                <span>{twoFactorData.secret}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(twoFactorData.secret || '')}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Backup Codes */}
            {twoFactorData.backupCodes && (
              <div className="bg-white/[0.02] p-3 rounded-lg border border-white/10">
                <div className="flex justify-between items-center mb-2 text-xs">
                  <span className="font-semibold text-zinc-300">Backup Recovery Codes</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(twoFactorData.backupCodes?.join('\n') || '')}
                    className="text-[11px] text-indigo-400 hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy All
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] text-zinc-400">
                  {twoFactorData.backupCodes.map((code, idx) => (
                    <span key={idx} className="bg-black/40 px-2 py-1 rounded border border-white/5">
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Verification code input */}
            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
                Verify 6-Digit Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="000000"
                className="w-full text-center tracking-[0.3em] font-mono text-lg font-bold py-2.5 bg-white/[0.05] border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShow2FAModal(false)}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm2FAHandler}
                disabled={twoFactorLoading || twoFactorCode.length < 6}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer disabled:opacity-50"
              >
                {twoFactorLoading ? 'Verifying...' : 'Activate 2FA'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DISABLE 2FA */}
      {showDisable2FAModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0f] border border-white/10 rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Confirm Disabling 2FA</h3>
            <p className="text-xs text-zinc-400">
              Please re-enter your account password to confirm removal of two-factor authentication.
            </p>
            <input
              type="password"
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              placeholder="Account Password"
              className="w-full px-3.5 py-2.5 bg-white/[0.05] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDisable2FAModal(false)}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs font-bold uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={disable2FAHandler}
                disabled={disableLoading || !disablePassword}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold uppercase cursor-pointer disabled:opacity-50"
              >
                {disableLoading ? 'Processing...' : 'Disable'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SUBMIT NEW PROJECT BRIEF */}
      {showNewBriefModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0f] border border-white/10 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-white">Submit New Creative Brief</h3>
              <button
                type="button"
                onClick={() => setShowNewBriefModal(false)}
                className="text-zinc-500 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBrief} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
                  Core Service Required
                </label>
                <select
                  value={briefService}
                  onChange={(e) => setBriefService(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="Website Development">Website Development (React / Next.js / WebGL)</option>
                  <option value="Professional Video Editing">Professional Video Editing & Motion Design</option>
                  <option value="Full Digital Experience (Web + Video)">Full Digital Suite (Web + Video Combined)</option>
                  <option value="Brand Identity & Interactive Design">Brand Identity & Interactive Design</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
                    Target Budget
                  </label>
                  <select
                    value={briefBudget}
                    onChange={(e) => setBriefBudget(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="$3k - $5k">$3k - $5k</option>
                    <option value="$5k - $10k">$5k - $10k</option>
                    <option value="$10k - $25k">$10k - $25k</option>
                    <option value="$25k+">$25k+ Enterprise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
                    Timeline
                  </label>
                  <select
                    value={briefTimeline}
                    onChange={(e) => setBriefTimeline(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Rush (1 - 2 Weeks)">Rush (1 - 2 Weeks)</option>
                    <option value="4 - 6 Weeks">4 - 6 Weeks</option>
                    <option value="2 - 3 Months">2 - 3 Months</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
                  Direct Contact Phone
                </label>
                <input
                  type="tel"
                  value={briefPhone}
                  onChange={(e) => setBriefPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1.5">
                  Project Brief & Objectives
                </label>
                <textarea
                  required
                  rows={4}
                  value={briefDescription}
                  onChange={(e) => setBriefDescription(e.target.value)}
                  placeholder="Outline your brand vision, key deliverables, references, and timeline constraints..."
                  className="w-full px-3.5 py-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewBriefModal(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBrief}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submittingBrief ? 'Submitting...' : 'Submit Brief'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
