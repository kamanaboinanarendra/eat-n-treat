"use client";

import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return [canvas, ctx];
}

export function getBunTexture(): THREE.CanvasTexture | null {
  const key = "bun";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const created = createCanvas(256);
  if (!created) return null;
  const [canvas, ctx] = created;

  const grad = ctx.createRadialGradient(128, 110, 20, 128, 128, 130);
  grad.addColorStop(0, "#e8a148");
  grad.addColorStop(0.65, "#c97928");
  grad.addColorStop(1, "#9a5417");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle baked pores
  for (let i = 0; i < 180; i++) {
    const x = ((i * 73) % 240) + 8;
    const y = ((i * 137) % 240) + 8;
    ctx.fillStyle = i % 2 === 0 ? "rgba(90,40,8,0.18)" : "rgba(255,215,150,0.14)";
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getPattyTexture(variant: "chicken" | "veg" | "paneer"): THREE.CanvasTexture | null {
  const key = `patty-${variant}`;
  if (textureCache.has(key)) return textureCache.get(key)!;
  const created = createCanvas(256);
  if (!created) return null;
  const [canvas, ctx] = created;

  ctx.fillStyle =
    variant === "paneer"
      ? "#d99b43"
      : variant === "veg"
        ? "#6b4726"
        : "#5a321a";
  ctx.fillRect(0, 0, 256, 256);

  // Char grill marks
  ctx.strokeStyle = "rgba(24, 12, 5, 0.55)";
  ctx.lineWidth = 10;
  for (let y = -40; y < 300; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + 70);
    ctx.stroke();
  }

  // Spices / herb flecks
  for (let i = 0; i < 140; i++) {
    const x = ((i * 53) % 244) + 6;
    const y = ((i * 97) % 244) + 6;
    ctx.fillStyle =
      variant === "veg" && i % 3 === 0
        ? "rgba(85,150,55,0.65)"
        : "rgba(220,140,60,0.3)";
    ctx.fillRect(x, y, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getGrillBreadTexture(): THREE.CanvasTexture | null {
  const key = "grill-bread";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const created = createCanvas(256);
  if (!created) return null;
  const [canvas, ctx] = created;

  ctx.fillStyle = "#dfb06a";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(92, 46, 14, 0.72)";
  ctx.lineWidth = 12;
  for (let i = -60; i < 320; i += 42) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - 90, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getParathaTexture(): THREE.CanvasTexture | null {
  const key = "paratha";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const created = createCanvas(256);
  if (!created) return null;
  const [canvas, ctx] = created;

  ctx.fillStyle = "#d9ae6c";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 75; i++) {
    const x = ((i * 67) % 230) + 12;
    const y = ((i * 113) % 230) + 12;
    ctx.fillStyle = i % 2 === 0 ? "rgba(130,68,20,0.42)" : "rgba(255,230,175,0.22)";
    ctx.beginPath();
    ctx.ellipse(x, y, 10 + (i % 8), 5 + (i % 5), (i * 0.4) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getSoftParticleTexture(): THREE.CanvasTexture | null {
  const key = "particle";
  if (textureCache.has(key)) return textureCache.get(key)!;
  const created = createCanvas(64);
  if (!created) return null;
  const [canvas, ctx] = created;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}
