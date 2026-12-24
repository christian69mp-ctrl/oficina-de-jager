// Mega Fábrica · audio: música sintetizada (10 estilos), efectos variados, ducking bajo la voz y limitador.
// Todo se genera con código. La música corta se pre-renderiza entera (con plegado para bucle);
// la larga se compone con secciones A/B de 16 compases que se encadenan (memoria plana).
export const SR = 44100;
export const ESTILOS_MUSICA = [
  { id: 'misterio', nombre: 'Misterio jazz', bpm: 96 },
  { id: 'epico', nombre: 'Épico emotivo', bpm: 76 },
  { id: 'marcha', nombre: 'Marcha militar', bpm: 112 },
  { id: 'country', nombre: 'Country cómico', bpm: 124 },
  { id: 'funk', nombre: 'Funk cómico', bpm: 104 },
  { id: 'selva', nombre: 'Tensión selva', bpm: 88 },
  { id: 'tecno', nombre: 'Tecno enérgico', bpm: 126 },
  { id: 'lofi', nombre: 'Lo-fi relajado', bpm: 78 },
  { id: 'trap', nombre: 'Trap moderno', bpm: 140 },
  { id: 'inspirador', nombre: 'Inspirador corporativo', bpm: 100 },
  { id: 'ninguna', nombre: 'Sin música', bpm: 100 },
];
export const estiloMusica = (id) => ESTILOS_MUSICA.find(e => e.id === id) || ESTILOS_MUSICA[0];

// ---------------- DSP básico ----------------
function rng(seed) { let s = (Math.abs(seed | 0) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1; }
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const N = (d) => Math.max(1, Math.round(d * SR));
function lp(x, c) { let y = 0; for (let i = 0; i < x.length; i++) { y += c * (x[i] - y); x[i] = y; } return x; }
function hp(x, c) { let y = 0; for (let i = 0; i < x.length; i++) { y += c * (x[i] - y); x[i] = x[i] - y; } return x; }
function ruido(n, seed) { const r = rng(seed), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = r(); return a; }
function env(a, at = .005, rel = .1) { const n = a.length, A = Math.min(n, N(at)), R = Math.min(n, N(rel)); for (let i = 0; i < A; i++) a[i] *= i / A; for (let i = 0; i < R; i++) a[n - 1 - i] *= i / R; return a; }
function pon(m, s, t, g = 1) { const i0 = Math.round(t * SR); if (i0 >= m.length) return; for (let i = Math.max(0, -i0); i < s.length && i0 + i < m.length; i++) m[i0 + i] += s[i] * g; }
function mezclar(...ps) { const n = Math.max(...ps.map(p => p[0].length)); const o = new Float32Array(n); for (const [a, g] of ps) for (let i = 0; i < a.length; i++) o[i] += a[i] * g; return o; }
function gen(d, f) { const n = N(d), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / SR, i); return a; }

