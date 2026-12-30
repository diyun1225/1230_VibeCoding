import {
  getBackgroundById,
  POSTCARD_HEIGHT,
  POSTCARD_POSTMARK_DATE,
  POSTCARD_RECIPIENT,
  POSTCARD_SALUTATION,
  POSTCARD_SERIES_LABEL,
  POSTCARD_SIGNOFF,
  POSTCARD_WIDTH,
  splitGraphemes,
  type PostcardBackgroundId,
  type PostcardSide,
} from '../data/postcards';
import type {GeneratedPostcard} from '../data/postcardDatabase';

const imageCache = new Map<string, HTMLImageElement>();

/** Seeded PRNG so paper grain, stars, and city windows are deterministic between preview & PNG export */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function loadLocalImage(src: string): Promise<HTMLImageElement | null> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
}

function drawSubtlePaperGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  alpha: number,
  color: string,
) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 2400; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 1 + rand() * 2.2;
    const h = 1 + rand() * 1.4;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function drawStars(
  ctx: CanvasRenderingContext2D,
  width: number,
  maxY: number,
  count: number,
  seed: number,
  color = '#f3ede0',
) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rand() * width;
    const y = rand() * maxY;
    const r = rand() < 0.14 ? 2.2 + rand() * 1.1 : 0.8 + rand() * 1.2;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEditorialFireworkBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  spokes: number,
  seed: number,
  opacity = 0.72,
) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;

  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.15);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = opacity * 0.18;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  for (let i = 0; i < spokes; i += 1) {
    const angle = (Math.PI * 2 * i) / spokes + (rand() - 0.5) * 0.08;
    const inner = radius * (0.22 + rand() * 0.14);
    const outer = radius * (0.72 + rand() * 0.3);
    ctx.globalAlpha = opacity * (0.45 + rand() * 0.5);
    ctx.lineWidth = i % 2 === 0 ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(
      Math.cos(angle) * outer,
      Math.sin(angle) * outer,
      i % 2 === 0 ? 2.6 : 1.8,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.globalAlpha = opacity * 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFireworksBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#070f21');
  sky.addColorStop(0.55, '#10203a');
  sky.addColorStop(0.84, '#1b2b42');
  sky.addColorStop(1, '#111927');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  drawStars(ctx, w, h * 0.72, 170, 101);

  ctx.save();
  ctx.translate(w * 0.84, h * 0.18);
  ctx.fillStyle = '#ede3c8';
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a152a';
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(12, -8, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawEditorialFireworkBurst(ctx, w * 0.22, h * 0.26, 130, '#d8c28c', 28, 201, 0.78);
  drawEditorialFireworkBurst(ctx, w * 0.56, h * 0.19, 92, '#c8d3e3', 22, 202, 0.55);
  drawEditorialFireworkBurst(ctx, w * 0.74, h * 0.34, 108, '#c9a679', 26, 203, 0.62);
  drawEditorialFireworkBurst(ctx, w * 0.38, h * 0.39, 68, '#a6b7ce', 18, 204, 0.42);
  drawEditorialFireworkBurst(ctx, w * 0.13, h * 0.44, 54, '#c9b27c', 16, 205, 0.36);

  ctx.fillStyle = '#080e1a';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.82);
  ctx.quadraticCurveTo(w * 0.18, h * 0.74, w * 0.36, h * 0.8);
  ctx.quadraticCurveTo(w * 0.62, h * 0.86, w * 0.82, h * 0.76);
  ctx.quadraticCurveTo(w * 0.94, h * 0.72, w, h * 0.78);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  drawSubtlePaperGrain(ctx, w, h, 303, 0.04, '#f3ede0');
}

function drawCityBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
  sky.addColorStop(0, '#071120');
  sky.addColorStop(0.58, '#132642');
  sky.addColorStop(1, '#2a384f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  drawStars(ctx, w, h * 0.5, 130, 404);

  const glow = ctx.createLinearGradient(0, h * 0.58, 0, h * 0.78);
  glow.addColorStop(0, 'rgba(201, 178, 124, 0)');
  glow.addColorStop(1, 'rgba(201, 178, 124, 0.14)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, h * 0.58, w, h * 0.2);

  const rand = mulberry32(505);
  ctx.fillStyle = '#142238';
  let x = 0;
  while (x < w) {
    const bw = 42 + rand() * 75;
    const bh = 120 + rand() * 210;
    ctx.fillRect(x, h * 0.76 - bh, bw, bh);
    x += bw - 4;
  }

  const skylineY = h * 0.78;
  const buildings: Array<{x: number; w: number; h: number; spire?: boolean}> = [];
  let bx = 0;
  while (bx < w + 30) {
    const bw = 58 + rand() * 88;
    const bh = 100 + rand() * 265;
    buildings.push({x: bx, w: bw, h: bh, spire: rand() < 0.22});
    bx += bw - 2;
  }

  for (const b of buildings) {
    ctx.fillStyle = '#09101d';
    ctx.fillRect(b.x, skylineY - b.h, b.w, b.h + 12);
    if (b.spire) {
      ctx.fillRect(b.x + b.w * 0.45, skylineY - b.h - 46, 4, 46);
    }
    const cols = Math.max(2, Math.floor((b.w - 18) / 14));
    const rows = Math.max(3, Math.floor((b.h - 26) / 22));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (rand() < 0.28) {
          ctx.fillStyle =
            rand() < 0.65 ? 'rgba(218, 195, 140, 0.52)' : 'rgba(165, 193, 224, 0.34)';
          ctx.fillRect(b.x + 10 + c * 14, skylineY - b.h + 14 + r * 22, 6, 9);
        }
      }
    }
  }

  const water = ctx.createLinearGradient(0, skylineY, 0, h);
  water.addColorStop(0, '#0a1426');
  water.addColorStop(1, '#050a14');
  ctx.fillStyle = water;
  ctx.fillRect(0, skylineY, w, h - skylineY);

  ctx.save();
  for (let i = 0; i < 120; i += 1) {
    const wx = rand() * w;
    const wy = skylineY + 12 + rand() * (h - skylineY - 24);
    const wl = 14 + rand() * 72;
    ctx.fillStyle = rand() < 0.7 ? 'rgba(212, 189, 131, 0.16)' : 'rgba(170, 190, 214, 0.12)';
    ctx.fillRect(wx, wy, wl, 1.5);
  }
  ctx.restore();

  drawSubtlePaperGrain(ctx, w, h, 506, 0.035, '#f3ede0');
}

function drawFujiBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#24344d');
  sky.addColorStop(0.42, '#5a6073');
  sky.addColorStop(0.75, '#b88f79');
  sky.addColorStop(1, '#d8be9a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#faf3e4';
  ctx.fillRect(0, h * 0.16, w, 18);
  ctx.fillRect(0, h * 0.28, w, 10);
  ctx.fillRect(0, h * 0.44, w, 14);
  ctx.restore();

  const sunX = w * 0.72;
  const sunY = h * 0.44;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 210);
  sunHalo.addColorStop(0, 'rgba(244, 218, 178, 0.55)');
  sunHalo.addColorStop(1, 'rgba(244, 218, 178, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ebd7b5';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 66, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#475061';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.2, h * 0.62, w * 0.42, h * 0.7);
  ctx.quadraticCurveTo(w * 0.72, h * 0.6, w, h * 0.71);
  ctx.lineTo(w, h * 0.76);
  ctx.lineTo(0, h * 0.76);
  ctx.closePath();
  ctx.fill();

  const peakX = w * 0.5;
  const peakY = h * 0.25;
  const baseY = h * 0.73;

  ctx.fillStyle = '#26344a';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, baseY);
  ctx.quadraticCurveTo(w * 0.34, h * 0.55, peakX - 52, peakY);
  ctx.lineTo(peakX + 52, peakY);
  ctx.quadraticCurveTo(w * 0.66, h * 0.55, w * 0.92, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(218, 181, 146, 0.14)';
  ctx.beginPath();
  ctx.moveTo(peakX + 12, peakY);
  ctx.lineTo(peakX + 52, peakY);
  ctx.quadraticCurveTo(w * 0.66, h * 0.55, w * 0.92, baseY);
  ctx.lineTo(w * 0.58, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2eadc';
  ctx.beginPath();
  ctx.moveTo(peakX - 52, peakY);
  ctx.lineTo(peakX + 52, peakY);
  ctx.quadraticCurveTo(peakX + 94, peakY + 84, peakX + 132, peakY + 148);
  ctx.lineTo(peakX + 90, peakY + 124);
  ctx.lineTo(peakX + 58, peakY + 162);
  ctx.lineTo(peakX + 18, peakY + 128);
  ctx.lineTo(peakX - 18, peakY + 164);
  ctx.lineTo(peakX - 58, peakY + 130);
  ctx.lineTo(peakX - 96, peakY + 158);
  ctx.lineTo(peakX - 126, peakY + 144);
  ctx.quadraticCurveTo(peakX - 88, peakY + 80, peakX - 52, peakY);
  ctx.closePath();
  ctx.fill();

  const mist = ctx.createLinearGradient(0, h * 0.64, 0, h * 0.74);
  mist.addColorStop(0, 'rgba(235, 224, 206, 0)');
  mist.addColorStop(1, 'rgba(235, 224, 206, 0.42)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.64, w, h * 0.1);

  const lake = ctx.createLinearGradient(0, baseY, 0, h);
  lake.addColorStop(0, '#596373');
  lake.addColorStop(1, '#263140');
  ctx.fillStyle = lake;
  ctx.fillRect(0, baseY, w, h - baseY);

  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#e8dfd0';
  ctx.beginPath();
  ctx.moveTo(peakX - 120, baseY + 10);
  ctx.lineTo(peakX + 120, baseY + 10);
  ctx.lineTo(peakX + 46, baseY + 150);
  ctx.lineTo(peakX - 46, baseY + 150);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const rand = mulberry32(606);
  ctx.save();
  for (let i = 0; i < 65; i += 1) {
    ctx.fillStyle = 'rgba(242, 234, 220, 0.16)';
    ctx.fillRect(rand() * w, baseY + 14 + rand() * (h - baseY - 24), 28 + rand() * 90, 1.4);
  }
  ctx.restore();

  drawSubtlePaperGrain(ctx, w, h, 607, 0.05, '#2b2520');
}

function drawAuroraBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.8);
  sky.addColorStop(0, '#07111e');
  sky.addColorStop(0.5, '#0e2433');
  sky.addColorStop(1, '#1c3b40');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  drawStars(ctx, w, h * 0.62, 160, 707);

  const drawRibbon = (
    yBase: number,
    amp: number,
    freq: number,
    phase: number,
    heightBand: number,
    topColor: string,
    midColor: string,
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= w; x += 24) {
      const y = yBase + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5) * (amp * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, yBase - heightBand);
    for (let x = w; x >= 0; x -= 24) {
      const y =
        yBase -
        heightBand +
        Math.sin(x * freq + phase + 0.5) * (amp * 0.8) +
        Math.cos(x * freq * 0.5) * (amp * 0.3);
      ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, yBase - heightBand, 0, yBase + 40);
    grad.addColorStop(0, topColor);
    grad.addColorStop(0.55, midColor);
    grad.addColorStop(1, 'rgba(20, 50, 56, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  };

  drawRibbon(h * 0.46, 52, 0.0042, 0.3, 210, 'rgba(130, 178, 162, 0)', 'rgba(104, 168, 152, 0.34)');
  drawRibbon(h * 0.36, 40, 0.0036, 1.9, 175, 'rgba(196, 198, 158, 0)', 'rgba(148, 182, 164, 0.28)');
  drawRibbon(h * 0.54, 34, 0.005, 3.1, 145, 'rgba(108, 142, 178, 0)', 'rgba(98, 146, 168, 0.24)');

  ctx.fillStyle = '#182b3a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.lineTo(w * 0.14, h * 0.62);
  ctx.lineTo(w * 0.29, h * 0.72);
  ctx.lineTo(w * 0.47, h * 0.56);
  ctx.lineTo(w * 0.63, h * 0.68);
  ctx.lineTo(w * 0.79, h * 0.59);
  ctx.lineTo(w * 0.93, h * 0.69);
  ctx.lineTo(w, h * 0.64);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const snow = ctx.createLinearGradient(0, h * 0.72, 0, h);
  snow.addColorStop(0, '#c8d1da');
  snow.addColorStop(1, '#8fa0b3');
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.76);
  ctx.quadraticCurveTo(w * 0.28, h * 0.7, w * 0.55, h * 0.77);
  ctx.quadraticCurveTo(w * 0.82, h * 0.83, w, h * 0.74);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const drawPine = (px: number, py: number, scale: number) => {
    ctx.fillStyle = '#0d1a24';
    ctx.beginPath();
    ctx.moveTo(px, py - 88 * scale);
    ctx.lineTo(px + 24 * scale, py - 34 * scale);
    ctx.lineTo(px + 12 * scale, py - 34 * scale);
    ctx.lineTo(px + 30 * scale, py);
    ctx.lineTo(px - 30 * scale, py);
    ctx.lineTo(px - 12 * scale, py - 34 * scale);
    ctx.lineTo(px - 24 * scale, py - 34 * scale);
    ctx.closePath();
    ctx.fill();
  };
  drawPine(w * 0.08, h * 0.84, 1.05);
  drawPine(w * 0.13, h * 0.86, 0.72);
  drawPine(w * 0.91, h * 0.83, 1.12);
  drawPine(w * 0.86, h * 0.85, 0.68);

  const rand = mulberry32(808);
  ctx.save();
  ctx.fillStyle = '#f3f5f7';
  for (let i = 0; i < 60; i += 1) {
    ctx.globalAlpha = 0.25 + rand() * 0.45;
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 1 + rand() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBackgroundScene(
  ctx: CanvasRenderingContext2D,
  backgroundId: PostcardBackgroundId,
  w: number,
  h: number,
  loadedImages: Record<string, HTMLImageElement | null>,
) {
  const meta = getBackgroundById(backgroundId);
  if (meta.imageSrc) {
    const img = loadedImages[meta.imageSrc];
    if (img && img.naturalWidth > 0) {
      drawCoverImage(ctx, img, w, h);
    } else {
      ctx.fillStyle = meta.tone === 'light' ? '#d4d0c7' : '#111b2c';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    if (backgroundId === 'vintage-study') {
      ctx.fillStyle = 'rgba(24, 22, 18, 0.1)';
      ctx.fillRect(0, 0, w, h);
    } else if (backgroundId === 'lonely-boat') {
      ctx.fillStyle = 'rgba(18, 28, 38, 0.18)';
      ctx.fillRect(0, 0, w, h);
    } else if (backgroundId === 'sisyphus') {
      ctx.fillStyle = 'rgba(15, 12, 8, 0.2)';
      ctx.fillRect(0, 0, w, h);
    } else if (backgroundId === 'midnight-lab') {
      ctx.fillStyle = 'rgba(8, 16, 30, 0.16)';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
    drawSubtlePaperGrain(ctx, w, h, 909, 0.032, '#f3ede0');
  } else if (backgroundId === 'fireworks') {
    drawFireworksBackground(ctx, w, h);
  } else if (backgroundId === 'city') {
    drawCityBackground(ctx, w, h);
  } else if (backgroundId === 'fuji') {
    drawFujiBackground(ctx, w, h);
  } else {
    drawAuroraBackground(ctx, w, h);
  }

  // Quiet classic vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.34, w * 0.5, h * 0.5, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/** Grapheme-safe wrapping for Traditional Chinese, English words, and emoji */
function wrapTextGraphemes(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.length === 0) {
      lines.push('');
      if (lines.length >= maxLines) break;
      continue;
    }

    const graphemes = splitGraphemes(para);
    let current = '';
    for (const g of graphemes) {
      const test = current + g;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = g;
        if (lines.length >= maxLines) return lines;
      } else {
        current = test;
      }
    }
    if (current.length > 0) {
      lines.push(current);
      if (lines.length >= maxLines) return lines;
    }
  }

  return lines.slice(0, maxLines);
}

function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number,
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, n) => sum + n, 0) + spacing * Math.max(0, chars.length - 1);
  let x = cx - totalWidth / 2;
  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], x, y);
    x += widths[i] + spacing;
  }
  ctx.restore();
}

