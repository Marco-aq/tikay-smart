/* TIKAY Smart — Estado del anuncio en curso */

export const state = {
  language: "es",
  category: "artesania",
  photos: [],          // Array de {file, preview, name}
  answers: {
    product: "",
    materials_or_ingredients: "",
    special: "",
    audience_or_occasion: "",
    price: "",
    contact_delivery: "",
  },
  photo_count: 0,
  result: null,        // {imageDataUrl, copy}
};

export const QUESTIONS = [
  { key: "product", title: "¿Qué vendes?", sub: "Ejemplo: Chalina de alpaca, queso, tejido de lana..." },
  { key: "materials_or_ingredients", title: "¿De qué está hecho o qué ingredientes tiene?", sub: "Alpaca, algodón, leche, harina, etc." },
  { key: "special", title: "¿Qué lo hace especial?", sub: "Hecho a mano, receta familiar, tintes naturales..." },
  { key: "audience_or_occasion", title: "¿Para quién es o cuándo se usa?", sub: "Regalo, diario, invierno, celebraciones..." },
  { key: "price", title: "¿Cuánto cuesta?", sub: "Tú defines el precio; TIKAY solo lo presenta." },
  { key: "contact_delivery", title: "¿WhatsApp y dónde entregas?", sub: "Número y zona de entrega (opcional pero recomendado)." },
];

export function setLanguage(lang) { state.language = lang; }
export function setCategory(cat) { state.category = cat; }

export function addPhoto(file) {
  if (state.photos.length >= 3) return false;
  const preview = URL.createObjectURL(file);
  state.photos.push({ file, preview, name: file.name || `foto-${state.photos.length + 1}` });
  state.photo_count = state.photos.length;
  return true;
}

export function removePhoto(index) {
  const p = state.photos[index];
  if (p && p.preview) URL.revokeObjectURL(p.preview);
  state.photos.splice(index, 1);
  state.photo_count = state.photos.length;
}

export function setAnswer(key, value) {
  if (key in state.answers) state.answers[key] = value;
}

export function getCurrentQuestionIndex() {
  let answered = 0;
  for (const q of QUESTIONS) {
    const v = String(state.answers[q.key] || "").trim();
    if (v) answered++;
    else break;
  }
  return Math.min(answered, QUESTIONS.length - 1);
}

export function currentQuestion() {
  const idx = getCurrentQuestionIndex();
  return { index: idx, question: QUESTIONS[idx] };
}

export function allCoreAnswered() {
  const core = ["product", "materials_or_ingredients", "special", "price"];
  return core.every(k => String(state.answers[k] || "").trim().length > 0);
}
