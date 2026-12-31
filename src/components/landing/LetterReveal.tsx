export type RgbColor = [number, number, number];

export interface RevealChar extends HTMLSpanElement {
  _hl?: boolean;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRgb = (c1: RgbColor, c2: RgbColor, t: number): RgbColor => [
  Math.round(lerp(c1[0], c2[0], t)),
  Math.round(lerp(c1[1], c2[1], t)),
  Math.round(lerp(c1[2], c2[2], t)),
];

export const REVEAL_COLORS = {
  ink: [11, 29, 58] as RgbColor,
  hl: [103, 232, 249] as RgbColor,
  accent: [63, 124, 255] as RgbColor,
  white: [255, 255, 255] as RgbColor,
  darkGhost: [92, 111, 146] as RgbColor,
  darkAccent: [143, 230, 244] as RgbColor,
};

export function splitRevealChars(el: HTMLElement): RevealChar[] {
  const chars: RevealChar[] = [];

  const walk = (node: Node, isHl: boolean): DocumentFragment => {
    const children = Array.from(node.childNodes);
    const frag = document.createDocumentFragment();
    children.forEach((child) => {
      if (child.nodeType === 3) {
        const parts = (child.nodeValue || "").split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const word = document.createElement("span");
            word.className = "inline-block whitespace-nowrap";
            for (let i = 0; i < part.length; i++) {
              const span = document.createElement("span") as RevealChar;
              span.className = "inline-block will-change-[filter,color]";
              span.textContent = part[i];
              span._hl = isHl;
              word.appendChild(span);
              chars.push(span);
            }
            frag.appendChild(word);
          }
        });
      } else if (child.nodeType === 1) {
        const elem = child as HTMLElement;
        if (elem.tagName === "BR") {
          frag.appendChild(elem.cloneNode(false));
        } else {
          frag.appendChild(walk(elem, isHl || elem.classList.contains("hl")));
        }
      }
    });
    return frag;
  };

  const next = walk(el, false);
  el.innerHTML = "";
  el.appendChild(next);
  return chars;
}

export function paintRevealChars(
  chars: RevealChar[],
  p: number,
  spread: number,
  finalRgb: RgbColor,
  accentRgb: RgbColor,
  ghostRgb: RgbColor
) {
  const n = chars.length || 1;
  for (let i = 0; i < n; i++) {
    const el = chars[i];
    const t = clamp((p * (1 + spread) - i / n) / spread, 0, 1);
    let op = 1;
    let blur = 0;
    let rgb = finalRgb;

    if (t === 0) {
      op = 0;
      blur = 8;
      rgb = ghostRgb;
    } else if (t < 0.35) {
      const u = t / 0.35;
      op = u;
      blur = lerp(8, 1.5, u);
      rgb = ghostRgb;
    } else if (t < 0.7) {
      const v = (t - 0.35) / 0.35;
      op = 1;
      blur = lerp(1.5, 0, v);
      rgb = mixRgb(ghostRgb, accentRgb, v);
    } else {
      const w = (t - 0.7) / 0.3;
      op = 1;
      blur = 0;
      rgb = mixRgb(accentRgb, el._hl ? REVEAL_COLORS.hl : finalRgb, w);
    }

    el.style.color = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${op.toFixed(3)})`;
    el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
  }
}

