export type FactFields = {
  category?: string[];
  budget?: string[];
  style?: string[];
  purpose?: string[];
  time?: string[];
};

export type CrmModelRun = {
  state: string | null;
  error: string | null;
  facts: FactFields;
  intent: string | null;
  matches: Record<string, boolean>;
  seconds: number | null;
};

export type CrmRecord = {
  message_id: string;
  customer_id: string;
  source: string;
  text: string;
  split: string;
  expected_intent: string | null;
  expected_facts: FactFields;
  transformers: CrmModelRun;
  ollama: CrmModelRun;
};

export type CrmSplitStats = {
  n: number;
  done: number;
  intent_matches: number;
  strict_fields: {
    category: number;
    budget: number;
    style: number;
    purpose: number;
    time: number;
  };
  median_s: number;
  p95_s: number;
};

export type CrmSummary = {
  backend: string;
  samples: number;
  inquiries: number;
  clients: number;
  simulated_due_local_reminders: number;
  revised_customer: {
    intent: string;
    draft: string;
    facts: FactFields;
  };
  all: CrmSplitStats;
  dev: CrmSplitStats;
  holdout: CrmSplitStats;
};

export type ContentItem = {
  brief_id: string;
  sku_id: string;
  product_name: string;
  category: string;
  case_type: string;
  image_url: string;
  video_url: string;
  confirmed_facts: Record<string, string>;
  status: string;
  visible_features: {
    dominant_colors?: string[];
    silhouette_and_shape?: string[];
    surface_finish?: string[];
    visual_style_tags?: string[];
    composition_notes?: string;
  };
  stripped_vision_claims: string[];
  xhs_titles: string[];
  xhs_body: string;
  xhs_tags: string[];
  video_script: Array<{
    scene: number;
    duration_s: number;
    headline: string;
    subtitle: string;
    voiceover: string;
  }>;
  missing_facts_notes: string[];
  audit_warnings: string[];
  video_meta: {
    width?: number;
    height?: number;
    video_codec?: string;
    audio_codec?: string;
    duration_s?: number;
    size_bytes?: number;
  };
  vision_s: number | null;
  copy_s: number | null;
  render_s: number | null;
};

export type MeetingActionItem = {
  id: string;
  task: string;
  owner: string;
  due_text: string;
  due_date: string;
  priority: string;
  evidence_quote: string;
  time_s?: number;
  overdue?: boolean;
  due_soon?: boolean;
};

export type MeetingItem = {
  meeting_id: string;
  title: string;
  meeting_date: string;
  input_type: 'audio' | 'text';
  case_type: string;
  participants: string[];
  audio_url: string;
  transcript: string;
  extraction_mode: 'verified_live' | 'schema_preview';
  extracted: {
    summary?: string;
    decisions?: Array<{ decision: string; evidence_quote: string; time_s?: number }>;
    action_items?: MeetingActionItem[];
    flags?: string[];
  };
};

export type PortfolioData = {
  generated_at: string;
  crm: {
    repo_url: string;
    status: string;
    summary_transformers: CrmSummary;
    summary_ollama: CrmSummary;
    docker_live_e2e: {
      path: string;
      model: string;
      receipt_http_status: number;
      receipt_latency_s: number;
      e2e_latency_s: number;
      job_state: string;
      client: {
        customer_id: string;
        message_id: string;
        facts: FactFields;
        intent: string;
        reason: string;
        draft: string;
      };
    };
    records: CrmRecord[];
  };
  content: {
    repo_url: string;
    status: string;
    summary: {
      vision_model: string;
      copy_model: string;
      total_products: number;
      generated_ok: number;
      failed: number;
      status_breakdown: Record<string, number>;
      videos_rendered_and_verified: number;
      latency_s: {
        vision_p50: number;
        vision_p95: number;
        copy_p50: number;
        copy_p95: number;
        render_p50: number;
        render_p95: number;
      };
      workflow_check: {
        reviewed_approved: number;
        scheduled: number;
        dashboard: {
          metrics_totals: {
            published: number;
            impressions: number;
            views: number;
            interactions: number;
            dm_inquiries: number;
            avg_engagement_rate: number;
            avg_dm_rate: number;
          };
          by_category: Record<
            string,
            {
              count: number;
              views: number;
              interactions: number;
              dm_inquiries: number;
              engagement_rate: number;
              dm_rate: number;
            }
          >;
        };
      };
    };
    items: ContentItem[];
  };
  meeting: {
    status: string;
    items: MeetingItem[];
  };
};
