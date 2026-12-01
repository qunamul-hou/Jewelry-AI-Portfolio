#!/usr/bin/env python3
"""Sync real verified data and media assets from the three project repos into portfolio-studio."""
from __future__ import annotations

from datetime import datetime, timezone
import json
from pathlib import Path
import shutil
from typing import Any

STUDIO_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_DIR = STUDIO_DIR.parent

CRM_DIR = WORKSPACE_DIR / "JewelryCRM-AI"
CONTENT_DIR = WORKSPACE_DIR / "ContentFlow-AI"
MEETING_DIR = WORKSPACE_DIR / "MeetingFlow-AI"

OUT_JSON = STUDIO_DIR / "src" / "data" / "portfolioData.json"
MEDIA_IMG_DIR = STUDIO_DIR / "public" / "media" / "images"
MEDIA_VID_DIR = STUDIO_DIR / "public" / "media" / "videos"
MEDIA_AUD_DIR = STUDIO_DIR / "public" / "media" / "audio"


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def read_jsonl(path: Path) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line:
            rows.append(json.loads(line))
    return rows


def sync_crm() -> dict[str, Any]:
    samples = read_json(CRM_DIR / "data" / "sample_data.json")
    expected_rows = read_jsonl(CRM_DIR / "data" / "expected_extraction.jsonl")
    tf_rows = read_jsonl(CRM_DIR / "docs" / "results" / "predictions.jsonl")
    ol_rows = read_jsonl(CRM_DIR / "docs" / "results" / "ollama-predictions.jsonl")

    expected_map = {r["message_id"]: r for r in expected_rows}
    tf_map = {r["message_id"]: r for r in tf_rows}
    ol_map = {r["message_id"]: r for r in ol_rows}

    records: list[dict[str, Any]] = []
    for s in samples:
        mid = s["message_id"]
        exp = expected_map.get(mid, {})
        tf = tf_map.get(mid, {})
        ol = ol_map.get(mid, {})
        records.append(
            {
                "message_id": mid,
                "customer_id": s["customer_id"],
                "source": s["source"],
                "text": s["text"],
                "split": ol.get("split") or tf.get("split") or exp.get("split", "dev"),
                "expected_intent": exp.get("intent") or ol.get("expected_intent") or tf.get("expected_intent"),
                "expected_facts": exp.get("facts", {}),
                "transformers": {
                    "state": tf.get("state"),
                    "error": tf.get("error"),
                    "facts": tf.get("facts", {}),
                    "intent": tf.get("intent"),
                    "matches": tf.get("matches", {}),
                    "seconds": tf.get("seconds"),
                },
                "ollama": {
                    "state": ol.get("state"),
                    "error": ol.get("error"),
                    "facts": ol.get("facts", {}),
                    "intent": ol.get("intent"),
                    "matches": ol.get("matches", {}),
                    "seconds": ol.get("seconds"),
                },
            }
        )

    return {
        "repo_url": "https://github.com/qunamul-hou/JewelryCRM-AI",
        "status": "verified_p0",
        "summary_transformers": read_json(CRM_DIR / "docs" / "results" / "summary.json"),
        "summary_ollama": read_json(CRM_DIR / "docs" / "results" / "ollama-summary.json"),
        "docker_live_e2e": read_json(CRM_DIR / "docs" / "results" / "docker-ollama-live.json"),
        "records": records,
    }


