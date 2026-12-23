/* Himmelsmodul für die Gebetszeiten: Szene, Icons, Übergänge */
window.Sky = (() => {
"use strict";
let uid = 0;
/* Stellung je Zeitabschnitt. sun/moon = [x, y], Horizont liegt bei y = 250 */
const P = {
  Fajr:    { su:-0.15, mu:0.86, light:0.5, top:"#0b1238", mid:"#2c2f66", low:"#a7607c", sc:"#ff9d5c", stars:.75, win:1,   water:0,   cloud:.15 },
  Sunrise: { su:0.07, mu:1.15, light:0.82, top:"#244a86", mid:"#7a86b8", low:"#ffbd80", sc:"#ffc15e", stars:0,   win:.2,  water:.4,  cloud:.55 },
  Dhuhr:   { su:0.5,  mu:1.15, light:1,   top:"#0f5a9c", mid:"#3f93cf", low:"#bfe4f5", sc:"#ffd83d", stars:0,   win:0,   water:0,   cloud:.85 },
  Asr:     { su:0.74, mu:-0.15, light:0.95, top:"#2a5d8f", mid:"#7fa3b8", low:"#f6d199", sc:"#ffb52e", stars:0,   win:0,   water:.15, cloud:.8 },
  Maghrib: { su:0.96, mu:-0.15, light:0.62, top:"#2b1d55", mid:"#a5416b", low:"#ff8a3d", sc:"#ff6a2b", stars:.2,  win:.8,  water:1,   cloud:.5 },
  Isha:    { su:1.15, mu:0.4, light:0.4,  top:"#040818", mid:"#0c1738", low:"#1d3361", sc:"#ff6a2b", stars:1,   win:1,   water:0,   cloud:.08 }
};
const ORDER = ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
 
const lerp = (a, b, t) => a + (b - a) * t;
const hex = c => [1,3,5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2,"0")).join(""); };
function blend(a, b, t) {
  const o = {};
  for (const k in a) o[k] = typeof a[k] === "string" ? mix(a[k], b[k], t) : lerp(a[k], b[k], t);
  return o;
}
const off = u => u <= 0 || u >= 1;
/* Gestirne laufen nur vorwärts: erst ganz untergehen, unsichtbar versetzen, dann neu aufgehen */
function travel(a, b, t) {
  const seg = (x, y, p) => lerp(x, y, Math.max(0, Math.min(1, p)));
  if (off(a) && off(b)) return b;
  if (off(b)) return seg(a, 1.15, t / .5);
  if (off(a)) return seg(-.15, b, (t - .5) / .5);
  if (b >= a) return lerp(a, b, t);
  return t < .5 ? seg(a, 1.15, t / .5) : seg(-.15, b, (t - .5) / .5);
}
const AR = { Fajr:"الفجر", Sunrise:"الشروق", Dhuhr:"الظهر", Asr:"العصر", Maghrib:"المغرب", Isha:"العشاء" };
 
/* ---------- kleine, dauerhaft animierte Icons ---------- */
const rays = (cx, cy, r1, r2) => `<g class="i-spin" style="transform-origin:${cx}px ${cy}px">${[0,45,90,135,180,225,270,315]
  .map(a => `<path d="M${cx} ${cy - r1}V${cy - r2}" transform="rotate(${a} ${cx} ${cy})"/>`).join("")}</g>`;
