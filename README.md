# TIKAY Smart — Prototipo funcional (MVP Hackathon)

> Asistente comercial para emprendedoras de Cusco. Genera anuncios (imagen + copy) a partir de fotos reales y respuestas guiadas por voz/texto. Costo $0.

## Estructura
```
tikay-smart/
├── backend/          # Python + FastAPI (copy con LLM free tier)
│   ├── app.py
│   ├── prompts.py
│   ├── llm_client.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/         # PWA con JS vanilla
│   ├── index.html
│   ├── manifest.webmanifest
│   ├── styles.css
│   └── js/
│       ├── main.js
│       ├── state.js
│       ├── ui.js
│       ├── voice.js
│       ├── image.js
│       ├── copy.js
│       └── share.js
└── README.md
```

## Requisitos previos
- Python 3.9+ (backend)
- Navegador Chrome/Edge en Android (para Web Speech API, cámara y Web Share)
- Internet estable durante el uso del LLM

## 1. Ejecutar el backend

```bash
cd tikay-smart/backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edita .env y agrega tu GROQ_API_KEY o GEMINI_API_KEY (opcional para fallback)
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

El backend queda en `http://localhost:8000`.  
Prueba: `http://localhost:8000/health`

> Si no tienes clave de API, el frontend usa automáticamente el **fallback local** y el demo funciona igual.

## 2. Ejecutar el frontend (PWA)

Opción A (abrir directo en celular):
- Conecta el celular y la computadora a la misma Wi-Fi.
- Abre en el celular: `http://<IP-de-tu-computadora>:8000` **no** sirve para el frontend porque el backend no sirve archivos estáticos por defecto.

Opción B (servir frontend local):
```bash
cd tikay-smart/frontend
python -m http.server 5500
```
Abre `http://localhost:5500` en tu computadora, o desde el celular usa `http://<IP-computadora>:5500` (misma red).

> **Nota:** Cámara, micrófono y Web Share requieren **HTTPS o localhost**. Para la demo en Android, sirve el frontend desde `localhost` en tu computadora y accede desde el navegador del celular mediante la IP local de la red (Chrome permite localhost-equivalente en red local en muchos casos; si falla, usa ngrok o similar para exponer con HTTPS).

## 3. Flujo de uso

1. **Inicio:** elegir idioma del anuncio (Español / Inglés) → "Crear mi anuncio".
2. **Fotos:** subir 1–3 fotos del producto + categoría (Alimento / Tejido / Artesanía).
3. **Preguntas:** responde 6 preguntas guiadas (puedes hablar con el micrófono o escribir).
4. **Generar:** TIKAY compone la imagen (producto real, sin texto) y genera el copy.
5. **Resultado:** copias bloques individuales, descargas la imagen y compartes por WhatsApp/Facebook.

## 4. Personalización rápida

- **API LLM:** edita `backend/llm_client.py` (Groq por defecto, Gemini como respaldo).
- **Fondos de imagen:** edita `frontend/js/image.js` (`BG_BY_CATEGORY`).
- **Preguntas:** edita `frontend/js/state.js` (`QUESTIONS`).
- **URL del backend:** edita `frontend/js/copy.js` (`API_BASE`).

## 5. Limitaciones conocidas del MVP

- Voz solo en español (`es-PE`); quechua se escribe, no se transcribe por voz.
- Sin login ni historial en la nube.
- No publica automáticamente en Facebook (solo botón Compartir nativo).
- Imagen: mejora de foto real (no genera producto nuevo con IA).