def sync_content() -> dict[str, Any]:
    MEDIA_IMG_DIR.mkdir(parents=True, exist_ok=True)
    MEDIA_VID_DIR.mkdir(parents=True, exist_ok=True)

    products = read_json(CONTENT_DIR / "data" / "products.json")
    results = read_jsonl(CONTENT_DIR / "docs" / "results" / "results.jsonl")
    summary = read_json(CONTENT_DIR / "docs" / "results" / "summary.json")
    res_map = {r["brief_id"]: r for r in results}

    items: list[dict[str, Any]] = []
    for p in products:
        bid = p["brief_id"]
        res = res_map.get(bid, {})

        img_src = CONTENT_DIR / p["image_path"]
        img_rel = ""
        if img_src.exists():
            dst = MEDIA_IMG_DIR / img_src.name
            if not dst.exists() or dst.stat().st_mtime < img_src.stat().st_mtime:
                shutil.copy2(img_src, dst)
            img_rel = f"media/images/{img_src.name}"

        vid_candidates = [
            CONTENT_DIR / ".runtime" / "live-eval" / "videos" / f"{bid}.mp4",
            CONTENT_DIR / ".runtime" / "videos" / f"{bid}.mp4",
        ]
        vid_rel = ""
        for vc in vid_candidates:
            if vc.exists():
                dst = MEDIA_VID_DIR / vc.name
                if not dst.exists() or dst.stat().st_mtime < vc.stat().st_mtime:
                    shutil.copy2(vc, dst)
                vid_rel = f"media/videos/{vc.name}"
                break

        items.append(
            {
                "brief_id": bid,
                "sku_id": p["sku_id"],
                "product_name": p["product_name"],
                "category": p["category"],
                "case_type": p["case_type"],
                "image_url": img_rel,
                "video_url": vid_rel,
                "confirmed_facts": p.get("confirmed_facts", {}),
                "status": res.get("status", "generated"),
                "visible_features": res.get("visible_features", {}),
                "stripped_vision_claims": res.get("stripped_vision_claims", []),
                "xhs_titles": res.get("xhs_titles", []),
                "xhs_body": res.get("xhs_body", ""),
                "xhs_tags": res.get("xhs_tags", []),
                "video_script": res.get("video_script", []),
                "missing_facts_notes": res.get("missing_facts_notes", []),
                "audit_warnings": res.get("audit_warnings", []),
                "video_meta": res.get("video_meta", {}),
                "vision_s": res.get("vision_s"),
                "copy_s": res.get("copy_s"),
                "render_s": res.get("render_s"),
            }
        )

    return {
        "repo_url": "https://github.com/qunamul-hou/ContentFlow-AI",
        "status": "verified_p0",
        "summary": summary,
        "items": items,
    }


