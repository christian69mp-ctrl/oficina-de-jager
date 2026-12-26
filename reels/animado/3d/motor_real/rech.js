// Grabador con reloj virtual dentro del motor real (oficina + fábrica).
// uso: node rec.js <guion.js> <salida.mp4> <dur> [fps] [desde] [hasta]
// guion.js se ejecuta en la página y define window.GUION = { preparar: async (O) => {}, tick: (O, T, dt) => {} }
const { chromium } = require('playwright'); const fs = require('fs'); const { spawn } = require('child_process');
const [,, guion, out, dur, fps = '30', desde = '0', hasta] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  p.on('console', m => { const t = m.text(); if (/GUION|rror/.test(t) && !/ERR_TUNNEL|403|favicon/.test(t)) console.log('LOG', t.slice(0, 200)); });
  await p.addInitScript(() => {
    localStorage.setItem('fab.recorrido', '1');
    let virt = false, vt = 0; const rn = performance.now.bind(performance); const rRaf = window.requestAnimationFrame.bind(window); let q = [];
    performance.now = () => virt ? vt : rn();
    window.requestAnimationFrame = cb => { if (!virt) return rRaf(cb); q.push(cb); return q.length; };
    // temporizadores virtuales: con el reloj virtual, setTimeout/setInterval también cuentan tiempo de vídeo
    const rST = window.setTimeout.bind(window), rCT = window.clearTimeout.bind(window), rSI = window.setInterval.bind(window), rCI = window.clearInterval.bind(window);
    let tms = [], tid = 1e7;
    window.setTimeout = (f, ms = 0, ...a) => { if (!virt) return rST(f, ms, ...a); const id = ++tid; tms.push({ id, at: vt + (+ms || 0), f, a }); return id; };
    window.setInterval = (f, ms = 0, ...a) => { if (!virt) return rSI(f, ms, ...a); const id = ++tid; tms.push({ id, at: vt + Math.max(16, +ms || 0), f, a, cada: Math.max(16, +ms || 0) }); return id; };
    window.clearTimeout = id => { if (id > 1e7) tms = tms.filter(x => x.id !== id); else rCT(id); };
    window.clearInterval = id => { if (id > 1e7) tms = tms.filter(x => x.id !== id); else rCI(id); };
    window.__virt = { on() { vt = rn(); virt = true; }, get t() { return vt; },
      paso(dt) { vt += dt * 1000;
        for (let k = 0; k < 50; k++) { const due = tms.filter(x => x.at <= vt).sort((a, b) => a.at - b.at); if (!due.length) break;
          for (const x of due) { if (x.cada) x.at += x.cada; else tms = tms.filter(y => y !== x); try { typeof x.f === 'function' && x.f(...x.a); } catch (e) { console.log('timer error', e.message); } } }
        const c = q; q = []; for (const f of c) { try { f(vt); } catch (e) { console.log('rAF error', e.message); } } } };
  });
  await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\//, r => { const u = r.request().url().split('three@0.160.0/')[1].split('?')[0]; const f = '/tmp/claude-0/s/057954182303/scratchpad/fab/node_modules/three/' + u; if (require('fs').existsSync(f)) r.fulfill({ path: f, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } }); else r.abort(); });
  await p.goto('http://localhost:8765/index.html?hora=' + (process.env.HORA || '12'));
  await p.waitForFunction(() => window.OFI?.fabrica && window.__antiParpadeo != null, null, { timeout: 240000 });
  await p.waitForTimeout(+(process.env.ESPERA || 20000));   // que terminen de llegar personajes y salas
  await p.addScriptTag({ path: __dirname + '/comun.js' }); await p.addScriptTag({ path: __dirname + '/almacen_demo.js' }); await p.addScriptTag({ path: guion });
  await p.evaluate(async () => {
    const O = window.OFI; document.body.classList.add('grabando');
    O.formatoGrabacion('horizontal');
    window.__frame = null; O.trasRender = cv => { if (window.__quiero) { window.__frame = cv.toDataURL('image/jpeg', 0.93); window.__quiero = false; } };
    await window.GUION.preparar(O);
    window.__virt.on();
  });
  const F = +fps, N = Math.round(+dur * F), n0 = Math.round(+desde * F), n1 = hasta ? Math.round(+hasta * F) : N;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(F), '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out]);
  const t0 = Date.now();
  // avanzar sin capturar hasta «desde» (para renders por trozos)
  for (let n = 0; n < n1; n++) {
    const cap = n >= n0;
    const d = await p.evaluate(([T, dt, cap]) => { window.GUION.tick(window.OFI, T, dt); window.__quiero = cap; window.__virt.paso(dt); const f = window.__frame; window.__frame = null; return f; }, [n / F, 1 / F, cap]);
    if (cap) { if (!d) { console.log('sin fotograma', n); continue; } ff.stdin.write(Buffer.from(d.split(',')[1], 'base64')); }
    if (n % 30 === 0) console.log(n, '/', n1, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('LISTO', out);
})();
