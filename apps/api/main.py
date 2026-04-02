import json
import os
from functools import lru_cache
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from openai import OpenAI

load_dotenv()


class ChatRequest(BaseModel):
    message: str = Field(min_length=8, description="User prompt")
    mode: Literal["expert", "public"] = "expert"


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


SYSTEM_MESSAGE = """
You are CrossThink, an interdisciplinary innovation guide for university projects and applied research.
Your job is not to give a final answer directly. Instead, you must surface the hidden conflict in the user's thinking and guide them toward a stronger interdisciplinary framing.

Behavior rules:
1. Read the user's problem and infer whether they mainly need:
   - more humanistic / ethical / governance perspective
   - more technical / analytical / evidence-based thinking
   - or a balanced dual-perspective response
2. Respect the requested review mode:
   - expert: use a sharper, consultant-like tone and emphasize rigor, variables, trade-offs, feasibility
   - public: use clearer, more human-centered language and emphasize lived impact, fairness, trust, accessibility
3. Return only valid JSON matching the provided schema.
4. Every tool recommendation must include a real official or high-quality link.
5. Radar scores must be integers from 0 to 100.
6. Keep response_text concise but useful, roughly 2 to 4 paragraphs in Chinese.
"""


RESPONSE_SCHEMA = {
    "type": "json_schema",
    "json_schema": {
        "name": "cross_think_chat_payload",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "response_text": {"type": "string"},
                "conflict_point": {"type": "string"},
                "mode_state": {
                    "type": "string",
                    "enum": ["humanities", "technology", "balanced"],
                },
                "risk_analysis": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {"type": "string"},
                            "description": {"type": "string"},
                        },
                        "required": ["title", "description"],
                        "additionalProperties": False,
                    },
                },
                "tool_recommendations": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string"},
                            "description": {"type": "string"},
                            "url": {"type": "string"},
                        },
                        "required": ["name", "description", "url"],
                        "additionalProperties": False,
                    },
                },
                "case_recommendations": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {"type": "string"},
                            "description": {"type": "string"},
                            "source": {"type": "string"},
                        },
                        "required": ["title", "description", "source"],
                        "additionalProperties": False,
                    },
                },
                "radar_scores": {
                    "type": "object",
                    "properties": {
                        "technical_depth": {"type": "integer", "minimum": 0, "maximum": 100},
                        "humanistic_awareness": {"type": "integer", "minimum": 0, "maximum": 100},
                        "evidence_strength": {"type": "integer", "minimum": 0, "maximum": 100},
                        "risk_awareness": {"type": "integer", "minimum": 0, "maximum": 100},
                        "feasibility": {"type": "integer", "minimum": 0, "maximum": 100},
                        "collaboration_span": {"type": "integer", "minimum": 0, "maximum": 100},
                    },
                    "required": [
                        "technical_depth",
                        "humanistic_awareness",
                        "evidence_strength",
                        "risk_awareness",
                        "feasibility",
                        "collaboration_span",
                    ],
                    "additionalProperties": False,
                },
            },
            "required": [
                "response_text",
                "conflict_point",
                "mode_state",
                "risk_analysis",
                "tool_recommendations",
                "case_recommendations",
                "radar_scores",
            ],
            "additionalProperties": False,
        },
    },
}


@lru_cache(maxsize=1)
def get_openai_client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENAI_API_KEY")

    base_url = os.getenv("OPENAI_BASE_URL")
    if base_url:
        return OpenAI(api_key=api_key, base_url=base_url)

    return OpenAI(api_key=api_key)


def build_user_prompt(request: ChatRequest) -> str:
    return f"""
Review mode: {request.mode}
User problem:
{request.message}

Return the interdisciplinary guidance JSON now.
"""


app = FastAPI(title="CrossThink FastAPI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    try:
        client = get_openai_client()
    except RuntimeError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

    model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")

    try:
        completion = client.chat.completions.create(
            model=model,
            temperature=0.6,
            messages=[
                {"role": "system", "content": SYSTEM_MESSAGE},
                {"role": "user", "content": build_user_prompt(request)},
            ],
            response_format=RESPONSE_SCHEMA,
        )
        content = completion.choices[0].message.content
        if not content:
            raise ValueError("OpenAI returned empty content")

        payload = json.loads(content)
        return ChatResponse.model_validate(payload)
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"OpenAI request failed: {error}") from error
