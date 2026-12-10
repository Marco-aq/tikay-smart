/* TIKAY Smart — Render de pantallas y controles */

import { state, QUESTIONS, currentQuestion, allCoreAnswered, addPhoto, removePhoto, setLanguage, setCategory } from "./state.js";
import { startListening, stopListening, isListening, isVoiceSupported } from "./voice.js";
import { composeImage, downloadImage } from "./image.js";
import { generateCopy, analyzeBusiness } from "./copy.js";
import { shareAnnouncement, openWhatsApp } from "./share.js";

const BACKEND_URL = "http://localhost:8000";

let voiceBtn, voiceStatus, answerInput, qNext, qBack;
let photosContainer, photoCount, camBtn, galBtn, fileInput;
let resultTitle, resultDesc, resultHashtags, resultCta, resultPrice, resultWa;
let resultImg, downloadImgBtn;

export function initUI() {
  document.getElementById("btn-open-app").addEventListener("click", () => showScreen("screen-home"));
  document.getElementById("btn-hero-start").addEventListener("click", () => showScreen("screen-home"));
  bindHome();
  bindPhotos();
  bindQuestions();
  bindResult();
  bindBusiness();
}

function bindHome() {
  const btnStart = document.getElementById("btn-start");
  const langSel = document.getElementById("lang-select");
  langSel.addEventListener("change", (e) => setLanguage(e.target.value));
  btnStart.addEventListener("click", () => showScreen("screen-photos"));
  document.getElementById("btn-business").addEventListener("click", () => showScreen("screen-business"));
}

function bindBusiness() {
  document.getElementById("btn-business-back").addEventListener("click", () => showScreen("screen-home"));
  document.getElementById("btn-business-run").addEventListener("click", async () => {
    const resultEl = document.getElementById("business-result");
    resultEl.textContent = "Analizando...";
    try {
      const data = await analyzeBusiness({
        product: document.getElementById("business-product").value,
        category: document.getElementById("business-category").value,
        price: Number(document.getElementById("business-price").value || 0),
        unit_cost: Number(document.getElementById("business-cost").value || 0),
        monthly_sales: Number(document.getElementById("business-sales").value || 0),
        business_stage: document.getElementById("business-stage").value,
      });
      resultEl.innerHTML = `<h3>Diagnóstico</h3><p><strong>Margen:</strong> ${data.gross_margin}% · <strong>Ganancia mensual:</strong> S/ ${data.monthly_profit}</p><h3>Clientes potenciales</h3><ul>${data.customer_segments.map(x => `<li>${x}</li>`).join("")}</ul><h3>Canales recomendados</h3><ul>${data.recommended_channels.map(x => `<li>${x}</li>`).join("")}</ul><h3>Recomendaciones</h3><ul>${data.recommendations.map(x => `<li>${x}</li>`).join("")}</ul><p class="hint">Catálogo/QR: ${data.qr_text}</p>`;
    } catch (error) { resultEl.textContent = "No se pudo conectar con el backend. Intenta nuevamente."; }
  });
}

function bindPhotos() {
  photosContainer = document.getElementById("photo-list");
  photoCount = document.getElementById("photo-count");
  camBtn = document.getElementById("btn-camera");
  galBtn = document.getElementById("btn-gallery");
  fileInput = document.getElementById("file-input");
  qNext = document.getElementById("btn-photos-next");

  const catSel = document.getElementById("cat-select");
  catSel.addEventListener("change", (e) => setCategory(e.target.value));

  camBtn.addEventListener("click", () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      // Abrir cámara directamente
      fileInput.accept = "image/*";
      fileInput.capture = "environment";
      fileInput.click();
    } else {
      fileInput.click();
    }
  });
  galBtn.addEventListener("click", () => {
    fileInput.capture = "";
    fileInput.click();
  });

  fileInput.addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) addPhoto(f);
    renderPhotos();
    fileInput.value = "";
  });

  document.getElementById("btn-photos-back").addEventListener("click", () => showScreen("screen-home"));
  qNext.addEventListener("click", () => {
    if (state.photos.length === 0) return;
    showScreen("screen-questions");
  });
}

function renderPhotos() {
  photosContainer.innerHTML = "";
  state.photos.forEach((p, i) => {
    const div = document.createElement("div");
    div.className = "photo-item";
    div.innerHTML = `<img src="${p.preview}" alt="${p.name}"><div class="del">×</div>`;
    div.querySelector(".del").addEventListener("click", () => {
      removePhoto(i);
      renderPhotos();
    });
    photosContainer.appendChild(div);
  });
  photoCount.textContent = `${state.photos.length} foto${state.photos.length !== 1 ? "s" : ""} seleccionada${state.photos.length !== 1 ? "s" : ""}`;
  qNext.disabled = state.photos.length === 0;
  qNext.classList.toggle("btn-disabled", state.photos.length === 0);
}

