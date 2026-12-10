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

class BusinessInput(BaseModel):
    product: str = ""
    category: str = "alimento"
    price: float = 0
    unit_cost: float = 0
    monthly_sales: int = 0
    business_stage: str = "iniciando"

class BusinessOutput(BaseModel):
    customer_segments: list[str]
    recommended_channels: list[str]
    maturity: str
    gross_margin: float
    monthly_profit: float
    break_even_units: int
    recommendations: list[str]
    qr_text: str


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

@app.post("/api/analyze-business", response_model=BusinessOutput)
def analyze_business(payload: BusinessInput):
    price = max(payload.price, 0)
    unit_cost = max(payload.unit_cost, 0)
    sales = max(payload.monthly_sales, 0)
    margin = round(max(price - unit_cost, 0), 2)
    margin_pct = round((margin / price) * 100, 1) if price else 0
    category = payload.category.lower()
    if category == "alimento":
        segments = ["Vendedoras ambulantes de alimentos", "Puestos de mercado y locales", "Familias y turistas que buscan productos cusqueños"]
        channels = ["WhatsApp y catálogo QR", "Ferias gastronómicas y mercados", "Facebook e Instagram"]
    elif category == "tejido":
        segments = ["Emprendedoras textiles", "Turistas y compradores de regalos", "Tiendas de artesanía y hoteles"]
        channels = ["Catálogo digital", "Ferias y asociaciones", "WhatsApp y redes sociales"]
    else:
        segments = ["Emprendedoras de artesanía", "Turistas y compradores de regalos", "Tiendas locales y organizaciones turísticas"]
        channels = ["Ferias y mercados locales", "WhatsApp, Facebook e Instagram", "Código QR en el puesto"]
    recommendations = [
        "Publica semanalmente en WhatsApp y redes con fotos claras.",
        "Usa un catálogo QR en tu puesto o local.",
        "Registra ventas por canal para reducir desperdicios.",
    ]
    if margin_pct < 30: recommendations.append("Revisa costos o precio: el margen estimado es menor al 30%.")
    if sales == 0: recommendations.append("Define una meta semanal y mide qué canal convierte mejor.")
    product = payload.product.strip() or "producto local"
    return BusinessOutput(customer_segments=segments, recommended_channels=channels,
        maturity=payload.business_stage, gross_margin=margin_pct,
        monthly_profit=round(margin * sales, 2), break_even_units=1 if margin > 0 else 0,
        recommendations=recommendations,
        qr_text=f"Rimay Vende | {product} | Cusco | Contacto por WhatsApp")
