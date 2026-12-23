(() => {
"use strict";
const D = window.DATA, $ = (s, c = document) => c.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let lang = ["bs","en"].includes(store.get("lang")) ? store.get("lang") : "de";
const idx = () => ["de","bs","en"].indexOf(lang);
const t = k => D.i18n[k]?.[idx()] ?? k;
 
/* Gemeinsamer Header und Footer für alle Seiten */
const page = location.pathname.split("/").pop().replace(".html", "") || "index";
const pages = [["index","home"],["gebetszeiten","times"],["moschee-bau","build"],["aktivitaeten","act"],["mitgliedschaft","member"],["ueber-uns","about"],["kontakt","contact"]];
const hasSpies = $$("[data-spy]").length > 0;
const link = ([f,k]) => `<a href="${hasSpies ? `#${f}` : `index.html#${f}`}" data-nav="${f}" data-i18n="${k}"${page === f ? ' aria-current="page"' : page === "vaktija" && f === "gebetszeiten" ? ' aria-current="location"' : ""}></a>`;
const flag = (code, name, svg) => `<button type="button" data-lang="${code}" lang="${code}"><svg viewBox="0 0 60 40" width="26" height="17" aria-hidden="true">${svg}</svg><span>${name}</span></button>`;
const flags = flag("de","Deutsch",'<path fill="#000" d="M0 0h60v40H0z"/><path fill="#D00" d="M0 13h60v27H0z"/><path fill="#FFCE00" d="M0 27h60v13H0z"/>')
  + flag("bs","Bosanski",'<path fill="#002395" d="M0 0h60v40H0z"/><path fill="#FECB00" d="M16 0h32v40z"/><path stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 7" d="M12 2l32 40"/>')
  + flag("en","English",'<path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#C8102E" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#C8102E" stroke-width="8" d="M30 0v40M0 20h60"/>');
if ($("#site-header")) $("#site-header").innerHTML = `<div class="wrap bar"><a class="logo" href="index.html"><span class="logo-img"><img src="image-dzemat.png" alt="" onerror="this.remove()"></span><span class="logo-text"><strong>Džemat Amstetten</strong><span>Bosniakischer Kulturverein</span></span></a>
  <nav class="nav" id="nav" aria-label="Hauptnavigation">${pages.map(link).join("")}</nav>
  <div class="bar-tools"><div class="langs"><button type="button" class="lang-toggle" aria-expanded="false" aria-controls="lang-menu" aria-label="Sprache / Jezik / Language"></button>
  <div class="lang-menu" id="lang-menu" hidden>${flags}</div></div>
  <button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav" aria-label="Menü"><span></span><span></span><span></span></button></div></div>`;
if ($("#site-footer")) $("#site-footer").innerHTML = `<div class="wrap grid"><div><p><strong>Bosniakischer Kulturverein Amstetten</strong><br>Džemat Amstetten<br>${D.address}</p></div>
  <div class="footer-meta"><a class="footer-legal" href="impressum-datenschutz.html" data-i18n="legal"></a></div></div>
  <div class="wrap"><p class="note" data-source></p></div>`;
/* Gebetszeiten: Zeit immer in Europe/Vienna, unabhängig vom Gerät */
const keys = ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
function vienna(offset = 0) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone:D.api.timezone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23" })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const date = new Date(Date.UTC(p.year, p.month - 1, +p.day + offset, 12));
  const key = [date.getUTCDate(), date.getUTCMonth() + 1].map(n => String(n).padStart(2,"0")).join("-") + "-" + date.getUTCFullYear();
  return { key, date, sec: p.hour * 3600 + p.minute * 60 + +p.second };
}
/* Quellen in fester Reihenfolge: vaktijaApi (wenn aktiviert) -> data.js -> AlAdhan -> Ersatzwerte */
const requests = {};
const getJson = url => requests[url] ||= fetch(url, { signal:AbortSignal.timeout(8000) })
  .then(r => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); })
  .catch(e => { delete requests[url]; throw e; });
