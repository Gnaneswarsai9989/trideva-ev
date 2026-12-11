import { useEffect, useRef } from "react";
import type { Effect } from "@/lib/themes";

type Engine = { resize(w: number, h: number): void; frame(c: CanvasRenderingContext2D, k: number, w: number, h: number): void };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Soft round glow, drawn once and stamped many times (much cheaper than shadows). */
function glowSprite(color: string, size = 64) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  r.addColorStop(0, color);
  r.addColorStop(0.35, color.replace(/[\d.]+\)$/, "0.55)"));
  r.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
  g.fillStyle = r;
  g.fillRect(0, 0, size, size);
  return c;
}

// ── Snow ──────────────────────────────────────────────
function snow(): Engine {
  let flakes: { x: number; y: number; r: number; vy: number; ph: number; sway: number; a: number }[] = [];
  return {
    resize(w, h) {
      const n = clamp(Math.round((w * h) / 9000), 25, 150);
      flakes = Array.from({ length: n }, () => ({ x: rand(0, w), y: rand(-h, h), r: rand(1.2, 3.6), vy: rand(0.35, 1.1), ph: rand(0, 6.3), sway: rand(0.2, 0.7), a: rand(0.55, 0.95) }));
    },
    frame(c, k, w, h) {
      c.shadowColor = "rgba(30,60,110,0.35)";
      c.shadowBlur = 3;
      for (const f of flakes) {
        f.ph += 0.012 * k;
        f.y += f.vy * k * (0.6 + f.r / 4);
        f.x += Math.sin(f.ph) * f.sway * k;
        if (f.y > h + 6) { f.y = -6; f.x = rand(0, w); }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;
        c.globalAlpha = f.a;
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;
    },
  };
}

// ── Confetti (tricolour, and gold for New Year) ───────
function confetti(colors: string[], density = 1, outline = false): Engine {
  let bits: { x: number; y: number; w: number; h: number; vy: number; vx: number; rot: number; vr: number; ph: number; color: string; round: boolean }[] = [];
  const make = (w: number, h: number, top = false) => ({
    x: rand(0, w), y: top ? rand(-40, -10) : rand(-h, h), w: rand(5, 10), h: rand(3, 5.5), vy: rand(0.6, 1.5), vx: rand(-0.3, 0.3),
    rot: rand(0, 6.3), vr: rand(-0.08, 0.08), ph: rand(0, 6.3), color: pick(colors), round: Math.random() < 0.15,
  });
  return {
    resize(w, h) {
      const n = clamp(Math.round(((w * h) / 14000) * density), 12, 110);
      bits = Array.from({ length: n }, () => make(w, h));
    },
    frame(c, k, w, h) {
      for (const b of bits) {
        b.ph += 0.03 * k;
        b.y += b.vy * k;
        b.x += (b.vx + Math.sin(b.ph) * 0.6) * k;
        b.rot += b.vr * k;
        if (b.y > h + 12) Object.assign(b, make(w, h, true));
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.rot);
        c.scale(1, Math.abs(Math.cos(b.ph)) * 0.8 + 0.2); // flip as it tumbles
        c.globalAlpha = 0.9;
        c.fillStyle = b.color;
        if (b.round) {
          c.beginPath();
          c.arc(0, 0, b.h * 0.8, 0, Math.PI * 2);
          c.fill();
        } else c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        if (outline && b.color === "#ffffff") {
          c.strokeStyle = "rgba(0,0,0,0.18)";
          c.lineWidth = 0.8;
          c.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
        }
        c.restore();
      }
    },
  };
}

