export type ReviewMode = "expert" | "public";
export type ModeState = "humanities" | "technology" | "balanced";
export type ProviderOption = "dashscope" | "openai";
export type DashScopeModel = "qwen-flash" | "qwen-plus";
export type OpenAIModel = "gpt-4.1-mini";
export type ModelOption = DashScopeModel | OpenAIModel;

export interface RiskItem {
  title: string;
  description: string;
}

export interface ToolRecommendation {
  name: string;
  description: string;
  url: string;
}

export interface CaseRecommendation {
  title: string;
  description: string;
  source: string;
}

export interface RadarScores {
  technical_depth: number;
  humanistic_awareness: number;
  evidence_strength: number;
  risk_awareness: number;
  feasibility: number;
  collaboration_span: number;
}

export interface ChatResponse {
  response_text: string;
  conflict_point: string;
  mode_state: ModeState;
  risk_analysis: RiskItem[];
  tool_recommendations: ToolRecommendation[];
  case_recommendations: CaseRecommendation[];
  radar_scores: RadarScores;
}

export interface ChatRequest {
  message: string;
  mode: ReviewMode;
  provider: ProviderOption;
  model: ModelOption;
  api_key: string;
  base_url: string;
}

export interface HistoryEntry {
  id: string;
  title: string;
  category: string;
  prompt: string;
  response?: ChatResponse;
  createdAt?: string;
}
