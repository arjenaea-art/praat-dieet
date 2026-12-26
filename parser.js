// Lokale parser: zet een zin als "2 sneetjes brood en 2 gekookte eieren" om in producten met voedingswaarden.
// Werkt zonder internet en zonder AI, op basis van FOODS (foods.js) en eigen producten.
(function (G) {
  const NUM = { een: 1, 'één': 1, eentje: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, elf: 11, twaalf: 12, vijftien: 15, twintig: 20, dertig: 30, half: 0.5, halve: 0.5, anderhalf: 1.5, anderhalve: 1.5, paar: 2, kwart: 0.25, dubbele: 2 };
  // grammen (of ml) per eenheid, als het product zelf niets anders zegt
  const UNIT = {
    g: 1, gr: 1, gram: 1, grammen: 1, kg: 1000, kilo: 1000, ons: 100, onsje: 100,
    ml: 1, milliliter: 1, cl: 10, dl: 100, l: 1000, liter: 1000,
    el: 15, eetlepel: 15, eetlepels: 15, tl: 5, theelepel: 5, theelepels: 5,
    glas: 200, glazen: 200, glaasje: 150, kop: 150, kopje: 150, kopjes: 150, koppen: 150, mok: 250, beker: 250,
    schaal: 250, schaaltje: 150, kom: 250, kommetje: 175, bord: 350, bordje: 250,
    handje: 25, handjevol: 25, handvol: 25, hand: 25, plak: 20, plakje: 20, plakjes: 20, plakken: 20,
    sneetje: 35, sneetjes: 35, snee: 35, sneden: 35, boterham: 35, boterhammen: 35,
    bakje: 150, bakjes: 150, blik: 330, blikje: 330, blikjes: 330, flesje: 330, fles: 500, pakje: 200, zak: 150, zakje: 40,
    stuk: 0, stuks: 0, stukje: 0, stukjes: 0, portie: 0, porties: 0, keer: 0, punt: 0, punten: 0, part: 0, partje: 0, schijf: 0, schijfje: 0,
    bolletje: 0, bol: 0, reep: 0, repen: 0, blokje: 0, blokjes: 0, scoop: 0, schep: 0, scheut: 0, scheutje: 0, klontje: 0, klontjes: 0,
    fluitje: 0, vaasje: 0, pint: 0, slice: 0
  };
  const MASS = new Set(['g', 'gr', 'gram', 'grammen', 'kg', 'kilo', 'ons', 'onsje']);
  const VOL = new Set(['ml', 'milliliter', 'cl', 'dl', 'l', 'liter']);
  const STOP = new Set(['ik', 'heb', 'had', 'hebt', 'at', 'eet', 'ate', 'gegeten', 'gedronken', 'drink', 'dronk', 'nam', 'neem', 'genomen', 'nog', 'ook', 'daarbij', 'erbij', 'de', 'het', 'wat', 'van', 'aan', 'op', 'in', 'bij', 'voor', 'als', 'vandaag', 'vanochtend', 'vanmiddag', 'vanavond', 'net', 'zojuist', 'even', 'ongeveer', 'zo', 'n', 'circa', 'rond', 'de', 'mijn', 'lekker', 'gewoon', 'toen', 'daarna', 'en', 'dan', 'ff', 'ofzo', 'beetje', 'stukje', 'extra', 'nu']);
  const MEALW = { ontbijt: 'ontbijt', ontbeten: 'ontbijt', lunch: 'lunch', geluncht: 'lunch', middageten: 'lunch', diner: 'diner', avondeten: 'diner', avondmaal: 'diner', gegeten_avond: 'diner', snack: 'snack', tussendoortje: 'snack', tussendoor: 'snack', snackje: 'snack' };

  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/'s\b/g, 's').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\s*(g|gr|gram|ml|kg|cl|dl|l)\b/g, '$1 $2').replace(/[^a-z0-9.+\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const stem = w => w.endsWith('jes') ? w.slice(0, -1) : (w.length > 4 && w.endsWith('en')) ? w.slice(0, -2) : (w.length > 3 && w.endsWith('s')) ? w.slice(0, -1) : w;

  let INDEX = [];
  function build(custom) {
    const all = [...(G.FOODS || []), ...(custom || []).map(c => ({ ...c, custom: true }))];
    INDEX = [];
    for (const f of all) for (const a of String(f.a || f.n).split('|')) {
      const t = norm(a).split(' ').filter(Boolean).map(stem);
      if (t.length) INDEX.push({ f, t, len: t.join('').length });
    }
    G.FOODMAP = Object.fromEntries(all.map(f => [f.k, f]));
  }

  function match(text) {
    const words = norm(text).split(' ').filter(Boolean).map(stem);
    if (!words.length) return null;
    const set = new Set(words);
    let best = null, bs = 0;
    for (const e of INDEX) {
      if (!e.t.every(w => set.has(w))) continue;
      let s = e.len * 10 + e.t.length * 5 + (e.f.custom ? 3 : 0);
      if (e.t.length > 1) { const i = words.indexOf(e.t[0]); if (i >= 0 && e.t.every((w, j) => words[i + j] === w)) s += 20; }
      if (s > bs) { bs = s; best = e.f; }
    }
    // tweede kans: deel van een samengesteld woord (bv. "volkorenboterham")
    if (!best) for (const e of INDEX) {
      if (e.t.length !== 1 || e.len < 4) continue;
      if (words.some(w => w.length > e.len && (w.endsWith(e.t[0]) || w.startsWith(e.t[0])))) { const s = e.len; if (s > bs) { bs = s; best = e.f; } }
    }
    return best;
  }

  const r1 = n => Math.round(n * 10) / 10;
  function make(f, grams, label) {
    const k = grams / 100;
    return { n: f.n, q: label, g: Math.round(grams), kcal: Math.round(f.v[0] * k), p: r1(f.v[1] * k), c: r1(f.v[2] * k), f: r1(f.v[3] * k), key: f.k };
  }
  const fmtQ = q => (q === 0.5 ? '½' : q === 1.5 ? '1½' : q === 0.25 ? '¼' : String(r1(q)).replace('.', ','));

  // één stukje tekst ("2 sneetjes brood") -> item
  function parseChunk(raw) {
    let w = norm(raw).split(' ').filter(Boolean);
    while (w.length && STOP.has(w[0]) && !(w[0] in NUM)) w.shift();
    if (!w.length) return null;
    let qty = null, unit = null, i = 0;
    // getal(len)
    while (i < w.length) {
      const t = w[i];
      if (/^\d+(\.\d+)?$/.test(t)) { qty = (qty || 0) + parseFloat(t); i++; continue; }
      if (t in NUM && !(t === 'een' && w[i + 1] === 'paar')) { const v = NUM[t]; qty = qty == null ? v : (v < 1 ? qty + v : qty * v); i++; if (t === 'een' && (w[i] === 'half' || w[i] === 'halve')) { qty = 0.5; i++; } continue; }
      if (t === 'een' && w[i + 1] === 'paar') { qty = 2; i += 2; continue; }
      break;
    }
    // grote / kleine portie
    let mult = 1;
    w = w.filter(x => { if (/^(grote|groot|flinke|dikke|ruime)$/.test(x)) { mult = 1.5; return false } if (/^(kleine|klein|halve kleine|mini|dunne)$/.test(x)) { mult = 0.7; return false } return true });
    // "een beetje"
    if (w[i] === 'beetje') { qty = (qty || 1) * 0.5; i++; }
    if (w[i] && w[i] in UNIT) { unit = w[i]; i++; }
    // hoeveelheid achteraan: "biefstuk 200 gram", "melk 2 glazen"
    if (qty == null) for (let j = i + 1; j < w.length; j++) {
      const t = w[j];
      if (/^\d+(\.\d+)?$/.test(t) || (t in NUM && t !== 'een')) {
        qty = /^\d/.test(t) ? parseFloat(t) : NUM[t];
        let cut = 1; if (w[j + 1] && w[j + 1] in UNIT) { unit = w[j + 1]; cut = 2; }
        w.splice(j, cut); break;
      }
    }
    let rest = w.slice(i).filter(x => !STOP.has(x) && !(x in MEALW)).join(' ');
    if (!rest && unit && UNIT[unit] && !MASS.has(unit) && !VOL.has(unit)) rest = unit; // "2 sneetjes" -> brood
    if (!rest) return null;
    let f = match(rest);
    if (!f) return { n: rest, q: qty != null ? fmtQ(qty) + (unit ? ' ' + unit : '') : '', unknown: true, kcal: 0, p: 0, c: 0, f: 0 };
    // tweede product in dezelfde woorden, bv. "broodje kaas", "tosti ham"
    let also = null;
    { const used = new Set(String(f.a).split('|').flatMap(a => norm(a).split(' ').map(stem)));
      const left = norm(rest).split(' ').filter(x => !used.has(stem(x))).join(' ');
      if (left && left !== rest) { const g2 = match(left); if (g2 && g2.k !== f.k && !String(f.a).includes(left)) also = g2; } }
    const n = qty == null ? 1 : qty;
    let grams, label;
    if (unit && (MASS.has(unit) || VOL.has(unit))) {
      grams = n * UNIT[unit];
      if (f.d && MASS.has(unit) && grams <= 125 && G.FOODMAP[f.d]) f = G.FOODMAP[f.d]; // 100 g pasta = droog gewogen
      label = Math.round(grams) + (VOL.has(unit) ? ' ml' : ' g');
    } else if (unit) {
      const per = (f.u && (f.u[unit] || f.u[stem(unit)])) || UNIT[unit] || f.g;
      grams = n * per;
      label = `${fmtQ(n)} ${unit} (~${Math.round(grams)} g)`;
    } else {
      grams = n * f.g;
      label = qty == null ? `1 portie (~${Math.round(grams)} g)` : `${fmtQ(n)}× (~${Math.round(grams)} g)`;
    }
    if (mult !== 1) { grams *= mult; label = (mult > 1 ? 'grote ' : 'kleine ') + label.replace(/~\d+/, '~' + Math.round(grams)); }
    const out = [make(f, grams, label)];
    if (also) out.push(make(also, also.g * (qty && !unit ? Math.min(qty, 4) : 1), `1 portie (~${Math.round(also.g)} g)`));
    return out;
  }

  const SPLIT = /\s*(?:,|;|\+|\bplus\b|\ben daarnaast\b|\ben ook\b|\bmet daarbij\b|\bmet\b|\ben\b|\bplus\b)\s*/;
  function detectMeal(t) {
    const m = norm(t).match(/\b(?:als|voor|bij|tijdens|mijn)?\s*(ontbijt|ontbeten|lunch|geluncht|middageten|diner|avondeten|avondmaal|snack|tussendoortje|tussendoor)\b/);
    if (m) return MEALW[m[1]];
    const t2 = norm(t);
    return /\bvanochtend\b/.test(t2) ? 'ontbijt' : /\bvanmiddag\b/.test(t2) ? 'lunch' : /\bvanavond\b/.test(t2) ? 'diner' : null;
  }
  function parse(text) {
    const parts = String(text).split(SPLIT).map(s => s.trim()).filter(Boolean);
    const items = [];
    const MILK = new Set(['halfvollemelk', 'vollemelk', 'mageremelk', 'havermelk', 'sojamelk', 'amandelmelk']);
    for (const p of parts) {
      let it = parseChunk(p); if (!it) continue; if (!Array.isArray(it)) it = [it];
      for (const x of it) {
        const prev = items[items.length - 1];
        if (prev && (prev.key === 'koffie' || prev.key === 'thee') && MILK.has(x.key) && /portie/.test(x.q)) { const k = 20 / x.g; Object.assign(x, { q: 'scheutje (~20 ml)', g: 20, kcal: Math.round(x.kcal * k), p: r1(x.p * k), c: r1(x.c * k), f: r1(x.f * k) }); }
        items.push(x);
      }
    }
    return { items, meal: detectMeal(text) };
  }

  // ---- maaltijd van een eerdere dag herkennen ----
  const DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function copyRef(text, todayDate) {
    const t = norm(text);
    if (!/\b(zelfde|hetzelfde|dezelfde|weer|opnieuw|nog eens|nog een keer|herhaal|kopieer|zoals|net als|als)\b/.test(t)) return null;
    const mm = t.match(/\b(ontbijt|lunch|middageten|diner|avondeten|avondmaal|snack|tussendoortje)\b/g);
    if (!mm) return null;
    let back = null;
    if (/\beergisteren\b/.test(t)) back = 2;
    else if (/\bgisteren|gisteravond|gistermiddag|gisterochtend\b/.test(t)) back = 1;
    else if (/\bvanochtend|vanmiddag|vandaag\b/.test(t)) back = 0;
    else {
      const d = DAYS.findIndex(x => new RegExp('\\b' + x + '\\b').test(t));
      if (d >= 0) { const now = todayDate.getDay(); back = (now - d + 7) % 7 || 7; if (/\bvorige week\b/.test(t) && back < 7) back += 7; }
      else if (/\bvorige keer|laatst|vorige\b/.test(t)) back = -1; // meest recente
    }
    if (back == null) return null;
    const src = MEALW[mm[0]];
    const tgt = (t.match(/\b(?:als|voor)\s+(ontbijt|lunch|middageten|diner|avondeten|avondmaal|snack|tussendoortje)\b/) || [])[1];
    // wat er na "maar" komt, is een aanpassing
    const extra = (String(text).split(/\bmaar\b/i)[1] || '').trim();
    return { back, src, tgt: tgt ? MEALW[tgt] : null, extra };
  }

  // ---- aanpassen zonder AI: "geen banaan", "150 gram havermout", "en nog een appel" ----
  function applyFix(items, text) {
    const out = items.map(i => ({ ...i }));
    const t = norm(text);
    const rm = t.match(/\b(?:geen|zonder|haal|verwijder|weg met|schrap)\s+(?:de |het )?(.+?)(?:\s+weg)?$/);
    if (rm) {
      const f = match(rm[1]); const words = rm[1].split(' ').map(stem);
      const keep = out.filter(i => !(f && i.key === f.k) && !words.some(w => w.length > 2 && norm(i.n).split(' ').map(stem).includes(w)));
      return { items: keep, changed: keep.length !== out.length };
    }
    const add = /\b(nog|extra|erbij|ook)\b/.test(t);
    const parsed = parse(text).items.filter(i => !i.unknown);
    if (!parsed.length) return { items: out, changed: false };
    for (const p of parsed) {
      const idx = add ? -1 : out.findIndex(i => i.key && i.key === p.key);
      if (idx >= 0) out[idx] = p; else out.push(p);
    }
    return { items: out, changed: true };
  }

  G.Parser = { build, parse, match, copyRef, applyFix, norm };
})(typeof window !== 'undefined' ? window : globalThis);
