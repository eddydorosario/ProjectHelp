'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Radio, TrendingUp, Users, Share2, Download, Zap } from 'lucide-react';
import IdeAdminShell from '@/components/ide/admin/IdeAdminShell';
import { AdminPageHeader, AdminBtn, EMOTION_META } from '@/components/ide/admin/IdeAdminUI';
import {
  loadInteractions, clearInteractions, countBy, topN, isToday, isThisWeek,
  type IdeInteraction,
} from '@/components/ide/admin/ide-analytics';

// ─── Helpers ─────────────────────────────────────────────────
const ACTIVITY_META: Record<string, { label: string; color: string; emoji: string }> = {
  emotion: { label: 'Emotie kiezer', color: '#EC4899', emoji: '🎭' },
  wheel:   { label: 'Gelukswiel',    color: '#FFD700', emoji: '🎡' },
  flip:    { label: 'Flip kaart',    color: '#22D3EE', emoji: '🃏' },
  dice:    { label: 'Dobbelsteeen',  color: '#EF4444', emoji: '🎲' },
};

const CITY_COLORS: Record<string, string> = {
  Amsterdam: '#62acff', Almere: '#22D3EE', 'Den Haag': '#EC4899',
  Eindhoven: '#FFD700', Rotterdam: '#EF4444', Utrecht: '#A78BFA',
};

function pct(val: number, total: number) {
  return total === 0 ? 0 : Math.round((val / total) * 100);
}

// ─── Sub-components ──────────────────────────────────────────

function AnimatedCounter({ value, duration = 1.2 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display.toLocaleString('nl-NL')}</>;
}

