#!/bin/bash
set -e
cd "$(dirname "$0")"
python3 scripts/sync_data.py
echo "正在启动 ATELIER AI 作品集指挥舱 (http://localhost:5175)..."
(sleep 2 && open "http://localhost:5175") &
npm run dev
