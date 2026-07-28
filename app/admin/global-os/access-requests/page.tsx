'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { supabase } from '@/lib/supabase';
import {
  CircleCheck as CheckCircle2, Circle as XCircle, Clock, User, Mail, Globe,
  Shield, RefreshCw, ChevronDown, Ticket, CircleAlert as AlertCircle,
  BookOpen, Send, Repeat, CircleCheckBig,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AccessRequest {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string;
  organization_id: string;
  local_role: string;
  requested_admin_role: string;
  public_language: string;
  admin_language: string;
  message: string | null;
  status: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
  approved_by: string | null;
  approved_at: string | null;
  invite_sent_at: string | null;
  invite_resent_at: string | null;
  accepted_at: string | null;
  invite_user_id: string | null;
}

interface AuditEntry {
  id: string;
  action: string;
  performed_by: string | null;
  performed_at: string;
  ip_address: string | null;
  details: Record<string, unknown> | null;
}

type StatusFilter = 'all' | 'pending' | 'approved' | 'invite_sent' | 'accepted' | 'rejected';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDate(d: string | null) {
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
}

function fmtTime(d: string | null) {
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(d));
}

const STATUS_STYLES: Record<string, { cls: string; icon: React.ElementType; label: string }> = {
  pending:     { cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20',        icon: Clock,         label: 'Pending'      },
  approved:    { cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',   icon: CheckCircle2,  label: 'Approved'      },
  invite_sent: { cls: 'bg-sky-500/10 text-sky-400 border-sky-500/20',              icon: Ticket,        label: 'Invite Sent'   },
  invited:     { cls: 'bg-sky-500/10 text-sky-400 border-sky-500/20',              icon: Ticket,        label: 'Invite Sent'   },
  accepted:    { cls: 'bg-teal-500/10 text-teal-400 border-teal-500/20',           icon: CircleCheckBig,label: 'Accepted'      },
  rejected:    { cls: 'bg-rose-500/10 text-rose-400 border-rose-500/20',            icon: XCircle,       label: 'Rejected'      },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg border font-body ${s.cls}`}>
      <Icon className="w-2.5 h-2.5" />
      {s.label}
    </span>
  );
}

// ─── Status timeline ──────────────────────────────────────────────────────────

function StatusTimeline({ req }: { req: AccessRequest }) {
  const steps = [
    { key: 'pending',     label: 'Submitted',  time: req.created_at,     done: true },
    { key: 'approved',    label: 'Approved',   time: req.approved_at,   done: !!req.approved_at || req.status === 'invite_sent' || req.status === 'accepted' },
    { key: 'invite_sent', label: 'Invite Sent', time: req.invite_sent_at, done: !!req.invite_sent_at || req.status === 'invite_sent' || req.status === 'accepted' },
    { key: 'accepted',    label: 'Accepted',   time: req.accepted_at,   done: req.status === 'accepted' },
  ];

  return (
    <div className="flex items-center gap-1 mt-3">
      {steps.map((step, i) => (
        <div key={step.key} className="flex items-center gap-1 flex-1">
          <div className="flex flex-col items-center gap-1 flex-1">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold border ${
              step.done
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : 'bg-white/[0.03] border-white/8 text-white/20'
            }`}>
              {step.done ? <CheckCircle2 className="w-3 h-3" /> : i + 1}
            </div>
            <span className={`text-[8px] font-body ${step.done ? 'text-white/50' : 'text-white/20'}`}>{step.label}</span>
            {step.time && step.done && (
              <span className="text-[7px] text-white/20 font-body">{fmtTime(step.time)}</span>
            )}
          </div>
          {i < steps.length - 1 && (
            <div className={`h-px flex-1 ${step.done ? 'bg-emerald-500/20' : 'bg-white/8'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Audit trail ──────────────────────────────────────────────────────────────

function AuditTrail({ entries, loading }: { entries: AuditEntry[]; loading: boolean }) {
  const ACTION_LABELS: Record<string, { label: string; cls: string }> = {
    approved:     { label: 'Approved',      cls: 'text-emerald-400' },
    invite_sent:  { label: 'Invite sent',   cls: 'text-sky-400' },
    invite_resent: { label: 'Invite resent',  cls: 'text-sky-400' },
    accepted:     { label: 'Accepted',       cls: 'text-teal-400' },
    rejected:     { label: 'Rejected',       cls: 'text-rose-400' },
  };

  if (loading) {
    return <div className="text-[10px] text-white/20 font-body py-2">Loading audit trail…</div>;
  }

  if (entries.length === 0) {
    return <div className="text-[10px] text-white/20 font-body py-2">No audit entries yet.</div>;
  }

  return (
    <div className="space-y-1.5">
      {entries.map(entry => {
        const a = ACTION_LABELS[entry.action] ?? { label: entry.action, cls: 'text-white/40' };
        return (
          <div key={entry.id} className="flex items-start gap-2 text-[10px] font-body">
            <div className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${entry.action === 'rejected' ? 'bg-rose-400' : entry.action === 'accepted' ? 'bg-teal-400' : 'bg-sky-400'}`} />
            <div className="flex-1 min-w-0">
              <span className={a.cls}>{a.label}</span>
              <span className="text-white/20"> · {fmtDate(entry.performed_at)}</span>
              {entry.ip_address && <span className="text-white/15"> · {entry.ip_address}</span>}
              {entry.details?.error ? <span className="text-rose-400/60"> · {String(entry.details.error)}</span> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Request card ─────────────────────────────────────────────────────────────

function RequestCard({
  req,
  onApproveInvite,
  onReject,
  onResendInvite,
  adminId,
}: {
  req: AccessRequest;
  onApproveInvite: (id: string) => Promise<{ ok: boolean; message?: string; alreadyExists?: boolean }>;
  onReject: (id: string, note: string) => Promise<void>;
  onResendInvite: (id: string) => Promise<{ ok: boolean; message?: string }>;
  adminId: string | null;
}) {
  const [expanded, setExpanded]       = useState(false);
  const [acting, setActing]           = useState(false);
  const [rejectNote, setRejectNote]   = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [feedback, setFeedback]       = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditLoading, setAuditLoading]   = useState(false);

  const loadAudit = useCallback(async () => {
    setAuditLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('access_request_audit') as any)
      .select('*')
      .eq('request_id', req.id)
      .order('performed_at', { ascending: false });
    setAuditEntries((data ?? []) as AuditEntry[]);
    setAuditLoading(false);
  }, [req.id]);

  const toggleExpand = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && auditEntries.length === 0) loadAudit();
  };

  const handleApproveInvite = async () => {
    setActing(true);
    setFeedback(null);
    const result = await onApproveInvite(req.id);
    setActing(false);
    if (result.ok) {
      setFeedback({ type: result.alreadyExists ? 'info' : 'success', message: result.message ?? 'Invite sent successfully' });
      loadAudit();
    } else {
      setFeedback({ type: 'error', message: result.message ?? 'Failed to send invite' });
    }
  };

  const handleResend = async () => {
    setActing(true);
    setFeedback(null);
    const result = await onResendInvite(req.id);
    setActing(false);
    if (result.ok) {
      setFeedback({ type: 'success', message: result.message ?? 'Invite resent successfully' });
      loadAudit();
    } else {
      setFeedback({ type: 'error', message: result.message ?? 'Failed to resend invite' });
    }
  };

  const handleReject = async () => {
    if (showRejectInput) {
      setActing(true);
      await onReject(req.id, rejectNote);
      setActing(false);
      setShowRejectInput(false);
    } else {
      setShowRejectInput(true);
      setExpanded(true);
    }
  };

  const canResend = req.status === 'invite_sent' || req.status === 'invited';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className={`rounded-2xl border bg-white/[0.02] overflow-hidden ${
        req.status === 'pending' ? 'border-amber-500/18' :
        req.status === 'approved' ? 'border-emerald-500/15' :
        req.status === 'rejected' ? 'border-rose-500/12' :
        req.status === 'accepted' ? 'border-teal-500/15' :
        'border-sky-500/12'
      }`}
    >
      {/* Header row */}
      <button
        onClick={toggleExpand}
        className="w-full flex items-start gap-4 p-5 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
          <User className="w-5 h-5 text-white/30" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
            <p className="font-heading font-semibold text-white text-sm">{req.full_name}</p>
            <StatusBadge status={req.status} />
          </div>
          <p className="text-white/40 font-body text-xs mb-1">{req.email}</p>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[10px] text-white/25 font-body">{req.country} · {req.organization_id}</span>
            <span className="text-[10px] text-white/18 font-body">{fmtDate(req.created_at)}</span>
          </div>
          {/* Status timeline */}
          <StatusTimeline req={req} />
        </div>
        <ChevronDown className={`w-4 h-4 text-white/20 flex-shrink-0 mt-1 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-4">

              {/* Feedback message */}
              {feedback && (
                <div className={`flex items-start gap-2 p-3 rounded-xl border ${
                  feedback.type === 'success' ? 'bg-emerald-500/8 border-emerald-500/15' :
                  feedback.type === 'info' ? 'bg-sky-500/8 border-sky-500/15' :
                  'bg-rose-500/8 border-rose-500/15'
                }`}>
                  <AlertCircle className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${
                    feedback.type === 'success' ? 'text-emerald-400' :
                    feedback.type === 'info' ? 'text-sky-400' :
                    'text-rose-400'
                  }`} />
                  <p className={`text-xs font-body ${
                    feedback.type === 'success' ? 'text-emerald-300' :
                    feedback.type === 'info' ? 'text-sky-300' :
                    'text-rose-300'
                  }`}>{feedback.message}</p>
                </div>
              )}

              {/* Detail grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { icon: Globe,  label: 'Organisation',    value: req.organization_id },
                  { icon: Shield, label: 'Requested role',  value: req.requested_admin_role },
                  { icon: User,   label: 'Local role',       value: req.local_role },
                  { icon: Globe,  label: 'Public language',  value: req.public_language },
                  { icon: Globe,  label: 'Admin language',   value: req.admin_language },
                  { icon: Mail,   label: 'Email',            value: req.email },
                ].map(item => (
                  <div key={item.label} className="px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                    <p className="text-[10px] text-white/25 font-body mb-0.5 flex items-center gap-1">
                      <item.icon className="w-2.5 h-2.5" />
                      {item.label}
                    </p>
                    <p className="text-xs text-white/70 font-body font-medium">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Timestamps */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Approved',    time: req.approved_at },
                  { label: 'Invite sent',  time: req.invite_sent_at },
                  { label: 'Resent',       time: req.invite_resent_at },
                  { label: 'Accepted',     time: req.accepted_at },
                ].map(ts => (
                  <div key={ts.label} className="px-3 py-2 rounded-xl bg-white/[0.02] border border-white/5">
                    <p className="text-[9px] text-white/20 font-body uppercase tracking-wider">{ts.label}</p>
                    <p className="text-[10px] text-white/45 font-body mt-0.5">{fmtDate(ts.time)}</p>
                  </div>
                ))}
              </div>

              {req.phone && (
                <p className="text-xs text-white/40 font-body">Phone: {req.phone}</p>
              )}

              {req.message && (
                <div className="p-3 rounded-xl bg-white/[0.025] border border-white/6">
                  <p className="text-[10px] text-white/25 font-body mb-1 flex items-center gap-1">
                    <BookOpen className="w-2.5 h-2.5" />
                    Message
                  </p>
                  <p className="text-xs text-white/55 font-body leading-relaxed">{req.message}</p>
                </div>
              )}

              {req.review_note && (
                <div className="p-3 rounded-xl bg-rose-500/6 border border-rose-500/12">
                  <p className="text-[10px] text-rose-400/50 font-body mb-1">Review note</p>
                  <p className="text-xs text-rose-300/70 font-body">{req.review_note}</p>
                </div>
              )}

              {/* Audit trail */}
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <p className="text-[10px] text-white/30 font-body mb-2 flex items-center gap-1.5">
                  <Shield className="w-3 h-3" />
                  Audit trail
                </p>
                <AuditTrail entries={auditEntries} loading={auditLoading} />
              </div>

              {/* Action buttons */}
              {req.status === 'pending' && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleApproveInvite}
                    disabled={acting}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold font-body bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/15 transition-all disabled:opacity-50"
                  >
                    {acting ? <span className="w-3.5 h-3.5 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    Approve &amp; Invite
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={acting}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold font-body bg-rose-500/8 border border-rose-500/15 text-rose-400 hover:bg-rose-500/12 transition-all disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              )}

              {/* Reject note input */}
              {showRejectInput && req.status === 'pending' && (
                <div className="space-y-2">
                  <textarea
                    value={rejectNote}
                    onChange={e => setRejectNote(e.target.value)}
                    placeholder="Reason for rejection (optional)…"
                    rows={2}
                    className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-white/20 font-body focus:outline-none focus:border-rose-500/40 transition-all resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleReject}
                      disabled={acting}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold font-body bg-rose-500/12 border border-rose-500/20 text-rose-400 hover:bg-rose-500/18 transition-all disabled:opacity-50"
                    >
                      {acting ? <span className="w-3 h-3 rounded-full border border-white/30 border-t-white animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                      Confirm rejection
                    </button>
                    <button
                      onClick={() => { setShowRejectInput(false); setRejectNote(''); }}
                      className="px-3 py-2 rounded-xl text-xs text-white/30 hover:text-white/55 font-body transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Resend invite */}
              {canResend && (
                <button
                  onClick={handleResend}
                  disabled={acting}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold font-body bg-sky-500/8 border border-sky-500/15 text-sky-400 hover:bg-sky-500/12 transition-all disabled:opacity-50"
                >
                  {acting ? <span className="w-3.5 h-3.5 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin" /> : <Repeat className="w-3.5 h-3.5" />}
                  Resend Invite
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Page body (super_admin only) ─────────────────────────────────────────────

function ReviewPageBody() {
  const { user, isSuperAdmin } = useAdminAuth();
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<StatusFilter>('pending');

  const load = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase.from('global_access_requests') as any)
      .select('*')
      .order('created_at', { ascending: false });
    setRequests((data ?? []) as AccessRequest[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const callEdgeFunction = async (requestId: string, action: 'approve_invite' | 'resend_invite') => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
    // Fallback: derive from the client
    const url = supabaseUrl
      ? `${supabaseUrl}/functions/v1/approve-and-invite`
      : `${window.location.origin}/functions/v1/approve-and-invite`;

    // Get the current session token for auth
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token ?? '';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
      },
      body: JSON.stringify({
        requestId,
        action,
        adminId: user?.id ?? null,
        adminEmail: user?.email ?? null,
      }),
    });

    const result = await response.json();
    return { ok: response.ok, ...result };
  };

  const approveInvite = async (id: string) => {
    try {
      const result = await callEdgeFunction(id, 'approve_invite');
      if (result.ok) {
        await load(); // Refresh all requests
        return { ok: true, message: result.message ?? 'Approve & invite completed', alreadyExists: result.alreadyExists };
      }
      return { ok: false, message: result.error ?? 'Failed to send invite' };
    } catch {
      return { ok: false, message: 'Network error. Please try again.' };
    }
  };

  const resendInvite = async (id: string) => {
    try {
      const result = await callEdgeFunction(id, 'resend_invite');
      if (result.ok) {
        await load();
        return { ok: true, message: result.message ?? 'Invite resent successfully' };
      }
      return { ok: false, message: result.error ?? 'Failed to resend invite' };
    } catch {
      return { ok: false, message: 'Network error. Please try again.' };
    }
  };

  const reject = async (id: string, note: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('global_access_requests') as any)
      .update({
        status:      'rejected',
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
        review_note: note || null,
      })
      .eq('id', id);

    // Log to audit
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('access_request_audit') as any).insert({
      request_id: id,
      action: 'rejected',
      performed_by: user?.id ?? null,
      details: { note: note || null },
    });

    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected', review_note: note || null } : r));
  };

  // Super admin guard
  if (!isSuperAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="text-center max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-5">
            <Shield className="w-7 h-7 text-rose-400/80" />
          </div>
          <h2 className="font-heading font-bold text-white text-lg mb-2">Super Admin only</h2>
          <p className="text-white/35 font-body text-sm">This page is restricted to super admins.</p>
        </div>
      </div>
    );
  }

  const filtered = filter === 'all' ? requests : requests.filter(r => {
    if (filter === 'invite_sent') return r.status === 'invite_sent' || r.status === 'invited';
    return r.status === filter;
  });

  const counts = {
    all:          requests.length,
    pending:      requests.filter(r => r.status === 'pending').length,
    approved:     requests.filter(r => r.status === 'approved').length,
    invite_sent:  requests.filter(r => r.status === 'invite_sent' || r.status === 'invited').length,
    accepted:     requests.filter(r => r.status === 'accepted').length,
    rejected:     requests.filter(r => r.status === 'rejected').length,
  };

  const FILTERS: { key: StatusFilter; label: string }[] = [
    { key: 'pending',     label: 'Pending'      },
    { key: 'approved',    label: 'Approved'     },
    { key: 'invite_sent', label: 'Invite Sent'  },
    { key: 'accepted',    label: 'Accepted'     },
    { key: 'rejected',    label: 'Rejected'     },
    { key: 'all',         label: 'All'          },
  ];

  return (
    <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-px w-8 bg-ember-500/40" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">Global OS</span>
            </div>
            <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1">
              Access Requests
            </h1>
            <p className="text-white/35 font-body text-sm">
              Review and approve incoming access requests. Clicking &quot;Approve &amp; Invite&quot; automatically sends the Supabase invite and creates the user profile.
            </p>
          </div>
          <button
            onClick={load}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-white/35 border border-white/8 hover:text-white/65 hover:border-white/15 transition-all font-body mt-1 flex-shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Pending alert */}
        {counts.pending > 0 && (
          <div className="flex items-center gap-2.5 mt-4 p-3 rounded-xl bg-amber-500/8 border border-amber-500/18">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <p className="text-xs text-amber-300 font-body">
              <span className="font-semibold">{counts.pending}</span> pending {counts.pending === 1 ? 'request' : 'requests'} awaiting review.
            </p>
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Pending',     count: counts.pending,     cls: 'text-amber-400'   },
          { label: 'Approved',    count: counts.approved,    cls: 'text-emerald-400' },
          { label: 'Invite Sent', count: counts.invite_sent, cls: 'text-sky-400'     },
          { label: 'Accepted',    count: counts.accepted,    cls: 'text-teal-400'    },
          { label: 'Rejected',    count: counts.rejected,    cls: 'text-rose-400'    },
        ].map(s => (
          <div key={s.label} className="p-4 rounded-2xl border border-white/6 bg-white/[0.02]">
            <p className={`font-heading font-bold text-2xl leading-none ${s.cls}`}>{s.count}</p>
            <p className="text-white/25 font-body text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 mb-5 flex-wrap">
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium font-body transition-all border ${
              filter === f.key
                ? 'bg-white/8 text-white border-white/15'
                : 'bg-transparent text-white/35 border-white/6 hover:text-white/60 hover:border-white/12'
            }`}
          >
            {f.label}
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${filter === f.key ? 'bg-white/10 text-white/70' : 'bg-white/5 text-white/20'}`}>
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-5 h-5 rounded-full border-2 border-white/15 border-t-white/50 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/6 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-6 h-6 text-white/12" />
          </div>
          <p className="text-white/25 font-body text-sm">No {filter === 'all' ? '' : filter.replace('_', ' ') + ' '}requests.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map(req => (
              <RequestCard
                key={req.id}
                req={req}
                onApproveInvite={approveInvite}
                onReject={reject}
                onResendInvite={resendInvite}
                adminId={user?.id ?? null}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Automatic flow info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-8 p-5 rounded-2xl border border-emerald-500/10 bg-emerald-500/[0.02]"
      >
        <div className="flex items-start gap-3">
          <CircleCheckBig className="w-4 h-4 text-emerald-400/60 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-emerald-300/70 font-body mb-2">Automatic invite flow</p>
            <ol className="space-y-1 text-[11px] text-emerald-300/50 font-body">
              <li>1. Click &quot;Approve &amp; Invite&quot; — Supabase invite is sent automatically.</li>
              <li>2. User receives the invitation email and sets their password.</li>
              <li>3. User profile is created automatically with the correct organization, role, language, and country.</li>
              <li>4. On first login, the user is redirected to Admin Start.</li>
              <li>5. No manual action in Supabase Dashboard required.</li>
            </ol>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Route ────────────────────────────────────────────────────────────────────

export default function AccessRequestsPage() {
  return (
    <AdminShell>
      <AdminAuthGuard>
        <ReviewPageBody />
      </AdminAuthGuard>
    </AdminShell>
  );
}