export function renderPostcardFront(
  canvas: HTMLCanvasElement,
  card: GeneratedPostcard,
  loadedImages: Record<string, HTMLImageElement | null>,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = POSTCARD_WIDTH;
  canvas.height = POSTCARD_HEIGHT;

  const w = POSTCARD_WIDTH;
  const h = POSTCARD_HEIGHT;
  const bgMeta = getBackgroundById(card.backgroundId);
  const isVintageLight = bgMeta.tone === 'light';

  ctx.clearRect(0, 0, w, h);
  drawBackgroundScene(ctx, card.backgroundId, w, h, loadedImages);

  // Automatic brightness-matched gradient scrim for refined museum-poster legibility
  ctx.save();
  const scrim = ctx.createLinearGradient(0, h * 0.48, 0, h);
  if (isVintageLight) {
    scrim.addColorStop(0, 'rgba(246, 242, 233, 0)');
    scrim.addColorStop(0.5, 'rgba(246, 242, 233, 0.72)');
    scrim.addColorStop(1, 'rgba(244, 239, 228, 0.92)');
  } else if (bgMeta.tone === 'muted') {
    scrim.addColorStop(0, 'rgba(18, 24, 34, 0)');
    scrim.addColorStop(0.56, 'rgba(15, 22, 34, 0.56)');
    scrim.addColorStop(1, 'rgba(11, 16, 26, 0.84)');
  } else {
    scrim.addColorStop(0, 'rgba(7, 11, 20, 0)');
    scrim.addColorStop(0.58, 'rgba(7, 11, 20, 0.52)');
    scrim.addColorStop(1, 'rgba(6, 10, 18, 0.78)');
  }
  ctx.fillStyle = scrim;
  ctx.fillRect(0, h * 0.48, w, h * 0.52);
  ctx.restore();

  // Inner archival poster hairline border
  ctx.save();
  ctx.strokeStyle = isVintageLight ? 'rgba(24, 24, 27, 0.34)' : 'rgba(243, 237, 224, 0.32)';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, w - 76, h - 76);
  ctx.restore();

  // Subtle top-right edition tag on front (ultra-restrained, editorial)
  ctx.save();
  ctx.fillStyle = isVintageLight ? 'rgba(24, 24, 27, 0.58)' : 'rgba(243, 237, 224, 0.62)';
  ctx.font = '500 16px "Courier New", "STIX Two Text", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(card.seriesCode, w - 64, 78);
  ctx.restore();

  // Dual-layer editorial poster typography
  const titleColor = isVintageLight ? '#161618' : '#f4efe2';
  const subtitleColor = isVintageLight ? '#38383d' : '#dfd0a6';
  const ruleColor = isVintageLight ? 'rgba(24, 24, 27, 0.38)' : 'rgba(212, 189, 131, 0.56)';
  const footerColor = isVintageLight ? 'rgba(24, 24, 27, 0.72)' : 'rgba(243, 237, 224, 0.78)';
  const fontFamily = '"STIX Two Text", "Noto Serif TC", "Times New Roman", Georgia, serif';
  const safeWidth = w - 210;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (!isVintageLight) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 2;
  }

  // Main Title: dynamically step font down slightly if unusually wide
  let titleSize = 72;
  ctx.font = `700 ${titleSize}px ${fontFamily}`;
  if (ctx.measureText(card.frontQuote.title).width > safeWidth) {
    titleSize = 60;
    ctx.font = `700 ${titleSize}px ${fontFamily}`;
  }
  const titleLines = wrapTextGraphemes(ctx, card.frontQuote.title, safeWidth, 2);

  // Subtitle
  const subSize = 37;
  ctx.font = `500 ${subSize}px ${fontFamily}`;
  const subLines = wrapTextGraphemes(ctx, card.frontQuote.subtitle, safeWidth, 2);

  const titleLH = Math.round(titleSize * 1.24);
  const subLH = Math.round(subSize * 1.42);
  const dividerHeight = 32;
  const totalHeight = titleLines.length * titleLH + dividerHeight + subLines.length * subLH;

  let cursorY = h - 122 - totalHeight;
  if (cursorY < 160) cursorY = 160;

  ctx.fillStyle = titleColor;
  ctx.font = `700 ${titleSize}px ${fontFamily}`;
  for (const line of titleLines) {
    cursorY += titleLH;
    ctx.fillText(line, w / 2, cursorY - 12);
  }

  // Hairline ornament separating positive title from deadpan subtitle
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const ruleY = cursorY + 10;
  ctx.strokeStyle = ruleColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 90, ruleY);
  ctx.lineTo(w / 2 - 12, ruleY);
  ctx.moveTo(w / 2 + 12, ruleY);
  ctx.lineTo(w / 2 + 90, ruleY);
  ctx.stroke();

  ctx.fillStyle = ruleColor;
  ctx.beginPath();
  ctx.arc(w / 2, ruleY, 3, 0, Math.PI * 2);
  ctx.fill();

  cursorY += dividerHeight;

  if (!isVintageLight) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 1;
  }
  ctx.fillStyle = subtitleColor;
  ctx.font = `500 ${subSize}px ${fontFamily}`;
  for (const line of subLines) {
    cursorY += subLH;
    ctx.fillText(line, w / 2, cursorY - 8);
  }

  // Fixed footer series label
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = footerColor;
  ctx.font = '600 18px "Helvetica Neue", Arial, "Noto Sans TC", sans-serif';
  drawTrackedCenteredText(ctx, POSTCARD_SERIES_LABEL, w / 2, h - 64, 5.2);
  ctx.restore();
}

