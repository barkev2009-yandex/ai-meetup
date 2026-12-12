/* Слайд «Welcome to Unicraft!»: SVG-ковёр, разворачивающийся из рулона.
   Рисуется кодом в #rug-svg. Снаружи нужен только window.UnicraftRug.play()
   (вызывается из render() презентации при появлении слайда).
   Цвета намеренно приглушены, чтобы не резать глаз на тёмном фоне. */
(function () {
  const svg = document.getElementById('rug-svg');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  let P = svg;
  function mk(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || P).appendChild(e);
    return e;
  }

  const RED = '#6a2428', RED2 = '#5a1d22', CREAM = '#7a705a', NAVY = '#1d2740',
        OLIVE = '#56603f', GOLD = '#a98c3e', LIGHT = '#9a8d70',
        BLUE = '#3f5f8f', CLAY = '#a8664f', TEAL = '#3b7566';
  const X0 = 40, Y0 = 22, W = 560, H = 300, X1 = X0 + W, Y1 = Y0 + H;
  const cx = X0 + W / 2, cy = Y0 + H / 2;

  function oct(x, y, A, B, c) {
    return 'M' + (x - A + c) + ' ' + (y - B) + 'H' + (x + A - c) + 'L' + (x + A) + ' ' + (y - B + c) +
      'V' + (y + B - c) + 'L' + (x + A - c) + ' ' + (y + B) + 'H' + (x - A + c) + 'L' + (x - A) + ' ' + (y + B - c) +
      'V' + (y - B + c) + 'Z';
  }
  function star(x, y, r, col, cls, delay) {
    const g = mk('g', { 'class': cls || '', style: delay ? 'animation-delay:-' + delay + 's' : '' });
    mk('rect', { x: x - r * .7, y: y - r * .7, width: r * 1.4, height: r * 1.4, fill: col }, g);
    mk('rect', { x: x - r * .7, y: y - r * .7, width: r * 1.4, height: r * 1.4, fill: col,
      transform: 'rotate(45 ' + x + ' ' + y + ')' }, g);
    return g;
  }
  function ast(x, y, r, delay) {
    const g = mk('g', { 'class': 'rug-tw', style: 'animation-delay:-' + delay + 's', stroke: LIGHT,
      'stroke-width': 1.6, 'stroke-linecap': 'round' });
    [0, 45, 90, 135].forEach(function (a) {
      const q = a * Math.PI / 180;
      mk('line', { x1: x - r * Math.cos(q), y1: y - r * Math.sin(q), x2: x + r * Math.cos(q), y2: y + r * Math.sin(q) }, g);
    });
  }
  function spoly(x, y, R, r, n) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }

  const defs = mk('defs', {});
  const gl = mk('linearGradient', { id: 'rug-gl', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  mk('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }, gl);
  mk('stop', { offset: .5, 'stop-color': '#fff', 'stop-opacity': .11 }, gl);
  mk('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, gl);
  const rl = mk('linearGradient', { id: 'rug-rl', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  [['0', '#240d11'], ['.3', '#7a3136'], ['.55', '#5a2227'], ['1', '#200b0f']].forEach(function (s) {
    mk('stop', { offset: s[0], 'stop-color': s[1] }, rl);
  });
  const lt = mk('pattern', { id: 'rug-lat', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, defs);
  mk('path', { d: 'M8 2L14 8L8 14L2 8Z', fill: 'none', stroke: GOLD, 'stroke-opacity': '.2' }, lt);
  mk('circle', { cx: 8, cy: 8, r: 1, fill: GOLD, 'fill-opacity': '.3' }, lt);
  const cl = mk('clipPath', { id: 'rug-cl' }, defs);
  mk('rect', { x: X0, y: Y0, width: W, height: H, rx: 4 }, cl);
  const oc = mk('clipPath', { id: 'rug-oc' }, defs);
  mk('path', { d: oct(cx, cy, 131, 73, 27) }, oc);
  const rv = mk('clipPath', { id: 'rug-rv' }, defs);
  const rvr = mk('rect', { x: X0 - 30, y: 0, width: 0, height: 344 }, rv);

  const RG = mk('g', { 'clip-path': 'url(#rug-rv)' });
  P = RG;

  // бахрома
  for (let i = 0; i <= 36; i++) {
    const y = Y0 + 8 + i * 8;
    mk('line', { x1: X0 - 2, y1: y, x2: X0 - 18 + (i % 3) * 2, y2: y + (i % 2 ? 2 : -2), stroke: LIGHT, 'stroke-opacity': '.5', 'stroke-width': 1.5 });
    mk('line', { x1: X1 + 2, y1: y, x2: X1 + 18 - (i % 3) * 2, y2: y + (i % 2 ? -2 : 2), stroke: LIGHT, 'stroke-opacity': '.5', 'stroke-width': 1.5 });
  }
  // основа, кайма, поле
  mk('rect', { x: X0, y: Y0, width: W, height: H, rx: 4, fill: NAVY });
  mk('path', { d: 'M' + (X0 + 5) + ' ' + (Y0 + 5) + 'H' + (X1 - 5) + 'V' + (Y1 - 5) + 'H' + (X0 + 5) + 'ZM' + (X0 + 39) + ' ' + (Y0 + 39) +
    'V' + (Y1 - 39) + 'H' + (X1 - 39) + 'V' + (Y0 + 39) + 'Z', 'fill-rule': 'evenodd', fill: CREAM });
  mk('rect', { x: X0 + 39, y: Y0 + 39, width: W - 78, height: H - 78, fill: RED });
  mk('rect', { x: X0 + 41, y: Y0 + 41, width: W - 82, height: H - 82, fill: 'none', stroke: NAVY, 'stroke-width': 3 });
  function saw(ax, ay, bx, by, vert) {
    let d = 'M' + ax + ' ' + ay;
    const n = Math.floor(Math.abs(vert ? by - ay : bx - ax) / 8), s = (vert ? by - ay : bx - ax) > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) * 8 * s;
      d += vert ? 'L' + (ax + (i % 2 ? 0 : (ax < X0 + 60 ? 6 : -6))) + ' ' + (ay + t)
                : 'L' + (ax + t) + ' ' + (ay + (i % 2 ? 0 : (ay < Y0 + 60 ? 6 : -6)));
    }
    mk('path', { d: d, fill: 'none', stroke: GOLD, 'stroke-width': 1.6 });
  }
  saw(X0 + 52, Y0 + 44, X1 - 52, Y0 + 44, false); saw(X0 + 52, Y1 - 44, X1 - 52, Y1 - 44, false);
  saw(X0 + 44, Y0 + 52, X0 + 44, Y1 - 52, true); saw(X1 - 44, Y0 + 52, X1 - 44, Y1 - 52, true);
  mk('rect', { x: X0 + 53, y: Y0 + 53, width: W - 106, height: H - 106, fill: RED2, stroke: NAVY, 'stroke-width': 2 });

  // бегущие огоньки по кайме
  const xl = X0 + 22, xr = X1 - 22, yt = Y0 + 22, yb = Y1 - 22;
  const Wd = xr - xl, Hd = yb - yt, tot = 2 * (Wd + Hd), N = Math.round(tot / 26), st = tot / N;
  for (let k = 0; k < N; k++) {
    const d = k * st; let x, y;
    if (d < Wd) { x = xl + d; y = yt; }
    else if (d < Wd + Hd) { x = xr; y = yt + d - Wd; }
    else if (d < 2 * Wd + Hd) { x = xr - (d - Wd - Hd); y = yb; }
    else { x = xl; y = yb - (d - 2 * Wd - Hd); }
    const dl = (k / N * 6).toFixed(2), m = k % 3; let g;
    if (m === 0) { g = star(x, y, 9, NAVY, 'rug-ch', dl); mk('circle', { cx: x, cy: y, r: 2.6, fill: RED }, g); }
    else if (m === 1) {
      g = mk('g', { 'class': 'rug-ch', style: 'animation-delay:-' + dl + 's' });
      mk('circle', { cx: x, cy: y, r: 7.5, fill: RED, stroke: NAVY, 'stroke-width': 1.5 }, g);
      mk('circle', { cx: x, cy: y, r: 2.4, fill: LIGHT }, g);
    } else {
      g = mk('g', { 'class': 'rug-ch', style: 'animation-delay:-' + dl + 's' });
      mk('path', { d: 'M' + x + ' ' + (y - 9) + 'L' + (x + 6) + ' ' + y + 'L' + x + ' ' + (y + 9) + 'L' + (x - 6) + ' ' + y + 'Z', fill: NAVY }, g);
      mk('rect', { x: x - 2, y: y - 2, width: 4, height: 4, fill: GOLD }, g);
    }
  }

  // поле: штриховка сверху и снизу
  const FX = X0 + 54, FY = Y0 + 54, FW = W - 108, FH = H - 108;
  function hatch(up) {
    const by = up ? FY + 3 : FY + FH - 15;
    mk('line', { x1: FX + 3, y1: by, x2: FX + FW - 3, y2: by, stroke: GOLD, 'stroke-width': 1.4 });
    mk('line', { x1: FX + 3, y1: by + 12, x2: FX + FW - 3, y2: by + 12, stroke: GOLD, 'stroke-width': 1.4 });
    for (let x = FX + 6; x < FX + FW - 10; x += 8)
      mk('line', { x1: x, y1: by + 11, x2: x + 8, y2: by + 1, stroke: LIGHT, 'stroke-width': 2, 'stroke-opacity': '.8' });
  }
  hatch(true); hatch(false);

  // боковые малые восьмиугольники с ёлочками
  [FX + 43, FX + FW - 43].forEach(function (sx, si) {
    for (let y = FY + 26; y < FY + FH - 24; y += 11) {
      if (Math.abs(y - cy) < 48) continue;
      mk('path', { d: 'M' + (sx - 24) + ' ' + y + 'L' + sx + ' ' + (y + 6) + 'L' + (sx + 24) + ' ' + y, fill: 'none',
        stroke: (Math.round(y / 11) % 2 ? GOLD : '#8a4a3a'), 'stroke-width': 2.2 });
    }
    mk('path', { d: oct(sx, cy, 30, 40, 11), 'class': 'rug-sh', fill: OLIVE, stroke: LIGHT, 'stroke-opacity': '.7', 'stroke-width': 1.5 });
    ast(sx, cy, 13, si * 1.3 + .4);
    ast(sx, cy - 56, 6, si * 1.1 + 2); ast(sx, cy + 56, 6, si * .9 + 3);
  });

  // центральный медальон
  mk('path', { d: oct(cx, cy, 140, 82, 32), fill: NAVY, stroke: LIGHT, 'stroke-opacity': '.65', 'stroke-width': 1.6 });
  mk('rect', { x: cx - 131, y: cy - 73, width: 262, height: 146, fill: 'url(#rug-lat)', 'clip-path': 'url(#rug-oc)' });
  let seed = 11;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pcs = [BLUE, TEAL, GOLD, CLAY], used = {};
  for (let q = 0; q < 26; q++) {
    const ix = Math.floor((cx - 118) / 16) + Math.floor(rnd() * 15), iy = Math.floor((cy - 62) / 16) + Math.floor(rnd() * 8);
    const px = ix * 16 + 8, py = iy * 16 + 8;
    if (Math.abs(px - cx) > 112 || Math.abs(py - cy) > 62 || used[ix + ',' + iy]) continue;
    used[ix + ',' + iy] = 1;
    mk('path', { d: 'M' + px + ' ' + (py - 6) + 'L' + (px + 6) + ' ' + py + 'L' + px + ' ' + (py + 6) + 'L' + (px - 6) + ' ' + py + 'Z',
      fill: pcs[Math.floor(rnd() * 4)], 'class': 'rug-px',
      style: 'animation-delay:-' + (rnd() * 5).toFixed(2) + 's;animation-duration:' + (3 + rnd() * 4).toFixed(1) + 's',
      'clip-path': 'url(#rug-oc)' });
  }
  mk('path', { d: spoly(cx, cy, 64, 38, 8), 'class': 'rug-ro', fill: CLAY, 'fill-opacity': '.1', stroke: GOLD, 'stroke-opacity': '.45', 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
  mk('path', { d: spoly(cx, cy, 44, 26, 8), 'class': 'rug-ro2', fill: BLUE, 'fill-opacity': '.12', stroke: LIGHT, 'stroke-opacity': '.4', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
  mk('circle', { cx: cx, cy: cy, r: 20, fill: 'none', stroke: GOLD, 'stroke-opacity': '.3', 'stroke-dasharray': '2 4' });
  mk('path', { d: oct(cx, cy, 131, 73, 27), 'class': 'rug-mb', fill: 'none', stroke: LIGHT, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-dasharray': '1 6', 'stroke-opacity': '.8' });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s, i) {
    const ax = cx + s[0] * 100, ay = cy + s[1] * 42;
    const u = [[0, 0], [28, 0], [28, 7], [21, 7], [21, 14], [14, 14], [14, 21], [7, 21], [7, 28], [0, 28]];
    let d = '';
    u.forEach(function (p, j) { d += (j ? 'L' : 'M') + (ax + s[0] * p[0]) + ' ' + (ay + s[1] * p[1]); });
    mk('path', { d: d + 'Z', fill: i % 2 ? CLAY : GOLD, 'fill-opacity': '.55', stroke: LIGHT, 'stroke-opacity': '.5', 'stroke-width': 1 });
  });
  [-1, 1].forEach(function (sy) {
    for (let i = -4; i <= 4; i++) {
      const x = cx + i * 16, y = cy + sy * 62;
      const g = mk('g', { 'class': 'rug-ch', style: 'animation-delay:-' + (((i + 4) / 9) * 6).toFixed(2) + 's' });
      mk('path', { d: 'M' + x + ' ' + (y - 5) + 'L' + (x + 5) + ' ' + y + 'L' + x + ' ' + (y + 5) + 'L' + (x - 5) + ' ' + y + 'Z', fill: [GOLD, CLAY, BLUE][(i + 4) % 3] }, g);
    }
  });
  [-1, 1].forEach(function (s) {
    const x = cx + s * 113;
    mk('path', { d: 'M' + x + ' ' + (cy - 22) + 'L' + (x + 13) + ' ' + cy + 'L' + x + ' ' + (cy + 22) + 'L' + (x - 13) + ' ' + cy + 'Z', fill: RED, stroke: LIGHT, 'stroke-width': 1.5 });
    mk('circle', { cx: x, cy: cy, r: 3.2, fill: GOLD });
  });

  // надпись: Titan One со «стежками» по контуру
  const lines = [];
  function txt(y, s) {
    const a = { x: cx, y: y, 'text-anchor': 'middle', 'font-size': 34, 'font-family': '"Titan One", sans-serif' };
    const o = mk('text', Object.assign({}, a, { fill: '#121a2e', stroke: '#121a2e', 'stroke-width': 8, 'stroke-linejoin': 'round' })); o.textContent = s;
    const f = mk('text', Object.assign({}, a, { fill: '#dccfae' })); f.textContent = s;
    const t = mk('text', Object.assign({}, a, { fill: 'none', stroke: RED, 'stroke-width': 1.5, 'stroke-dasharray': '3 3', 'stroke-linejoin': 'round' })); t.textContent = s;
    lines.push([o, f, t]);
  }
  txt(cy - 3, 'Welcome to'); txt(cy + 33, 'Unicraft!');
  function fit() {
    let w = 0;
    lines.forEach(function (l) { l.forEach(function (e) { e.setAttribute('font-size', 40); }); w = Math.max(w, l[1].getBBox().width); });
    const s = Math.max(22, Math.min(46, 40 * 190 / w));
    lines.forEach(function (l) { l.forEach(function (e) { e.setAttribute('font-size', s); }); });
  }
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Titan One"').then(fit); else fit();

  // блик
  const gs = mk('g', { 'clip-path': 'url(#rug-cl)' });
  mk('rect', { 'class': 'rug-sw', x: X0, y: Y0 - 10, width: 110, height: H + 20, fill: 'url(#rug-gl)' }, gs);

  // рулон на ведущем краю
  P = svg;
  const roll = mk('g', {});
  const rr = mk('rect', { y: Y0 - 3, height: H + 6, fill: 'url(#rug-rl)', stroke: '#3a1519', 'stroke-width': 1 }, roll);
  const rs = [];
  [.2, .4, .6, .8].forEach(function (f, i) {
    rs.push([f, mk('line', { y1: Y0 - 3, y2: Y1 + 3, stroke: i % 2 ? '#9a8d70' : '#1d2740', 'stroke-width': 2, 'stroke-opacity': '.7' }, roll)]);
  });
  function setP(p) {
    const e = X0 - 12 + p * (W + 24), r = 30 * Math.sqrt(Math.max(0, 1 - p));
    rvr.setAttribute('width', p >= 1 ? W + 90 : Math.max(0, e - (X0 - 30)));
    roll.style.display = r < .6 ? 'none' : '';
    rr.setAttribute('x', e - r); rr.setAttribute('width', 2 * r); rr.setAttribute('rx', Math.min(r, 5));
    rs.forEach(function (q) { const x = e - r + 2 * r * q[0]; q[1].setAttribute('x1', x); q[1].setAttribute('x2', x); });
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf, t0;
  function step(ts) {
    if (!t0) t0 = ts;
    const t = Math.min(1, Math.max(0, (ts - t0 - 300) / 2800));
    setP(t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    if (t < 1) raf = requestAnimationFrame(step);
  }
  function play() {
    cancelAnimationFrame(raf);
    if (reduce) { setP(1); return; }
    t0 = null; setP(0); raf = requestAnimationFrame(step);
  }
  setP(1);
  window.UnicraftRug = { play: play };
})();