// ── Fireworks ─────────────────────────────────────────
function fireworks(): Engine {
  const palettes = [["#ffd54f", "#ffb300", "#fff3c4"], ["#ff4d6d", "#ff8fa3", "#ffd6e0"], ["#4cc9f0", "#4895ef", "#cdeffd"], ["#80ed99", "#57cc99", "#e0ffe9"], ["#c77dff", "#e0aaff", "#f3e8ff"]];
  type Spark = { x: number; y: number; vx: number; vy: number; life: number; decay: number; color: string; r: number };
  type Rocket = { x: number; y: number; vy: number; ty: number; colors: string[] };
  let sparks: Spark[] = [];
  let rockets: Rocket[] = [];
  let timer = 0;
  const gold = confetti(["#ffd54f", "#f5c542", "#e6e6e6"], 0.35);
  const burst = (x: number, y: number, colors: string[], scale: number) => {
    const n = Math.round(rand(46, 70));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
      const s = rand(1.4, 3.6) * scale;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: rand(0.010, 0.018), color: pick(colors), r: rand(1.2, 2.3) });
    }
  };
  return {
    resize(w, h) {
      gold.resize(w, h);
      sparks = [];
      rockets = [];
      timer = 400;
    },
    frame(c, k, w, h) {
      const scale = clamp(Math.min(w, h) / 600, 0.45, 1.2);
      timer -= 16.67 * k;
      if (timer <= 0) {
        timer = rand(650, 1400);
        rockets.push({ x: rand(w * 0.12, w * 0.88), y: h + 10, vy: -rand(6, 9) * scale, ty: rand(h * 0.12, h * 0.45), colors: pick(palettes) });
      }
      for (const r of rockets) {
        r.y += r.vy * k;
        c.globalAlpha = 0.8;
        c.fillStyle = "#fff6d5";
        c.fillRect(r.x - 1, r.y, 2, 8);
        if (r.y <= r.ty) burst(r.x, r.y, r.colors, scale);
      }
      rockets = rockets.filter((r) => r.y > r.ty);
      for (const s of sparks) {
        s.vx *= Math.pow(0.985, k);
        s.vy = s.vy * Math.pow(0.985, k) + 0.035 * k;
        s.x += s.vx * k;
        s.y += s.vy * k;
        s.life -= s.decay * k;
        c.globalAlpha = Math.max(s.life, 0);
        c.fillStyle = s.color;
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      }
      sparks = sparks.filter((s) => s.life > 0);
      gold.frame(c, k, w, h);
    },
  };
}

// ── Kites (Sankranti) ─────────────────────────────────
function kites(): Engine {
  const pairs = [["#ff4d6d", "#ffd166"], ["#06d6a0", "#118ab2"], ["#ff9f1c", "#e71d36"], ["#8338ec", "#ff006e"], ["#3a86ff", "#ffbe0b"], ["#2ec4b6", "#ff9f1c"]];
  let list: { x: number; y: number; s: number; vx: number; vy: number; ph: number; c1: string; c2: string }[] = [];
  const spawn = (w: number, h: number, anywhere: boolean) => {
    const [c1, c2] = pick(pairs);
    return { x: anywhere ? rand(0, w) : rand(-80, -30), y: anywhere ? rand(h * 0.08, h * 0.9) : rand(h * 0.35, h * 1.05), s: rand(14, 26) * clamp(w / 1200, 0.7, 1.2), vx: rand(0.25, 0.55), vy: -rand(0.05, 0.22), ph: rand(0, 6.3), c1, c2 };
  };
  return {
    resize(w, h) {
      const n = clamp(Math.round(w / 220), 3, 8);
      list = Array.from({ length: n }, () => spawn(w, h, true));
    },
    frame(c, k, w, h) {
      list.forEach((kt, i) => {
        kt.ph += 0.02 * k;
        kt.x += kt.vx * k;
        kt.y += (kt.vy + Math.sin(kt.ph) * 0.25) * k;
        if (kt.x > w + 80 || kt.y < -80) list[i] = spawn(w, h, false);
        const s = kt.s;
        c.save();
        c.translate(kt.x, kt.y);
        c.rotate(-0.35 + Math.sin(kt.ph) * 0.12);
        c.globalAlpha = 0.92;
        // tail
        c.strokeStyle = kt.c2;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, s * 1.1);
        for (let t = 1; t <= 6; t++) c.lineTo(Math.sin(kt.ph * 2 + t) * s * 0.25, s * 1.1 + t * s * 0.32);
        c.stroke();
        for (let t = 2; t <= 6; t += 2) {
          const tx = Math.sin(kt.ph * 2 + t) * s * 0.25;
          const ty = s * 1.1 + t * s * 0.32;
          c.fillStyle = t % 4 ? kt.c1 : kt.c2;
          c.beginPath();
          c.moveTo(tx, ty - 3);
          c.lineTo(tx + 4, ty + 2);
          c.lineTo(tx - 4, ty + 2);
          c.fill();
        }
        // body: two-tone diamond
        c.fillStyle = kt.c1;
        c.beginPath();
        c.moveTo(0, -s);
        c.lineTo(s * 0.78, 0);
        c.lineTo(0, s * 1.1);
        c.closePath();
        c.fill();
        c.fillStyle = kt.c2;
        c.beginPath();
        c.moveTo(0, -s);
        c.lineTo(-s * 0.78, 0);
        c.lineTo(0, s * 1.1);
        c.closePath();
        c.fill();
        c.strokeStyle = "rgba(0,0,0,0.25)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, -s);
        c.lineTo(0, s * 1.1);
        c.moveTo(-s * 0.78, 0);
        c.quadraticCurveTo(0, -s * 0.25, s * 0.78, 0);
        c.stroke();
        c.restore();
      });
    },
  };
}

