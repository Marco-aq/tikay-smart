/* TIKAY Smart — Composición de imagen en Canvas (Opción A: foto real) */

const BG_BY_CATEGORY = {
  alimento:  "https://images.unsplash.com/photo-1556909017-9520835005e8?w=600&q=80", // mesa/madera cálida
  tejido:    "https://images.unsplash.com/photo-1595883944717-9094835a3159?w=600&q=80", // textil neutro
  artesania: "https://images.unsplash.com/photo-1617167238935-20f95646c113?w=600&q=80", // barro/artesanal
};

export async function loadImageFromUrl(url) {
  const res = await fetch(url);
  const blob = await res.blob();
  return await createImageBitmap(blob);
}

export async function composeImage(photoFiles, category) {
  const W = 1080, H = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Fondo por categoría
  let bg;
  try {
    bg = await loadImageFromUrl(BG_BY_CATEGORY[category] || BG_BY_CATEGORY.artesania);
  } catch (e) {
    console.warn("Fondo no cargado, color sólido", e);
    bg = null;
  }

  if (bg) {
    ctx.drawImage(bg, 0, 0, W, H);
  } else {
    const color = category === "alimento" ? "#fdecec" : category === "tejido" ? "#f3f4f6" : "#fdf5e7";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  }

  // Sombra suave de fondo
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.10)";
  ctx.beginPath();
  ctx.roundRect(60, 60, W - 120, H - 120, 24);
  ctx.fill();
  ctx.restore();

  // Foto principal centrada (contain, esquinas redondeadas)
  if (photoFiles.length === 0) throw new Error("No hay fotos para componer");

  const main = await loadImageFromFile(photoFiles[0].preview || photoFiles[0]);
  const margin = 40;
  const boxW = W - margin * 2;
  const boxH = H - margin * 2;
  const scale = Math.min(boxW / main.width, boxH / main.height);
  const drawW = main.width * scale;
  const drawH = main.height * scale;
  const x = (W - drawW) / 2;
  const y = (H - drawH) / 2;

  // Recorte con esquinas redondeadas
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, drawW - 12, drawH - 12, 18);
  ctx.clip();
  ctx.drawImage(main, x, y, drawW, drawH);
  ctx.restore();

  // Borde ligero alrededor del producto
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, drawW - 12, drawH - 12, 18);
  ctx.stroke();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  return dataUrl;
}

function loadImageFromFile(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function downloadImage(dataUrl, filename = "anuncio-tikay.jpg") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