// ---------------- instrumentos ----------------
const kick = (g = 1, f0 = 48) => gen(.32, x => Math.sin(2 * Math.PI * (f0 * x + 90 / 35 * (1 - Math.exp(-x * 35)))) * Math.exp(-x * 9) * g);
const snare = (seed = 1) => { const n = hp(ruido(N(.2), seed), .3); return gen(.2, (x, i) => n[i] * Math.exp(-x * 22) * .7 + Math.sin(2 * Math.PI * 190 * x) * Math.exp(-x * 30) * .5); };
const clap = (seed = 1) => { const n = hp(ruido(N(.25), seed), .25); return gen(.25, (x, i) => n[i] * (Math.exp(-x * 30) + (x > .012 ? Math.exp(-(x - .012) * 40) * .6 : 0) + (x > .024 ? Math.exp(-(x - .024) * 18) : 0)) * .45); };
const hat = (seed = 2, d = .05) => { const n = hp(ruido(N(d), seed), .6); return gen(d, (x, i) => n[i] * Math.exp(-x * 80) * .5); };
const ohat = (seed = 2) => { const n = hp(ruido(N(.22), seed), .55); return gen(.22, (x, i) => n[i] * Math.exp(-x * 14) * .32); };
const shaker = (seed = 3) => { const n = hp(ruido(N(.08), seed), .4); return gen(.08, (x, i) => n[i] * Math.sin(Math.PI * x / .08) * .35); };
const tom = (f = 110, d = .5) => gen(d, x => Math.sin(2 * Math.PI * f * x * (1 + .5 * Math.exp(-x * 20))) * Math.exp(-x * 7));
const taiko = () => { const n = lp(ruido(N(.9), 4), .05); return gen(.9, (x, i) => Math.sin(2 * Math.PI * 62 * x * (1 + .6 * Math.exp(-x * 14))) * Math.exp(-x * 4.5) + n[i] * Math.exp(-x * 12) * .6); };
function ks(f, d = .6, brillo = .5, seed = 0) {
  const n = N(d), P = Math.max(2, Math.round(SR / f)), buf = ruido(P, seed + 11), out = new Float32Array(n);
  for (let i = 0; i < P; i++) buf[i] *= .8;
  let j = 0; for (let i = 0; i < n; i++) { const a = buf[j], b = buf[(j + 1) % P]; out[i] = a; buf[j] = ((1 - brillo * .5) * .5 * (a + b) * .996 + brillo * .5 * a * .99); j = (j + 1) % P; }
  return env(out, .001, .05);
}
const piano = (f, d = 1.2) => env(gen(d, x => { let s = 0; for (let h = 1; h < 6; h++) s += Math.sin(2 * Math.PI * f * h * x) / Math.pow(h, 1.3) * Math.exp(-x * (2 + h)); return s; }), .003, .1);
const rhodes = (f, d = 1.4) => env(gen(d, x => (Math.sin(2 * Math.PI * f * x + Math.sin(2 * Math.PI * f * x) * .6 * Math.exp(-x * 3)) * Math.exp(-x * 1.6)) * (1 + .15 * Math.sin(2 * Math.PI * 4.5 * x))), .004, .2);
const sawO = (f, d, det = .1) => gen(d, x => { let s = 0; for (const dd of [-det * 10, 0, det * 10]) { const ph = x * f * (1 + dd / 100); s += 2 * (ph - Math.floor(ph)) - 1; } return s / 3; });
const metal_ = (f, d = .35) => env(lp(sawO(f, d, .05), .12), .03, .12);
const pad = (fs, d) => { const a = new Float32Array(N(d)); for (const f of fs) { const s = sawO(f, d, .15); for (let i = 0; i < a.length; i++) a[i] += s[i]; } lp(a, .05); lp(a, .08); return env(a, .5, .8).map(v => v * .5); };
const flauta = (f, d) => { const n = lp(ruido(N(d), 9), .2); return env(gen(d, (x, i) => Math.sin(2 * Math.PI * f * x + .4 * Math.sin(2 * Math.PI * 5.5 * x) * Math.min(1, x * 3)) + n[i] * .08), .06, .15); };
const slap = (f, d = .25) => gen(d, x => Math.tanh(3 * Math.sin(2 * Math.PI * f * x)) * Math.exp(-x * 9) + Math.sin(2 * Math.PI * f * 4 * x) * Math.exp(-x * 60) * .4);
const clav = (f, d = .12) => gen(d, x => Math.sign(Math.sin(2 * Math.PI * f * x)) * Math.exp(-x * 40) * .3);
const subBass = (f, d, glide = 0) => env(gen(d, x => { const ff = f * (1 + glide * Math.exp(-x * 12)); return Math.tanh(1.6 * Math.sin(2 * Math.PI * ff * x)) * Math.exp(-x * 1.2); }), .005, .08);
const bassSaw = (f, d) => env(lp(sawO(f, d, .08), .09), .004, .06);
const bell = (f, d = 1) => gen(d, x => (Math.sin(2 * Math.PI * f * x + 2 * Math.sin(2 * Math.PI * f * 3.5 * x) * Math.exp(-x * 6)) * Math.exp(-x * 3)) * .5);
const stab = (fs, d = .25) => { const a = new Float32Array(N(d)); for (const f of fs) { const s = sawO(f, d, .25); for (let i = 0; i < a.length; i++) a[i] += s[i]; } lp(a, .18); return env(a, .003, .12).map(v => v * .4); };
const crackle = (d, seed) => { const r = rng(seed), a = new Float32Array(N(d)); for (let i = 0; i < a.length; i++) if (r() > .9993) a[i] = r() * .6; const h = hp(ruido(a.length, seed + 1), .5); for (let i = 0; i < a.length; i++) a[i] += h[i] * .012; return a; };