// ── Embers (Diwali) ───────────────────────────────────
function embers(): Engine {
  const sprites = [glowSprite("rgba(255,196,77,1)"), glowSprite("rgba(255,140,40,1)"), glowSprite("rgba(255,230,160,1)")];
  let list: { x: number; y: number; r: number; vy: number; ph: number; sp: HTMLCanvasElement; tw: number }[] = [];
  const make = (w: number, h: number, bottom: boolean) => ({ x: rand(0, w), y: bottom ? h + rand(0, 40) : rand(0, h), r: rand(5, 16), vy: rand(0.3, 0.9), ph: rand(0, 6.3), sp: pick(sprites), tw: rand(0.04, 0.09) });
  return {
    resize(w, h) {
      const n = clamp(Math.round((w * h) / 16000), 18, 90);
      list = Array.from({ length: n }, () => make(w, h, false));
    },
    frame(c, k, w, h) {
      for (const e of list) {
        e.ph += e.tw * k;
        e.y -= e.vy * k;
        e.x += Math.sin(e.ph * 0.5) * 0.35 * k;
        if (e.y < -20) Object.assign(e, make(w, h, true));
        const fade = clamp(e.y / (h * 0.35), 0, 1); // fades out near the top
        c.globalAlpha = (0.55 + Math.sin(e.ph) * 0.35) * fade;
        const d = e.r * 2;
        c.drawImage(e.sp, e.x - e.r, e.y - e.r, d, d);
      }
    },
  };
}

// ── Holi colours ──────────────────────────────────────
function colours(): Engine {
  const hues = ["rgba(255,64,129,1)", "rgba(0,200,120,1)", "rgba(255,193,7,1)", "rgba(41,121,255,1)", "rgba(170,0,255,1)", "rgba(255,112,67,1)"];
  const sprites = hues.map((h) => glowSprite(h, 128));
  let puffs: { x: number; y: number; r: number; vx: number; vy: number; ph: number; sp: HTMLCanvasElement }[] = [];
  const specks = confetti(["#ff4081", "#00c878", "#ffc107", "#2979ff", "#aa00ff", "#ff7043"], 0.45);
  return {
    resize(w, h) {
      specks.resize(w, h);
      const n = clamp(Math.round(w / 160), 5, 12);
      puffs = Array.from({ length: n }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(70, 170), vx: rand(-0.25, 0.25), vy: rand(-0.2, 0.2), ph: rand(0, 6.3), sp: pick(sprites) }));
    },
    frame(c, k, w, h) {
      for (const p of puffs) {
        p.ph += 0.01 * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        if (p.x < -p.r) p.x = w + p.r;
        if (p.x > w + p.r) p.x = -p.r;
        if (p.y < -p.r) p.y = h + p.r;
        if (p.y > h + p.r) p.y = -p.r;
        c.globalAlpha = 0.16 + Math.sin(p.ph) * 0.05;
        const r = p.r * (1 + Math.sin(p.ph) * 0.08);
        c.drawImage(p.sp, p.x - r, p.y - r, r * 2, r * 2);
      }
      specks.frame(c, k, w, h);
    },
  };
}

const ENGINES: Record<Effect, () => Engine> = {
  snow,
  fireworks,
  kites,
  embers,
  colours,
  tricolour: () => confetti(["#FF9933", "#FF9933", "#ffffff", "#138808", "#138808", "#000080"], 1, true),
};

/**
 * Draws one festive effect on a canvas that fills its parent.
 * Pauses when off-screen or in a background tab; renders nothing for reduced-motion users.
 */
export default function FestiveEffects({ effect, className }: { effect: Effect; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const engine = ENGINES[effect]();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(w, h);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const k = Math.min((now - last) / 16.67, 3);
      last = now;
      if (visible && !document.hidden && w) {
        ctx.clearRect(0, 0, w, h);
        engine.frame(ctx, k, w, h);
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [effect]);

  return <canvas ref={ref} aria-hidden className={className ?? "pointer-events-none absolute inset-0 h-full w-full"} />;
}
