// Foto de perfil del avatar (1080×1080). Uso: node reels/avatar/foto.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), PL = path.join(__dirname, '..', 'plato');
const VAR = [
  { id: 'nyx', nivel: 'p1', at: [0, 0, 1.4], cam: [0.95, 1.72, 3.35], tg: [0.05, 1.42, 1.4], fov: 30 },
  { id: 'nyx_frente', nivel: 'p1', at: [0, 0, 1.4], cam: [0.35, 1.68, 3.5], tg: [0.0, 1.42, 1.4], fov: 30 },
  { id: 'youtube', nivel: 'p1', at: [12, 0, 0.6], cam: [12.9, 1.72, 2.55], tg: [12.05, 1.42, 0.6], fov: 30 },
]
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'application/javascript' : 'image/png' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 540, height: 540 }, deviceScaleFactor: 2 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript({ path: path.join(PL, 'vtime.js') });
  if (process.env.THREE_LOCAL) await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: path.join(process.env.THREE_LOCAL, m[1]), contentType: 'application/javascript' }); });
  await p.route(/fonts\.(googleapis|gstatic)|workers\.dev/, r => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/plato.html`); await p.waitForFunction(() => window.__r, null, { timeout: 120000 });
  await p.addScriptTag({ path: path.join(PL, 'ctl.js') }); await p.evaluate(() => document.fonts.load('900 80px "Inter Display"'));
  await p.addScriptTag({ path: path.join(__dirname, 'avatar.js') });
  await p.evaluate(() => { window.__sinTags = true; __P.work(Object.keys(__r.agents)); for (let i = 0; i < 30; i++) __step(33); });
  for (const v of VAR) {
    const d = await p.evaluate(v => {
      __P.nivel(v.nivel); __AVATAR.pos.set(...v.at); __P.cam(v.cam, v.tg, v.fov);
      for (const id in __r.agents) { const a = __r.agents[id]; a.hidden = a.pos.distanceTo(__AVATAR.pos) < 2.2; }
      for (let i = 0; i < 4; i++) { __AVATAR.pose(1.2 + i * .033); __P.frame(33, 1); }
      return document.querySelector('#viewport canvas').toDataURL('image/png');
    }, v);
    fs.writeFileSync(path.join(__dirname, `foto-${v.id}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log('ok', v.id);
  }
  console.log(errs.slice(0, 5).join('\n') || 'sin errores'); await b.close(); srv.close();
});
