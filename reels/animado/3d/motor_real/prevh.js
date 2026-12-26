// Vista previa rápida: un fotograma a mitad de cada plano (avanza el reloj virtual a saltos)
const { chromium } = require('playwright');
const [,, guion, tag, tiempos] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { const t = m.text(); if (/GUION|rror/.test(t) && !/ERR_TUNNEL|403/.test(t)) console.log('LOG', t.slice(0, 20000)); });
  const src = require('fs').readFileSync(__dirname + '/rec.js', 'utf8'); const ini = src.slice(src.indexOf('await p.addInitScript(() => {') + 'await p.addInitScript('.length, src.indexOf('});\n  await p.goto') + 1);
  await p.addInitScript(eval('(' + ini + ')'));
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\//, r => { const u = r.request().url().split('three@0.160.0/')[1].split('?')[0]; const f = '/tmp/claude-0/s/057954182303/scratchpad/fab/node_modules/three/' + u; if (require('fs').existsSync(f)) r.fulfill({ path: f, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } }); else r.abort(); });
  await p.goto('http://localhost:8765/index.html?hora=' + (process.env.HORA || '12'));
  await p.waitForFunction(() => window.OFI?.fabrica && window.__antiParpadeo != null, null, { timeout: 240000 }); await p.waitForTimeout(15000);
  for (const f of ['comun.js', 'almacen_demo.js']) await p.addScriptTag({ path: __dirname + '/' + f }); await p.addScriptTag({ path: guion });
  await p.evaluate(async () => { const O = window.OFI; O.formatoGrabacion('horizontal'); O.trasRender = cv => { if (window.__quiero) { window.__frame = cv.toDataURL('image/jpeg', 0.85); window.__quiero = false; } }; await window.GUION.preparar(O); window.__virt.on(); });
  const ts = tiempos.split(',').map(Number); let T = 0; const fs = require('fs'); fs.mkdirSync(__dirname + '/prev', { recursive: true });
  for (const tt of ts) {
    while (T < tt - 0.2) { const dt = Math.min(0.25, tt - 0.2 - T); await p.evaluate(([T, dt]) => { window.GUION.tick(window.OFI, T); window.__virt.paso(dt); }, [T, dt]); T += dt; }
    while (T < tt) { await p.evaluate(([T]) => { window.GUION.tick(window.OFI, T); window.__virt.paso(1 / 30); }, [T]); T += 1 / 30; }
    const d = await p.evaluate(([T]) => { window.GUION.tick(window.OFI, T); window.__quiero = true; window.__virt.paso(1 / 30); return window.__frame; }, [T]); T += 1 / 30;
    if (d) fs.writeFileSync(`${__dirname}/prev/${tag}_${tt.toFixed(1)}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log('ok');
})();