// ---------------- estilos ----------------
const ACORDES = {
  misterio: [[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [57, 61, 64, 67]],
  epico: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
  marcha: [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]],
  country: [[55, 59, 62], [48, 52, 55], [50, 54, 57], [55, 59, 62]],
  funk: [[52, 55, 59, 62], [57, 61, 64, 67]],
  selva: [[45, 48, 52], [43, 47, 50], [41, 45, 48], [40, 44, 47]],
  tecno: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
  lofi: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]],
  trap: [[57, 60, 64], [53, 57, 60], [52, 55, 59], [52, 56, 59]],
  inspirador: [[48, 52, 55, 59], [55, 59, 62], [57, 60, 64], [53, 57, 60, 64]],
};
// sintetiza «dur» segundos del estilo; var (0/1) cambia la sección; seed varía detalles
export function sintetizarMusica(id, dur, { variante = 0, seed = 1 } = {}) {
  const E = estiloMusica(id); const b = 60 / E.bpm; const m = new Float32Array(N(dur)); const nb = Math.ceil(dur / b) + 1;
  if (id === 'ninguna') return m;
  let AC = ACORDES[id] || ACORDES.misterio; if (variante === 1) AC = [...AC.slice(2), ...AC.slice(0, 2)];
  const ac = (bt) => AC[Math.floor(bt / 8) % AC.length];
  const r = rng(seed * 31 + variante * 7);
  const V1 = variante === 1;
  switch (id) {
    case 'misterio': for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); pon(m, ks(hz(c[bt % 3] - 24), .5, .2, bt), t, .9); pon(m, hat(bt, .09), t, .25); pon(m, hat(bt + 50, .06), t + b * .66, .18); if (bt % 2 === 1) { const ch = mezclar(...c.map(n => [piano(hz(n), .5), .25])); pon(m, ch, t + b * .66, .5); } if (bt % 4 === 0) pon(m, kick(.5), t); if (V1 && bt % 8 === 6) pon(m, piano(hz(c[3] + 12), .9), t, .3); } break;
    case 'epico': for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); if (bt % 2 === 0) pon(m, taiko(), t, .8); if (bt % 8 === 7 || (V1 && bt % 4 === 3)) pon(m, taiko(), t + b * .5, .5); for (let j = 0; j < 2; j++) pon(m, piano(hz(c[(bt * 2 + j) % 3] + 12), .9), t + j * b / 2, .22); if (bt % 8 === 0) pon(m, pad(c.map(hz), 8 * b), t, .35); } break;
    case 'marcha': for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); if (bt % 2 === 0) pon(m, kick(.8), t); pon(m, snare(bt), t + (bt % 2 ? b / 2 : 0), .5); if (bt % 4 === 3) for (let k = 0; k < 6; k++) pon(m, snare(bt * 7 + k), t + k * b / 6, .25); if (bt % 4 === 0 || bt % 4 === 2) pon(m, mezclar(...c.map(n => [metal_(hz(n), .3), .5])), t, .6); pon(m, ks(hz(c[0] - 24), .4, .1, bt), t, .6); } break;
    case 'country': for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt), raiz = c[0] - 24 + (bt % 4 === 2 ? 7 : 0); if (bt % 2 === 0) { pon(m, ks(hz(raiz), .4, .2, bt), t, .9); pon(m, kick(.6), t); } else { pon(m, mezclar(...c.map(n => [ks(hz(n), .25, .6, bt + n), .4])), t, .8); pon(m, snare(bt), t, .25); } for (let j = 0; j < 4; j++) pon(m, ks(hz(c[(j + bt) % 3] + 12), .3, .8, bt * 4 + j), t + j * b / 4, .22); } break;
    case 'funk': { const pat = V1 ? [0, .5, 1.5, 2.25, 2.75, 3.5] : [0, .75, 1.5, 2, 2.75, 3.25]; for (let bar = 0; bar < nb / 4 + 1; bar++) { const t0 = bar * 4 * b, c = AC[bar % AC.length]; for (const q of pat) pon(m, slap(hz(c[0] - 24 + ((q === 1.5 || q === 3.25) ? 12 : 0))), t0 + q * b, .6); for (let bt = 0; bt < 4; bt++) { if (bt % 2 === 0) pon(m, kick(.8), t0 + bt * b); else pon(m, snare(bar * 4 + bt), t0 + bt * b, .55); for (let j = 0; j < 4; j++) pon(m, hat(bar * 16 + bt * 4 + j, .03), t0 + (bt + j / 4) * b, .15); pon(m, mezclar(...c.map(n => [clav(hz(n + 12)), .5])), t0 + (bt + .5) * b, .5); } } break; }
    case 'selva': { const pent = [57, 60, 62, 64, 67, 69, 72]; for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); pon(m, tom(bt % 2 ? 98 : 73, .45), t, .7); if (bt % 4 === 3) pon(m, tom(147, .3), t + b * .5, .35); for (let j = 0; j < 4; j++) pon(m, shaker(bt * 4 + j), t + j * b / 4, .5); if (bt % 8 === 0) pon(m, pad([hz(c[0] - 12), hz(c[0])], 8 * b), t, .4); if (bt % 4 === 1) pon(m, flauta(hz(pent[Math.floor((r() * .5 + .5) * pent.length) % pent.length]), b * 1.8), t, .22); } break; }
    case 'tecno': for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); pon(m, kick(1.1, 45), t, .9); pon(m, ohat(bt), t + b / 2, .55); for (let j = 0; j < 4; j++) pon(m, hat(bt * 4 + j, .03), t + j * b / 4, .12 + (j % 2) * .06); if (bt % 2 === 1) pon(m, clap(bt), t, .6); pon(m, bassSaw(hz(c[0] - 24), b * .45), t + b / 2, .7); if (bt % 2 === 0 || V1) pon(m, stab(c.map(n => hz(n + 12)), b * .4), t + (V1 ? b * .75 : 0), .45); if (V1) for (let j = 0; j < 4; j++) pon(m, env(lp(sawO(hz(c[j % 3] + 24), b / 4, .02), .2), .002, .05), t + j * b / 4, .12); } break;
    case 'lofi': { const sw = b * .58; for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); if (bt % 4 === 0 || bt % 4 === 2.5) pon(m, kick(.8, 50), t, .8); if (bt % 4 === 1 && V1) pon(m, kick(.5, 50), t + sw, .6); if (bt % 2 === 1) pon(m, lp(snare(bt), .4), t, .45); pon(m, hat(bt, .05), t, .14); pon(m, hat(bt + 9, .04), t + sw, .1); if (bt % 4 === 0) pon(m, lp(mezclar(...c.map(n => [rhodes(hz(n), 4 * b), .22])), .25), t, .8); if (bt % 4 === 0 || bt % 4 === 3) pon(m, env(gen(b * .9, x => Math.sin(2 * Math.PI * hz(c[0] - 24) * x) * Math.exp(-x * 2)), .01, .1), t, .6); } pon(m, crackle(dur, seed), 0, 1); break; }
    case 'trap': { const hb = b; for (let bt = 0; bt < nb; bt++) { const t = bt * hb, c = ac(bt); if (bt % 8 === 0 || bt % 8 === 3 || (V1 && bt % 8 === 6)) pon(m, subBass(hz(c[0] - 24), hb * 1.6, bt % 8 === 3 ? .5 : 0), t, .7); if (bt % 8 === 0) pon(m, kick(1, 50), t); if (bt % 4 === 2) pon(m, clap(bt), t, .65); const roll = bt % 4 === 3 ? 6 : 2; for (let j = 0; j < roll; j++) pon(m, hat(bt * 8 + j, .03), t + j * hb / roll, .16); if (bt % 2 === 0) pon(m, bell(hz(c[(bt / 2) % 3] + 24), .8), t + (bt % 4 === 2 ? hb / 2 : 0), .2); if (bt % 16 === 0) pon(m, pad(c.map(hz), 16 * hb), t, .22); } break; }
    case 'inspirador': for (let bt = 0; bt < nb; bt++) { const t = bt * b, c = ac(bt); for (let j = 0; j < 2; j++) pon(m, piano(hz(c[(bt * 2 + j) % c.length] + 12), .8), t + j * b / 2, .26); if (bt % 2 === 0) pon(m, kick(.6), t); if (bt % 2 === 1 && (V1 || bt % 8 > 3)) pon(m, clap(bt), t, .35); pon(m, hat(bt, .04), t + b / 2, .14); if (bt % 8 === 0) pon(m, pad(c.map(hz), 8 * b), t, .3); if (bt % 4 === 0) pon(m, ks(hz(c[0] - 24), b * 3, .15, bt), t, .7); } break;
  }
  let mx = 1e-9; for (let i = 0; i < m.length; i++) mx = Math.max(mx, Math.abs(m[i]));
  const k = .5 / mx; for (let i = 0; i < m.length; i++) m[i] *= k;
  return m;
}

