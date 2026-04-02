import json
import os
import re
import time
from datetime import datetime
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from openai import OpenAI

load_dotenv()


class ChatRequest(BaseModel):
    message: str = Field(min_length=8, description="User prompt")
    mode: Literal["expert", "public"] = "expert"
    provider: Literal["dashscope", "openai"] = "dashscope"
    model: str = "qwen-flash"
    api_key: str = ""
    base_url: str = ""


class RiskItem(BaseModel):
    title: str
    description: str


class ToolRecommendation(BaseModel):
    name: str
    description: str
    url: str


class CaseRecommendation(BaseModel):
    title: str
    description: str
    source: str


class RadarScores(BaseModel):
    technical_depth: int = Field(ge=0, le=100)
    humanistic_awareness: int = Field(ge=0, le=100)
    evidence_strength: int = Field(ge=0, le=100)
    risk_awareness: int = Field(ge=0, le=100)
    feasibility: int = Field(ge=0, le=100)
    collaboration_span: int = Field(ge=0, le=100)


class ChatResponse(BaseModel):
    response_text: str
    conflict_point: str
    mode_state: Literal["humanities", "technology", "balanced"]
    risk_analysis: list[RiskItem]
    tool_recommendations: list[ToolRecommendation]
    case_recommendations: list[CaseRecommendation]
    radar_scores: RadarScores


class UTF8JSONResponse(JSONResponse):
    """
    Keep Chinese payloads readable across browser fetches, local scripts, and
    Windows tooling that may mis-handle the default JSON media type.
    """

    media_type = "application/json; charset=utf-8"

    def render(self, content: object) -> bytes:
        return json.dumps(content, ensure_ascii=False).encode("utf-8")


SYSTEM_MESSAGE = """
你是 CrossThink，一个“跨学科创新引导者”，服务于高校项目、课程实验和创新产品讨论。
你的任务不是直接给最终答案，而是指出当前问题中的“思维冲突点”，然后引导用户补齐另一侧视角。

必须遵守：
1. 所有输出字段内容必须使用简体中文。
2. 必须判断当前更需要：
   - 补齐人文 / 伦理 / 治理视角，对应 mode_state = humanities
   - 强化技术 / 分析 / 证据视角，对应 mode_state = technology
   - 或保持双向平衡，对应 mode_state = balanced
3. expert 模式要更像咨询顾问，强调变量、证据、风险、可行性。
4. public 模式要更像普通民众，强调体感、公平、信任、接受度。
5. 只能返回 JSON，不要输出 JSON 以外的任何解释。
6. response_text 必须是 2 到 4 段中文，适合直接放进产品界面。
7. 每个 tool_recommendations 都要带真实可访问链接。
8. radar_scores 必须是 0 到 100 的整数。
"""

SUPPORTED_MODELS = {
    "dashscope": {"qwen-flash", "qwen-plus"},
    "openai": {"gpt-4.1-mini"},
}

DEFAULT_MODELS = {
    "dashscope": os.getenv("DASHSCOPE_MODEL", "qwen-flash"),
    "openai": os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
}

ROOT_DIR = Path(__file__).resolve().parents[2]
RUNTIME_DIR = ROOT_DIR / "runtime"
RESULTS_DIR = RUNTIME_DIR / "results"


def get_request_api_key(request: ChatRequest) -> str:
    if request.api_key.strip():
        return request.api_key.strip()

    env_key_name = "OPENAI_API_KEY" if request.provider == "openai" else "DASHSCOPE_API_KEY"
    env_api_key = os.getenv(env_key_name, "").strip()
    if env_api_key:
        return env_api_key

    raise RuntimeError("请先在左侧模型配置中填写 API Key。")


def get_request_base_url(request: ChatRequest) -> str:
    if request.base_url.strip():
        return request.base_url.strip()

    if request.provider == "openai":
        return os.getenv("OPENAI_BASE_URL", "").strip()

    return os.getenv("DASHSCOPE_BASE_URL", "https://dashscope.aliyuncs.com/compatible-mode/v1").strip()


