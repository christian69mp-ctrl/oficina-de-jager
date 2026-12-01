(() => {
  let vt = 0; const RD = Date;
  const D0 = new RD(2026, 10, 20, 22, 30, 0).getTime();
  class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(D0 + vt); } static now() { return D0 + vt; } }
  window.Date = FD;
  performance.now = () => vt;
  let q = [], id = 0;
  window.requestAnimationFrame = cb => { q.push(cb); return ++id; };
  window.cancelAnimationFrame = () => {};
  window.__step = ms => { vt += ms; const c = q; q = []; for (const f of c) { try { f(vt); } catch (e) { console.error('raf', e && e.stack || e); } } };
  window.__vt = () => vt;
})();
