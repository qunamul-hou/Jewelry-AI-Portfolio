import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * React Bits style SpotlightCard: tracks cursor and renders a champagne-gold radial sheen.
 */
export function SpotlightCard({
  children,
  className,
  beam = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  beam?: boolean;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, visible: false });

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={(e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, visible: true });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, visible: false }))}
      className={cn(
        'group relative overflow-hidden rounded-2xl border transition-all duration-300',
        'border-[var(--surface-border-muted)] bg-[var(--surface-card)] backdrop-blur-xl',
        'hover:border-[var(--surface-border)]',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {beam && (
        <div className="pointer-events-none absolute inset-0 rounded-2xl p-[1px] opacity-80">
          <div className="border-beam-ring relative h-full w-full overflow-hidden rounded-2xl">
            <div className="absolute inset-[1px] rounded-[15px] bg-[var(--surface-card-solid)]" />
          </div>
        </div>
      )}

      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: pos.visible ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, rgba(212, 175, 55, 0.14), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Magic UI style NumberTicker: smoothly counts up to verified metric numbers.
 */
export function NumberTicker({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span className={cn('font-mono-code tabular-nums', className)}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Shimmer status pill.
 */
export function StatusBadge({
  children,
  tone = 'gold',
  pulse = false,
  className,
}: {
  children: React.ReactNode;
  tone?: 'gold' | 'emerald' | 'amber' | 'rose' | 'sky' | 'zinc';
  pulse?: boolean;
  className?: string;
}) {
  const toneMap = {
    gold: 'border-amber-600/30 bg-amber-500/12 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    emerald: 'border-emerald-600/30 bg-emerald-500/12 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    amber: 'border-orange-600/35 bg-orange-500/12 text-orange-800 dark:border-orange-500/35 dark:bg-orange-500/10 dark:text-orange-300',
    rose: 'border-rose-600/35 bg-rose-500/12 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-300',
    sky: 'border-sky-600/30 bg-sky-500/12 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
    zinc: 'border-zinc-500/25 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
  };
  const dotMap = {
    gold: 'bg-amber-400',
    emerald: 'bg-emerald-400',
    amber: 'bg-orange-400',
    rose: 'bg-rose-400',
    sky: 'bg-sky-400',
    zinc: 'bg-zinc-400',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        toneMap[tone],
        className,
      )}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              dotMap[tone],
            )}
          />
          <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', dotMap[tone])} />
        </span>
      )}
      {children}
    </span>
  );
}

/**
 * Animated fade-up container.
 */
export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