const star = (x, y, d) => `<circle class="i-twinkle" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="1.6" fill="currentColor" stroke="none"/>`;
const ICONS = {
  Fajr: `<g class="i-bob"><path d="M27 17a9 9 0 1 0 8 13 7.5 7.5 0 0 1-8-13Z" fill="currentColor"/></g>${star(11,12,0)}${star(39,10,.7)}${star(10,27,1.3)}<path d="M5 40h38"/>`,
  Sunrise: `<svg x="0" y="0" width="48" height="35" viewBox="0 0 48 35" overflow="hidden"><g class="i-rise">${rays(24,32,12,17)}<circle cx="24" cy="32" r="8" fill="currentColor"/></g></svg><path d="M5 36h38"/><path class="i-wave" d="M13 42h22"/>`,
  Dhuhr: `${rays(24,24,13,20)}<circle class="i-pulse" cx="24" cy="24" r="9" fill="currentColor"/>`,
  Asr: `${rays(20,19,10,15)}<circle cx="20" cy="19" r="7" fill="currentColor"/><g class="i-drift"><path d="M19 39h18a6 6 0 0 0 0-12 9 9 0 0 0-17-1 6.5 6.5 0 0 0-1 13Z" fill="var(--icon-bg,#fff)"/></g>`,
  Maghrib: `<svg x="0" y="0" width="48" height="30" viewBox="0 0 48 30" overflow="hidden"><g class="i-set">${rays(24,28,12,17)}<circle cx="24" cy="28" r="9" fill="currentColor"/></g></svg><path d="M4 31h40"/><path class="i-wave" d="M11 37h26"/><path class="i-wave" style="animation-delay:.6s" d="M18 43h12"/>`,
  Isha: `<g class="i-sway"><path d="M24 9a15 15 0 1 0 14 21A12 12 0 0 1 24 9Z" fill="currentColor"/></g>${star(36,11,.2)}${star(41,20,1)}${star(8,9,1.6)}`
};
const icon = k => `<svg class="icon icon-${k}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">${ICONS[k]}</svg>`;
 