function GlowStatCard({ label, value, glow, icon: Icon, sub }: {
  label: string; value: number; glow: string; icon: React.ElementType; sub?: string;
}) {
  return (
    <motion.div
      className="ide-an-stat"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      style={{ '--glow': glow } as React.CSSProperties}
    >
      <div className="ide-an-stat-glow" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${glow}1a 0%, transparent 70%)` }} />
      <div className="ide-an-stat-icon-wrap" style={{ background: `${glow}18`, borderColor: `${glow}33` }}>
        <Icon className="ide-an-stat-icon" style={{ color: glow }} strokeWidth={1.8} />
      </div>
      <div className="ide-an-stat-value"><AnimatedCounter value={value} /></div>
      <div className="ide-an-stat-label">{label}</div>
      {sub && <div className="ide-an-stat-sub">{sub}</div>}
    </motion.div>
  );
}

function HorizontalBar({ label, value, max, color, emoji }: {
  label: string; value: number; max: number; color: string; emoji?: string;
}) {
  const fraction = max === 0 ? 0 : value / max;
  return (
    <div className="ide-an-bar-row">
      <div className="ide-an-bar-label">
        {emoji && <span className="ide-an-bar-emoji">{emoji}</span>}
        <span>{label}</span>
      </div>
      <div className="ide-an-bar-track">
        <motion.div
          className="ide-an-bar-fill"
          style={{ background: `linear-gradient(90deg, ${color}cc, ${color})` }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: fraction }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <span className="ide-an-bar-count" style={{ color }}>{value}</span>
    </div>
  );
}

function DonutChart({ segments, size = 140 }: {
  segments: { value: number; color: string; label: string }[];
  size?: number;
}) {
  const total    = segments.reduce((s, x) => s + x.value, 0);
  const r        = 48;
  const cx       = size / 2;
  const cy       = size / 2;
  const circum   = 2 * Math.PI * r;
  let cumulative = 0;

  return (
    <div className="ide-an-donut-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* track */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(168,196,255,0.06)" strokeWidth={18} />
        {total > 0 && segments.map((seg, i) => {
          const dash   = (seg.value / total) * circum;
          const offset = circum - cumulative * (circum / total);
          cumulative  += seg.value;
          return (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={18}
              strokeDasharray={`${dash} ${circum - dash}`}
              strokeDashoffset={offset}
              strokeLinecap="butt"
              transform={`rotate(-90 ${cx} ${cy})`}
              initial={{ strokeDasharray: `0 ${circum}` }}
              animate={{ strokeDasharray: `${dash} ${circum - dash}` }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              style={{ filter: `drop-shadow(0 0 6px ${seg.color}66)` }}
            />
          );
        })}
        {/* center label */}
        <text x={cx} y={cy - 6} textAnchor="middle" fill="rgba(235,243,255,0.95)" fontSize={22} fontWeight={800} fontFamily="system-ui">
          {total}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="rgba(168,196,255,0.45)" fontSize={9} fontWeight={600} fontFamily="system-ui" letterSpacing={1}>
          TOTAAL
        </text>
      </svg>
    </div>
  );
}

function WeekSparkline({ data, color }: { data: number[]; color: string }) {
  const max    = Math.max(...data, 1);
  const w      = 260;
  const h      = 56;
  const pts    = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - (v / max) * (h - 8);
    return `${x},${y}`;
  });
  const area   = `0,${h} ${pts.join(' ')} ${w},${h}`;

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="ide-an-sparkline">
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <motion.polygon
        points={area}
        fill={`url(#sg-${color.replace('#', '')})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      />
      <motion.polyline
        points={pts.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
      {data.map((v, i) => (
        <circle
          key={i}
          cx={(i / (data.length - 1)) * w}
          cy={h - (v / max) * (h - 8)}
          r={3}
          fill={color}
          opacity={0.8}
        />
      ))}
    </svg>
  );
}

// ─── Time filter ─────────────────────────────────────────────
type TimeRange = 'today' | 'week' | 'all';

// ─── Main page ───────────────────────────────────────────────
export default function AnalyticsPage() {
  const [interactions, setInteractions] = useState<IdeInteraction[]>([]);
  const [range, setRange]   = useState<TimeRange>('week');
  const [live,  setLive]    = useState(false);
  const [tick,  setTick]    = useState(0);

  const reload = useCallback(() => {
    setInteractions(loadInteractions());
    setTick(t => t + 1);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  // Live refresh every 8s when live mode is on
  useEffect(() => {
    if (!live) return;
    const t = setInterval(reload, 8000);
    return () => clearInterval(t);
  }, [live, reload]);

  // Filter by time range
  const filtered = interactions.filter(i => {
    if (range === 'today') return isToday(i.timestamp);
    if (range === 'week')  return isThisWeek(i.timestamp);
    return true;
  });

  const total       = filtered.length;
  const exported    = filtered.filter(i => i.exported).length;
  const shared      = filtered.filter(i => i.shared).length;
  const todayCount  = interactions.filter(i => isToday(i.timestamp)).length;

  // City stats
  const cityCounts = countBy(filtered, i => i.city);
  const topCities  = topN(cityCounts, 6);
  const maxCity    = topCities[0]?.[1] ?? 1;

  // Activity stats
  const actCounts  = countBy(filtered, i => i.activity || 'emotion');
  const topActs    = topN(actCounts, 4);
  const maxAct     = topActs[0]?.[1] ?? 1;

  // Emotion stats
  const emoCount   = countBy(filtered, i => i.emotionKey);
  const topEmos    = topN(emoCount, 7);
  const maxEmo     = topEmos[0]?.[1] ?? 1;

  // Donut segments for emotions
  const donutSegs  = topEmos.map(([key, val]) => ({
    value: val,
    color: EMOTION_META[key]?.glow ?? '#62acff',
    label: EMOTION_META[key]?.label ?? key,
  }));

  // Team stats
  const teamCounts = countBy(filtered, i => i.team || 'Onbekend');
  const topTeams   = topN(teamCounts, 5);
  const maxTeam    = topTeams[0]?.[1] ?? 1;

  // Event stats
  const evCounts   = countBy(filtered.filter(i => i.eventName), i => i.eventName);
  const topEvents  = topN(evCounts, 4);

  // 7-day sparkline (most recent 7 days)
  const sparkData  = Array.from({ length: 7 }, (_, i) => {
    const d   = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds  = d.toISOString().slice(0, 10);
    return interactions.filter(x => x.timestamp.slice(0, 10) === ds).length;
  });

  const topEmo     = topEmos[0];
  const topAct     = topActs[0];

  // Rate vs yesterday
  const yesterday  = interactions.filter(i => {
    const d = new Date(); d.setDate(d.getDate() - 1);
    return i.timestamp.slice(0, 10) === d.toISOString().slice(0, 10);
  }).length;
  const delta = todayCount - yesterday;

  return (
    <IdeAdminShell>
      <div className="ide-adm-page ide-an-page">

        {/* Header */}
        <div className="ide-an-header">
          <div>
            <AdminPageHeader
              title="Analytics"
              sub="IDE Outreach impact & activiteit inzichten"
            />
          </div>
          <div className="ide-an-header-controls">
            {/* Live toggle */}
            <button
              className={`ide-an-live-btn${live ? ' ide-an-live-btn-on' : ''}`}
              onClick={() => setLive(v => !v)}
            >
              <motion.span
                className="ide-an-live-dot"
                animate={live ? { scale: [1, 1.4, 1], opacity: [1, 0.5, 1] } : { scale: 1 }}
                transition={{ duration: 1.2, repeat: live ? Infinity : 0 }}
              />
              {live ? 'Live' : 'Live'}
              <Radio className="w-3.5 h-3.5" />
            </button>

            {/* Time range */}
            <div className="ide-an-range-tabs">
              {(['today', 'week', 'all'] as TimeRange[]).map(r => (
                <button
                  key={r}
                  className={`ide-adm-tab${range === r ? ' ide-adm-tab-active' : ''}`}
                  onClick={() => setRange(r)}
                >
                  {r === 'today' ? 'Vandaag' : r === 'week' ? '7 dagen' : 'Alles'}
                </button>
              ))}
            </div>

            <button className="ide-adm-icon-btn" onClick={reload} title="Verversen">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* KPI cards */}
        <div className="ide-an-kpi-grid">
          <GlowStatCard label="Interacties vandaag"      value={todayCount} glow="#62acff"  icon={Zap}       sub={delta >= 0 ? `+${delta} vs gisteren` : `${delta} vs gisteren`} />
          <GlowStatCard label="Totaal in selectie"        value={total}      glow="#22D3EE"  icon={TrendingUp} />
          <GlowStatCard label="Deelnemers (teams actief)" value={Object.keys(teamCounts).length} glow="#EC4899" icon={Users} />
          <GlowStatCard label="Exports voltooid"          value={exported}   glow="#FFD700"  icon={Download}  sub={`${pct(exported, total)}% van totaal`} />
          <GlowStatCard label="Gedeeld"                   value={shared}     glow="#EF4444"  icon={Share2}    sub={`${pct(shared, total)}% van totaal`} />
        </div>

        {/* 7-day sparkline */}
        <motion.div
          className="ide-adm-card ide-an-spark-card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="ide-an-spark-header">
            <div>
              <h2 className="ide-adm-card-title">7-daagse trend</h2>
              <p className="ide-an-spark-sub">IDE Momenten per dag</p>
            </div>
            <div className="ide-an-spark-total">
              <span className="ide-an-spark-total-num">{sparkData.reduce((a, b) => a + b, 0)}</span>
              <span className="ide-an-spark-total-label">deze week</span>
            </div>
          </div>
          <WeekSparkline data={sparkData} color="#62acff" />
          <div className="ide-an-spark-days">
            {['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'].map(d => (
              <span key={d} className="ide-an-spark-day">{d}</span>
            ))}
          </div>
        </motion.div>

        <div className="ide-an-grid-2">
          {/* City analytics */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
          >
            <h2 className="ide-adm-card-title">Steden</h2>
            <div className="ide-an-bar-list">
              {topCities.length === 0 && <div className="ide-adm-empty">Geen data beschikbaar.</div>}
              {topCities.map(([city, count]) => (
                <HorizontalBar
                  key={city}
                  label={city}
                  value={count}
                  max={maxCity}
                  color={CITY_COLORS[city] ?? '#62acff'}
                />
              ))}
            </div>
          </motion.div>

          {/* Activity breakdown */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.33 }}
          >
            <h2 className="ide-adm-card-title">Activiteiten</h2>
            <div className="ide-an-bar-list">
              {topActs.length === 0 && <div className="ide-adm-empty">Geen data beschikbaar.</div>}
              {topActs.map(([act, count]) => {
                const meta = ACTIVITY_META[act];
                return (
                  <HorizontalBar
                    key={act}
                    label={meta?.label ?? act}
                    value={count}
                    max={maxAct}
                    color={meta?.color ?? '#62acff'}
                    emoji={meta?.emoji}
                  />
                );
              })}
            </div>
            {topAct && (
              <div className="ide-an-top-badge" style={{ borderColor: `${ACTIVITY_META[topAct[0]]?.color ?? '#62acff'}44`, background: `${ACTIVITY_META[topAct[0]]?.color ?? '#62acff'}12`, color: ACTIVITY_META[topAct[0]]?.color ?? '#62acff' }}>
                {ACTIVITY_META[topAct[0]]?.emoji} Populairste: {ACTIVITY_META[topAct[0]]?.label ?? topAct[0]} · {pct(topAct[1], total)}%
              </div>
            )}
          </motion.div>
        </div>

        <div className="ide-an-grid-2">
          {/* Emotion donut + legend */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
          >
            <h2 className="ide-adm-card-title">Emotie verdeling</h2>
            <div className="ide-an-donut-layout">
              <DonutChart segments={donutSegs} size={150} />
              <div className="ide-an-donut-legend">
                {topEmos.map(([key, count]) => {
                  const meta = EMOTION_META[key];
                  return (
                    <div key={key} className="ide-an-legend-row">
                      <div className="ide-an-legend-dot" style={{ background: meta?.glow ?? '#62acff' }} />
                      <span className="ide-an-legend-emoji">{meta?.emoji}</span>
                      <span className="ide-an-legend-label">{meta?.label ?? key}</span>
                      <span className="ide-an-legend-pct" style={{ color: meta?.glow ?? '#62acff' }}>{pct(count, total)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {topEmo && (
              <div className="ide-an-top-badge" style={{ borderColor: `${EMOTION_META[topEmo[0]]?.glow ?? '#62acff'}44`, background: `${EMOTION_META[topEmo[0]]?.glow ?? '#62acff'}12`, color: EMOTION_META[topEmo[0]]?.glow ?? '#62acff' }}>
                {EMOTION_META[topEmo[0]]?.emoji} Meest geselecteerd: {EMOTION_META[topEmo[0]]?.label ?? topEmo[0]} · {topEmo[1]}×
              </div>
            )}
          </motion.div>

          {/* Team analytics */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.43 }}
          >
            <h2 className="ide-adm-card-title">Outreach teams</h2>
            <div className="ide-an-bar-list">
              {topTeams.length === 0 && <div className="ide-adm-empty">Geen data beschikbaar.</div>}
              {topTeams.map(([team, count], i) => {
                const colors = ['#62acff', '#22D3EE', '#EC4899', '#FFD700', '#EF4444'];
                return (
                  <HorizontalBar
                    key={team}
                    label={team}
                    value={count}
                    max={maxTeam}
                    color={colors[i % colors.length]}
                  />
                );
              })}
            </div>
          </motion.div>
        </div>

        <div className="ide-an-grid-2">
          {/* Active events */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48 }}
          >
            <h2 className="ide-adm-card-title">Evenement activiteit</h2>
            {topEvents.length === 0 ? (
              <div className="ide-adm-empty">Geen evenement data beschikbaar.</div>
            ) : (
              <div className="ide-an-event-list">
                {topEvents.map(([ev, count], i) => {
                  const colors = ['#FFD700', '#EF4444', '#EC4899', '#22D3EE'];
                  const c = colors[i % colors.length];
                  return (
                    <div key={ev} className="ide-an-event-row" style={{ borderColor: `${c}33` }}>
                      <div className="ide-an-event-dot" style={{ background: c }} />
                      <span className="ide-an-event-name">{ev}</span>
                      <div className="ide-an-event-bar-track">
                        <motion.div
                          className="ide-an-event-bar-fill"
                          style={{ background: c }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: count / (topEvents[0][1] || 1) }}
                          transition={{ duration: 0.7, delay: 0.1 * i }}
                        />
                      </div>
                      <span className="ide-an-event-count" style={{ color: c }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Export & share stats */}
          <motion.div
            className="ide-adm-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.53 }}
          >
            <h2 className="ide-adm-card-title">Export & delen</h2>
            <div className="ide-an-export-grid">
              {[
                { label: 'IDE Momenten', value: total,    color: '#62acff', icon: '✨' },
                { label: 'Exports',      value: exported, color: '#FFD700', icon: '⬇️' },
                { label: 'Gedeeld',      value: shared,   color: '#22D3EE', icon: '🔗' },
                { label: 'Export rate',  value: pct(exported, total), color: '#EC4899', icon: '📊', suffix: '%' },
              ].map(item => (
                <div key={item.label} className="ide-an-export-card" style={{ borderColor: `${item.color}33`, background: `${item.color}0a` }}>
                  <span className="ide-an-export-icon">{item.icon}</span>
                  <div className="ide-an-export-val" style={{ color: item.color }}>
                    <AnimatedCounter value={item.value} />{item.suffix ?? ''}
                  </div>
                  <div className="ide-an-export-label">{item.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Live event mode */}
        <motion.div
          className={`ide-adm-card ide-an-live-card${live ? ' ide-an-live-card-on' : ''}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.58 }}
        >
          <div className="ide-an-live-header">
            <div className="ide-an-live-title-row">
              <motion.div
                className="ide-an-live-indicator"
                animate={live ? { scale: [1, 1.3, 1], opacity: [1, 0.4, 1] } : {}}
                transition={{ duration: 1.5, repeat: live ? Infinity : 0 }}
              />
              <h2 className="ide-adm-card-title" style={{ margin: 0 }}>
                Live evenement tracking
              </h2>
            </div>
            <button
              className={`ide-an-live-toggle${live ? ' ide-an-live-toggle-on' : ''}`}
              onClick={() => setLive(v => !v)}
            >
              {live ? 'Live actief' : 'Start live'}
            </button>
          </div>

          <AnimatePresence>
            {live && (
              <motion.div
                className="ide-an-live-grid"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35 }}
              >
                {[
                  { label: 'Vandaag actief',      value: todayCount,                              glow: '#62acff' },
                  { label: 'Actieve steden',       value: Object.keys(countBy(interactions.filter(i => isToday(i.timestamp)), x => x.city)).length, glow: '#22D3EE' },
                  { label: 'Meest actief team',    value: topTeams[0]?.[0] ?? '—',                glow: '#EC4899', isText: true },
                  { label: 'Top emotie nu',        value: EMOTION_META[topN(countBy(interactions.filter(i => isToday(i.timestamp)), x => x.emotionKey), 1)[0]?.[0]]?.label ?? '—', glow: '#FFD700', isText: true },
                ].map(item => (
                  <div key={item.label} className="ide-an-live-cell" style={{ borderColor: `${item.glow}33`, background: `${item.glow}0c` }}>
                    <div className="ide-an-live-cell-val" style={{ color: item.glow }}>
                      {item.isText ? item.value : <AnimatedCounter value={item.value as number} />}
                    </div>
                    <div className="ide-an-live-cell-label">{item.label}</div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {!live && (
            <p className="ide-an-live-hint">
              Activeer live tracking om real-time interacties te volgen tijdens evenementen.
            </p>
          )}
        </motion.div>

        {/* Data management */}
        <div className="ide-an-data-row">
          <p className="ide-an-data-note">
            {interactions.length.toLocaleString('nl-NL')} interacties opgeslagen · lokale opslag
          </p>
          <AdminBtn
            variant="ghost"
            onClick={() => { if (confirm('Alle analytics data verwijderen?')) { clearInteractions(); reload(); } }}
          >
            Data wissen
          </AdminBtn>
        </div>

      </div>
    </IdeAdminShell>
  );
}