function drawTreeEmblem(ctx: CanvasRenderingContext2D, logoImg: HTMLImageElement | null) {
  if (logoImg && logoImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, -40, -40, 80, 80);
    ctx.restore();
    return;
  }

  // Fallback monochrome line-art tree emblem
  ctx.save();
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(-14, -10, 14, 0, Math.PI * 2);
  ctx.arc(14, -10, 14, 0, Math.PI * 2);
  ctx.arc(0, -21, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, 0, 12, 30);
  ctx.fillStyle = '#faf7f0';
  ctx.beginPath();
  ctx.arc(-6, -12, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -12, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#faf7f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -6, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawPerforatedStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  logoImg: HTMLImageElement | null,
) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = '#9c9282';
  ctx.lineWidth = 1.6;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeRect(0, 0, w, h);

  // Scalloped perforation holes
  ctx.fillStyle = '#faf7f0';
  const r = 4.4;
  for (let sx = 12; sx <= w - 12; sx += 18) {
    ctx.beginPath();
    ctx.arc(sx, 0, r, 0, Math.PI * 2);
    ctx.arc(sx, h, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let sy = 12; sy <= h - 12; sy += 18) {
    ctx.beginPath();
    ctx.arc(0, sy, r, 0, Math.PI * 2);
    ctx.arc(w, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#12223b';
  ctx.fillRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = '#d4bd83';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.fillStyle = '#f3ede0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 14px "STIX Two Text", Georgia, serif';
  ctx.fillText('DIDI-TREE', w / 2, 42);

  ctx.fillStyle = '#faf7f0';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 - 4, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4bd83';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(w / 2, h / 2 - 4);
  drawTreeEmblem(ctx, logoImg);
  ctx.restore();

  ctx.fillStyle = '#d4bd83';
  ctx.font = 'italic 11px "STIX Two Text", Georgia, serif';
  ctx.fillText('Graduate Student Survival', w / 2, h - 54);
  ctx.fillStyle = '#f3ede0';
  ctx.font = 'bold 15px "STIX Two Text", Georgia, serif';
  ctx.fillText('2027 · NT$ ∞', w / 2, h - 34);

  ctx.restore();
}

function drawPostmark(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(42, 44, 52, 0.62)';
  ctx.fillStyle = 'rgba(42, 44, 52, 0.62)';

  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const oy = cy - 36 + row * 18;
    ctx.beginPath();
    for (let lx = 0; lx <= 165; lx += 8) {
      const x = cx - 72 - lx;
      const y = oy + Math.sin(lx * 0.14) * 4.5;
      if (lx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 72, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 68, cy - 18);
  ctx.lineTo(cx + 68, cy - 18);
  ctx.moveTo(cx - 68, cy + 18);
  ctx.lineTo(cx + 68, cy + 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('TAIWAN · LAB', cx, cy - 33);

  ctx.font = 'bold 19px "Courier New", monospace';
  ctx.fillText(POSTCARD_POSTMARK_DATE, cx, cy + 1);

  ctx.font = '11px "Courier New", monospace';
  ctx.fillText('00:00 TST', cx, cy + 34);
  ctx.restore();
}

/** Auto-fit consolation letter font size so text up to 120 chars never overflows the left stationery panel */
function fitBackMessage(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  fontFamily: string,
): {fontSize: number; lineHeight: number; lines: string[]} {
  const candidates = [31, 28, 26, 24, 22];
  for (const fontSize of candidates) {
    const lineHeight = Math.round(fontSize * 1.92);
    const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));
    ctx.font = `500 ${fontSize}px ${fontFamily}`;
    const lines = wrapTextGraphemes(ctx, text, maxWidth, maxLines + 1);
    if (lines.length <= maxLines) {
      return {fontSize, lineHeight, lines};
    }
  }
  const fallbackSize = 20;
  const fallbackLH = Math.round(fallbackSize * 1.85);
  const maxLines = Math.max(1, Math.floor(maxHeight / fallbackLH));
  ctx.font = `500 ${fallbackSize}px ${fontFamily}`;
  return {
    fontSize: fallbackSize,
    lineHeight: fallbackLH,
    lines: wrapTextGraphemes(ctx, text, maxWidth, maxLines),
  };
}

export function renderPostcardBack(
  canvas: HTMLCanvasElement,
  card: GeneratedPostcard,
  logoImg: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = POSTCARD_WIDTH;
  canvas.height = POSTCARD_HEIGHT;

  const w = POSTCARD_WIDTH;
  const h = POSTCARD_HEIGHT;
  const serifFont = '"Noto Serif TC", "STIX Two Text", Georgia, serif';

  // Cream-white vintage postcard paper stock
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(0, 0, w, h);
  drawSubtlePaperGrain(ctx, w, h, 2027, 0.055, '#8c7e6a');
  drawSubtlePaperGrain(ctx, w, h, 2028, 0.03, '#ffffff');

  // Double hairline postal border
  ctx.strokeStyle = 'rgba(28, 28, 32, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, w - 76, h - 76);

  ctx.strokeStyle = 'rgba(28, 28, 32, 0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  // Top header
  ctx.save();
  ctx.fillStyle = '#1f2328';
  ctx.textAlign = 'center';
  ctx.font = '600 26px "STIX Two Text", "Noto Serif TC", Georgia, serif';
  drawTrackedCenteredText(ctx, 'POST CARD', w / 2, 118, 9);

  ctx.fillStyle = '#5a5f66';
  ctx.font = '14px "Helvetica Neue", Arial, "Noto Sans TC", sans-serif';
  drawTrackedCenteredText(
    ctx,
    '明信片  ·  GRADUATE STUDENT EMOTIONAL SUPPORT CENTER',
    w / 2,
    148,
    2.2,
  );
  ctx.restore();

  // Horizontal rule below header
  ctx.strokeStyle = '#9ca0a6';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(86, 174);
  ctx.lineTo(w - 86, 174);
  ctx.stroke();

  // Vertical center divider line
  ctx.strokeStyle = '#6f747d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w / 2, 206);
  ctx.lineTo(w / 2, h - 108);
  ctx.stroke();

  // LEFT HALF: fixed salutation + auto-fitted consolation message + fixed sign-off
  const leftX = 98;
  const leftW = w / 2 - 148;
  const salutationY = 266;
  const messageTopY = 304;
  const messageMaxH = 440;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#18181b';
  ctx.font = `600 30px ${serifFont}`;
  ctx.fillText(POSTCARD_SALUTATION, leftX, salutationY);

  // Subtle stationery rule under salutation
  ctx.strokeStyle = 'rgba(130, 126, 118, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(leftX, salutationY + 18);
  ctx.lineTo(leftX + leftW, salutationY + 18);
  ctx.stroke();

  const fitted = fitBackMessage(
    ctx,
    card.backMessage.text.trim(),
    leftW - 12,
    messageMaxH,
    serifFont,
  );

  // Draw matching faint ruled lines beneath each wrapped line
  ctx.font = `500 ${fitted.fontSize}px ${serifFont}`;
  ctx.fillStyle = '#202226';
  fitted.lines.forEach((line, idx) => {
    const lineY = messageTopY + (idx + 1) * fitted.lineHeight;
    ctx.strokeStyle = 'rgba(130, 126, 118, 0.3)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(leftX, lineY + 12);
    ctx.lineTo(leftX + leftW, lineY + 12);
    ctx.stroke();
    ctx.fillText(line, leftX + 4, lineY);
  });

  // Fixed sign-off anchored cleanly near lower-left of the message area
  ctx.textAlign = 'right';
  ctx.fillStyle = '#383b42';
  ctx.font = `600 22px ${serifFont}`;
  ctx.fillText(POSTCARD_SIGNOFF, leftX + leftW, h - 148);
  ctx.restore();

  // RIGHT HALF: commemorative stamp + postmark + recipient + collectible series number
  const rightX = w / 2 + 54;
  const rightW = w / 2 - 150;

  drawPerforatedStamp(ctx, w - 282, 208, 190, 234, logoImg);
  drawPostmark(ctx, w - 308, 304);

  // Collectible series badge
  ctx.save();
  ctx.strokeStyle = 'rgba(24, 24, 27, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(rightX, 468, 224, 38);
  ctx.fillStyle = '#4a4d54';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`EDITION 2027 · ${card.seriesCode}`, rightX + 112, 487);
  ctx.restore();

  // Fixed Recipient block
  ctx.save();
  ctx.fillStyle = '#6b7078';
  ctx.font = 'italic 17px "STIX Two Text", "Noto Serif TC", serif';
  ctx.textAlign = 'left';
  ctx.fillText('To / 收件人', rightX, 578);

  const addrStartY = 654;
  const addrSpacing = 76;
  ctx.strokeStyle = '#6f747d';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i += 1) {
    const ry = addrStartY + i * addrSpacing;
    ctx.beginPath();
    ctx.moveTo(rightX, ry);
    ctx.lineTo(rightX + rightW, ry);
    ctx.stroke();
  }

  ctx.fillStyle = '#18181b';
  ctx.font = `600 33px ${serifFont}`;
  ctx.fillText(POSTCARD_RECIPIENT, rightX + 6, addrStartY - 14);

  ctx.fillStyle = '#8b8e94';
  ctx.font = '13px "Courier New", monospace';
  ctx.fillText(`POSTMARK ${POSTCARD_POSTMARK_DATE} · NOT PEER REVIEWED`, rightX, h - 118);
  ctx.restore();

  // Fixed series footer
  ctx.save();
  ctx.fillStyle = '#6b7078';
  ctx.font = '600 16px "Helvetica Neue", Arial, "Noto Sans TC", sans-serif';
  drawTrackedCenteredText(ctx, POSTCARD_SERIES_LABEL, w / 2, h - 64, 4.4);
  ctx.restore();
}

