"""Cliente LLM con free tier (Groq / Gemini) + fallback local sin red."""
import os
import json
import httpx

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")


def _parse_json_from_text(text: str) -> dict:
    text = text.strip()
    # Extraer bloque JSON si viene envuelto en markdown
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0]
    elif "```" in text:
        text = text.split("```")[1].split("```")[0]
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start:end+1]
    return json.loads(text)


def _local_fallback(answers: dict) -> dict:
    """Copy determinístico sin IA. Garantiza que el demo nunca se quede sin texto."""
    lang = answers.get("language", "es")
    product = answers.get("product", "Mi producto")
    price = answers.get("price", "")
    contact = answers.get("contact_delivery", "")

    if lang == "es":
        title = f"{product} hecho con cariño 🌿"
        desc = f"Conoce {product}, un producto hecho en Cusco con dedicación y tradición."
        hashtags = ["#Cusco", "#HechoAMano", "#Emprendedora", "#TikaySmart"]
        cta = "Escríbenos por WhatsApp para saber más 💬"
        price_display = f"Precio: {price}" if price else "Consultar precio"
        wa = f"Hola! Me interesa {product}. {contact}".strip()
    else:
        title = f"{product} made with care 🌿"
        desc = f"Discover {product}, a product made in Cusco with dedication and tradition."
        hashtags = ["#Cusco", "#Handmade", "#Entrepreneur", "#TikaySmart"]
        cta = "Message us on WhatsApp to learn more 💬"
        price_display = f"Price: {price}" if price else "Contact for price"
        wa = f"Hi! I'm interested in {product}. {contact}".strip()

    return {
        "title": title,
        "description": desc,
        "hashtags": hashtags,
        "cta": cta,
        "price_display": price_display,
        "whatsapp_text": wa,
    }


async def _call_groq(system: str, user: str) -> dict:
    if not GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY no configurada")
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}
    body = {
        "model": "llama-3.1-8b-instant",
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "temperature": 0.4,
        "max_tokens": 600,
    }
    async with httpx.AsyncClient(timeout=25) as client:
        r = await client.post(url, headers=headers, json=body)
        r.raise_for_status()
        data = r.json()
        content = data["choices"][0]["message"]["content"]
        return _parse_json_from_text(content)


async def _call_gemini(system: str, user: str) -> dict:
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY no configurada")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key={GEMINI_API_KEY}"
    body = {
        "contents": [{"parts": [{"text": f"{system}\n\n{user}"}]}],
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 600},
    }
    async with httpx.AsyncClient(timeout=25) as client:
        r = await client.post(url, json=body)
        r.raise_for_status()
        data = r.json()
        content = data["candidates"][0]["content"]["parts"][0]["text"]
        return _parse_json_from_text(content)


async def generate_copy(answers: dict) -> dict:
    from prompts import build_prompt
    system, user = build_prompt(answers)

    # Intento 1: Groq
    try:
        return await _call_groq(system, user)
    except Exception as e_groq:
        print(f"[TIKAY] Groq falló: {e_groq}")

    # Intento 2: Gemini
    try:
        return await _call_gemini(system, user)
    except Exception as e_gemini:
        print(f"[TIKAY] Gemini falló: {e_gemini}")

    # Fallback local (sin red, sin IA)
    print("[TIKAY] Usando fallback local.")
    return _local_fallback(answers)


def local_fallback_copy(answers: dict) -> dict:
    return _local_fallback(answers)
