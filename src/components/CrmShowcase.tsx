import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  Play,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { CrmRecord, FactFields, PortfolioData } from '../types';
import { EChartBox } from './ui/EChartBox';
import { FadeUp, SpotlightCard, StatusBadge, cn } from './ui/Effects';

type SimScenario = 'idle' | 'ok201' | 'burst16' | 'conflict409' | 'hallucination';

type FlowNodeData = {
  label: string;
  sub: string;
  badge?: string;
  state: 'idle' | 'active' | 'success' | 'warn' | 'error';
};

function PipelineNode({ data }: NodeProps) {
  const d = data as FlowNodeData;
  const ring =
    d.state === 'active'
      ? 'border-[#d4af37] shadow-[0_0_24px_rgba(212,175,55,0.45)] scale-[1.03]'
      : d.state === 'success'
        ? 'border-emerald-400/70 shadow-[0_0_18px_rgba(52,211,153,0.28)]'
        : d.state === 'warn'
          ? 'border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.38)]'
          : d.state === 'error'
            ? 'border-rose-500 shadow-[0_0_24px_rgba(244,63,94,0.45)]'
            : 'border-[var(--surface-border-muted)]';

  const badgeColor =
    d.state === 'error'
      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
      : d.state === 'warn'
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        : d.state === 'success'
          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
          : 'bg-amber-500/15 text-[#f3d98b] border-amber-500/30';

  return (
    <div
      className={cn(
        'min-w-[162px] rounded-xl border bg-[var(--surface-card-solid)] px-3.5 py-2.5 transition-all duration-300',
        ring,
      )}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !bg-[#d4af37] !border-0" />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text-primary)]">{d.label}</span>
        {d.badge && (
          <span className={cn('font-mono-code rounded border px-1.5 py-0.5 text-[10px]', badgeColor)}>
            {d.badge}
          </span>
        )}
      </div>
      <div className="mt-1 text-[10px] text-[var(--text-secondary)]">{d.sub}</div>
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !bg-[#d4af37] !border-0" />
    </div>
  );
}

const nodeTypes = { pipeline: PipelineNode };

const FIELD_META: Array<{ key: keyof FactFields; label: string; color: string; highlight: string }> = [
  { key: 'category', label: '商品品类', color: 'text-amber-300', highlight: 'bg-amber-400/35 text-amber-100 ring-1 ring-amber-400' },
  { key: 'budget', label: '预算口径', color: 'text-emerald-300', highlight: 'bg-emerald-400/35 text-emerald-100 ring-1 ring-emerald-400' },
  { key: 'style', label: '风格偏好', color: 'text-sky-300', highlight: 'bg-sky-400/35 text-sky-100 ring-1 ring-sky-400' },
  { key: 'purpose', label: '购买目的', color: 'text-fuchsia-300', highlight: 'bg-fuchsia-400/35 text-fuchsia-100 ring-1 ring-fuchsia-400' },
  { key: 'time', label: '时间节点', color: 'text-orange-300', highlight: 'bg-orange-400/35 text-orange-100 ring-1 ring-orange-400' },
];

function HighlightedInquiry({
  text,
  facts,
  activeField,
}: {
  text: string;
  facts: FactFields;
  activeField: keyof FactFields | null;
}) {
  // Build spans to highlight from either hovered field or all extracted spans
  const targets: Array<{ span: string; style: string }> = [];
  for (const meta of FIELD_META) {
    if (activeField && activeField !== meta.key) continue;
    const arr = facts[meta.key] || [];
    for (const s of arr) {
      if (s && text.includes(s)) {
        targets.push({ span: s, style: meta.highlight });
      }
    }
  }

  if (targets.length === 0) {
    return <p className="text-base leading-relaxed">{text}</p>;
  }

  // Find non-overlapping matches sorted by start index
  const ranges: Array<{ start: number; end: number; style: string }> = [];
  for (const t of targets) {
    let idx = text.indexOf(t.span);
    while (idx !== -1) {
      const end = idx + t.span.length;
      const overlap = ranges.some((r) => !(end <= r.start || idx >= r.end));
      if (!overlap) {
        ranges.push({ start: idx, end, style: t.style });
        break;
      }
      idx = text.indexOf(t.span, idx + 1);
    }
  }
  ranges.sort((a, b) => a.start - b.start);

  const pieces: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((r, i) => {
    if (r.start > cursor) pieces.push(<span key={`t-${i}`}>{text.slice(cursor, r.start)}</span>);
    pieces.push(
      <mark key={`m-${i}`} className={cn('rounded px-1 py-0.5 font-medium transition-all', r.style)}>
        {text.slice(r.start, r.end)}
      </mark>,
    );
    cursor = r.end;
  });
  if (cursor < text.length) pieces.push(<span key="tail">{text.slice(cursor)}</span>);

  return <p className="text-base leading-8 tracking-wide">{pieces}</p>;
}

export function CrmShowcase({
  data,
  isDark,
  crmLiveOnline,
}: {
  data: PortfolioData['crm'];
  isDark: boolean;
  crmLiveOnline: boolean;
}) {
  const [sim, setSim] = useState<SimScenario>('idle');
  const [simStep, setSimStep] = useState(0);
  const [simLog, setSimLog] = useState<string[]>([
    '就绪：点击上方任一按钮，可在 React Flow 拓扑图上实时回放四类核心业务状态机。',
  ]);

  const [modelPath, setModelPath] = useState<'ollama' | 'transformers'>('ollama');
  const [filterSplit, setFilterSplit] = useState<'all' | 'holdout' | 'review' | 'revised'>('all');
  const [selectedId, setSelectedId] = useState<string>('msg-001');
  const [hoverField, setHoverField] = useState<keyof FactFields | null>(null);

  // Live API tester state
  const [liveText, setLiveText] = useState(
    '想看一对简约风 PT950 铂金对戒，两枚总预算 9000 元以内，周日下午能到店试戴吗？',
  );
  const [liveCustomer, setLiveCustomer] = useState('vip-demo-08');
  const [liveResp, setLiveResp] = useState<string>('');
  const [liveBusy, setLiveBusy] = useState(false);

  const runSimulation = (scenario: SimScenario) => {
    setSim(scenario);
    setSimStep(1);
    const logsMap: Record<Exclude<SimScenario, 'idle'>, Array<{ step: number; delay: number; msg: string }>> = {
      ok201: [
        { step: 1, delay: 0, msg: '[0.000s] POST /webhook/jewelry-inquiry · customer=live-e2e-01 接入 n8n' },
        { step: 2, delay: 450, msg: '[0.039s] SQLite 幂等提交成功 -> HTTP 201 Accepted（实测同步回执耗时）' },
        { step: 3, delay: 950, msg: '[0.652s] Ollama qwen3:4b 提取五类需求 JSON，结构校验通过' },
        { step: 4, delay: 1450, msg: '[0.660s] 原文逐字证据校验通过（5/5 片段均为原文子串，0 幻觉）' },
        { step: 5, delay: 1950, msg: '[2.064s] 生成待审回复草稿 + 排期跟进提醒（全链路闭环完成）' },
      ],
      burst16: [
        { step: 1, delay: 0, msg: '[0.000s] 并发发射 16 条相同 (source, message_id) 重试报文...' },
        { step: 2, delay: 500, msg: '[0.042s] SQLite 唯一键 + 事务锁拦截：1× HTTP 201 + 15× HTTP 200 Duplicate' },
        { step: 3, delay: 1100, msg: '[0.045s] 15 条重复请求直接复用首条回执，仅 1 条进入大模型队列（节省 93.8% 算力）' },
        { step: 4, delay: 1650, msg: '[DONE] 数据库实增 1 行，零重复线索、零重复提醒。' },
      ],
      conflict409: [
        { step: 1, delay: 0, msg: '[0.000s] 收到同 message_id 但 text 被篡改的异常请求...' },
        { step: 2, delay: 550, msg: '[0.018s] 幂等网关校验指纹不匹配 -> 触发 HTTP 409 Conflict 拦截护盾！' },
        { step: 3, delay: 1100, msg: '[STOP] 拒绝静默覆盖历史咨询，防止审计日志污染，流程安全熔断。' },
      ],
      hallucination: [
        { step: 1, delay: 0, msg: '[0.000s] 回放真实样本 msg-005（Transformers 路径）...' },
        { step: 2, delay: 450, msg: '[0.031s] n8n -> SQLite 收件成功 (201 Accepted)' },
        { step: 3, delay: 950, msg: '[7.433s] 模型输出包含非原文逐字片段...' },
        { step: 4, delay: 1500, msg: '[GUARDRAIL] 触发 model_unsupported_span 防幻觉拦截 -> 自动降级为「待人工复核」状态，严禁自动发给客户！' },
      ],
    };

    if (scenario === 'idle') return;
    setSimLog([]);
    logsMap[scenario].forEach((entry) => {
      window.setTimeout(() => {
        setSimStep(entry.step);
        setSimLog((prev) => [...prev, entry.msg]);
      }, entry.delay);
    });
  };

  const nodes: Node[] = useMemo(() => {
    const getState = (idx: number): FlowNodeData['state'] => {
      if (sim === 'idle') return 'idle';
      if (sim === 'conflict409') {
        if (idx === 1 || idx === 2) return simStep >= 1 ? 'success' : 'idle';
        if (idx === 3) return simStep >= 2 ? 'error' : 'idle';
        return 'idle';
      }
      if (sim === 'burst16') {
        if (idx <= 2) return simStep >= 1 ? 'success' : 'idle';
        if (idx === 3) return simStep >= 2 ? 'warn' : 'idle';
        if (idx === 4) return simStep >= 3 ? 'success' : 'idle';
        if (idx >= 5) return simStep >= 4 ? 'success' : 'idle';
      }
      if (sim === 'hallucination') {
        if (idx <= 3) return simStep >= 2 ? 'success' : 'idle';
        if (idx === 4) return simStep >= 3 ? 'active' : 'idle';
        if (idx === 5) return simStep >= 4 ? 'warn' : 'idle';
        return 'idle';
      }
      // ok201
      if (simStep > idx) return 'success';
      if (simStep === idx) return 'active';
      return 'idle';
    };

    return [
      {
        id: 'n1',
        type: 'pipeline',
        position: { x: 10, y: 80 },
        data: {
          label: '1. 多渠道咨询',
          sub: '门店 / 表单 / 小红书',
          badge: sim === 'burst16' ? '16x' : 'POST',
          state: getState(1),
        },
      },
      {
        id: 'n2',
        type: 'pipeline',
        position: { x: 215, y: 80 },
        data: {
          label: '2. n8n Webhook',
          sub: '编排转发 & 状态透传',
          badge: '5678',
          state: getState(2),
        },
      },
      {
        id: 'n3',
        type: 'pipeline',
        position: { x: 425, y: 80 },
        data: {
          label: '3. SQLite 幂等网关',
          sub: 'source + message_id',
          badge:
            sim === 'conflict409'
              ? '409'
              : sim === 'burst16'
                ? '1×201/15×200'
                : '201 · 39ms',
          state: getState(3),
        },
      },
      {
        id: 'n4',
        type: 'pipeline',
        position: { x: 650, y: 20 },
        data: {
          label: '4. 本地 Qwen 提取',
          sub: 'Ollama qwen3:4b (0.61s)',
          badge: 'JSON',
          state: getState(4),
        },
      },
      {
        id: 'n5',
        type: 'pipeline',
        position: { x: 650, y: 145 },
        data: {
          label: '5. 逐字原文校验盾',
          sub: '防模型臆测 / 兜底复核',
          badge: sim === 'hallucination' ? 'REVIEW' : 'STRICT',
          state: getState(5),
        },
      },
      {
        id: 'n6',
        type: 'pipeline',
        position: { x: 880, y: 80 },
        data: {
          label: '6. 客户合并 & 提醒',
          sub: '待审草稿 + 2h/24h 排期',
          badge: 'CRM',
          state: getState(6),
        },
      },
    ];
  }, [sim, simStep]);

  const edges: Edge[] = useMemo(() => {
    const activeColor =
      sim === 'conflict409' ? '#f43f5e' : sim === 'hallucination' ? '#f59e0b' : '#d4af37';
    const animated = sim !== 'idle';
    return [
      { id: 'e1-2', source: 'n1', target: 'n2', animated, style: { stroke: activeColor, strokeWidth: 2 } },
      { id: 'e2-3', source: 'n2', target: 'n3', animated, style: { stroke: activeColor, strokeWidth: 2 } },
      {
        id: 'e3-4',
        source: 'n3',
        target: 'n4',
        animated: animated && sim !== 'conflict409',
        style: { stroke: sim === 'conflict409' ? '#52525b' : activeColor, strokeWidth: 2 },
      },
      {
        id: 'e4-5',
        source: 'n4',
        target: 'n5',
        animated: animated && sim !== 'conflict409',
        style: { stroke: sim === 'conflict409' ? '#52525b' : activeColor, strokeWidth: 2 },
      },
      {
        id: 'e5-6',
        source: 'n5',
        target: 'n6',
        animated: animated && sim !== 'conflict409' && sim !== 'hallucination',
        style: {
          stroke: sim === 'conflict409' || sim === 'hallucination' ? '#52525b' : '#34d399',
          strokeWidth: 2,
        },
      },
    ];
  }, [sim]);

  const filteredRecords = useMemo(() => {
    return data.records.filter((r) => {
      if (filterSplit === 'holdout') return r.split === 'holdout';
      if (filterSplit === 'review') {
        return r.transformers.state === 'review' || r.ollama.state === 'review';
      }
      if (filterSplit === 'revised') return r.customer_id === 'demo-01';
      return true;
    });
  }, [data.records, filterSplit]);

  const selectedRecord: CrmRecord = useMemo(() => {
    return (
      filteredRecords.find((r) => r.message_id === selectedId) ||
      data.records.find((r) => r.message_id === selectedId) ||
      data.records[0]
    );
  }, [filteredRecords, data.records, selectedId]);

  const activeRun = modelPath === 'ollama' ? selectedRecord.ollama : selectedRecord.transformers;

  // ECharts options
  const latencyChartOption = useMemo(() => {
    const textColor = isDark ? '#a1a1aa' : '#52525b';
    const gridLine = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    return {
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['Transformers (Qwen3-4B-Instruct)', 'Ollama (qwen3:4b)'],
        textStyle: { color: textColor, fontSize: 11 },
        bottom: 0,
      },
      grid: { top: 38, left: 48, right: 18, bottom: 42 },
      xAxis: {
        type: 'category',
        data: ['全量中位 (P50)', '全量长尾 (P95)', '保留集 P50', '保留集 P95'],
        axisLabel: { color: textColor, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: '耗时 (秒)',
        nameTextStyle: { color: textColor, fontSize: 11 },
        axisLabel: { color: textColor, fontSize: 11 },
        splitLine: { lineStyle: { color: gridLine } },
      },
      series: [
        {
          name: 'Transformers (Qwen3-4B-Instruct)',
          type: 'bar',
          barMaxWidth: 24,
          itemStyle: { color: '#71717a', borderRadius: [6, 6, 0, 0] },
          data: [
            data.summary_transformers.all.median_s,
            data.summary_transformers.all.p95_s,
            data.summary_transformers.holdout.median_s,
            data.summary_transformers.holdout.p95_s,
          ],
        },
        {
          name: 'Ollama (qwen3:4b)',
          type: 'bar',
          barMaxWidth: 24,
          itemStyle: { color: '#d4af37', borderRadius: [6, 6, 0, 0] },
          data: [
            data.summary_ollama.all.median_s,
            data.summary_ollama.all.p95_s,
            data.summary_ollama.holdout.median_s,
            data.summary_ollama.holdout.p95_s,
          ],
        },
      ],
    };
  }, [data, isDark]);

  const radarChartOption = useMemo(() => {
    const textColor = isDark ? '#a1a1aa' : '#52525b';
    const tfF = data.summary_transformers.all.strict_fields;
    const olF = data.summary_ollama.all.strict_fields;
    return {
      tooltip: {},
      legend: {
        data: ['Transformers 严格匹配 (70.7%)', 'Ollama 严格匹配 (62.0%)'],
        textStyle: { color: textColor, fontSize: 11 },
        bottom: 0,
      },
      radar: {
        radius: '62%',
        center: ['50%', '46%'],
        indicator: [
          { name: '商品品类', max: 30 },
          { name: '预算口径', max: 30 },
          { name: '风格偏好', max: 30 },
          { name: '购买目的', max: 30 },
          { name: '时间节点', max: 30 },
        ],
        axisName: { color: textColor, fontSize: 11 },
        splitArea: { areaStyle: { color: ['transparent'] } },
        splitLine: { lineStyle: { color: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [tfF.category, tfF.budget, tfF.style, tfF.purpose, tfF.time],
              name: 'Transformers 严格匹配 (70.7%)',
              lineStyle: { color: '#34d399', width: 2 },
              areaStyle: { color: 'rgba(52,211,153,0.18)' },
              itemStyle: { color: '#34d399' },
            },
            {
              value: [olF.category, olF.budget, olF.style, olF.purpose, olF.time],
              name: 'Ollama 严格匹配 (62.0%)',
              lineStyle: { color: '#d4af37', width: 2 },
              areaStyle: { color: 'rgba(212,175,55,0.22)' },
              itemStyle: { color: '#d4af37' },
            },
          ],
        },
      ],
    };
  }, [data, isDark]);

  const submitLiveInquiry = async () => {
    setLiveBusy(true);
    setLiveResp('');
    try {
      const res = await fetch('/live/crm/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'demo_form',
          customer_id: liveCustomer,
          message_id: `studio-${Date.now()}`,
          text: liveText,
        }),
      });
      const json = await res.json();
      setLiveResp(`HTTP ${res.status} · ${JSON.stringify(json)}`);
      runSimulation(res.status === 409 ? 'conflict409' : 'ok201');
    } catch (err) {
      setLiveResp(`连接失败（请确认 JewelryCRM 8787 服务已启动）：${String(err)}`);
    } finally {
      setLiveBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <FadeUp>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge tone="emerald">PROJECT 01 · P0 VERIFIED</StatusBadge>
              <StatusBadge tone={crmLiveOnline ? 'gold' : 'zinc'} pulse={crmLiveOnline}>
                {crmLiveOnline ? 'LIVE 8787 已联动' : 'SHOWCASE 真实评测回放'}
              </StatusBadge>
            </div>
            <h2 className="mt-2 font-serif-display text-3xl font-semibold">
              JewelryCRM-AI · 活体工作流 & 原文证据透视镜
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => runSimulation('ok201')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" /> 演练 201 全链路
            </button>
            <button
              onClick={() => runSimulation('burst16')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-semibold text-[#f3d98b] ring-1 ring-amber-500/30 transition hover:bg-amber-500/25 cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" /> 16 并发幂等压测
            </button>
            <button
              onClick={() => runSimulation('conflict409')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-400 ring-1 ring-rose-500/30 transition hover:bg-rose-500/25 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5" /> 409 篡改拦截
            </button>
            <button
              onClick={() => {
                setModelPath('transformers');
                setFilterSplit('all');
                setSelectedId('msg-005');
                runSimulation('hallucination');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500/15 px-3 py-2 text-xs font-semibold text-orange-300 ring-1 ring-orange-500/30 transition hover:bg-orange-500/25 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> 防幻觉转复核 (msg-005)
            </button>
          </div>
        </div>
      </FadeUp>

      {/* React Flow Live Pipeline Canvas */}
      <FadeUp delay={0.06}>
        <SpotlightCard className="overflow-hidden p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Activity className="h-4 w-4 text-[#d4af37]" />
              <span>React Flow 交互式架构拓扑（可拖拽缩放 · 实时状态脉动）</span>
            </div>
            <span className="font-mono-code text-[11px] text-[var(--text-secondary)]">
              实测路径：{data.docker_live_e2e.path}
            </span>
          </div>

          <div className="h-[275px] w-full rounded-xl border border-[var(--surface-border-muted)] bg-black/20">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              proOptions={{ hideAttribution: true }}
            >
              <Background gap={22} size={1} color={isDark ? '#27272a' : '#d6d3d1'} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>

          {/* Live Console Output */}
          <div className="mt-3 rounded-xl border border-[var(--surface-border-muted)] bg-black/35 p-3 font-mono-code text-[11px] leading-relaxed text-zinc-300">
            {simLog.map((line, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="text-[#d4af37]">›</span>
                <span>{line}</span>
              </div>
            ))}
          </div>

          {/* Optional Live API submission bar when 8787 is running */}
          {crmLiveOnline && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
              <StatusBadge tone="gold" pulse>LIVE 实机直连</StatusBadge>
              <input
                value={liveCustomer}
                onChange={(e) => setLiveCustomer(e.target.value)}
                className="w-32 rounded-lg border border-[var(--surface-border-muted)] bg-[var(--surface-card-solid)] px-2.5 py-1.5 text-xs"
                placeholder="客户编号"
              />
              <input
                value={liveText}
                onChange={(e) => setLiveText(e.target.value)}
                className="min-w-[260px] flex-1 rounded-lg border border-[var(--surface-border-muted)] bg-[var(--surface-card-solid)] px-3 py-1.5 text-xs"
                placeholder="输入一句真实客户原话直打本机 8787..."
              />
              <button
                disabled={liveBusy}
                onClick={submitLiveInquiry}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4af37] px-3.5 py-1.5 text-xs font-semibold text-zinc-950 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" /> {liveBusy ? '发送中...' : '实时发送到 8787'}
              </button>
              {liveResp && (
                <div className="w-full font-mono-code text-[11px] text-emerald-400">{liveResp}</div>
              )}
            </div>
          )}
        </SpotlightCard>
      </FadeUp>

      {/* Evidence X-Ray Section */}
      <FadeUp delay={0.12}>
        <div className="grid gap-5 lg:grid-cols-[310px_1fr]">
          {/* Left Sample Selector */}
          <SpotlightCard className="flex h-[540px] flex-col p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">30 条实测咨询样本库</span>
              <span className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                {filteredRecords.length} 条
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(
                [
                  ['all', '全部(30)'],
                  ['holdout', '保留集(12)'],
                  ['review', '转复核样本'],
                  ['revised', '同客改预算'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setFilterSplit(k)}
                  className={cn(
                    'rounded-lg px-2 py-1 text-[11px] font-medium transition cursor-pointer',
                    filterSplit === k
                      ? 'bg-[#d4af37] text-zinc-950'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
              {filteredRecords.map((rec) => {
                const run = modelPath === 'ollama' ? rec.ollama : rec.transformers;
                const isSelected = rec.message_id === selectedRecord.message_id;
                return (
                  <button
                    key={rec.message_id}
                    onClick={() => setSelectedId(rec.message_id)}
                    className={cn(
                      'w-full rounded-xl border p-2.5 text-left transition cursor-pointer',
                      isSelected
                        ? 'border-[#d4af37] bg-amber-500/10'
                        : 'border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] hover:border-[var(--surface-border)]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-[11px] font-semibold">
                        {rec.message_id} · {rec.customer_id}
                      </span>
                      <StatusBadge tone={run.state === 'review' ? 'amber' : 'emerald'}>
                        {run.state === 'review' ? '待复核' : `${run.intent || '—'}意向`}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                      {rec.text}
                    </p>
                  </button>
                );
              })}
            </div>
          </SpotlightCard>

          {/* Right X-Ray Inspector */}
          <SpotlightCard className="flex flex-col justify-between p-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--surface-border-muted)] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#d4af37]" />
                    <span className="text-sm font-semibold">原文证据透视镜（Evidence X-Ray）</span>
                    <StatusBadge tone="zinc">{selectedRecord.split.toUpperCase()}</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    悬停下方任一提取字段，左侧客户原话立即高亮对应的逐字原文依据。
                  </p>
                </div>

                {/* Toggle Model Path */}
                <div className="inline-flex rounded-xl border border-[var(--surface-border-muted)] bg-[var(--surface-subtle)] p-1 text-xs">
                  <button
                    onClick={() => setModelPath('ollama')}
                    className={cn(
                      'rounded-lg px-3 py-1 font-medium transition cursor-pointer',
                      modelPath === 'ollama'
                        ? 'bg-[#d4af37] text-zinc-950'
                        : 'text-[var(--text-secondary)]',
                    )}
                  >
                    Ollama qwen3:4b
                  </button>
                  <button
                    onClick={() => setModelPath('transformers')}
                    className={cn(
                      'rounded-lg px-3 py-1 font-medium transition cursor-pointer',
                      modelPath === 'transformers'
                        ? 'bg-[#d4af37] text-zinc-950'
                        : 'text-[var(--text-secondary)]',
                    )}
                  >
                    Transformers Qwen3-4B
                  </button>
                </div>
              </div>

              {/* Customer Original Quote Box */}
              <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                  <span className="font-mono-code">
                    {selectedRecord.message_id} · 客户 {selectedRecord.customer_id} · 来源 {selectedRecord.source}
                  </span>
                  <span className="font-mono-code text-[#d4af37]">
                    实测推理耗时：{activeRun.seconds ? `${activeRun.seconds.toFixed(3)}s` : '—'}
                  </span>
                </div>
                <HighlightedInquiry
                  text={selectedRecord.text}
                  facts={activeRun.facts || {}}
                  activeField={hoverField}
                />
              </div>

              {/* Guardrail Trigger Banner if state === review */}
              {activeRun.state === 'review' ? (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div>
                    <div className="text-sm font-semibold text-amber-300">
                      防幻觉护栏已拦截 · 自动降级为「人工复核」
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      错误码 <code className="font-mono-code text-amber-300">{activeRun.error}</code>
                      ：模型输出的字段片段未能通过「逐字原文子串校验」。系统拒绝用未经证实的信息生成销售回复，保护品牌专业度。
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {FIELD_META.map((meta) => {
                    const vals = activeRun.facts?.[meta.key] || [];
                    const expVals = selectedRecord.expected_facts?.[meta.key] || [];
                    const strictOk = activeRun.matches?.[meta.key];
                    return (
                      <div
                        key={meta.key}
                        onMouseEnter={() => setHoverField(meta.key)}
                        onMouseLeave={() => setHoverField(null)}
                        className={cn(
                          'rounded-xl border p-3 transition-all cursor-default',
                          hoverField === meta.key
                            ? 'border-[#d4af37] bg-amber-500/10 -translate-y-0.5'
                            : 'border-[var(--surface-border-muted)] bg-[var(--surface-subtle)]',
                        )}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={cn('font-semibold', meta.color)}>{meta.label}</span>
                          {strictOk ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <span className="font-mono-code text-[10px] text-amber-400">边界差异</span>
                          )}
                        </div>
                        <div className="mt-2 min-h-[42px] text-xs font-medium">
                          {vals.length ? vals.join('、') : <span className="text-[var(--text-secondary)]">（留空）</span>}
                        </div>
                        {!strictOk && (
                          <div className="mt-2 border-t border-[var(--surface-border-muted)] pt-1.5 text-[10px] text-[var(--text-secondary)]">
                            预标注：{expVals.length ? expVals.join('、') : '留空'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Intent + Merge Example Footer */}
            <div className="mt-5 grid gap-3 border-t border-[var(--surface-border-muted)] pt-4 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs">
                <div>
                  <div className="text-[var(--text-secondary)]">规则意向判定 vs 预标注</div>
                  <div className="mt-1 flex items-center gap-2 font-semibold">
                    <span>判定：{activeRun.intent || '人工复核'}意向</span>
                    <span className="text-[var(--text-secondary)]">/</span>
                    <span>预标注：{selectedRecord.expected_intent}意向</span>
                  </div>
                </div>
                {activeRun.intent === selectedRecord.expected_intent ? (
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                )}
              </div>

              <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-xs">
                <div className="flex items-center gap-1.5 text-[#d4af37] font-semibold">
                  <Database className="h-3.5 w-3.5" /> 同客多轮合并实证（demo-01）
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                  预算由 8000 改为 9500 后仍完整保留对戒/简约/订婚事实，生成草稿：{data.summary_ollama.revised_customer.draft}
                </p>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </FadeUp>

      {/* ECharts Dual-Path Evaluation Dashboard */}
      <FadeUp delay={0.18}>
        <div className="grid gap-5 lg:grid-cols-2">
          <SpotlightCard className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Cpu className="h-4 w-4 text-[#d4af37]" />
                <span>双模型路径耗时对比（Ollama 提速约 10 倍）</span>
              </div>
              <StatusBadge tone="gold">n = 30</StatusBadge>
            </div>
            <EChartBox option={latencyChartOption} height={265} />
          </SpotlightCard>

          <SpotlightCard className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>五字段严格子串匹配雷达图（直面误差边界）</span>
              </div>
              <StatusBadge tone="emerald">保留集意向 12/12</StatusBadge>
            </div>
            <EChartBox option={radarChartOption} height={265} />
          </SpotlightCard>
        </div>
      </FadeUp>
    </div>
  );
}
