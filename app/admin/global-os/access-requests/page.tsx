'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminShell from '@/components/admin/AdminShell';
import AdminAuthGuard from '@/components/admin/AdminAuthGuard';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { supabase } from '@/lib/supabase';
import { CircleCheck as CheckCircle2, Circle as XCircle, Clock, User, Mail, Globe, Shield, Copy, Check, RefreshCw, ChevronDown, Ticket, CircleAlert as AlertCircle, BookOpen, Eye } from 'lucide-react';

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
  status: 'pending' | 'approved' | 'rejected' | 'invited';
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
}

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'invited';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDate(d: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d));
}

const STATUS_STYLES: Record<string, { cls: string; icon: React.ElementType; label: string }> = {
  pending:  { cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20',   icon: Clock,         label: 'Pending'  },
  approved: { cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: CheckCircle2, label: 'Approved' },
  rejected: { cls: 'bg-rose-500/10 text-rose-400 border-rose-500/20',      icon: XCircle,       label: 'Rejected' },
  invited:  { cls: 'bg-sky-500/10 text-sky-400 border-sky-500/20',         icon: Ticket,        label: 'Invited'  },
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

// ─── Invite metadata block ────────────────────────────────────────────────────

function InviteMetadata({ req, onCopy }: { req: AccessRequest; onCopy: () => void }) {
  const [copied, setCopied] = useState(false);

  const meta = {
    organization_id: req.organization_id,
    country:         req.country,
    language:        req.admin_language,
    public_language: req.public_language,
    role:            req.requested_admin_role,
    full_name:       req.full_name,
  };

  const json = JSON.stringify(meta, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      onCopy();
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  };

  return (
    <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-emerald-500/15">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <p className="text-xs font-semibold text-emerald-300 font-body">Invite metadata — copy into Supabase dashboard</p>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400/60 hover:text-emerald-400 transition-colors font-body"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="px-4 py-3 text-[11px] font-mono text-emerald-300/80 leading-relaxed overflow-x-auto">
        {json}
      </pre>
      <div className="px-4 py-2.5 border-t border-emerald-500/15">
        <p className="text-[10px] text-emerald-400/40 font-body">
          Paste as <code className="text-emerald-400/60">user_metadata</code> when creating the invite in Supabase Auth → Users → Invite user.
          Then set these values in <code className="text-emerald-400/60">user_profiles</code> after the user accepts.
        </p>
      </div>
    </div>
  );
}

// ─── Request card ─────────────────────────────────────────────────────────────

function RequestCard({
  req,
  onApprove,
  onReject,
  onMarkInvited,
}: {
  req: AccessRequest;
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string, note: string) => Promise<void>;
  onMarkInvited: (id: string) => Promise<void>;
}) {
  const [expanded, setExpanded]   = useState(false);
  const [acting, setActing]       = useState(false);
  const [rejectNote, setRejectNote] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const handleApprove = async () => {
    setActing(true);
    await onApprove(req.id);
    setActing(false);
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

  const handleMarkInvited = async () => {
    setActing(true);
    await onMarkInvited(req.id);
    setActing(false);
  };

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
        'border-sky-500/12'
      }`}
    >
      {/* Header row */}
      <button
        onClick={() => setExpanded(v => !v)}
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

              {/* Detail grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { icon: Globe,  label: 'Organisation', value: req.organization_id },
                  { icon: Shield, label: 'Requested role', value: req.requested_admin_role },
                  { icon: User,   label: 'Local role', value: req.local_role },
                  { icon: Globe,  label: 'Public language', value: req.public_language },
                  { icon: Globe,  label: 'Admin language', value: req.admin_language },
                  { icon: Mail,   label: 'Email', value: req.email },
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

              {/* Approved: show invite metadata */}
              {req.status === 'approved' && (
                <InviteMetadata req={req} onCopy={() => {}} />
              )}

              {/* Action buttons */}
              {req.status === 'pending' && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleApprove}
                    disabled={acting}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold font-body bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/15 transition-all disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve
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

              {/* Mark as invited */}
              {req.status === 'approved' && (
                <button
                  onClick={handleMarkInvited}
                  disabled={acting}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold font-body bg-sky-500/8 border border-sky-500/15 text-sky-400 hover:bg-sky-500/12 transition-all disabled:opacity-50"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Mark as invited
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
  const [requests, setRequests]     = useState<AccessRequest[]>([]);
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState<StatusFilter>('pending');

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

  const approve = async (id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('global_access_requests') as any)
      .update({
        status:      'approved',
        reviewed_by: user?.id ?? null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id);
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved', reviewed_by: user?.id ?? null, reviewed_at: new Date().toISOString() } : r));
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
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected', review_note: note || null } : r));
  };

  const markInvited = async (id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('global_access_requests') as any)
      .update({ status: 'invited' })
      .eq('id', id);
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'invited' } : r));
  };

  // Super admin guard — UI layer (DB already scoped to authenticated)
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

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);
  const counts = {
    all:      requests.length,
    pending:  requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
    invited:  requests.filter(r => r.status === 'invited').length,
  };

  const FILTERS: { key: StatusFilter; label: string }[] = [
    { key: 'pending',  label: 'Pending'  },
    { key: 'approved', label: 'Approved' },
    { key: 'invited',  label: 'Invited'  },
    { key: 'rejected', label: 'Rejected' },
    { key: 'all',      label: 'All'      },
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
              Review and approve incoming access requests for new country admins.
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Pending',  count: counts.pending,  cls: 'text-amber-400'   },
          { label: 'Approved', count: counts.approved, cls: 'text-emerald-400' },
          { label: 'Invited',  count: counts.invited,  cls: 'text-sky-400'     },
          { label: 'Rejected', count: counts.rejected, cls: 'text-rose-400'    },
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
          <p className="text-white/25 font-body text-sm">No {filter === 'all' ? '' : filter + ' '}requests.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map(req => (
              <RequestCard
                key={req.id}
                req={req}
                onApprove={approve}
                onReject={reject}
                onMarkInvited={markInvited}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Manual invite instruction */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-8 p-5 rounded-2xl border border-white/5 bg-white/[0.015]"
      >
        <div className="flex items-start gap-3">
          <Shield className="w-4 h-4 text-white/20 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-white/35 font-body mb-2">Manual invite flow (current)</p>
            <ol className="space-y-1.5 text-[11px] text-white/25 font-body">
              <li>1. Approve the request — metadata block appears.</li>
              <li>2. Go to Supabase Dashboard → Authentication → Users → Invite user.</li>
              <li>3. Enter the email and paste the metadata JSON into <code className="text-white/40">user_metadata</code>.</li>
              <li>4. After the user accepts, update <code className="text-white/40">user_profiles</code> with role, organization_id and language.</li>
              <li>5. Mark request as &quot;Invited&quot; here.</li>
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