const toTimes = list => list.length === 6 && list.every(v => /^\d\d:\d\d$/.test(v)) ? Object.fromEntries(keys.map((k, i) => [k, list[i]])) : null;
async function fromApi(day) {
  const a = D.vaktijaApi;
  if (!a.enabled || !a.locationId) return null;
  try {
    const { data } = await getJson(`${a.proxyUrl || a.baseUrl}/locations/${a.locationId}`);
    const raw = data.months[day.date.getUTCMonth() + 1].days[day.date.getUTCDate()];
    return toTimes(keys.map(k => String(raw[k.toLowerCase()]).slice(0,5)));
  } catch (e) { console.warn("Vaktija.eu:", e.message); return null; }
}
const fromLocal = day => toTimes(D.vaktijaLocal.months[day.date.getUTCMonth() + 1]?.[day.date.getUTCDate()]?.split(" ") || []);
async function fromAladhan(day) {
  const a = D.api;
  const q = new URLSearchParams({ latitude:a.latitude, longitude:a.longitude, timezonestring:a.timezone, method:a.method, school:a.school, tune:Object.values(a.tune).join(",") });
  try {
    const { data } = await getJson(`https://api.aladhan.com/v1/timings/${day.key}?${q}`);
    return toTimes(keys.map(k => data.timings[k].slice(0,5)));
  } catch { return null; }
}
/* Hidschri-Datum (Umm al-Qura, in allen aktuellen Browsern eingebaut) */
const locale = () => ({ de:"de-AT", bs:"bs-Latn-BA", en:"en-GB" })[lang];
const HM = ["Muharrem","Safer","Rebiu-l-evvel","Rebiu-l-ahir","Džumade-l-ula","Džumade-l-uhra","Redžeb","Šaban","Ramazan","Ševval","Zu-l-kade","Zu-l-hidždže"];
const HM_INT = ["Muharram","Safar","Rabi al-awwal","Rabi al-thani","Jumada al-ula","Jumada al-akhira","Rajab","Shaban","Ramadan","Shawwal","Dhu al-Qada","Dhu al-Hijja"];
const hijriFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone:"UTC", day:"numeric", month:"numeric", year:"numeric" });
function hijri(date) {
  const p = Object.fromEntries(hijriFmt.formatToParts(date).map(x => [x.type, parseInt(x.value, 10)]));
  return { d:p.day, m:p.month, y:p.year, name:(lang === "bs" ? HM : HM_INT)[p.month - 1] };
}
const hijriText = date => { const h = hijri(date); return `${h.d}. ${h.name} ${h.y} AH`; };
async function load(day) {
  const api = await fromApi(day);
  if (api) return { times:api, source:"srcVaktija" };
  const local = fromLocal(day);
  if (local) return { times:local, source:"srcVaktija" };
  const calc = await fromAladhan(day);
  return calc ? { times:calc, source:"noVaktija", calc:true } : { times:D.fallback, source:"fallback", offline:true };
}
let today, tomorrow, dayKey, nextKey;
const secs = s => { const [h,m] = s.split(":"); return h * 3600 + m * 60; };
function upcoming() {
  const now = vienna().sec;
  const k = keys.find(k => k !== "Sunrise" && secs(today.times[k]) > now);
  return k ? { k, time:today.times[k], left:secs(today.times[k]) - now }
           : { k:"Fajr", time:tomorrow.times.Fajr, left:86400 - now + secs(tomorrow.times.Fajr) };
}
const names = () => Object.fromEntries(keys.map(k => [k, page === "tv" ? `${D.i18n[k][0]} · ${D.i18n[k][1]}` : t(k)]));
const labels = () => ({ now:t("nowLabel"), since:t("since"), next:t("next"), nowTag:t("nowTag"), nextTag:t("badge") });
const dateParts = () => { const f = o => new Intl.DateTimeFormat(locale(), { timeZone:"UTC", ...o }).format(vienna().date);
  return { wd:f({ weekday:"long" }), dm:f({ day:"numeric", month:"long" }), yr:f({ year:"numeric" }) }; };
const clock = v => [v / 3600, v % 3600 / 60, v % 60].map(x => String(Math.floor(x)).padStart(2,"0")).join(":");
/* Nächstes Gebet nach einem Abschnitt (Sonnenaufgang ist kein Gebet) */
const prayerAfter = k => { const n = keys[(keys.indexOf(k) + 1) % 6]; return n === "Sunrise" ? "Dhuhr" : n; };
/* Laufender Abschnitt und Fortschritt (0..1) darin; vor Fadschr gilt noch Ischa */
function current() {
  const now = vienna().sec;
  const k = [...keys].reverse().find(k => secs(today.times[k]) <= now) || "Isha";
  const begin = secs(today.times[k]), end = secs(today.times[keys[(keys.indexOf(k) + 1) % 6]]);
  const span = (end - begin + 86400) % 86400 || 1;
  return { k, progress:Math.min(1, ((now - begin + 86400) % 86400) / span) };
}
 
