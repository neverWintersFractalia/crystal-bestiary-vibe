/**
 * dissolve.ts — Motor de animación de disolución cristalina
 * Final Fantasy Crystal Bestiary & Party Manager
 *
 * Algoritmo:
 * 1. Snapshot del elemento con Canvas + OffscreenCanvas
 * 2. Se crean partículas "pixel" ponderadas por simplex-noise
 * 3. Cada partícula tiene una fase de inicio individualizada por ruido
 * 4. Las partículas vuelan y se desvanecen con easing cuadrático
 * 5. Paleta: blue crystal (#7ec8e3), gold (#ffd700), violet (#b07ee3)
 */

// ── Simplex Noise 2D (inline, sin dependencias externas en runtime) ───────────
// Adaptado de: https://github.com/jwagner/simplex-noise.js (MIT License)
function buildNoise2D(): (x: number, y: number) => number {
    const F2 = 0.5 * (Math.sqrt(3) - 1);
    const G2 = (3 - Math.sqrt(3)) / 6;
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
    }
    const perm = new Uint8Array(512);
    const permMod12 = new Uint8Array(512);
    for (let i = 0; i < 512; i++) {
        perm[i] = p[i & 255];
        permMod12[i] = perm[i] % 12;
    }
    const grad3 = [
        [1, 1], [-1, 1], [1, -1], [-1, -1],
        [1, 0], [-1, 0], [1, 0], [-1, 0],
        [0, 1], [0, -1], [0, 1], [0, -1],
    ];
    const dot2 = (g: number[], x: number, y: number) => g[0] * x + g[1] * y;

    return function noise2D(xin: number, yin: number): number {
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s);
        const j = Math.floor(yin + s);
        const t = (i + j) * G2;
        const X0 = i - t, Y0 = j - t;
        const x0 = xin - X0, y0 = yin - Y0;
        const i1 = x0 > y0 ? 1 : 0, j1 = x0 > y0 ? 0 : 1;
        const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2;
        const x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
        const ii = i & 255, jj = j & 255;
        const gi0 = permMod12[ii + perm[jj]];
        const gi1 = permMod12[ii + i1 + perm[jj + j1]];
        const gi2 = permMod12[ii + 1 + perm[jj + 1]];
        let n0 = 0, n1 = 0, n2 = 0;
        let t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 >= 0) { t0 *= t0; n0 = t0 * t0 * dot2(grad3[gi0], x0, y0); }
        let t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 >= 0) { t1 *= t1; n1 = t1 * t1 * dot2(grad3[gi1], x1, y1); }
        let t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 >= 0) { t2 *= t2; n2 = t2 * t2 * dot2(grad3[gi2], x2, y2); }
        return 70 * (n0 + n1 + n2); // -1..1
    };
}

// ── Paleta cristalina FF ───────────────────────────────────────────────────────
const CRYSTAL_PALETTE = [
    '#7ec8e3', // crystal blue
    '#b3d9ee',
    '#ffd700', // gold
    '#ffe566',
    '#b07ee3', // violet
    '#c89cf0',
    '#4caf6e', // green (life)
    '#f0f0f0', // white sparkle
];

function pickColor(noiseVal: number): string {
    // Map noise -1..1 → palette index
    const idx = Math.floor(((noiseVal + 1) / 2) * CRYSTAL_PALETTE.length);
    return CRYSTAL_PALETTE[Math.min(idx, CRYSTAL_PALETTE.length - 1)];
}

// ── Particle ───────────────────────────────────────────────────────────────────
interface Particle {
    x: number; y: number;         // current position (canvas-local)
    vx: number; vy: number;       // velocity per animation unit
    size: number;                  // pixel rect size
    color: string;
    /** 0..1 — noise-derived offset: when this particle starts dissolving */
    phaseStart: number;
    alpha: number;
}

// ── easing ─────────────────────────────────────────────────────────────────────
function easeInQuad(t: number): number { return t * t; }
function easeOutQuart(t: number): number { return 1 - Math.pow(1 - t, 4); }

