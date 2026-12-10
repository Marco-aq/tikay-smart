/* TIKAY Smart — Generación de copy mediante API (con fallback local) */

const API_BASE = "https://tikay-smart-api-uv8p.onrender.com";

export async function generateCopy(payload) {
  try {
    const res = await fetch(`${API_BASE}/api/generate-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("API copy falló, usando fallback local:", err);
    return localFallbackCopy(payload);
  }
}

function localFallbackCopy(p) {
  const lang = p.language || "es";
  const product = p.product || "Mi producto";
  const price = p.price || "";
  const contact = p.contact_delivery || "";

  if (lang === "es" || lang === "qu") {
    return {
      title: `${product} hecho con cariño 🌿`,
      description: `Conoce ${product}, un producto hecho en Cusco con dedicación y tradición.`,
      hashtags: ["#Cusco", "#HechoAMano", "#Emprendedora", "#TikaySmart"],
      cta: "Escríbenos por WhatsApp para saber más 💬",
      price_display: price ? `Precio: ${price}` : "Consultar precio",
      whatsapp_text: `Hola! Me interesa ${product}. ${contact}`.trim(),
    };
  }
  return {
    title: `${product} made with care 🌿`,
    description: `Discover ${product}, a product made in Cusco with dedication and tradition.`,
    hashtags: ["#Cusco", "#Handmade", "#Entrepreneur", "#TikaySmart"],
    cta: "Message us on WhatsApp to learn more 💬",
    price_display: price ? `Price: ${price}` : "Contact for price",
    whatsapp_text: `Hi! I'm interested in ${product}. ${contact}`.trim(),
  };
}

export async function analyzeBusiness(payload) {
  const res = await fetch(`${API_BASE}/api/analyze-business`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