# Deterministic schema preview for MeetingFlow-AI while P0 model evaluation is in progress.
# Every quote and missing marker faithfully mirrors MeetingFlow-AI/data/meetings.json and extractor.py rules.
MEETING_PREVIEW_SCHEMA: dict[str, dict[str, Any]] = {
    "mtg-001": {
        "summary": "对齐双十二新品上架与小红书内容排期：确定主推款并分配排期表与合规话术终审任务，门店灯光海报截止日待定。",
        "decisions": [
            {
                "decision": "确定双十二主推款为「星芒铂金对戒」",
                "evidence_quote": "我们一致决定把双十二主推款定为星芒铂金对戒。",
                "time_s": 5.2,
            }
        ],
        "action_items": [
            {
                "id": "act-101",
                "task": "完成小红书图文和短视频排期表",
                "owner": "小周",
                "due_text": "12月2日前",
                "due_date": "2026-12-02",
                "priority": "高",
                "evidence_quote": "小周，你负责在12月2日前完成小红书图文和短视频排期表。",
                "time_s": 11.4,
            },
            {
                "id": "act-102",
                "task": "完成培育钻戒的合规话术终审",
                "owner": "林琳",
                "due_text": "明天下午五点前",
                "due_date": "2026-12-01",
                "priority": "高",
                "evidence_quote": "另外，林琳需要在明天下午五点前完成培育钻戒的合规话术终审。",
                "time_s": 16.8,
            },
            {
                "id": "act-103",
                "task": "更新门店展柜灯光海报",
                "owner": "[缺失:负责人]",
                "due_text": "[缺失:截止日期]",
                "due_date": "",
                "priority": "中",
                "evidence_quote": "门店展柜的灯光海报也要更新一下，具体哪天完成先待定，到时候再看设计排期。",
                "time_s": 21.5,
            },
        ],
        "flags": ["MISSING_OWNER", "MISSING_DUE_DATE"],
    },
    "mtg-002": {
        "summary": "复盘门店高意向客户试戴体验与售后流程：拍板试戴配备免费刻字样例卡，并跟进高意向报价单与珍珠维修话术模板。",
        "decisions": [
            {
                "decision": "对戒试戴统一配备免费刻字样例卡片",
                "evidence_quote": "决定以后对戒试戴统一配备免费刻字样例卡片。",
                "time_s": 4.1,
            }
        ],
        "action_items": [
            {
                "id": "act-201",
                "task": "将三份高意向客户报价单发给客户确认",
                "owner": "陈晨",
                "due_text": "12月1日前",
                "due_date": "2026-12-01",
                "priority": "高",
                "evidence_quote": "陈晨负责在12月1日前把三份高意向客户报价单发给客户确认。",
                "time_s": 8.0,
            },
            {
                "id": "act-202",
                "task": "整理珍珠项链搭扣维修的标准版售后话术模板",
                "owner": "[缺失:负责人]",
                "due_text": "[缺失:截止日期]",
                "due_date": "",
                "priority": "中",
                "evidence_quote": "不过今天先没定由谁来写，截止时间也先空着，下周再认领。",
                "time_s": 10.6,
            },
        ],
        "flags": ["MISSING_OWNER", "MISSING_DUE_DATE"],
    },
    "mtg-003": {
        "summary": "春节红玛瑙平安扣手绳定价与首批备货评审：拍板零售价 1280 元、首批 300 条不追加预售，三项下游任务责任人与截止日均明确。",
        "decisions": [
            {
                "decision": "官方零售价定为 1280 元",
                "evidence_quote": "第一，官方零售价定为1280元；",
            },
            {
                "decision": "首批备货 300 条，不追加预售",
                "evidence_quote": "第二，首批备货300条，不追加预售。",
            },
        ],
        "action_items": [
            {
                "id": "act-301",
                "task": "向工厂下达 300 条正式生产订单",
                "owner": "李采购",
                "due_text": "12月3日前",
                "due_date": "2026-12-03",
                "priority": "高",
                "evidence_quote": "李采购负责在12月3日前向工厂下达300条正式生产订单。",
            },
            {
                "id": "act-302",
                "task": "核对所有质检标签和防迷信合规文案模板",
                "owner": "林琳",
                "due_text": "12月2日前",
                "due_date": "2026-12-02",
                "priority": "高",
                "evidence_quote": "林琳负责在12月2日前核对所有质检标签和防迷信合规文案模板。",
            },
            {
                "id": "act-303",
                "task": "准备 3 条春节红玛瑙短视频初稿供审核",
                "owner": "小周",
                "due_text": "12月5日前",
                "due_date": "2026-12-05",
                "priority": "中",
                "evidence_quote": "小周负责在12月5日前准备好3条春节红玛瑙短视频初稿供审核。",
            },
        ],
        "flags": [],
    },
    "mtg-004": {
        "summary": "AI 自动化二期头脑风暴：探讨小红书企业号合规留资与开源配音工具；会议明确不拍板，保留无决策标记及待认领调研项。",
        "decisions": [],
        "action_items": [
            {
                "id": "act-401",
                "task": "调研小红书官方留资组件的合规接入方式",
                "owner": "[缺失:负责人]",
                "due_text": "[缺失:截止日期]",
                "due_date": "",
                "priority": "中",
                "evidence_quote": "第一，需要调研小红书官方留资组件的合规接入方式（还没定谁负责，时间待定）；",
            },
            {
                "id": "act-402",
                "task": "对比两款开源中文配音工具的音质效果",
                "owner": "[缺失:负责人]",
                "due_text": "[缺失:截止日期]",
                "due_date": "",
                "priority": "低",
                "evidence_quote": "第二，对比两款开源中文配音工具的音质效果（负责人未定，先不设截止日期）。",
            },
        ],
        "flags": ["MISSING_DECISION", "MISSING_OWNER", "MISSING_DUE_DATE"],
    },
    "mtg-005": {
        "summary": "培育钻石合规话术与证书对齐：拍板正文前两行标明培育钻石并禁用极限词，并捕获模糊截止日与待定负责人风险项。",
        "decisions": [
            {
                "decision": "所有培育钻石笔记前两行须标明「培育钻石」，禁用极限词并同步更新 ContentFlow 审计词表",
                "evidence_quote": "所有实验室培育钻石笔记必须在正文前两行明确写清“培育钻石”，禁止使用“绝对保值”“天然顶级无瑕”等极限词。",
            }
        ],
        "action_items": [
            {
                "id": "act-501",
                "task": "自查过去一个月的培育钻旧草稿",
                "owner": "小周",
                "due_text": "[缺失:截止日期]（原文：尽量尽快完成）",
                "due_date": "",
                "priority": "高",
                "evidence_quote": "小周负责把过去一个月的培育钻旧草稿全部自查一遍，尽量尽快完成吧，先不卡死具体日期。",
            },
            {
                "id": "act-502",
                "task": "将 IGI 证书核验截图放进销售知识库",
                "owner": "[缺失:负责人]（陈晨/小周待确认）",
                "due_text": "[缺失:截止日期]（原文：有空再补上）",
                "due_date": "",
                "priority": "中",
                "evidence_quote": "这个让陈晨还是小周做待会再确认，有空再补上。",
            },
        ],
        "flags": ["VAGUE_DUE_DATE", "MISSING_OWNER"],
    },
    "mtg-006": {
        "summary": "VIP 定制对戒紧急交付协调会：决定开启免加急费绿色通道，包含已逾期与当日到期的高优交付任务。",
        "decisions": [
            {
                "decision": "开启 VIP 订婚对戒加急工单通道，免收客户加急费",
                "evidence_quote": "今天决定开启加急工单通道，免收客户加急费。",
            }
        ],
        "action_items": [
            {
                "id": "act-601",
                "task": "完成 PT950 对戒内弧刻字和抛光质检",
                "owner": "工艺师老周",
                "due_text": "2026-11-29前",
                "due_date": "2026-11-29",
                "priority": "高",
                "overdue": True,
                "evidence_quote": "我负责在2026-11-29前完成PT950对戒内弧刻字和抛光质检。",
            },
            {
                "id": "act-602",
                "task": "确认礼盒丝带定制库存",
                "owner": "张店长",
                "due_text": "2026-11-30前",
                "due_date": "2026-11-30",
                "priority": "中",
                "overdue": True,
                "evidence_quote": "另外礼盒丝带定制要确认库存，这个我来跟进，在2026-11-30前确认完毕。",
            },
            {
                "id": "act-603",
                "task": "将 NGTC 证书扫描件和到店试戴确认短信发给客户",
                "owner": "陈晨",
                "due_text": "2026-12-01前",
                "due_date": "2026-12-01",
                "priority": "高",
                "due_soon": True,
                "evidence_quote": "我负责在2026-12-01前把NGTC证书扫描件和到店试戴确认短信发给客户。",
            },
        ],
        "flags": ["OVERDUE_TASKS"],
    },
}