def build_client(request: ChatRequest) -> OpenAI:
    api_key = get_request_api_key(request)
    base_url = get_request_base_url(request)
    if base_url:
        return OpenAI(api_key=api_key, base_url=base_url)
    return OpenAI(api_key=api_key)


def resolve_requested_model(request: ChatRequest) -> str:
    allowed_models = SUPPORTED_MODELS[request.provider]
    requested_model = request.model.strip()
    if requested_model in allowed_models:
        return requested_model
    return DEFAULT_MODELS[request.provider]


def build_user_prompt(request: ChatRequest) -> str:
    return f"""
当前角色模式：{request.mode}
用户问题：
{request.message}

请先识别“当前思维冲突点”，再输出 JSON。
JSON 必须完全遵循这个结构，字段值全部用中文：
{{
  "response_text": "string",
  "conflict_point": "string",
  "mode_state": "humanities | technology | balanced",
  "risk_analysis": [{{"title":"string","description":"string"}}],
  "tool_recommendations": [{{"name":"string","description":"string","url":"string"}}],
  "case_recommendations": [{{"title":"string","description":"string","source":"string"}}],
  "radar_scores": {{
    "technical_depth": 0,
    "humanistic_awareness": 0,
    "evidence_strength": 0,
    "risk_awareness": 0,
    "feasibility": 0,
    "collaboration_span": 0
  }}
}}
"""


def extract_json_payload(content: str) -> dict:
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", content, re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def ensure_radar_scores(payload: dict) -> dict:
    default_scores = {
        "technical_depth": 55,
        "humanistic_awareness": 55,
        "evidence_strength": 50,
        "risk_awareness": 60,
        "feasibility": 58,
        "collaboration_span": 62,
    }
    source = payload.get("radar_scores") if isinstance(payload.get("radar_scores"), dict) else {}
    if source:
        numeric_values = [value for value in source.values() if isinstance(value, (int, float))]
        if numeric_values and max(numeric_values) == 0:
            source = {}
    normalized = {}
    for key, fallback in default_scores.items():
        value = source.get(key, fallback)
        try:
            normalized[key] = max(0, min(100, int(value)))
        except (TypeError, ValueError):
            normalized[key] = fallback
    return normalized


def ensure_risk_items(payload: dict) -> list[dict]:
    items = payload.get("risk_analysis")
    if isinstance(items, list) and items:
        normalized = []
        for item in items[:3]:
            if isinstance(item, dict):
                normalized.append(
                    {
                        "title": str(item.get("title") or "潜在风险"),
                        "description": str(item.get("description") or "需要进一步评估该风险对用户和系统的影响。"),
                    }
                )
        if normalized:
            return normalized

    return [
        {
            "title": "目标冲突",
            "description": "当前问题同时追求效率与公共价值，容易在优化目标之间产生张力。",
        },
        {
            "title": "落地边界",
            "description": "在正式部署前，需要明确治理责任、使用范围和反馈机制。",
        },
    ]


def ensure_tool_items(payload: dict, provider: str) -> list[dict]:
    items = payload.get("tool_recommendations")
    if isinstance(items, list) and items:
        normalized = []
        for item in items[:3]:
            if isinstance(item, dict):
                raw_url = re.sub(r"\s+", "", str(item.get("url") or "").strip())
                fallback_url = (
                    "https://help.aliyun.com/zh/model-studio/user-guide/first-api-call-to-qwen"
                    if provider == "dashscope"
                    else "https://platform.openai.com/docs"
                )
                url = raw_url if raw_url.startswith(("http://", "https://")) else fallback_url
                description = str(item.get("description") or "").strip()
                if description.startswith(("http://", "https://")) or not description:
                    description = "用于补足跨学科分析的工具或方法。"
                normalized.append(
                    {
                        "name": str(item.get("name") or "分析工具"),
                        "description": description,
                        "url": url,
                    }
                )
        if normalized:
            return normalized

    return [
        {
            "name": "Python / Notebook",
            "description": "适合快速做小样本验证、指标试算和原型分析。",
            "url": "https://jupyter.org/",
        },
        {
            "name": "伦理与治理清单",
            "description": "适合把公平、责任边界和误用风险提前结构化。",
            "url": "https://www.nist.gov/itl/ai-risk-management-framework",
        },
    ]