// ---------------- efectos ----------------
export const SFX = {
  whoosh: (seed = 3) => { const r = ruido(N(.45), seed), o = new Float32Array(r.length); let y = 0; for (let i = 0; i < r.length; i++) { const u = i / r.length; const c = .03 + .25 * u; y += c * (r[i] - y); o[i] = y * Math.pow(Math.sin(Math.PI * u), 2) * 1.6; } return o; },
  swipe: (seed = 5) => { const n = hp(ruido(N(.18), seed), .2); return gen(.18, (x, i) => n[i] * Math.pow(Math.sin(Math.PI * x / .18), 2) * .9); },
  flash: () => { const n = hp(ruido(N(.5), 8), .5); return gen(.5, (x, i) => n[i] * Math.exp(-x * 60) * .8 + Math.sin(2 * Math.PI * 1760 * x) * Math.exp(-x * 8) * .25); },
  glitch: (seed = 6) => { const r = rng(seed), f = 300 + 900 * (r() * .5 + .5); const a = gen(.22, x => { const s = Math.sign(Math.sin(2 * Math.PI * f * x)) * .3; return Math.round(s * 4) / 4 * (r() > -.4 ? 1 : 0); }); return lp(a, .35); },
  riser: (d = 1.2) => { const n = lp(ruido(N(d), 5), .15); let ph = 0; return gen(d, (x, i) => { const f = 200 + 1800 * Math.pow(x / d, 2); ph += f / SR; return (n[i] * .7 + Math.sin(2 * Math.PI * ph) * .15) * Math.pow(x / d, 2); }); },
  impacto: (v = 0) => { const sub = gen(1.2, x => Math.sin(2 * Math.PI * (40 * x + 60 / 8 * (1 - Math.exp(-x * 8)))) * Math.exp(-x * 3)); if (v === 1) return mezclar([sub, 1.2], [snare(11), 1.2]); if (v === 2) return mezclar([sub, 1.3], [taiko(), 1]); const n = lp(ruido(sub.length, 9), .1); return mezclar([sub, 1.2], [n.map((s, i) => s * Math.exp(-i / SR * 5)), 1.5]); },
  pop: (p = 900) => gen(.09, x => Math.sin(2 * Math.PI * (p - 600 * x / .09 / 2) * x) * Math.exp(-x * 40) * .5),
  boing: () => gen(.5, x => Math.sin(2 * Math.PI * (180 + 120 * Math.sin(x * 40) * Math.exp(-x * 4)) * x) * Math.exp(-x * 5) * .6),
  ding: () => gen(1, x => (Math.sin(2 * Math.PI * 1318 * x) + .5 * Math.sin(2 * Math.PI * 2637 * x)) * Math.exp(-x * 4) * .35),
  caja: () => mezclar([gen(.08, x => Math.sin(2 * Math.PI * 2400 * x) * Math.exp(-x * 50) * .5), 1], [gen(.9, x => x < .1 ? 0 : (Math.sin(2 * Math.PI * 2093 * x) + .6 * Math.sin(2 * Math.PI * 3136 * x)) * Math.exp(-(x - .1) * 5) * .35), 1]),
  tic: (p = 1500) => gen(.03, x => Math.sin(2 * Math.PI * p * x) * Math.exp(-x * 160) * .5),
  hoja: (seed = 2) => { const n = hp(ruido(N(.16), seed), .35); return gen(.16, (x, i) => n[i] * Math.sin(Math.PI * x / .16) * .5); },
  tecla: (seed = 4) => { const n = hp(ruido(N(.025), seed), .5); return gen(.025, (x, i) => n[i] * Math.exp(-x * 200) * .5); },
  notif: () => mezclar([gen(.4, x => Math.sin(2 * Math.PI * 1568 * x) * Math.exp(-x * 9) * .35), 1], [gen(.5, x => x < .09 ? 0 : Math.sin(2 * Math.PI * 2093 * x) * Math.exp(-(x - .09) * 8) * .35), 1]),
  ovacion: (seed = 3) => { const n = ruido(N(2.2), seed); const b = lp(hp(n, .05), .25); return gen(2.2, (x, i) => b[i] * Math.min(1, x * 4) * Math.exp(-Math.max(0, x - 1) * 2) * (1 + .3 * Math.sin(x * 37)) * 1.3); },
  boom: () => { const sub = gen(2, x => Math.sin(2 * Math.PI * (32 * x + 50 / 5 * (1 - Math.exp(-x * 5)))) * Math.exp(-x * 2)); const n = lp(ruido(sub.length, 13), .06); return mezclar([sub, 1.3], [n.map((s, i) => s * Math.exp(-i / SR * 1.8) * 2.4), 1]); },
};
export const TRANSICIONES = ['zoom', 'barrido', 'destello', 'glitch'];
const SFX_TR = [(k) => SFX.whoosh(k), (k) => SFX.swipe(k), () => SFX.flash(), (k) => SFX.glitch(k)];

