/* Новогодний снег на фоне презентации. Убрать после праздников: удалить этот файл
   и его <script> в index.html. Включается и выключается тогглом в левом верхнем углу,
   выбор запоминается в браузере; ?snow=off / ?snow=on в адресе важнее сохранённого.

   Почему не ест память:
   - один <canvas> вместо DOM-узла на каждую снежинку;
   - число снежинок фиксировано (не больше MAX), они переиспользуются, а не создаются заново;
   - все их данные лежат в одном Float32Array, в кадре нет новых объектов;
   - форма снежинки отрисована заранее в три крошечные картинки;
   - буфер холста не больше 1920px по ширине и без учёта devicePixelRatio;
   - 30 кадров в секунду; в скрытой вкладке браузер сам останавливает rAF. */
(function () {
  const MAX = 120;              // потолок числа снежинок
  const FRAME = 1000 / 30;
  const LAYERS = [              // дальние → ближние
    { r: 2,   vx: 6,  vy: 9 , alpha: 0.08 },
    { r: 3.8, vx: 12, vy: 19, alpha: 0.15 },
    { r: 6.5, vx: 23, vy: 36, alpha: 0.27 },
  ];

  const canvas = document.createElement('canvas');
  canvas.id = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  // pointer-events: none — клики, свайпы и колесо проходят сквозь снег
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
  document.body.insertBefore(canvas, document.getElementById('stage'));
  const ctx = canvas.getContext('2d');

  const flakes = new Float32Array(MAX * 3); // x, y (в долях экрана 0..1), фаза покачивания
  for (let i = 0; i < MAX; i++) {
    flakes[i * 3] = Math.random();
    flakes[i * 3 + 1] = Math.random();
    flakes[i * 3 + 2] = Math.random() * Math.PI * 2;
  }

  let w = 0, h = 0, count = 0, last = 0, raf = 0, on = false;

  // Снежинка рисуется один раз в маленький холст, в кадре только копируется.
  // Шесть лучей с двумя парами веточек; у дальних (мелких) веточек одна пара.
  function makeSprite(r, branches) {
    const size = Math.ceil(r * 2) + 2;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    g.lineWidth = Math.max(1, r / 8);
    g.translate(size / 2, size / 2);
    g.beginPath();
    for (let a = 0; a < 6; a++) {
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      for (const [at, len] of branches) {
        g.moveTo(-r * len, -r * (at + len));
        g.lineTo(0, -r * at);
        g.lineTo(r * len, -r * (at + len));
      }
      g.rotate(Math.PI / 3);
    }
    g.stroke();
    return c;
  }
  const sprites = [
    makeSprite(LAYERS[0].r, [[0.5, 0.3]]),
    makeSprite(LAYERS[1].r, [[0.55, 0.28]]),
    makeSprite(LAYERS[2].r, [[0.35, 0.3], [0.68, 0.2]]),
  ];

  function resize() {
    if (!on) return;
    const k = Math.min(1, 1920 / window.innerWidth);
    w = canvas.width = Math.round(window.innerWidth * k);
    h = canvas.height = Math.round(window.innerHeight * k);
    count = Math.min(MAX, Math.round(w * h / 14000));
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const passed = t - last;
    if (passed < FRAME - 2) return;
    last = t;
    const dt = Math.min(passed, 100) / 1000; // после сворачивания окна снег не «прыгает»

    ctx.clearRect(0, 0, w, h);
    for (let l = 0; l < LAYERS.length; l++) {
      const layer = LAYERS[l];
      ctx.globalAlpha = layer.alpha;
      const sprite = sprites[l], half = sprite.width / 2;
      for (let i = l; i < count; i += LAYERS.length) {
        const j = i * 3;
        flakes[j + 2] += dt;
        flakes[j]     += (layer.vx + Math.sin(flakes[j + 2]) * 10) * dt / w; // слева направо
        flakes[j + 1] += layer.vy * dt / h;                                  // сверху вниз
        if (flakes[j] > 1) flakes[j] -= 1;
        if (flakes[j + 1] > 1) { flakes[j + 1] -= 1; flakes[j] = Math.random(); }
        const x = flakes[j] * w, y = flakes[j + 1] * h;
        const angle = flakes[j + 2] * (i % 2 ? 0.35 : -0.35);                // медленное вращение
        const cos = Math.cos(angle), sin = Math.sin(angle);
        ctx.setTransform(cos, sin, -sin, cos, x, y);
        ctx.drawImage(sprite, -half, -half);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }

  // Тоггл: пилюля в стиле кнопки полноэкранного режима. Стили здесь же,
  // чтобы весь снег удалялся вместе с этим файлом.
  const style = document.createElement('style');
  style.textContent = `
    #snow-toggle { position: fixed; top: 20px; left: 20px; z-index: 10; height: 40px;
      display: flex; align-items: center; gap: 8px; padding: 0 9px 0 12px; cursor: pointer;
      background: rgba(9,29,52,0.7); border: 0.5px solid rgba(146,180,230,0.25);
      border-radius: 999px; color: #9db0cc; font-size: 18px; line-height: 1; }
    #snow-toggle:hover { border-color: rgba(79,147,224,0.5); color: #e4e9f2; }
    #snow-toggle i { position: relative; width: 34px; height: 20px; border-radius: 999px;
      background: rgba(146,180,230,0.25); transition: background 0.25s; }
    #snow-toggle i::after { content: ''; position: absolute; top: 3px; left: 3px; width: 14px;
      height: 14px; border-radius: 50%; background: #fff; transition: transform 0.25s; }
    #snow-toggle[aria-checked="true"] { color: #fff; }
    #snow-toggle[aria-checked="true"] i { background: #4f93e0; }
    #snow-toggle[aria-checked="true"] i::after { transform: translateX(14px); }`;
  document.head.appendChild(style);

  const toggle = document.createElement('button');
  toggle.id = 'snow-toggle';
  toggle.type = 'button';
  toggle.setAttribute('role', 'switch');
  toggle.setAttribute('aria-label', 'Снег');
  toggle.title = 'Снег';
  toggle.innerHTML = '<span aria-hidden="true">❄\uFE0E</span><i></i>';
  document.body.appendChild(toggle);

  function setSnow(value) {
    on = value;
    toggle.setAttribute('aria-checked', String(on));
    cancelAnimationFrame(raf);
    canvas.style.display = on ? '' : 'none';
    if (on) { resize(); raf = requestAnimationFrame(frame); }
    else { canvas.width = canvas.height = 0; } // выключенный снег отдаёт буфер холста
  }

  toggle.addEventListener('click', () => {
    setSnow(!on);
    try { localStorage.setItem('snow', on ? 'on' : 'off'); } catch (e) {}
  });

  let saved = null;
  try { saved = localStorage.getItem('snow'); } catch (e) {}
  const choice = new URLSearchParams(location.search).get('snow') || saved;
  window.addEventListener('resize', resize);
  setSnow(choice ? choice !== 'off' : !document.documentElement.classList.contains('motion-off'));
})();
