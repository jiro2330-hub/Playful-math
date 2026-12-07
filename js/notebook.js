// 수학놀이 — 패드용 펜 필기 노트 (v2)
// 화면(페이지)마다 따로 저장되는 필기 공간.
// 펜 종류(만년필·볼펜·수성펜·연필·붓펜·형광펜), 자유 색상, 굵기 슬라이더, 필압 곡선, 손떨림 보정,
// 속도·기울기 반영, 부분/획 지우개, 손가락 = 지우개(펜 사용 시), 두 손가락 탭 되돌리기를 지원한다.
(function () {
  'use strict';

  const STORE_KEY = 'suhaknori.v1.notes';
  const PREF_KEY = 'suhaknori.v2.notebook-prefs';
  const OLD_PREF_KEY = 'suhaknori.v1.notebook-prefs';

  // 펜 종류. size = 기본 굵기(px), min/max = 슬라이더 범위
  const PENS = [
    { id: 'fountain', label: '만년필', min: 0.6, max: 8, size: 2.2 },
    { id: 'ball', label: '볼펜', min: 0.4, max: 6, size: 1.6 },
    { id: 'gel', label: '수성펜', min: 0.6, max: 10, size: 2.6 },
    { id: 'pencil', label: '연필', min: 0.6, max: 8, size: 2.2 },
    { id: 'brush', label: '붓펜', min: 1, max: 14, size: 4 },
    { id: 'hl', label: '형광펜', min: 6, max: 40, size: 18 },
    { id: 'eraser', label: '지우개', min: 6, max: 60, size: 16 }
  ];
  const INK = ['#1d2330', '#5c6370', '#2f54eb', '#1c9bd8', '#2b8a3e', '#e03131', '#f08c00', '#7048e8', '#d6336c', '#8d5a3b'];
  const INK_NAMES = ['검정', '회색', '파랑', '하늘', '초록', '빨강', '주황', '보라', '분홍', '갈색'];
  const HL = ['#ffd43b', '#8ce99a', '#74c0fc', '#faa2c1', '#ffa94d', '#b197fc'];
  const HL_NAMES = ['노랑', '연두', '하늘', '분홍', '주황', '보라'];
  const LEGACY_COLORS = { ink: '#1d2330', blue: '#2f54eb', red: '#e03131' };
  const BGS = [{ id: 'grid', label: '모눈' }, { id: 'lines', label: '줄' }, { id: 'dots', label: '점' }, { id: 'none', label: '무지' }];
  const CURVES = [{ id: 0.6, label: '가볍게' }, { id: 1, label: '보통' }, { id: 1.6, label: '단단하게' }];
  const SMOOTH = [{ id: 0, label: '끔' }, { id: 1, label: '약' }, { id: 2, label: '중' }, { id: 3, label: '강' }];
  const SMOOTH_K = [1, 0.62, 0.42, 0.27];
  const FINGER = [{ id: 'auto', label: '자동' }, { id: 'erase', label: '지우개' }, { id: 'draw', label: '그리기' }, { id: 'ignore', label: '무시' }];
  const NIB = -35 * Math.PI / 180;          // 만년필 펜촉 각도(화면 기준)
  const PALM_W = 44;                        // 이보다 넓게 닿으면 손바닥으로 본다(px, 접촉 크기를 알려 주는 기기만)

  let root, paper, base, live, bctx, lctx, dpr = 1, W = 1, H = 1;
  let pageKey = 'default';
  let pages = loadJSON(STORE_KEY, {});
  (function migrate() {
    let changed = false;
    Object.keys(pages).forEach(k => {
      if (k.indexOf(':') === -1) { pages['uniform-acceleration:' + k] = pages[k]; delete pages[k]; changed = true; }
    });
    if (changed) saveJSON(STORE_KEY, pages);
  })();
  const history = {};
  const prefs = loadPrefs();
  let drawing = null;                       // 쓰는 중인 획(또는 지우는 중)
  let eraseSnap = null, erased = false;
  let clearArmed = 0, frame = 0, hover = null;
  const touches = new Map();                // 손가락 제스처(두 손가락 탭) 추적
  let tapGesture = null;
  const grainCache = {};

  function loadJSON(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v || d; } catch (e) { return d; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 용량 초과 등 무시 */ } }
  function loadPrefs() {
    let hasV2 = false;
    try { hasV2 = !!localStorage.getItem(PREF_KEY); } catch (e) { /* 무시 */ }
    const p = Object.assign({
      tool: 'fountain', bg: 'grid', curve: 1, smooth: 1, finger: 'auto', eraseMode: 'part',
      penDetected: false, collapsed: false, colors: {}, sizes: {}, custom: [], panel: false
    }, loadJSON(PREF_KEY, {}));
    const old = loadJSON(OLD_PREF_KEY, null);
    if (old && !hasV2) {                                      // v1 설정 옮기기
      p.bg = old.bg || p.bg; p.penDetected = !!old.penDetected; p.collapsed = !!old.collapsed;
      if (old.tool === 'hl') p.tool = 'hl'; else if (old.tool === 'eraser') p.tool = 'eraser';
      if (old.color && LEGACY_COLORS[old.color]) p.colors.ink = LEGACY_COLORS[old.color];
      if (old.penOnly === false && old.penDetected) p.finger = 'draw';
    }
    if (!PENS.some(x => x.id === p.tool)) p.tool = 'fountain';
    return p;
  }
  function savePrefs() { saveJSON(PREF_KEY, prefs); }
  function strokes() { return pages[pageKey] || (pages[pageKey] = []); }
  function hist() { return history[pageKey] || (history[pageKey] = { undo: [], redo: [] }); }
  function r4(n) { return Math.round(n * 10000) / 10000; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function penDef(id) { return PENS.find(x => x.id === id) || PENS[0]; }
  function colorKey(t) { return t === 'hl' ? 'hl' : 'ink'; }
  function curColor() { return prefs.colors[colorKey(prefs.tool)] || (prefs.tool === 'hl' ? HL[0] : INK[0]); }
  function curSize(t) { const d = penDef(t || prefs.tool); return prefs.sizes[d.id] != null ? prefs.sizes[d.id] : d.size; }
  function fingerMode() { return prefs.finger === 'auto' ? (prefs.penDetected ? 'erase' : 'draw') : prefs.finger; }

  // ---------- DOM ----------
  function build(el) {
    root = el;
    root.innerHTML = `
      <div class="nb-head">
        <div class="nb-title"><b>필기 노트</b> <span class="nb-page"></span></div>
        <div class="nb-status"></div>
        <button class="nb-collapse" data-nb="collapse" title="노트 접기/펴기"></button>
      </div>
      <div class="nb-tools">
        <div class="nb-group nb-pens">
          ${PENS.map(p => `<button data-nb="tool" data-v="${p.id}" title="${p.label}"><span class="nb-ico nb-ico-${p.id}"></span>${p.label}</button>`).join('')}
        </div>
        <div class="nb-group nb-colors"></div>
        <div class="nb-group nb-sizebox">
          <span class="nb-dot"><i></i></span>
          <input type="range" class="nb-range" data-nb="size" step="0.1" aria-label="굵기">
          <span class="nb-sizev"></span>
        </div>
        <div class="nb-group">
          <button data-nb="undo" title="되돌리기 (두 손가락 탭)">되돌리기</button>
          <button data-nb="redo" title="다시 실행 (세 손가락 탭)">다시</button>
          <button data-nb="clear" title="이 페이지 지우기">전체 지우기</button>
          <button data-nb="panel" title="필압·보정·손가락 설정">설정</button>
        </div>
      </div>
      <div class="nb-panel"></div>
      <div class="nb-paper">
        <canvas class="nb-base"></canvas>
        <canvas class="nb-live"></canvas>
      </div>`;
    paper = root.querySelector('.nb-paper');
    base = root.querySelector('.nb-base');
    live = root.querySelector('.nb-live');
    bctx = base.getContext('2d');
    lctx = live.getContext('2d');

    root.addEventListener('click', onTool);
    root.addEventListener('input', onInput);
    live.addEventListener('pointerdown', onDown);
    live.addEventListener('pointermove', onMove);
    live.addEventListener('pointerup', onUp);
    live.addEventListener('pointercancel', onCancel);
    live.addEventListener('lostpointercapture', onUp);
    live.addEventListener('pointerleave', () => { if (hover) { hover = null; if (!drawing) lctx.clearRect(0, 0, W, H); } });
    live.addEventListener('contextmenu', e => e.preventDefault());
    // 아이패드 Safari: 펜·손바닥이 닿을 때 스크롤·확대·돋보기·글자 선택이 일어나지 않게 직접 막는다
    ['touchstart', 'touchmove', 'touchend'].forEach(t => live.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
    ['gesturestart', 'gesturechange'].forEach(t => live.addEventListener(t, e => e.preventDefault()));
    document.addEventListener('visibilitychange', () => { if (document.hidden && drawing) finish(); });

    if (window.ResizeObserver) new ResizeObserver(resize).observe(paper);
    window.addEventListener('resize', resize);
    renderPanel();
    syncUI();
    resize();
  }

  function seg(key, list, cur) {
    return `<div class="nb-seg">${list.map(o => `<button data-nb="${key}" data-v="${o.id}" class="${String(o.id) === String(cur) ? 'on' : ''}">${o.label}</button>`).join('')}</div>`;
  }
  function renderPanel() {
    const pn = root.querySelector('.nb-panel');
    pn.classList.toggle('open', !!prefs.panel);
    if (!prefs.panel) { pn.innerHTML = ''; return; }
    pn.innerHTML = `
      <div class="nb-row"><span>필압 감도</span>${seg('curve', CURVES, prefs.curve)}</div>
      <div class="nb-row"><span>손떨림 보정</span>${seg('smooth', SMOOTH, prefs.smooth)}</div>
      <div class="nb-row"><span>손가락 터치</span>${seg('finger', FINGER, prefs.finger)}</div>
      <div class="nb-row"><span>지우개 방식</span>${seg('erasemode', [{ id: 'part', label: '닿은 부분만' }, { id: 'stroke', label: '획 전체' }], prefs.eraseMode)}</div>
      <div class="nb-row"><span>배경</span>${seg('bg', BGS, prefs.bg)}</div>
      <p class="nb-help">자동: 펜을 한 번 쓰면 그다음부터 손가락은 지우개가 됩니다. 손바닥이 먼저 닿아 지워져도 펜이 닿는 순간 되돌립니다. 두 손가락 탭 = 되돌리기, 세 손가락 탭 = 다시 실행.</p>`;
  }
  function renderColors() {
    const box = root.querySelector('.nb-colors');
    if (prefs.tool === 'eraser') { box.innerHTML = '<span class="nb-note">펜 뒤쪽 버튼이나 손가락으로도 지울 수 있어요</span>'; return; }
    const hl = prefs.tool === 'hl', list = hl ? HL : INK, names = hl ? HL_NAMES : INK_NAMES, cur = curColor().toLowerCase();
    const custom = (prefs.custom || []).filter(c => list.indexOf(c) === -1);
    box.innerHTML = list.map((c, i) => `<button class="nb-swatch${c.toLowerCase() === cur ? ' on' : ''}" data-nb="color" data-v="${c}" title="${names[i]}" style="--sw:${c}"></button>`).join('')
      + custom.map(c => `<button class="nb-swatch nb-custom${c.toLowerCase() === cur ? ' on' : ''}" data-nb="color" data-v="${c}" title="내 색 ${c}" style="--sw:${c}"></button>`).join('')
      + `<label class="nb-add" title="색 고르기"><input type="color" data-nb="pick" value="${cur}"><span>+</span></label>`;
  }
  function syncUI() {
    if (!root) return;
    root.querySelectorAll('[data-nb=tool]').forEach(b => b.classList.toggle('on', b.dataset.v === prefs.tool));
    renderColors();
    const d = penDef(prefs.tool), rg = root.querySelector('.nb-range'), v = curSize();
    rg.min = d.min; rg.max = d.max; rg.value = v;
    root.querySelector('.nb-sizev').textContent = (Math.round(v * 10) / 10) + '';
    const dot = root.querySelector('.nb-dot i'), px = clamp(prefs.tool === 'hl' || prefs.tool === 'eraser' ? v * 0.6 : v * 1.8 + 1, 3, 26);
    dot.style.width = dot.style.height = px + 'px';
    dot.style.background = prefs.tool === 'eraser' ? 'transparent' : curColor();
    dot.style.opacity = prefs.tool === 'hl' ? 0.5 : 1;
    dot.classList.toggle('er', prefs.tool === 'eraser');
    paper.className = 'nb-paper bg-' + prefs.bg + (prefs.tool === 'eraser' ? ' erasing' : '');
    root.classList.toggle('collapsed', !!prefs.collapsed);
    root.querySelector('.nb-collapse').textContent = prefs.collapsed ? '노트 펴기' : '접기';
    const h = hist();
    root.querySelector('[data-nb=undo]').disabled = !h.undo.length;
    root.querySelector('[data-nb=redo]').disabled = !h.redo.length;
    root.querySelector('[data-nb=panel]').classList.toggle('on', !!prefs.panel);
    const fm = fingerMode();
    root.querySelector('.nb-status').textContent = (prefs.penDetected ? '펜 감지됨 · ' : '') +
      (fm === 'erase' ? '손가락 = 지우개' : fm === 'ignore' ? '손가락 무시' : '손가락으로도 쓰기');
    const clr = root.querySelector('[data-nb=clear]');
    clr.textContent = clearArmed ? '한 번 더 누르면 지움' : '전체 지우기';
    clr.classList.toggle('warn', !!clearArmed);
    savePrefs();
  }

  function onTool(e) {
    const b = e.target.closest('[data-nb]');
    if (!b || b.disabled || b.tagName === 'INPUT' || b.tagName === 'LABEL') return;
    const k = b.dataset.nb, v = b.dataset.v;
    if (k === 'tool') prefs.tool = v;
    if (k === 'color') prefs.colors[colorKey(prefs.tool)] = v;
    if (k === 'bg') prefs.bg = v;
    if (k === 'curve') prefs.curve = +v;
    if (k === 'smooth') prefs.smooth = +v;
    if (k === 'finger') prefs.finger = v;
    if (k === 'erasemode') prefs.eraseMode = v;
    if (k === 'panel') prefs.panel = !prefs.panel;
    if (k === 'collapse') { prefs.collapsed = !prefs.collapsed; setTimeout(() => { resize(); document.dispatchEvent(new CustomEvent('notebook:layout')); }, 30); }
    if (k === 'undo') undo();
    if (k === 'redo') redo();
    if (k === 'clear') {
      if (clearArmed) {
        clearTimeout(clearArmed); clearArmed = 0;
        if (strokes().length) { pushUndo(); pages[pageKey] = []; persist(); redraw(); }
      } else {
        clearArmed = setTimeout(() => { clearArmed = 0; syncUI(); }, 2500);
      }
    }
    if (['panel', 'curve', 'smooth', 'finger', 'erasemode', 'bg'].indexOf(k) >= 0) renderPanel();
    if (k === 'panel') setTimeout(resize, 30);
    syncUI();
  }
  function onInput(e) {
    const t = e.target;
    if (t.dataset.nb === 'size') { prefs.sizes[prefs.tool] = +t.value; syncUI(); }
    if (t.dataset.nb === 'pick') {
      const c = t.value.toLowerCase();
      prefs.colors[colorKey(prefs.tool)] = c;
      prefs.custom = [c].concat((prefs.custom || []).filter(x => x !== c)).slice(0, 6);
      syncUI();
    }
  }

  // ---------- 캔버스 ----------
  let resizeLater = false;
  function resize() {
    if (!paper) return;
    if (drawing) { resizeLater = true; return; }
    const rect = paper.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    dpr = window.devicePixelRatio || 1;
    W = rect.width; H = rect.height;
    [base, live].forEach(c => {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.style.width = W + 'px'; c.style.height = H + 'px';
    });
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  function colorOf(c) { return LEGACY_COLORS[c] || c || INK[0]; }
  function kindOf(s) { return s.t === 'pen' ? 'gel' : s.t; }   // v1 펜 획은 수성펜으로 그린다

  // 저장된 점을 캐트멀–롬 곡선으로 촘촘히(약 1.5px 간격) 다시 뽑는다
  function dense(s) {
    const P = s.p.map(q => ({ x: q[0] * W, y: q[1] * W, p: q[2] == null ? 0.5 : q[2], t: q[3] || 0 }));
    if (P.length < 2) return P;
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
      const m = Math.max(1, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 1.5));
      for (let k = 0; k < m; k++) {
        const u = k / m, u2 = u * u, u3 = u2 * u;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
        out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y), p: p1.p + (p2.p - p1.p) * u, t: p1.t + (p2.t - p1.t) * u });
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }
  // 종류별 폭: 필압·펜촉 방향·시작/끝 가늘어짐
  function widths(s, D) {
    const S = s.s * W, k = kindOf(s), n = D.length, cum = [0];
    for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(D[i].x - D[i - 1].x, D[i].y - D[i - 1].y);
    const L = cum[n - 1] || 0;
    return D.map((d, i) => {
      const p = d.p;
      let w;
      if (k === 'ball') w = S * (0.82 + 0.35 * p);
      else if (k === 'gel') w = S * (0.6 + 0.8 * p);
      else if (k === 'fountain') {
        const a = D[Math.min(n - 1, i + 2)], b = D[Math.max(0, i - 2)];
        const th = Math.atan2(a.y - b.y, a.x - b.x);
        w = S * (0.45 + 1.1 * p) * (0.32 + 0.9 * Math.abs(Math.sin(th - NIB)));
      } else if (k === 'brush') w = S * (0.08 + 1.9 * Math.pow(p, 1.25));
      else w = S;
      if (k === 'fountain' || k === 'brush') {
        const tl = S * (k === 'brush' ? 5 : 2.5);
        const t = Math.min(1, cum[i] / tl, (L - cum[i]) / tl);
        w *= (k === 'brush' ? 0.12 : 0.35) + (k === 'brush' ? 0.88 : 0.65) * Math.sqrt(Math.max(0, t));
      }
      if (k === 'gel' && cum[i] < S * 1.2) w *= 1.12;            // 수성펜은 펜을 댄 자리에 잉크가 살짝 고인다
      return Math.max(0.35, w);
    });
  }
  function fillOutline(ctx, D, Wd) {
    const n = D.length;
    ctx.beginPath();
    if (n === 1) { ctx.arc(D[0].x, D[0].y, Wd[0] / 2, 0, Math.PI * 2); ctx.fill(); return; }
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = D[Math.min(n - 1, i + 1)], b = D[Math.max(0, i - 1)];
      let tx = a.x - b.x, ty = a.y - b.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const r = Wd[i] / 2;
      L.push([D[i].x - ty * r, D[i].y + tx * r]); R.push([D[i].x + ty * r, D[i].y - tx * r]);
    }
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(D[0].x, D[0].y, Wd[0] / 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(D[n - 1].x, D[n - 1].y, Wd[n - 1] / 2, 0, Math.PI * 2); ctx.fill();
  }
  // 연필 결: 색마다 고정된 무작위 알갱이 무늬(종이 결처럼 같은 자리에 같은 알갱이)
  function grain(ctx, color) {
    const col = colorOf(color);
    if (!grainCache[col]) {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), im = g.createImageData(64, 64);
      const hex = col.replace('#', ''), R = parseInt(hex.slice(0, 2), 16), G = parseInt(hex.slice(2, 4), 16), B = parseInt(hex.slice(4, 6), 16);
      let seed = 12345;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 64 * 64; i++) {
        const a = Math.pow(rnd(), 0.7);
        im.data[i * 4] = R; im.data[i * 4 + 1] = G; im.data[i * 4 + 2] = B; im.data[i * 4 + 3] = Math.round(a * 255);
      }
      g.putImageData(im, 0, 0);
      grainCache[col] = c;
    }
    return ctx.createPattern(grainCache[col], 'repeat');
  }
  function drawPencil(ctx, s, D) {
    const S = s.s * W;
    ctx.fillStyle = grain(ctx, s.c);
    let acc = 1e9;
    for (let i = 0; i < D.length; i++) {
      if (i) acc += Math.hypot(D[i].x - D[i - 1].x, D[i].y - D[i - 1].y);
      const tilt = D[i].t, p = D[i].p;
      const w = S * (0.75 + 0.6 * p) * (1 + tilt * 2.2);
      if (acc < Math.max(0.5, w * 0.22)) continue;
      acc = 0;
      ctx.globalAlpha = clamp((0.2 + 0.6 * p) * (1 - tilt * 0.5), 0.08, 0.8) * 0.75;
      ctx.beginPath(); ctx.arc(D[i].x, D[i].y, w / 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawStroke(ctx, s) {
    if (!s.p.length) return;
    const k = kindOf(s), D = dense(s);
    ctx.save();
    if (k === 'hl') {
      ctx.globalAlpha = 0.32; ctx.strokeStyle = colorOf(s.c);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = s.s * W;
      ctx.beginPath(); ctx.moveTo(D[0].x, D[0].y);
      for (let i = 1; i < D.length; i++) ctx.lineTo(D[i].x, D[i].y);
      if (D.length === 1) ctx.lineTo(D[0].x + 0.1, D[0].y);
      ctx.stroke();
    } else if (k === 'pencil') drawPencil(ctx, s, D);
    else {
      ctx.fillStyle = colorOf(s.c);
      if (k === 'gel') ctx.globalAlpha = 0.93;
      fillOutline(ctx, D, widths(s, D));
    }
    ctx.restore();
  }
  function redraw() {
    bctx.clearRect(0, 0, W, H);
    strokes().forEach(s => drawStroke(bctx, s));
    lctx.clearRect(0, 0, W, H);
    syncUI();
  }
  // 쓰는 중인 획은 화면 주사율에 맞춰 통째로 다시 그린다(예측 점 포함)
  function paintLive() {
    frame = 0;
    lctx.clearRect(0, 0, W, H);
    if (drawing && drawing.erase) { ring(drawing.at, eraserR()); return; }
    if (drawing && drawing.s) {
      const s = drawing.s;
      const tmp = drawing.pred && drawing.pred.length ? Object.assign({}, s, { p: s.p.concat(drawing.pred) }) : s;
      drawStroke(lctx, tmp);
      return;
    }
    if (hover) {
      if (prefs.tool === 'eraser') ring(hover, eraserR());
      else {
        lctx.save(); lctx.globalAlpha = prefs.tool === 'hl' ? 0.35 : 0.5; lctx.fillStyle = curColor();
        lctx.beginPath(); lctx.arc(hover[0] * W, hover[1] * W, Math.max(1.5, curSize() / 2), 0, Math.PI * 2); lctx.fill(); lctx.restore();
      }
    }
  }
  function ring(p, r) {
    if (!p) return;
    lctx.save(); lctx.strokeStyle = 'rgba(80,90,110,0.7)'; lctx.lineWidth = 1.2; lctx.setLineDash([3, 3]);
    lctx.beginPath(); lctx.arc(p[0] * W, p[1] * W, r, 0, Math.PI * 2); lctx.stroke(); lctx.restore();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paintLive); }

  // ---------- 입력 ----------
  function rawPoint(e) {
    const r = live.getBoundingClientRect();
    let tilt = 0;
    if (e.pointerType === 'pen') {
      if (typeof e.altitudeAngle === 'number' && e.altitudeAngle > 0) tilt = 1 - e.altitudeAngle / (Math.PI / 2);
      else if (e.tiltX || e.tiltY) tilt = Math.min(1, Math.hypot(e.tiltX || 0, e.tiltY || 0) / 90);
    }
    return { x: (e.clientX - r.left) / W, y: (e.clientY - r.top) / W, pr: e.pressure, t: clamp(tilt, 0, 0.9), time: e.timeStamp, type: e.pointerType };
  }
  // 필압: 펜은 실제 필압에 곡선을 씌우고, 손가락·마우스는 속도로 흉내 낸다(빠르면 가늘게)
  function pressureOf(raw, speed, kind) {
    let p;
    if (raw.type === 'pen') p = Math.pow(clamp(raw.pr || 0.5, 0.02, 1), prefs.curve);
    else p = clamp(0.72 - speed * 0.22, 0.3, 0.72);
    if (kind === 'brush') p *= clamp(1.08 - speed * 0.18, 0.55, 1.08);
    else if (kind === 'fountain') p *= clamp(1.04 - speed * 0.08, 0.8, 1.04);
    return clamp(p, 0.03, 1);
  }
  function addPoint(d, raw, exact) {
    const k = exact ? 1 : (SMOOTH_K[prefs.smooth] || 1);
    const last = d.sm;
    const dt = Math.max(1, raw.time - d.lastTime);
    const speed = last ? Math.hypot(raw.x - last.x, raw.y - last.y) * W / dt : 0;     // px/ms
    d.lastTime = raw.time;
    const p = pressureOf(raw, speed, d.s.t);
    if (!last) d.sm = { x: raw.x, y: raw.y, p, t: raw.t };
    else d.sm = { x: last.x + (raw.x - last.x) * k, y: last.y + (raw.y - last.y) * k, p: last.p + (p - last.p) * 0.45, t: last.t + (raw.t - last.t) * 0.3 };
    const sp = d.s.p, q = sp[sp.length - 1];
    if (q && Math.abs(d.sm.x - q[0]) + Math.abs(d.sm.y - q[1]) < 0.0006) return;
    const pt = [r4(d.sm.x), r4(d.sm.y), r2(d.sm.p)];
    if (d.s.t === 'pencil') pt.push(r2(d.sm.t));
    sp.push(pt);
  }

  function isPalm(e) { return e.pointerType === 'touch' && (e.width > PALM_W || e.height > PALM_W); }

  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button > 0 && !(e.buttons & 32)) return;
    if (e.pointerType === 'pen' && !prefs.penDetected) { prefs.penDetected = true; syncUI(); }

    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
      if (touches.size >= 2) {                // 두세 손가락: 제스처 → 손가락으로 하던 일은 취소
        if (drawing && drawing.type === 'touch') cancelDrawing();
        const first = Math.min.apply(null, Array.from(touches.values()).map(v => v.t));
        tapGesture = (e.timeStamp - first < 250) ? { n: touches.size, start: first, ok: true } : null;
        return;
      }
      tapGesture = null;
      if (drawing && drawing.type === 'pen') return;           // 펜으로 쓰는 중에는 손 무시
      if (isPalm(e)) return;
      if (fingerMode() === 'ignore') return;
    }
    if (drawing && drawing.id !== e.pointerId) {
      if (!(e.pointerType === 'pen' && drawing.type !== 'pen')) return;
      cancelDrawing();                                         // 손바닥·손가락이 먼저 한 일은 되돌리고 펜이 이어받는다
    }
    e.preventDefault();
    try { live.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    clearTimeout(clearArmed); clearArmed = 0;
    hover = null;
    const raw = rawPoint(e);
    const erasing = prefs.tool === 'eraser' || (e.buttons & 32) || e.button === 5 ||
      (e.pointerType === 'touch' && fingerMode() === 'erase');
    if (erasing) {
      eraseSnap = JSON.stringify(strokes()); erased = false;
      drawing = { erase: true, id: e.pointerId, type: e.pointerType, at: [raw.x, raw.y] };
      eraseAt([raw.x, raw.y]);
      schedule();
      return;
    }
    const t = prefs.tool;
    const s = { t, c: curColor(), s: r4(curSize(t) / W), p: [] };
    drawing = { id: e.pointerId, type: e.pointerType, s, sm: null, lastTime: raw.time, pred: [] };
    addPoint(drawing, raw);
    schedule();
  }

  function onMove(e) {
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      const v = touches.get(e.pointerId);
      if (tapGesture && Math.hypot(e.clientX - v.x, e.clientY - v.y) > 12) tapGesture.ok = false;
    }
    if (!drawing) {
      if (e.pointerType === 'pen' && e.buttons === 0) { const r = rawPoint(e); hover = [r.x, r.y]; schedule(); }   // 펜 호버 미리보기
      return;
    }
    if (e.pointerId !== drawing.id) return;
    e.preventDefault();
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    const list = evs.length ? evs : [e];
    if (drawing.erase) {
      list.forEach(ev => { const r = rawPoint(ev); drawing.at = [r.x, r.y]; eraseAt(drawing.at); });
      schedule();
      return;
    }
    list.forEach(ev => addPoint(drawing, rawPoint(ev)));
    // 예측 점: 펜 끝을 바로 따라오는 느낌(화면에만, 저장하지 않음)
    drawing.pred = [];
    const pr = (e.getPredictedEvents && e.getPredictedEvents()) || [];
    if (pr.length && drawing.sm) {
      const r = rawPoint(pr[pr.length - 1]);
      const q = [r.x, r.y, drawing.sm.p];
      if (drawing.s.t === 'pencil') q.push(drawing.sm.t);
      drawing.pred.push(q);
    }
    schedule();
  }

  function onUp(e) {
    if (e.pointerType === 'touch') {
      touches.delete(e.pointerId);
      if (tapGesture && touches.size === 0) {
        const g = tapGesture; tapGesture = null;
        if (g.ok && e.timeStamp - g.start < 400) { if (g.n === 2) undo(); else if (g.n >= 3) redo(); }
      }
    }
    if (!drawing || e.pointerId !== drawing.id) return;
    if (drawing.s && e.type === 'pointerup' && drawing.s.p.length > 1) addPoint(drawing, rawPoint(e), true);   // 보정으로 늦어진 끝점을 실제 끝까지
    finish();
  }
  function onCancel(e) {
    if (e.pointerType === 'touch') touches.delete(e.pointerId);
    if (drawing && e.pointerId === drawing.id) cancelDrawing();
  }
  function cancelDrawing() {
    const d = drawing; drawing = null;
    if (d && d.erase && erased) { pages[pageKey] = JSON.parse(eraseSnap); bctx.clearRect(0, 0, W, H); strokes().forEach(s => drawStroke(bctx, s)); }
    eraseSnap = null; erased = false;
    lctx.clearRect(0, 0, W, H);
  }
  function finish() {
    const d = drawing; drawing = null;
    if (!d) return;
    if (d.erase) {
      if (erased) { const h = hist(); h.undo.push(eraseSnap); if (h.undo.length > 60) h.undo.shift(); h.redo = []; persist(); }
      eraseSnap = null; erased = false;
    } else if (d.s.p.length) {
      pushUndo();
      strokes().push(d.s);
      persist();
      drawStroke(bctx, d.s);
    }
    lctx.clearRect(0, 0, W, H);
    if (resizeLater) { resizeLater = false; resize(); } else syncUI();
  }

  // ---------- 지우개 ----------
  function eraserR() { return curSize('eraser') / 2; }
  function eraseAt(p) {
    const list = strokes(), rx = eraserR() / W;
    let changed = false;
    const out = [];
    list.forEach(s => {
      const R = rx + (kindOf(s) === 'hl' ? s.s / 2 : s.s * 0.6);
      const hit = q => Math.abs(q[0] - p[0]) < R && Math.abs(q[1] - p[1]) < R && Math.hypot(q[0] - p[0], q[1] - p[1]) < R;
      if (!s.p.some(hit) && !segHit(s.p, p, R)) { out.push(s); return; }
      changed = true;
      if (prefs.eraseMode === 'stroke') return;
      // 닿은 부분만: 점을 촘촘히 한 뒤 원 안의 점을 빼고 남은 조각을 따로 획으로
      const pts = densify(s.p, Math.max(rx / 2, 0.002));
      let cur = [];
      pts.forEach(q => {
        if (hit(q)) { if (cur.length) out.push(Object.assign({}, s, { p: cur })); cur = []; }
        else cur.push(q);
      });
      if (cur.length) out.push(Object.assign({}, s, { p: cur }));
    });
    if (changed) {
      pages[pageKey] = out; erased = true;
      bctx.clearRect(0, 0, W, H); out.forEach(s => drawStroke(bctx, s));
    }
  }
  function segHit(pts, p, R) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
      if (!l2) continue;
      const u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2, 0, 1);
      if (Math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1]) < R) return true;
    }
    return false;
  }
  function densify(pts, step) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
      for (let k = 1; k <= n; k++) {
        const u = k / n, pa = a[2] == null ? 0.5 : a[2], pb = b[2] == null ? 0.5 : b[2];
        const q = [r4(a[0] + (b[0] - a[0]) * u), r4(a[1] + (b[1] - a[1]) * u), r2(pa + (pb - pa) * u)];
        if (a.length > 3) q.push(r2(a[3] + ((b[3] || 0) - a[3]) * u));
        out.push(q);
      }
    }
    return out;
  }

  // ---------- 되돌리기 ----------
  function pushUndo() {
    const h = hist();
    h.undo.push(JSON.stringify(strokes()));
    if (h.undo.length > 60) h.undo.shift();
    h.redo = [];
  }
  function undo() {
    const h = hist(); if (!h.undo.length) return;
    if (drawing) cancelDrawing();
    h.redo.push(JSON.stringify(strokes()));
    pages[pageKey] = JSON.parse(h.undo.pop());
    persist(); redraw();
  }
  function redo() {
    const h = hist(); if (!h.redo.length) return;
    h.undo.push(JSON.stringify(strokes()));
    pages[pageKey] = JSON.parse(h.redo.pop());
    persist(); redraw();
  }
  function persist() {
    if (!strokes().length) delete pages[pageKey];
    saveJSON(STORE_KEY, pages);
  }

  // ---------- 공개 API ----------
  window.Notebook = {
    init: build,
    setPage(key, label) {
      if (!root) return;
      if (drawing) finish();
      pageKey = key;
      root.querySelector('.nb-page').textContent = '— ' + label;
      resize();
      redraw();
    },
    relayout: resize,
    strokeCount(key) { return (pages[key || pageKey] || []).length; },
    clearAll() { pages = {}; saveJSON(STORE_KEY, pages); redraw(); }
  };
})();