const live = $$("[data-next]").map(el => Sky.create(el));  // vaktija.html lädt sky.js nicht
if (page === "tv") $$(".sky-scene").forEach(s => { s.setAttribute("viewBox", "0 10 800 285"); s.setAttribute("preserveAspectRatio", "xMidYMid slice"); });
$$(".all-times").forEach(a => a.parentElement.querySelector("[data-next] .sky")?.append(a));
const testers = $$("[data-sky-test]").map(createTester);
 
/* Quelle steht im Footer; auf der Seite selbst erscheint nur eine Warnung bei Ersatzzeiten */
function showSource(source) {
  $$("[data-source]").forEach(el => el.textContent = t(source));
  $$("[data-status]").forEach(el => el.textContent = source === "srcVaktija" ? "" : t(source));
}
function renderTimes() {
  if (!today) return;
  const c = current(), n = upcoming(); nextKey = c.k + n.k;
  live.forEach(sky => { sky.set(c.k, c.progress); sky.text({ names:names(), times:today.times, now:c.k, next:n.k, labels:labels(), date:dateParts() }); });
  testers.forEach(x => x.render());
  $$("[data-hijri]").forEach(el => el.textContent = hijriText(vienna().date));
  showSource(today.source);
  $$("[data-jumuah]").forEach(el => el.textContent = `Džuma: ${D.local.jumuah}. ${D.local.note[idx()]}`);
}
async function initTimes() {
  if (!live.length) return;
  const d = vienna(); dayKey = d.key;
  [today, tomorrow] = await Promise.all([load(d), load(vienna(1))]);
  renderTimes();
  tick();
}
const leftText = s => { const m = Math.ceil(s / 60); return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`; };
function tick() {
  if (!today) return;
  if (vienna().key !== dayKey) { today = null; initTimes(); return; }
  const c = current(), n = upcoming();
  if (c.k + n.k !== nextKey) renderTimes();
  live.forEach(sky => { sky.set(c.k, c.progress); sky.count(leftText(n.left)); sky.clock(clock(vienna().sec)); });
}
 
/* Monats-Vaktija (vaktija.html): alle Tage des laufenden Hidschri-Monats */
const monthHost = $("[data-month]");
let monthDays, monthKey;
async function initMonth() {
  if (!monthHost) return;
  const now = vienna(); monthKey = now.key;
  const first = 1 - hijri(now.date).d, month = hijri(now.date).m, days = [];
  for (let i = first; i < first + 30; i++) { const d = vienna(i); if (hijri(d.date).m === month) days.push(d); }
  monthDays = await Promise.all(days.map(async d => ({ ...d, ...await load(d) })));
  renderMonth();
}
function renderMonth() {
  if (!monthHost) return;
  if (!monthDays) { monthHost.textContent = t("loading"); return; }
  const fmt = (date, o) => new Intl.DateTimeFormat(locale(), { timeZone:"UTC", ...o }).format(date);
  const a = monthDays[0].date, z = monthDays.at(-1).date, h = hijri(a);
  const years = [...new Set([a.getUTCFullYear(), z.getUTCFullYear()])].join("/");
  const range = `${fmt(a, { day:"numeric", month:"long", year:"numeric" })} – ${fmt(z, { day:"numeric", month:"long", year:"numeric" })}`;
  const now = monthDays.find(d => d.key === monthKey), mark = d => d.calc || d.offline ? "*" : "";
  $("[data-month-title]").textContent = `${h.name} ${h.y} AH / ${years}`;
  $("[data-month-range]").textContent = range;
  $("[data-month-today]").innerHTML = `<div class="mt-head"><span class="mt-badge">${t("today")}</span><strong>${fmt(now.date, { weekday:"long", day:"numeric", month:"long" })}</strong><span>${hijriText(now.date)}</span></div>
    <dl>${keys.map(k => `<div><dt>${t(k)}</dt><dd>${now.times[k]}${mark(now)}</dd></div>`).join("")}</dl>`;
  monthHost.innerHTML = `<table><caption class="sr">${t("monthTitle")} ${h.name} ${h.y}</caption>
    <thead><tr>${[t("day"), t("greg"), t("hijri"), ...keys.map(t)].map(x => `<th scope="col">${x}</th>`).join("")}</tr></thead>
    <tbody>${monthDays.map(d => { const x = hijri(d.date), cur = d.key === monthKey;
      return `<tr${cur ? ' class="is-today" aria-current="date"' : ""}><th scope="row">${x.d}${cur ? ` <span class="mt-badge">${t("today")}</span>` : ""}</th><td>${fmt(d.date, { weekday:"short", day:"2-digit", month:"2-digit", year:"numeric" })}${mark(d)}</td><td>${x.d}. ${x.name} ${x.y}</td>${keys.map(k => `<td>${d.times[k]}</td>`).join("")}</tr>`; }).join("")}</tbody></table>`;
  const todayRow = $("tr.is-today", monthHost), thead = $("thead", monthHost);
  if (todayRow) monthHost.scrollTop = Math.max(0, todayRow.offsetTop - (thead?.offsetHeight || 0));
  showSource(monthDays.some(d => d.offline) ? "fallback" : monthDays.some(d => d.calc) ? "noVaktija" : "srcVaktija");
  $("[data-month-note]").textContent = [t("hijriNote"), monthDays.some(mark) ? t("calcMark") : ""].join(" ");
  if ($("#month-pdf")) $("#month-pdf").disabled = false;
}

/* Clientseitiger PDF-Export für die Monats-Vaktija (A4, ohne Backend) */
function exportMonthPdf() {
  if (!monthDays?.length) return;
  const fmt = (date, o) => new Intl.DateTimeFormat(locale(), { timeZone:"UTC", ...o }).format(date);
  const a = monthDays[0].date, z = monthDays.at(-1).date, h = hijri(a);
  const years = [...new Set([a.getUTCFullYear(), z.getUTCFullYear()])].join("/");
  const range = `${fmt(a, { day:"numeric", month:"long", year:"numeric" })} - ${fmt(z, { day:"numeric", month:"long", year:"numeric" })}`;
  const mark = d => d.calc || d.offline ? "*" : "";
  const charMap = { Č:"C", č:"c", Ć:"C", ć:"c", Đ:"D", đ:"d", "–":"-", "—":"-", "·":"-" };
  const toHex = s => {
    let out = "<";
    for (const ch of String(s).replace(/[ČčĆćĐđ–—·]/g, c => charMap[c] || c)) {
      const cp = ch.codePointAt(0);
      const b = cp === 0x20AC ? 0x80 : cp === 0x0160 ? 0x8A : cp === 0x0161 ? 0x9A : cp === 0x017D ? 0x8E : cp === 0x017E ? 0x9E : cp <= 0xFF ? cp : 0x3F;
      out += b.toString(16).padStart(2, "0");
    }
    return out + ">";
  };
  const ops = [];
  const text = (x, y, size, font, rgb, s) => ops.push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm ${toHex(s)} Tj ET`);
  const rect = (x, y, w, hgt, rgb) => ops.push(`${rgb} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${hgt.toFixed(2)} re f`);
  const line = (x1, y1, x2, y2, w, rgb) => ops.push(`${w} w ${rgb} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);

  const L = 28, W = 539;
  rect(L, 766, W, 48, "0.086 0.165 0.298");
  line(L, 766, L + W, 766, 2, "0.722 0.573 0.290");
  text(L + 14, 795, 14, "F2", "1 1 1", `Bosniakischer Kulturverein Amstetten - ${t("monthTitle")}`);
  text(L + 14, 777, 9.5, "F1", "0.89 0.74 0.42", `${h.name} ${h.y} AH / ${years}  |  ${range}`);

  const cols = [28, 86, 102, 52, 65, 51, 51, 52, 52];
  const heads = [t("day"), t("greg"), t("hijri"), ...keys.map(t)];
  const xs = cols.reduce((acc, w) => (acc.push((acc.at(-1) ?? L) + w), acc), []);
  rect(L, 730, W, 20, "0.933 0.941 0.957");
  heads.forEach((hd, i) => text((i ? xs[i - 1] : L) + 4, 737, 8, "F2", "0.09 0.09 0.09", hd));

  let y = 730;
  const rowH = 20.5;
  monthDays.forEach((d, idxRow) => {
    y -= rowH;
    const x = hijri(d.date);
    if (idxRow % 2) rect(L, y, W, rowH, "0.976 0.973 0.965");
    line(L, y, L + W, y, 0.4, "0.86 0.86 0.86");
    const cells = [
      String(x.d),
      fmt(d.date, { weekday:"short", day:"2-digit", month:"2-digit", year:"numeric" }) + mark(d),
      `${x.d}. ${x.name} ${x.y}`,
      ...keys.map(k => d.times[k])
    ];
    cells.forEach((val, i) => {
      text((i ? xs[i - 1] : L) + 4, y + 6.5, 8.2, i === 0 ? "F2" : "F1", "0.09 0.09 0.09", val);
    });
  });

  const src = monthDays.some(d => d.offline) ? "fallback" : monthDays.some(d => d.calc) ? "noVaktija" : "srcVaktija";
  text(L, 62, 8, "F1", "0.32 0.32 0.36", `${D.address}  |  ${t(src)}`);
  text(L, 50, 8, "F1", "0.32 0.32 0.36", [t("hijriNote"), monthDays.some(mark) ? t("calcMark") : ""].filter(Boolean).join(" "));

  const stream = ops.join("\n");
  const enc = new TextEncoder();
  const objs = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    `6 0 obj\n<< /Length ${enc.encode(stream).length} >>\nstream\n${stream}\nendstream\nendobj\n`
  ];
  let pdf = "%PDF-1.4\n";
  const offs = [0];
  for (const o of objs) { offs.push(enc.encode(pdf).length); pdf += o; }
  const xrefPos = enc.encode(pdf).length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offs.length; i++) pdf += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const blob = new Blob([enc.encode(pdf)], { type:"application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href:url, download:`Vaktija-Amstetten-${h.y}-${String(h.m).padStart(2, "0")}.pdf` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("#month-pdf")?.addEventListener("click", exportMonthPdf);
 
/* TESTMODUL: zum Entfernen <div data-sky-test></div> aus den HTML-Seiten löschen */
function createTester(host) {
  host.className = "tester";
  host.innerHTML = `<h3 data-i18n="testTitle"></h3><p data-i18n="testText"></p><div class="sky-slot"></div>
    <div class="tester-row" role="group">${keys.map(k => `<button type="button" class="btn ghost" data-phase="${k}" data-i18n="${k}"></button>`).join("")}</div>
    <div class="tester-row"><button type="button" class="btn" data-act="soon" data-i18n="testSoon"></button>
    <button type="button" class="btn" data-act="day"></button></div>`;
  const sky = Sky.create($(".sky-slot", host)), day = $('[data-act="day"]', host);
  let now = "Maghrib", left = 0, timer = 0, mode = "";
  const span = () => (secs(today.times[prayerAfter(now)]) - secs(today.times[now]) + 86400) % 86400;
  function render() {
    day.textContent = t(mode === "day" ? "testStop" : "testDay");
    $$("[data-phase]").forEach(b => { if (host.contains(b)) b.setAttribute("aria-pressed", b.dataset.phase === now); });
    if (!today) return;
    sky.set(now);
    sky.clock(clock(vienna().sec));
    sky.text({ names:names(), times:today.times, now, next:prayerAfter(now), labels:labels(), date:dateParts() });
    sky.count(clock(left));
  }
  const stop = () => { clearInterval(timer); mode = ""; };
  const go = k => { now = k; left = span(); render(); };
  const advance = () => go(keys[(keys.indexOf(now) + 1) % 6]);
  host.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || !today) return;
    const wasDay = mode === "day";
    stop();
    if (b.dataset.phase) return go(b.dataset.phase);
    if (b.dataset.act === "soon") {
      mode = "soon"; left = 5; render();
      timer = setInterval(() => { if (--left > 0) return sky.count(clock(left)); stop(); advance(); }, 1000);
    } else if (!wasDay) {
      mode = "day"; advance();
      timer = setInterval(advance, 4200);
    } else render();
  });
  let ready = false;
  return { render() { if (!ready && today) { ready = true; left = span(); } render(); } };
}
 
/* Inhalte aus data.js */
function renderContent() {
  document.documentElement.lang = lang === "de" ? "de-AT" : lang;
  $$("[data-lang]").forEach(b => b.hidden = b.dataset.lang === lang);
  if ($(".lang-toggle")) $(".lang-toggle").innerHTML = $(`[data-lang="${lang}"] svg`).outerHTML + `<b>${lang.toUpperCase()}</b><i aria-hidden="true"></i>`;
  $$("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  const actIcons = [
    `<svg class="act-icon" viewBox="0 0 48 48" aria-hidden="true"><path class="act-anim-bob" d="M24 7c-7 5-12 10-12 17v15h24V24c0-7-5-12-12-17Z"/><path d="M19 39v-8a5 5 0 0 1 10 0v8M8 39h32"/><path class="act-anim-sway" d="M26 4a3 3 0 1 0 0 6 2.4 2.4 0 0 1 0-6Z"/></svg>`,
    `<svg class="act-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14c-5-4-11-5-16-4v22c5-1 11 0 16 4 5-4 11-5 16-4V10c-5-1-11 0-16 4Z"/><path d="M24 14v22"/><path class="act-anim-pulse" d="M12 19h7M12 24h6M29 19h7M30 24h6"/></svg>`,
    `<svg class="act-icon" viewBox="0 0 48 48" aria-hidden="true"><circle class="act-anim-bob" cx="24" cy="14" r="4.5"/><path class="act-anim-bob" d="M15 37v-5a9 9 0 0 1 18 0v5"/><circle cx="11" cy="19" r="3.2"/><path d="M6 37v-4a6 6 0 0 1 7-5.9"/><circle cx="37" cy="19" r="3.2"/><path d="M42 37v-4a6 6 0 0 0-7-5.9"/></svg>`,
    `<svg class="act-icon" viewBox="0 0 48 48" aria-hidden="true"><path class="act-anim-sway" d="M24 38V20M24 20c0-7 5-12 11-12 0 6-5 12-11 12ZM24 20c0-7-5-12-11-12 0 6 5 12 11 12Z"/><path class="act-anim-pulse" d="M24 30c4-3 9-3 12 0-3 3-8 4-12 0ZM24 30c-4-3-9-3-12 0 3 3 8 4 12 0Z"/></svg>`,
    `<svg class="act-icon" viewBox="0 0 48 48" aria-hidden="true"><rect class="act-anim-spin" x="12" y="12" width="24" height="24" rx="2"/><rect class="act-anim-spin-rev" x="12" y="12" width="24" height="24" rx="2" transform="rotate(45 24 24)"/><circle class="act-anim-pulse" cx="24" cy="24" r="4.5"/></svg>`
  ];
  $$("[data-activities]").forEach(el => {
    el.className = "act-diagram";
    el.innerHTML = D.activities.map((a, i) => `<li class="act-node" style="--i:${i}"><span class="act-dot" aria-hidden="true"></span><div class="act-icon-wrap">${actIcons[i] || ""}</div><div class="act-card"><h3>${a[lang][0]}</h3><p>${a[lang][1]}</p></div></li>`).join("");
  });
  $$("[data-milestones]").forEach(el => el.innerHTML = D.milestones.map((m, i) => `<li><button type="button" class="stage" data-stage="${i}"><strong>${m.title[idx()]}</strong><span>${m.status[idx()]}</span></button></li>`).join(""));
  const activeStage = Math.max(0, D.milestones.findIndex(m => m.status[0] === "Aktiv"));
  $$("[data-build-progress]").forEach(el => {
    el.innerHTML = `<div class="build-head"><h3>${t("status")}</h3></div>
      <ol class="build-list">${D.milestones.map((m, i) => {
        const state = i < activeStage ? "done" : i === activeStage ? "active" : "upcoming";
        const fill = state === "done" ? 100 : state === "active" ? 55 : 0;
        return `<li data-state="${state}">
          <div class="build-row"><strong>${m.title[idx()]}</strong><span>${m.status[idx()]}</span></div>
          <div class="build-track" aria-hidden="true"><i style="width:${fill}%"></i></div>
        </li>`;
      }).join("")}</ol>`;
  });
  pickStage(stage);
  $$("[data-board]").forEach(el => el.innerHTML = D.board.map(b => `<article class="card"><h3>${b.name}</h3><p>${b.role}</p></article>`).join(""));
  $$("[data-address]").forEach(el => el.textContent = D.address);
  $$("[data-email-link]").forEach(el => el.href = `mailto:${D.email}`);
  $$("[data-email-text]").forEach(el => el.textContent = D.email);
  $$("[data-account]").forEach(el => {
    const a = D.accounts[el.dataset.account];
    el.className = "account";
    el.innerHTML = `<div class="account-info"><h3>${t(a.title)}</h3><dl><dt>${t("recipient")}</dt><dd>${a.name}</dd><dt>IBAN</dt><dd class="iban-row"><span class="iban">${a.iban}</span><button class="btn iban-copy" type="button" data-ico="copy" data-copy="${a.iban.replace(/ /g, "")}" aria-label="${t("copyIban")}" title="${t("copyIban")}"></button></dd><dt>${t("purpose")}</dt><dd>${t(a.purpose)}</dd></dl></div>
      <figure class="qr"><img src="${a.qr}" alt="QR-Code: ${t(a.title)}" onerror="this.replaceWith(this.getAttribute('src'))"><figcaption>${t("scan")}</figcaption></figure>`;
  });
  renderTimes();
  renderMonth();
  moveLine(true);
}
const langToggle = $(".lang-toggle"), langMenu = $("#lang-menu");
if (langToggle && langMenu) {
  const openLangs = open => { langMenu.hidden = !open; langToggle.setAttribute("aria-expanded", open); };
  langToggle.onclick = () => openLangs(langMenu.hidden);
  $$("[data-lang]").forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set("lang", lang); openLangs(false); renderContent(); tick(); langToggle.focus(); });
  document.addEventListener("click", e => { if (!e.target.closest(".langs")) openLangs(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !langMenu.hidden) { openLangs(false); langToggle.focus(); } });
}
 
/* Kopieren */
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); }
  catch {
    const a = document.body.appendChild(document.createElement("textarea"));
    a.value = b.dataset.copy; a.select();
    const ok = document.execCommand("copy"); a.remove();
    if (!ok) return;
  }
  if (b.classList.contains("iban-copy")) {
    b.dataset.copied = "true";
    setTimeout(() => delete b.dataset.copied, 2000);
    return;
  }
  b.textContent = t("copied");
  setTimeout(() => b.textContent = t(b.dataset.label || "copy"), 2000);
});
 
/* Formulare: <form data-mailto="Betreff" novalidate> mit <p data-msg> und optional [data-copy-form] */
$$("form[data-mailto]").forEach(form => {
  const text = () => [...new FormData(form)].map(([k,v]) => `${k}: ${v}`).join("\n");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const fields = [...form.elements].filter(f => f.willValidate);
    fields.forEach(f => f.setAttribute("aria-invalid", !f.checkValidity()));
    const bad = fields.find(f => !f.checkValidity()), msg = $("[data-msg]", form);
    msg.textContent = t(bad ? "invalid" : "mailHint");
    msg.className = bad ? "error" : "";
    if (bad) return bad.focus();
    location.href = `mailto:${D.email}?subject=${encodeURIComponent(form.dataset.mailto)}&body=${encodeURIComponent(text())}`;
  });
  const c = $("[data-copy-form]", form);
  if (c) c.addEventListener("click", () => c.dataset.copy = text(), true);
});
 
/* Zwei-Klick-Karte: <div class="map" data-map><button class="btn" data-i18n="loadMap"></button></div> */
$$("[data-map]").forEach(el => $("button", el).onclick = () => {
  el.innerHTML = `<iframe title="Karte ${D.address}" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=${encodeURIComponent(D.address)}&output=embed"></iframe>`;
});
 
