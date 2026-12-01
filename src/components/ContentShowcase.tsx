import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Eye,
  Film,
  Heart,
  MessageCircle,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  XCircle,
} from 'lucide-react';
import type { ContentItem, PortfolioData } from '../types';
import { EChartBox } from './ui/EChartBox';
import { FadeUp, SpotlightCard, StatusBadge, cn } from './ui/Effects';

const FACT_LABELS: Record<string, string> = {
  material: '官方材质',
  weight_or_size: '克重/尺寸',
  price_range: '价格口径',
  craft_and_cert: '工艺与证书',
  target_scene: '适用场景',
  compliance_note: '合规红线备注',
};

const CASE_LABELS: Record<string, { label: string; tone: 'emerald' | 'amber' | 'rose' }> = {
  standard: { label: '标准商品', tone: 'emerald' },
  missing_facts: { label: '资料缺项', tone: 'amber' },
  compliance_boundary: { label: '合规边界', tone: 'rose' },
};

export function ContentShowcase({
  data,
  isDark,
  contentLiveOnline,
}: {
  data: PortfolioData['content'];
  isDark: boolean;
  contentLiveOnline: boolean;
}) {
  const [filterCase, setFilterCase] = useState<'all' | 'standard' | 'missing_facts' | 'compliance_boundary'>('all');
  const [selectedId, setSelectedId] = useState<string>(data.items[0]?.brief_id || 'cf-001');
  const [phoneTab, setPhoneTab] = useState<'video' | 'note'>('video');
  const [titleIdx, setTitleIdx] = useState(0);
  const [reviewStamps, setReviewStamps] = useState<Record<string, 'approved' | 'rejected'>>({});

  const filteredItems = useMemo(() => {
    if (filterCase === 'all') return data.items;
    return data.items.filter((it) => it.case_type === filterCase);
  }, [data.items, filterCase]);

  const item: ContentItem = useMemo(() => {
    return (
      filteredItems.find((it) => it.brief_id === selectedId) ||
      data.items.find((it) => it.brief_id === selectedId) ||
      data.items[0]
    );
  }, [filteredItems, data.items, selectedId]);

  const stamp = reviewStamps[item.brief_id];

  // Category metrics ECharts option
  const categoryOption = useMemo(() => {
    const byCat = data.summary.workflow_check.dashboard.by_category;
    const cats = Object.keys(byCat);
    const textColor = isDark ? '#a1a1aa' : '#52525b';
    const gridLine = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

    return {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['阅读量 (Views)', '互动率 (%)', '私信咨询数'],
        textStyle: { color: textColor, fontSize: 11 },
        bottom: 0,
      },
      grid: { top: 38, left: 52, right: 52, bottom: 42 },
      xAxis: {
        type: 'category',
        data: cats,
        axisLabel: { color: textColor, fontSize: 11 },
      },
      yAxis: [
        {
          type: 'value',
          name: '阅读量',
          nameTextStyle: { color: textColor, fontSize: 11 },
          axisLabel: { color: textColor, fontSize: 11 },
          splitLine: { lineStyle: { color: gridLine } },
        },
        {
          type: 'value',
          name: '互动率 %',
          nameTextStyle: { color: textColor, fontSize: 11 },
          axisLabel: { color: textColor, fontSize: 11, formatter: '{value}%' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '阅读量 (Views)',
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: '#d4af37', borderRadius: [6, 6, 0, 0] },
          data: cats.map((c) => byCat[c].views),
        },
        {
          name: '私信咨询数',
          type: 'bar',
          barMaxWidth: 28,
          itemStyle: { color: '#34d399', borderRadius: [6, 6, 0, 0] },
          data: cats.map((c) => byCat[c].dm_inquiries * 40),
          tooltip: {
            valueFormatter: (_val: number, idx?: number) =>
              idx !== undefined ? `${byCat[cats[idx]].dm_inquiries} 条私信` : '',
          },
        },
        {
          name: '互动率 (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 8,
          lineStyle: { color: '#38bdf8', width: 2.5 },
          itemStyle: { color: '#38bdf8' },
          data: cats.map((c) => Number((byCat[c].engagement_rate * 100).toFixed(2))),
        },
      ],
    };
  }, [data, isDark]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <FadeUp>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="emerald">PROJECT 02 · P0 VERIFIED (12/12)</StatusBadge>
              <StatusBadge tone={contentLiveOnline ? 'gold' : 'zinc'} pulse={contentLiveOnline}>
                {contentLiveOnline ? 'LIVE 8790 已联动' : 'SHOWCASE 真实渲染成品'}
              </StatusBadge>
              <StatusBadge tone="sky">人工审核发布边界 · 0 违规抓取</StatusBadge>
            </div>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold">
              ContentFlow-AI · 双轨防幻觉盾 & 9:16 真机小红书预览台
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', '全部 12 款'],
                ['standard', '标准款 (8)'],
                ['missing_facts', '缺项边界 (2)'],
                ['compliance_boundary', '合规红线 (2)'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFilterCase(k)}
                className={cn(
                  'rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer',
                  filterCase === k
                    ? 'bg-[#d4af37] text-zinc-950 font-semibold'
                    : 'border border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </FadeUp>

      {/* Main 3-Column Studio */}
      <FadeUp delay={0.08}>
        <div className="grid gap-5 xl:grid-cols-[265px_1fr_340px]">
          {/* Col 1: 12-Product Luxury Catalog */}
          <SpotlightCard className="flex h-[680px] flex-col p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold">
              <span>珠宝 SKU 队列</span>
              <span className="font-mono-code text-[var(--text-secondary)]">{filteredItems.length} 款</span>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {filteredItems.map((it) => {
                const active = it.brief_id === item.brief_id;
                const cMeta = CASE_LABELS[it.case_type] || CASE_LABELS.standard;
                const localStamp = reviewStamps[it.brief_id];
                return (
                  <button
                    key={it.brief_id}
                    onClick={() => {
                      setSelectedId(it.brief_id);
                      setTitleIdx(0);
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition cursor-pointer',
                      active
                        ? 'border-[#d4af37] bg-amber-500/10'
                        : 'border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] hover:border-[var(--surface-border)]',
                    )}
                  >
                    <img
                      src={it.image_url}
                      alt={it.product_name}
                      className="h-12 w-12 shrink-0 rounded-lg border border-[var(--surface-border-muted)] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold">{it.product_name}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <StatusBadge tone={cMeta.tone}>{cMeta.label}</StatusBadge>
                        {localStamp === 'approved' && (
                          <StatusBadge tone="emerald">已审</StatusBadge>
                        )}
                      </div>
                      <div className="font-mono-code mt-1 whitespace-nowrap text-[10px] text-[var(--text-secondary)]">
                        {it.sku_id} · {it.render_s?.toFixed(2)}s 合成
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </SpotlightCard>

          {/* Col 2: Dual-Track Fact Isolation Shield + Storyboard */}
          <SpotlightCard className="flex h-[680px] flex-col justify-between overflow-y-auto p-5">
            <div className="space-y-4">
              {/* Product Top Summary */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--surface-border-muted)] pb-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="h-16 w-16 rounded-xl border border-[var(--surface-border)] object-cover shadow-md"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif-display text-2xl font-semibold">{item.product_name}</h3>
                      <StatusBadge tone={item.status === 'needs_review' ? 'amber' : 'emerald'}>
                        {item.status === 'needs_review' ? '需重点复核' : '待常规审核'}
                      </StatusBadge>
                    </div>
                    <div className="font-mono-code mt-1 flex flex-wrap gap-3 text-[11px] text-[var(--text-secondary)]">
                      <span>{item.sku_id}</span>
                      <span>视觉 {item.vision_s?.toFixed(2)}s (gemma4:e4b)</span>
                      <span>文案 {item.copy_s?.toFixed(2)}s (qwen3:4b)</span>
                      <span className="text-[#d4af37]">FFmpeg {item.render_s?.toFixed(2)}s</span>
                    </div>
                  </div>
                </div>

                {/* Human-in-the-loop Audit Stamp Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setReviewStamps((s) => ({ ...s, [item.brief_id]: 'approved' }))}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                      stamp === 'approved'
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/35 hover:bg-emerald-500/25',
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> 人工审阅通过
                  </button>
                  <button
                    onClick={() => setReviewStamps((s) => ({ ...s, [item.brief_id]: 'rejected' }))}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                      stamp === 'rejected'
                        ? 'bg-rose-500 text-white'
                        : 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/35 hover:bg-rose-500/25',
                    )}
                  >
                    <XCircle className="h-3.5 w-3.5" /> 退回修改
                  </button>
                </div>
              </div>

              {/* Dual-Track Comparison */}
              <div className="grid gap-3.5 md:grid-cols-2">
                {/* Track A: Visible Features Only */}
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" /> 轨道 A · 视觉可见特征（gemma4）
                    </span>
                    <span className="font-mono-code text-[10px] opacity-80">严禁臆测克重/材质</span>
                  </div>
                  <div className="mt-2.5 space-y-2 text-xs">
                    <div>
                      <span className="text-[var(--text-secondary)]">主色调：</span>
                      <span>{(item.visible_features.dominant_colors || []).join('、') || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">轮廓细节：</span>
                      <span>{(item.visible_features.silhouette_and_shape || []).join('；') || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">表面质感：</span>
                      <span>{(item.visible_features.surface_finish || []).join('；') || '—'}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {(item.visible_features.visual_style_tags || []).map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-300"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Track B: Confirmed Facts */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-400">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5" /> 轨道 B · 品牌已确认事实
                    </span>
                    <span className="font-mono-code text-[10px] opacity-80">唯一参数真源</span>
                  </div>
                  <div className="mt-2.5 space-y-1.5 text-xs">
                    {Object.entries(FACT_LABELS).map(([k, label]) => {
                      const val = item.confirmed_facts[k];
                      return (
                        <div key={k} className="flex items-start gap-1.5">
                          <span className="shrink-0 text-[var(--text-secondary)]">{label}：</span>
                          <span className={cn(!val && 'italic text-amber-400')}>
                            {val || '（未提供 · 禁止编造）'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Anti-Hallucination & Missing Facts Guardrail */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-400">
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" /> 缺项防编造声明 & 合规审查盾
                  </span>
                  <span className="font-mono-code text-[10px]">
                    越界剥离 {item.stripped_vision_claims.length} 处 · 违禁词告警 {item.audit_warnings.length} 处
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
                  {item.missing_facts_notes.map((n, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{n}</span>
                    </li>
                  ))}
                  {item.audit_warnings.map((w, i) => (
                    <li key={`w-${i}`} className="flex items-start gap-1.5 text-rose-400">
                      <span>⚠</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4-Scene Video Storyboard */}
              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Film className="h-3.5 w-3.5 text-[#d4af37]" /> 9:16 模板短视频分镜脚本（4 幕 · {item.video_meta.duration_s}s）
                  </span>
                  <span className="font-mono-code text-[10px] text-[var(--text-secondary)]">
                    {item.video_meta.width}×{item.video_meta.height} · {item.video_meta.video_codec}/{item.video_meta.audio_codec}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {item.video_script.map((sc) => (
                    <div
                      key={sc.scene}
                      className="rounded-xl border border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#d4af37]">
                          Scene 0{sc.scene} · {sc.headline}
                        </span>
                        <span className="font-mono-code text-[10px] text-[var(--text-secondary)]">
                          {sc.duration_s}s
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] font-medium">{sc.subtitle}</div>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">「{sc.voiceover}」</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Col 3: iPhone 9:16 Xiaohongshu Simulator */}
          <div className="flex flex-col items-center">
            <div className="relative w-[320px] rounded-[46px] border-[6px] border-zinc-800 bg-zinc-950 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-amber-500/30">
              {/* Dynamic Island */}
              <div className="mx-auto mb-2.5 flex h-5 w-24 items-center justify-center rounded-full bg-black">
                <span className="h-2 w-2 rounded-full bg-zinc-800" />
              </div>

              {/* Mode Switch inside Phone */}
              <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-zinc-900 p-1 text-[11px]">
                <button
                  onClick={() => setPhoneTab('video')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1 rounded-lg py-1 font-medium transition cursor-pointer',
                    phoneTab === 'video' ? 'bg-[#d4af37] text-zinc-950' : 'text-zinc-400',
                  )}
                >
                  <Play className="h-3 w-3" /> 9:16 实测视频
                </button>
                <button
                  onClick={() => setPhoneTab('note')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1 rounded-lg py-1 font-medium transition cursor-pointer',
                    phoneTab === 'note' ? 'bg-[#d4af37] text-zinc-950' : 'text-zinc-400',
                  )}
                >
                  <Smartphone className="h-3 w-3" /> 小红书排版
                </button>
              </div>

              {/* Screen Body */}
              <div className="relative h-[555px] overflow-hidden rounded-[30px] bg-zinc-900 text-zinc-100">
                {/* Review Stamp Overlay */}
                {stamp && (
                  <div
                    className={cn(
                      'pointer-events-none absolute right-3 top-3 z-20 rotate-[-10deg] rounded-lg border-2 px-2.5 py-1 font-mono-code text-[11px] font-bold tracking-wider backdrop-blur-sm',
                      stamp === 'approved'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : 'border-rose-400 bg-rose-500/20 text-rose-300',
                    )}
                  >
                    {stamp === 'approved' ? 'APPROVED · 待人工发布' : 'REJECTED · 退回修改'}
                  </div>
                )}

                {phoneTab === 'video' ? (
                  <div className="relative flex h-full flex-col bg-black">
                    <video
                      key={item.video_url}
                      src={item.video_url}
                      controls
                      playsInline
                      loop
                      className="h-full w-full object-contain"
                    />
                    <div className="pointer-events-none absolute left-3 right-3 top-3 rounded-xl bg-black/55 p-2.5 backdrop-blur-sm">
                      <div className="text-[11px] font-semibold text-[#f3d98b]">
                        @Atelier珠宝官方 · 人工待发预览
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-zinc-200">
                        {item.xhs_titles[titleIdx] || item.product_name}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col overflow-y-auto bg-[#fafafa] text-zinc-900">
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="h-[225px] w-full object-cover"
                    />
                    <div className="flex-1 space-y-2.5 p-3.5">
                      {/* Switch between 3 generated titles */}
                      <div className="flex items-center gap-1">
                        {item.xhs_titles.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setTitleIdx(idx)}
                            className={cn(
                              'rounded px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer',
                              titleIdx === idx
                                ? 'bg-rose-500 text-white'
                                : 'bg-zinc-200 text-zinc-600',
                            )}
                          >
                            标题{idx + 1}
                          </button>
                        ))}
                      </div>
                      <h4 className="text-sm font-bold leading-snug">
                        {item.xhs_titles[titleIdx] || item.product_name}
                      </h4>
                      <p className="whitespace-pre-line text-[11.5px] leading-relaxed text-zinc-700">
                        {item.xhs_body}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.xhs_tags.map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-0.5 text-[11px] text-sky-700">
                            <Tag className="h-2.5 w-2.5" />#{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-zinc-200 bg-white px-4 py-2.5 text-[11px] text-zinc-500">
                      <span>说点什么...</span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> 预览</span>
                        <span className="inline-flex items-center gap-1"><Bookmark className="h-3.5 w-3.5" /> 收藏</span>
                        <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> 私信</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </FadeUp>

      {/* Bottom ECharts Category Performance Dashboard */}
      <FadeUp delay={0.14}>
        <SpotlightCard className="p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-[#d4af37]" />
              <span>已发布模拟运营回填看板（按珠宝品类对比 · 纯人工回填零爬虫）</span>
            </div>
            <div className="flex flex-wrap gap-2 font-mono-code text-[11px]">
              <StatusBadge tone="gold">
                总曝光 {data.summary.workflow_check.dashboard.metrics_totals.impressions.toLocaleString()}
              </StatusBadge>
              <StatusBadge tone="emerald">
                平均互动率 {(data.summary.workflow_check.dashboard.metrics_totals.avg_engagement_rate * 100).toFixed(2)}%
              </StatusBadge>
              <StatusBadge tone="sky">
                私信线索 {data.summary.workflow_check.dashboard.metrics_totals.dm_inquiries} 条
              </StatusBadge>
            </div>
          </div>
          <EChartBox option={categoryOption} height={250} />
        </SpotlightCard>
      </FadeUp>
    </div>
  );
}
