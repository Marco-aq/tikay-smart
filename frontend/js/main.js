/* TIKAY Smart — Punto de entrada */

import { initUI, showScreen } from "./ui.js";
import { state } from "./state.js";

document.addEventListener("DOMContentLoaded", () => {
  // Idioma por defecto del selector
  const langSel = document.getElementById("lang-select");
  if (langSel) {
    state.language = langSel.value;
    langSel.addEventListener("change", (e) => { state.language = e.target.value; });
  }

  initUI();
  showScreen("screen-home");

  // PWA install prompt (opcional)
  let deferredPrompt;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    // Opcional: mostrar botón "Instalar app"
  });
});