/* GoFundMe: offizielle Einbettung. embed.js passt die Höhe selbst an, so wird nichts abgeschnitten. */
const gfm = $$("[data-gfm]");
gfm.forEach(el => {
  el.className = "gfm";
  el.innerHTML = `<div class="gfm-head"><h3 data-i18n="gfmTitle"></h3></div>
    <div class="gfm-body"><div class="gfm-embed" data-url="${D.donation.widget}"><a class="btn" href="https://gofund.me/2c86d70b5" target="_blank" rel="noopener noreferrer" data-i18n="donate"></a></div></div>
    ${page === "moschee-bau" ? `<div class="gfm-foot"><a class="btn ghost" data-ico="bank" href="#bank" data-i18n="bankLink"></a></div>` : ""}`;
});
 
/* Bauphasen: Auswahl hebt den passenden Teil der Zeichnung hervor */
function pickStage(n) {
  $$("[data-stage]").forEach(b => b.setAttribute("aria-pressed", b.dataset.stage === n));
  $$("[data-part]").forEach(p => p.classList.toggle("on", p.dataset.part === n));
}
let stage = "1";
document.addEventListener("click", e => { const b = e.target.closest("[data-stage]"); if (b) pickStage(stage = b.dataset.stage); });
 
/* Dezentes Einblenden */
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }));
  $$(".reveal").forEach(el => io.observe(el));
}
 
