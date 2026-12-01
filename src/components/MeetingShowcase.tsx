import { useEffect, useMemo, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileAudio,
  FileText,
  Pause,
  Play,
  ShieldAlert,
  UserCheck,
  UserX,
  Volume2,
} from 'lucide-react';
import type { MeetingItem, PortfolioData } from '../types';
import { FadeUp, SpotlightCard, StatusBadge, cn } from './ui/Effects';

const CASE_BADGES: Record<string, { label: string; tone: 'sky' | 'amber' | 'emerald' | 'rose' }> = {
  audio_mixed_missing_due: { label: '音频 · 缺截止日', tone: 'amber' },
  audio_missing_owner_and_due: { label: '音频 · 缺人缺日期', tone: 'amber' },
  standard_complete: { label: '标准完整闭环', tone: 'emerald' },
  missing_decision_and_fields: { label: '纯发散 · 无决策', tone: 'sky' },
  vague_due_date: { label: '模糊截止日拦截', tone: 'amber' },
  overdue_and_due_soon: { label: '逾期 + 当日预警', tone: 'rose' },
};

export function MeetingShowcase({
  data,
  isDark,
}: {
  data: PortfolioData['meeting'];
  isDark: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>(data.items[0]?.meeting_id || 'mtg-001');
  const [activeQuote, setActiveQuote] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [curTime, setCurTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [patchedTasks, setPatchedTasks] = useState<
    Record<string, { owner?: string; due_date?: string }>
  >({});

  const waveContainerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WaveSurfer | null>(null);

  const meeting: MeetingItem = useMemo(
    () => data.items.find((m) => m.meeting_id === selectedId) || data.items[0],
    [data.items, selectedId],
  );

  // Initialize WaveSurfer whenever an audio meeting is selected
  useEffect(() => {
    setIsPlaying(false);
    setCurTime(0);
    setDuration(0);
    setActiveQuote('');

    if (wsRef.current) {
      wsRef.current.destroy();
      wsRef.current = null;
    }

    if (!meeting.audio_url || !waveContainerRef.current) return;

    const ws = WaveSurfer.create({
      container: waveContainerRef.current,
      waveColor: isDark ? 'rgba(212, 175, 55, 0.35)' : 'rgba(154, 116, 50, 0.32)',
      progressColor: '#d4af37',
      cursorColor: '#f3d98b',
      barWidth: 3,
      barGap: 2,
      barRadius: 3,
      height: 78,
      normalize: true,
      url: meeting.audio_url,
    });

    ws.on('ready', () => setDuration(ws.getDuration()));
    ws.on('timeupdate', (t) => setCurTime(t));
    ws.on('play', () => setIsPlaying(true));
    ws.on('pause', () => setIsPlaying(false));
    ws.on('finish', () => setIsPlaying(false));

    wsRef.current = ws;
    return () => {
      ws.destroy();
      wsRef.current = null;
    };
  }, [meeting.meeting_id, meeting.audio_url, isDark]);

  const jumpToEvidence = (quote: string, timeS?: number) => {
    setActiveQuote(quote);
    if (wsRef.current && typeof timeS === 'number' && duration > 0) {
      const clamped = Math.min(Math.max(0, timeS), Math.max(0, duration - 0.5));
      wsRef.current.setTime(clamped);
      wsRef.current.play();
    }
  };

  const transcriptLines = useMemo(
    () => meeting.transcript.split('\n').filter((l) => l.trim().length > 0),
    [meeting.transcript],
  );

  const decisions = meeting.extracted.decisions || [];
  const actions = meeting.extracted.action_items || [];

  const missingOwnerCount = actions.filter((a) => {
    const owner = patchedTasks[a.id]?.owner || a.owner;
    return owner.includes('[缺失');
  }).length;
  const missingDueCount = actions.filter((a) => {
    const due = patchedTasks[a.id]?.due_date || a.due_date;
    return !due;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <FadeUp>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="sky">
                PROJECT 03 · {meeting.extraction_mode === 'verified_live' ? 'P0 VERIFIED' : 'P0 开发预览（模拟语料 + 真实 WAV）'}
              </StatusBadge>
              <StatusBadge tone="amber">严禁 AI 编造负责人 / 截止日 / 虚假决策</StatusBadge>
            </div>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold">
              MeetingFlow-AI · WaveSurfer 声纹溯源 & 缺失项警报雷达
            </h2>
          </div>

          <div className="flex gap-2 font-mono-code text-xs">
            <StatusBadge tone={missingOwnerCount > 0 ? 'amber' : 'emerald'}>
              缺负责人：{missingOwnerCount}
            </StatusBadge>
            <StatusBadge tone={missingDueCount > 0 ? 'amber' : 'emerald'}>
              缺截止日：{missingDueCount}
            </StatusBadge>
          </div>
        </div>
      </FadeUp>

      {/* Main Layout */}
      <FadeUp delay={0.08}>
        <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
          {/* Left: 6 Meetings Selector */}
          <SpotlightCard className="flex h-[650px] flex-col p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold">
              <span>6 场珠宝业务模拟会议</span>
              <span className="font-mono-code text-[var(--text-secondary)]">2 Audio · 4 Text</span>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {data.items.map((m) => {
                const active = m.meeting_id === meeting.meeting_id;
                const badge = CASE_BADGES[m.case_type] || { label: m.case_type, tone: 'sky' as const };
                return (
                  <button
                    key={m.meeting_id}
                    onClick={() => setSelectedId(m.meeting_id)}
                    className={cn(
                      'w-full rounded-xl border p-3 text-left transition cursor-pointer',
                      active
                        ? 'border-[#d4af37] bg-amber-500/10'
                        : 'border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] hover:border-[var(--surface-border)]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-semibold">
                        {m.input_type === 'audio' ? (
                          <FileAudio className="h-3.5 w-3.5 text-[#d4af37]" />
                        ) : (
                          <FileText className="h-3.5 w-3.5 text-sky-400" />
                        )}
                        {m.meeting_id}
                      </span>
                      <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                    </div>
                    <div className="mt-1.5 text-xs font-semibold leading-snug">{m.title}</div>
                    <div className="mt-1 text-[10px] text-[var(--text-secondary)]">
                      {m.meeting_date} · 参会：{m.participants.join('、')}
                    </div>
                  </button>
                );
              })}
            </div>
          </SpotlightCard>

          {/* Right: WaveSurfer + Transcript + Missing-Field Radar */}
          <div className="space-y-5">
            {/* Audio WaveSurfer Card (or Text Mode Banner) */}
            <SpotlightCard className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif-display text-2xl font-semibold">{meeting.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {meeting.extracted.summary}
                  </p>
                </div>
                <StatusBadge tone={meeting.input_type === 'audio' ? 'gold' : 'sky'}>
                  {meeting.input_type === 'audio' ? '真实 WAV 声纹输入' : '会议文本直输'}
                </StatusBadge>
              </div>

              {meeting.audio_url ? (
                <div className="mt-4 rounded-2xl border border-[var(--surface-border)] bg-black/25 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => wsRef.current?.playPause()}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#d4af37] text-zinc-950 shadow transition hover:brightness-110 cursor-pointer"
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                      </button>
                      <span className="font-medium">WaveSurfer.js 声纹波形</span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        点击下方任意决策或任务即可跳转对应原声
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-mono-code text-[11px] text-[#f3d98b]">
                      <Volume2 className="h-3.5 w-3.5" />
                      {curTime.toFixed(1)}s / {duration.toFixed(1)}s
                    </div>
                  </div>
                  <div ref={waveContainerRef} className="w-full" />
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-sky-500/25 bg-sky-500/5 px-4 py-2.5 text-xs text-sky-300">
                  当前样本为会议文本输入模式：点击右侧任意决策或任务卡片，左侧原文立即定位并高亮支撑语句。
                </div>
              )}
            </SpotlightCard>

            {/* Split: Transcript Evidence vs Decisions & Action Radar */}
            <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
              {/* Transcript Timeline */}
              <SpotlightCard className="p-5">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                  <span>会议原文 / 参考转写（证据溯源）</span>
                  <span className="font-mono-code text-[10px] text-[var(--text-secondary)]">
                    {transcriptLines.length} 段发言
                  </span>
                </div>
                <div className="space-y-2.5 text-xs leading-relaxed">
                  {transcriptLines.map((line, i) => {
                    const hit =
                      activeQuote.length > 0 &&
                      (line.includes(activeQuote) || activeQuote.includes(line.slice(0, 12)));
                    return (
                      <div
                        key={i}
                        className={cn(
                          'rounded-xl border p-3 transition-all',
                          hit
                            ? 'border-[#d4af37] bg-amber-500/15 shadow-[0_0_18px_rgba(212,175,55,0.2)]'
                            : 'border-[var(--surface-border-muted)] bg-[var(--surface-subtle)]',
                        )}
                      >
                        {line}
                      </div>
                    );
                  })}
                </div>
              </SpotlightCard>

              {/* Decisions + Action Items Missing-Field Radar */}
              <SpotlightCard className="space-y-5 p-5">
                {/* Formal Decisions */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between text-xs font-semibold">
                    <span>正式拍板决策（严禁把讨论写成决策）</span>
                    <StatusBadge tone={decisions.length ? 'emerald' : 'amber'}>
                      {decisions.length ? `${decisions.length} 项决策` : 'MISSING_DECISION'}
                    </StatusBadge>
                  </div>

                  {decisions.length === 0 ? (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div>
                        <div className="font-semibold text-amber-300">
                          本次会议无正式决策（已触发防幻觉空值护栏）
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                          原文明确表示“先不拍板 / 下次评审再定”，系统输出空决策并打标 <code className="font-mono-code">MISSING_DECISION</code>。
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {decisions.map((d, idx) => (
                        <button
                          key={idx}
                          onClick={() => jumpToEvidence(d.evidence_quote, d.time_s)}
                          className="w-full rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-left text-xs transition hover:border-emerald-400 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 font-semibold text-emerald-300">
                            <span className="inline-flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5" /> {d.decision}
                            </span>
                            {typeof d.time_s === 'number' && (
                              <span className="font-mono-code text-[10px]">▶ {d.time_s}s</span>
                            )}
                          </div>
                          <div className="mt-1 text-[11px] text-[var(--text-secondary)]">
                            原文依据：「{d.evidence_quote}」
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Items & Missing Radar */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between text-xs font-semibold">
                    <span>待办任务与缺失项雷达（支持原地人工认领）</span>
                    <span className="font-mono-code text-[10px] text-[var(--text-secondary)]">
                      {actions.length} 项任务
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {actions.map((act) => {
                      const patch = patchedTasks[act.id] || {};
                      const owner = patch.owner || act.owner;
                      const dueDisplay = patch.due_date || act.due_text;
                      const isMissingOwner = owner.includes('[缺失');
                      const isMissingDue = !patch.due_date && !act.due_date;

                      return (
                        <div
                          key={act.id}
                          onClick={() => jumpToEvidence(act.evidence_quote, act.time_s)}
                          className={cn(
                            'rounded-xl border p-3.5 text-xs transition cursor-pointer',
                            act.overdue
                              ? 'border-rose-500/45 bg-rose-500/8'
                              : isMissingOwner || isMissingDue
                                ? 'border-amber-500/40 bg-amber-500/8'
                                : 'border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] hover:border-[var(--surface-border)]',
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-semibold">{act.task}</div>
                            <div className="flex shrink-0 items-center gap-1">
                              {act.overdue && <StatusBadge tone="rose" pulse>已逾期</StatusBadge>}
                              {act.due_soon && <StatusBadge tone="amber" pulse>今日到期</StatusBadge>}
                              <StatusBadge tone="zinc">{act.priority}优</StatusBadge>
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px]">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 font-medium',
                                isMissingOwner ? 'text-amber-400' : 'text-emerald-400',
                              )}
                            >
                              {isMissingOwner ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                              {owner}
                            </span>

                            <span
                              className={cn(
                                'inline-flex items-center gap-1 font-mono-code',
                                isMissingDue
                                  ? 'text-amber-400'
                                  : act.overdue
                                    ? 'text-rose-400'
                                    : 'text-[var(--text-secondary)]',
                              )}
                            >
                              <Clock className="h-3.5 w-3.5" />
                              {dueDisplay}
                            </span>

                            {typeof act.time_s === 'number' && (
                              <span className="font-mono-code text-[#d4af37]">▶ {act.time_s}s 原声</span>
                            )}
                          </div>

                          {/* One-click human patch demo for missing fields */}
                          {(isMissingOwner || isMissingDue) && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-amber-500/20 pt-2"
                            >
                              <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                                <AlertCircle className="h-3 w-3" /> 需人工补全：
                              </span>
                              {isMissingOwner && (
                                <button
                                  onClick={() =>
                                    setPatchedTasks((prev) => ({
                                      ...prev,
                                      [act.id]: { ...prev[act.id], owner: meeting.participants[0] || '林琳' },
                                    }))
                                  }
                                  className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/35 cursor-pointer"
                                >
                                  + 指派给 {meeting.participants[0] || '林琳'}
                                </button>
                              )}
                              {isMissingDue && (
                                <button
                                  onClick={() =>
                                    setPatchedTasks((prev) => ({
                                      ...prev,
                                      [act.id]: { ...prev[act.id], due_date: '2026-12-05 (人工补录)' },
                                    }))
                                  }
                                  className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/35 cursor-pointer"
                                >
                                  + 补录截止日 12-05
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