function bindQuestions() {
  voiceBtn = document.getElementById("btn-mic");
  voiceStatus = document.getElementById("voice-status");
  answerInput = document.getElementById("answer-input");
  const qBack = document.getElementById("btn-q-back");
  const qNext = document.getElementById("btn-q-next");

  if (!isVoiceSupported()) {
    voiceBtn.style.display = "none";
    voiceStatus.textContent = "Voz no disponible; escribe tu respuesta.";
  }

  voiceBtn.addEventListener("click", async () => {
    if (isListening()) {
      stopListening();
      voiceBtn.classList.remove("listening");
      voiceStatus.textContent = "";
      return;
    }
    voiceBtn.classList.add("listening");
    voiceStatus.textContent = "Escuchando...";
    startListening(
      (text) => {
        answerInput.value = text;
        voiceStatus.textContent = "Escrito. Revisa y continúa.";
        voiceBtn.classList.remove("listening");
        updateNext();
      },
      (err) => {
        voiceBtn.classList.remove("listening");
        voiceStatus.textContent = err ? "Voz falló. Escribe tu respuesta." : "";
      }
    );
  });

  answerInput.addEventListener("input", () => {
    const idx = getCurrentQuestionIndex();
    const key = QUESTIONS[idx].key;
    state.setAnswer(key, answerInput.value);
    updateNext();
  });

  qBack.addEventListener("click", () => {
    const idx = Math.max(0, getCurrentQuestionIndex() - 1);
    // Retroceder limpiando la respuesta actual para reingresar
    const key = QUESTIONS[idx].key;
    state.setAnswer(key, "");
    renderQuestion(idx);
  });

  qNext.addEventListener("click", () => {
    const idx = getCurrentQuestionIndex();
    if (idx < QUESTIONS.length - 1) {
      renderQuestion(idx + 1);
    } else {
      generateAndShow();
    }
  });
}

function getCurrentQuestionIndex() {
  let answered = 0;
  for (const q of QUESTIONS) {
    const v = String(state.answers[q.key] || "").trim();
    if (v) answered++; else break;
  }
  return Math.min(answered, QUESTIONS.length - 1);
}

function renderQuestion(idx) {
  const q = QUESTIONS[idx];
  document.getElementById("question-title").textContent = q.title;
  document.getElementById("question-sub").textContent = q.sub;
  document.getElementById("progress-num").textContent = idx + 1;
  document.getElementById("progress-text").textContent = `Pregunta ${idx + 1} de ${QUESTIONS.length}`;
  document.getElementById("progress-fill").style.width = `${((idx + 1) / QUESTIONS.length) * 100}%`;

  answerInput.value = state.answers[q.key] || "";
  answerInput.disabled = false;
  answerInput.focus();

  const back = document.getElementById("btn-q-back");
  const next = document.getElementById("btn-q-next");
  back.disabled = idx === 0;
  back.classList.toggle("btn-disabled", idx === 0);

  const last = idx === QUESTIONS.length - 1;
  next.textContent = last ? "Generar anuncio" : "Siguiente";
  updateNext();
}

function updateNext() {
  const idx = getCurrentQuestionIndex();
  const next = document.getElementById("btn-q-next");
  const hasCurrent = String(state.answers[QUESTIONS[idx].key] || "").trim().length > 0;
  next.disabled = !hasCurrent;
  next.classList.toggle("btn-disabled", !hasCurrent);
}

async function generateAndShow() {
  showScreen("screen-generating");

  try {
    // 1) Componer imagen
    const dataUrl = await composeImage(state.photos, state.category);

    // 2) Generar copy vía API
    const payload = {
      language: state.language,
      category: state.category,
      ...state.answers,
      photo_count: state.photos.length,
    };
    const copy = await generateCopy(payload);

    state.result = { imageDataUrl: dataUrl, copy };
    showResult();
  } catch (e) {
    console.error(e);
    alert("Ocurrió un error generando el anuncio. Intenta de nuevo.");
    showScreen("screen-questions");
  }
}

function showResult() {
  const { imageDataUrl, copy } = state.result;
  document.getElementById("result-img").src = imageDataUrl;
  document.getElementById("copy-title").textContent = copy.title;
  document.getElementById("copy-desc").textContent = copy.description;
  document.getElementById("copy-hashtags").textContent = copy.hashtags.join(" ");
  document.getElementById("copy-cta").textContent = copy.cta;
  document.getElementById("copy-price").textContent = copy.price_display;
  document.getElementById("copy-wa").textContent = copy.whatsapp_text;
  showScreen("screen-result");
}

function bindResult() {
  document.getElementById("btn-download-img").addEventListener("click", () => {
    downloadImage(state.result.imageDataUrl);
  });

  document.querySelectorAll(".btn-copy").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const target = e.target.dataset.target;
      const map = {
        title: "copy-title",
        desc: "copy-desc",
        hashtags: "copy-hashtags",
        cta: "copy-cta",
        price: "copy-price",
        wa: "copy-wa",
      };
      const el = document.getElementById(map[target]);
      navigator.clipboard.writeText(el.textContent).then(() => {
        const old = btn.textContent;
        btn.textContent = "✅";
        setTimeout(() => btn.textContent = old, 1200);
      });
    });
  });

  document.getElementById("btn-copy-all").addEventListener("click", () => {
    const c = state.result.copy;
    const all = `
${c.title}

${c.description}

${c.hashtags.join(" ")}

${c.cta}

${c.price_display}

${c.whatsapp_text}
`.trim();
    navigator.clipboard.writeText(all);
  });

  document.getElementById("btn-share").addEventListener("click", async () => {
    const c = state.result.copy;
    const text = `${c.title}\n${c.description}\n${c.hashtags.join(" ")}\n${c.cta}\n${c.price_display}\n${c.whatsapp_text}`;
    await shareAnnouncement(state.result.imageDataUrl, text);
  });

  document.getElementById("btn-new").addEventListener("click", () => {
    state.photos = [];
    state.photo_count = 0;
    state.answers = { product: "", materials_or_ingredients: "", special: "", audience_or_occasion: "", price: "", contact_delivery: "" };
    state.result = null;
    renderPhotos();
    showScreen("screen-photos");
  });
}

export function showScreen(id) {
  document.getElementById("landing").classList.remove("active");
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "screen-questions") renderQuestion(getCurrentQuestionIndex());
}
