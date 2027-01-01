/* motore.js: i calcoli dell'itinerario (orari, spostamenti, proposta automatica).
   Non tocca la pagina: riceve dati e restituisce risultati, così si può provare da solo. */
(function (root) {
"use strict";
const M = {};
let N = null; // rete su ferro indicizzata

/* ---------- tempo ---------- */
M.hm = s => { const m = String(s == null ? "" : s).trim().match(/^(\d{1,2})[:.](\d{2})$/); return m ? +m[1] * 60 + +m[2] : null; };
M.fmt = min => { min = Math.round(min); const h = Math.floor(min / 60) % 24, m = ((min % 60) + 60) % 60; return h + ":" + String(m).padStart(2, "0"); };
M.dur = min => { min = Math.round(min); return min < 60 ? min + " min" : Math.floor(min / 60) + " h" + (min % 60 ? " " + (min % 60) : ""); };
M.intervals = t => String(t || "").split(/[,;]/).map(p => {
  const m = p.match(/(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/); if (!m) return null;
  const a = M.hm(m[1]); let b = M.hm(m[2]); if (b <= a) b += 1440; return [a, b];
}).filter(Boolean);

/* Stato di un luogo o locale a una certa ora del giorno scelto.
   ok: true aperto, false chiuso, null non si sa. wait: minuti da aspettare prima dell'apertura. */
M.open = (it, day, at, dur) => {
  const h = (it.hours || {})[day] || { s: "unknown" }, v = h.v === true;
  if (h.s === "always") return { ok: true, v: true, label: "Sempre accessibile", cls: "ok" };
  if (h.s === "closed") return { ok: false, v, label: "Chiuso", cls: "no" };
  const sl = it.slots ? (Array.isArray(it.slots) ? it.slots : it.slots[day]) : null; // visite a turni fissi; elenco vuoto = posti finiti
  if (sl && !sl.length) return { ok: false, v, label: "Posti esauriti", cls: "no", note: "Posti finiti per questo giorno al controllo del 1° gennaio" };
  const iv = M.intervals(h.t);
  if (h.s === "unknown" || !iv.length) return { ok: null, v: false, label: h.s === "open" ? "Aperto, orario da ricontrollare" : "Apertura da ricontrollare", cls: "dub" };
  let txt = iv.map(x => M.fmt(x[0]) + "-" + M.fmt(x[1])).join(" e ");
  if (sl) { const q = sl.map(M.hm); txt = q.length > 4 && q.every((x, i) => !i || x - q[i - 1] === 60) ? "un turno ogni ora, " + M.fmt(q[0]) + "-" + M.fmt(q[q.length - 1]) : (q.length === 1 ? "turno delle " : "turni delle ") + q.map(M.fmt).join(", "); }
  const base = { v, hours: txt, label: (sl ? "Visite: " : "Aperto ") + txt, cls: v ? "ok" : "dub" };
  if (at == null) return Object.assign({ ok: true }, base);
  if (sl) {
    const q = sl.map(M.hm), next = q.filter(x => x >= at - 5)[0];
    if (next == null) return Object.assign({ ok: false, note: "L'ultimo turno è alle " + M.fmt(q[q.length - 1]) }, base, { cls: "no" });
    return Object.assign({ ok: true, wait: Math.max(0, next - at), slot: next, note: "Turno delle " + M.fmt(next) }, base);
  }
  const last = M.hm(h.last);
  for (const [a, b] of iv) {
    if (at < a) return Object.assign({ ok: true, wait: a - at, note: "Apre alle " + M.fmt(a) }, base);
    if (at < b) {
      if (last != null && at > last) return Object.assign({ ok: false, note: "Ultimo ingresso alle " + M.fmt(last) }, base, { cls: "no" });
      const left = b - at;
      if (dur && left < dur) return Object.assign({ ok: true, left, note: "Chiude alle " + M.fmt(b) + ": restano " + M.dur(left) }, base);
      return Object.assign({ ok: true }, base);
    }
  }
  return Object.assign({ ok: false, note: "A quell'ora ha già chiuso" }, base, { cls: "no" });
};

/* ---------- distanze ---------- */
M.dist = (a, b) => {
  const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
/* A piedi: distanza in linea d'aria allungata del 30% (le strade non vanno dritte),
   più 1 minuto ogni 8 metri di salita e 1 ogni 30 di discesa. */
M.walk = (a, b, o) => {
  const m = M.dist(a, b) * 1.3, sp = (o && o.speed) || 3.8;
  let min = m / 1000 / sp * 60, up = 0;
  if (a.alt != null && b.alt != null) { const dh = b.alt - a.alt; if (dh > 0) { up = dh; min += dh / 8; } else min += -dh / 30; }
  return { min: Math.max(1, Math.round(min)), m: Math.round(m), up: Math.round(up) };
};

/* ---------- rete su ferro ---------- */
M.setNet = net => {
  N = { S: {}, L: {}, adj: {}, st: [], service: net.service || {} };
  for (const l of net.lines) N.L[l.id] = Object.assign({ wait: Math.min(9, (l.headway || 10) / 2) }, l);
  for (const s of net.stations) { if (s.lat == null || !N.L[s.line]) continue; N.S[s.id] = s; N.adj[s.id] = []; if (!N.L[s.line].closed && !s.closed) N.st.push(s); }
  for (const l of net.lines) {
    const stops = l.stops.filter(id => N.S[id] && !N.S[id].closed);
    for (let i = 0; i < stops.length - 1; i++) {
      const min = (l.times && l.times[i]) || l.minBetween || 2;
      N.adj[stops[i]].push({ to: stops[i + 1], k: "ride", min }); N.adj[stops[i + 1]].push({ to: stops[i], k: "ride", min });
    }
  }
  for (const [a, b, min] of net.transfers || []) if (N.S[a] && N.S[b]) { N.adj[a].push({ to: b, k: "tr", min }); N.adj[b].push({ to: a, k: "tr", min }); }
  return N;
};
/* true in servizio, false ferma, null non si sa */
M.running = (line, day, at) => {
  const L = N && N.L[line]; if (!L) return null; if (L.closed) return false;
  const sv = (N.service[line] || {})[day]; if (!sv) return null; if (!sv.length) return false;
  return sv.some(([a, b]) => at >= M.hm(a) && at <= M.hm(b));
};
/* Le fermate da cui partire o a cui arrivare: le due più vicine di OGNI linea, entro 1,5 km.
   Prendere solo le più vicine in assoluto farebbe sparire una linea in servizio quando quelle sotto casa sono ferme. */
const near = (p, o, arriving) => { const per = {};
  return N.st.map(s => ({ s, w: arriving ? M.walk(s, p, o) : M.walk(p, s, o) })).filter(x => x.w.m <= (o && o.reach || 1500)).sort((x, y) => x.w.min - y.w.min).filter(x => (per[x.s.line] = (per[x.s.line] || 0) + 1) <= 2); };

function transit(a, b, t, day, o, free) {
  const A = near(a, o), B = near(b, o, true), stopped = new Set();
  if (!A.length || !B.length) return null;
  const D = {}, P = {}, done = {};
  const ok = (line, at) => { if (free) return true; if (M.running(line, day, at) === false) { stopped.add(line); return false; } return true; };
  for (const x of A) { const l = x.s.line; if (!ok(l, t + x.w.min)) continue; const c = x.w.min + N.L[l].wait; if (D[x.s.id] == null || c < D[x.s.id]) { D[x.s.id] = c; P[x.s.id] = { from: null, w: x.w }; } }
  for (;;) {
    let u = null; for (const k in D) if (!done[k] && (u == null || D[k] < D[u])) u = k;
    if (u == null) break; done[u] = 1;
    for (const e of N.adj[u]) {
      let c = D[u] + e.min;
      if (e.k === "tr") { const l = N.S[e.to].line; if (!ok(l, t + c)) continue; c += N.L[l].wait; }
      if (D[e.to] == null || c < D[e.to]) { D[e.to] = c; P[e.to] = { from: u, k: e.k, min: e.min }; }
    }
  }
  let best = null;
  for (const y of B) { if (D[y.s.id] == null) continue; const tot = D[y.s.id] + y.w.min; if (!best || tot < best.tot) best = { tot, y }; }
  if (!best) return { stopped: [...stopped] };
  const path = []; for (let k = best.y.s.id; k; k = P[k].from) path.unshift(k);
  if (path.length < 2) return { stopped: [...stopped] };
  const w0 = P[path[0]].w, w1 = best.y.w, steps = [{ k: "walk", min: w0.min, m: w0.m, to: N.S[path[0]].name }];
  let ride = null;
  for (let i = 1; i < path.length; i++) {
    const e = P[path[i]], s = N.S[path[i]], prev = N.S[path[i - 1]];
    if (e.k === "ride") {
      if (!ride) { ride = { k: "ride", line: prev.line, name: N.L[prev.line].name, from: prev.name, to: s.name, stops: 0, min: Math.round(N.L[prev.line].wait) }; steps.push(ride); }
      ride.to = s.name; ride.stops++; ride.min += e.min;
    } else { ride = null; steps.push({ k: "change", min: e.min, to: s.name }); }
  }
  steps.push({ k: "walk", min: w1.min, m: w1.m, to: b.name });
  return { mode: "transit", min: Math.round(best.tot), steps, walkMin: w0.min + w1.min, m: w0.m + w1.m, up: w0.up + w1.up, stopped: [...stopped] };
}

/* Il modo più sensato per andare da a a b partendo all'ora t: a piedi o coi mezzi su ferro. */
M.route = (a, b, t, day, o) => {
  o = o || {};
  const w = M.walk(a, b, o), foot = { mode: "walk", min: w.min, m: w.m, up: w.up, walkMin: w.min, steps: [{ k: "walk", min: w.min, m: w.m, to: b.name }] };
  if (!N || w.m < 450) return foot;
  const tr = transit(a, b, t, day, o, false);
  const better = x => x && x.mode && (x.min <= w.min - 4 || (o.easy && w.up >= 30 && x.min <= w.min + 10) || (w.min > (o.maxWalk || 30) && x.min < w.min));
  if (better(tr)) return tr;
  // tragitto lungo e nessun mezzo sotto casa: conviene camminare di più fino a una linea che funziona
  if (w.min > 45) { const far = transit(a, b, t, day, Object.assign({}, o, { reach: 2600 }), false); if (far && far.mode && far.min <= w.min - 10) return far; }
  if (tr && tr.stopped && tr.stopped.length) {
    const fr = transit(a, b, t, day, o, true);
    if (better(fr)) foot.note = tr.stopped.map(l => N.L[l].name).join(" e ") + (tr.stopped.length > 1 ? " ferme" : " ferma") + " a quest'ora: si va a piedi";
  }
  if (w.up >= 40) foot.note = (foot.note ? foot.note + ". " : "") + "Salita di circa " + w.up + " m";
  return foot;
};

/* ---------- costi e filtri ---------- */
M.FOODDUR = { pizzeria: 60, trattoria: 75, street: 20, dolce: 25 };
/* Spesa d'ingresso per 2 adulti e 3 ragazzi di 7, 13 e 15 anni. null = prezzo non noto. */
M.family = (p, day) => {
  if (p.kind === "food") return null;
  if (p.type === "stazione") return 0; // si entra con il biglietto della corsa, contato a parte
  if (day === 3 && p.free3) return 0;
  if (p.priceAdult == null) return null;
  const n = v => v == null ? p.priceAdult : v;
  return 2 * p.priceAdult + n(p.price7) + n(p.price13) + n(p.price15);
};
M.passes = (p, f, day) => {
  f = f || {};
  if (f.rain && p.indoor === "no") return false;
  if (f.easy && p.effort >= 3) return false;
  if (f.free && (M.family(p, day) !== 0 || p.type === "stazione" || p.type === "negozio")) return false;
  if (f.kid && !(p.fitKid >= 2)) return false;
  if (f.teen && !(p.fitTeen >= 2)) return false;
  if (f.top && p.priority > 1) return false;
  if (f.zones && f.zones.length && !f.zones.includes(p.zone)) return false;
  if (f.tag && !(p.tags || []).includes(f.tag)) return false;
  if (f.cat && p.cat !== f.cat) return false;
  if (f.cheap && p.price && p.price !== "€") return false;
  if (f.gf && p.glutenFree !== "si") return false;
  if (f.q) { const q = f.q.toLowerCase(); if (!(p.name + " " + (p.type || p.cat) + " " + (p.specialty || "") + " " + (p.tags || []).join(" ")).toLowerCase().includes(q)) return false; }
  return true;
};

/* Cosa c'è attorno a un punto, ordinato per tempo di viaggio. */
M.around = c => c.items.filter(p => !(c.skip || []).includes(p.id) && M.passes(p, c.f, c.day)).map(it => {
  const leg = M.route(c.cur, it, c.t, c.day, c.o), dur = it.duration || M.FOODDUR[it.cat] || 30;
  return { it, leg, arr: c.t + leg.min, st: M.open(it, c.day, c.t + leg.min, dur) };
}).filter(x => !(c.f && c.f.openNow) || x.st.ok !== false)
  .sort((x, y) => (x.st.ok === false) - (y.st.ok === false) || x.leg.min - y.leg.min || (x.it.priority || 9) - (y.it.priority || 9));

/* ---------- orario della giornata ---------- */
M.timeline = c => {
  let cur = c.start, t = c.t0, walk = 0, tickets = 0, ticketsUnknown = 0, meals = 0;
  const rows = [];
  for (const s of c.stops) {
    const leg = M.route(cur, s.it, t, c.day, c.o), st = M.open(s.it, c.day, t + leg.min, s.dur);
    const arr = t + leg.min + (st.wait || 0), dep = arr + s.dur, warn = [];
    if (st.ok === false) warn.push(st.note || "Chiuso in questo giorno");
    else if (st.ok === null) warn.push("Apertura non confermata: ricontrolla prima di andare");
    else { if (st.slot != null) { if (st.wait > 10) warn.push("Attesa di " + M.dur(st.wait) + ": il turno parte alle " + M.fmt(st.slot)); } else if (st.wait > 10) warn.push("Arrivi " + M.dur(st.wait) + " prima dell'apertura"); if (st.left) warn.push(st.note); if (!st.v) warn.push("Orario non confermato per questa data"); }
    if (s.it.booking === "obbligatoria") warn.push("Prenotazione obbligatoria");
    const dw = (s.it.warn || {})[c.day]; if (dw) warn.push(dw);
    if (c.sunset && s.it.indoor === "no" && arr > c.sunset + 20 && (s.it.tags || []).some(x => ["panorama", "natura", "tramonto", "mare"].includes(x))) warn.push("Arrivi col buio (tramonto " + M.fmt(c.sunset) + ")");
    if (s.it.kind === "food") meals += (s.it.perPerson || 0) * 5; else { const f = M.family(s.it, c.day); if (f == null) ticketsUnknown++; else tickets += f; }
    rows.push({ s, leg, arr, dep, st, warn }); walk += leg.walkMin || 0; cur = s.it; t = dep;
  }
  let back = null; if (c.back && rows.length) { back = M.route(cur, c.start, t, c.day, c.o); walk += back.walkMin || 0; t += back.min; }
  return { rows, back, end: t, walk, tickets, ticketsUnknown, meals, warns: rows.reduce((n, r) => n + r.warn.length, 0) };
};

/* ---------- proposta automatica ----------
   Sceglie una tappa alla volta: tra i luoghi ancora possibili prende quello col punteggio più alto.
   Il punteggio premia priorità, età e interessi, e toglie punti per ogni minuto di viaggio. */
M.suggest = c => {
  const f = c.f || {}, o = c.o || {}, day = c.day, sunset = c.sunset || 1005;
  const pace = { calmo: { n: 3, buf: 20, k: 1.15 }, medio: { n: 5, buf: 10, k: 1 }, pieno: { n: 7, buf: 5, k: .85 } }[f.pace || "medio"];
  const who = f.who && f.who.length ? f.who : ["kid", "teen", "adult"];
  const fit = p => who.reduce((s, w) => s + ((w === "kid" ? p.fitKid : w === "teen" ? p.fitTeen : p.fitAdult) || 0), 0) / who.length;
  let seed = c.seed || 0; const rnd = () => { if (!c.seed) return .5; seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const used = new Set(c.skip || []), out = [];
  let cur = c.start, t = c.t0, n = 0, lunch = !f.lunch, snack = !f.snack;
  const hard = { rain: f.rain, easy: f.easy, free: f.budget === "gratis", top: f.top, zones: f.zones };
  const meal = (cats, from, at, maxMin) => {
    let best = null;
    for (const p of c.food) {
      if (used.has(p.id) || !cats.includes(p.cat)) continue;
      if (f.budget && f.budget !== "libero" && p.price !== "€") continue;
      if (f.gf && p.glutenFree !== "si") continue;
      const leg = M.route(from, p, at, day, o), dur = M.FOODDUR[p.cat], st = M.open(p, day, at + leg.min, dur);
      if (st.ok === false || leg.min > maxMin) continue;
      const s = -leg.min * 1.5 + 2 * ((p.fitKid || 0) + (p.fitTeen || 0)) - (st.ok === null ? 6 : 0) + (rnd() - .5) * 6;
      if (!best || s > best.s) best = { s, p, leg, dur, st };
    }
    if (!best) return false;
    const why = [best.leg.min + " min da dove siete"]; if (best.st.ok === null) why.push("apertura da ricontrollare");
    out.push({ id: best.p.id, kind: "food", dur: best.dur, why: why.join(" · ") });
    used.add(best.p.id); cur = best.p; t = at + best.leg.min + (best.st.wait || 0) + best.dur; return true;
  };
  for (let g = 0; g < 16; g++) {
    if (!lunch && t >= 735) { lunch = true; if (t <= 885 && (meal(["pizzeria", "trattoria", "street"], cur, t, 18) || meal(["pizzeria", "trattoria", "street"], cur, t, 35))) continue; }
    if (!snack && t >= 945) { snack = true; if (t <= 1080 && t + 40 <= c.t1 && meal(["dolce"], cur, t, 15)) continue; }
    if (n >= pace.n) break;
    let best = null;
    for (const p of c.places) {
      if (used.has(p.id) || p.noAuto || (p.type === "negozio" && !(f.tags || []).includes("shopping")) || !M.passes(p, hard, day)) continue; // i negozi entrano nella proposta solo se si sceglie l'interesse Shopping
      const leg = M.route(cur, p, t, day, o), dur = Math.max(15, Math.round((p.duration || 45) * pace.k / 5) * 5), st = M.open(p, day, t + leg.min, dur);
      if (st.ok === false || st.wait > (st.slot != null ? 30 : 15) || (st.left && st.left < dur * .6)) continue;
      const arr = t + leg.min + (st.wait || 0), end = arr + Math.min(dur, st.left || dur);
      if (end > c.t1 || (!lunch && t < 735 && end > 870)) continue;
      const tags = (f.tags || []).filter(x => (p.tags || []).includes(x)), cost = M.family(p, day), view = (p.tags || []).some(x => x === "tramonto" || x === "panorama");
      const why = [];
      let s = [0, 32, 20, 10][p.priority || 3] + 6 * fit(p) + 8 * Math.min(2, tags.length) - leg.min * (f.scope === "vicino" ? 1.3 : .55);
      s -= (st.ok === null ? 7 : 0) + (st.v ? 0 : 2) + (st.wait || 0) * .5;
      if (f.budget === "basso") s -= cost == null ? 2 : Math.min(14, cost / 7);
      if (p.zone === cur.zone) s += 4;
      if ((p.warn || {})[day]) s -= 18;
      if (f.rain && p.indoor !== "si") s -= 8;                                     // in parte all'aperto: con la pioggia rende meno
      if (day === 3 && p.free3) { s += 8; why.push("gratis questa domenica"); }                                            // sconsigliato in questo giorno (per esempio allerta meteo)
      s -= Math.max(0, M.route(p, c.start, end, day, o).min - 20) * .35;            // da lì il rientro è lungo
      if (view && arr >= sunset - 80 && arr <= sunset - 5) { s += 14; why.push("luce del tramonto"); }
      if (p.indoor === "no" && arr > sunset + 15) s -= view || (p.tags || []).includes("natura") ? 40 : 6;
      s += (rnd() - .5) * 10;
      if (!best || s > best.s) {
        if (p.priority === 1) why.unshift("imperdibile");
        if (tags.length) why.push("interessi: " + tags.join(", "));
        if (fit(p) >= 2.4) why.push("adatto a chi avete scelto");
        if (cost === 0) why.push("gratis");
        why.push(leg.min + " min di viaggio");
        best = { s, p, dur: Math.min(dur, st.left || dur), end, why };
      }
    }
    if (!best) { if (!lunch && t < 735) { t = 735; continue; } break; }
    out.push({ id: best.p.id, kind: "place", dur: best.dur, why: best.why.join(" · ") });
    used.add(best.p.id); cur = best.p; t = best.end; n++;
  }
  if (f.dinner) meal(["pizzeria", "trattoria"], cur, Math.max(t, 1170), 25) || meal(["pizzeria", "trattoria"], cur, Math.max(t, 1170), 45);
  return out;
};

root.Motore = M;
if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
