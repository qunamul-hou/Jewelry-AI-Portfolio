# ATELIER AI · 珠宝商业自动化作品集指挥舱

> **在线体验地址（GitHub Pages）：** https://qunamul-hou.github.io/Jewelry-AI-Portfolio/

面向 `JewelryCRM-AI`、`ContentFlow-AI` 与 `MeetingFlow-AI` 的统一高定展示门户与实机联动控制台。零侵入现有三个项目的 P0 代码与单测基线。

## 采用的高星开源技术栈
- **UI & 动效底座**：React 19 + TypeScript + Tailwind CSS v4 + Framer Motion（融合 shadcn/ui、Magic UI、React Bits 的 SpotlightCard / BorderBeam / AnimatedBeam / NumberTicker 视觉体系）
- **活体工作流拓扑**：`@xyflow/react`（React Flow）
- **实测评测可视化**：`echarts`（Apache ECharts）
- **会议声纹溯源**：`wavesurfer.js`

## 快速启动
```bash
cd portfolio-studio
npm run dev
```
或直接双击 `Open-Atelier-Studio.command`。

## 两种运行模式
1. **Showcase 静态回放模式（默认 / 可免费部署到 Vercel 或 GitHub Pages）**
   - 执行 `npm run sync`（或 `npm run build`）会自动从三个仓库同步最新真实评测 JSON/JSONL、12 张商品图、12 个 FFmpeg 9:16 模板短视频和 2 段会议 WAV 音频。
   - 打包产物位于 `dist/`，可直接部署为在线作品集链接，面试官零安装即可体验。
2. **Live 实机联动模式**
   - 当本机同时启动 `JewelryCRM-AI`（`8787`）或 `ContentFlow-AI`（`8790`）服务时，页面顶部自动亮起 `Live 实机模式`，并在 CRM 页面开放实时输入客户原话直连后端推理的交互条。
