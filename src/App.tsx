import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileAudio,
  Film,
  Gem,
  LayoutGrid,
  MessageSquareText,
  Moon,
  Radio,
  Sun,
} from 'lucide-react';
import rawPortfolioData from './data/portfolioData.json';
import type { PortfolioData } from './types';
import { OverviewSuite, type TabKey } from './components/OverviewSuite';
import { CrmShowcase } from './components/CrmShowcase';
import { ContentShowcase } from './components/ContentShowcase';
import { MeetingShowcase } from './components/MeetingShowcase';
import { StatusBadge, cn } from './components/ui/Effects';

const portfolioData = rawPortfolioData as unknown as PortfolioData;

const NAV_ITEMS: Array<{ key: TabKey; label: string; sub: string; icon: typeof LayoutGrid }> = [
  { key: 'overview', label: '总控指挥舱', sub: 'Suite Overview', icon: LayoutGrid },
  { key: 'crm', label: '01 · JewelryCRM', sub: '活体管道 & X-Ray', icon: MessageSquareText },
  { key: 'content', label: '02 · ContentFlow', sub: '真机预览 & 双轨盾', icon: Film },
  { key: 'meeting', label: '03 · MeetingFlow', sub: '声纹波形 & 缺项雷达', icon: FileAudio },
];

export default function App() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [isDark, setIsDark] = useState(true);
  const [liveStatus, setLiveStatus] = useState({ crm: false, content: false });

  // Sync html dark/light class
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [isDark]);

  // Quietly probe local Live Python backends (if user has 8787 or 8790 running)
  useEffect(() => {
    let active = true;
    const probe = async () => {
      const check = async (url: string) => {
        try {
          const ctrl = new AbortController();
          const t = window.setTimeout(() => ctrl.abort(), 900);
          const res = await fetch(url, { signal: ctrl.signal });
          window.clearTimeout(t);
          return res.ok;
        } catch {
          return false;
        }
      };
      const [crm, content] = await Promise.all([
        check('/live/crm/api/state'),
        check('/live/content/api/state'),
      ]);
      if (active) setLiveStatus({ crm, content });
    };
    probe();
    return () => {
      active = false;
    };
  }, []);

  const anyLive = liveStatus.crm || liveStatus.content;

  return (
    <div className="atelier-grid relative min-h-screen">
      {/* Ambient top gold glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[360px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(212,175,55,0.18),transparent)]" />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--surface-border-muted)] bg-[var(--surface-bg)]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          {/* Brand */}
          <button
            onClick={() => setTab('overview')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#f3d98b] via-[#d4af37] to-[#8f6a18] text-zinc-950 shadow-md shadow-amber-500/20">
              <Gem className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif-display text-lg font-bold tracking-wide leading-none">
                ATELIER AI
              </div>
              <div className="font-mono-code mt-0.5 text-[10px] tracking-widest text-[var(--text-secondary)]">
                JEWELRY AUTOMATION PORTFOLIO
              </div>
            </div>
          </button>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--surface-border-muted)] bg-[var(--surface-card)] p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={cn(
                    'relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition cursor-pointer',
                    active
                      ? 'text-zinc-950 font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#f3d98b] via-[#d4af37] to-[#c4972a]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <StatusBadge tone={anyLive ? 'emerald' : 'gold'} pulse={anyLive}>
              <Radio className="h-3 w-3" />
              {anyLive ? 'Live 实机模式' : 'Showcase 离线回放'}
            </StatusBadge>

            <button
              onClick={() => setIsDark((d) => !d)}
              title="切换高定黑金 / 暖瓷白主题"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--surface-border-muted)] bg-[var(--surface-card)] text-[var(--text-primary)] transition hover:border-[var(--surface-border)] cursor-pointer"
            >
              {isDark ? <Sun className="h-4 w-4 text-[#f3d98b]" /> : <Moon className="h-4 w-4 text-[#9a7432]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-[1440px] px-4 py-7 md:px-6 md:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24 }}
          >
            {tab === 'overview' && (
              <OverviewSuite data={portfolioData} onNavigate={setTab} liveStatus={liveStatus} />
            )}
            {tab === 'crm' && (
              <CrmShowcase
                data={portfolioData.crm}
                isDark={isDark}
                crmLiveOnline={liveStatus.crm}
              />
            )}
            {tab === 'content' && (
              <ContentShowcase
                data={portfolioData.content}
                isDark={isDark}
                contentLiveOnline={liveStatus.content}
              />
            )}
            {tab === 'meeting' && (
              <MeetingShowcase data={portfolioData.meeting} isDark={isDark} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--surface-border-muted)] py-5 text-center text-[11px] text-[var(--text-secondary)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-6">
          <span>
            ATELIER AI · 侯勤博 珠宝商业自动化作品集指挥舱（React Flow · ECharts · WaveSurfer · Framer Motion · Tailwind）
          </span>
          <span className="font-mono-code">
            数据同步快照：{new Date(portfolioData.generated_at).toLocaleString('zh-CN')}
          </span>
        </div>
      </footer>
    </div>
  );
}
