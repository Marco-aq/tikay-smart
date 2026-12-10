"""TIKAY Smart — Backend mínimo para generación de copy de anuncios."""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from prompts import build_prompt
from llm_client import generate_copy

load_dotenv()

app = FastAPI(title="TIKAY Smart API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnswerInput(BaseModel):
    language: str = "es"
    category: str = "artesania"
    product: str = ""
    materials_or_ingredients: str = ""
    special: str = ""
    audience_or_occasion: str = ""
    price: str = ""
    contact_delivery: str = ""
    photo_count: int = 1


class CopyOutput(BaseModel):
    title: str
    description: str
    hashtags: list[str]
    cta: str
    price_display: str
    whatsapp_text: str


@app.get("/health")
def health():
    return {"status": "ok", "service": "tikay-smart"}


@app.post("/api/generate-copy", response_model=CopyOutput)
def api_generate_copy(payload: AnswerInput):
    try:
        result = generate_copy(payload.model_dump())
        return CopyOutput(**result)
    except Exception as exc:
        # Fallback local si todo falla
        from llm_client import local_fallback_copy
        return local_fallback_copy(payload.model_dump())