// eventos sonoros del plan
export function eventosSonido(plan, TT) {
  const T = TT.planos || TT; const ev = []; const P = plan.planos; const ult = P.length - 1; const id = plan.estilo_musica;
  const impV = { misterio: 1, epico: 2, marcha: 0, country: 0, funk: 1, selva: 2, tecno: 0, lofi: 1, trap: 0, inspirador: 2 }[id] ?? 0;
  const popB = { misterio: 1100, epico: 700, marcha: 900, country: 1300, funk: 1000, selva: 800, tecno: 1200, lofi: 850, trap: 1000, inspirador: 950 }[id] ?? 900;
  const cache = new Map(); const S = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  P.forEach((pl, k) => {
    const t0 = T[k].ini, d = T[k].fin - T[k].ini;
    if (k > 0) { const tr = T[k].transicion; if (tr >= 0) ev.push({ t: t0 - (tr === 0 ? .25 : .08), buf: S('tr' + tr + (k % 5), () => SFX_TR[tr](k % 5 + 1)), g: .45 }); }
    if (pl.rotulo && k > 0) ev.push({ t: t0 + .1, buf: S('pop' + (k % 3), () => SFX.pop(popB + (k % 3) * 150)), g: .5 });
    if (pl.efecto === 'impacto' && k > 0) ev.push({ t: t0 + .05, buf: S('imp', () => SFX.impacto(impV)), g: .55 });
    if (pl.efecto === 'riser' && k > 0) ev.push({ t: t0 - 1.2, buf: S('riser', () => SFX.riser()), g: .35 });
    const e = pl.escena, p = pl.params || {};
    if (e === 'cifra') { const tc = Math.max(.6, Math.min(d * .68, 2.4)); for (let i = 0; i < 12; i++) { const q = 1 - Math.pow(1 - i / 12, 1 / 3); ev.push({ t: t0 + q * tc, buf: S('tic' + (i % 4), () => SFX.tic(1300 + (i % 4) * 120)), g: .3 }); } ev.push({ t: t0 + tc, buf: S('ding', SFX.ding), g: .45 }); }
    if (e === 'explosion') ev.push({ t: t0 + .1, buf: S('boom', SFX.boom), g: .6 });
    if (e === 'objeto' && /dinero|billete|moneda/.test(String(p.objeto))) ev.push({ t: t0 + .3, buf: S('caja', SFX.caja), g: .45 });
    if (e === 'objeto' && k % 3 === 1) ev.push({ t: t0 + .2, buf: S('ding', SFX.ding), g: .25 });
    if (e === 'calendario') for (let i = 0; i < 10; i++) ev.push({ t: t0 + .25 + (d * .7 - .25) * Math.pow(i / 10, .7), buf: S('hoja' + (i % 3), () => SFX.hoja(i % 3 + 1)), g: .35 });
    if (e === 'pantalla') { if (/notif/.test(p.app)) for (let i = 0; i < 3; i++) ev.push({ t: t0 + .3 + i * d * .25, buf: S('notif', SFX.notif), g: .35 }); else for (let i = 0; i < Math.floor(d * 9); i++) ev.push({ t: t0 + .3 + i / 9 + (i % 3) * .013, buf: S('tecla' + (i % 4), () => SFX.tecla(i % 4 + 1)), g: .25 }); }
    if (e === 'multitud' || (e === 'personaje' && /celebrar/.test(JSON.stringify(p.accion || '')))) ev.push({ t: t0 + .1, buf: S('ova', () => SFX.ovacion(k)), g: .3 });
    if (e === 'personaje' && /saltar/.test(JSON.stringify(p.accion || '')) && id === 'country') ev.push({ t: t0 + .3, buf: S('boing', SFX.boing), g: .3 });
    if (e === 'mapa') ev.push({ t: t0 + 1.0, buf: S('pop0', () => SFX.pop(popB)), g: .5 });
    if (e === 'comparacion') ev.push({ t: t0 + .8, buf: S('imp1', () => SFX.impacto(1)), g: .3 });
    if (e === 'grafico') ev.push({ t: t0 + .1, buf: S('riser08', () => SFX.riser(.8)), g: .2 });
  });
  return ev.filter(e => e.t > -2).sort((a, b) => a.t - b.t);
}