// ── Public API ─────────────────────────────────────────────────────────────────
export interface DissolveOptions {
    /** Duration in ms — default 750 */
    duration?: number;
    /** Particle grid resolution in px — default 5 */
    resolution?: number;
    /** Called when animation finishes */
    onComplete?: () => void;
}

/**
 * Runs a dissolve animation over `targetEl`.
 * The element is hidden immediately; a canvas overlay shows the effect.
 * After `onComplete` fires the element can be removed from the DOM.
 */
export function dissolveElement(
    targetEl: HTMLElement,
    opts: DissolveOptions = {}
): void {
    const {
        duration = 750,
        resolution = 5,
        onComplete = () => { },
    } = opts;

    const noise = buildNoise2D();
    const rect = targetEl.getBoundingClientRect();
    const W = Math.ceil(rect.width);
    const H = Math.ceil(rect.height);

    if (W === 0 || H === 0) { onComplete(); return; }

    // ── 1. Create canvas overlay ─────────────────────────────────────────────────
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    Object.assign(canvas.style, {
        position: 'fixed',
        left: `${rect.left + window.scrollX}px`,
        top: `${rect.top + window.scrollY}px`,
        width: `${W}px`,
        height: `${H}px`,
        pointerEvents: 'none',
        zIndex: '99999',
        imageRendering: 'pixelated',
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d')!;

    // ── 2. Hide the real element immediately ─────────────────────────────────────
    targetEl.style.transition = 'none';
    targetEl.style.opacity = '0';

    // ── 3. Build particles grid ──────────────────────────────────────────────────
    const particles: Particle[] = [];
    const NOISE_SCALE = 60; // controls "clumpiness" of dissolve

    for (let px = 0; px < W; px += resolution) {
        for (let py = 0; py < H; py += resolution) {
            const noiseVal = noise(px / NOISE_SCALE, py / NOISE_SCALE); // -1..1
            const noiseNorm = (noiseVal + 1) / 2;                         // 0..1

            // Burst velocity — outward from center with noise turbulence
            const cx = px - W / 2;
            const cy = py - H / 2;
            const dist = Math.sqrt(cx * cx + cy * cy) || 1;
            const speed = 1.5 + noiseNorm * 2.5;

            particles.push({
                x: px,
                y: py,
                vx: (cx / dist) * speed + (noise(px / 30, py / 30 + 99) * 1.2),
                vy: (cy / dist) * speed - noiseNorm * 3,   // slight upward drift
                size: resolution + (noiseVal > 0.3 ? 2 : 0), // bigger "crystals" in high-noise zones
                color: pickColor(noiseVal),
                phaseStart: noiseNorm * 0.5,                 // stagger 0..50% of duration
                alpha: 1,
            });
        }
    }

    // ── 4. Animate ───────────────────────────────────────────────────────────────
    let startTs: number | null = null;

    function frame(ts: number) {
        if (!startTs) startTs = ts;
        const elapsed = ts - startTs;
        const progress = Math.min(elapsed / duration, 1); // 0..1

        ctx.clearRect(0, 0, W, H);

        for (const p of particles) {
            // Local progress after particle's phase starts
            const localRaw = Math.max(0, (progress - p.phaseStart) / (1 - p.phaseStart));
            const local = easeOutQuart(localRaw);           // 0..1

            // Position
            const x = p.x + p.vx * local * duration / 16;    // velocity × scaled time
            const y = p.y + p.vy * local * duration / 16;

            // Alpha: fades out in last 60% of its life
            const alpha = local < 0.4 ? 1 : 1 - easeInQuad((local - 0.4) / 0.6);

            if (alpha <= 0.01) continue;

            ctx.globalAlpha = alpha;

            // Draw pixel crystal
            ctx.fillStyle = p.color;
            ctx.fillRect(x, y, p.size, p.size);

            // Sparkle on "bright" particles
            if (p.size > resolution && local < 0.3) {
                ctx.globalAlpha = alpha * 0.6;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x + 1, y + 1, 1, 1);
            }
        }

        ctx.globalAlpha = 1;

        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            canvas.remove();
            onComplete();
        }
    }

    requestAnimationFrame(frame);
}