export async function preloadPostcardAssets(
  backgroundId: PostcardBackgroundId,
  logoSrc: string,
): Promise<{
  images: Record<string, HTMLImageElement | null>;
  logoImg: HTMLImageElement | null;
}> {
  const bgMeta = getBackgroundById(backgroundId);
  const [bgImg, logoImg] = await Promise.all([
    bgMeta.imageSrc ? loadLocalImage(bgMeta.imageSrc) : Promise.resolve(null),
    loadLocalImage(logoSrc),
  ]);
  const images: Record<string, HTMLImageElement | null> = {};
  if (bgMeta.imageSrc) {
    images[bgMeta.imageSrc] = bgImg;
  }
  return {images, logoImg};
}

export async function downloadPostcardPng(
  side: PostcardSide,
  card: GeneratedPostcard,
  logoSrc: string,
): Promise<boolean> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if fonts API rejects
    }
  }

  const {images, logoImg} = await preloadPostcardAssets(card.backgroundId, logoSrc);
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = POSTCARD_WIDTH;
  exportCanvas.height = POSTCARD_HEIGHT;

  if (side === 'front') {
    renderPostcardFront(exportCanvas, card, images);
  } else {
    renderPostcardBack(exportCanvas, card, logoImg);
  }

  const safeCode = card.seriesCode.replace(/[^a-zA-Z0-9-]+/g, '').toLowerCase();
  const filename = `didi-tree-postcard-${safeCode}-${side}.png`;

  const triggerDownload = (url: string, revoke: boolean) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (revoke) {
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  if (typeof exportCanvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>((resolve) =>
      exportCanvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (blob) {
      triggerDownload(URL.createObjectURL(blob), true);
      return true;
    }
  }

  try {
    triggerDownload(exportCanvas.toDataURL('image/png'), false);
    return true;
  } catch {
    return false;
  }
}
