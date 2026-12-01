import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileAudio,
  Film,
  Gem,
  GitBranch,
  Layers,
  MessageSquareText,
  Radio,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import type { PortfolioData } from '../types';
import { FadeUp, NumberTicker, SpotlightCard, StatusBadge } from './ui/Effects';

export type TabKey = 'overview' | 'crm' | 'content' | 'meeting';

export function OverviewSuite({
  data,
  onNavigate,
  liveStatus,
}: {
  data: PortfolioData;
  onNavigate: (tab: TabKey) => void;
  liveStatus: { crm: boolean; content: boolean };
}) {
  const ol = data.crm.summary_ollama;
  const tf = data.crm.summary_transformers;
  const e2e = data.crm.docker_live_e2e;
  const cf = data.content.summary;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <FadeUp>
        <SpotlightCard beam className="p-7 md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="gold" pulse>
                  ATELIER AI AUTOMATION SUITE · 2026
                </StatusBadge>
                <StatusBadge tone="emerald">2/3 P0 已验收并公开至 GitHub</StatusBadge>
                <StatusBadge tone="sky">全链路本地模型 · 零编造护栏</StatusBadge>
              </div>

              <h1 className="font-serif-display text-4xl font-semibold tracking-tight md:text-5xl leading-[1.12]">
                珠宝商业自动化{' '}
                <span className="bg-gradient-to-r from-[#f3d98b] via-[#d4af37] to-[#b58924] bg-clip-text text-transparent">
                  AI 工程指挥舱
                </span>
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-[15px]">
                面向真实珠宝品牌运营场景构建的三套端到端自动化系统：从
                <strong className="text-[var(--text-primary)] font-medium"> 售前咨询承接（JewelryCRM）</strong>
                、
                <strong className="text-[var(--text-primary)] font-medium"> 多模态内容与短视频生产（ContentFlow）</strong>
                到
                <strong className="text-[var(--text-primary)] font-medium"> 会议纪要与任务闭环（MeetingFlow）</strong>
                。坚持「人工审核边界、逐字原文证据、可解释异常恢复、指标分母透明」四项交付底线。
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => onNavigate('crm')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b88922] px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 cursor-pointer"
                >
                  <Workflow className="h-4 w-4" />
                  体验 CRM 活体管道 & 压测
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onNavigate('content')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm font-medium transition hover:bg-amber-500/10 cursor-pointer"
                >
                  <Film className="h-4 w-4 text-[#d4af37]" />
                  查看 9:16 真机短视频工厂
                </button>
                <button
                  onClick={() => onNavigate('meeting')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm font-medium transition hover:border-[var(--surface-border)] cursor-pointer"
                >
                  <FileAudio className="h-4 w-4 text-sky-400" />
                  试听会议声纹溯源（预览）
                </button>
              </div>
            </div>

            {/* Magic UI AnimatedBeam Hub Visual */}
            <div className="relative rounded-2xl border border-[var(--surface-border-muted)] bg-black/25 p-5 dark:bg-black/40">
              <div className="mb-3 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                <span className="font-mono-code uppercase tracking-wider text-[#d4af37]">
                  LIVE DATA TOPOLOGY
                </span>
                <span>本地离线可复现 · Live API 可联动</span>
              </div>

              <div className="relative h-[225px] w-full">
                {/* Animated SVG Beams */}
                <svg
                  viewBox="0 0 420 220"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  fill="none"
                >
                  <defs>
                    <linearGradient id="goldBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#d4af37" stopOpacity="0.15" />
                      <stop offset="50%" stopColor="#f7e29c" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#34d399" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  {/* Base subtle tracks */}
                  <path d="M 92 40 C 150 40, 150 110, 200 110" stroke="rgba(212,175,55,0.22)" strokeWidth="1.5" />
                  <path d="M 92 110 L 200 110" stroke="rgba(212,175,55,0.22)" strokeWidth="1.5" />
                  <path d="M 92 180 C 150 180, 150 110, 200 110" stroke="rgba(56,189,248,0.25)" strokeWidth="1.5" />
                  <path d="M 225 110 C 275 110, 275 40, 328 40" stroke="rgba(212,175,55,0.22)" strokeWidth="1.5" />
                  <path d="M 225 110 L 328 110" stroke="rgba(212,175,55,0.22)" strokeWidth="1.5" />
                  <path d="M 225 110 C 275 110, 275 180, 328 180" stroke="rgba(56,189,248,0.25)" strokeWidth="1.5" />

                  {/* Animated pulse dashes */}
                  <path d="M 92 40 C 150 40, 150 110, 200 110" stroke="url(#goldBeam)" strokeWidth="2.2" className="animate-beam-dash" />
                  <path d="M 92 110 L 200 110" stroke="url(#goldBeam)" strokeWidth="2.2" className="animate-beam-dash" />
                  <path d="M 92 180 C 150 180, 150 110, 200 110" stroke="#38bdf8" strokeWidth="1.8" strokeOpacity="0.65" className="animate-beam-dash" />
                  <path d="M 225 110 C 275 110, 275 40, 328 40" stroke="url(#goldBeam)" strokeWidth="2.2" className="animate-beam-dash" />
                  <path d="M 225 110 L 328 110" stroke="url(#goldBeam)" strokeWidth="2.2" className="animate-beam-dash" />
                  <path d="M 225 110 C 275 110, 275 180, 328 180" stroke="#38bdf8" strokeWidth="1.8" strokeOpacity="0.65" className="animate-beam-dash" />
                </svg>

                {/* Left Inputs */}
                <div className="absolute left-0 top-2 flex h-[205px] w-[108px] flex-col justify-between">
                  <div className="rounded-xl border border-amber-500/25 bg-[var(--surface-card-solid)] px-2.5 py-2 text-[11px] shadow-sm">
                    <div className="font-semibold text-[#d4af37]">客户原话</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">Webhook / 门店</div>
                  </div>
                  <div className="rounded-xl border border-amber-500/25 bg-[var(--surface-card-solid)] px-2.5 py-2 text-[11px] shadow-sm">
                    <div className="font-semibold text-[#d4af37]">珠宝图+参数</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">视觉与事实表</div>
                  </div>
                  <div className="rounded-xl border border-sky-500/25 bg-[var(--surface-card-solid)] px-2.5 py-2 text-[11px] shadow-sm">
                    <div className="font-semibold text-sky-400">会议音/文本</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">WAV / 纪要原文</div>
                  </div>
                </div>

                {/* Center Engine */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="flex flex-col items-center rounded-2xl border border-[#d4af37]/50 bg-gradient-to-b from-amber-500/20 to-zinc-950/90 px-4 py-3 text-center shadow-[0_0_30px_rgba(212,175,55,0.22)]">
                    <Cpu className="h-5 w-5 text-[#f3d98b]" />
                    <span className="mt-1 text-xs font-semibold text-white">n8n + Ollama</span>
                    <span className="font-mono-code text-[10px] text-amber-200/80">
                      qwen3 / gemma4
                    </span>
                  </div>
                </div>

                {/* Right Outputs */}
                <div className="absolute right-0 top-2 flex h-[205px] w-[108px] flex-col justify-between text-right">
                  <div className="rounded-xl border border-emerald-500/25 bg-[var(--surface-card-solid)] px-2.5 py-2 text-[11px] shadow-sm">
                    <div className="font-semibold text-emerald-400">待审草稿+提醒</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">CRM / 飞书同步</div>
                  </div>
                  <div className="rounded-xl border border-emerald-500/25 bg-[var(--surface-card-solid)] px-2.5 py-2 text-[11px] shadow-sm">
                    <div className="font-semibold text-emerald-400">9:16短片+笔记</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">人工排期发布</div>
                  </div>
                  <div className="rounded-xl border border-sky-500/25 bg-[var(--surface-card-solid)] px-2.5 py-2 text-[11px] shadow-sm">
                    <div className="font-semibold text-sky-400">缺项雷达任务</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">防幻觉留空标记</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </FadeUp>

      {/* Verified Bento KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FadeUp delay={0.05}>
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Webhook 端到端同步回执</span>
              <Radio className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
              <NumberTicker value={e2e.receipt_latency_s * 1000} decimals={0} suffix=" ms" />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
              Docker + n8n + Ollama 实测全链路 {e2e.e2e_latency_s}s，16 并发去重仅落库 1 行
            </p>
          </SpotlightCard>
        </FadeUp>

        <FadeUp delay={0.1}>
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>CRM 双路径自动处理率</span>
              <ShieldCheck className="h-4 w-4 text-[#d4af37]" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
              <NumberTicker value={(ol.all.done / ol.all.n) * 100} decimals={1} suffix="%" />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
              29/30 自动闭环 · 1 条无原文依据自动转人工复核 · Ollama 中位 {ol.all.median_s}s
            </p>
          </SpotlightCard>
        </FadeUp>

        <FadeUp delay={0.15}>
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>多模态图文 & 短视频验收</span>
              <Film className="h-4 w-4 text-[#d4af37]" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
              <NumberTicker value={cf.videos_rendered_and_verified} decimals={0} suffix=" / 12" />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
              gemma4 视觉 + qwen3 文案 + FFmpeg 1080×1920 合成中位 {cf.latency_s.render_p50}s
            </p>
          </SpotlightCard>
        </FadeUp>

        <FadeUp delay={0.2}>
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>自动化单测 & 工程门禁</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
              <NumberTicker value={33} decimals={0} suffix=" / 33" />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
              JewelryCRM 25/25 + ContentFlow 8/8 全绿通过 · 0 密钥泄漏 · 0 断链
            </p>
          </SpotlightCard>
        </FadeUp>
      </div>

      {/* Three Project Showcase Cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Card 1: JewelryCRM */}
        <FadeUp delay={0.12}>
          <SpotlightCard
            onClick={() => onNavigate('crm')}
            className="flex h-full flex-col justify-between p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-[#d4af37]">
                  <MessageSquareText className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge tone="emerald">P0 已验收</StatusBadge>
                  {liveStatus.crm && <StatusBadge tone="gold" pulse>8787 在线</StatusBadge>}
                </div>
              </div>

              <h3 className="mt-4 font-serif-display text-2xl font-semibold">
                01 · JewelryCRM-AI
              </h3>
              <p className="mt-1 text-xs font-medium text-[#d4af37]">
                售前咨询 Webhook · 幂等去重 · 原文证据防幻觉
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                将零散客户原话经 n8n 接入 SQLite 去重网关，由本地 Qwen 提取五类需求并逐字校验原文，自动合并同客修改记录、生成待审回复草稿并按意向排期提醒。
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-subtle)] p-3 text-xs">
                <div>
                  <div className="text-[var(--text-secondary)]">保留集意向命中</div>
                  <div className="font-mono-code mt-0.5 font-semibold text-emerald-400">
                    {ol.holdout.intent_matches}/{ol.holdout.n} (Ollama) · {tf.holdout.intent_matches}/{tf.holdout.n} (TF)
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">核心炫技交互</div>
                  <div className="mt-0.5 font-medium">React Flow 压测 + X-Ray</div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--surface-border-muted)] pt-4 text-xs font-semibold text-[#d4af37]">
              <span>进入活体管道 & 双模型评测</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </SpotlightCard>
        </FadeUp>

        {/* Card 2: ContentFlow */}
        <FadeUp delay={0.18}>
          <SpotlightCard
            onClick={() => onNavigate('content')}
            className="flex h-full flex-col justify-between p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-[#d4af37]">
                  <Gem className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge tone="emerald">P0 已验收</StatusBadge>
                  {liveStatus.content && <StatusBadge tone="gold" pulse>8790 在线</StatusBadge>}
                </div>
              </div>

              <h3 className="mt-4 font-serif-display text-2xl font-semibold">
                02 · ContentFlow-AI
              </h3>
              <p className="mt-1 text-xs font-medium text-[#d4af37]">
                视觉/事实双轨隔离 · 9:16 模板短视频 · 人工审核台
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                用 gemma4:e4b 仅提取可见画面特征、严禁臆测克重与证书；由 qwen3:4b 结合已确认事实生成小红书文案与分镜，0.73s 自动渲染 1080×1920 模板短片。
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-subtle)] p-3 text-xs">
                <div>
                  <div className="text-[var(--text-secondary)]">12 组珠宝实测</div>
                  <div className="font-mono-code mt-0.5 font-semibold text-emerald-400">
                    12/12 合成 · 2 组标重点复核
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">核心炫技交互</div>
                  <div className="mt-0.5 font-medium">真机小红书壳 + 双轨盾</div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--surface-border-muted)] pt-4 text-xs font-semibold text-[#d4af37]">
              <span>进入真机预览 & 合规审计台</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </SpotlightCard>
        </FadeUp>

        {/* Card 3: MeetingFlow */}
        <FadeUp delay={0.24}>
          <SpotlightCard
            onClick={() => onNavigate('meeting')}
            className="flex h-full flex-col justify-between p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <FileAudio className="h-5 w-5" />
                </div>
                <StatusBadge tone="sky">P0 开发预览</StatusBadge>
              </div>

              <h3 className="mt-4 font-serif-display text-2xl font-semibold">
                03 · MeetingFlow-AI
              </h3>
              <p className="mt-1 text-xs font-medium text-sky-400">
                WaveSurfer 声纹溯源 · 缺失责任人/日期硬护栏
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                支持会议音频与文本双输入，自动区分议题、正式决策与待办；遇到未定负责人、模糊日期或纯发散无决策时保留显式缺失标签，杜绝 AI 替人拍板。
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface-subtle)] p-3 text-xs">
                <div>
                  <div className="text-[var(--text-secondary)]">已备模拟语料</div>
                  <div className="font-mono-code mt-0.5 font-semibold text-sky-400">
                    6 场会议 · 2 段真实 WAV
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">核心炫技交互</div>
                  <div className="mt-0.5 font-medium">声纹波形跳播 + 缺失雷达</div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--surface-border-muted)] pt-4 text-xs font-semibold text-sky-400">
              <span>试听声纹波形 & 缺项指派预览</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </SpotlightCard>
        </FadeUp>
      </div>

      {/* Bottom Engineering Principles Strip */}
      <FadeUp delay={0.28}>
        <div className="grid gap-3 rounded-2xl border border-[var(--surface-border-muted)] bg-[var(--surface-card)] p-5 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
            <div>
              <div className="text-xs font-semibold">数据 100% 源自仓库实测产物</div>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                通过 <code className="font-mono-code">scripts/sync_data.py</code> 直接同步三仓 JSON/JSONL、实拍图、FFmpeg MP4 与会议 WAV，不编造任何虚高指标。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <div className="text-xs font-semibold">Live 实机 / Showcase 静态双模式</div>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                本机启动 Python 服务即自动接管实时推理；打包成静态页面发 GitHub Pages / Vercel 后，面试官零安装即可点开体验。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <GitBranch className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <div>
              <div className="text-xs font-semibold">GitHub 开源可核验</div>
              <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                <a
                  href={data.crm.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#d4af37] underline-offset-4 hover:underline"
                >
                  <Sparkles className="h-3 w-3" /> JewelryCRM-AI
                </a>
                <a
                  href={data.content.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#d4af37] underline-offset-4 hover:underline"
                >
                  <Sparkles className="h-3 w-3" /> ContentFlow-AI
                </a>
              </div>
            </div>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