// ---------------- voz: normalización + envolvente para ducking ----------------
export function analizarVoz(voz) {
  if (!voz) return null;
  const ch = voz.getChannelData(0), sr = voz.sampleRate, paso = Math.round(sr / 100);
  const n = Math.ceil(ch.length / paso), rms = new Float32Array(n); let pico = 0, sumA = 0, cntA = 0;
  for (let k = 0; k < n; k++) { let s = 0; const a = k * paso, b = Math.min(ch.length, a + paso); for (let i = a; i < b; i++) { s += ch[i] * ch[i]; pico = Math.max(pico, Math.abs(ch[i])); } rms[k] = Math.sqrt(s / Math.max(1, b - a)); }
  const mx = rms.reduce((a, b) => Math.max(a, b), 1e-6); const umbral = Math.max(.008, mx * .08);
  for (let k = 0; k < n; k++) if (rms[k] > umbral) { sumA += rms[k] * rms[k]; cntA++; }
  const rmsAct = Math.sqrt(sumA / Math.max(1, cntA)) || 1e-3;
  // habla: ataque 30 ms, liberación 300 ms
  const g = new Float32Array(n); let e = 0;
  for (let k = 0; k < n; k++) { const on = rms[k] > umbral ? 1 : 0; e += (on > e ? .6 : .045) * (on - e); g[k] = e; }
  // adelanto 40 ms para que la música baje justo antes de la sílaba
  const d = new Float32Array(n); for (let k = 0; k < n; k++) d[k] = g[Math.min(n - 1, k + 4)];
  const ganancia = Math.min(8, .16 / rmsAct, .95 / Math.max(pico, 1e-3));
  return { habla: d, ganancia, dur: voz.duration };
}

