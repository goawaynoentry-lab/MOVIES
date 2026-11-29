/* =========================================================================
   PICTURE START — app
   Vanilla JS, no build step. Hash routes:
     #/                 the shelf (hero + reel + programme)
     #/film/<slug>      a single film
     #/watchlist        films threaded onto the watchlist
   ========================================================================= */
(function () {
  "use strict";

  const FILMS = (window.FILMS || []).slice();
  const bySlug = new Map(FILMS.map((f) => [f.slug, f]));

  const STORE_KEY = "picturestart.watchlist";
  const FEATURED = "seven-samurai";

  /* ------------------------------------------------------------- helpers -- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const pad4 = (n) => String(Math.max(0, Math.round(n))).padStart(4, "0");

  const runtimeLabel = (min) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h ? `${h}h\u00A0${m}m` : `${m}m`;
  };

  const slugOf = (str) =>
    String(str).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  function debounce(fn, ms) {
    let t;
    return function (...a) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, a), ms);
    };
  }

  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("is-on"));
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.classList.remove("is-on");
      setTimeout(() => (el.hidden = true), 220);
    }, 1900);
  }

  /* ------------------------------------------------------------- colours -- */

  function clamp255(n) { return Math.max(0, Math.min(255, Math.round(n))); }

  function shift(hex, amt) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    const r = clamp255(((n >> 16) & 255) + amt);
    const g = clamp255(((n >> 8) & 255) + amt);
    const b = clamp255((n & 255) + amt);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  }

  function alpha(hex, a) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ---------------------------------------------------------- poster art -- */
  /* Each film gets an authored one-sheet: its palette, one dominant motif,
     film grain, a scrim, and its title set in the condensed display face.
     No real film posters are used. */

  function wrapTitle(title, max) {
    const words = title.split(" ");
    const lines = [];
    let line = "";
    words.forEach((w) => {
      const next = line ? `${line} ${w}` : w;
      if (next.length > max && line) { lines.push(line); line = w; }
      else line = next;
    });
    if (line) lines.push(line);
    return lines.slice(0, 3).map((l) => l.toUpperCase());
  }

  function motif(kind, { accent, glow }, id) {
    const A = accent, G = glow;
    const soft = `filter="url(#${id}-soft)"`;
    switch (kind) {
      case "rain": {
        let s = `<circle cx="216" cy="112" r="52" fill="${G}" opacity="0.32" ${soft}/>`;
        for (let i = 0; i < 34; i++) {
          const x = ((i * 23) % 360) - 30, y0 = ((i * 61) % 260) - 30;
          s += `<line x1="${x}" y1="${y0}" x2="${x - 50}" y2="${y0 + 170}" stroke="${A}" stroke-width="1.4" opacity="${(0.14 + ((i % 4) * 0.06)).toFixed(2)}"/>`;
        }
        s += `<rect x="0" y="300" width="300" height="72" fill="#050505" opacity="0.85"/>`;
        for (let i = 0; i < 7; i++) {
          const x = 40 + i * 32;
          const h = 24 + (i % 3) * 7;
          s += `<path d="M${x} 300 q7 -${h} 14 0 z" fill="#030303"/>`;
          s += `<line x1="${x + 7}" y1="${300 - h}" x2="${x + 7}" y2="${268 - h}" stroke="#030303" stroke-width="2"/>`;
        }
        return s;
      }
      case "monolith": {
        return `<line x1="0" y1="322" x2="300" y2="322" stroke="${A}" stroke-width="1.5" opacity="0.5"/>
          <circle cx="150" cy="322" r="58" fill="${G}" opacity="0.55" ${soft}/>
          <rect x="0" y="322" width="300" height="4" fill="${A}" opacity="0.35"/>
          <rect x="126" y="120" width="48" height="202" fill="#04060b"/>
          <rect x="126" y="120" width="48" height="202" fill="none" stroke="${A}" stroke-width="1.2" opacity="0.55"/>
          <circle cx="150" cy="70" r="2" fill="${A}" opacity="0.8"/>`;
      }
      case "doorway": {
        return `<rect x="0" y="0" width="300" height="450" fill="none"/>
          <path d="M92 450 L92 200 a58 58 0 0 1 116 0 L208 450 Z" fill="#160a09"/>
          <path d="M104 450 L104 202 a46 46 0 0 1 92 0 L196 450 Z" fill="${A}" opacity="0.85"/>
          <path d="M104 450 L104 202 a46 46 0 0 1 92 0 L196 450 Z" fill="none" stroke="${G}" stroke-width="1.5" opacity="0.6"/>
          <rect x="196" y="240" width="4" height="120" fill="#0b0505" opacity="0.8"/>
          <circle cx="150" cy="330" r="60" fill="${G}" opacity="0.20" ${soft}/>`;
      }
      case "stairs": {
        let s = `<path d="M0 340 L70 340 L70 300 L140 300 L140 258 L210 258 L210 214 L300 214 L300 450 L0 450 Z" fill="#050a06"/>`;
        s += `<path d="M0 340 L70 340 L70 300 L140 300 L140 258 L210 258 L210 214 L300 214" fill="none" stroke="${A}" stroke-width="2" opacity="0.85"/>`;
        s += `<circle cx="70" cy="150" r="40" fill="${G}" opacity="0.32" ${soft}/>`;
        s += `<rect x="86" y="150" width="10" height="52" fill="#050a06"/>`;
        return s;
      }
      case "lanterns": {
        let s = `<rect x="0" y="0" width="300" height="450" fill="none"/>`;
        const pts = [[70, 120], [130, 92], [196, 132], [246, 168]];
        pts.forEach(([x, y], i) => {
          s += `<line x1="${x}" y1="0" x2="${x}" y2="${y - 26}" stroke="${A}" stroke-width="1" opacity="0.4"/>`;
          s += `<circle cx="${x}" cy="${y}" r="${34 - i * 3}" fill="${A}" opacity="0.25" ${soft}/>`;
          s += `<ellipse cx="${x}" cy="${y}" rx="${17 - i}" ry="${21 - i}" fill="${G}" opacity="0.85"/>`;
          s += `<ellipse cx="${x}" cy="${y}" rx="${17 - i}" ry="${21 - i}" fill="none" stroke="${A}" stroke-width="1.2" opacity="0.7"/>`;
        });
        s += `<path d="M0 372 Q150 330 300 372 L300 450 L0 450 Z" fill="#0a0409" opacity="0.9"/>`;
        return s;
      }
      case "doorlight": {
        return `<rect x="0" y="0" width="300" height="450" fill="#080502"/>
          <rect x="118" y="70" width="64" height="300" fill="${G}" opacity="0.20" ${soft}/>
          <rect x="132" y="96" width="36" height="238" fill="${A}" opacity="0.92"/>
          <rect x="132" y="96" width="36" height="238" fill="none" stroke="${G}" stroke-width="1" opacity="0.6"/>
          <rect x="0" y="334" width="300" height="116" fill="#040201" opacity="0.85"/>
          <circle cx="150" cy="215" r="70" fill="${G}" opacity="0.14" ${soft}/>`;
      }
      case "neon": {
        let s = `<rect x="0" y="300" width="300" height="150" fill="#03070b"/>`;
        const bars = [[52, 26, A], [96, 14, G], [140, 30, A], [196, 18, G], [240, 22, A]];
        bars.forEach(([x, w, c], i) => {
          s += `<rect x="${x}" y="${70 + (i % 3) * 26}" width="${w}" height="${230 - (i % 2) * 40}" fill="${c}" opacity="0.85" ${soft}/>`;
          s += `<rect x="${x - 4}" y="${300}" width="${w + 8}" height="150" fill="${c}" opacity="0.10"/>`;
        });
        s += `<line x1="0" y1="300" x2="300" y2="300" stroke="${A}" stroke-width="1.2" opacity="0.5"/>`;
        s += `<circle cx="150" cy="60" r="26" fill="${G}" opacity="0.35" ${soft}/>`;
        return s;
      }
      case "rooftops": {
        let s = `<circle cx="222" cy="118" r="52" fill="${G}" opacity="0.45" ${soft}/>`;
        s += `<path d="M0 300 L40 300 L40 264 L86 264 L86 296 L120 296 L120 246 L166 246 L166 288 L212 288 L212 258 L258 258 L258 300 L300 300 L300 450 L0 450 Z" fill="#140b05"/>`;
        s += `<path d="M0 300 L40 300 L40 264 L86 264 L86 296 L120 296 L120 246 L166 246 L166 288 L212 288 L212 258 L258 258 L258 300 L300 300" fill="none" stroke="${A}" stroke-width="1.6" opacity="0.7"/>`;
        s += `<rect x="140" y="150" width="26" height="18" fill="${A}" opacity="0.8"/>`;
        return s;
      }
      case "facade": {
        let s = `<rect x="0" y="188" width="300" height="180" fill="#5f223c"/>`;
        s += `<rect x="0" y="188" width="300" height="180" fill="none" stroke="${A}" stroke-width="1.4" opacity="0.5"/>`;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
          s += `<rect x="${22 + c * 44}" y="${206 + r * 46}" width="22" height="28" rx="11" fill="${G}" opacity="${0.55 + ((r + c) % 2) * 0.2}"/>`;
        }
        s += `<rect x="112" y="120" width="76" height="68" fill="${A}"/>`;
        s += `<rect x="124" y="134" width="20" height="20" fill="${G}"/><rect x="156" y="134" width="20" height="20" fill="${G}"/>`;
        s += `<rect x="0" y="368" width="300" height="82" fill="#3a1226"/>`;
        return s;
      }
      case "forest": {
        let s = `<rect x="0" y="0" width="300" height="450" fill="#0f1109"/>`;
        s += `<rect x="52" y="0" width="196" height="450" fill="${G}" opacity="0.20"/>`;
        s += `<ellipse cx="150" cy="250" rx="130" ry="200" fill="${G}" opacity="0.14" ${soft}/>`;
        s += `<path d="M126 450 q4 -130 24 -130 q20 0 24 130 z" fill="#030402"/>`;
        s += `<circle cx="150" cy="292" r="22" fill="#030402"/>`;
        for (let i = 0; i < 9; i++) {
          const x = 4 + i * 34;
          s += `<rect x="${x}" y="0" width="11" height="450" fill="#050603"/>`;
          s += `<rect x="${x + 1.5}" y="0" width="2.5" height="450" fill="${A}" opacity="0.22"/>`;
        }
        s += `<circle cx="150" cy="176" r="30" fill="${A}" opacity="0.20"/>`;
        return s;
      }
      case "egg": {
        return `<rect x="0" y="0" width="300" height="450" fill="#04060a"/>
          <ellipse cx="150" cy="250" rx="86" ry="120" fill="#0a120c"/>
          <ellipse cx="150" cy="250" rx="86" ry="120" fill="none" stroke="${A}" stroke-width="1.6" opacity="0.7"/>
          <path d="M150 150 q10 40 0 80 q-12 42 4 90" fill="none" stroke="${G}" stroke-width="3" opacity="0.9"/>
          <path d="M150 150 q10 40 0 80 q-12 42 4 90" fill="none" stroke="${A}" stroke-width="7" opacity="0.35" ${soft}/>
          <ellipse cx="150" cy="250" rx="86" ry="120" fill="${G}" opacity="0.06"/>`;
      }
      case "room": {
        return `<rect x="0" y="0" width="300" height="450" fill="#15130f"/>
          <rect x="36" y="54" width="228" height="150" fill="${G}" opacity="0.32"/>
          <rect x="36" y="54" width="228" height="150" fill="none" stroke="${A}" stroke-width="4"/>
          <line x1="150" y1="54" x2="150" y2="204" stroke="${A}" stroke-width="3"/>
          <line x1="36" y1="129" x2="264" y2="129" stroke="${A}" stroke-width="3"/>
          <rect x="0" y="262" width="300" height="188" fill="#0d0b08"/>
          <rect x="0" y="262" width="300" height="3" fill="${A}" opacity="0.55"/>
          <path d="M92 332 q32 -66 64 0 z" fill="#040302"/>
          <path d="M162 340 q26 -56 52 0 z" fill="#040302"/>
          <rect x="0" y="0" width="300" height="262" fill="${G}" opacity="0.06"/>`;
      }
      case "chase": {
        let s = `<circle cx="150" cy="180" r="66" fill="${G}" opacity="0.35" ${soft}/>`;
        s += `<path d="M0 330 Q150 250 300 330 L300 450 L0 450 Z" fill="#0d0503"/>`;
        for (let i = 0; i < 12; i++) {
          const y = 300 + i * 12;
          s += `<line x1="0" y1="${y}" x2="${300}" y2="${y - 40}" stroke="${A}" stroke-width="${1 + (i % 3) * 0.6}" opacity="${0.16 + (i % 4) * 0.07}"/>`;
        }
        s += `<circle cx="150" cy="180" r="30" fill="${A}" opacity="0.9"/>`;
        s += `<path d="M96 360 q54 -26 108 0" fill="none" stroke="${A}" stroke-width="3" opacity="0.8"/>`;
        return s;
      }
      case "montmartre": {
        let s = `<circle cx="150" cy="150" r="60" fill="${G}" opacity="0.35" ${soft}/>`;
        s += `<path d="M0 320 Q150 220 300 320 L300 450 L0 450 Z" fill="#0b2415"/>`;
        s += `<path d="M0 320 Q150 220 300 320" fill="none" stroke="${A}" stroke-width="2" opacity="0.6"/>`;
        s += `<path d="M150 206 l10 0 l-5 -22 z" fill="${A}"/><rect x="148" y="206" width="4" height="54" fill="${A}"/>`;
        for (let i = 0; i < 9; i++) {
          const x = 30 + i * 32;
          s += `<rect x="${x}" y="${330 - (i % 3) * 10}" width="10" height="${30 + (i % 3) * 8}" fill="${A}" opacity="0.35"/>`;
        }
        return s;
      }
      case "kaleidoscope": {
        let s = `<rect x="0" y="0" width="300" height="450" fill="#080614"/>`;
        const cols = ["#ff4d8d", "#38e0c0", "#ffd23f", "#7b5cff"];
        for (let i = 0; i < 14; i++) {
          const a = (i * 360) / 14;
          s += `<path d="M150 225 L${150 + 220 * Math.cos((a - 12) * Math.PI / 180)} ${225 + 220 * Math.sin((a - 12) * Math.PI / 180)} L${150 + 220 * Math.cos((a + 12) * Math.PI / 180)} ${225 + 220 * Math.sin((a + 12) * Math.PI / 180)} Z" fill="${cols[i % 4]}" opacity="0.32"/>`;
        }
        s += `<circle cx="150" cy="225" r="54" fill="#080614"/>`;
        s += `<circle cx="150" cy="225" r="54" fill="none" stroke="${G}" stroke-width="2" opacity="0.8"/>`;
        s += `<circle cx="150" cy="225" r="22" fill="${A}" opacity="0.9"/>`;
        return s;
      }
      case "water": {
        let s = `<rect x="0" y="0" width="300" height="450" fill="#1a1810"/>`;
        s += `<circle cx="116" cy="92" r="58" fill="${G}" opacity="0.28" ${soft}/>`;
        s += `<rect x="0" y="196" width="300" height="6" fill="${A}" opacity="0.7"/>`;
        s += `<rect x="0" y="202" width="300" height="248" fill="#12110b"/>`;
        for (let i = 0; i < 18; i++) {
          const y = 214 + i * 13;
          s += `<path d="M0 ${y} Q75 ${y - 9} 150 ${y} T300 ${y}" fill="none" stroke="${G}" stroke-width="${i % 2 ? 1.2 : 2.1}" opacity="${(0.16 + (i % 3) * 0.08).toFixed(2)}"/>`;
        }
        s += `<path d="M112 330 q14 -58 38 -58 q24 0 38 58 z" fill="#050503"/>`;
        s += `<circle cx="150" cy="276" r="17" fill="#050503"/>`;
        s += `<rect x="0" y="202" width="300" height="248" fill="${A}" opacity="0.05"/>`;
        return s;
      }
      case "road": {
        return `<rect x="0" y="0" width="300" height="450" fill="#05070f"/>
          <circle cx="150" cy="140" r="70" fill="${A}" opacity="0.22" ${soft}/>
          <path d="M120 450 Q150 250 142 150" fill="none" stroke="${A}" stroke-width="3" opacity="0.5"/>
          <path d="M118 450 L182 450 Q156 250 146 152 L138 152 Q128 250 118 450 Z" fill="#02030a"/>
          <line x1="150" y1="440" x2="146" y2="170" stroke="${G}" stroke-width="2" stroke-dasharray="10 14" opacity="0.85"/>
          <circle cx="146" cy="150" r="5" fill="${G}"/>
          <rect x="0" y="392" width="300" height="8" fill="${A}" opacity="0.25"/>`;
      }
      case "window":
      default: {
        let s = `<rect x="0" y="0" width="300" height="450" fill="#080d0b"/>`;
        s += `<rect x="34" y="40" width="232" height="300" fill="${A}" opacity="0.10"/>`;
        s += `<rect x="34" y="40" width="232" height="300" fill="none" stroke="${A}" stroke-width="3" opacity="0.7"/>`;
        for (let c = 1; c < 3; c++) s += `<line x1="${34 + (232 / 3) * c}" y1="40" x2="${34 + (232 / 3) * c}" y2="340" stroke="${A}" stroke-width="2" opacity="0.5"/>`;
        s += `<line x1="34" y1="190" x2="266" y2="190" stroke="${A}" stroke-width="2" opacity="0.5"/>`;
        s += `<circle cx="196" cy="120" r="26" fill="${G}" opacity="0.5"/>`;
        s += `<rect x="70" y="150" width="30" height="40" fill="#060a08"/>`;
        s += `<path d="M150 400 q10 -70 32 -70 q22 0 32 70 z" fill="#040706"/>`;
        s += `<circle cx="182" cy="322" r="16" fill="#040706"/>`;
        return s;
      }
    }
  }

  function posterSVG(film, { labelled = false } = {}) {
    const id = "p" + slugOf(film.slug).slice(0, 22);
    const { deep, accent, glow, motif: kind } = film.art;
    const lines = wrapTitle(film.title, 13);
    const fs = lines.length > 2 ? 30 : lines.length > 1 ? 34 : 38;
    const blockH = lines.length * (fs * 0.94) + 34;
    const startY = 430 - blockH + fs * 0.8;

    const titleTspans = lines
      .map((l, i) => `<tspan x="20" dy="${i === 0 ? 0 : fs * 0.94}">${esc(l)}</tspan>`)
      .join("");

    return `<svg viewBox="0 0 300 450" preserveAspectRatio="xMidYMid slice" ${labelled ? `role="img" aria-label="${esc(film.title)} (${film.year}) — poster artwork"` : `aria-hidden="true" focusable="false"`}>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${shift(deep, 20)}"/>
      <stop offset="1" stop-color="${shift(deep, -26)}"/>
    </linearGradient>
    <radialGradient id="${id}-gl" cx="0.34" cy="0.18" r="0.92">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.60"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.45" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.92"/>
    </linearGradient>
    <radialGradient id="${id}-vig" cx="0.5" cy="0.42" r="0.78">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.6"/>
    </radialGradient>
    <filter id="${id}-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="${id}-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="300" height="450" fill="url(#${id}-bg)"/>
  <rect width="300" height="450" fill="url(#${id}-gl)"/>
  <rect width="300" height="450" fill="${accent}" opacity="0.05"/>
  ${motif(kind, { accent, glow }, id)}
  <rect width="300" height="450" fill="url(#${id}-vig)"/>
  <rect width="300" height="450" filter="url(#${id}-grain)" opacity="0.2" style="mix-blend-mode:overlay"/>
  <rect x="0" y="${450 - blockH - 30}" width="300" height="${blockH + 30}" fill="url(#${id}-scrim)"/>
  <rect x="20" y="${450 - blockH - 16}" width="44" height="3" fill="${glow}"/>
  <text x="20" y="${startY}" font-family="var(--display)" font-weight="800" font-size="${fs}" letter-spacing="-0.5" fill="#ffffff" style="text-transform:uppercase">${titleTspans}</text>
  <text x="21" y="${430}" font-family="var(--mono)" font-weight="500" font-size="8.5" letter-spacing="1.2" fill="${accent}" style="text-transform:uppercase">${esc(film.director)} · ${film.year}</text>
</svg>`;
  }

  /* ------------------------------------------------------------- storage -- */

  function loadWatchlist() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((s) => bySlug.has(s)) : [];
    } catch (_) {
      return [];
    }
  }
  function saveWatchlist(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (_) {}
  }

  let watchlist = loadWatchlist();
  function isSaved(slug) { return watchlist.includes(slug); }
  function toggleSaved(slug) {
    if (isSaved(slug)) watchlist = watchlist.filter((s) => s !== slug);
    else watchlist = [slug, ...watchlist];
    saveWatchlist(watchlist);
    paintTally();
    return isSaved(slug);
  }
  function paintTally() {
    const el = $("#tally");
    if (!el) return;
    el.textContent = String(watchlist.length);
    el.hidden = watchlist.length === 0;
  }

  /* --------------------------------------------------------------- icons -- */

  const ICON_REEL = `<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10" cy="10" r="2.6" fill="currentColor"/></svg>`;
  const ICON_CHECK = `<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10.5 L8 14.5 L16 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ----------------------------------------------------------- watch links -- */

  function watchLinks(film) {
    const q = encodeURIComponent(`${film.title} ${film.year}`);
    const t = encodeURIComponent(film.title);
    return [
      { label: "Where to watch (JustWatch)", href: `https://www.justwatch.com/us/search?q=${q}` },
      { label: "Trailer (YouTube)", href: `https://www.youtube.com/results?search_query=${encodeURIComponent(film.title + " " + film.year + " official trailer")}` },
      { label: "Reviews (Letterboxd)", href: `https://letterboxd.com/search/${t}/` },
      { label: "On TMDB", href: `https://www.themoviedb.org/search?query=${t}` }
    ];
  }

  /* ------------------------------------------------------------- frame UI -- */

  function frameMarkup(film) {
    const saved = isSaved(film.slug);
    return `<li class="frame" data-slug="${esc(film.slug)}">
  <button class="frame__save" type="button" data-save="${esc(film.slug)}" aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Thread"} ${esc(film.title)} ${saved ? "from" : "onto"} watchlist" title="${saved ? "On the watchlist" : "Thread onto watchlist"}">
    ${saved ? ICON_CHECK : ICON_REEL}
  </button>
  <a class="frame__art" href="#/film/${esc(film.slug)}" aria-label="${esc(film.title)} — open the film">${posterSVG(film)}</a>
  <div class="frame__meta">
    <h3 class="visually-hidden">${esc(film.title)} (${film.year})</h3>
    <p class="frame__sub">${film.year} · ${esc(film.director)}</p>
  </div>
</li>`;
  }

  /* ---------------------------------------------------------- shelf state -- */

  const state = { q: "", genre: null, mood: null, sort: "reel" };

  const ALL_GENRES = Array.from(new Set(FILMS.flatMap((f) => f.genres))).sort();
  const ALL_MOODS = Array.from(new Set(FILMS.flatMap((f) => f.moods))).sort();

  function matches(film) {
    if (state.genre && !film.genres.includes(state.genre)) return false;
    if (state.mood && !film.moods.includes(state.mood)) return false;
    const q = state.q.trim().toLowerCase();
    if (!q) return true;
    const hay = [film.title, film.director, film.year, film.country, film.language, ...film.genres, ...film.moods, film.note]
      .join(" ").toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  }

  function sortFilms(list) {
    const c = list.slice();
    switch (state.sort) {
      case "year-desc": return c.sort((a, b) => b.year - a.year);
      case "year-asc": return c.sort((a, b) => a.year - b.year);
      case "runtime-asc": return c.sort((a, b) => a.runtime - b.runtime);
      case "runtime-desc": return c.sort((a, b) => b.runtime - a.runtime);
      case "title": return c.sort((a, b) => a.title.localeCompare(b.title));
      default: return c;
    }
  }

  function chip(label, value, group) {
    const on = state[group] === value;
    return `<button class="chip" type="button" role="radio" aria-checked="${on}" data-${group}="${esc(value)}">${esc(label)}</button>`;
  }

  function buildControls() {
    const g = $("#genreChips"), m = $("#moodChips");
    if (g && !g.dataset.built) {
      g.innerHTML = ALL_GENRES.map((x) => chip(x, x, "genre")).join("");
      g.dataset.built = "1";
      g.setAttribute("role", "radiogroup");
    }
    if (m && !m.dataset.built) {
      m.innerHTML = ALL_MOODS.map((x) => chip(x, x, "mood")).join("");
      m.dataset.built = "1";
      m.setAttribute("role", "radiogroup");
    }
  }

  function paintControls() {
    $$("#genreChips .chip").forEach((b) => {
      const on = state.genre === b.dataset.genre;
      b.setAttribute("aria-checked", String(on));
      b.setAttribute("aria-pressed", String(on));
    });
    $$("#moodChips .chip").forEach((b) => {
      const on = state.mood === b.dataset.mood;
      b.setAttribute("aria-checked", String(on));
      b.setAttribute("aria-pressed", String(on));
    });
  }

  function renderGrid() {
    const grid = $("#shelfGrid");
    const empty = $("#emptyState");
    const count = $("#progCount");
    const list = sortFilms(FILMS.filter(matches));
    grid.innerHTML = list.map(frameMarkup).join("");
    empty.hidden = list.length !== 0;
    count.textContent = `${list.length} of ${FILMS.length} films`;
  }

  /* ------------------------------------------------------------ hero ---- */

  function renderHero() {
    const film = bySlug.get(FEATURED) || FILMS[0];
    if (!film) return;
    $("#heroPlate").innerHTML = posterSVG(film, { labelled: true });
    $("#heroTitle").textContent = film.title;
    $("#heroMeta").textContent = `Reel 01 · ${film.year} · ${film.director} · ${runtimeLabel(film.runtime)} · 35mm`;
    $("#heroNote").textContent = film.note;

    const open = $("#heroOpen");
    open.dataset.slug = film.slug;
    open.onclick = () => { location.hash = `#/film/${film.slug}`; };

    const save = $("#heroSave");
    const paint = () => {
      const on = isSaved(film.slug);
      save.setAttribute("aria-pressed", String(on));
      save.innerHTML = `<span class="btn__dot" aria-hidden="true"></span>${on ? "On the watchlist" : "Thread onto watchlist"}`;
    };
    paint();
    save.onclick = () => {
      const on = toggleSaved(film.slug);
      toast(on ? `Threaded: ${film.title}` : `Released: ${film.title}`);
      paint();
    };

    // reel strip: a rotating slice of the shelf, featured film first
    const strip = $("#reelStrip");
    const order = [film, ...FILMS.filter((f) => f.slug !== film.slug)];
    strip.innerHTML = order.map(frameMarkup).join("");
  }

  /* ------------------------------------------------------------- router -- */

  function setNav(route) {
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === route;
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderDetail(slug) {
    const film = bySlug.get(slug);
    const view = $("#detail");
    if (!film) { view.innerHTML = notFound(); view.hidden = false; $("#shelf").hidden = true; $("#watchlist-view").hidden = true; return; }

    const links = watchLinks(film)
      .map((l) => `<a href="${l.href}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join("");
    const rel = FILMS.filter((f) => f.slug !== film.slug && f.genres.some((g) => film.genres.includes(g))).slice(0, 4);
    const saved = isSaved(film.slug);

    view.innerHTML = `
      <a class="detail__back" href="#/">← Back to the shelf</a>
      <div class="detail__grid">
        <div class="detail__plate">${posterSVG(film, { labelled: true })}</div>
        <div class="detail__body">
          <p class="edge">${esc(film.genres.join(" · "))}</p>
          <h1 class="detail__title">${esc(film.title)}</h1>
          <div class="slate">
            <div class="slate__cell"><span class="slate__k">Year</span><span class="slate__v">${film.year}</span></div>
            <div class="slate__cell"><span class="slate__k">Director</span><span class="slate__v">${esc(film.director)}</span></div>
            <div class="slate__cell"><span class="slate__k">Runtime</span><span class="slate__v">${runtimeLabel(film.runtime)}</span></div>
            <div class="slate__cell"><span class="slate__k">Country</span><span class="slate__v">${esc(film.country)}</span></div>
            <div class="slate__cell"><span class="slate__k">Language</span><span class="slate__v">${esc(film.language)}</span></div>
          </div>
          <p class="detail__note">${esc(film.note)}</p>
          <div class="tagrow">${film.moods.map((m) => `<span class="chip" aria-hidden="true">${esc(m)}</span>`).join("")}</div>
          <div class="detail__actions">
            <button class="btn btn--lamp" type="button" data-save="${esc(film.slug)}" id="detailSave" aria-pressed="${saved}">
              <span class="btn__dot" aria-hidden="true"></span>${saved ? "On the watchlist" : "Thread onto watchlist"}
            </button>
          </div>
          <div class="watchlist-links">
            <h3>Watch it legally</h3>
            <div class="linkrow">${links}</div>
          </div>
        </div>
      </div>
      ${rel.length ? `<section class="band" style="padding-left:0;padding-right:0;margin-top:3rem">
        <div class="band__head"><h2 class="band__title">Same reel</h2></div>
        <ol class="shelf">${rel.map(frameMarkup).join("")}</ol>
      </section>` : ""}
    `;
    view.hidden = false;
    $("#shelf").hidden = true;
    $("#watchlist-view").hidden = true;
  }

  function notFound() {
    return `<a class="detail__back" href="#/">← Back to the shelf</a>
      <p class="empty"><span class="empty__lead">That frame is missing.</span>
      <span class="empty__sub">The film you asked for isn't on this shelf.</span></p>`;
  }

  function renderWatchlist() {
    const view = $("#watchlist-view");
    const films = watchlist.map((s) => bySlug.get(s)).filter(Boolean);
    view.innerHTML = `
      <div class="band__head">
        <h2 class="band__title">Your watchlist</h2>
        <p class="band__hint">${films.length} ${films.length === 1 ? "film" : "films"} threaded</p>
      </div>
      ${films.length
        ? `<ol class="shelf">${films.map(frameMarkup).join("")}</ol>`
        : `<p class="empty"><span class="empty__lead">Nothing threaded yet.</span>
             <span class="empty__sub">Open a film and thread it onto the watchlist — it saves in this browser.</span></p>
           <p style="margin-top:1.5rem"><a class="btn btn--lamp" href="#/">Back to the shelf</a></p>`}
    `;
    view.hidden = false;
    $("#shelf").hidden = true;
    $("#detail").hidden = true;
  }

  function route() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const parts = hash.split("/").filter(Boolean);

    if (parts[0] === "film" && parts[1]) {
      setNav(null);
      renderDetail(decodeURIComponent(parts[1]));
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    if (parts[0] === "watchlist") {
      setNav("watchlist");
      renderWatchlist();
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    setNav("shelf");
    $("#detail").hidden = true;
    $("#watchlist-view").hidden = true;
    $("#shelf").hidden = false;
    renderGrid();
  }

  /* --------------------------------------------------------------- events -- */

  function wire() {
    // search
    const input = $("#q");
    const runSearch = debounce(() => {
      state.q = input.value;
      if ($("#shelf").hidden) {
        if (location.hash !== "#/" ) location.hash = "#/";
        else route();
      } else {
        renderGrid();
      }
    }, 130);
    input.addEventListener("input", runSearch);
    $("#searchForm").addEventListener("submit", (e) => { e.preventDefault(); runSearch(); });

    // filters (delegated)
    $("#controls").addEventListener("click", (e) => {
      const c = e.target.closest(".chip");
      if (c) {
        if (c.dataset.genre !== undefined) { state.genre = state.genre === c.dataset.genre ? null : c.dataset.genre; }
        if (c.dataset.mood !== undefined) { state.mood = state.mood === c.dataset.mood ? null : c.dataset.mood; }
        paintControls();
        renderGrid();
        return;
      }
      if (e.target.closest("#resetFilters")) {
        state.q = ""; input.value = ""; state.genre = null; state.mood = null; state.sort = "reel";
        $("#sort").value = "reel";
        paintControls(); renderGrid();
      }
    });

    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });

    // save buttons anywhere
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-save]");
      if (!b) return;
      e.preventDefault();
      const slug = b.dataset.save;
      const film = bySlug.get(slug);
      const on = toggleSaved(slug);
      toast(on ? `Threaded: ${film.title}` : `Released: ${film.title}`);

      const frame = b.closest(".frame");
      if (frame) {
        const btn = frame.querySelector(".frame__save");
        btn.setAttribute("aria-pressed", String(on));
        btn.innerHTML = on ? ICON_CHECK : ICON_REEL;
        btn.setAttribute("aria-label", `${on ? "Remove" : "Thread"} ${film.title} ${on ? "from" : "onto"} watchlist`);
      }
      if (b.id === "detailSave") {
        b.setAttribute("aria-pressed", String(on));
        b.innerHTML = `<span class="btn__dot" aria-hidden="true"></span>${on ? "On the watchlist" : "Thread onto watchlist"}`;
      }
      if (bySlug.get(FEATURED) && slug === FEATURED) {
        const hs = $("#heroSave");
        if (hs) hs.innerHTML = `<span class="btn__dot" aria-hidden="true"></span>${on ? "On the watchlist" : "Thread onto watchlist"}`;
      }
      if (!$("#watchlist-view").hidden) renderWatchlist();
    });

    // reel: pointer drag + keyboard
    const strip = $("#reelStrip");
    let down = false, startX = 0, startScroll = 0, moved = 0;
    strip.addEventListener("pointerdown", (e) => {
      down = true; moved = 0; startX = e.clientX; startScroll = strip.scrollLeft;
      strip.classList.add("is-dragging");
      strip.setPointerCapture && strip.setPointerCapture(e.pointerId);
    });
    strip.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.abs(dx);
      strip.scrollLeft = startScroll - dx;
    });
    const end = (e) => {
      if (!down) return;
      down = false;
      strip.classList.remove("is-dragging");
      if (moved > 6) { e.preventDefault(); }
    };
    strip.addEventListener("pointerup", end);
    strip.addEventListener("pointercancel", end);
    strip.addEventListener("click", (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    strip.addEventListener("keydown", (e) => {
      const step = 224;
      if (e.key === "ArrowRight") { strip.scrollBy({ left: step, behavior: "smooth" }); e.preventDefault(); }
      if (e.key === "ArrowLeft") { strip.scrollBy({ left: -step, behavior: "smooth" }); e.preventDefault(); }
    });

    window.addEventListener("hashchange", route);
  }

  /* ------------------------------------------------------- frame counter -- */

  function wireCounter() {
    const el = $("#frameNum");
    if (!el) return;
    let raf = null;
    const update = () => {
      raf = null;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.textContent = pad4(p * 1800);
    };
    window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  }

  /* ------------------------------------------------------ leader intro -- */

  function runLeader() {
    const el = $("#leader");
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem("picturestart.leader") === "1"; } catch (_) {}
    if (reduce || seen) {
      el.classList.add("is-gone");
      document.documentElement.classList.add("no-leader");
      setTimeout(() => el.remove(), 100);
      return;
    }
    try { sessionStorage.setItem("picturestart.leader", "1"); } catch (_) {}
    const num = $("#leaderNum");
    const seq = ["8", "7", "6", "5", "4", "3"];
    let i = 0;
    const tick = () => {
      if (i < seq.length) {
        num.textContent = seq[i++];
        setTimeout(tick, 210);
      } else {
        el.classList.add("is-gone");
        document.documentElement.classList.add("no-leader");
        setTimeout(() => el.remove(), 600);
      }
    };
    setTimeout(tick, 180);
  }

  /* --------------------------------------------------------------- boot -- */

  function boot() {
    if (!FILMS.length) return;
    buildControls();
    paintTally();
    renderHero();
    wire();
    wireCounter();
    route();
    runLeader();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
