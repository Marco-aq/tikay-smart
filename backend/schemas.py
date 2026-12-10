"""Schemas compartidos (documentación rápida; validación vive en app.py)."""

ANSWER_FIELDS = [
    "language",
    "category",
    "product",
    "materials_or_ingredients",
    "special",
    "audience_or_occasion",
    "price",
    "contact_delivery",
    "photo_count",
]

COPY_FIELDS = [
    "title",
    "description",
    "hashtags",
    "cta",
    "price_display",
    "whatsapp_text",
]

CATEGORIES = ["alimento", "tejido", "artesania"]
LANGUAGES = ["es", "en"]
