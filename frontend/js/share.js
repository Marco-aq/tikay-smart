/* TIKAY Smart — Compartir nativo y fallbacks */

export async function shareAnnouncement(dataUrl, text) {
  const hasShare = !!navigator.share;
  const hint = document.getElementById("share-hint");

  // Intentar convertir a archivo para Web Share
  let file = null;
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    file = new File([blob], "anuncio-tikay.jpg", { type: "image/jpeg" });
  } catch (e) {
    console.warn("No se pudo crear archivo", e);
  }

  if (hasShare && file) {
    try {
      await navigator.share({
        title: "TIKAY Smart — Mi anuncio",
        text: text,
        files: [file],
      });
      hint.textContent = "¡Compartido!";
      hint.style.color = "#166534";
      return true;
    } catch (e) {
      console.warn("Web Share cancelado o falló", e);
    }
  }

  // Fallbacks
  if (file) {
    const a = document.createElement("a");
    a.download = "anuncio-tikay.jpg";
    a.href = dataUrl;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
  if (navigator.clipboard && text) {
    await navigator.clipboard.writeText(text).catch(() => {});
  }
  hint.textContent = "Imagen descargada y texto copiado. Pega en WhatsApp o Facebook.";
  hint.style.color = "#666";
  return false;
}

export function openWhatsApp(text) {
  const url = "https://wa.me/?text=" + encodeURIComponent(text);
  window.open(url, "_blank");
}