def sync_meetings() -> dict[str, Any]:
    MEDIA_AUD_DIR.mkdir(parents=True, exist_ok=True)
    raw = read_json(MEETING_DIR / "data" / "meetings.json")

    live_results_path = MEETING_DIR / "docs" / "results" / "results.jsonl"
    live_map: dict[str, dict[str, Any]] = {}
    if live_results_path.exists():
        live_map = {r["meeting_id"]: r for r in read_jsonl(live_results_path)}

    items: list[dict[str, Any]] = []
    for m in raw:
        mid = m["meeting_id"]
        audio_rel = ""
        if m.get("audio_path"):
            aud_src = MEETING_DIR / m["audio_path"]
            if aud_src.exists():
                dst = MEDIA_AUD_DIR / aud_src.name
                if not dst.exists() or dst.stat().st_mtime < aud_src.stat().st_mtime:
                    shutil.copy2(aud_src, dst)
                audio_rel = f"media/audio/{aud_src.name}"

        transcript = m.get("reference_transcript") or m.get("text") or ""
        live_ext = live_map.get(mid)
        schema_data = live_ext if live_ext else MEETING_PREVIEW_SCHEMA.get(mid, {})

        items.append(
            {
                "meeting_id": mid,
                "title": m["title"],
                "meeting_date": m["meeting_date"],
                "input_type": m["input_type"],
                "case_type": m["case_type"],
                "participants": m["participants"],
                "audio_url": audio_rel,
                "transcript": transcript,
                "extraction_mode": "verified_live" if live_ext else "schema_preview",
                "extracted": schema_data,
            }
        )

    return {
        "status": "verified_p0" if live_map else "in_development_preview",
        "items": items,
    }


def main() -> None:
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "crm": sync_crm(),
        "content": sync_content(),
        "meeting": sync_meetings(),
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"[sync_data] OK -> {OUT_JSON.relative_to(STUDIO_DIR)} "
        f"(CRM={len(payload['crm']['records'])}, "
        f"Content={len(payload['content']['items'])}, "
        f"Meetings={len(payload['meeting']['items'])})"
    )


if __name__ == "__main__":
    main()