/* ---------- große Szene ---------- */
function land() {
  const fir = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-34 10-16H5L14-2H8L17 12H2v7h-4v-7h-15L-8-2h-6L-5-16h-5Z"/>`;
  const house = (x, y) => `<path fill="#d9cdb4" d="M${x} ${y}h30v20h-30Z"/><path fill="#9a4f3c" d="M${x - 4} ${y}l19-15 19 15Z"/>`;
  const minaret = x => `<path fill="#efe8d6" d="M${x - 5} 276V180h10v96ZM${x - 10} 206h20v6h-20Z"/><path fill="#356b62" d="M${x - 7} 181 ${x} 152l7 29Z"/>`;
  return `<path fill="#6b7fa8" opacity=".6" d="M0 248q70-20 150-6t150 0 200 0 160-4 140 2v80H0Z"/>
  <path fill="#3d6257" d="M0 250q110-42 240-6t270-4 290-14v94H0Z"/>
  <g fill="#23453c">${[30,62,95,128,215,248,560,592,690,722,755,786].map((x, i) => fir(x, 246 + i % 3 * 7, .7 + i % 4 * .12)).join("")}</g>
  ${house(160,246)}${house(204,256)}${house(578,250)}${house(630,242)}
  <path fill="#2c5044" d="M0 276q180-22 400-2t400-8v54H0Z"/>
  ${minaret(314)}${minaret(486)}
  <path fill="#efe8d6" d="M336 276v-38h128v38Z"/><path fill="#356b62" d="M352 238q2-44 48-58 46 14 48 58ZM330 238q4-24 22-24v24ZM470 238q-4-24-22-24v24Z"/>
  <path d="M400 180v-12m4-9a5 5 0 1 0 0 9 4 4 0 0 1 0-9Z" stroke="#e3bd6c" stroke-width="2" fill="none"/>
  <path fill="#d8cdb2" d="M300 278v-16h200v16Z"/><path fill="#5a432c" d="M389 278v-20q11-18 22 0v20Z"/>
  <path fill="#c9bd9f" d="M389 278h22l34 42h-90Z"/>
  <g fill="#1b362d">${[272,526].map(x => `<circle cx="${x}" cy="262" r="15"/><path d="M${x - 2} 270h4v14h-4Z"/>`).join("")}${fir(20,296,1.3)}${fir(778,294,1.4)}${fir(735,306,1)}</g>`;
}
function scene(id) {
  const stars = Array.from({ length:55 }, (_, i) =>
    `<circle class="tw" style="animation-delay:${(i % 9) * .35}s" cx="${(i * 137.5) % 800}" cy="${20 + (i * 61.8) % 190}" r="${i % 7 ? 1.2 : 2.2}"/>`).join("");
  const cloud = (x, y, s, cls) => `<g class="${cls}"><path transform="translate(${x} ${y}) scale(${s})" d="M0 30h90a17 17 0 0 0-6-33 26 26 0 0 0-48-4A19 19 0 0 0 0 30Z"/></g>`;
  const sunRays = Array.from({ length:12 }, (_, i) => `<path d="M0 -42V-${i % 2 ? 54 : 66}" transform="rotate(${i * 30})"/>`).join("");
  const wins = [[352,246],[372,246],[420,246],[440,246],[396,218],[171,250],[215,260],[589,254],[641,246]].map(([x,y]) => `<path d="M${x} ${y + 16}v-10q4-8 8 0v10Z"/>`).join("");
  return `<svg class="sky-scene" viewBox="0 0 800 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset=".5"/><stop class="s3" offset=".8"/></linearGradient>
    <radialGradient id="h${id}"><stop offset="0" stop-color="currentColor" stop-opacity=".75"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <mask id="m${id}"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/><circle cx="16" cy="-10" r="28" fill="#000"/></mask>
    <clipPath id="c${id}"><rect x="-200" y="-200" width="1200" height="458"/></clipPath>
  </defs>
  <rect width="800" height="320" fill="url(#g${id})"/>
  <g class="stars" fill="#fff">${stars}<path class="shoot" d="M620 40l38 -16" stroke="#fff" stroke-width="1.6"/></g>
  <path d="M165 250A235 170 0 0 1 635 250" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" stroke-dasharray="3 9" class="track"/>
  <g clip-path="url(#c${id})"><g class="sun"><circle class="halo" r="95" fill="url(#h${id})"/><g class="rays" stroke="currentColor" stroke-width="4" stroke-linecap="round">${sunRays}</g><circle r="31" fill="currentColor"/><circle class="core" r="20" fill="#fff" opacity=".3"/></g>
  <g class="moon" color="#f4efd9"><g class="bob"><circle class="halo" r="70" fill="url(#h${id})"/><circle r="30" fill="currentColor" mask="url(#m${id})"/></g></g>
  </g>
  <g class="clouds" fill="#fff" fill-opacity=".55">${cloud(150,95,.9,"c1")}${cloud(480,60,.65,"c2")}${cloud(640,150,1,"c3")}</g>
  <g class="land">${land()}</g>
  <g class="wins" fill="#ffd27a">${wins}</g>
  <g class="water" stroke="#ffb066" stroke-width="3" stroke-linecap="round"><path d="M540 288h56"/><path d="M552 299h34"/><path d="M561 310h16"/></g>
</svg>`;
}
 
