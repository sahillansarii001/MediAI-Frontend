"use client";

import { useEffect, useRef } from "react";

const BOWL_RIM: [number, number, number] = [219, 234, 254]; // #DBEAFE
const BOWL_MID: [number, number, number] = [96, 165, 250];  // #60A5FA
const BOWL_CORE: [number, number, number] = [30, 64, 175];  // #1E40AF
const RND = 0.25;
const PTS = 48;

const KEYS: Array<[number, number, number, number]> = [
  [0.0, 0.3, 0.34, 0.22],
  [0.12, 0.48, 0.36, 0.24],
  [0.3, 0.7, 0.38, 0.24],
  [0.55, 0.9, 0.39, 0.24],
  [0.85, 1.02, 0.42, 0.25],
  [1.0, 1.08, 0.46, 0.26],
  [1.2, 1.2, 0.62, 0.24],
];

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function sampleKeys(q: number) {
  if (q <= KEYS[0][0]) return { tip: KEYS[0][1], half: KEYS[0][2], soft: KEYS[0][3] };
  const last = KEYS[KEYS.length - 1];
  if (q >= last[0]) return { tip: last[1], half: last[2], soft: last[3] };
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (q >= a[0] && q <= b[0]) {
      const t = (q - a[0]) / (b[0] - a[0]);
      return {
        tip: lerp(a[1], b[1], t),
        half: lerp(a[2], b[2], t),
        soft: lerp(a[3], b[3], t),
      };
    }
  }
  return { tip: last[1], half: last[2], soft: last[3] };
}

function distToSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1) : 0;
  const ex = px - (ax + t * dx);
  const ey = py - (ay + t * dy);
  return Math.sqrt(ex * ex + ey * ey);
}

export function BowlGlowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const CW = canvas.width;
    const CH = canvas.height;
    const imgData = ctx.createImageData(CW, CH);
    const data = imgData.data;

    const curveX = new Float32Array(PTS);
    const curveY = new Float32Array(PTS);

    const getScrollProgress = () => {
      const vh = Math.max(window.innerHeight, 1);
      const statementEl = document.getElementById("statement");
      if (!statementEl) {
        return clamp(window.scrollY / vh, 0, 1.2);
      }

      const rect = statementEl.getBoundingClientRect();
      const heroEndScroll = Math.max(statementEl.offsetTop, vh);

      if (rect.top > 0) {
        return clamp((window.scrollY / heroEndScroll) * 0.55, 0, 0.55);
      }

      const pinnedDistance = Math.max(statementEl.offsetHeight - vh, 1);
      if (-rect.top <= pinnedDistance) {
        return 0.55 + clamp(-rect.top / pinnedDistance, 0, 1) * 0.3;
      }

      const afterPin = -rect.top - pinnedDistance;
      return 0.85 + clamp(afterPin / vh, 0, 1) * 0.35;
    };

    let tgt = sampleKeys(getScrollProgress());
    const cur = { tip: -0.3, half: 0.3, soft: 0.1 };
    let introActive = true;
    let introStart = 0;
    let rafId = 0;

    const onScroll = () => {
      tgt = sampleKeys(getScrollProgress());
    };

    const draw = (now: number) => {
      const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      const tip = cur.tip + Math.sin(now * 0.00033 + 1.3) * 0.02;
      const half = cur.half + Math.sin(now * 0.0005) * 0.015;
      const soft = Math.max(cur.soft, 0.02);

      if (tip <= -0.25) {
        for (let k = 0; k < data.length; k += 4) {
          data[k] = 255;
          data[k + 1] = 255;
          data[k + 2] = 255;
          data[k + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);
        return;
      }

      const safeTip = Math.max(tip, 0.001);
      for (let i = 0; i < PTS; i++) {
        const yy = lerp(-0.3, safeTip, i / (PTS - 1));
        const ratio = Math.max(0, 1 - yy / safeTip);
        curveX[i] = half * aspect * Math.pow(ratio, 0.72);
        curveY[i] = yy;
      }

      let idx = 0;
      for (let pyIdx = 0; pyIdx < CH; pyIdx++) {
        const py = (pyIdx + 0.5) / CH;
        for (let pxIdx = 0; pxIdx < CW; pxIdx++) {
          const nx = (pxIdx + 0.5) / CW;
          const px = Math.abs(nx - 0.5) * aspect;

          let minDist = 1e9;
          for (let s = 0; s < PTS - 1; s++) {
            const d = distToSeg(px, py, curveX[s], curveY[s], curveX[s + 1], curveY[s + 1]);
            if (d < minDist) minDist = d;
          }

          let inside = false;
          if (py < safeTip) {
            const edge = half * aspect * Math.pow(Math.max(0, 1 - py / safeTip), 0.72);
            if (px < edge) inside = true;
          }

          const sd = (inside ? -minDist : minDist) - RND;
          const g = 1 - smoothstep((sd + soft) / (2 * soft));

          let r: number;
          let gr: number;
          let b: number;
          if (g < 0.38) {
            const t1 = smoothstep(g / 0.38);
            r = lerp(255, BOWL_RIM[0], t1);
            gr = lerp(255, BOWL_RIM[1], t1);
            b = lerp(255, BOWL_RIM[2], t1);
          } else {
            const t2 = smoothstep((g - 0.38) / 0.62);
            // Bright sky/cyan-blue in the upper-middle, deeper cobalt (#1E40AF) towards the right
            const upperFade = smoothstep(1 - py * 0.85);
            const centerSkyLift = Math.exp(-Math.pow((nx - 0.42) / 0.26, 2)) * upperFade * 0.45;
            const skyR = lerp(BOWL_MID[0], 135, centerSkyLift);
            const skyG = lerp(BOWL_MID[1], 212, centerSkyLift);
            const skyB = lerp(BOWL_MID[2], 252, centerSkyLift);

            const rightCobalt = smoothstep((nx - 0.46) / 0.54) * upperFade * 0.72;
            const targetR = lerp(skyR, BOWL_CORE[0], rightCobalt);
            const targetG = lerp(skyG, BOWL_CORE[1], rightCobalt);
            const targetB = lerp(skyB, BOWL_CORE[2], rightCobalt);

            r = lerp(BOWL_RIM[0], targetR, t2);
            gr = lerp(BOWL_RIM[1], targetG, t2);
            b = lerp(BOWL_RIM[2], targetB, t2);
          }

          data[idx++] = r;
          data[idx++] = gr;
          data[idx++] = b;
          data[idx++] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    };

    const tick = (now: number) => {
      if (introActive) {
        const elapsed = (now - introStart) / 1000;
        if (elapsed <= 0.25) {
          cur.tip = -0.3;
          cur.half = 0.3;
          cur.soft = 0.1;
        } else {
          const it = smoothstep((elapsed - 0.25) / 1.05);
          cur.tip = lerp(-0.3, tgt.tip, it);
          cur.half = lerp(0.3, tgt.half, it);
          cur.soft = lerp(0.1, tgt.soft, it);
          if (elapsed >= 1.3) introActive = false;
        }
      } else {
        cur.tip += (tgt.tip - cur.tip) * 0.12;
        cur.half += (tgt.half - cur.half) * 0.12;
        cur.soft += (tgt.soft - cur.soft) * 0.12;
      }

      draw(now);
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    rafId = requestAnimationFrame((t) => {
      introStart = t;
      tick(t);
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none bg-white" aria-hidden="true">
      <canvas ref={canvasRef} width={96} height={60} className="w-full h-full block" />
    </div>
  );
}