/* Gleitende Linie im Header + Scroll-Erkennung */
const nav = $("#nav"), line = nav?.appendChild(document.createElement("i"));
if (line) { line.className = "nav-line"; line.setAttribute("aria-hidden", "true"); }
const spies = $$("[data-spy]");
let active = page, lineTimer;
function moveLine(instant) {
  if (!nav || !line) return;
  const target = active === "vaktija" ? "gebetszeiten" : active;
  const a = $(`a[data-nav="${target}"]`, nav);
  line.style.opacity = a ? 1 : 0;
  if (!a) return;
  const to = { l:a.offsetLeft, w:a.offsetWidth }, from = { l:line.offsetLeft, w:line.offsetWidth };
  const place = (l, w) => { line.style.left = l + "px"; line.style.width = w + "px"; };
  clearTimeout(lineTimer);
  if (instant || !from.w) {
    line.style.transition = "none"; place(to.l, to.w); void line.offsetWidth; line.style.transition = "";
  } else {
    /* erst strecken, dann zusammenziehen */
    const l = Math.min(from.l, to.l);
    place(l, Math.max(from.l + from.w, to.l + to.w) - l);
    lineTimer = setTimeout(() => place(to.l, to.w), 220);
  }
  nav.scrollTo({ left:to.l - (nav.clientWidth - to.w) / 2, behavior:instant ? "auto" : "smooth" });
}
function spy() {
  if (!spies.length) return;
  const head = $("#site-header").offsetHeight, max = document.documentElement.scrollHeight - innerHeight;
  const ratio = max > 0 ? Math.min(1, scrollY / max) : 0;
  /* Messlinie wandert gegen Seitenende nach unten, damit auch kurze Abschnitte drankommen */
  const mark = head + (innerHeight - head) * (.3 + .6 * ratio ** 3);
  const hit = [...spies].reverse().find(s => s.getBoundingClientRect().top <= mark) || spies[0];
  if (hit.dataset.spy === active) return;
  active = hit.dataset.spy;
  $$("#nav a").forEach(a => a.dataset.nav === active
    ? a.setAttribute("aria-current", active === page ? "page" : "location") : a.removeAttribute("aria-current"));
  moveLine();
}
const navToggle = $("#nav-toggle");
const closeNav = () => { nav?.classList.remove("open"); navToggle?.setAttribute("aria-expanded", "false"); };
navToggle?.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
});
document.addEventListener("click", e => { if (nav?.classList.contains("open") && !e.target.closest("#site-header")) closeNav(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && nav?.classList.contains("open")) { closeNav(); navToggle?.focus(); } });
$(".logo")?.addEventListener("click", e => {
  closeNav();
  if (!spies.length) return;
  e.preventDefault();
  scrollTo({ top:0, behavior:"smooth" });
});
nav?.addEventListener("click", e => {
  const a = e.target.closest("a[data-nav]");
  if (!a) return;
  closeNav();
  if (!spies.length) return;
  const target = $(`[data-spy="${a.dataset.nav}"]`);
  if (!target) return;
  e.preventDefault();
  if (a.dataset.nav === "index") return scrollTo({ top:0, behavior:"smooth" });
  const head = $("#site-header").offsetHeight;
  const cs = getComputedStyle(target);
  const padTop = parseFloat(cs.paddingTop) || 0, padBot = parseFloat(cs.paddingBottom) || 0;
  const rect = target.getBoundingClientRect();
  const contentTop = rect.top + scrollY + padTop;
  const contentBot = rect.bottom + scrollY - padBot;
  const top = Math.min(contentTop - head - 8, Math.max(contentTop - head - 14, contentBot + 16 - innerHeight));
  scrollTo({ top:Math.max(0, top), behavior:"smooth" });
});
addEventListener("scroll", spy, { passive:true });
addEventListener("resize", () => { spy(); moveLine(true); });
document.fonts?.ready.then(() => moveLine(true));
 
/* Einheitlicher Klick-Effekt für alle Buttons */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest("button, .btn");
  if (!b || b.classList.contains("nav-toggle")) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, w = document.createElement("span");
  w.className = "ripple";
  w.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(w);
  setTimeout(() => w.remove(), 600);
});
 
renderContent();
initTimes();
initMonth();
spy();
setInterval(() => { tick(); if (monthDays && vienna().key !== monthKey) { monthDays = null; initMonth(); } }, 1000);
})();