// ---------------- música para toda la duración ----------------
const LARGO = 150; // s: por encima se encadenan secciones
export function prepararMusica(estilo, dur, { loop = true, seed = 1 } = {}) {
  if (estilo === 'ninguna') return null;
  const E = estiloMusica(estilo), b = 60 / E.bpm;
  const rmsDe = (a) => { let s = 0, c = 0; for (let i = 0; i < a.length; i += 7) { s += a[i] * a[i]; c++; } return Math.sqrt(s / Math.max(1, c)) || 1e-3; };
  if (dur <= LARGO) {
    const X = 2.0, m = sintetizarMusica(estilo, dur + X + .5, { seed });
    const L = N(dur), XN = N(X);
    if (loop) for (let i = 0; i < XN && L + i < m.length; i++) { const fo = Math.pow(Math.cos(i / XN * Math.PI / 2), 2); m[i] = m[i] * (1 - fo) + m[L + i] * fo; }
    return { tipo: 'entera', datos: m.subarray(0, L), rms: rmsDe(m.subarray(0, L)) };
  }
  const comp = 16 * 4 * b; // 16 compases de 4/4
  const A = sintetizarMusica(estilo, comp + 2, { variante: 0, seed }), Bv = sintetizarMusica(estilo, comp + 2, { variante: 1, seed: seed + 1 });
  const orden = 'AABABBAB'; const secciones = []; for (let t = 0, i = 0; t < dur; t += comp, i++) secciones.push({ t, d: orden[i % orden.length] === 'A' ? A : Bv });
  return { tipo: 'secciones', comp, secciones, rms: (rmsDe(A) + rmsDe(Bv)) / 2 };
}

