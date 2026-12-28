// /data/user/0/com.antigravity.mobile/files/.gemini/antigravity-app/scratch/sgushchenka-3d/textures.js
import * as THREE from "./vendor/three.module.min.js";

const LABEL_W = 2048;
const LABEL_H = 1024;

const PALETTES = {
  classic: {
    base: "#f8f4ea",
    bandPrimary: "#0e4396",
    bandDeep: "#08295f",
    bandMid: "#1e5ec0",
    bandLight: "#d5e4f8",
    gold: "#c79647",
    goldDark: "#8f6524",
    ink: "#0b2452",
    inkSoft: "#284878",
    ribbonTop: "ГОСТ 31688-2012",
    heroTitle: "МОЛОКО",
    subTitle: "ЦЕЛЬНОЕ СГУЩЁННОЕ",
    subTitle2: "С САХАРОМ",
    badgePct: "8,5%",
    badgeLabel: "ЖИРНОСТИ",
    flavorTag: "КЛАССИЧЕСКОЕ",
    kcal: "328 ккал",
    kj: "1380 кДж",
    protein: "7,2 г",
    fat: "8,5 г",
    carbs: "56,0 г",
    shelf: "12 месяцев",
    ean: "4607081319392",
    stamp: "ИЗ ЦЕЛЬНОГО МОЛОКА",
    processNote: "Щадящее вакуумное сгущение",
  },
  boiled: {
    base: "#fbf0dd",
    bandPrimary: "#7c3b11",
    bandDeep: "#461e06",
    bandMid: "#a6541e",
    bandLight: "#ecd0a6",
    gold: "#dda34c",
    goldDark: "#966120",
    ink: "#471f07",
    inkSoft: "#713d1c",
    ribbonTop: "ГОСТ 31688-2012",
    heroTitle: "ВАРЁНОЕ",
    subTitle: "СГУЩЁННОЕ МОЛОКО",
    subTitle2: "С САХАРОМ",
    badgePct: "8,5%",
    badgeLabel: "ТОМЛЕНИЕ 4 Ч",
    flavorTag: "КАРАМЕЛЬНОЕ",
    kcal: "336 ккал",
    kj: "1410 кДж",
    protein: "7,0 г",
    fat: "8,5 г",
    carbs: "57,5 г",
    shelf: "8 месяцев",
    ean: "4607081319408",
    stamp: "МЕДЛЕННАЯ КАРАМЕЛИЗАЦИЯ",
    processNote: "4 часа томления в закрытой банке",
  },
};