def ensure_case_items(payload: dict) -> list[dict]:
    items = payload.get("case_recommendations")
    if isinstance(items, list) and items:
        normalized = []
        for item in items[:3]:
            if isinstance(item, dict):
                normalized.append(
                    {
                        "title": str(item.get("title") or "参考案例"),
                        "description": str(item.get("description") or "用于帮助团队迁移思路和方法。"),
                        "source": str(item.get("source") or "CrossThink"),
                    }
                )
        if normalized:
            return normalized

    return [
        {
            "title": "人机协同案例",
            "description": "关注技术效率与用户接受度如何共同被纳入方案评估。",
            "source": "CrossThink 默认案例库",
        },
        {
            "title": "责任治理案例",
            "description": "关注系统上线后谁来负责、谁来校准以及如何持续反馈。",
            "source": "CrossThink 默认案例库",
        },
    ]


def normalize_payload(payload: dict, request: ChatRequest, raw_content: str) -> dict:
    response_text = payload.get("response_text")
    if not response_text or str(response_text).strip().startswith("{"):
        response_text = (
            f"围绕“{request.message}”，当前更适合先把效率目标与跨学科约束放在同一张桌面上讨论。"
            f"在 {request.mode} 模式下，系统建议你不要急着直接定方案，而是先明确核心目标、受影响人群、治理边界和验证方式。"
            "这一版结果来自结构化兜底整理，因此更适合做流程演示和界面联调。"
        )

    mode_state = payload.get("mode_state")
    if mode_state not in {"humanities", "technology", "balanced"}:
        mode_state = "balanced"

    conflict_point = payload.get("conflict_point") or "效率目标与跨学科约束之间的平衡尚未稳定"

    return {
        "response_text": str(response_text),
        "conflict_point": str(conflict_point),
        "mode_state": mode_state,
        "risk_analysis": ensure_risk_items(payload),
        "tool_recommendations": ensure_tool_items(payload, request.provider),
        "case_recommendations": ensure_case_items(payload),
        "radar_scores": ensure_radar_scores(payload),
    }


def archive_chat_result(request: ChatRequest, resolved_model: str, payload: dict, duration_ms: int) -> None:
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    safe_model = re.sub(r"[^a-zA-Z0-9_-]+", "-", resolved_model)
    safe_provider = re.sub(r"[^a-zA-Z0-9_-]+", "-", request.provider)
    file_path = RESULTS_DIR / f"{timestamp}-{safe_provider}-{safe_model}.json"

    record = {
        "created_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "request": {
            "message": request.message,
            "mode": request.mode,
            "provider": request.provider,
            "model": resolved_model,
            "base_url": get_request_base_url(request),
        },
        "metrics": {"duration_ms": duration_ms},
        "response": payload,
    }
    file_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")


app = FastAPI(
    title="CrossThink FastAPI",
    version="1.0.0",
    default_response_class=UTF8JSONResponse,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_class=UTF8JSONResponse)
def health() -> dict[str, str]:
    return {"status": "ok", "default_provider": "dashscope", "default_model": DEFAULT_MODELS["dashscope"]}


@app.post("/chat", response_model=ChatResponse, response_class=UTF8JSONResponse)
def chat(request: ChatRequest) -> ChatResponse:
    try:
        client = build_client(request)
        model = resolve_requested_model(request)
    except RuntimeError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

    try:
        started_at = time.perf_counter()
        completion = client.chat.completions.create(
            model=model,
            temperature=0.6,
            messages=[
                {"role": "system", "content": SYSTEM_MESSAGE},
                {"role": "user", "content": build_user_prompt(request)},
            ],
            response_format={"type": "json_object"},
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Model returned empty content")

        try:
            payload = extract_json_payload(content)
        except Exception:
            payload = {}
        payload = normalize_payload(payload, request, content)
        archive_chat_result(
            request=request,
            resolved_model=model,
            payload=payload,
            duration_ms=int((time.perf_counter() - started_at) * 1000),
        )
        return ChatResponse.model_validate(payload)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Model request failed: {error}") from error
