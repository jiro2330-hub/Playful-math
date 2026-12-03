// 수학놀이 — 패드용 펜 필기 노트
// 화면(페이지)마다 따로 저장되는 필기 공간. 필압, 펜/형광펜/지우개, 되돌리기, 배경, 펜 전용 모드를 지원한다.
(function () {
  'use strict';

  const STORE_KEY = 'suhaknori.v1.notes';
  const PREF_KEY = 'suhaknori.v1.notebook-prefs';
  const COLORS = [
    { id: 'ink', value: '#1d2330', label: '검정' },
    { id: 'blue', value: '#2f54eb', label: '파랑' },
    { id: 'red', value: '#e03131', label: '빨강' }
  ];
  const SIZES = { pen: [1.6, 2.8, 4.6], hl: [12, 18, 26] };   // 기준 폭(px), 노트 폭에 비례해 저장
  const ERASE_R = 14;
  const BGS = [{ id: 'grid', label: '모눈' }, { id: 'lines', label: '줄' }, { id: 'none', label: '무지' }];

  let root, paper, base, live, bctx, lctx, dpr = 1, W = 1, H = 1;
  let pageKey = 'default';
  let pages = loadJSON(STORE_KEY, {});
  // 예전 버전은 단원이 하나뿐이라 페이지 이름에 단원 id가 없었다 → 등가속도 운동 페이지로 옮긴다
  (function migrate() {
    let changed = false;
    Object.keys(pages).forEach(k => {
      if (k.indexOf(':') === -1) { pages['uniform-acceleration:' + k] = pages[k]; delete pages[k]; changed = true; }
    });
    if (changed) saveJSON(STORE_KEY, pages);
  })();
  const history = {};                       // pageKey → { undo: [], redo: [] } (메모리에만)
  const prefs = Object.assign({ tool: 'pen', color: 'ink', size: 1, bg: 'grid', penOnly: false, penDetected: false, collapsed: false },
    loadJSON(PREF_KEY, {}));
  let drawing = null;                       // 그리는 중인 획
  let eraseSnap = null, erased = false;
  let clearArmed = 0;

  function loadJSON(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v || d; } catch (e) { return d; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 용량 초과 등 무시 */ } }
  function strokes() { return pages[pageKey] || (pages[pageKey] = []); }
  function hist() { return history[pageKey] || (history[pageKey] = { undo: [], redo: [] }); }
  function r4(n) { return Math.round(n * 10000) / 10000; }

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
        <div class="nb-group">
          <button data-nb="tool" data-v="pen">펜</button>
          <button data-nb="tool" data-v="hl">형광펜</button>
          <button data-nb="tool" data-v="eraser">지우개</button>
        </div>
        <div class="nb-group">
          ${COLORS.map(c => `<button class="nb-swatch" data-nb="color" data-v="${c.id}" title="${c.label}" style="--sw:${c.value}"></button>`).join('')}
        </div>
        <div class="nb-group">
          ${[0, 1, 2].map(i => `<button class="nb-size" data-nb="size" data-v="${i}" title="굵기 ${i + 1}"><i style="width:${4 + i * 4}px;height:${4 + i * 4}px"></i></button>`).join('')}
        </div>
        <div class="nb-group">
          <button data-nb="undo" title="되돌리기">되돌리기</button>
          <button data-nb="redo" title="다시 실행">다시</button>
          <button data-nb="clear" title="이 페이지 지우기">전체 지우기</button>
        </div>
        <div class="nb-group">
          <button data-nb="bg">배경: <span class="nb-bg"></span></button>
          <button data-nb="penonly" title="켜면 손가락·손바닥 터치는 무시하고 펜으로만 씁니다">펜 전용</button>
        </div>
      </div>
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
    live.addEventListener('pointerdown', onDown);
    live.addEventListener('pointermove', onMove);
    live.addEventListener('pointerup', onUp);
    live.addEventListener('pointercancel', onUp);
    live.addEventListener('lostpointercapture', onUp);
    live.addEventListener('contextmenu', e => e.preventDefault());
    // 아이패드 Safari: touch-action 만으로는 펜·손바닥이 닿을 때 화면 스크롤·확대·돋보기·글자 선택이
    // 일어나는 경우가 있어, 노트 위의 터치 기본 동작을 직접 막는다(패시브가 아니어야 막힌다).
    ['touchstart', 'touchmove', 'touchend'].forEach(t => live.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
    ['gesturestart', 'gesturechange'].forEach(t => live.addEventListener(t, e => e.preventDefault()));
    document.addEventListener('visibilitychange', () => { if (document.hidden && drawing) finish(); });

    if (window.ResizeObserver) new ResizeObserver(resize).observe(paper);
    window.addEventListener('resize', resize);
    syncUI();
    resize();
  }

  function syncUI() {
    root.querySelectorAll('[data-nb=tool]').forEach(b => b.classList.toggle('on', b.dataset.v === prefs.tool));
    root.querySelectorAll('[data-nb=color]').forEach(b => b.classList.toggle('on', b.dataset.v === prefs.color));
    root.querySelectorAll('[data-nb=size]').forEach(b => b.classList.toggle('on', +b.dataset.v === prefs.size));
    root.querySelector('[data-nb=penonly]').classList.toggle('on', prefs.penOnly);
    root.querySelector('.nb-bg').textContent = BGS.find(b => b.id === prefs.bg).label;
    paper.className = 'nb-paper bg-' + prefs.bg + (prefs.tool === 'eraser' ? ' erasing' : '');
    root.classList.toggle('collapsed', !!prefs.collapsed);
    root.querySelector('.nb-collapse').textContent = prefs.collapsed ? '노트 펴기' : '접기';
    const h = hist();
    root.querySelector('[data-nb=undo]').disabled = !h.undo.length;
    root.querySelector('[data-nb=redo]').disabled = !h.redo.length;
    root.querySelector('.nb-status').textContent = prefs.penOnly
      ? (prefs.penDetected ? '펜 감지됨 · 손 터치 무시' : '펜 전용 모드')
      : '손가락·마우스로도 쓸 수 있음';
    const clr = root.querySelector('[data-nb=clear]');
    clr.textContent = clearArmed ? '한 번 더 누르면 지움' : '전체 지우기';
    clr.classList.toggle('warn', !!clearArmed);
    savePrefs();
  }
  function savePrefs() { saveJSON(PREF_KEY, prefs); }

  function onTool(e) {
    const b = e.target.closest('[data-nb]');
    if (!b || b.disabled) return;
    const k = b.dataset.nb;
    if (k === 'tool') prefs.tool = b.dataset.v;
    if (k === 'color') { prefs.color = b.dataset.v; if (prefs.tool === 'eraser') prefs.tool = 'pen'; }
    if (k === 'size') prefs.size = +b.dataset.v;
    if (k === 'bg') { const i = BGS.findIndex(x => x.id === prefs.bg); prefs.bg = BGS[(i + 1) % BGS.length].id; }
    if (k === 'penonly') prefs.penOnly = !prefs.penOnly;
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
    syncUI();
  }

  // ---------- 캔버스 ----------
  let resizeLater = false;
  function resize() {
    if (!paper) return;
    // 그리는 도중 크기가 바뀌면(주소창이 숨거나 나타날 때 등) 쓰던 획이 사라지고 좌표가 어긋난다 → 다 쓴 뒤에 처리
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

  function colorOf(id) { return (COLORS.find(c => c.id === id) || COLORS[0]).value; }

  function drawStroke(ctx, s) {
    const pts = s.p;
    if (!pts.length) return;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = colorOf(s.c);
    if (s.t === 'hl') {
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = s.s * W;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * W, pts[0][1] * W);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] * W, pts[i][1] * W);
      if (pts.length === 1) ctx.lineTo(pts[0][0] * W + 0.1, pts[0][1] * W);
      ctx.stroke();
    } else {
      if (pts.length === 1) {
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath(); ctx.arc(pts[0][0] * W, pts[0][1] * W, widthAt(s, pts[0][2]) / 2, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 1; i < pts.length; i++) segment(ctx, s, pts[i - 1], pts[i]);
    }
    ctx.restore();
  }
  function widthAt(s, pr) { return s.s * W * (0.35 + 1.3 * (pr == null ? 0.5 : pr)); }
  function segment(ctx, s, a, b) {
    ctx.lineWidth = widthAt(s, (a[2] + b[2]) / 2);
    ctx.beginPath();
    ctx.moveTo(a[0] * W, a[1] * W);
    ctx.lineTo(b[0] * W, b[1] * W);
    ctx.stroke();
  }

  function redraw() {
    bctx.clearRect(0, 0, W, H);
    strokes().forEach(s => drawStroke(bctx, s));
    lctx.clearRect(0, 0, W, H);
    syncUI();
  }

  // ---------- 입력 ----------
  function pos(e) {
    const r = live.getBoundingClientRect();
    // 펜의 필압이 0으로 들어오는 기기가 있어 최소값을 둔다. 마우스·손가락은 0.5 고정.
    const pr = e.pointerType === 'pen' ? Math.max(0.1, e.pressure || 0.5) : 0.5;
    return [r4((e.clientX - r.left) / W), r4((e.clientY - r.top) / W), Math.round(pr * 100) / 100];
  }

  function onDown(e) {
    if (e.pointerType === 'pen' && !prefs.penDetected) {
      prefs.penDetected = true; prefs.penOnly = true;   // 펜을 처음 쓰면 자동으로 손바닥 무시
    }
    if (prefs.penOnly && e.pointerType === 'touch') return;
    if (e.button > 0 && e.pointerType === 'mouse') return;
    if (drawing && drawing.id !== e.pointerId) {
      // 이미 쓰는 중에 다른 손가락·손바닥이 닿으면 무시한다. 단, 손가락으로 쓰던 중 펜이 닿으면 펜이 이어받는다.
      if (!(e.pointerType === 'pen' && drawing.type !== 'pen')) return;
      drawing = null; lctx.clearRect(0, 0, W, H);
    }
    e.preventDefault();
    try { live.setPointerCapture(e.pointerId); } catch (err) { /* 일부 환경에서 실패해도 그리기는 계속 */ }
    clearTimeout(clearArmed); clearArmed = 0;
    const erasing = prefs.tool === 'eraser' || (e.buttons & 32);   // 펜 뒤쪽 지우개 버튼
    if (erasing) {
      eraseSnap = JSON.stringify(strokes()); erased = false;
      drawing = { erase: true, id: e.pointerId, type: e.pointerType };
      eraseAt(pos(e));
      return;
    }
    const t = prefs.tool === 'hl' ? 'hl' : 'pen';
    drawing = { id: e.pointerId, type: e.pointerType, s: { t, c: prefs.color, s: r4(SIZES[t][prefs.size] / W), p: [pos(e)] } };
    lctx.clearRect(0, 0, W, H);
    drawStroke(lctx, drawing.s);
  }

  function onMove(e) {
    if (!drawing || e.pointerId !== drawing.id) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (drawing.erase) { (evs.length ? evs : [e]).forEach(ev => eraseAt(pos(ev))); return; }
    const s = drawing.s;
    (evs.length ? evs : [e]).forEach(ev => {
      const p = pos(ev);
      const last = s.p[s.p.length - 1];
      if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) < 0.0008) return;
      s.p.push(p);
      if (s.t === 'pen') { lctx.save(); lctx.lineCap = 'round'; lctx.strokeStyle = colorOf(s.c); segment(lctx, s, last, p); lctx.restore(); }
    });
    if (s.t === 'hl') { lctx.clearRect(0, 0, W, H); drawStroke(lctx, s); }
  }

  function onUp(e) {
    if (!drawing || e.pointerId !== drawing.id) return;
    finish();
  }
  function finish() {
    const d = drawing; drawing = null;
    if (d.erase) {
      if (erased) { hist().undo.push(eraseSnap); hist().redo = []; persist(); }
      eraseSnap = null;
    } else {
      pushUndo();
      strokes().push(d.s);
      persist();
    }
    if (resizeLater) { resizeLater = false; resize(); } else if (d.erase) syncUI(); else redraw();
  }

  function eraseAt(p) {
    const list = strokes();
    const rx = ERASE_R / W;
    const keep = list.filter(s => !s.p.some(q => Math.abs(q[0] - p[0]) < rx && Math.abs(q[1] - p[1]) < rx &&
      Math.hypot(q[0] - p[0], q[1] - p[1]) < rx + (s.t === 'hl' ? s.s / 2 : 0)));
    if (keep.length !== list.length) {
      pages[pageKey] = keep; erased = true;
      bctx.clearRect(0, 0, W, H); keep.forEach(s => drawStroke(bctx, s));
    }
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