function drawDiamondRibbon(ctx, y, height, count, primary, light, gold) {
  const step = LABEL_W / count;
  ctx.fillStyle = primary;
  ctx.fillRect(0, y, LABEL_W, height);

  ctx.fillStyle = light;
  for (let i = 0; i < count; i++) {
    const cx = i * step + step * 0.5;
    const cy = y + height * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, y + height * 0.14);
    ctx.lineTo(cx + step * 0.36, cy);
    ctx.lineTo(cx, y + height * 0.86);
    ctx.lineTo(cx - step * 0.36, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(cx, cy, height * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = light;
  }

  // Crisp gold pinstripes bracketing the ribbon
  ctx.fillStyle = gold;
  ctx.fillRect(0, y - 5, LABEL_W, 5);
  ctx.fillRect(0, y + height, LABEL_W, 5);
}

function drawScallopWave(ctx, y, amp, count, color, fillAbove) {
  const step = LABEL_W / count;
  ctx.fillStyle = color;
  ctx.beginPath();
  if (fillAbove) {
    ctx.moveTo(0, y - amp - 6);
  } else {
    ctx.moveTo(0, y + amp + 6);
  }
  for (let i = 0; i <= count; i++) {
    const x = i * step;
    const mid = x - step * 0.5;
    if (i === 0) {
      ctx.lineTo(x, y);
    } else {
      ctx.quadraticCurveTo(mid, fillAbove ? y + amp : y - amp, x, y);
    }
  }
  if (fillAbove) {
    ctx.lineTo(LABEL_W, y - amp - 6);
  } else {
    ctx.lineTo(LABEL_W, y + amp + 6);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSealMedallion(ctx, cx, cy, r, p) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer scalloped ring
  const lobes = 24;
  ctx.beginPath();
  for (let i = 0; i <= lobes * 2; i++) {
    const a = (i / (lobes * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.91;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = p.gold;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.80, 0, Math.PI * 2);
  ctx.fillStyle = p.base;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.bandPrimary;
  ctx.stroke();

  ctx.fillStyle = p.bandPrimary;
  ctx.font = "700 18px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("1939", 0, -r * 0.22);

  ctx.font = "700 14px 'Manrope', sans-serif";
  ctx.fillText("ЗНАК", 0, r * 0.14);
  ctx.fillText("ВКУСА", 0, r * 0.36);

  ctx.restore();
}

function drawMilkDropIcon(ctx, cx, cy, scale, color, highlight) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(18, -10, 26, 8, 22, 22);
  ctx.arc(0, 18, 22.5, 0.16, Math.PI - 0.16, false);
  ctx.bezierCurveTo(-26, 8, -18, -10, 0, -34);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Inner specular curve
  ctx.beginPath();
  ctx.moveTo(-7, 2);
  ctx.quadraticCurveTo(-13, 16, -6, 26);
  ctx.strokeStyle = highlight;
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.restore();
}

function drawBarcode(ctx, x, y, w, h, code) {
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  const innerX = x + 16;
  const barW = w - 32;
  const barH = h - 38;
  const barY = y + 12;

  ctx.fillStyle = "#111111";
  let cursor = innerX;
  const seed = code.split("").map((c) => c.charCodeAt(0));
  for (let i = 0; i < 42; i++) {
    const isGuard = i === 0 || i === 1 || i === 20 || i === 21 || i === 40 || i === 41;
    const width = isGuard ? 3 : ((seed[i % seed.length] + i * 7) % 4) + 1.5;
    const gap = isGuard ? 3 : ((seed[(i + 3) % seed.length] + i * 3) % 3) + 2;
    const extraH = isGuard ? 10 : 0;
    if (cursor + width > innerX + barW) break;
    ctx.fillRect(cursor, barY, width, barH + extraH);
    cursor += width + gap;
  }

  ctx.font = "600 18px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillText(code.slice(0, 1) + " " + code.slice(1, 7) + " " + code.slice(7), x + w * 0.5, y + h - 7);
  ctx.restore();
}

export function buildLabelTexture(flavor = "classic") {
  const p = PALETTES[flavor] || PALETTES.classic;
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_W;
  canvas.height = LABEL_H;
  const ctx = canvas.getContext("2d");

  // 1. Creamy paper base with subtle vertical paper gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, LABEL_H);
  bgGrad.addColorStop(0, p.base);
  bgGrad.addColorStop(0.5, "#ffffff");
  bgGrad.addColorStop(1, p.base);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, LABEL_W, LABEL_H);

  // Fine tactile horizontal paper linen lines
  ctx.fillStyle = "rgba(0,0,0,0.015)";
  for (let y = 0; y < LABEL_H; y += 4) {
    ctx.fillRect(0, y, LABEL_W, 1);
  }

  // 2. Signature Soviet-classic top & bottom bands
  ctx.fillStyle = p.bandDeep;
  ctx.fillRect(0, 0, LABEL_W, 92);
  ctx.fillStyle = p.bandPrimary;
  ctx.fillRect(0, 92, LABEL_W, 38);
  drawScallopWave(ctx, 130, 18, 48, p.bandPrimary, true);

  drawDiamondRibbon(ctx, 174, 52, 42, p.bandPrimary, p.bandLight, p.gold);

  // Lower band composition
  drawDiamondRibbon(ctx, LABEL_H - 226, 52, 42, p.bandPrimary, p.bandLight, p.gold);
  drawScallopWave(ctx, LABEL_H - 130, 18, 48, p.bandPrimary, false);
  ctx.fillStyle = p.bandPrimary;
  ctx.fillRect(0, LABEL_H - 130, LABEL_W, 38);
  ctx.fillStyle = p.bandDeep;
  ctx.fillRect(0, LABEL_H - 92, LABEL_W, 92);

  // Subtle decorative faint repeating stripes in white center belt
  ctx.fillStyle = p.bandLight;
  ctx.globalAlpha = 0.25;
  for (let x = 0; x < LABEL_W; x += 48) {
    ctx.fillRect(x, 238, 12, LABEL_H - 476);
  }
  ctx.globalAlpha = 1;

  // Classic royal central band behind front artwork
  const bandY = 304;
  const bandH = 416;
  const midGrad = ctx.createLinearGradient(0, bandY, 0, bandY + bandH);
  midGrad.addColorStop(0, p.bandPrimary);
  midGrad.addColorStop(0.5, p.bandMid);
  midGrad.addColorStop(1, p.bandDeep);
  ctx.fillStyle = midGrad;
  ctx.fillRect(0, bandY, LABEL_W, bandH);

  // Gold horizontal double rules framing the central band
  ctx.fillStyle = p.gold;
  ctx.fillRect(0, bandY - 9, LABEL_W, 5);
  ctx.fillRect(0, bandY + 6, LABEL_W, 3);
  ctx.fillRect(0, bandY + bandH - 9, LABEL_W, 3);
  ctx.fillRect(0, bandY + bandH + 4, LABEL_W, 5);

  // White decorative diamond dots along top & bottom dark header/footer
  ctx.fillStyle = p.base;
  ctx.font = "600 22px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 4; i++) {
    const tx = i * 512 + 256;
    ctx.fillText("БЕЛОЕ ЗОЛОТО   ·   " + p.ribbonTop, tx, 46);
    ctx.fillText("НАТУРАЛЬНЫЙ ПРОДУКТ   ·   МАССА НЕТТО 380 г", tx, LABEL_H - 46);
  }

  // Subtle decorative lace ovals along the middle band sides (left & right around the can)
  for (const sx of [0, LABEL_W * 0.5, LABEL_W]) {
    ctx.save();
    ctx.strokeStyle = p.gold;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(sx, LABEL_H * 0.5, 118, 152, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // =========================================================================
  // FRONT HERO FACE (centered at u = 0.25 -> x = 512 px)
  // After cylinder.rotateY(-Math.PI/2), u = 0.25 faces directly +Z!
  // =========================================================================
  const fcx = LABEL_W * 0.25; // 512
  const fcy = LABEL_H * 0.5;  // 512

  // Outer drop shadow glow behind cartouche
  ctx.save();
  ctx.shadowColor = "rgba(5, 14, 34, 0.35)";
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.ellipse(fcx, fcy, 336, 214, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.gold;
  ctx.fill();
  ctx.restore();

  // Concentric ornate oval cartouche rings
  ctx.beginPath();
  ctx.ellipse(fcx, fcy, 324, 202, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.bandDeep;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(fcx, fcy, 312, 190, 0, 0, Math.PI * 2);
  ctx.fillStyle = p.base;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(fcx, fcy, 296, 174, 0, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.bandPrimary;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(fcx, fcy, 288, 166, 0, 0, Math.PI * 2);
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = p.goldDark;
  ctx.stroke();
  ctx.setLineDash([]);

  // Brand crown + milk drop crest inside cartouche top
  drawMilkDropIcon(ctx, fcx, fcy - 110, 0.72, p.bandPrimary, p.base);
  ctx.fillStyle = p.goldDark;
  ctx.font = "600 17px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("· БЕЛОЕ ЗОЛОТО ·", fcx, fcy - 66);

  // Monumental serif title
  ctx.fillStyle = p.ink;
  ctx.font = "700 98px 'Cormorant Garamond', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(p.heroTitle, fcx, fcy - 4);

  // Hairline divider with center diamond
  ctx.strokeStyle = p.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(fcx - 186, fcy + 52);
  ctx.lineTo(fcx - 16, fcy + 52);
  ctx.moveTo(fcx + 16, fcy + 52);
  ctx.lineTo(fcx + 186, fcy + 52);
  ctx.stroke();
  ctx.fillStyle = p.gold;
  ctx.beginPath();
  ctx.moveTo(fcx, fcy + 43);
  ctx.lineTo(fcx + 9, fcy + 52);
  ctx.lineTo(fcx, fcy + 61);
  ctx.lineTo(fcx - 9, fcy + 52);
  ctx.closePath();
  ctx.fill();

  // Subtitles
  ctx.fillStyle = p.bandPrimary;
  ctx.font = "800 26px 'Manrope', sans-serif";
  ctx.fillText(p.subTitle, fcx, fcy + 88);
  ctx.font = "700 20px 'Manrope', sans-serif";
  ctx.fillStyle = p.inkSoft;
  ctx.fillText(p.subTitle2, fcx, fcy + 120);

  // Gold ribbon badge on the right side of the front cartouche
  drawSealMedallion(ctx, fcx + 268, fcy - 138, 54, p);

  // Bottom-center crisp pill above bottom wave (fat content & weight)
  ctx.fillStyle = p.bandDeep;
  ctx.beginPath();
  ctx.roundRect(fcx - 146, 738, 140, 48, 24);
  ctx.fill();
  ctx.fillStyle = p.base;
  ctx.font = "700 23px 'Manrope', sans-serif";
  ctx.fillText(p.badgePct, fcx - 76, 762);

  ctx.fillStyle = p.gold;
  ctx.beginPath();
  ctx.roundRect(fcx + 6, 738, 140, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 22px 'Manrope', sans-serif";
  ctx.fillText("380 г", fcx + 76, 762);

  // Top center micro flavor tag above cartouche
  ctx.fillStyle = p.ink;
  ctx.font = "700 20px 'IBM Plex Mono', monospace";
  ctx.fillText(p.flavorTag + " · " + p.badgeLabel, fcx, 260);

  // =========================================================================
  // BACK NUTRITION & BARCODE FACE (centered at u = 0.75 -> x = 1536 px)
  // =========================================================================
  const bcx = LABEL_W * 0.75; // 1536
  const bcy = LABEL_H * 0.5;

  // Clean crisp cream specification card across the back
  ctx.save();
  ctx.shadowColor = "rgba(5, 14, 34, 0.28)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = p.base;
  ctx.beginPath();
  ctx.roundRect(bcx - 318, 268, 636, 488, 26);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = p.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bcx - 306, 280, 612, 464, 18);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = p.bandPrimary;
  ctx.font = "700 22px 'IBM Plex Mono', monospace";
  ctx.fillText("БЕЛОЕ ЗОЛОТО · " + p.ribbonTop, bcx - 274, 326);

  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bcx - 274, 348);
  ctx.lineTo(bcx + 274, 348);
  ctx.stroke();

  // Ingredients
  ctx.fillStyle = p.ink;
  ctx.font = "800 21px 'Manrope', sans-serif";
  ctx.fillText("СОСТАВ:", bcx - 274, 384);
  ctx.fillStyle = p.inkSoft;
  ctx.font = "500 20px 'Manrope', sans-serif";
  ctx.fillText("Молоко цельное, молоко обезжиренное,", bcx - 274, 414);
  ctx.fillText("сахар (сахароза), лактоза. Без растительных жиров.", bcx - 274, 442);

  // Process note (kept clear of stamp circle)
  ctx.fillStyle = p.goldDark;
  ctx.font = "600 18px 'Manrope', sans-serif";
  ctx.fillText("★  " + p.processNote, bcx - 274, 488);

  // Nutrition grid (left half)
  ctx.fillStyle = p.ink;
  ctx.font = "800 19px 'Manrope', sans-serif";
  ctx.fillText("НА 100 г ПРОДУКТА:", bcx - 274, 532);

  const nutRows = [
    ["Белки", p.protein],
    ["Жиры", p.fat],
    ["Углеводы", p.carbs],
    ["Энергия", p.kcal],
  ];
  nutRows.forEach(([k, v], idx) => {
    const ry = 568 + idx * 36;
    ctx.fillStyle = p.inkSoft;
    ctx.font = "500 19px 'Manrope', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(k, bcx - 274, ry);
    ctx.fillStyle = p.ink;
    ctx.font = "700 19px 'IBM Plex Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText(v, bcx - 16, ry);
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.beginPath();
    ctx.moveTo(bcx - 274, ry + 14);
    ctx.lineTo(bcx - 16, ry + 14);
    ctx.stroke();
  });

  // Barcode (right bottom)
  drawBarcode(ctx, bcx + 18, 534, 256, 132, p.ean);

  // Date & storage stamp
  ctx.textAlign = "left";
  ctx.fillStyle = p.inkSoft;
  ctx.font = "500 17px 'IBM Plex Mono', monospace";
  ctx.fillText("ХРАНЕНИЕ: 0…+10 °C · " + p.shelf, bcx - 274, 718);

  // Circular vintage stamp on back upper right
  ctx.save();
  ctx.translate(bcx + 218, 412);
  ctx.rotate(-0.18);
  ctx.strokeStyle = p.bandPrimary;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = p.bandPrimary;
  ctx.textAlign = "center";
  ctx.font = "700 13px 'IBM Plex Mono', monospace";
  ctx.fillText("100%", 0, -14);
  ctx.font = "700 10px 'Manrope', sans-serif";
  ctx.fillText("ЦЕЛЬНОЕ", 0, 4);
  ctx.fillText("МОЛОКО", 0, 19);
  ctx.restore();

  // Physical paper lap seam at u = 0 / 1 (left side edge)
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(0, 0, 6, LABEL_H);
  ctx.fillRect(LABEL_W - 6, 0, 6, LABEL_H);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.fillRect(6, 0, 3, LABEL_H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function buildLabelRoughnessTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  // Matte-satin uncoated paper base (~0.62 roughness -> gray 158)
  ctx.fillStyle = "rgb(158,158,158)";
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle paper fiber speckle
  for (let i = 0; i < 6500; i++) {
    const x = (i * 97) % 1024;
    const y = (i * 193) % 512;
    const v = 144 + ((i * 29) % 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Spot-varnish glossy bands (darker -> smoother/glossier!)
  ctx.fillStyle = "rgb(74,74,74)";
  ctx.fillRect(0, 0, 1024, 66);
  ctx.fillRect(0, 512 - 66, 1024, 66);
  ctx.fillRect(0, 150, 1024, 212);

  // Spot-varnish glossy front cartouche rim
  ctx.strokeStyle = "rgb(40,40,40)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(256, 256, 165, 112, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Slightly shinier satin-gold center inside cartouche
  ctx.fillStyle = "rgb(110,110,110)";
  ctx.beginPath();
  ctx.ellipse(256, 256, 154, 101, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function buildLabelBumpTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle horizontal paper grain + embossed rib hint underneath label
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.24) * 14 + Math.sin(y * 1.1) * 4;
    const v = Math.round(128 + wave);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 1024, 2);
  }

  // Raised embossed oval cartouche edge
  ctx.strokeStyle = "rgb(205,205,205)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(256, 256, 163, 110, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Seam lip step at u = 0 / 1
  ctx.fillStyle = "rgb(60,60,60)";
  ctx.fillRect(0, 0, 4, 512);
  ctx.fillStyle = "rgb(210,210,210)";
  ctx.fillRect(4, 0, 3, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function buildMetalMaps() {
  // Circumferential brushed tinplate steel texture
  const rough = document.createElement("canvas");
  rough.width = 512;
  rough.height = 512;
  const rctx = rough.getContext("2d");
  rctx.fillStyle = "rgb(56,56,56)";
  rctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y++) {
    const v = 42 + ((Math.sin(y * 1.7) * 0.5 + 0.5) * 34) + ((y * 37) % 16);
    rctx.fillStyle = `rgb(${Math.round(v)},${Math.round(v)},${Math.round(v)})`;
    rctx.fillRect(0, y, 512, 1);
  }

  const rTex = new THREE.CanvasTexture(rough);
  rTex.wrapS = THREE.RepeatWrapping;
  rTex.wrapT = THREE.RepeatWrapping;
  rTex.needsUpdate = true;

  // Radial spun lid texture for the embossed concentric top & bottom
  const lidBump = document.createElement("canvas");
  lidBump.width = 512;
  lidBump.height = 512;
  const lctx = lidBump.getContext("2d");
  lctx.fillStyle = "rgb(128,128,128)";
  lctx.fillRect(0, 0, 512, 512);

  for (let rad = 240; rad > 8; rad -= 2) {
    const ridge =
      Math.exp(-Math.pow((rad - 196) / 7, 2)) * 90 +
      Math.exp(-Math.pow((rad - 150) / 6, 2)) * 75 +
      Math.exp(-Math.pow((rad - 102) / 5.5, 2)) * 60 +
      Math.sin(rad * 1.5) * 8;
    const v = Math.max(0, Math.min(255, Math.round(118 + ridge)));
    lctx.strokeStyle = `rgb(${v},${v},${v})`;
    lctx.lineWidth = 2.5;
    lctx.beginPath();
    lctx.arc(256, 256, rad, 0, Math.PI * 2);
    lctx.stroke();
  }

  const lTex = new THREE.CanvasTexture(lidBump);
  lTex.needsUpdate = true;

  return { metalRoughness: rTex, lidBump: lTex };
}

export function buildContactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 244);
  grad.addColorStop(0, "rgba(10, 22, 46, 0.42)");
  grad.addColorStop(0.36, "rgba(10, 22, 46, 0.22)");
  grad.addColorStop(0.7, "rgba(10, 22, 46, 0.06)");
  grad.addColorStop(1, "rgba(10, 22, 46, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createStudioEnvironment(renderer) {
  // Custom photography softbox equirectangular env for crisp vertical liquid-silver reflections on tin
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  // Dark studio surround with soft neutral horizon bounce
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#cfd8e6");
  bg.addColorStop(0.28, "#3e4b5e");
  bg.addColorStop(0.52, "#6c788a");
  bg.addColorStop(0.72, "#d8d3ca");
  bg.addColorStop(1, "#7b7874");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Tall main photography softbox strip (left-front) -> gleaming vertical highlight
  const drawStrip = (x, y, sw, sh, color, blur = 26) => {
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, sw, sh);
    ctx.restore();
  };

  drawStrip(110, 30, 120, 380, "#ffffff", 18);
  drawStrip(135, 50, 70, 340, "#ffffff", 4);

  // Razor-sharp secondary specular card (front-right)
  drawStrip(535, 40, 88, 360, "#fff8eb", 14);
  drawStrip(560, 58, 42, 324, "#fffdf8", 3);

  // Warm rim kicker strip (rear-right)
  drawStrip(815, 70, 96, 320, "#ffd9a8", 22);

  // Overhead studio silk panel
  drawStrip(260, 0, 480, 90, "#ffffff", 24);

  // Dark negative-fill flags for crisp chrome contrast
  ctx.fillStyle = "rgba(12, 20, 34, 0.72)";
  ctx.fillRect(310, 110, 140, 290);
  ctx.fillRect(670, 120, 95, 270);

  const envTex = new THREE.CanvasTexture(canvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envMap = pmrem.fromEquirectangular(envTex).texture;

  envTex.dispose();
  pmrem.dispose();
  return envMap;
}