/* ---------- Modul ---------- */
function create(host) {
  const id = ++uid;
  host.innerHTML = `<div class="sky">
    <div class="sky-head">
      <div class="sky-clock"><div class="sky-date"><span data-f="wd"></span><span><span data-f="dm"></span> <span data-f="yr"></span></span></div><time data-f="clock"></time></div>
      <div class="sky-now"><span data-f="nowLabel"></span><span class="sky-now-ico" aria-hidden="true"></span><div class="sky-title"><strong data-f="now"></strong><i aria-hidden="true">|</i><span class="ar" lang="ar" dir="rtl" data-f="nowAr"></span></div><span data-f="since"></span></div>
      <div class="sky-next"><span data-f="next"></span><div class="sky-nextname"><strong data-f="nextName"></strong> <span class="ar" lang="ar" dir="rtl" data-f="nextAr"></span> <span data-f="nextTime"></span></div><div class="count" role="timer" data-f="count"></div></div>
    </div>
    ${scene(id)}
    <ol class="sky-times">${ORDER.map(k => `<li data-k="${k}">${icon(k)}<span class="nm"></span><span class="ar" lang="ar" dir="rtl">${AR[k]}</span><b></b></li>`).join("")}</ol>
  </div>`;
  const q = s => host.querySelector(s), field = f => q(`[data-f="${f}"]`);
  const stops = [...host.querySelectorAll("stop")], reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let phase, shown, from, start, drift = 0, frame;
 
  const goal = () => {
    const a = P[phase], b = P[ORDER[(ORDER.indexOf(phase) + 1) % 6]], o = blend(a, b, drift * .3);
    for (const k of ["su","mu"]) o[k] = b[k] >= a[k] ? lerp(a[k], b[k], drift * .3) : a[k];
    return o;
  };
  const place = (sel, u) => {
    const el = q(sel), a = Math.PI * u;
    el.setAttribute("transform", `translate(${400 - 235 * Math.cos(a)} ${250 - 170 * Math.sin(a)})`);
    el.style.opacity = Math.max(0, Math.min(1, (u + .05) / .08, (1.05 - u) / .08));
  };
  function paint(s) {
    shown = s;
    [s.top, s.mid, s.low].forEach((c, i) => stops[i].setAttribute("stop-color", c));
    place(".sun", s.su); place(".moon", s.mu);
    q(".land").style.filter = `brightness(${s.light})`;
    q(".sun").setAttribute("color", s.sc);
    for (const [sel, k] of [[".stars","stars"],[".wins","win"],[".water","water"],[".clouds","cloud"]]) q(sel).style.opacity = s[k];
  }
  function step(now) {
    const x = Math.min((now - start) / 3200, 1);
    const e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const to = goal();
    paint({ ...blend(from, to, e), su:travel(from.su, to.su, e), mu:travel(from.mu, to.mu, e) });
    if (x < 1) frame = requestAnimationFrame(step);
    else { frame = 0; q(".sky").classList.remove("moving"); }
  }
  function set(k, progress = 0) {
    drift = progress;
    if (k === phase) { if (!frame) paint(goal()); return; }
    const first = !phase, previous = phase;
    phase = k;
    q(".sky").dataset.phase = k;
    cancelAnimationFrame(frame); frame = 0;
    if (first || reduce.matches) return paint(goal());
    from = shown; start = performance.now();
    // Zum Mittag steigt die Sonne immer nur vom Sonnenaufgang zum Höchststand
    if (k === "Dhuhr" && previous !== "Sunrise") from = { ...shown, su:P.Sunrise.su };
    q(".sky").classList.remove("moving"); void host.offsetWidth; q(".sky").classList.add("moving");
    frame = requestAnimationFrame(step);
  }
  /* Texte: names = {Fajr:"…"}, times = {Fajr:"05:55"} */
  function text({ names, times, now, next, labels, date }) {
    for (const p in date) field(p).textContent = date[p];
    field("nowLabel").textContent = labels.now;
    field("now").textContent = names[now];
    field("nowAr").textContent = AR[now];
    q(".sky-now-ico").innerHTML = icon(now);
    q(".sky-title").style.setProperty("--len", names[now].length);  // Schrift passt sich der Namenslänge an
    field("since").textContent = `${labels.since} ${times[now]}`;
    field("next").textContent = labels.next;
    field("nextName").textContent = names[next];
    field("nextAr").textContent = AR[next];
    field("nextTime").textContent = times[next];
    host.querySelectorAll(".sky-times li").forEach(li => {
      const k = li.dataset.k;
      li.className = k === now ? "current" : k === next ? "upnext" : "";
      if (k === now) li.setAttribute("aria-current", "time"); else li.removeAttribute("aria-current");
      li.querySelector(".nm").textContent = names[k];
      li.querySelector("b").textContent = times[k];
    });
  }
  return { set, text, clock: s => { field("clock").textContent = s; }, count: s => { field("count").textContent = s; } };
}
return { create, ORDER };
})();