// ---------------- grafo en vivo (grabación y vista previa) ----------------
// crea el mezclador sobre un AudioContext; programa de forma perezosa (memoria plana en vídeos largos)
export function crearMezclador(ctx, { voz = null, vozInfo = null, musica = null, eventos = [], dur, conVoz = !!voz, salida = null, altavoz = false, ganancia = 1 }) {
  const master = ctx.createGain(); master.gain.value = .95 * ganancia;
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
  const fin = ctx.createGain(); fin.gain.value = .65; // margen de pico real (≤ −1,5 dBTP tras el códec)
  master.connect(lim); lim.connect(fin);
  if (salida) fin.connect(salida);
  if (altavoz || !salida) fin.connect(ctx.destination);
  // reverberación ligera para música y efectos
  const conv = ctx.createConvolver(); { const n = Math.round(ctx.sampleRate * 1.6), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); const r = rng(c + 3); for (let i = 0; i < n; i++) d[i] = r() * Math.pow(1 - i / n, 3.2); } conv.buffer = ir; }
  const rev = ctx.createGain(); rev.gain.value = .12; rev.connect(conv); conv.connect(master);
  const busM = ctx.createGain(), duck = ctx.createGain(), busFx = ctx.createGain(), busV = ctx.createGain();
  // niveles: música claramente por debajo de la voz
  const objetivoM = conVoz ? .055 : .16; busM.gain.value = musica ? objetivoM / musica.rms * .5 : 0;
  busFx.gain.value = conVoz ? .8 : 1; busV.gain.value = vozInfo ? vozInfo.ganancia : 1;
  busM.connect(duck); duck.connect(master); duck.connect(rev); busFx.connect(master); busFx.connect(rev); busV.connect(master);
  const vivos = new Set(); let t0ctx = 0, offset = 0, idxEv = 0, idxSec = 0, duckHasta = 0, activo = false;
  const bufDe = (arr) => { const b = ctx.createBuffer(1, arr.length, SR); b.copyToChannel(arr, 0); return b; };
  const bufCache = new WeakMap(); const bufArr = (a) => { if (!bufCache.has(a)) bufCache.set(a, bufDe(a)); return bufCache.get(a); };
  const lanzar = (buffer, dest, cuando, desde = 0, g = 1) => {
    const s = ctx.createBufferSource(); s.buffer = buffer; let n = s;
    if (g !== 1) { const gg = ctx.createGain(); gg.gain.value = g; s.connect(gg); n = gg; }
    n.connect(dest); s.start(Math.max(ctx.currentTime, cuando), Math.max(0, desde)); vivos.add(s); s.onended = () => vivos.delete(s); return s;
  };
  const aCtx = (tv) => t0ctx + (tv - offset);
  function iniciar(desde = 0, cuando = ctx.currentTime + .08) {
    parar(); activo = true; offset = desde; t0ctx = cuando; idxEv = 0; idxSec = 0; duckHasta = desde;
    while (idxEv < eventos.length && eventos[idxEv].t < desde) idxEv++;
    if (voz && desde < voz.duration) lanzar(voz, busV, cuando, desde);
    if (musica?.tipo === 'entera') { const mb = bufArr(musica.datos); if (desde < mb.duration) lanzar(mb, busM, cuando, desde); }
    if (musica?.tipo === 'secciones') { while (idxSec < musica.secciones.length && musica.secciones[idxSec].t + musica.comp <= desde) idxSec++; }
    duck.gain.cancelScheduledValues(0); duck.gain.setValueAtTime(1 - .78 * habla(desde), cuando);
    bombear(desde);
    return t0ctx;
  }
  function habla(tv) { if (!vozInfo) return 0; const k = Math.floor(tv * 100); return vozInfo.habla[Math.max(0, Math.min(vozInfo.habla.length - 1, k))] || 0; }
  // llamar en cada fotograma con el tiempo de vídeo actual
  function bombear(tv) {
    if (!activo) return;
    const hasta = tv + 2.5;
    while (idxEv < eventos.length && eventos[idxEv].t < hasta) { const e = eventos[idxEv++]; const b = bufArr(e.buf); const c = aCtx(e.t), tarde = ctx.currentTime - c; if (tarde <= 0) lanzar(b, busFx, c, 0, e.g); else if (tarde < b.duration) lanzar(b, busFx, ctx.currentTime, tarde, e.g); }
    if (musica?.tipo === 'secciones') while (idxSec < musica.secciones.length && musica.secciones[idxSec].t < hasta) { const s = musica.secciones[idxSec++]; const b = bufArr(s.d); const c = aCtx(s.t), tarde = ctx.currentTime - c; if (tarde <= 0) lanzar(b, busM, c, 0); else if (tarde < b.duration) lanzar(b, busM, ctx.currentTime, tarde); }
    if (vozInfo) { const fin = Math.min(hasta, dur + .5); for (let t = Math.max(duckHasta, tv); t < fin; t += .03) { const c = aCtx(t); if (c > ctx.currentTime) duck.gain.linearRampToValueAtTime(1 - .78 * habla(t), c); } duckHasta = Math.max(duckHasta, fin); }
  }
  function parar() { activo = false; for (const s of vivos) { try { s.stop(); } catch (e) { } } vivos.clear(); try { duck.gain.cancelScheduledValues(0); } catch (e) { } }
  function tiempo() { return ctx.currentTime - t0ctx + offset; }
  function desconectar() { parar(); try { fin.disconnect(); lim.disconnect(); master.disconnect(); } catch (e) { } }
  return { iniciar, bombear, parar, tiempo, desconectar, master };
}
