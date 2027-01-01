/* app.js: la pagina. Legge i dati (dati.js), usa il motore (motore.js) e i disegni (disegni.js). */
(function () {
"use strict";
const G = window.GUIDA, M = window.Motore, D = window.Disegni, ic = D.ic, ill = D.ill;
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const enc = encodeURIComponent;
const ZONE = {}, IT = {}, LINE = {};
G.zones.forEach(z => ZONE[z.id] = z);
G.places.forEach(p => { p.kind = "place"; IT[p.id] = p; });
G.food.forEach(p => { p.kind = "food"; p.duration = M.FOODDUR[p.cat] || 30; IT[p.id] = p; });
G.net.lines.forEach(l => LINE[l.id] = l);
M.setNet(G.net);

/* ---------- etichette ---------- */
const PRI = { 1: "Imperdibile", 2: "Molto consigliato", 3: "Chicca" };
const CAT = { pizzeria: "Pizzerie", trattoria: "Trattorie e ristoranti", street: "Street food", dolce: "Dolci, caffè e gelati" };
const CAT1 = { pizzeria: "Pizzeria", trattoria: "Trattoria", street: "Street food", dolce: "Dolci e caffè" };
const TAG = { arte: "Arte", storia: "Storia", sotterranei: "Sotterranei", misteri: "Misteri", panorama: "Panorami", tramonto: "Tramonto", foto: "Foto", calcio: "Calcio e Maradona", streetart: "Street art", pop: "Cultura pop", scienza: "Scienza", natura: "Natura", gioco: "Gioco", mare: "Mare", natale: "Presepi e Natale", artigiani: "Artigiani", shopping: "Shopping", fumetti: "Fumetti e giochi", musica: "Musica", chiese: "Chiese", castelli: "Castelli", gratis: "Gratis", metroarte: "Metro dell'arte" };
const TYPEILL = { museo: "colonne", monumento: "guglia", chiesa: "cupola", piazza: "guglia", belvedere: "vesuvio", parco: "pino", strada: "vicolo", "street art": "spray", sotterraneo: "lanterna", castello: "castello", stazione: "metro", bottega: "pulcinella", negozio: "borsa", altro: "corno" };
const CATILL = { pizzeria: "pizza", trattoria: "pasta", street: "cuoppo", dolce: "sfogliatella" };
const TABS = [["home", "Inizio", "vesuvio"], ["itinerario", "Itinerario", "mappa"], ["luoghi", "Luoghi", "colonne"], ["mangiare", "Mangiare", "pizza"], ["muoversi", "Muoversi", "funicolare"], ["eta", "Per età", "pallone"], ["curiosita", "Curiosità", "corno"], ["pratico", "Pratico", "scudo"], ["gite", "Gite", "treno"], ["aiuto", "Come si usa", "libro"]];
const illOf = p => p.kind === "food" ? CATILL[p.cat] : (p.ill && D.has(p.ill) ? p.ill : (p.tags || []).includes("calcio") ? "pallone" : (p.tags || []).includes("natale") && p.type === "strada" ? "stella" : TYPEILL[p.type] || "corno");
const colorOf = p => (ZONE[p.zone] || {}).color || "#1583D6";
const hex = c => { const n = parseInt(c.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const shade = (c, a) => "rgb(" + hex(c).map(v => Math.round(a > 0 ? v + (255 - v) * a : v * (1 + a))).join(",") + ")";
const grad = c => "linear-gradient(140deg," + shade(c, .28) + "," + c + " 55%," + shade(c, -.22) + ")";
const euro = n => n == null ? "" : "€ " + (Math.round(n * 100) / 100).toString().replace(".", ",");
const https = u => typeof u === "string" && /^https:\/\//.test(u);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return "fonte"; } };
const a = (u, label, cls) => https(u) ? '<a' + (cls ? ' class="' + cls + '"' : "") + ' href="' + esc(u) + '" target="_blank" rel="noopener">' + label + '</a>' : "";
const mapsPlace = p => "https://www.google.com/maps/search/?api=1&query=" + enc(p.name + ", " + (p.address || "Napoli"));
/* ricerca su Google già scritta: serve a ricontrollare orari, prezzi ed eventi, anche dove un sito ufficiale non c'è */
const gq = q => "https://www.google.com/search?q=" + enc(q);
const qOf = (o, extra) => o.q || ((o.name || o.title || "").replace(/[()«»]/g, "").replace(/\s+/g, " ").trim() + (/napoli/i.test(o.name || o.title || "") ? "" : " Napoli") + (extra ? " " + extra : ""));
const gbtn = (q, cls) => a(gq(q), ic("search") + "Cerca su Google", cls || "btn sm");
const links = (o, q) => '<p class="links">' + (https(o.url) ? a(o.url, ic("ext") + esc(o.urlLabel || "Sito ufficiale"), "btn sm") : "") + (https(o.social) ? a(o.social, ic("ext") + "Pagina social", "btn sm") : "") + (q ? gbtn(q) : "") + '</p>';
const pt = p => p.lat.toFixed(5) + "," + p.lng.toFixed(5);
const mapsDir = (from, to, mode) => "https://www.google.com/maps/dir/?api=1&origin=" + enc(pt(from)) + "&destination=" + enc(to.kind ? to.name + ", " + (to.address || "Napoli") : pt(to)) + "&travelmode=" + (mode === "walk" ? "walking" : "transit");

/* ---------- stato ---------- */
const KEY = "guida-napoli-v1";
const mkPlan = () => ({ t0: "9:30", stops: [], back: true, start: null });
const today = () => { const d = new Date(); return d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() <= 4 ? d.getDate() : 1; };
const S = {
  tab: "home", day: today(), base: null, mode: "manuale", speed: 3.8, seed: 0, eta: "kid",
  plans: { 1: mkPlan(), 2: mkPlan(), 3: mkPlan(), 4: mkPlan() },
  auto: { t1: "18:30", pace: "medio", who: ["kid", "teen", "adult"], tags: [], rain: false, easy: false, top: false, budget: "libero", scope: "citta", lunch: true, snack: true, dinner: false },
  fl: { zone: "", openNow: false, rain: false, free: false, kid: false, teen: false, top: false, tag: "", q: "" },
  ff: { cat: "", zone: "", openNow: false, cheap: false, gf: false, q: "" },
  sheet: null, add: { kind: "place", at: null, f: { openNow: true }, q: "" }, sq: "", toast: "", open: {}, accNew: null
};
const kept = () => ({ day: S.day, base: S.base, mode: S.mode, speed: S.speed, plans: S.plans, auto: S.auto, eta: S.eta });
function merge(d) {
  if (!d || typeof d !== "object") return;
  if (d.base && typeof d.base.lat === "number") S.base = d.base;
  if (d.mode) S.mode = d.mode; if (d.speed) S.speed = d.speed; if (d.eta === "kid" || d.eta === "teen") S.eta = d.eta;
  if (d.auto) Object.assign(S.auto, d.auto);
  if (d.plans) for (const k of [1, 2, 3, 4]) { const p = d.plans[k]; if (!p) continue; S.plans[k] = Object.assign(mkPlan(), p, { stops: (p.stops || []).filter(s => IT[s.id]) }); }
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(kept())); } catch (e) { /* senza memoria la pagina funziona lo stesso */ } };
try { merge(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { /* idem */ }

const sunset = d => M.hm((G.sun[d] || {}).set) || 1005;
const opts = () => ({ speed: S.speed, easy: S.auto.easy });
const plan = () => S.plans[S.day];
const fallbackStart = () => { const s = G.net.stations.find(x => /garibaldi/i.test(x.name) && x.lat != null); if (s) return { name: s.name + " (stazione)", lat: s.lat, lng: s.lng, alt: s.alt, zone: "stazione" }; const z = ZONE.stazione || G.zones[0]; return { name: "Centro di " + z.short, lat: z.lat, lng: z.lng, alt: z.alt, zone: z.id }; };
const startOf = pl => pl.start || S.base || fallbackStart();
const timeline = () => { const pl = plan(); return M.timeline({ start: startOf(pl), t0: M.hm(pl.t0) || 570, day: S.day, back: pl.back, sunset: sunset(S.day), o: opts(), stops: pl.stops.map(s => ({ it: IT[s.id], dur: s.dur, why: s.why })) }); };
const dayName = d => G.days.find(x => x.d === d);

/* ---------- pezzi comuni ---------- */
const status = (p, d) => { const st = M.open(p, d == null ? S.day : d); return '<span class="bdg ' + st.cls + '">' + esc(st.ok === true ? (st.hours || st.label) : st.label) + '</span>'; };
const prib = p => p.priority ? '<span class="bdg p' + p.priority + '">' + PRI[p.priority] + '</span>' : "";
const thumb = (p, sm) => '<span class="pt' + (sm ? " sm" : "") + '" style="background:' + grad(colorOf(p)) + '">' + ill(illOf(p)) + '</span>';
function row(p) {
  const z = ZONE[p.zone] || {}, cost = p.kind === "place" ? (p.type === "stazione" ? '<span>' + ic("ticket") + 'biglietto metro</span>' : p.type === "negozio" ? "" : p.priceAdult === 0 ? '<span class="bdg free">Gratis</span>' : S.day === 3 && p.free3 ? '<span class="bdg free">Gratis dom 3</span>' : p.priceAdult != null ? '<span>' + ic("euro") + euro(p.priceAdult) + '</span>' : "") : '<span>' + esc(p.price || "") + '</span>';
  return '<button class="place" data-a="open" data-id="' + esc(p.id) + '">' + thumb(p) + '<span class="pb"><b>' + esc(p.name) + '</b><span class="town">' + esc(p.kind === "food" ? CAT1[p.cat] : p.type) + ' · ' + esc(z.short || "") + '</span><span class="meta">' + (p.kind === "place" ? prib(p) : "") + status(p) + ((p.warn || {})[S.day] ? '<span class="bdg dub">' + ic("alert") + 'avviso</span>' : "") + cost + (p.kind === "place" && p.duration ? '<span>' + ic("clock") + M.dur(p.duration) + '</span>' : "") + '</span></span>' + ic("chev", "chev") + '</button>';
}
const chip = (act, key, label, on, icon) => '<button class="fchip" data-a="' + act + '" data-k="' + key + '" aria-pressed="' + (on ? "true" : "false") + '">' + (icon ? ic(icon) : "") + esc(label) + '</button>';
const select = (id, act, opts2, val) => '<select class="sel" id="' + id + '" data-c="' + act + '" aria-label="' + esc(opts2[0][1]) + '">' + opts2.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? " selected" : "") + '>' + esc(o[1]) + '</option>').join("") + '</select>';
const zoneOpts = () => [["", "Tutte le zone"]].concat(G.zones.map(z => [z.id, z.short]));
const band = (color, title, text, art) => '<section class="band" style="background:' + grad(color) + '"><div class="txt"><h2>' + esc(title) + '</h2><p>' + esc(text) + '</p></div>' + ill(art, "art") + '</section>';
function dayBar() {
  const d = dayName(S.day);
  return '<div class="days" role="group" aria-label="Giorno">' + G.days.map(x => '<button class="day" data-a="day" data-d="' + x.d + '" aria-pressed="' + (x.d === S.day) + '"><small>' + esc(x.wd) + '</small><b>' + x.d + '</b><small>' + esc(x.tag) + '</small></button>').join("") + '</div>' +
    (d.note ? '<p class="daynote">' + ic("alert") + '<span>' + esc(d.note) + '</span></p>' : "");
}
/* blocco di testo generico: {title, text | [righe], tel, url, urlLabel, src, v} */
function block(b, color) {
  const body = Array.isArray(b.text) ? '<ul>' + b.text.map(t => '<li>' + esc(t) + '</li>').join("") + '</ul>' : b.text ? '<p>' + esc(b.text) + '</p>' : "";
  return '<div class="card' + (color ? ' z" style="--c:' + color : "") + '">' + (b.title ? '<h4>' + esc(b.title) + (b.v === false ? ' <span class="bdg dub">da ricontrollare</span>' : "") + '</h4>' : "") + (b.tel ? '<p><a class="tel" href="tel:' + esc(String(b.tel).replace(/[^\d+]/g, "")) + '">' + esc(b.tel) + '</a></p>' : "") + body +
    (https(b.url) || b.q ? links({ url: b.url, urlLabel: b.urlLabel || (b.url ? host(b.url) : "") }, b.q) : "") + (https(b.src) && b.src !== b.url ? '<p class="src">Fonte: ' + a(b.src, esc(host(b.src))) + '</p>' : "") + '</div>';
}
const blocks = (arr, color) => (arr || []).map(b => block(b, color)).join("");
/* sezione a scomparsa, chiusa di partenza: il titolo si tocca per aprire e richiudere.
   S.open ricorda quelle aperte finché la pagina resta aperta; non si salva, così a ogni visita si riparte da chiuse.
   title e sub sono già HTML sicuro; n = numero di voci (facoltativo); color = colore del bordo; senza contenuto non disegna niente */
function acc(key, title, body, n, color, sub) {
  if (!body) return "";
  const on = !!S.open[key];
  return '<section class="acc' + (on ? " on" : "") + (S.accNew === key ? " new" : "") + '" id="acc-' + key + '"' + (color ? ' style="--c:' + color + '"' : "") + '>' +
    '<button class="acch" data-a="acc" data-k="' + key + '" aria-expanded="' + on + '"><span class="acct">' + title + '</span>' + (n != null ? '<span class="accn">' + n + '</span>' : "") + ic("chev", "chev") + '</button>' +
    (on ? '<div class="accb">' + (sub ? '<p class="secsub">' + sub + '</p>' : "") + body + ((n || 0) > 4 || body.length > 6000 ? '<button class="accx" data-a="acc" data-k="' + key + '" data-up="1">' + ic("up") + 'Chiudi «' + title + '»</button>' : "") + '</div>' : "") + '</section>';
}
const foot = () => '<p class="foot"><b>Dati raccolti il ' + esc(G.updatedText) + '.</b> Orari, prezzi e aperture festive cambiano: dove leggi «da ricontrollare» la data non è confermata da una fonte ufficiale. Prima di muoverti guarda sempre il sito del luogo. I tempi di viaggio sono stime: per il percorso preciso usa il pulsante Maps.</p>';

/* ---------- Inizio ---------- */
function vHome() {
  const n = G.places.length, f = G.food.length;
  return '<section class="hero">' + D.golfo() + '<div class="txt"><h2>Napoli in<br>quattro giorni</h2><p>Guida pratica per una famiglia senza auto, dal 1° al 4 gennaio 2027.</p></div></section>' + dayBar() +
    '<button class="tile" data-a="tab" data-id="itinerario" style="background:' + grad("#C8372D") + ';width:100%;min-height:86px;margin-bottom:6px"><b>Crea il tuo itinerario</b><small>Scegli da dove parti e aggiungi le tappe, oppure fatti fare una proposta</small>' + ill("mappa") + '</button>' +
    '<button class="tile" data-a="tab" data-id="aiuto" style="background:' + grad("#1583D6") + ';width:100%;min-height:70px;margin:6px 0"><b>Come si usa la guida</b><small>Due minuti: dove trovare le cose e come creare la giornata</small>' + ill("libro") + '</button>' +
    '<div class="startcard"><span class="pin" style="background:linear-gradient(145deg,#2E9BE8,#0F5EA8)">' + ic("copy") + '</span><div class="grow"><small>Da stampare o da tenere sul telefono' + (PDFI.mb ? " · " + PDFI.mb + " MB" : "") + '</small><b>La guida in PDF</b></div>' + pdfBtn(onSite ? "Scarica" : "Apri ↗", "btn sm") + '</div>' +
    acc("home-book", "Da prenotare prima", blocks(G.book, "#C8372D"), (G.book || []).length, "#C8372D", "Nei giorni di festa i posti finiscono: questi vanno fissati in anticipo.") +
    acc("home-orient", "Come è fatta Napoli", blocks(G.orient), (G.orient || []).length, "#1583D6") +
    '<h3 class="sec">La città, zona per zona</h3><p class="secsub">' + n + ' luoghi in ' + G.zones.length + ' zone. Tocca una zona per vedere cosa c\'è.</p><div class="grid">' +
    G.zones.map(z => { const k = G.places.filter(p => p.zone === z.id).length; return '<button class="tile" data-a="zone" data-id="' + z.id + '" style="background:' + grad(z.color) + '"><b>' + esc(z.short) + '</b><small>' + k + (k === 1 ? " luogo" : " luoghi") + '</small>' + ill(z.ill) + '</button>'; }).join("") + '</div>' +
    '<h3 class="sec">Il resto della guida</h3><div class="grid">' +
    [["mangiare", "Mangiare", f + " indirizzi", "pizza", "#E0762B"], ["muoversi", "Muoversi", "Metro, funicolari, biglietti", "funicolare", "#1C5FB8"], ["eta", "Per età", "Bimba e ragazzi", "pallone", "#1583D6"], ["curiosita", "Curiosità", "Leggende e modi di dire", "corno", "#8E5CF0"], ["pratico", "Pratico", "Pioggia, sicurezza, numeri utili", "scudo", "#2F9E6B"], ["gite", "Gite", "Ercolano, Pompei, Caserta", "treno", "#7E57C2"]]
      .map(t => '<button class="tile" data-a="tab" data-id="' + t[0] + '" style="background:' + grad(t[4]) + '"><b>' + t[1] + '</b><small>' + t[2] + '</small>' + ill(t[3]) + '</button>').join("") + '</div>' + foot();
}

/* ---------- Luoghi ---------- */
function listPlaces() {
  const f = S.fl, fil = Object.assign({}, f, { zones: f.zone ? [f.zone] : null });
  const items = G.places.filter(p => M.passes(p, fil, S.day) && (!f.openNow || M.open(p, S.day).ok !== false)).sort((x, y) => x.priority - y.priority || x.name.localeCompare(y.name));
  if (!items.length) return '<div class="empty">' + ill("lanterna") + '<b>Nessun luogo con questi filtri</b><p>Togli un filtro o cambia giorno.</p></div>';
  const flat = !!(f.q || f.zone) || items.length <= 8;   /* ricerca, zona già scelta o pochi risultati: l'elenco resta aperto */
  return '<p class="count">' + items.length + (items.length === 1 ? " luogo" : " luoghi") + ' · stato riferito a ' + esc(dayName(S.day).long) + '</p>' +
    G.zones.map(z => { const zi = items.filter(p => p.zone === z.id), rows = zi.map(row).join(""); return !zi.length ? "" : flat ? '<h4 class="sub">' + esc(z.name) + '</h4>' + rows : acc("luoghi-" + z.id, esc(z.name), rows, zi.length, z.color, z.intro ? esc(z.intro) : ""); }).join("");
}
function vLuoghi() {
  const f = S.fl, z = ZONE[f.zone];
  return band(z ? z.color : "#C8372D", z ? z.name : "Luoghi e monumenti", z ? z.intro : "Musei, chiese, castelli, belvedere e angoli insoliti, divisi per zona.", z ? z.ill : "colonne") + dayBar() +
    '<label class="searchbox">' + ic("search") + '<input id="q-luoghi" type="search" placeholder="Cerca un luogo" value="' + esc(f.q) + '" data-i="fl" autocomplete="off"></label>' +
    '<div class="bar">' + select("fl-zone", "fl.zone", zoneOpts(), f.zone) + select("fl-tag", "fl.tag", [["", "Tutti i temi"]].concat(Object.keys(TAG).map(k => [k, TAG[k]])), f.tag) + '</div>' +
    '<div class="bar">' + chip("fl", "openNow", "Aperto " + dayName(S.day).wd.toLowerCase() + " " + S.day, f.openNow, "check") + chip("fl", "top", "Imperdibili", f.top, "star") + chip("fl", "rain", "Al coperto", f.rain, "roof") + chip("fl", "free", "Gratis", f.free, "euro") + chip("fl", "kid", "Per la bimba", f.kid) + chip("fl", "teen", "Per i ragazzi", f.teen) + '</div>' +
    '<div id="list">' + listPlaces() + '</div>' + foot();
}

/* ---------- Mangiare ---------- */
function listFood() {
  const f = S.ff, fil = { cat: f.cat, zones: f.zone ? [f.zone] : null, cheap: f.cheap, gf: f.gf, q: f.q };
  const items = G.food.filter(p => M.passes(p, fil, S.day) && (!f.openNow || M.open(p, S.day).ok !== false));
  if (!items.length) return '<div class="empty">' + ill("caffe") + '<b>Nessun locale con questi filtri</b><p>Togli un filtro o cambia giorno.</p></div>';
  const flat = !!(f.q || f.cat) || items.length <= 8;   /* ricerca, categoria già scelta o pochi risultati: l'elenco resta aperto */
  return '<p class="count">' + items.length + ' locali · stato riferito a ' + esc(dayName(S.day).long) + '</p>' +
    Object.keys(CAT).map(c => { const ci = items.filter(p => p.cat === c), rows = ci.map(row).join(""); return !ci.length ? "" : flat ? '<h4 class="sub">' + CAT[c] + '</h4>' + rows : acc("cibo-" + c, CAT[c], rows, ci.length, "#E0762B"); }).join("");
}
function vMangiare() {
  const f = S.ff;
  return band("#E0762B", "Mangiare a Napoli", "Pizzerie, trattorie, street food e dolci con un budget da famiglia.", "pizza") + dayBar() + acc("cibo-tips", "Consigli per mangiare bene", blocks(G.foodTips), (G.foodTips || []).length, "#E0762B") +
    '<label class="searchbox">' + ic("search") + '<input id="q-cibo" type="search" placeholder="Cerca un locale o un piatto" value="' + esc(f.q) + '" data-i="ff" autocomplete="off"></label>' +
    '<div class="bar">' + select("ff-cat", "ff.cat", [["", "Tutte le categorie"]].concat(Object.keys(CAT).map(k => [k, CAT[k]])), f.cat) + select("ff-zone", "ff.zone", zoneOpts(), f.zone) + '</div>' +
    '<div class="bar">' + chip("ff", "openNow", "Aperto " + dayName(S.day).wd.toLowerCase() + " " + S.day, f.openNow, "check") + chip("ff", "cheap", "Solo €", f.cheap, "euro") + chip("ff", "gf", "Senza glutine", f.gf) + '</div>' +
    '<div id="list">' + listFood() + '</div>' + foot();
}

/* fonti: un solo link per sito, così lo stesso nome non compare quattro volte */
const srcLine = list => { const seen = new Set(), out = (list || []).filter(https).filter(u => { const h = host(u); if (seen.has(h)) return false; seen.add(h); return true; }).slice(0, 4); return out.length ? '<p class="src">Fonti: ' + out.map(u => a(u, esc(host(u)))).join(" · ") + '</p>' : ""; };
/* ---------- scheda di un luogo o locale ---------- */
const dots = n => '<span class="dots">' + [1, 2, 3].map(i => '<i' + (i <= n ? ' class="on"' : "") + '></i>').join("") + '</span>';
const factRow = (icon, label, value, extra) => value ? '<div class="fact-r"><span class="fi">' + ic(icon) + '</span><div><small>' + label + '</small><span>' + value + '</span>' + (extra ? '<em>' + extra + '</em>' : "") + '</div></div>' : "";
function hoursTable(p) {
  return G.days.map(x => { const h = (p.hours || {})[x.d] || {}, st = M.open(p, x.d); return '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px"><b style="min-width:52px">' + x.wd + ' ' + x.d + '</b><span class="bdg ' + st.cls + '">' + esc(st.ok === true ? (st.hours || st.label) : st.label) + '</span>' + (h.last && !p.slots ? '<span style="font-size:13px">ultimo ingresso ' + esc(h.last) + '</span>' : "") + (st.ok !== null && st.cls !== "dub" && h.s !== "always" ? '<span style="font-size:12.5px;color:var(--muted)">verificato</span>' : "") + ((p.warn || {})[x.d] ? '<span class="daywarn">' + ic("alert") + esc(p.warn[x.d]) + '</span>' : "") + '</div>'; }).join("");
}
function sheetItem(p) {
  const z = ZONE[p.zone] || {}, food = p.kind === "food", inPlan = plan().stops.some(s => s.id === p.id), fam = M.family(p, S.day);
  const fits = food ? "" : '<div class="fits">' + [["Bimba 7 anni", p.fitKid, p.fitKidWhy], ["Ragazzi 13-15", p.fitTeen, p.fitTeenWhy], ["Adulti", p.fitAdult, p.fitAdultWhy]].map(f => '<div class="fit"><b>' + f[0] + '</b>' + dots(f[1] || 0) + '<span>' + esc(f[2] || "") + '</span></div>').join("") + '</div>';
  const book = p.booking && p.booking !== "no" ? esc(p.booking === "si" ? "Sì" : p.booking.charAt(0).toUpperCase() + p.booking.slice(1)) + (https(p.bookingUrl) ? " · " + a(p.bookingUrl, esc(host(p.bookingUrl)) + " ↗") : "") : "Non serve";
  return '<div class="sh-hero" style="background:' + grad(colorOf(p)) + '">' + ill(illOf(p), "big") + '<button class="sh-x" data-a="close" aria-label="Chiudi">' + ic("x") + '</button></div><div class="sh-body">' +
    '<h3>' + esc(p.name) + '</h3><div class="sub">' + (food ? '<span class="bdg">' + CAT1[p.cat] + '</span><span class="bdg">' + esc(p.price || "") + '</span>' : prib(p) + '<span class="bdg">' + esc(p.type) + '</span>') + '<span class="bdg" style="background:' + esc(z.color || "#888") + ';color:#fff">' + esc(z.short || "") + '</span>' + (food ? "" : p.indoor === "si" ? '<span class="bdg">al coperto</span>' : p.indoor === "no" ? '<span class="bdg">all\'aperto</span>' : '<span class="bdg">in parte al coperto</span>') + '</div>' +
    '<p class="desc">' + esc(p.desc) + '</p>' + (food && p.specialty ? '<p class="desc"><b>Da ordinare:</b> ' + esc(p.specialty) + '</p>' : "") + (p.fact ? '<p class="fact"><b>Lo sapevi?</b> ' + esc(p.fact) + '</p>' : "") + fits +
    '<div class="sh-actions"><button class="btn primary" data-a="plan-add" data-id="' + esc(p.id) + '">' + ic(inPlan ? "check" : "plus") + (inPlan ? "Già nel " : "Aggiungi a ") + dayName(S.day).wd.toLowerCase() + ' ' + S.day + '</button>' + a(mapsPlace(p), ic("pin") + "Google Maps", "btn") + (https(p.url) ? a(p.url, ic("ext") + esc(p.urlLabel || "Sito ufficiale"), "btn") : "") + (https(p.social) ? a(p.social, ic("ext") + "Pagina social", "btn") : "") + gbtn(qOf(p), "btn") + '</div>' + (https(p.url) ? "" : '<p class="src" style="margin-top:8px">' + (https(p.social) ? "Non risulta un sito proprio: c'è la pagina social." : "Non risulta un sito ufficiale: usa Google Maps o la ricerca.") + '</p>') +
    '<div class="facts">' +
    factRow("pin", "Indirizzo", esc(p.address), p.stop ? "Fermata: " + esc(p.stop) : "") +
    factRow("clock", "Orari dal 1° al 4 gennaio", hoursTable(p), esc(p.hoursNote || "")) +
    (food ? factRow("euro", "Spesa a persona", esc(p.price || "") + (p.perPerson ? " · circa " + euro(p.perPerson) : "")) + factRow("cal", "Prenotazione", esc(p.booking === "no" ? "Non si prenota" : p.booking === "si" ? "Sì" : "Consigliata"), esc(p.bookingNote || "")) + factRow("users", "Attesa tipica", esc(p.wait)) + factRow("fork", "Bambini e intolleranze", esc(p.dietNote || ""), p.glutenFree === "si" ? "Senza glutine disponibile" : p.glutenFree === "no" ? "Senza glutine non segnalato" : "Senza glutine: chiedere")
      : factRow("euro", "Prezzi", esc(p.priceText), esc(p.priceNote || "") + (fam != null && p.type !== "stazione" && p.type !== "negozio" ? (p.priceNote ? " · " : "") + "Per 2 adulti e ragazzi di 7, 13 e 15 anni: " + (fam === 0 ? "gratis" : "circa " + euro(fam)) : "")) + factRow("ticket", "Prenotazione", book) + factRow("clock", "Durata della visita", p.duration ? "Circa " + M.dur(p.duration) : "") + factRow("stairs", "Fatica", ["", "Facile", "Qualche scala o salita", "Impegnativo"][p.effort || 0], esc(p.effortNote || ""))) + '</div>' +
    ((p.tags || []).length ? '<div class="tagrow">' + p.tags.map(t => '<span class="bdg">' + esc(TAG[t] || t) + '</span>').join("") + '</div>' : "") +
    srcLine(p.sources) + '</div>';
}

/* ---------- Itinerario ---------- */
function legHtml(leg, from, to) {
  const tr = leg.mode === "transit", rides = tr ? leg.steps.filter(s => s.k === "ride") : [];
  const main = tr ? leg.min + " min · " + rides.map(r => esc(r.name) + " " + esc(r.from) + " → " + esc(r.to) + " (" + r.stops + (r.stops === 1 ? " fermata" : " fermate") + ")").join(", poi ") : leg.min + " min a piedi · " + (leg.m >= 1000 ? (leg.m / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(leg.m / 10) * 10 + " m");
  const sub = tr ? "A piedi " + leg.walkMin + " min in tutto, attesa compresa nel tempo" : "";
  return '<div class="leg">' + ic(tr ? "train" : "walk") + '<div class="lg">' + main + (sub ? '<small>' + sub + '</small>' : "") + (leg.note ? '<small class="note">' + esc(leg.note) + '</small>' : "") + '</div>' + a(mapsDir(from, to, leg.mode), "Maps ↗") + '</div>';
}
function autoForm() {
  const A = S.auto, has = plan().stops.length > 0;
  const seg = (key, arr) => '<div class="seg">' + arr.map(o => '<button data-a="auto-set" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (A[key] === o[0]) + '">' + o[1] + '</button>').join("") + '</div>';
  const tg = (key, label) => chip("auto-tg", key, label, A[key]);
  const inl = (key, val, label) => '<button class="fchip" data-a="auto-in" data-k="' + key + '" data-v="' + val + '" aria-pressed="' + A[key].includes(val) + '">' + label + '</button>';
  return '<div class="card"><h4>Cosa deve tenere presente la proposta</h4>' +
    '<label class="fld"><span>La giornata finisce alle</span><input type="time" id="auto-t1" data-c="auto.t1" value="' + esc(("0" + A.t1).slice(-5)) + '"></label>' +
    '<div class="fld"><span class="lab">Ritmo</span>' + seg("pace", [["calmo", "Calmo · 3 tappe"], ["medio", "Medio · 5"], ["pieno", "Pieno · 7"]]) + '</div>' +
    '<div class="fld"><span class="lab">Pensata soprattutto per</span><div class="chips">' + inl("who", "kid", "Bimba di 7 anni") + inl("who", "teen", "Ragazzi 13-15") + inl("who", "adult", "Adulti") + '</div></div>' +
    '<div class="fld"><span class="lab">Interessi (più ne scegli, più contano)</span><div class="chips">' + ["arte", "storia", "sotterranei", "misteri", "panorama", "calcio", "streetart", "natale", "artigiani", "castelli", "scienza", "natura", "gioco", "mare", "shopping", "metroarte"].map(t => inl("tags", t, TAG[t])).join("") + '</div></div>' +
    '<div class="fld"><span class="lab">Condizioni</span><div class="chips">' + tg("rain", "Piove o fa freddo: solo al coperto") + tg("easy", "Poche scale e salite") + tg("top", "Solo imperdibili") + '</div></div>' +
    '<div class="fld"><span class="lab">Spesa per gli ingressi</span>' + seg("budget", [["gratis", "Solo gratis"], ["basso", "Contenuta"], ["libero", "Libera"]]) + '</div>' +
    '<div class="fld"><span class="lab">Quanto spostarsi</span>' + seg("scope", [["vicino", "Resta in zona"], ["citta", "Tutta la città"]]) + '</div>' +
    '<div class="fld"><span class="lab">Pasti da inserire</span><div class="chips">' + tg("lunch", "Pranzo") + tg("snack", "Merenda") + tg("dinner", "Cena") + '</div></div>' +
    '<div class="btns">' + (has ? '<button class="btn hot" data-a="auto-run" data-v="replace">' + ic("magic") + 'Rifai la giornata</button><button class="btn" data-a="auto-run" data-v="append">' + ic("plus") + 'Continua dalle tappe che ho</button>' : '<button class="btn hot wide" data-a="auto-run" data-v="replace">' + ic("magic") + 'Crea la proposta</button>') + '</div>' +
    '<p class="src" style="margin-top:10px">La proposta sceglie una tappa alla volta: premia priorità, età e interessi e toglie punti per ogni minuto di viaggio. Salta i luoghi chiusi a quell\'ora. Poi la modifichi come vuoi.</p></div>';
}
function vItinerario() {
  const pl = plan(), st = startOf(pl), tl = timeline(), d = dayName(S.day), known = pl.start || S.base;
  let h = band("#C8372D", "Il tuo itinerario", "Parti da dove ti trovi e costruisci la giornata: tappa per tappa, oppure con una proposta da ritoccare.", "mappa") + dayBar();
  h += '<div class="startcard"><span class="pin">' + ic("pin") + '</span><div class="grow"><small>' + (known ? "Si parte da" : "Punto di partenza da scegliere") + '</small><b>' + esc(st.name) + '</b></div><button class="btn sm" data-a="start-open">' + (known ? "Cambia" : "Scegli") + '</button></div>';
  h += '<div class="two"><label class="fld"><span>Partenza alle</span><input type="time" id="plan-t0" data-c="plan.t0" value="' + esc(("0" + pl.t0).slice(-5)) + '"></label><label class="fld"><span>Passo a piedi</span><select id="plan-speed" data-c="speed"><option value="3.2"' + (S.speed == 3.2 ? " selected" : "") + '>Lento, con pause</option><option value="3.8"' + (S.speed == 3.8 ? " selected" : "") + '>Da famiglia</option><option value="4.6"' + (S.speed == 4.6 ? " selected" : "") + '>Svelto</option></select></label></div>';
  h += '<div class="seg" style="margin-bottom:14px"><button data-a="mode" data-v="manuale" aria-pressed="' + (S.mode === "manuale") + '">Tappa per tappa</button><button data-a="mode" data-v="auto" aria-pressed="' + (S.mode === "auto") + '">Proposta dell\'app</button></div>';
  if (S.mode === "auto") h += autoForm();
  if (!pl.stops.length) {
    h += '<div class="empty">' + ill("mappa") + '<b>Nessuna tappa per ' + esc(d.long) + '</b><p>' + (S.mode === "auto" ? "Scegli i criteri qui sopra e crea la proposta." : "Aggiungi la prima tappa: vedrai cosa c'è più vicino al punto di partenza, con tempi e orari.") + '</p>' + (S.mode === "auto" ? "" : '<p><button class="btn primary" data-a="add-open" data-v="place">' + ic("plus") + 'Aggiungi la prima tappa</button></p>') + '</div>';
    return h + foot();
  }
  h += '<div class="tl"><div class="endrow">' + ic("home") + '<span>' + M.fmt(M.hm(pl.t0) || 570) + ' · partenza da ' + esc(st.name) + '</span></div>';
  let prev = st;
  tl.rows.forEach((r, i) => {
    const p = r.s.it, fam = M.family(p, S.day);
    h += legHtml(r.leg, prev, p);
    h += '<div class="stop" style="--c:' + colorOf(p) + '"><div class="hd">' + thumb(p, true) + '<div class="grow"><span class="tm">' + M.fmt(r.arr) + ' – ' + M.fmt(r.dep) + '</span><b class="nm">' + esc(p.name) + '</b><span class="meta"><span class="bdg ' + (r.st.ok === false ? "no" : r.st.cls) + '">' + esc(r.st.ok === true ? (r.st.hours || r.st.label) : r.st.label) + '</span>' + (p.kind === "food" ? '<span class="bdg">' + CAT1[p.cat] + ' ' + esc(p.price || "") + '</span>' : p.type === "stazione" ? "" : fam === 0 ? '<span class="bdg free">Gratis</span>' : fam != null ? '<span class="bdg">' + euro(fam) + ' in 5</span>' : "") + '</span></div></div>' +
      (r.s.why ? '<p class="why">Perché: ' + esc(r.s.why) + '</p>' : "") +
      (r.warn.length ? '<div class="w">' + r.warn.map(w => '<span' + (r.st.ok === false ? ' class="bad"' : "") + '>' + ic("alert") + esc(w) + '</span>').join("") + '</div>' : "") +
      '<div class="tools"><button class="ib" data-a="dur" data-i="' + i + '" data-v="-15" aria-label="15 minuti in meno">' + ic("minus") + '</button><span class="durv">' + M.dur(r.s.dur) + '</span><button class="ib" data-a="dur" data-i="' + i + '" data-v="15" aria-label="15 minuti in più">' + ic("plus") + '</button><span class="grow"></span>' +
      '<button class="ib" data-a="open" data-id="' + esc(p.id) + '" aria-label="Scheda">' + ic("info") + '</button><button class="ib" data-a="swap" data-i="' + i + '" aria-label="Cambia tappa">' + ic("swap") + '</button><button class="ib" data-a="move" data-i="' + i + '" data-v="-1" aria-label="Sposta prima"' + (i === 0 ? " disabled" : "") + '>' + ic("up") + '</button><button class="ib" data-a="move" data-i="' + i + '" data-v="1" aria-label="Sposta dopo"' + (i === tl.rows.length - 1 ? " disabled" : "") + '>' + ic("down") + '</button><button class="ib" data-a="del" data-i="' + i + '" aria-label="Togli">' + ic("trash") + '</button></div></div>';
    prev = p;
  });
  if (tl.back) h += legHtml(tl.back, prev, st) + '<div class="endrow">' + ic("home") + '<span>' + M.fmt(tl.end) + ' · rientro a ' + esc(st.name) + '</span></div>';
  h += '</div><div class="btns" style="margin-top:14px"><button class="btn primary" data-a="add-open" data-v="place">' + ic("plus") + 'Aggiungi tappa</button><button class="btn" data-a="add-open" data-v="food">' + ic("fork") + 'Aggiungi sosta per mangiare</button></div>';
  h += '<label style="display:flex;gap:10px;align-items:center;margin:14px 2px;font-weight:700;font-size:14.5px"><input type="checkbox" id="plan-back" data-c="plan.back"' + (pl.back ? " checked" : "") + ' style="width:20px;height:20px"> Conta anche il rientro al punto di partenza</label>';
  h += '<div class="sum"><div><small>Fine giornata</small><b>' + M.fmt(tl.end) + '</b></div><div><small>A piedi in tutto</small><b>' + M.dur(tl.walk) + '</b></div><div><small>Ingressi per 5</small><b>' + (tl.tickets ? "~" + euro(tl.tickets) : "€ 0") + (tl.ticketsUnknown ? "*" : "") + '</b></div><div><small>Pasti per 5, stima</small><b>' + (tl.meals ? "~" + euro(tl.meals) : "–") + '</b></div></div>';
  if (tl.ticketsUnknown) h += '<p class="src">* ' + tl.ticketsUnknown + (tl.ticketsUnknown === 1 ? " tappa ha" : " tappe hanno") + ' un prezzo non noto, non contato.</p>';
  if (tl.end > sunset(S.day) + 90 && S.auto.who.includes("kid")) h += '<p class="daynote">' + ic("sun") + '<span>Il sole tramonta alle ' + M.fmt(sunset(S.day)) + ': dopo, meglio luoghi al chiuso o illuminati.</span></p>';
  h += '<div class="btns"><button class="btn" data-a="copy">' + ic("copy") + 'Copia l\'itinerario</button>' + (tl.rows.length > 1 ? a(mapsAll(st, tl), ic("ext") + "Tutto il giro su Maps", "btn") : "") + '<button class="btn ghost" data-a="clear">' + ic("trash") + 'Svuota la giornata</button></div>';
  return h + foot();
}
function mapsAll(st, tl) {
  const it = tl.rows.map(r => r.s.it), last = it[it.length - 1], mid = it.slice(0, -1).slice(0, 8);
  return "https://www.google.com/maps/dir/?api=1&origin=" + enc(pt(st)) + "&destination=" + enc(last.name + ", " + (last.address || "Napoli")) + (mid.length ? "&waypoints=" + enc(mid.map(p => p.name + ", " + (p.address || "Napoli")).join("|")) : "") + "&travelmode=walking";
}
function planText() {
  const pl = plan(), st = startOf(pl), tl = timeline(), L = ["Napoli · " + dayName(S.day).long, "Partenza " + M.fmt(M.hm(pl.t0) || 570) + " da " + st.name, ""];
  const legT = leg => leg.mode === "transit" ? leg.min + " min: " + leg.steps.filter(s => s.k === "ride").map(r => r.name + " " + r.from + " → " + r.to).join(", poi ") : leg.min + " min a piedi";
  tl.rows.forEach(r => { L.push("  ↓ " + legT(r.leg)); L.push(M.fmt(r.arr) + "-" + M.fmt(r.dep) + "  " + r.s.it.name + (r.warn.length ? "  (! " + r.warn.join("; ") + ")" : "")); if (r.s.it.address) L.push("       " + r.s.it.address); });
  if (tl.back) { L.push("  ↓ " + legT(tl.back)); L.push(M.fmt(tl.end) + "  rientro a " + st.name); }
  L.push("", "Tempi stimati. Orari da ricontrollare sui siti ufficiali.");
  return L.join("\n");
}

/* foglio: aggiungi o cambia tappa */
function addContext() {
  const pl = plan(), tl = timeline(), i = S.add.at, rows = tl.rows;
  const k = i == null ? rows.length : i, prev = k > 0 ? rows[k - 1] : null;
  return { cur: prev ? prev.s.it : startOf(pl), t: prev ? prev.dep : (M.hm(pl.t0) || 570), skip: pl.stops.map(s => s.id) };
}
function listAdd() {
  const c = addContext(), f = Object.assign({}, S.add.f, { q: S.add.q, zones: S.add.f.zone ? [S.add.f.zone] : null });
  const items = S.add.kind === "food" ? G.food : G.places;
  const res = M.around({ items, cur: c.cur, t: c.t, day: S.day, f, o: opts(), skip: c.skip }).slice(0, 40);
  if (!res.length) return '<div class="empty">' + ill("lanterna") + '<b>Niente con questi filtri</b><p>Togli un filtro: a quest\'ora molti luoghi possono essere chiusi.</p></div>';
  return res.map(x => { const p = x.it, tr = x.leg.mode === "transit";
    return '<div class="cand"><button class="open" data-a="open" data-id="' + esc(p.id) + '">' + thumb(p, true) + '<span class="pb"><b>' + esc(p.name) + '</b><small>' + x.leg.min + ' min ' + (tr ? "coi mezzi" : "a piedi") + ' · arrivo ' + M.fmt(x.arr) + (p.kind === "place" ? ' · visita ' + M.dur(p.duration || 45) : ' · ' + CAT1[p.cat] + ' ' + esc(p.price || "")) + '</small><span class="meta">' + (p.kind === "place" && p.priority === 1 ? prib(p) : "") + '<span class="bdg ' + x.st.cls + '">' + esc(x.st.ok === false ? (x.st.note || x.st.label) : x.st.wait ? x.st.note : x.st.ok === true ? (x.st.hours || x.st.label) : x.st.label) + '</span>' + ((p.warn || {})[S.day] ? '<span class="bdg dub">' + ic("alert") + 'avviso</span>' : "") + '</span></span></button><button class="add" data-a="add" data-id="' + esc(p.id) + '" aria-label="Aggiungi ' + esc(p.name) + '">' + ic(S.add.at == null ? "plus" : "swap") + '</button></div>'; }).join("");
}
function sheetAdd() {
  const c = addContext(), f = S.add.f, food = S.add.kind === "food", fc = (k, l) => chip("add-f", k, l, f[k]);
  return '<div class="sh-plain"><h3>' + (S.add.at == null ? "Cosa c'è vicino" : "Cambia questa tappa") + '</h3><button class="sh-x" data-a="close" aria-label="Chiudi">' + ic("x") + '</button></div><div class="sh-body" style="padding-top:0">' +
    '<p class="secsub">Da <b>' + esc(c.cur.name) + '</b>, partendo alle ' + M.fmt(c.t) + '. In ordine di tempo di viaggio.</p>' +
    '<div class="seg" style="margin-bottom:12px"><button data-a="add-kind" data-v="place" aria-pressed="' + !food + '">Luoghi</button><button data-a="add-kind" data-v="food" aria-pressed="' + food + '">Mangiare</button></div>' +
    '<label class="searchbox">' + ic("search") + '<input id="q-add" type="search" placeholder="Cerca" value="' + esc(S.add.q) + '" data-i="add" autocomplete="off"></label>' +
    '<div class="bar">' + fc("openNow", "Aperto all'arrivo") + (food ? fc("cheap", "Solo €") + fc("gf", "Senza glutine") + select("add-cat", "add.cat", [["", "Tutte le categorie"]].concat(Object.keys(CAT).map(k => [k, CAT[k]])), f.cat || "") : fc("rain", "Al coperto") + fc("kid", "Per la bimba") + fc("teen", "Per i ragazzi") + fc("free", "Gratis") + fc("easy", "Poche salite") + fc("top", "Imperdibili") + select("add-tag", "add.tag", [["", "Tutti i temi"]].concat(Object.keys(TAG).map(k => [k, TAG[k]])), f.tag || "")) + select("add-zone", "add.zone", zoneOpts(), f.zone || "") + '</div>' +
    '<div id="list-add">' + listAdd() + '</div></div>';
}

/* foglio: punto di partenza */
function parseCoord(s) {
  const m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/[?&](?:q|query|ll|destination|daddr)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || s.match(/^\s*(-?\d{1,2}\.\d+)\s*[,; ]\s*(-?\d{1,3}\.\d+)\s*$/);
  if (!m) return null; const lat = +m[1], lng = +m[2];
  return lat < 40.7 || lat > 41 || lng < 14 || lng > 14.5 ? { far: true } : { lat, lng };
}
function nearestAlt(p) { let best = null; for (const x of G.net.stations.concat(G.places)) { if (x.alt == null || x.lat == null) continue; const d = M.dist(p, x); if (d < 350 && (!best || d < best.d)) best = { d, alt: x.alt }; } return best ? best.alt : null; }
function listStart() {
  const q = S.sq.trim().toLowerCase(), hit = n => !q || n.toLowerCase().includes(q);
  const r = (type, id, name, sub, art) => '<div class="cand"><span class="pt sm" style="background:' + grad(type === "st" ? (LINE[sub[1]] || {}).color || "#C8372D" : type === "zone" ? ZONE[id].color : colorOf(IT[id])) + '">' + ill(art) + '</span><span class="pb"><b>' + esc(name) + '</b><small>' + esc(sub[0]) + '</small></span><button class="btn sm" data-a="start-set" data-t="' + type + '" data-id="' + esc(id) + '">Parto da qui</button></div>';
  let h = "";
  const st = G.net.stations.filter(s => s.lat != null && hit(s.name)), pl = q ? G.places.concat(G.food).filter(p => p.lat != null && hit(p.name)).slice(0, 12) : [];
  if (!q) h += '<h4 class="sub">Una zona (parte dal suo centro)</h4>' + G.zones.map(z => r("zone", z.id, z.short, [z.name], z.ill)).join("");
  if (st.length) h += '<h4 class="sub">Una fermata</h4>' + st.slice(0, q ? 20 : 80).map(s => r("st", s.id, s.name, [(LINE[s.line] || {}).name || s.line, s.line], "metro")).join("");
  if (pl.length) h += '<h4 class="sub">Un luogo della guida</h4>' + pl.map(p => r("it", p.id, p.name, [(ZONE[p.zone] || {}).short || ""], illOf(p))).join("");
  return h || '<p class="secsub">Nessun risultato: prova con il nome di una fermata vicina.</p>';
}
function sheetStart() {
  return '<div class="sh-plain"><h3>Da dove parti</h3><button class="sh-x" data-a="close" aria-label="Chiudi">' + ic("x") + '</button></div><div class="sh-body" style="padding-top:0">' +
    (canGeo() ? '<p class="secsub">Scegli tu il punto, oppure usa la posizione del telefono. Resta salvato solo su questo dispositivo.</p><div class="card"><h4>Dove sei adesso</h4><p>Il telefono ti chiede il permesso. La posizione serve solo a calcolare i tempi e resta su questo dispositivo.</p><p id="geo-msg" class="src" role="status"></p><button class="btn primary" data-a="start-gps">' + ic("pin") + 'Usa la mia posizione</button></div>' : '<p class="secsub">Qui la pagina non può leggere la posizione del telefono: il punto lo scegli tu. Resta salvato solo su questo dispositivo.</p>') +
    '<div class="card"><h4>Il tuo alloggio, con un link di Google Maps</h4><p>In Google Maps apri l\'alloggio, tocca Condividi e copia il link; se il link è corto (maps.app.goo.gl) aprilo nel browser e copia l\'indirizzo completo dalla barra. Vanno bene anche le coordinate, per esempio 40.8518, 14.2681.</p>' +
    '<label class="fld"><span>Nome</span><input type="text" id="base-name" value="' + esc((S.base && S.base.custom && S.base.name) || "Il nostro alloggio") + '" autocomplete="off"></label>' +
    '<label class="fld"><span>Link o coordinate</span><input type="text" id="base-link" placeholder="Incolla qui" autocomplete="off"></label>' +
    '<p id="base-msg" class="src" role="status"></p><button class="btn primary" data-a="start-paste">' + ic("pin") + 'Usa questo punto</button></div>' +
    '<label class="searchbox">' + ic("search") + '<input id="q-start" type="search" placeholder="Cerca una fermata, una zona o un luogo" value="' + esc(S.sq) + '" data-i="start" autocomplete="off"></label>' +
    '<label style="display:flex;gap:10px;align-items:center;margin:10px 2px;font-weight:700;font-size:14.5px"><input type="checkbox" id="start-all"' + (S.startAll !== false ? " checked" : "") + ' style="width:20px;height:20px"> Usalo per tutti e quattro i giorni</label>' +
    '<div id="list-start">' + listStart() + '</div></div>';
}
function setStart(p) {
  const all = document.getElementById("start-all"); S.startAll = all ? all.checked : true;
  if (S.startAll) { S.base = p; for (const k of [1, 2, 3, 4]) S.plans[k].start = null; } else plan().start = p;
  S.sheet = null; S.sq = ""; toast("Si parte da " + p.name);
}

/* ---------- Muoversi ---------- */
function vMuoversi() {
  const T = G.transport, d = dayName(S.day);
  const lines = G.net.lines.map(l => { const sv = (G.net.service[l.id] || {})[S.day], names = l.stops.map(id => (G.net.stations.find(s => s.id === id) || {}).name).filter(Boolean);
    const when = l.closed ? '<span class="bdg no">Non in servizio</span>' : !sv ? '<span class="bdg dub">Orario di ' + d.wd.toLowerCase() + ' ' + S.day + ' da ricontrollare</span>' : !sv.length ? '<span class="bdg no">Ferma ' + d.wd.toLowerCase() + ' ' + S.day + '</span>' : '<span class="bdg ok">' + d.wd + ' ' + S.day + ': ' + sv.map(x => M.fmt(M.hm(x[0])) + '-' + M.fmt(M.hm(x[1]))).join(" e ") + '</span>';
    return '<div class="line"><span class="lb" style="background:' + esc(l.color || "#C8372D") + '">' + esc(l.badge || l.id) + '</span><div class="grow"><b>' + esc(l.name) + '</b><p>' + esc(names[0] + " → " + names[names.length - 1]) + ' · ' + names.length + ' fermate' + (l.headway ? ' · circa ogni ' + l.headway + ' min' : "") + '</p><p>' + when + '</p>' + ((G.net.serviceNotes || {})[l.id] ? '<p>' + esc(G.net.serviceNotes[l.id]) + '</p>' : "") + '<p style="font-size:13px;color:var(--muted)">' + esc(names.join(" · ")) + '</p>' + links({ url: l.url }, l.name.replace(/\s*\(.*\)/, "") + " Napoli orari") + '</div></div>'; }).join("");
  const tix = '<div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Biglietto</th><th>Prezzo</th><th>Vale</th><th>Note</th></tr></thead><tbody>' + (T.tickets || []).map(t => '<tr><td data-l="Biglietto"><b>' + esc(t.name) + '</b></td><td data-l="Prezzo">' + esc(t.price) + '</td><td data-l="Vale">' + esc(t.valid) + '</td><td data-l="Note">' + esc(t.note || "") + '</td></tr>').join("") + '</tbody></table></div>' + links({ url: T.ticketUrl, urlLabel: "Tariffe ufficiali" }, "biglietti metro bus funicolari Napoli tariffe ANM UnicoCampania") + '</div>' + blocks(T.ticketNotes, "#F3B61F");
  const art = G.places.filter(p => (p.tags || []).includes("metroarte")), len = a => (a || []).length;
  return band("#1C5FB8", "Muoversi senza auto", "Metro, funicolari e ascensori pubblici: le salite si evitano quasi sempre.", "funicolare") + dayBar() +
    acc("muo-arrivo", "Arrivare in centro", blocks(T.arrival, "#7E57C2"), len(T.arrival), "#7E57C2") +
    acc("muo-rete", "La rete su ferro", lines, G.net.lines.length, "#1C5FB8", 'Orari riferiti a ' + esc(d.long) + '. Cambia giorno qui sopra.') +
    acc("muo-biglietti", "Biglietti", tix, len(T.tickets), "#F3B61F") +
    acc("muo-arte", "Stazioni dell'arte", art.map(row).join(""), art.length, "#C8372D", "Valgono come visita, al costo di una corsa. Con la pioggia sono un ottimo piano B.") +
    acc("muo-salite", "Ascensori e scale mobili", blocks(T.lifts, "#2F9E6B"), len(T.lifts), "#2F9E6B") +
    acc("muo-app", "App utili", blocks(T.apps), len(T.apps), "#1583D6") +
    acc("muo-taxi", "Taxi", blocks(T.taxi, "#F3B61F"), len(T.taxi), "#F3B61F") +
    acc("muo-scioperi", "Scioperi e modifiche", blocks(T.strikes, "#C8372D"), len(T.strikes), "#C8372D") +
    acc("muo-siti", "Siti ufficiali da tenere a portata di mano", blocks(T.sites, "#1C5FB8"), len(T.sites), "#1C5FB8", "Per ricontrollare orari, avvisi e tariffe direttamente da chi gestisce il servizio.") + foot();
}

/* ---------- Per età ---------- */
function vEta() {
  const top = (key, min, n, extra) => G.places.filter(p => (p[key] || 0) >= min && (!extra || extra(p))).sort((x, y) => (y[key] || 0) - (x[key] || 0) || x.priority - y.priority).slice(0, n);
  const shops = G.places.filter(p => p.type === "negozio").sort((x, y) => x.name.localeCompare(y.name)), notShop = p => p.type !== "negozio";
  const themes = [["calcio", "Calcio e Maradona"], ["streetart", "Street art"], ["misteri", "Napoli misteriosa"], ["sotterranei", "Sottoterra"], ["tramonto", "Tramonti e foto"], ["shopping", "Negozi e giri"], ["pop", "Cultura pop"]];
  const WHO = [["kid", "Bimba", "quasi 7 anni", "pulcinella", "#F3B61F"], ["teen", "Ragazzi", "13 e 15 anni", "pallone", "#1583D6"]], teenOn = S.eta === "teen";
  const pick = '<div class="who" role="group" aria-label="Per chi">' + WHO.map(w => '<button class="whob" data-a="eta" data-v="' + w[0] + '" aria-pressed="' + (S.eta === w[0]) + '" style="--c:' + w[4] + '"><span class="pt sm" style="background:' + grad(w[4]) + '">' + ill(w[3]) + '</span><span class="wt"><b>' + w[1] + '</b><small>' + w[2] + '</small></span></button>').join("") + '</div>';
  const other = (v, label) => '<div class="btns" style="margin-top:26px"><button class="btn" data-a="eta" data-v="' + v + '" data-top="1">' + ic("users") + label + '</button></div>';
  const head = band("#1583D6", "Per età", "Scegli per chi: la bambina di quasi 7 anni o i ragazzi di 13 e 15.", "pallone") + pick + dayBar();
  const col = teenOn ? "#1583D6" : "#F3B61F", sec = (k, t, arr, sub) => acc("eta-" + S.eta + "-" + k, t, arr.map(row).join(""), arr.length, col, sub);
  if (!teenOn) return head +
    '<h3 class="sec">Per la bambina di quasi 7 anni</h3>' + acc("eta-kid-tips", "Consigli pratici", blocks(G.kidTips, col), (G.kidTips || []).length, col) +
    sec("top", "I luoghi più adatti", top("fitKid", 3, 12, notShop)) + sec("negozi", "Negozi che piacciono a lei", shops.filter(p => (p.fitKid || 0) >= 3)) +
    sec("gioco", "Dove correre e giocare", G.places.filter(p => (p.tags || []).some(t => t === "gioco" || t === "natura") && (p.fitKid || 0) >= 2)) +
    sec("soste", "Soste semplici", G.food.filter(p => (p.fitKid || 0) >= 3).slice(0, 8)) + other("teen", "Passa ai ragazzi di 13 e 15 anni") + foot();
  return head +
    '<h3 class="sec">Per i ragazzi di 13 e 15 anni</h3>' + acc("eta-teen-tips", "Consigli pratici", blocks(G.teenTips, col), (G.teenTips || []).length, col) +
    sec("negozi", "Negozi che piacciono ai ragazzi", shops.filter(p => (p.fitTeen || 0) >= 2).sort((x, y) => (y.fitTeen || 0) - (x.fitTeen || 0) || x.name.localeCompare(y.name)), "Orari dei negozi quasi mai confermati per le feste: guarda la scheda e, nel dubbio, usa «Cerca su Google».") +
    themes.map(t => sec(t[0], t[1], G.places.filter(p => (p.tags || []).includes(t[0]) && notShop(p) && (p.fitTeen || 0) >= 2).sort((x, y) => (y.fitTeen || 0) - (x.fitTeen || 0) || x.priority - y.priority).slice(0, 6))).join("") + other("kid", "Passa alla bambina di quasi 7 anni") + foot();
}

/* ---------- Curiosità ---------- */
function vCuriosita() {
  const P = G.practical, col = { leggenda: "#8E5CF0", storia: "#C8372D", simbolo: "#F3B61F", scorcio: "#1583D6", mistero: "#3B2F6B", pop: "#E0762B" };
  const GR = [["leggende", "Leggende e misteri", ["leggenda", "mistero"], "#8E5CF0"], ["simboli", "Simboli della città", ["simbolo"], "#F3B61F"], ["storia", "Storia e scorci", ["storia", "scorcio"], "#C8372D"], ["pop", "Cultura pop", ["pop"], "#E0762B"]];
  const all = P.legends || [], rest = all.filter(l => !GR.some(g => g[2].includes(l.kind)));
  const card = l => '<div class="word" style="--c:' + (col[l.kind] || "#8E5CF0") + '"><b>' + esc(l.title) + '</b><i>' + esc(l.kind || "") + '</i><p>' + esc(l.text) + '</p>' + (l.place ? '<p style="font-weight:700">' + esc(l.place) + '</p>' : "") + links({ url: l.url, urlLabel: "Pagina ufficiale" }, qOf(l)) + (https(l.src) ? '<p class="src">Fonte: ' + a(l.src, esc(host(l.src))) + '</p>' : "") + '</div>';
  return band("#8E5CF0", "Curiosità e leggende", "Storie da raccontare mentre si cammina: fanno passare la stanchezza meglio di un gelato.", "corno") +
    GR.map(g => { const ls = all.filter(l => g[2].includes(l.kind)); return acc("cur-" + g[0], g[1], ls.map(card).join(""), ls.length, g[3]); }).join("") +
    acc("cur-altre", "Altre curiosità", rest.map(card).join(""), rest.length, "#8E5CF0") +
    acc("cur-frasi", "Modi di dire utili", (P.phrases || []).map(p => '<div class="word" style="--c:#1583D6"><b>' + esc(p.say) + '</b><p>' + esc(p.mean) + '</p></div>').join(""), (P.phrases || []).length, "#1583D6") + foot();
}

/* ---------- Pratico ---------- */
function vPratico() {
  const P = G.practical, d = dayName(S.day);
  const rainy = G.places.filter(p => p.indoor === "si" && M.open(p, S.day).ok !== false).sort((x, y) => x.priority - y.priority || (y.fitKid || 0) - (x.fitKid || 0)).slice(0, 10);
  return band("#2F9E6B", "Consigli pratici", "Pioggia, buio presto, sicurezza, numeri utili e piccole regole locali.", "scudo") + dayBar() +
    acc("pra-meteo", "Luce e meteo", '<div class="card"><div class="scroll"><table><thead><tr><th>Giorno</th><th>Alba</th><th>Tramonto</th></tr></thead><tbody>' + G.days.map(x => '<tr><td><b>' + esc(x.wd + " " + x.d) + '</b></td><td>' + esc((G.sun[x.d] || {}).rise || "") + '</td><td>' + esc((G.sun[x.d] || {}).set || "") + '</td></tr>').join("") + '</tbody></table></div></div>' + blocks(P.weather, "#1583D6"), null, "#1583D6") +
    acc("pra-pioggia", "Piano B: se piove o fa freddo", rainy.map(row).join("") + blocks(P.rainTips, "#1C5FB8"), rainy.length, "#1C5FB8", 'Luoghi al coperto aperti ' + esc(d.long) + ', dai più importanti.') +
    acc("pra-vestiti", "Vestiti, scarpe e ritmi", blocks(P.gear, "#F3B61F"), (P.gear || []).length, "#F3B61F") +
    acc("pra-sicurezza", "Sicurezza", blocks(P.safety, "#C8372D"), (P.safety || []).length, "#C8372D") +
    acc("pra-numeri", "Numeri utili", blocks(P.emergency, "#C8372D"), (P.emergency || []).length, "#C8372D") +
    acc("pra-regole", "Piccole regole locali", blocks(P.etiquette, "#8E5CF0"), (P.etiquette || []).length, "#8E5CF0") +
    acc("pra-eventi", "Cosa succede in questi giorni", blocks(P.events, "#F3B61F"), (P.events || []).length, "#F3B61F") + foot();
}

/* ---------- Gite ---------- */
function vGite() {
  return band("#7E57C2", "Gite senza auto", "Solo un'opzione in più: con quattro giorni Napoli basta e avanza.", "treno") + dayBar() + acc("gite-tips", "Prima di decidere", blocks(G.tripTips, "#7E57C2"), (G.tripTips || []).length, "#7E57C2") +
    (G.trips || []).map((t, n) => acc("gite-" + n, esc(t.name), '<div class="card z" style="--c:#7E57C2"><p>' + esc(t.verdict) + '</p><div class="facts" style="box-shadow:none;margin:10px 0 0;background:transparent">' +
      factRow("train", "Come si arriva", esc(t.how), (t.travelMin ? "Circa " + M.dur(t.travelMin) + " per andare" : "") + (t.fareText ? " · " + esc(t.fareText) : "")) +
      factRow("clock", "Orari dal 1° al 4 gennaio", hoursTable(t), esc(t.hoursNote || "")) +
      factRow("euro", "Prezzi", esc(t.priceText), esc(t.priceNote || "")) +
      factRow("ticket", "Prenotazione", (t.booking === "no" ? "Non serve" : t.booking ? esc(t.booking.charAt(0).toUpperCase() + t.booking.slice(1)) : "") + (https(t.bookingUrl) ? " · " + a(t.bookingUrl, esc(host(t.bookingUrl)) + " ↗") : "")) +
      factRow("clock", "Tempo di visita", t.duration ? "Circa " + M.dur(t.duration) : "") + '</div>' + (t.fact ? '<p class="fact"><b>Lo sapevi?</b> ' + esc(t.fact) + '</p>' : "") +
      '<p class="links">' + (https(t.url) ? a(t.url, ic("ext") + "Sito ufficiale", "btn sm") : "") + a("https://www.google.com/maps/search/?api=1&query=" + enc(t.name), ic("pin") + "Google Maps", "btn sm") + gbtn(t.name + " orari biglietti") + '</p>' +
      srcLine(t.sources) + '</div>', null, "#7E57C2")).join("") + foot();
}

/* ---------- impaginazione ---------- */
/* ---------- il PDF ---------- */
/* Il PDF sta sul sito, accanto alla pagina. Da lì si scarica; da altrove (artefatto, file singolo) si apre con l'indirizzo completo.
   GUIDA_PDF lo scrive fai-sito.js: versione (per non ricevere una copia vecchia) e peso del file. */
const SITO = "https://marcozcn86.github.io/napoli-in-famiglia/", PDFN = "Napoli-in-famiglia.pdf", PDFI = window.GUIDA_PDF || {};
const onSite = (() => { try { return location.origin + location.pathname.replace(/[^/]*$/, "") === SITO; } catch (e) { return false; } })();
const pdfBtn = (label, cls) => '<a class="' + cls + '" href="' + SITO + PDFN + (PDFI.v ? "?v=" + PDFI.v : "") + '" target="_blank" rel="noopener"' + (onSite ? ' download="' + PDFN + '"' : "") + '>' + label + '</a>';

/* ---------- Come si usa ---------- */
/* la posizione del telefono si può chiedere solo su un sito https aperto direttamente (non dentro un riquadro, non da file) */
const canGeo = () => { try { return !!navigator.geolocation && window.isSecureContext === true && window.top === window.self; } catch (e) { return false; } };
function vAiuto() {
  const hi = n => '<span class="hic">' + ic(n) + '</span>';
  const step = (n, t, x) => '<div class="how"><span class="hn">' + n + '</span><div><b>' + t + '</b><p>' + x + '</p></div></div>';
  const card = (tab, art, color, title, lines) => '<div class="card z" style="--c:' + color + '"><h4 class="hh"><span class="pt sm" style="background:' + grad(color) + '">' + ill(art) + '</span>' + title + '</h4><ul>' + lines.map(l => '<li>' + l + '</li>').join("") + '</ul><p style="margin-top:10px"><button class="btn sm" data-a="tab" data-id="' + tab + '">Apri «' + title + '»</button></p></div>';
  return band("#1583D6", "Come si usa la guida", "Due minuti per capire dove trovare le cose e come costruire la giornata.", "libro") +
    '<h3 class="sec">Si parte così</h3>' +
    step(1, "Scegli il giorno", `In alto, in quasi tutte le sezioni, ci sono quattro pulsanti: Ven 1, Sab 2, Dom 3, Lun 4. Toccane uno: orari, aperture, avvisi e tempi dei mezzi diventano quelli di quel giorno. Subito sotto c'è l'avviso del giorno: leggilo sempre.`) +
    step(2, "Di' da dove parti", `Nella sezione Itinerario tocca «Scegli». Puoi indicare una zona, una fermata, un luogo della guida, oppure incollare il link di Google Maps dell'alloggio.` + (canGeo() ? ` Qui puoi anche toccare «Usa la mia posizione».` : "") + ` Il punto resta salvato solo sul tuo dispositivo.`) +
    step(3, "Costruisci la giornata", `Con «Tappa per tappa» scegli tu ogni fermata. Con «Proposta dell'app» indichi ritmo, età, interessi e spesa: la giornata la propone la guida, poi la ritocchi come vuoi.`) +
    step(4, "Apri solo quello che ti serve", `Nelle pagine gli elenchi sono raccolti in sezioni chiuse: tocca il titolo per aprirne una, toccalo di nuovo per richiuderla. Il numero accanto al titolo dice quante voci contiene.`) +
    acc("aiuto-etichette", "Le etichette", '<div class="card"><ul class="lgd">' +
    `<li><span class="bdg p1">Imperdibile</span> <span class="bdg p2">Molto consigliato</span> <span class="bdg p3">Chicca</span><br>Quanto conta il luogo: da non perdere, da fare se c'è tempo, piccola scoperta.</li>` +
    `<li><span class="bdg ok">10:00-18:00</span><br>Aperto nel giorno scelto, con il suo orario.</li>` +
    `<li><span class="bdg no">Chiuso</span> <span class="bdg no">Posti esauriti</span><br>Quel giorno non ci si va: cambia giorno o scegli un altro luogo.</li>` +
    `<li><span class="bdg dub">da ricontrollare</span><br>L'orario di quel giorno non è confermato da una fonte ufficiale. Prima di andare guarda il sito del luogo, che trovi nella scheda.</li>` +
    `<li><span class="bdg dub">` + ic("alert") + `avviso</span><br>C'è una nota importante per quel giorno, per esempio una chiusura anticipata o pochi posti. Apri la scheda per leggerla.</li>` +
    `<li><span class="bdg free">Gratis</span><br>Ingresso libero.</li>` +
    '</ul></div>', null, "#F3B61F") +
    acc("aiuto-sezioni", "Sezione per sezione",
    card("home", "vesuvio", "#1583D6", "Inizio", [
      `Il riepilogo del viaggio: i quattro giorni, ognuno con il suo avviso.`,
      `«Da prenotare prima»: i luoghi dove i posti finiscono, con il link per prenotare. Tocca il titolo per aprirlo.`,
      `«La città, zona per zona»: tocca una zona per vedere i suoi luoghi.`,
      `«Come è fatta Napoli»: poche righe per orientarsi.`]) +
    card("itinerario", "mappa", "#C8372D", "Itinerario", [
      `In alto scegli punto di partenza, ora di partenza e passo a piedi (lento, da famiglia, svelto).`,
      `<b>Tappa per tappa.</b> «Aggiungi la prima tappa» apre «Cosa c'è vicino»: i luoghi in ordine di tempo di viaggio da dove ti trovi, con l'ora di arrivo e l'orario di apertura. Ogni tappa nuova si calcola dall'ultima. «Aggiungi sosta per mangiare» fa lo stesso con i locali.`,
      `<b>Proposta dell'app.</b> Scegli ritmo (calmo, medio, pieno), per chi è pensata, interessi, pioggia, poche salite, spesa, quanto spostarsi e quali pasti; poi tocca «Crea la proposta». Se non ti convince, «Rifai la giornata».`,
      `<b>I pulsanti di ogni tappa.</b> ` + hi("minus") + ` e ` + hi("plus") + ` tolgono o aggiungono 15 minuti alla visita. ` + hi("info") + ` apre la scheda. ` + hi("swap") + ` cambia la tappa con un'altra. ` + hi("up") + ` e ` + hi("down") + ` la spostano prima o dopo. ` + hi("trash") + ` la toglie.`,
      `Tra una tappa e l'altra leggi come andare: a piedi, oppure con metro e funicolare, con i minuti. «Maps» apre il percorso preciso.`,
      `Un avviso compare se all'arrivo il luogo è chiuso, se la visita non ci sta o se una linea è ferma a quell'ora.`,
      `In fondo trovi ora di fine giornata, minuti a piedi e spesa in cinque per ingressi e pasti. «Copia l'itinerario» lo trasforma in testo da incollare in una chat. «Tutto il giro su Maps» apre il percorso completo.`,
      `Ogni giorno ha il suo itinerario: cambi giorno, cambi giornata.`]) +
    card("luoghi", "colonne", "#C8372D", "Luoghi", [
      `Tutti i ` + G.places.length + ` luoghi, divisi per zona.`,
      `Cerca per nome, oppure filtra per zona e per tema: arte, sotterranei, panorami, calcio e Maradona, presepi e altri.`,
      `Pulsanti rapidi, che si possono sommare: «Aperto» nel giorno scelto, «Imperdibili», «Al coperto», «Gratis», «Per la bimba», «Per i ragazzi».`,
      `Tocca un luogo per la scheda: indirizzo e fermata, i pulsanti «Google Maps», «Sito ufficiale» e «Cerca su Google», orari dei quattro giorni, prezzi e sconti per i minori, prenotazione, durata, per chi è adatto, fatica, una curiosità e le fonti.`,
      `Dalla scheda, «Aggiungi a…» lo mette nell'itinerario del giorno scelto.`]) +
    card("mangiare", "pizza", "#E0762B", "Mangiare", [
      G.food.length + ` indirizzi: pizzerie, trattorie, street food, dolci e caffè.`,
      `Filtra per categoria e per zona. Pulsanti rapidi: «Aperto» nel giorno scelto, «Solo €» per spendere poco, «Senza glutine».`,
      `Nella scheda: cosa ordinare, spesa a persona, attesa tipica, se si prenota, note per i bambini.`,
      `Nei giorni di festa molti orari dei locali sono «da ricontrollare»: conviene telefonare prima.`]) +
    card("muoversi", "funicolare", "#1C5FB8", "Muoversi", [
      `Metro e funicolari con gli orari del giorno scelto. Le linee ferme sono in evidenza.`,
      `Come arrivare in centro, biglietti, ascensori e scale mobili, taxi, app utili, scioperi e modifiche. In fondo, i siti ufficiali dei trasporti.`,
      `«Stazioni dell'arte»: le fermate della metro che valgono una visita.`]) +
    card("eta", "pallone", "#1583D6", "Per età", [
      `In alto scegli «Bimba» o «Ragazzi»: vedi solo i consigli e i luoghi per chi hai scelto. La scelta resta salvata.`,
      `Per la bambina: i luoghi più adatti con il perché, i negozi, dove correre e giocare, le soste semplici.`,
      `Per i ragazzi: negozi di calcio, sneakers, fumetti, musica e negozi storici, poi i luoghi divisi per tema.`]) +
    card("curiosita", "corno", "#8E5CF0", "Curiosità", [
      `Leggende, simboli, scorci e modi di dire: storie brevi da raccontare mentre si cammina.`]) +
    card("pratico", "scudo", "#2F9E6B", "Pratico", [
      `Alba e tramonto dei quattro giorni, meteo e allerte.`,
      `«Piano B»: i luoghi al coperto aperti nel giorno scelto, per quando piove o fa freddo.`,
      `Vestiti e scarpe, sicurezza, numeri utili, piccole regole locali, cosa succede in questi giorni.`]) +
    card("gite", "treno", "#7E57C2", "Gite", [
      `Ercolano, Pompei e Reggia di Caserta senza auto: come si arriva, orari, prezzi e se conviene.`]), 9, "#1583D6") +
    acc("aiuto-sapere", "Da sapere", '<div class="card"><ul>' + [
      `I tempi di viaggio sono stime: a piedi e con metro e funicolari. I bus non sono calcolati. Per il percorso preciso usa sempre «Maps».`,
      `Punto di partenza e itinerari restano salvati solo su questo telefono o computer: nessun altro li vede, e su un altro dispositivo non ci sono. Per passarli a qualcuno usa «Copia l'itinerario».`,
      `I dati sono stati raccolti il ` + esc(G.updatedText) + `. Posti liberi, orari e prezzi possono cambiare: il sito ufficiale di ogni luogo è nella sua scheda.`,
      `Luoghi, locali, eventi, linee, gite e curiosità hanno due pulsanti per ricontrollare: «Sito ufficiale», quando esiste, e «Cerca su Google», che apre una ricerca già scritta. Usali prima di muoverti, soprattutto per eventi e orari delle feste.`,
      `I link a Maps, siti ufficiali, ricerche e prenotazioni si aprono in una nuova scheda e hanno bisogno di internet.`,
      `Se il telefono usa il tema scuro, anche la guida diventa scura.`,
      `Esiste anche la versione in PDF, da stampare o da tenere sul telefono: ha le stesse schede e, al posto del creatore di itinerari, tabelle e pagine da compilare a mano.`].map(l => '<li>' + l + '</li>').join("") + '</ul><p style="margin-top:12px">' + pdfBtn(ic("copy") + (onSite ? "Scarica il PDF" : "Apri il PDF ↗"), "btn sm") + '</p></div>', null, "#2F9E6B") + foot();
}

const VIEWS = { home: vHome, itinerario: vItinerario, luoghi: vLuoghi, mangiare: vMangiare, muoversi: vMuoversi, eta: vEta, curiosita: vCuriosita, pratico: vPratico, gite: vGite, aiuto: vAiuto };
function render(keepScroll) {
  const sh = document.querySelector(".sheet"), shTop = sh ? sh.scrollTop : 0, y = window.scrollY;
  let sheet = "";
  if (S.sheet) sheet = '<div class="scrim" data-a="close-bg"><div class="sheet" role="dialog" aria-modal="true">' + (S.sheet.t === "item" ? sheetItem(IT[S.sheet.id]) : S.sheet.t === "add" ? sheetAdd() : S.sheet.t === "start" ? sheetStart() : '<div class="sh-plain"><h3>Copia l\'itinerario</h3><button class="sh-x" data-a="close" aria-label="Chiudi">' + ic("x") + '</button></div><div class="sh-body" style="padding-top:0"><p class="secsub">Seleziona il testo e copialo.</p><textarea class="copybox" id="copybox" readonly>' + esc(planText()) + '</textarea></div>') + '</div></div>';
  document.getElementById("app").innerHTML = '<header class="top"><div class="wrap"><div class="brand"><span class="logo">' + ill("vesuvio") + '</span><div class="grow"><h1>Napoli in famiglia</h1><p>1-4 gennaio 2027 · senza auto · ' + esc(dayName(S.day).long) + '</p></div><button class="helpb" data-a="tab" data-id="aiuto" aria-label="Come si usa la guida">?</button></div><nav class="tabs" aria-label="Sezioni">' +
    TABS.map(t => '<button class="tab" data-a="tab" data-id="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : "") + '><span class="ti">' + ill(t[2]) + '</span>' + t[1] + '</button>').join("") + '</nav></div><div class="maiolica"></div></header>' + (G.prova ? '<p style="margin:0;padding:8px 18px;background:#B3261A;color:#fff;font-weight:800;text-align:center">DATI DI PROVA: versione incompleta, non usare</p>' : "") + '<main class="wrap" style="padding-top:12px">' + (VIEWS[S.tab] || vHome)() + '</main>' + sheet + (S.toast ? '<div class="toast" role="status">' + esc(S.toast) + '</div>' : "");
  if (keepScroll) { window.scrollTo(0, y); const s2 = document.querySelector(".sheet"); if (s2 && S.sheetKeep) s2.scrollTop = shTop; } else window.scrollTo(0, 0);
  const cur = document.querySelector('.tab[aria-current="page"]'); if (cur && cur.scrollIntoView && !keepScroll) cur.scrollIntoView({ inline: "center", block: "nearest" });
  S.sheetKeep = false;
}
let toastT; function toast(m) { S.toast = m; clearTimeout(toastT); toastT = setTimeout(() => { S.toast = ""; const t = document.querySelector(".toast"); if (t) t.remove(); }, 2600); }
function go(tab) { S.tab = VIEWS[tab] ? tab : "home"; S.sheet = null; try { if (location.hash.slice(1) !== S.tab) location.hash = S.tab; } catch (e) { /* senza indirizzo si naviga lo stesso */ } render(); }
const partial = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

/* ---------- azioni ---------- */
function autoRun(how) {
  const pl = plan(), A = S.auto; let start = startOf(pl), t0 = M.hm(pl.t0) || 570, skip = [];
  if (how === "append" && pl.stops.length) { const tl = timeline(), last = tl.rows[tl.rows.length - 1]; start = last.s.it; t0 = last.dep + 10; skip = pl.stops.map(s => s.id); }
  S.seed = how === "again" ? S.seed + 7919 : S.seed;
  const out = M.suggest({ places: G.places, food: G.food, start, day: S.day, t0, t1: M.hm(A.t1) || 1110, sunset: sunset(S.day), o: opts(), seed: S.seed, skip,
    f: { pace: A.pace, who: A.who, tags: A.tags, rain: A.rain, easy: A.easy, top: A.top, budget: A.budget, scope: A.scope, lunch: A.lunch && !(how === "append" && t0 > 870), snack: A.snack, dinner: A.dinner } });
  if (!out.length) return toast("Nessuna tappa possibile con questi criteri: allarga i filtri o l'orario");
  pl.stops = (how === "append" ? pl.stops : []).concat(out.map(s => ({ id: s.id, dur: s.dur, why: s.why })));
  toast(out.length + (out.length === 1 ? " tappa proposta" : " tappe proposte") + ": ritoccale come vuoi");
}
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]"); if (!el) return;
  const A = el.dataset.a, v = el.dataset.v, id = el.dataset.id, k = el.dataset.k, i = +el.dataset.i, pl = plan();
  let keep = true;
  if (A === "close-bg") { if (e.target !== el) return; S.sheet = S.back || null; S.back = null; }
  else if (A === "close") { S.sheet = S.back || null; S.back = null; S.sheetKeep = false; }
  else if (A === "tab") return go(id);
  else if (A === "zone") { S.fl.zone = id; return go("luoghi"); }
  else if (A === "day") { S.day = +el.dataset.d; }
  else if (A === "open") { S.back = S.sheet && S.sheet.t !== "item" ? S.sheet : null; S.sheet = { t: "item", id }; }
  else if (A === "fl" || A === "ff") { S[A][k] = !S[A][k]; }
  else if (A === "mode") { S.mode = v; }
  else if (A === "acc") {
    /* apre o chiude; dal pulsante in fondo («Chiudi») riporta in vista il titolo della sezione */
    S.open[k] = !S.open[k]; S.accNew = S.open[k] ? k : null; render(true); S.accNew = null;
    const sec = document.getElementById("acc-" + k), head = sec && sec.querySelector(".acch");
    if (sec && el.dataset.up) sec.scrollIntoView({ block: "start" });
    if (head) try { head.focus({ preventScroll: true }); } catch (err) { /* il fuoco non è indispensabile */ }
    return;
  }
  else if (A === "eta") { S.eta = v === "teen" ? "teen" : "kid"; if (el.dataset.top) keep = false; }
  else if (A === "start-open") { S.sheet = { t: "start" }; }
  else if (A === "start-set") {
    const t = el.dataset.t, z = ZONE[id], s = G.net.stations.find(x => x.id === id), p = IT[id];
    setStart(t === "zone" ? { name: "Centro di " + z.short, lat: z.lat, lng: z.lng, alt: z.alt, zone: z.id } : t === "st" ? { name: s.name + " (fermata)", lat: s.lat, lng: s.lng, alt: s.alt } : { name: p.name, lat: p.lat, lng: p.lng, alt: p.alt, zone: p.zone });
  }
  else if (A === "start-paste") {
    const c = parseCoord(document.getElementById("base-link").value || ""), msg = document.getElementById("base-msg");
    if (!c) { msg.textContent = "Non trovo le coordinate in questo testo. Apri il link nel browser e copia l'indirizzo completo, oppure scegli la fermata più vicina qui sotto."; return; }
    if (c.far) { msg.textContent = "Questo punto è fuori Napoli: controlla il link."; return; }
    setStart({ name: (document.getElementById("base-name").value || "Il nostro alloggio").slice(0, 40), lat: c.lat, lng: c.lng, alt: nearestAlt(c), custom: true });
  }
  else if (A === "start-gps") {
    const say = t => { const m = document.getElementById("geo-msg"); if (m) m.textContent = t; };
    say("Cerco la posizione: il telefono può chiedere il permesso…");
    try {
      navigator.geolocation.getCurrentPosition(pos => {
        if (!S.sheet || S.sheet.t !== "start") return; // scheda chiusa nel frattempo
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude }, now = new Date();
        if (c.lat < 40.7 || c.lat > 41 || c.lng < 14 || c.lng > 14.5) return say("Risulti fuori Napoli: scegli una zona o una fermata qui sotto.");
        setStart({ name: "La mia posizione (ore " + M.fmt(now.getHours() * 60 + now.getMinutes()) + ")", lat: c.lat, lng: c.lng, alt: nearestAlt(c), gps: true }); save(); render(true);
      }, err => say(err && err.code === 1 ? "Permesso negato. Puoi darlo dalle impostazioni del browser, oppure scegliere una zona o una fermata qui sotto." : "Posizione non trovata. Riprova all'aperto, oppure scegli una zona o una fermata qui sotto."), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    } catch (err) { say("Posizione non disponibile: scegli una zona o una fermata qui sotto."); }
    return;
  }
  else if (A === "add-open") { S.add = { kind: v || "place", at: null, f: { openNow: true }, q: "" }; S.sheet = { t: "add" }; }
  else if (A === "swap") { S.add = { kind: IT[pl.stops[i].id].kind, at: i, f: { openNow: true }, q: "" }; S.sheet = { t: "add" }; }
  else if (A === "add-kind") { S.add.kind = v; S.add.f = { openNow: S.add.f.openNow }; S.sheetKeep = true; }
  else if (A === "add-f") { S.add.f[k] = !S.add.f[k]; S.sheetKeep = true; }
  else if (A === "add" || A === "plan-add") {
    const p = IT[id], stop = { id, dur: p.duration || 45 };
    if (A === "add" && S.add.at != null) pl.stops[S.add.at] = stop; else if (!pl.stops.some(s => s.id === id)) pl.stops.push(stop);
    S.sheet = null; S.back = null; toast(p.name + " aggiunto a " + dayName(S.day).long);
    if (A === "add" && S.tab !== "itinerario") return (save(), go("itinerario"));
  }
  else if (A === "dur") { pl.stops[i].dur = Math.max(10, pl.stops[i].dur + +v); }
  else if (A === "move") { const j = i + +v; if (j >= 0 && j < pl.stops.length) { const x = pl.stops[i]; pl.stops[i] = pl.stops[j]; pl.stops[j] = x; } }
  else if (A === "del") { pl.stops.splice(i, 1); }
  else if (A === "clear") { pl.stops = []; toast("Giornata svuotata"); }
  else if (A === "auto-set") { S.auto[k] = v; }
  else if (A === "auto-tg") { S.auto[k] = !S.auto[k]; }
  else if (A === "auto-in") { const arr = S.auto[k], x = arr.indexOf(v); if (x < 0) arr.push(v); else arr.splice(x, 1); }
  else if (A === "auto-run") { autoRun(pl.stops.length && v === "replace" && pl.stops.some(s => s.why) ? "again" : v); }
  else if (A === "copy") {
    const text = planText(), fail = () => { S.sheet = { t: "copy" }; render(true); const b = document.getElementById("copybox"); if (b) { b.focus(); b.select(); } };
    try { navigator.clipboard.writeText(text).then(() => { toast("Itinerario copiato: incollalo dove vuoi"); render(true); }, fail); } catch (err) { fail(); }
    return;
  }
  save(); render(keep);
});
document.addEventListener("change", e => {
  const c = e.target.dataset.c; if (!c) return; const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
  if (c === "plan.t0") plan().t0 = val || "9:30"; else if (c === "plan.back") plan().back = val; else if (c === "speed") S.speed = +val; else if (c === "auto.t1") S.auto.t1 = val || "18:30";
  else { const [o, key] = c.split("."); if (o === "add") { S.add.f[key] = val; S.sheetKeep = true; } else S[o][key] = val; }
  save(); render(true);
});
document.addEventListener("input", e => {
  const w = e.target.dataset.i; if (!w) return; const val = e.target.value;
  if (w === "fl") { S.fl.q = val; partial("list", listPlaces()); } else if (w === "ff") { S.ff.q = val; partial("list", listFood()); } else if (w === "add") { S.add.q = val; partial("list-add", listAdd()); } else if (w === "start") { S.sq = val; partial("list-start", listStart()); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && S.sheet) { S.sheet = S.back || null; S.back = null; render(true); } });
window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (VIEWS[t] && t !== S.tab) { S.tab = t; S.sheet = null; render(); } });

/* ---------- avvio ---------- */
const hot = window.claude && window.claude.hot;
function boot(d) { merge(d); const t = location.hash.slice(1); if (VIEWS[t]) S.tab = t; render(); }
if (hot && hot.snapshot) hot.snapshot(() => kept());
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
})();
