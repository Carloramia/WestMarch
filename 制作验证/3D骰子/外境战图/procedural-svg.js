/**
 * Waijing Procedural SVG Engine (v1.0.0)
 * Deterministic, zero-dependency vector generator for artist-friendly, zero-AI-art UIs.
 * Supports UMD / Browser global (window.WaijingSVG) and ES Module usage.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.WaijingSVG = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || "waijing");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seedStr) {
    let s = hashStr(seedStr) || 1;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /**
   * Generate a 5x5 symmetric seal / stamp avatar SVG from any string seed.
   */
  function createSealSvg(seed, options) {
    const opts = Object.assign({ size: 44, cells: 5, pad: 6, threshold: 0.42 }, options);
    const rng = makeRng(seed);
    const step = (opts.size - opts.pad * 2) / opts.cells;
    let rects = "";

    for (let y = 0; y < opts.cells; y++) {
      for (let x = 0; x < Math.ceil(opts.cells / 2); x++) {
        if (rng() > opts.threshold) {
          const rx = opts.pad + x * step;
          const ry = opts.pad + y * step;
          const mx = opts.pad + (opts.cells - 1 - x) * step;
          const w = Math.max(1, step - 1).toFixed(1);
          rects += `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${w}" fill="currentColor" rx="0.8"/>`;
          if (mx !== rx) {
            rects += `<rect x="${mx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${w}" fill="currentColor" rx="0.8"/>`;
          }
        }
      }
    }

    return `<svg width="${opts.size}" height="${opts.size}" viewBox="0 0 ${opts.size} ${opts.size}" xmlns="http://www.w3.org/2000/svg" style="color:var(--ink-primary,#1e1d1a);display:block;">
  <rect x="1.5" y="1.5" width="${opts.size - 3}" height="${opts.size - 3}" fill="none" stroke="var(--accent,#962b26)" stroke-width="1.2" rx="3"/>
  ${rects}
</svg>`;
  }

  /**
   * Generate a procedural Lissajous tarot/specimen linework sigil with radial ticks and subtle hand-drawn jitter.
   */
  function createSigilSvg(seed, options) {
    const opts = Object.assign({ size: 120, loops: 4, jitter: 2, rays: 8 }, options);
    const rng = makeRng(seed);
    const cx = opts.size / 2;
    const cy = opts.size / 2;
    const r = opts.size * 0.34;
    const fx = 1 + Math.floor(rng() * Math.max(1, opts.loops));
    const fy = 2 + Math.floor(rng() * Math.max(1, opts.loops));
    const phase = rng() * Math.PI;
    const steps = 110;
    let d = "";

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const jx = (rng() - 0.5) * opts.jitter;
      const jy = (rng() - 0.5) * opts.jitter;
      const x = cx + Math.sin(fx * t + phase) * r + jx;
      const y = cy + Math.cos(fy * t) * r * 0.85 + jy;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " ";
    }

    let rayMarkup = "";
    for (let a = 0; a < opts.rays; a++) {
      const ang = (a / opts.rays) * Math.PI * 2;
      const x1 = cx + Math.cos(ang) * (r * 1.12);
      const y1 = cy + Math.sin(ang) * (r * 1.12);
      const x2 = cx + Math.cos(ang) * (r * 1.28);
      const y2 = cy + Math.sin(ang) * (r * 1.28);
      rayMarkup += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--rule-strong,#333)" stroke-width="1" stroke-dasharray="2 2"/>`;
    }

    return `<svg width="${opts.size}" height="${opts.size}" viewBox="0 0 ${opts.size} ${opts.size}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
  ${rayMarkup}
  <line x1="${cx}" y1="${(cy - r * 1.15).toFixed(1)}" x2="${cx}" y2="${(cy + r * 1.15).toFixed(1)}" stroke="var(--accent,#962b26)" stroke-width="1.6"/>
  <circle cx="${cx}" cy="${(cy - r * 0.85).toFixed(1)}" r="2.5" fill="var(--bg-surface,#f3f0e9)" stroke="var(--accent,#962b26)" stroke-width="1.2"/>
  <path d="${d} Z" fill="none" stroke="var(--ink-primary,#1e1d1a)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
  }

  return { hashStr, makeRng, createSealSvg, createSigilSvg };
});
