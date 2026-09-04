import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ProjectEnquiry, AuditLogEntry, User } from '../types/auth';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Users,
  FolderKanban,
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Lock,
  Unlock,
  Sparkles,
  ArrowLeft,
  Filter,
  Clock,
  Laptop
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: string, params?: Record<string, string>) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'enquiries' | 'users' | 'audit'>('enquiries');

  // Enquiries
  const [enquiries, setEnquiries] = useState<ProjectEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [searchEnquiry, setSearchEnquiry] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [editingNotesText, setEditingNotesText] = useState('');

  // Users
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchUser, setSearchUser] = useState('');

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      if (activeTab === 'enquiries') fetchEnquiries();
      if (activeTab === 'users') fetchUsers();
      if (activeTab === 'audit') fetchAuditLogs();
    }
  }, [user, activeTab]);

  const fetchEnquiries = async () => {
    setLoadingEnquiries(true);
    try {
      const res = await fetch('/api/admin/enquiries', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setEnquiries(data.enquiries || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingEnquiries(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch('/api/admin/users', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoadingAudit(true);
    try {
      const res = await fetch('/api/admin/audit-logs', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.auditLogs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAudit(false);
    }
  };

  const updateEnquiryStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchEnquiries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveAdminNotes = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}/notes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ adminNotes: editingNotesText }),
      });
      if (res.ok) {
        setEditingNotesId(null);
        fetchEnquiries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleUserRole = async (targetUser: User) => {
    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    if (!confirm(`Are you sure you want to change ${targetUser.email}'s role to ${newRole.toUpperCase()}?`)) return;
    try {
      const res = await fetch(`/api/admin/users/${targetUser.id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unlockUserAccount = async (targetUser: User) => {
    try {
      const res = await fetch(`/api/admin/users/${targetUser.id}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        alert(`Account unlocked for ${targetUser.email}`);
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="bg-[#0a0a0f] border border-red-500/30 rounded-2xl p-8 max-w-md text-center space-y-4">
          <div className="w-14 h-14 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">Restricted Administration Area</h2>
          <p className="text-xs text-zinc-400">
            This module requires the <span className="text-red-300 font-mono">admin</span> privilege level.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full py-2.5 bg-white text-black font-bold text-xs uppercase tracking-wider rounded-lg cursor-pointer"
          >
            Return to Client Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Filters for enquiries
  const filteredEnquiries = enquiries.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchEnquiry.toLowerCase()) ||
      item.email.toLowerCase().includes(searchEnquiry.toLowerCase()) ||
      item.serviceRequired.toLowerCase().includes(searchEnquiry.toLowerCase()) ||
      item.projectDescription.toLowerCase().includes(searchEnquiry.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filters for users
  const filteredUsers = users.filter((u) => {
    return (
      u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="bg-[#0a0a0f] border border-purple-500/30 rounded-2xl p-6 sm:p-8 backdrop-blur-xl mb-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> WEBCRAFT Studio Master Console
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-white">
              Agency Administration
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Live client enquiries, user accounts management, role assignment, and OWASP audit logs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'enquiries') fetchEnquiries();
                if (activeTab === 'users') fetchUsers();
                if (activeTab === 'audit') fetchAuditLogs();
              }}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-600/30"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 border-t border-white/10 mt-6 pt-4 overflow-x-auto">
          {[
            { id: 'enquiries', label: `Project Enquiries (${enquiries.length})`, icon: FolderKanban },
            { id: 'users', label: `Registered Users (${users.length})`, icon: Users },
            { id: 'audit', label: `Security Audit Logs (${auditLogs.length})`, icon: FileText },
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
                    ? 'bg-purple-600/30 border border-purple-500/50 text-white'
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

      {/* TAB 1: ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-6">
          {/* Filter and Search Bar */}
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchEnquiry}
                onChange={(e) => setSearchEnquiry(e.target.value)}
                placeholder="Search name, email, service..."
                className="w-full pl-9 pr-4 py-2 bg-white/[0.03] border border-white/10 rounded-lg text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-zinc-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-black border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-purple-500"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="in_review">In Review</option>
                <option value="approved">Approved</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {loadingEnquiries ? (
            <div className="py-12 text-center text-zinc-500 text-xs">Loading enquiries...</div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">No project enquiries found.</div>
          ) : (
            <div className="space-y-4">
              {filteredEnquiries.map((enq) => (
                <div key={enq.id} className="bg-[#0a0a0f] border border-white/10 rounded-xl p-6 space-y-4">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-white">{enq.serviceRequired}</span>
                        <span className="text-xs font-mono text-zinc-500">ID: {enq.id}</span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Client: <span className="text-white font-semibold">{enq.name}</span> ({enq.email})
                        {enq.phone && ` • Phone: ${enq.phone}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="text-xs text-zinc-400">Status:</label>
                      <select
                        value={enq.status}
                        onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                        className="px-3 py-1.5 bg-black border border-purple-500/40 rounded-lg text-white text-xs font-bold uppercase focus:outline-none"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="approved">Approved</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-white/[0.02] p-3 rounded-lg border border-white/5 text-xs text-zinc-300">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1 font-semibold">
                      Client Brief Description
                    </div>
                    {enq.projectDescription}
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-zinc-400 font-mono">
                    <span>Budget: <strong className="text-white">{enq.budget}</strong></span>
                    <span>Timeline: <strong className="text-white">{enq.timeline}</strong></span>
                    <span>Received: {new Date(enq.createdAt).toLocaleString()}</span>
                  </div>

                  {/* Admin Notes Section */}
                  <div className="pt-3 border-t border-white/5">
                    {editingNotesId === enq.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={editingNotesText}
                          onChange={(e) => setEditingNotesText(e.target.value)}
                          placeholder="Add internal production notes..."
                          className="w-full p-2 bg-black border border-purple-500/50 rounded text-xs text-white focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => saveAdminNotes(enq.id)}
                            className="px-3 py-1 bg-purple-600 text-white rounded text-xs font-semibold cursor-pointer"
                          >
                            Save Note
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNotesId(null)}
                            className="px-3 py-1 bg-white/10 text-zinc-300 rounded text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-400">
                          <strong>Internal Note:</strong> {enq.adminNotes || 'None'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNotesId(enq.id);
                            setEditingNotesText(enq.adminNotes || '');
                          }}
                          className="text-purple-400 hover:text-purple-300 cursor-pointer font-semibold"
                        >
                          {enq.adminNotes ? 'Edit Note' : '+ Add Note'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REGISTERED USERS */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-4">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                placeholder="Filter users by name or email..."
                className="w-full pl-9 pr-4 py-2 bg-white/[0.03] border border-white/10 rounded-lg text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] border-b border-white/10 text-zinc-400 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Email Status</th>
                  <th className="p-4">2FA Status</th>
                  <th className="p-4">Lockout Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((u) => {
                  const isLocked = u.lockedUntil && new Date(u.lockedUntil) > new Date();
                  return (
                    <tr key={u.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-zinc-500 font-mono text-[11px]">{u.email}</div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            u.role === 'admin'
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : 'bg-zinc-500/20 text-zinc-300 border border-white/10'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4">
                        {u.emailVerified ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="text-amber-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        {u.twoFactorEnabled ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Enabled
                          </span>
                        ) : (
                          <span className="text-zinc-500">Disabled</span>
                        )}
                      </td>
                      <td className="p-4">
                        {isLocked ? (
                          <span className="text-red-400 flex items-center gap-1 font-bold">
                            <Lock className="w-3.5 h-3.5" /> Locked
                          </span>
                        ) : (
                          <span className="text-zinc-500">Active</span>
                        )}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {isLocked && (
                          <button
                            type="button"
                            onClick={() => unlockUserAccount(u)}
                            className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded text-[11px] font-semibold cursor-pointer"
                          >
                            Unlock Account
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleUserRole(u)}
                          className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded text-[11px] font-semibold cursor-pointer"
                        >
                          Switch to {u.role === 'admin' ? 'User' : 'Admin'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <div className="bg-[#0a0a0f] border border-white/10 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.02] border-b border-white/10 text-zinc-400 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Event Type</th>
                  <th className="p-4">Target Email</th>
                  <th className="p-4">IP Address</th>
                  <th className="p-4">Client Agent</th>
                  <th className="p-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {auditLogs.map((log) => {
                  const isFail = log.eventType.includes('FAILED') || log.eventType.includes('LOCKED');
                  return (
                    <tr key={log.id} className="hover:bg-white/[0.01] font-mono text-[11px]">
                      <td className="p-4 text-zinc-400 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isFail
                              ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                              : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          }`}
                        >
                          {log.eventType}
                        </span>
                      </td>
                      <td className="p-4 text-white">{log.userEmail || 'N/A'}</td>
                      <td className="p-4 text-zinc-400">{log.ipAddress}</td>
                      <td className="p-4 text-zinc-500 truncate max-w-xs">{log.userAgent}</td>
                      <td className="p-4 text-zinc-300">{log.details}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
