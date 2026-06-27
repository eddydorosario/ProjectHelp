'use client';

import Link from 'next/link';
import { ShieldCheck, KeyRound, LogIn, ShieldOff, Crown, Globe, BookOpen, Eye } from 'lucide-react';
import { useAdminAuth, type AdminMode } from '@/hooks/useAdminAuth';
import { useLanguage } from '@/hooks/useLanguage';

const ROLE_ICONS: Record<string, React.ElementType> = {
  super_admin:       Crown,
  country_director:  Globe,
  editor:            BookOpen,
  viewer:            Eye,
};

const ROLE_LABELS: Record<string, string> = {
  super_admin:       'Super Admin',
  country_director:  'Country Director',
  editor:            'Editor',
  viewer:            'Viewer',
};

export default function AdminAuthBadge() {
  const { mode, loading, user, profile } = useAdminAuth();
  const { t } = useLanguage();

  const MODE_CONFIG: Record<AdminMode, {
    label: string;
    sublabel: string;
    icon: React.ElementType;
    dot: string;
    border: string;
    bg: string;
    text: string;
  }> = {
    auth: {
      label: 'Auth mode',
      sublabel: t('auth.sessionRequired'),
      icon: ShieldCheck,
      dot: 'bg-green-400',
      border: 'border-green-500/20',
      bg: 'bg-green-500/[0.05]',
      text: 'text-green-400/80',
    },
    pin: {
      label: 'PIN mode',
      sublabel: t('auth.pinOnlyWarning'),
      icon: KeyRound,
      dot: 'bg-amber-400',
      border: 'border-amber-500/20',
      bg: 'bg-amber-500/[0.05]',
      text: 'text-amber-400/80',
    },
    none: {
      label: t('admin.signIn'),
      sublabel: '',
      icon: ShieldOff,
      dot: 'bg-white/20',
      border: 'border-white/[0.07]',
      bg: 'bg-white/[0.02]',
      text: 'text-white/28',
    },
  };

  if (loading) {
    return (
      <div className="mx-3 mb-3 px-3 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] animate-pulse h-12" />
    );
  }

  const cfg = MODE_CONFIG[mode];
  const Icon = cfg.icon;
  const RoleIcon = profile?.role ? ROLE_ICONS[profile.role] ?? Eye : null;
  const roleLabel = profile?.role ? ROLE_LABELS[profile.role] ?? profile.role : null;

  return (
    <div className={`mx-3 mb-3 px-3 py-2.5 rounded-xl border ${cfg.border} ${cfg.bg}`}>
      {/* Mode line */}
      <div className="flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
        <Icon className={`w-3 h-3 flex-shrink-0 ${cfg.text}`} />
        <span className={`text-[11px] font-semibold font-body ${cfg.text}`}>{cfg.label}</span>
      </div>

      {/* Auth detail */}
      {mode === 'auth' && user ? (
        <div className="mt-1.5 space-y-0.5">
          <p className="text-[10px] text-white/30 font-body truncate leading-snug">{user.email}</p>
          {profile && RoleIcon && roleLabel && (
            <div className="flex items-center gap-1">
              <RoleIcon className="w-2.5 h-2.5 text-white/22 flex-shrink-0" />
              <span className="text-[10px] text-white/28 font-body">{roleLabel}</span>
            </div>
          )}
        </div>
      ) : mode === 'pin' ? (
        <div className="mt-1.5">
          <p className="text-[10px] text-white/25 font-body leading-snug">{cfg.sublabel}</p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 mt-1 text-[10px] text-amber-400/55 hover:text-amber-400/80 font-body transition-colors"
          >
            <LogIn className="w-2.5 h-2.5" />
            {t('auth.loginViaGlobalOs')}
          </Link>
        </div>
      ) : (
        <p className="text-[10px] text-white/20 font-body mt-1 leading-snug">{cfg.sublabel}</p>
      )}
    </div>
  );
}
