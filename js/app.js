// 수학놀이 — 단원마다 출발 질문 → 이야기 → 유도 → 문제 → 사회 적용 → 완료 학습 루프
(function () {
  'use strict';

  // 단원 파일들은 content/ 아래에서 window.UNITS 에 자기 자신을 등록한다
  const UNITS = window.UNITS || {};
  const DEFAULT_UNIT = 'uniform-acceleration';
  let UNIT = UNITS[DEFAULT_UNIT];
  function storeKey(id) { return 'suhaknori.v1.' + id; }
  const SCREENS = [
    { id: 'intro', label: '질문' },
    { id: 'story', label: '이야기' },
    { id: 'derive', label: '유도' },
    { id: 'examples', label: '예제' },
    { id: 'problems', label: '문제' },
    { id: 'apply', label: '적용' },
    { id: 'done', label: '완료' }
  ];
  const LEVEL_NAME = { 1: '하', 2: '중', 3: '상', 4: '심화' };
  // 순서 잠금: 기본은 꺼짐(어느 화면·단계·문제로든 바로 이동). 설정에서 켜면 앞 단계를 마쳐야 다음으로 넘어간다.
  function locked() { return !!(window.__G && window.__G.stepLock); }

  const app = document.getElementById('app');
  // 공책 손그림 테마에서 선을 살짝 떨리게 하는 필터 (한 번만 넣는다)
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="sketchy" filterUnits="userSpaceOnUse" x="-500" y="-500" width="2000" height="2000"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></svg>');
  const progress = document.getElementById('progress');

  // ---------- 상태 ----------
  function freshState(u) {
    u = u || UNIT;
    return {
      started: false,
      screen: 'intro',
      visited: ['intro'],
      revealed: 1,              // 유도에서 지금까지 펼친 단계 수
      blanks: {},               // 단계 번호 → 빈칸 해결 여부
      target: null,             // 오답에서 돌아왔을 때 강조할 유도 단계(1부터)
      returnTo: null,           // 유도를 본 뒤 돌아갈 화면
      pIdx: 0,
      problems: u.problems.map(() => ({ tries: 0, hints: 0, solved: false, firstTry: false, showSolution: false, last: '' })),
      app: { tries: 0, hints: 0, solved: false, firstTry: false, showSolution: false, last: '' },
      sim: {},
      storyTab: 'history',
      pre: {},
      prePick: {},
      exOpen: {}
    };
  }
  let S = load(UNIT.id);

  function load(id) {
    const u = UNITS[id];
    try {
      const raw = localStorage.getItem(storeKey(id));
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.problems) {
          // 문제가 추가·삭제돼도 기존 기록을 살린다
          const f = freshState(u);
          s.problems = u.problems.map((_, i) => s.problems[i] || f.problems[i]);
          s.exOpen = s.exOpen || {};
          return s;
        }
      }
    } catch (e) { /* 저장소를 쓸 수 없는 환경이면 새로 시작 */ }
    return freshState(u);
  }
  function save() {
    try { localStorage.setItem(storeKey(UNIT.id), JSON.stringify(S)); } catch (e) { /* 무시 */ }
  }
  function setUnit(id) {
    UNIT = UNITS[id];
    S = load(id);
    PRE = UNIT.prerequisites || [];
  }
  // 받침이 있으면 '을', 없으면 '를'
  function eulReul(word) {
    const c = String(word).trim().slice(-1).charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 ? '을' : '를';
    return '을(를)';
  }
  function unitMeta(id) {
    const cu = window.CATALOG && window.CATALOG.units.find(x => x.id === id);
    const u = UNITS[id];
    const lv = window.CATALOG && window.CATALOG.levels.find(l => l.id === (u ? u.level : cu && cu.level));
    const sj = window.CATALOG && window.CATALOG.subjects.find(x => x.id === (u ? u.subject : cu && cu.subject));
    return (lv ? lv.name : '') + (sj ? ' · ' + sj.name : '');
  }

  // ---------- 도우미 ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function K(tex, display) {
    if (window.katex) {
      try { return window.katex.renderToString(tex, { throwOnError: false, displayMode: !!display }); } catch (e) { /* 아래로 */ }
    }
    return '<code>' + esc(tex) + '</code>';
  }
  function parseNum(str) {
    const t = String(str).replace(/,/g, '').replace(/\s+/g, '').replace(/[−–]/g, '-');
    const fr = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)/);
    if (fr && parseFloat(fr[2]) !== 0) return parseFloat(fr[1]) / parseFloat(fr[2]);
    const m = t.match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : NaN;
  }
  function go(screen) {
    S.screen = screen;
    if (!S.visited.includes(screen)) S.visited.push(screen);
    save();
    render();
    window.scrollTo(0, 0);
  }

  // ---------- 진행 표시줄 ----------
  function renderProgress() {
    progress.innerHTML = SCREENS.map(s => {
      const cls = s.id === S.screen ? 'now' : (S.visited.includes(s.id) ? 'done' : '');
      return `<button data-act="nav" data-to="${s.id}" class="${cls}">${s.label}</button>`;
    }).join('');
  }

  // ---------- 화면: 출발 질문 ----------
  function renderIntro() {
    return `
      <section class="card">
        <div class="row" style="justify-content:space-between"><div class="eyebrow">출발 질문</div>${ttsBtn('question')}</div>
        <h1>${esc(UNIT.question.title)}</h1>
        <p>${esc(UNIT.question.body)}</p>
        ${UNIT.question.art && ART[UNIT.question.art] ? `<figure class="tl-fig art-fig intro-fig">${ART[UNIT.question.art]()}<figcaption>${esc(UNIT.question.artCaption || '')}</figcaption></figure>` : ''}
        <p class="muted">이야기(역사·용어·원리) · 유도 ${UNIT.derivation.length}단계 · 예제 ${(UNIT.examples || []).length}개 · 문제 ${UNIT.problems.length}개 · 사회 적용</p>
        <div class="actions"><button class="btn" data-act="start">이 식의 이야기부터</button></div>
      </section>
      <section class="card precheck">
        <div class="row" style="justify-content:space-between">
          <div class="eyebrow">시작 전 점검</div>
          <span class="chip ${preDone() === PRE.length ? 'done' : 'doing'}">${preDone()} / ${PRE.length}</span>
        </div>
        <h2>이 단원을 이해하려면 먼저 알아야 할 것</h2>
        <ul class="pre-list">${PRE.map(p => `<li class="${preState(p.id) === 'ok' ? 'ok' : ''}"><button data-act="pre-open" data-focus="${p.id}"><span class="dot"></span>${esc(p.title)}<span class="lvl">${esc(p.level)}</span></button></li>`).join('')}</ul>
        <div class="actions"><button class="btn ghost" data-act="pre-open">기초 점검하기</button></div>
      </section>`;
  }

  // ---------- 화면: 이야기 ----------
  const STORY_TABS = [['history', '역사'], ['terms', '용어'], ['principles', '원리'], ['facts', '알고 있었나요']];
  function renderStory() {
    const st = UNIT.story;
    const tab = S.storyTab || 'history';
    let body = '';
    if (tab === 'history') {
      body = `${st.lead ? `<p class="muted">${esc(st.lead)}</p>` : ''}
        <ol class="timeline">` + st.history.map(h => `
          <li class="tl-item ${h.tag === '지금' ? 'now' : h.tag === '앞으로' ? 'future' : ''}">
            <span class="tl-when">${esc(h.when)}</span><span class="tl-who">${esc(h.who)}</span>
            <div class="tl-title">${esc(h.title)}</div>
            <p class="tl-body">${esc(h.body)}</p>
            ${histMedia(h)}
          </li>`).join('') + `</ol>`;
    } else if (tab === 'terms') {
      body = st.terms.map(t => `
        <div class="term">
          <h3>${esc(t.term)}<span class="hanja">${esc(t.hanja)}</span></h3>
          <p style="margin:0">${esc(t.meaning)}</p>
          <div class="trap"><b>헷갈리는 점</b> ${esc(t.trap)}</div>
        </div>`).join('');
    } else if (tab === 'principles') {
      body = st.principles.map((p, i) => `
        <details class="principle" ${i === 0 ? 'open' : ''}><summary>${esc(p.q)}</summary><p>${esc(p.a)}</p>${artFig(p.art, p.artCaption)}</details>`).join('');
    } else {
      body = st.funFacts.map((f, i) => { const t = typeof f === 'string' ? f : f.t; return `<div class="fact"><span class="n">${i + 1}</span><div class="fact-body"><p style="margin:0">${esc(t)}</p>${typeof f === 'string' ? '' : artFig(f.art, f.artCaption)}</div></div>`; }).join('');
    }
    const idx = STORY_TABS.findIndex(t => t[0] === tab);
    const nextTab = STORY_TABS[idx + 1];
    return `
      <section class="card">
        <div class="row" style="justify-content:space-between"><div class="eyebrow">이야기 — 이 식은 어떻게 태어났나</div>${ttsBtn('story-' + tab)}</div>
        <div class="tabs">${STORY_TABS.map(t => `<button class="${t[0] === tab ? 'on' : ''}" data-act="story-tab" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
        ${body}
        <div class="actions row">
          ${nextTab ? `<button class="btn ghost" data-act="story-tab" data-tab="${nextTab[0]}">다음: ${nextTab[1]}</button>` : ''}
          <button class="btn" data-act="to-derive">공식 직접 만들어 보기</button>
        </div>
      </section>`;
  }

  // 역사 인물 칸: img/people/<file> 에 사용자가 넣은 사진이 있으면 보여 주고, 없으면 이름 머리글자 카드
  function personCard(pr) {
    const init = esc((pr.name || '?').trim().charAt(0));
    const ph = `<span class="pc-mono">${init}</span>`;
    const fallback = `if(this.dataset.remote&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.remote}else{this.replaceWith(Object.assign(document.createElement('span'),{className:'pc-mono',textContent:'${init}'}))}`;
    const img = pr.file ? `<img src="img/people/${esc(pr.file)}" ${pr.remote ? `data-remote="${esc(pr.remote)}"` : ''} alt="${esc(pr.name)} 초상" loading="lazy" referrerpolicy="no-referrer" onerror="${fallback}">` : ph;
    return `<div class="person-card"${pr.credit ? ` title="${esc(pr.credit)}"` : ''}><div class="pc-photo">${img}</div><b>${esc(pr.name)}</b>${pr.life ? `<span>${esc(pr.life)}</span>` : ''}${pr.credit ? `<small class="pc-credit">${esc(pr.credit)}</small>` : ''}</div>`;
  }
  function artFig(key, cap) {
    if (!key || !ART[key]) return '';
    return `<figure class="tl-fig art-fig story-fig">${ART[key]()}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
  }
  function histMedia(h) {
    const art = h.art && ART[h.art] ? `<figure class="tl-fig art-fig">${ART[h.art]()}<figcaption>${esc(h.artCaption || '삽화')}<br><span>직접 그린 그림 · 수학놀이</span></figcaption></figure>` : '';
    const img = h.img ? histImg(h.img) : '';
    if (!h.person) return art + img;
    return `<div class="tl-media">${personCard(h.person)}<div class="tl-media-main">${img || art}</div></div>${img && art ? art : ''}`;
  }

  // 역사 그림: 앱 폴더(img/history)에 내려받아 둔 파일을 먼저 쓰고, 없으면 위키미디어 원본 주소로 불러온다
  function histImg(im) {
    const src = im.file ? 'img/history/' + im.file : im.src;
    const remote = im.remote || '';
    const onerr = `if(this.dataset.remote&&this.getAttribute('src')!==this.dataset.remote){this.src=this.dataset.remote}else{this.closest('figure').classList.add('img-missing')}`;
    return `<figure class="tl-fig"><img src="${esc(src)}" data-remote="${esc(remote)}" alt="${esc(im.alt)}" loading="lazy" onerror="${onerr}"><figcaption>${esc(im.caption)}<br><span>${esc(im.credit)}</span></figcaption></figure>`;
  }

  // ---------- 그래프 실험실: 함수를 입력하면 그래프 · 도함수 · 접선 ----------
  let LAB = null;
  function niceStep(span) { const raw = span / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function ticks(lo, hi) { const st = niceStep(hi - lo), out = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) out.push(Math.round(v * 1e6) / 1e6); return out; }
  function labState() {
    if (!LAB || LAB.unit !== UNIT.id) LAB = { unit: UNIT.id, src: UNIT.lab.def, a: UNIT.lab.a != null ? UNIT.lab.a : 1, showD: true, showT: true, xr: UNIT.lab.x || [-4, 4] };
    if (!LAB.c || LAB.cSrc !== LAB.src) {
      LAB.cSrc = LAB.src;
      try { LAB.c = window.MathExpr.compile(LAB.src); LAB.err = ''; } catch (e) { LAB.c = null; LAB.err = e.message; }
      if (LAB.c) {
        const [x0, x1] = LAB.xr, vals = [];
        for (let i = 0; i <= 240; i++) { const y = LAB.c.f(x0 + (x1 - x0) * i / 240); if (isFinite(y)) vals.push(y); }
        vals.sort((p, q) => p - q);
        let lo = vals.length ? vals[Math.floor(vals.length * 0.04)] : -1, hi = vals.length ? vals[Math.ceil(vals.length * 0.96) - 1] : 1;
        lo = Math.min(lo, 0); hi = Math.max(hi, 0);
        if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
        const pad = (hi - lo) * 0.15; LAB.yr = [lo - pad, hi + pad];
      }
    }
    return LAB;
  }
  function labGraph(L) {
    const c = L.c, a = L.a, fa = c.f(a), h = 1e-4;
    const sl = (c.f(a) - c.f(a - h)) / h, sr = (c.f(a + h) - c.f(a)) / h;
    const kink = isFinite(sl) && isFinite(sr) && Math.abs(sl - sr) > 1e-2 * Math.max(1, Math.abs(sl));
    const m = c.df(a), ok = isFinite(fa) && isFinite(m) && !kink;
    const items = [{ fn: x => c.f(x), c: 'brand' }];
    if (L.showD) items.push({ fn: x => c.df(x), c: 'good', dash: true, w: 2.5 });
    if (L.showT && ok) items.push({ line: [a, fa], m, c: 'warn' });
    if (isFinite(fa)) items.push({ pt: [a, fa], c: 'warn' });
    if (L.showD && ok) items.push({ pt: [a, m], c: 'good' });
    const g = { x: L.xr, y: L.yr, xt: ticks(L.xr[0], L.xr[1]), yt: ticks(L.yr[0], L.yr[1]), items, caption: '함수 그래프' };
    let info;
    if (!isFinite(fa)) info = `x = ${gnum(a)} 에서 f(x) 의 값이 없습니다(정의되지 않는 점).`;
    else if (kink) info = `x = ${gnum(a)} 에서 왼쪽 기울기 ${gnum(sl)} 와 오른쪽 기울기 ${gnum(sr)} 가 달라 <b>미분할 수 없습니다</b>. 뾰족한 점에서는 접선을 하나로 정할 수 없습니다.`;
    else info = `f(${gnum(a)}) = ${gnum(fa)}, <b>f′(${gnum(a)}) = ${gnum(m)}</b> → 접선 ${tangentEq(m, a, fa)}${Math.abs(m) < 0.02 ? ' · <b>접선이 수평!</b> 극대·극소 후보' : m > 0 ? ' · 오르막' : ' · 내리막'}`;
    return { svg: graphSVG(g), info };
  }
  function tangentEq(m, a, fa) {
    const r = v => Math.round(v * 100) / 100;
    const xa = r(a) === 0 ? 'x' : `(x ${r(a) > 0 ? '−' : '+'} ${Math.abs(r(a))})`;
    const slope = r(m) === 0 ? '' : r(m) === 1 ? xa : r(m) === -1 ? '−' + xa : `${gnum(m)}${xa}`;
    const c = r(fa) === 0 ? '' : slope ? ` ${r(fa) > 0 ? '+' : '−'} ${Math.abs(r(fa))}` : gnum(fa);
    return `y = ${slope}${c}` + (slope || c ? '' : '0');
  }
  function labInner() {
    const L = labState(), P = UNIT.lab.presets || [];
    const head = `<div class="eyebrow">그래프 실험실 — 직접 함수를 넣어 보세요</div>
      <div class="lab-in"><span class="lab-fx">f(x) =</span><input id="labSrc" value="${esc(L.src)}" autocomplete="off" spellcheck="false" placeholder="예: x^3 - 3x"><button class="btn small" data-act="lab-draw">그리기</button></div>
      <div class="lab-presets">${P.map(q => `<button class="chip" data-act="lab-preset" data-src="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <p class="muted lab-help">곱하기는 생략 가능(2x, 3(x+1)) · 거듭제곱 ^ · sin cos tan exp ln log sqrt · 절댓값 |x| · pi, e</p>`;
    if (!L.c) return head + `<div class="feedback bad">식을 읽을 수 없어요: ${esc(L.err)}</div>`;
    const G = labGraph(L);
    return head + `
      <div class="formula">${K('f(x) = ' + L.c.tex, true)}</div>
      <div class="formula">${K("f'(x) = " + L.c.dtex, true)}</div>
      <div class="lab-toggles">
        <label><input type="checkbox" data-lab="showD" ${L.showD ? 'checked' : ''}> <i class="sw-d"></i>도함수 f′(x)</label>
        <label><input type="checkbox" data-lab="showT" ${L.showT ? 'checked' : ''}> <i class="sw-t"></i>접선</label>
      </div>
      <div class="g-slider"><label>접점 x = <b id="labA">${gnum(L.a)}</b></label><input type="range" id="labRange" min="${L.xr[0]}" max="${L.xr[1]}" step="${L.xr[1] - L.xr[0] <= 8 ? 0.05 : 0.1}" value="${L.a}"></div>
      <div class="graph-fig"><div class="g-svg" id="labSvg">${G.svg}</div><div class="g-info" id="labInfo">${G.info}</div></div>`;
  }
  function labRefresh(full) {
    const box = document.getElementById('labBox'); if (!box) return;
    if (full) { box.innerHTML = labInner(); bindLab(); return; }
    const G = labGraph(LAB);
    document.getElementById('labSvg').innerHTML = G.svg;
    document.getElementById('labInfo').innerHTML = G.info;
    document.getElementById('labA').textContent = gnum(LAB.a);
  }
  function bindLab() {
    const box = document.getElementById('labBox'); if (!box) return;
    const r = document.getElementById('labRange');
    if (r) r.addEventListener('input', () => { LAB.a = parseFloat(r.value); labRefresh(false); });
    const inp = document.getElementById('labSrc');
    if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') { LAB.src = inp.value; labRefresh(true); } });
    box.querySelectorAll('[data-lab]').forEach(cb => cb.addEventListener('change', () => { LAB[cb.dataset.lab] = cb.checked; labRefresh(false); }));
  }

  // ---------- 함수 그래프 (유도·예제·문제 공용) ----------
  // g = { x:[min,max], y:[min,max], xt:[눈금], yt:[눈금], xl:'가로 이름', yl:'세로 이름',
  //       items: 배열 또는 (p) => 배열, slider:{label,min,max,step,def,fmt}, info:(p) => 'html', caption }
  // 항목: {fn:f(x,p), c, w, dash, label} | {line:[x0,y0], m, c, dash, label} | {seg:[[x1,y1],[x2,y2]], c, dash}
  //       {pt:[x,y], c, label, guide, pos} | {text:[x,y], t, c, anchor}
  const GCOL = { brand: 'var(--brand)', warn: 'var(--warn)', good: 'var(--good)', bad: 'var(--bad)', faint: 'var(--faint)', ink: 'var(--fig-line)' };
  const GRAPHS = {};
  let graphSeq = 0;
  function gnum(v) { const r = Math.round(v * 100) / 100; return String(r).replace('-', '−'); }
  function graphSVG(g, pv) {
    const W = 360, H = 236, L = 38, Rm = 14, T = 12, B = 28;
    const [x0, x1] = g.x, [y0, y1] = g.y;
    const sx = x => L + (x - x0) / (x1 - x0) * (W - L - Rm), sy = y => T + (y1 - y) / (y1 - y0) * (H - T - B);
    const cid = 'gc' + (++graphSeq);
    const items = typeof g.items === 'function' ? g.items(pv) : g.items;
    const col = c => GCOL[c] || c || GCOL.brand;
    let grid = '', ax = '';
    (g.xt || []).forEach(t => { grid += `<line class="g-grid" x1="${sx(t)}" y1="${T}" x2="${sx(t)}" y2="${H - B}"/><text class="g-tick" x="${sx(t)}" y="${H - B + 15}" text-anchor="middle">${gnum(t)}</text>`; });
    (g.yt || []).forEach(t => { grid += `<line class="g-grid" x1="${L}" y1="${sy(t)}" x2="${W - Rm}" y2="${sy(t)}"/><text class="g-tick" x="${L - 5}" y="${sy(t) + 4}" text-anchor="end">${gnum(t)}</text>`; });
    const axY = y0 <= 0 && y1 >= 0 ? sy(0) : H - B, axX = x0 <= 0 && x1 >= 0 ? sx(0) : L;
    ax = `<line class="g-axis" x1="${L}" y1="${axY}" x2="${W - Rm}" y2="${axY}"/><line class="g-axis" x1="${axX}" y1="${T}" x2="${axX}" y2="${H - B}"/>`;
    if (g.xl) ax += `<text class="g-lab" x="${W - Rm}" y="${axY - 6}" text-anchor="end">${esc(g.xl)}</text>`;
    if (g.yl) ax += `<text class="g-lab" x="${axX + 6}" y="${T + 10}">${esc(g.yl)}</text>`;
    let body = '', top = '';
    const dash = d => d ? ' stroke-dasharray="6 5"' : '';
    items.forEach(it => {
      if (it.fn) {
        let d = '', pen = false;
        for (let i = 0; i <= 200; i++) {
          const x = x0 + (x1 - x0) * i / 200, y = it.fn(x, pv);
          if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(y).toFixed(1); pen = true;
        }
        body += `<path d="${d}" fill="none" stroke="${col(it.c)}" stroke-width="${it.w || 3}"${dash(it.dash)} stroke-linecap="round"/>`;
        if (it.label) { const lx = it.lx != null ? it.lx : x0 + (x1 - x0) * 0.86, ly = it.fn(lx, pv); top += `<text class="g-lab" x="${sx(lx) + 4}" y="${sy(ly) - 8}" fill="${col(it.c)}" text-anchor="end">${esc(it.label)}</text>`; }
      } else if (it.line) {
        const [px, py] = it.line, m = it.m;
        body += `<line x1="${sx(x0)}" y1="${sy(py + m * (x0 - px)).toFixed(1)}" x2="${sx(x1)}" y2="${sy(py + m * (x1 - px)).toFixed(1)}" stroke="${col(it.c)}" stroke-width="${it.w || 2}"${dash(it.dash)}/>`;
        if (it.label) { const lx = it.lx != null ? it.lx : px + (x1 - px) * 0.6, ly = py + m * (lx - px); top += `<text class="g-lab" x="${sx(lx)}" y="${sy(ly) + (it.below ? 16 : -8)}" fill="${col(it.c)}" text-anchor="middle">${esc(it.label)}</text>`; }
      } else if (it.seg) {
        const [[ax1, ay1], [ax2, ay2]] = it.seg;
        body += `<line x1="${sx(ax1)}" y1="${sy(ay1)}" x2="${sx(ax2)}" y2="${sy(ay2)}" stroke="${col(it.c)}" stroke-width="${it.w || 2}"${dash(it.dash)}/>`;
      } else if (it.pt) {
        const [px, py] = it.pt;
        if (it.guide) top += `<line class="g-guide" x1="${sx(px)}" y1="${sy(py)}" x2="${sx(px)}" y2="${axY}"/><line class="g-guide" x1="${sx(px)}" y1="${sy(py)}" x2="${axX}" y2="${sy(py)}"/>`;
        top += `<circle cx="${sx(px)}" cy="${sy(py)}" r="5.5" fill="${col(it.c)}" stroke="var(--card)" stroke-width="2"/>`;
        if (it.label) { const pos = { left: 'w', right: 'e', top: 'n', bottom: 's' }[it.pos] || it.pos || 'ne'; const dx = pos === 'n' || pos === 's' ? 0 : pos.includes('w') ? -9 : 9, dy = pos === 'e' || pos === 'w' ? 5 : pos.includes('s') ? 17 : -9; top += `<text class="g-lab" x="${sx(px) + dx}" y="${sy(py) + dy}" text-anchor="${dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'}">${esc(it.label)}</text>`; }
      } else if (it.text) {
        top += `<text class="g-lab" x="${sx(it.text[0])}" y="${sy(it.text[1])}" fill="${col(it.c || 'ink')}" text-anchor="${it.anchor || 'start'}">${esc(it.t)}</text>`;
      }
    });
    return `<svg class="fig graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.caption || '함수 그래프')}">
      <defs><clipPath id="${cid}"><rect x="${L}" y="${T}" width="${W - L - Rm}" height="${H - T - B}"/></clipPath></defs>
      ${grid}${ax}<g clip-path="url(#${cid})">${body}</g>${top}</svg>`;
  }
  function graphFig(g, key) {
    if (!g) return '';
    GRAPHS[key] = g;
    const pv = g.slider ? (g._v != null ? g._v : g.slider.def) : undefined;
    const sl = g.slider ? `<div class="g-slider"><div class="g-sl-head"><label>${esc(g.slider.label)} <b data-gval="${key}">${(g.slider.fmt || gnum)(pv)}</b></label>${g.slider.play ? `<button class="btn small ghost g-play" data-act="g-play" data-graph="${key}">▶ 재생</button>` : ''}</div><input type="range" class="g-range" data-graph="${key}" min="${g.slider.min}" max="${g.slider.max}" step="${g.slider.step}" value="${pv}"></div>` : '';
    return `<figure class="graph-fig" data-gkey="${key}">${sl}<div class="g-svg">${graphSVG(g, pv)}</div>${g.info ? `<div class="g-info">${g.info(pv)}</div>` : ''}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`;
  }
  let gAnim = null;
  function graphPlay(key) {
    const g = GRAPHS[key], r = app.querySelector(`.g-range[data-graph="${key}"]`); if (!g || !r) return;
    if (gAnim) { cancelAnimationFrame(gAnim.id); const same = gAnim.key === key; gAnim = null; if (same) return; }
    const sl = g.slider, down = sl.play === 'down', from = down ? sl.max : sl.min, to = down ? sl.min : sl.max, dur = 2600, t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 2);
      let v = from + (to - from) * e; v = Math.round(v / sl.step) * sl.step;
      r.value = v; r.dispatchEvent(new Event('input'));
      if (k < 1 && document.body.contains(r)) gAnim = { key, id: requestAnimationFrame(tick) }; else gAnim = null;
    };
    gAnim = { key, id: requestAnimationFrame(tick) };
  }
  function bindGraphs(root) {
    bindLab();
    root.querySelectorAll('.g-range').forEach(r => r.addEventListener('input', () => {
      const key = r.dataset.graph, g = GRAPHS[key]; if (!g) return;
      const v = parseFloat(r.value); g._v = v;
      const fig = r.closest('.graph-fig');
      fig.querySelector('.g-svg').innerHTML = graphSVG(g, v);
      fig.querySelector('[data-gval]').textContent = (g.slider.fmt || gnum)(v);
      const inf = fig.querySelector('.g-info'); if (inf) inf.innerHTML = g.info(v);
    }));
  }

  // ---------- 삽화와 움직이는 그림 ----------
  // 갈릴레이 빗면 실험 삽화 (직접 그린 SVG)
  // 공책 손그림 틀: 종이·줄·여백선 + 떨리는 선(pen) + 손글씨(txt)
  // 분수 그림 도우미: 원(피자)을 n등분해 k조각 색칠, 막대를 n등분해 k칸 색칠
  const FILL = { hl: '#5b5bf6', ac: '#f08c00', bad: '#e03131' };
  function PIE(cx, cy, r, n, k, col = 'ac', cls = 'art-pen') {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const p = `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
      d += i < k ? `<path d="${p}" fill="${FILL[col]}" fill-opacity="0.28" stroke="none"/>` : '';
    }
    let lines = n > 1 ? Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return `M${cx} ${cy} L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ') : '';
    return `${d}<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}" stroke-width="2.2"/>${lines ? `<path class="${cls}" d="${lines}" stroke-width="1.4"/>` : ''}`;
  }
  function BAR(x, y, w, h, n, k, col = 'ac', cls = 'art-pen', start = 0) {
    const cw = w / n;
    let s = '';
    for (let i = 0; i < n; i++) if (i >= start && i < start + k) s += `<rect x="${(x + i * cw).toFixed(1)}" y="${y}" width="${cw.toFixed(1)}" height="${h}" fill="${FILL[col]}" fill-opacity="0.28" stroke="none"/>`;
    const lines = Array.from({ length: n - 1 }, (_, i) => `M${(x + (i + 1) * cw).toFixed(1)} ${y} v${h}`).join(' ');
    return `${s}<path class="${cls}" d="M${x} ${y} h${w} v${h} h-${w} z ${lines}" stroke-width="1.8"/>`;
  }
  function SK(h, label, pen, txt) {
    const rules = Array.from({ length: Math.floor((h - 20) / 20) }, (_, i) => `<line class="art-rule" x1="0" y1="${24 + i * 20}" x2="360" y2="${24 + i * 20}" stroke-width="1"/>`).join('');
    return `<svg class="fig art art-sketch" viewBox="0 0 360 ${h}" role="img" aria-label="${esc(label)}">
      <rect class="art-paper" x="0" y="0" width="360" height="${h}" rx="10"/>${rules}
      <line class="art-margin" x1="30" y1="0" x2="30" y2="${h}" stroke-width="1.5"/>
      <g filter="url(#sketchy)" fill="none" stroke-linecap="round" stroke-linejoin="round">${pen}</g>${txt}</svg>`;
  }
  const ART = {
    // ---- 공책 손그림 그림들 (미분 단원 원리·알고 있었나요) ----
    // ---- 정수와 유리수 (공책 손그림) ----
    // ---- 문자와 식 (공책 손그림) ----
    // ---- 속력 (공책 손그림) ----
    // ---- 확률의 기초 (공책 손그림) ----
    // ---- 정비례와 반비례 (공책 손그림) ----
    // ---- 중력과 무게·질량 (공책 손그림) ----
    // ---- 일차함수 (공책 손그림) ----
    // ---- 근의 공식 (공책 손그림) ----
    // ---- 적분 (공책 손그림) ----
    // ---- 등가속도 운동 (공책 손그림) ----
    // ---- 역학적 에너지 보존 (공책 손그림) ----
    // ---- 만유인력 (공책 손그림) ----
    // ---- 덧셈과 뺄셈 (공책 손그림) ----
    // ---- 분수 (공책 손그림) ----
    // ---- 소수 (공책 손그림) ----
    'dc-intro'() {
      const X = v => 70 + (v - 9.5) * 1500;
      return SK(206, '100 m 기록 9.58초와 9.63초. 0.05초 차이로 금메달과 은메달이 갈린다. 1보다 작은 양을 정확히 쓰려면 소수가 필요하다', `
        <path class="art-pen" d="M50 140 H330" stroke-width="2"/>
        ${[9.5, 9.55, 9.6, 9.65].map(v => `<path class="art-pen" d="M${X(v)} 134 v12" stroke-width="1.6"/>`).join('')}
        ${[9.51, 9.52, 9.53, 9.54, 9.56, 9.57, 9.58, 9.59, 9.61, 9.62, 9.63, 9.64].map(v => `<path class="art-pen" d="M${X(v).toFixed(1)} 137 v6" stroke-width="1"/>`).join('')}
        <path class="art-accent-line" d="M${X(9.58)} 140 V86" stroke-width="2.4"/><path class="art-hl" d="M${X(9.63)} 140 V106" stroke-width="2.4"/>
        <path class="art-bad-line" d="M${X(9.58)} 170 H${X(9.63)} M${X(9.58)} 164 v12 M${X(9.63)} 164 v12" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">0.05초가 메달 색을 가른다</text>
        ${[9.5, 9.55, 9.6, 9.65].map(v => `<text class="art-hand" x="${X(v)}" y="158" font-size="10" text-anchor="middle">${v.toFixed(2)}</text>`).join('')}
        <text class="art-hand-accent" x="${X(9.58)}" y="78" font-size="12" font-weight="800" text-anchor="middle">금 9.58초</text>
        <text class="art-hand" x="${X(9.63)}" y="98" font-size="11" font-weight="800" text-anchor="middle">은 9.63초</text>
        <text class="art-hand-bad" x="${(X(9.58) + X(9.63)) / 2}" y="192" font-size="11" font-weight="800" text-anchor="middle">0.05초</text>`);
    },
    'dc-p-tenth'() {
      const g = 13, x0 = 60, y0 = 50;
      return SK(196, '1을 10등분한 한 칸이 0.1(1/10), 그 한 칸을 다시 10등분한 한 칸이 0.01(1/100). 오른쪽으로 한 자리 갈 때마다 1/10', `
        ${BAR(x0, y0, 130, 130, 1, 1, 'hl')}
        ${BAR(200, y0, 130, 130, 10, 1, 'ac')}
        <rect x="200" y="${y0}" width="13" height="13" fill="${FILL.bad}" fill-opacity="0.5"/>
        <path class="art-pen" d="${Array.from({ length: 9 }, (_, i) => `M200 ${y0 + (i + 1) * 13} h13`).join(' ')}" stroke-width="0.8"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1 → 0.1 → 0.01</text>
        <text class="art-hand" x="125" y="120" font-size="16" font-weight="800" text-anchor="middle">1</text>
        <text class="art-hand-accent" x="265" y="196" font-size="11" font-weight="800" text-anchor="middle">한 줄 0.1 = 1/10</text>
        <text class="art-hand-bad" x="218" y="${y0 + 10}" font-size="9" font-weight="800">← 0.01</text>`);
    },
    'dc-p-same'() {
      return SK(186, '0.5는 0.1이 5개, 0.50은 0.01이 50개. 칠한 넓이가 같으니 두 수는 같다', `
        ${BAR(60, 56, 260, 26, 10, 5, 'hl')}
        ${BAR(60, 106, 260, 26, 100, 50, 'ac')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">0.5 = 0.50</text>
        <text class="art-hand" x="60" y="98" font-size="11" font-weight="800">0.5 = 0.1이 5개</text>
        <text class="art-hand-accent" x="60" y="150" font-size="11" font-weight="800">0.50 = 0.01이 50개</text>
        <path class="art-pen" d="M190 50 V140" stroke-width="1.2" stroke-dasharray="4 4"/>
        <text class="art-hand" x="40" y="174" font-size="10">과학에서 0.50은 "둘째 자리까지 쟀다"는 뜻을 담기도</text>`);
    },
    'dc-p-compare'() {
      return SK(186, '0.8과 0.75: 소수 첫째 자리 8 > 7이라 0.8이 크다. 자릿수가 많다고 큰 것이 아니다', `
        ${BAR(60, 56, 260, 26, 10, 8, 'hl')}
        ${BAR(60, 106, 260, 26, 20, 15, 'ac')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">0.8 vs 0.75</text>
        <text class="art-hand" x="326" y="74" font-size="12" font-weight="800">0.8</text>
        <text class="art-hand-accent" x="326" y="124" font-size="12" font-weight="800">0.75</text>
        <text class="art-hand" x="40" y="162" font-size="11">첫째 자리부터: 8 > 7 → 0.8이 더 크다</text>
        <text class="art-hand-bad" x="40" y="180" font-size="10.5">자릿수가 많다고 큰 게 아니다</text>`);
    },
    'dc-p-align'() {
      return SK(186, '1.5 + 0.25: 소수점을 세로로 맞추면 일의 자리, 0.1의 자리, 0.01의 자리가 나란히 서서 같은 자리끼리 더할 수 있다. 1.75', `
        <path class="art-accent-line" d="M151 52 V148" stroke-width="1.4" stroke-dasharray="3 3"/>
        <path class="art-pen" d="M100 122 h110" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">소수점을 맞춰 세운다</text>
        <text class="art-hand" x="140" y="76" font-size="20" font-weight="800" text-anchor="end">1</text><text class="art-hand-accent" x="151" y="76" font-size="20" font-weight="800" text-anchor="middle">.</text><text class="art-hand" x="162" y="76" font-size="20" font-weight="800">5</text>
        <text class="art-hand" x="110" y="110" font-size="20" font-weight="800">+</text>
        <text class="art-hand" x="140" y="110" font-size="20" font-weight="800" text-anchor="end">0</text><text class="art-hand-accent" x="151" y="110" font-size="20" font-weight="800" text-anchor="middle">.</text><text class="art-hand" x="162" y="110" font-size="20" font-weight="800">25</text>
        <text class="art-hand-accent" x="140" y="146" font-size="20" font-weight="800" text-anchor="end">1</text><text class="art-hand-accent" x="151" y="146" font-size="20" font-weight="800" text-anchor="middle">.</text><text class="art-hand-accent" x="162" y="146" font-size="20" font-weight="800">75</text>
        <text class="art-hand" x="230" y="76" font-size="10.5">일 | 0.1 | 0.01</text>
        <text class="art-hand" x="230" y="96" font-size="10.5">같은 자리끼리</text>
        <text class="art-hand" x="230" y="112" font-size="10.5">세로로 나란히</text>`);
    },
    'dc-f-stevin'() {
      return SK(176, '스테빈은 소수점 대신 숫자 뒤에 동그라미 번호를 붙여 자리를 표시했다. 2.35를 2⓪ 3① 5②처럼 썼다', `
        ${[[90, '0'], [150, '1'], [210, '2']].map(c => `<circle class="art-accent-line" cx="${c[0] + 18}" cy="72" r="9" stroke-width="1.8"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">소수점 이전의 소수 (스테빈)</text>
        ${[[90, '2', '0'], [150, '3', '1'], [210, '5', '2']].map(c => `<text class="art-hand" x="${c[0]}" y="92" font-size="24" font-weight="800">${c[1]}</text><text class="art-hand-accent" x="${c[0] + 18}" y="76" font-size="11" font-weight="800" text-anchor="middle">${c[2]}</text>`).join('')}
        <text class="art-hand" x="260" y="90" font-size="15" font-weight="800">= 2.35</text>
        <text class="art-hand" x="40" y="140" font-size="10.5">⓪ 일의 자리, ① 1/10 자리, ② 1/100 자리</text>`);
    },
    'dc-f-small'() {
      return SK(186, '쌀 한 톨은 약 0.02 g, 머리카락 굵기는 약 0.07 mm. 아주 작은 양을 말할 때 소수가 필요하다', `
        <ellipse class="art-hl" cx="100" cy="90" rx="22" ry="11" stroke-width="2.4"/>
        <path class="art-accent-line" d="M200 60 q40 30 120 50" stroke-width="2.2"/>
        <path class="art-pen" d="M240 100 v24 M254 102 v24" stroke-width="1.2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">아주 작은 양</text>
        <text class="art-hand" x="100" y="136" font-size="11" text-anchor="middle">쌀 한 톨</text>
        <text class="art-hand" x="100" y="156" font-size="12" font-weight="800" text-anchor="middle">약 0.02 g</text>
        <text class="art-hand-accent" x="260" y="146" font-size="11" text-anchor="middle">머리카락 굵기</text>
        <text class="art-hand-accent" x="260" y="166" font-size="12" font-weight="800" text-anchor="middle">약 0.07 mm</text>`);
    },
    'dc-f-bank'() {
      const R = [['연 이자 3.0%', '1억 → 300만 원'], ['연 이자 3.1%', '1억 → 310만 원']];
      return SK(186, '이자율 0.1%포인트 차이도 1억 원이면 1년에 10만 원 차이. 은행과 환율은 소수 넷째 자리 이상까지 계산하기도 한다', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">작은 소수, 큰돈</text>
        ${R.map((r, i) => `<text class="${i ? 'art-hand-accent' : 'art-hand'}" x="60" y="${74 + i * 28}" font-size="13" font-weight="800">${r[0]}</text><text class="${i ? 'art-hand-accent' : 'art-hand'}" x="190" y="${74 + i * 28}" font-size="12">${r[1]}</text>`).join('')}
        <text class="art-hand-bad" x="60" y="144" font-size="11.5" font-weight="800">0.1% 차이 → 1년에 10만 원</text>
        <text class="art-hand" x="60" y="166" font-size="10">환율 예: 1달러 = 1,398.2500원 (예시 숫자)</text>`);
    },
    // ---- 약수와 배수 (공책 손그림) ----
    'dm-intro'() {
      const X = m => 60 + m * 5.4;
      return SK(196, '8분 버스와 12분 버스가 7시에 함께 출발하면, 8의 배수와 12의 배수가 처음 겹치는 24분 뒤(7시 24분)에 다시 함께 출발한다', `
        <path class="art-pen" d="M56 80 H330 M56 146 H330" stroke-width="1.8"/>
        ${[0, 8, 16, 24, 32, 40, 48].map(m => `<circle class="art-hl" cx="${X(m)}" cy="80" r="5" stroke-width="2"/>`).join('')}
        ${[0, 12, 24, 36, 48].map(m => `<circle class="art-accent-line" cx="${X(m)}" cy="146" r="5" stroke-width="2"/>`).join('')}
        ${[0, 24, 48].map(m => `<path class="art-bad-line" d="M${X(m)} 66 V160" stroke-width="1.8" stroke-dasharray="4 3"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">언제 다시 함께 출발할까?</text>
        <text class="art-hand" x="68" y="62" font-size="10.5">8분마다</text>
        <text class="art-hand-accent" x="68" y="124" font-size="10.5">12분마다</text>
        ${[0, 8, 16, 24, 32, 40, 48].map(m => `<text class="art-hand" x="${X(m)}" y="98" font-size="9" text-anchor="middle">${m}</text>`).join('')}
        ${[0, 12, 24, 36, 48].map(m => `<text class="art-hand-accent" x="${X(m)}" y="164" font-size="9" text-anchor="middle">${m}</text>`).join('')}
        <text class="art-hand-bad" x="${X(24)}" y="186" font-size="11" font-weight="800" text-anchor="middle">24분 뒤 함께!</text>`);
    },
    'dm-p-pairs'() {
      const P = [[1, 12], [2, 6], [3, 4]];
      return SK(196, '12 = 1 × 12 = 2 × 6 = 3 × 4. 약수를 하나 찾으면 짝도 약수. 같은 넓이 12인 직사각형 세 가지로 볼 수 있다', `
        ${P.map((p, i) => { const s = 11; const x = [56, 210, 280][i], y = 50; return `${BAR(x, y, p[1] * s, p[0] * s, p[1], 0)}${p[0] > 1 ? `<path class="art-pen" d="${Array.from({ length: p[0] - 1 }, (_, k) => `M${x} ${y + (k + 1) * s} h${p[1] * s}`).join(' ')}" stroke-width="1"/>` : ''}`; }).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">약수는 짝으로 나온다</text>
        <text class="art-hand" x="122" y="80" font-size="11" font-weight="800" text-anchor="middle">1 × 12</text>
        <text class="art-hand" x="243" y="90" font-size="11" font-weight="800" text-anchor="middle">2 × 6</text>
        <text class="art-hand" x="302" y="110" font-size="11" font-weight="800" text-anchor="middle">3 × 4</text>
        <text class="art-hand-accent" x="40" y="150" font-size="12" font-weight="800">12의 약수: 1, 2, 3 | 4, 6, 12</text>
        <text class="art-hand" x="40" y="172" font-size="10.5">작은 쪽부터 찾다가 짝이 겹치면 멈춘다</text>`);
    },
    'dm-p-gcd'() {
      return SK(196, '사탕 24개와 초콜릿 36개를 남김없이 똑같이 나눠 담으면 가장 많은 봉지는 최대공약수 12개, 봉지마다 사탕 2개와 초콜릿 3개', `
        ${Array.from({ length: 12 }, (_, b) => { const x = 50 + (b % 6) * 48, y = 50 + Math.floor(b / 6) * 56; return `<path class="art-pen" d="M${x} ${y + 6} q19 -10 38 0 v34 h-38 z" stroke-width="1.6"/>${[0, 1].map(k => `<circle class="art-hl" cx="${x + 9 + k * 9}" cy="${y + 22}" r="3.5" stroke-width="1.6"/>`).join('')}${[0, 1, 2].map(k => `<path class="art-accent-line" d="M${x + 6 + k * 9} ${y + 30} h6 v6 h-6 z" stroke-width="1.4"/>`).join('')}`; }).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">남김없이 똑같이 → 최대공약수</text>
        <text class="art-hand" x="40" y="180" font-size="11">24와 36의 최대공약수 = 12봉지</text>
        <text class="art-hand-accent" x="240" y="180" font-size="10.5" font-weight="800">봉지마다 ●2 ■3</text>`);
    },
    'dm-p-lcm'() {
      const X = m => 50 + m * 10.5;
      return SK(186, '8의 배수 8, 16, 24, 32…와 12의 배수 12, 24, 36… 중 처음 겹치는 24가 최소공배수. 다시 함께 만나는 때', `
        <path class="art-pen" d="M46 80 H330 M46 130 H330" stroke-width="1.6"/>
        ${[8, 16, 24].map((m, i) => `<path class="art-hl" d="M${X(m - 8)} 80 q${4 * 10.5} -26 ${8 * 10.5} 0" stroke-width="2"/>`).join('')}
        ${[12, 24].map(m => `<path class="art-accent-line" d="M${X(m - 12)} 130 q${6 * 10.5} -30 ${12 * 10.5} 0" stroke-width="2"/>`).join('')}
        <path class="art-bad-line" d="M${X(24)} 60 V146" stroke-width="2" stroke-dasharray="4 3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">다시 만나는 때 → 최소공배수</text>
        ${[0, 8, 16, 24].map(m => `<text class="art-hand" x="${X(m)}" y="96" font-size="10" text-anchor="middle">${m}</text>`).join('')}
        ${[0, 12, 24].map(m => `<text class="art-hand-accent" x="${X(m)}" y="146" font-size="10" text-anchor="middle">${m}</text>`).join('')}
        <text class="art-hand-bad" x="${X(24) + 8}" y="70" font-size="11" font-weight="800">24</text>
        <text class="art-hand" x="40" y="174" font-size="11">8과 12의 최소공배수 = 24</text>`);
    },
    'dm-p-product'() {
      return SK(176, '12 × 18 = 216, 최대공약수 6 × 최소공배수 36 = 216. 두 수의 곱은 최대공약수와 최소공배수의 곱과 같다', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">두 수의 곱 = 최대공약수 × 최소공배수</text>
        <text class="art-hand" x="60" y="76" font-size="15" font-weight="800">12 × 18 = 216</text>
        <text class="art-hand-accent" x="60" y="110" font-size="15" font-weight="800">6 × 36 = 216</text>
        <text class="art-hand" x="230" y="76" font-size="10.5">두 수</text>
        <text class="art-hand-accent" x="230" y="110" font-size="10.5">최대공약수 × 최소공배수</text>
        <text class="art-hand" x="40" y="150" font-size="10.5">하나를 알면 다른 하나를 바로 구한다 (이유는 중학교 소인수분해)</text>`);
    },
    'dm-f-cicada'() {
      const X = y => 50 + y * 3.8;
      return SK(196, '17년 매미와 주기가 4년인 천적은 68년마다 겹치지만, 주기가 6년인 매미는 12년마다 겹친다. 13, 17 같은 소수 주기는 천적과 덜 만난다는 가설', `
        <path class="art-pen" d="M46 80 H330 M46 140 H330" stroke-width="1.6"/>
        ${[0, 17, 34, 51, 68].map(y => `<circle class="art-accent-line" cx="${X(y)}" cy="80" r="5" stroke-width="2"/>`).join('')}
        ${Array.from({ length: 12 }, (_, k) => k * 6).filter(y => y <= 70).map(y => `<circle class="art-hl" cx="${X(y)}" cy="140" r="4" stroke-width="1.8"/>`).join('')}
        ${Array.from({ length: 18 }, (_, k) => k * 4).filter(y => y <= 70).map(y => `<path class="art-bad-line" d="M${X(y)} 104 v12" stroke-width="1.6"/>`).join('')}
        <path class="art-pen" d="M46 110 H330" stroke-width="1" stroke-dasharray="3 3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">소수 주기 매미 (가설)</text>
        <text class="art-hand-accent" x="46" y="66" font-size="10.5" font-weight="800">17년 매미: 68년마다 천적과 겹침</text>
        <text class="art-hand-bad" x="250" y="126" font-size="9.5">천적: 4년마다</text>
        <text class="art-hand" x="46" y="164" font-size="10.5">6년 매미였다면: 12년마다 겹침</text>
        <text class="art-hand" x="40" y="188" font-size="10">(숫자는 이해를 위한 예시)</text>`);
    },
    'dm-f-perfect'() {
      return SK(186, '완전수는 자기를 뺀 약수의 합이 자기 자신인 수: 6 = 1 + 2 + 3, 28 = 1 + 2 + 4 + 7 + 14. 다음은 496, 8128, 33550336. 홀수 완전수가 있는지는 아무도 모른다', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">완전수: 약수의 합 = 자기 자신</text>
        <text class="art-hand-accent" x="60" y="70" font-size="15" font-weight="800">6 = 1 + 2 + 3</text>
        <text class="art-hand-accent" x="60" y="100" font-size="15" font-weight="800">28 = 1 + 2 + 4 + 7 + 14</text>
        <text class="art-hand" x="60" y="132" font-size="12">496, 8128, 33550336, …</text>
        <text class="art-hand-bad" x="60" y="164" font-size="11" font-weight="800">홀수 완전수? 아직 아무도 모른다</text>`);
    },
    'dm-f-birthday'() {
      const D = ['월', '화', '수', '목', '금', '토', '일'];
      return SK(176, '365 ÷ 7 = 52 … 1. 1년은 52주 하고 1일이라, 올해 생일이 월요일이면 내년 생일은 대개 화요일(윤년이면 이틀 밀림)', `
        ${D.map((d, i) => `<path class="${i === 0 ? 'art-hl' : i === 1 ? 'art-accent-line' : 'art-pen'}" d="M${60 + i * 38} 60 h32 v32 h-32 z" stroke-width="${i < 2 ? 2.4 : 1.6}"/>`).join('')}
        <path class="art-accent-line" d="M76 100 q19 16 38 0 M108 96 l6 4 -6 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">생일 요일이 하루씩 밀린다</text>
        ${D.map((d, i) => `<text class="${i === 1 ? 'art-hand-accent' : 'art-hand'}" x="${76 + i * 38}" y="82" font-size="12" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        <text class="art-hand" x="40" y="136" font-size="11">365 ÷ 7 = 52 … 1 → 52주 + 1일</text>
        <text class="art-hand-accent" x="40" y="158" font-size="10.5" font-weight="800">윤년(366일)이면 이틀</text>`);
    },
    // ---- 혼합 계산의 순서 (공책 손그림) ----
    'oo-intro'() {
      return SK(196, '2 + 3 × 4를 앞에서부터 계산하면 5 × 4 = 20, 약속대로 곱셈 먼저 하면 2 + 12 = 14. 기본 계산기와 공학용 계산기의 답이 다를 수 있다', `
        <path class="art-pen" d="M60 60 h100 v110 h-100 z" stroke-width="2.2"/><path class="art-hl" d="M200 60 h100 v110 h-100 z" stroke-width="2.4"/>
        <path class="art-pen" d="M70 70 h80 v24 h-80 z M210 70 h80 v24 h-80 z" stroke-width="1.6"/>
        ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<path class="art-pen" d="M${72 + c * 26} ${104 + r * 20} h20 v14 h-20 z M${212 + c * 26} ${104 + r * 20} h20 v14 h-20 z" stroke-width="1"/>`).join('')).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">2 + 3 × 4 = ?</text>
        <text class="art-hand-bad" x="146" y="88" font-size="15" font-weight="800" text-anchor="end">20</text>
        <text class="art-hand-accent" x="286" y="88" font-size="15" font-weight="800" text-anchor="end">14</text>
        <text class="art-hand" x="110" y="188" font-size="10.5" text-anchor="middle">앞에서부터: 5 × 4</text>
        <text class="art-hand-accent" x="250" y="188" font-size="10.5" font-weight="800" text-anchor="middle">곱셈 먼저: 2 + 12</text>`);
    },
    'oo-p-mul'() {
      return SK(186, '2 + 3 × 4는 "2와, 3이 4묶음". 3 × 4 = 3 + 3 + 3 + 3이 한 덩어리라서 먼저 계산해 2 + 12 = 14', `
        ${[0, 1].map(k => `<circle class="art-hl" cx="${66 + k * 16}" cy="96" r="6" stroke-width="2"/>`).join('')}
        ${[0, 1, 2, 3].map(g => `<path class="art-accent-line" d="M${116 + g * 54} 78 h46 v36 h-46 z" stroke-width="1.8"/>${[0, 1, 2].map(k => `<circle class="art-accent-line" cx="${126 + g * 54 + k * 13}" cy="96" r="5" stroke-width="1.8"/>`).join('')}`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">곱셈은 한 덩어리</text>
        <text class="art-hand" x="74" y="134" font-size="11" text-anchor="middle">2</text>
        <text class="art-hand" x="100" y="102" font-size="16" font-weight="800" text-anchor="middle">+</text>
        <text class="art-hand-accent" x="221" y="134" font-size="11" font-weight="800" text-anchor="middle">3이 4묶음 = 12</text>
        <text class="art-hand-accent" x="40" y="168" font-size="13" font-weight="800">2 + 12 = 14</text>`);
    },
    'oo-p-left'() {
      return SK(186, '12 ÷ 3 × 2는 앞에서부터 (12 ÷ 3) × 2 = 8. 뒤를 먼저 하면 12 ÷ (3 × 2) = 2로 다른 답이 나온다', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">같은 등급끼리는 앞에서부터</text>
        <text class="art-hand" x="60" y="70" font-size="16" font-weight="800">12 ÷ 3 × 2</text>
        <text class="art-hand-accent" x="60" y="108" font-size="14" font-weight="800">(12 ÷ 3) × 2 = 8 ✓</text>
        <text class="art-hand-bad" x="60" y="140" font-size="14" font-weight="800" text-decoration="line-through">12 ÷ (3 × 2) = 2</text>
        <text class="art-hand" x="40" y="172" font-size="10.5">덧셈·뺄셈끼리도 앞에서부터</text>`);
    },
    'oo-p-why'() {
      return SK(186, '영수증 계산이 사람마다 다르면 큰일이다. 2개에 3000원인 빵과 1개에 500원인 우유: 2 × 3000 + 500 = 6500원. 헷갈리면 괄호로 분명하게', `
        <path class="art-pen" d="M70 44 h150 v130 l-10 -6 -10 6 -10 -6 -10 6 -10 -6 -10 6 -10 -6 -10 6 -10 -6 -10 6 -10 -6 -10 6 -10 -6 -10 6 z" stroke-width="2"/>
        <path class="art-pen" d="M84 120 h122" stroke-width="1.2" stroke-dasharray="3 3"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">모두가 같은 답을 얻어야</text>
        <text class="art-hand" x="84" y="72" font-size="11">빵 3000 × 2</text>
        <text class="art-hand" x="84" y="94" font-size="11">우유 500 × 1</text>
        <text class="art-hand-accent" x="84" y="142" font-size="12" font-weight="800">합계 6,500원</text>
        <text class="art-hand" x="236" y="80" font-size="10.5">2 × 3000 + 500</text>
        <text class="art-hand-accent" x="236" y="100" font-size="10.5" font-weight="800">= 6500 ✓</text>
        <text class="art-hand-bad" x="236" y="124" font-size="10.5">2 × 3500 ✗</text>
        <text class="art-hand" x="236" y="150" font-size="10">헷갈리면 괄호!</text>`);
    },
    'oo-p-swap'() {
      return SK(176, '곱셈끼리는 순서를 바꿔도 된다. 25 × 7 × 4 = 25 × 4 × 7 = 100 × 7 = 700. 짝을 맞추면 암산이 쉽다', `
        <path class="art-accent-line" d="M84 82 q60 -36 120 0" stroke-width="2" stroke-dasharray="5 4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">곱셈끼리는 짝 맞추기</text>
        <text class="art-hand" x="60" y="104" font-size="16" font-weight="800">25 × 7 × 4</text>
        <text class="art-hand-accent" x="60" y="136" font-size="16" font-weight="800">= (25 × 4) × 7 = 700</text>
        <text class="art-hand" x="240" y="104" font-size="10.5">25 × 4 = 100</text>`);
    },
    'oo-f-pemdas'() {
      const R = [['P', '괄호', 'Parentheses'], ['E', '지수', 'Exponents'], ['MD', '곱셈·나눗셈', '앞에서부터'], ['AS', '덧셈·뺄셈', '앞에서부터']];
      return SK(186, '영어권에서는 계산 순서를 PEMDAS로 외운다: 괄호, 지수, 곱셈·나눗셈, 덧셈·뺄셈', `
        ${R.map((r, i) => `<path class="${i === 0 ? 'art-accent-line' : 'art-hl'}" d="M60 ${44 + i * 32} h40 v26 h-40 z" stroke-width="2"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">PEMDAS</text>
        ${R.map((r, i) => `<text class="${i === 0 ? 'art-hand-accent' : 'art-hand'}" x="80" y="${62 + i * 32}" font-size="13" font-weight="800" text-anchor="middle">${r[0]}</text><text class="art-hand" x="116" y="${62 + i * 32}" font-size="11" font-weight="800">${i + 1}. ${r[1]}</text><text class="art-hand" x="230" y="${62 + i * 32}" font-size="10">${r[2]}</text>`).join('')}`);
    },
    'oo-f-divide'() {
      return SK(176, '대학 이상에서는 ÷ 기호 대신 분수 꼴로 써서 순서의 애매함을 없앤다. 8 ÷ 2는 8/2', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">÷ 대신 분수로</text>
        <text class="art-hand" x="70" y="96" font-size="20" font-weight="800">8 ÷ 2</text>
        <text class="art-hand" x="160" y="96" font-size="20">→</text>
        <text class="art-hand-accent" x="230" y="80" font-size="18" font-weight="800" text-anchor="middle">8</text>
        <path d="M210 88 h40" stroke="currentColor" class="art-accent-line" stroke-width="2"/>
        <text class="art-hand-accent" x="230" y="110" font-size="18" font-weight="800" text-anchor="middle">2</text>
        <text class="art-hand" x="40" y="150" font-size="10.5">무엇을 무엇으로 나누는지 한눈에 보인다</text>`);
    },
    'oo-f-phone'() {
      return SK(186, '휴대폰을 세로로 들면 기본 계산기(앞에서부터 20일 수 있음), 가로로 돌리면 공학용 계산기로 바뀌어 2 + 3 × 4를 14로 계산하는 경우가 많다', `
        <path class="art-pen" d="M70 44 h50 v100 h-50 z" stroke-width="2.4"/>
        <path class="art-hl" d="M190 74 h130 v62 h-130 z" stroke-width="2.4"/>
        <path class="art-pen" d="M136 94 q20 -20 40 0 M170 88 l6 6 -8 2" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">돌리면 바뀌는 계산기</text>
        <text class="art-hand" x="95" y="80" font-size="11" text-anchor="middle">기본</text>
        <text class="art-hand-bad" x="95" y="110" font-size="15" font-weight="800" text-anchor="middle">20?</text>
        <text class="art-hand" x="255" y="98" font-size="11" text-anchor="middle">공학용</text>
        <text class="art-hand-accent" x="255" y="124" font-size="15" font-weight="800" text-anchor="middle">14</text>
        <text class="art-hand" x="40" y="172" font-size="10">기기마다 다를 수 있음</text>`);
    },
    'fb-intro'() {
      return SK(206, '피자 한 판을 넷이 똑같이 나누면 한 사람 몫은 4조각 중 1조각, 1/4 판. 1 ÷ 4 = 1/4', `
        ${PIE(110, 112, 58, 4, 1, 'ac')}
        ${[0, 1, 2, 3].map(i => `<circle class="art-pen" cx="${210 + i * 32}" cy="86" r="8" stroke-width="2"/><path class="art-pen" d="M${210 + i * 32} 94 v18 M${200 + i * 32} 104 l10 -4 10 4" stroke-width="2"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">한 판을 넷이 나누면?</text>
        <text class="art-hand-accent" x="128" y="92" font-size="13" font-weight="800">1/4</text>
        <text class="art-hand" x="258" y="140" font-size="11" text-anchor="middle">4명</text>
        <text class="art-hand-accent" x="210" y="176" font-size="14" font-weight="800">1 ÷ 4 = 1/4 판</text>`);
    },
    'fb-p-div'() {
      return SK(196, '피자 3판을 4명이 나누려면 판마다 4조각으로 잘라 한 사람이 각 판에서 1조각씩. 1/4 조각 3개 = 3/4 판, 3 ÷ 4 = 3/4', `
        ${[0, 1, 2].map(i => PIE(70 + i * 70, 96, 30, 4, 1, 'ac')).join('')}
        ${PIE(310, 96, 32, 4, 3, 'ac', 'art-accent-line')}
        <path class="art-pen" d="M248 96 h20 M260 90 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">분수 = 나눗셈</text>
        <text class="art-hand" x="156" y="150" font-size="10.5" text-anchor="middle">판마다 1조각씩 → 한 사람 몫</text>
        <text class="art-hand-accent" x="310" y="150" font-size="12" font-weight="800" text-anchor="middle">3/4 판</text>
        <text class="art-hand-accent" x="40" y="182" font-size="12.5" font-weight="800">3 ÷ 4 = 3/4</text>`);
    },
    'fb-p-denom'() {
      const P = [[80, 2, '1/2'], [180, 4, '1/4'], [280, 8, '1/8']];
      return SK(186, '같은 피자를 2, 4, 8조각으로 나누면 한 조각은 점점 작아진다. 분모가 클수록 1/분모는 작다: 1/2 > 1/4 > 1/8', `
        ${P.map(p => PIE(p[0], 96, 40, p[1], 1, 'ac')).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">분모가 크면 조각은 작다</text>
        ${P.map(p => `<text class="art-hand-accent" x="${p[0]}" y="156" font-size="13" font-weight="800" text-anchor="middle">${p[1] === 2 ? '1/2' : p[1] === 4 ? '1/4' : '1/8'}</text>`).join('')}
        <text class="art-hand" x="130" y="160" font-size="14" font-weight="800" text-anchor="middle">&gt;</text><text class="art-hand" x="230" y="160" font-size="14" font-weight="800" text-anchor="middle">&gt;</text>
        <text class="art-hand" x="40" y="180" font-size="10.5">분모 = 몇 조각으로 나눴나</text>`);
    },
    'fb-p-whole'() {
      return SK(212, '작은 피자의 1/2과 큰 피자의 1/2은 양이 다르다. 24명의 1/3은 8명, 30명의 1/3은 10명. 무엇의 몇 분의 몇인지 함께 말해야 한다', `
        ${PIE(70, 80, 24, 2, 1, 'hl')}${PIE(160, 80, 40, 2, 1, 'ac')}
        ${BAR(60, 140, 192, 18, 3, 1, 'hl')}${BAR(60, 172, 240, 18, 3, 1, 'ac')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">"무엇의" 1/2인가?</text>
        <text class="art-hand" x="70" y="122" font-size="10" text-anchor="middle">작은 판 1/2</text>
        <text class="art-hand-accent" x="160" y="134" font-size="10" text-anchor="middle">큰 판 1/2</text>
        <text class="art-hand" x="256" y="154" font-size="10.5">24명의 1/3 = 8명</text>
        <text class="art-hand-accent" x="300" y="204" font-size="10" font-weight="800" text-anchor="end">30명의 1/3 = 10명</text>`);
    },
    'fb-p-improper'() {
      return SK(186, '7/4는 1/4 조각이 7개. 한 판(4/4)을 채우고 3조각이 남아 1과 3/4 판', `
        ${PIE(100, 96, 44, 4, 4, 'ac')}${PIE(210, 96, 44, 4, 3, 'ac')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">1보다 큰 분수</text>
        <text class="art-hand" x="100" y="160" font-size="11" text-anchor="middle">4/4 = 1</text>
        <text class="art-hand" x="210" y="160" font-size="11" text-anchor="middle">3/4</text>
        <text class="art-hand-accent" x="270" y="90" font-size="14" font-weight="800">7/4</text>
        <text class="art-hand-accent" x="270" y="112" font-size="12" font-weight="800">= 1과 3/4</text>`);
    },
    'fb-f-quarter'() {
      return SK(186, '1/4을 영어로 quarter. 1달러의 1/4인 25센트 동전도, 1시간의 1/4인 15분도 quarter', `
        <circle class="art-hl" cx="100" cy="96" r="40" stroke-width="2.4"/><circle class="art-hl" cx="100" cy="96" r="32" stroke-width="1.2"/>
        ${PIE(250, 96, 40, 4, 1, 'ac')}
        <path class="art-pen" d="M250 96 V64 M250 96 l22 0" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">quarter = 1/4</text>
        <text class="art-hand" x="100" y="102" font-size="16" font-weight="800" text-anchor="middle">25¢</text>
        <text class="art-hand" x="100" y="158" font-size="10.5" text-anchor="middle">1달러의 1/4</text>
        <text class="art-hand-accent" x="250" y="158" font-size="10.5" font-weight="800" text-anchor="middle">1시간의 1/4 = 15분</text>`);
    },
    'fb-f-egypt'() {
      return SK(176, '이집트식으로 2/5는 서로 다른 단위분수 1/3 + 1/15로 썼다. 1/5 + 1/5처럼 같은 단위분수를 두 번 쓰지 않았다', `
        ${BAR(60, 60, 240, 22, 5, 2, 'ac')}
        <path class="art-hl" d="M60 104 h80 v22 h-80 z" stroke-width="2"/><rect x="60" y="104" width="80" height="22" fill="${FILL.hl}" fill-opacity="0.28"/>
        <path class="art-accent-line" d="M140 104 h16 v22 h-16 z" stroke-width="2"/><rect x="140" y="104" width="16" height="22" fill="${FILL.ac}" fill-opacity="0.35"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">이집트식 분수</text>
        <text class="art-hand-accent" x="306" y="76" font-size="11" font-weight="800">2/5</text>
        <text class="art-hand" x="100" y="120" font-size="11" font-weight="800" text-anchor="middle">1/3</text>
        <text class="art-hand-accent" x="164" y="120" font-size="10.5" font-weight="800">+ 1/15</text>
        <text class="art-hand" x="40" y="160" font-size="10.5">1/5 + 1/5 (같은 조각 두 번)은 쓰지 않음</text>`);
    },
    'fb-f-half'() {
      return SK(186, '반은 1/2, 반의반은 1/2의 1/2인 1/4. 우리말로 된 분수 표현', `
        ${BAR(60, 52, 200, 24, 1, 1, 'hl')}${BAR(60, 92, 200, 24, 2, 1, 'ac')}${BAR(60, 132, 200, 24, 4, 1, 'bad')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">반, 반의반</text>
        <text class="art-hand" x="268" y="70" font-size="11">1</text>
        <text class="art-hand-accent" x="268" y="110" font-size="11" font-weight="800">반 = 1/2</text>
        <text class="art-hand-bad" x="268" y="150" font-size="11" font-weight="800">반의반 = 1/4</text>`);
    },
    // ---- 약분·통분과 분수의 덧셈·뺄셈 (공책 손그림) ----
    'fa-intro'() {
      const W = 240, X0 = 70;
      return SK(206, '1/2 + 1/3은 피자 반 판보다 많은 5/6. 분자끼리, 분모끼리 더한 2/5는 반 판보다도 적어 말이 안 된다', `
        <rect x="${X0}" y="56" width="${W / 2}" height="22" fill="${FILL.hl}" fill-opacity="0.28"/><rect x="${X0 + W / 2}" y="56" width="${W / 3}" height="22" fill="${FILL.ac}" fill-opacity="0.35"/>
        <path class="art-pen" d="M${X0} 56 h${W} v22 h-${W} z M${X0 + W / 2} 56 v22 M${X0 + W * 5 / 6} 56 v22" stroke-width="1.8"/>
        ${BAR(X0, 110, W, 22, 5, 2, 'bad')}
        <path class="art-pen" d="M${X0 + W / 2} 48 V150" stroke-width="1.2" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">1/2 + 1/3 = 2/5 ?</text>
        <text class="art-hand" x="${X0 + W / 4}" y="72" font-size="11" font-weight="800" text-anchor="middle">1/2</text>
        <text class="art-hand-accent" x="${X0 + W * 2 / 3}" y="72" font-size="11" font-weight="800" text-anchor="middle">1/3</text>
        <text class="art-hand-accent" x="${X0 + W + 4}" y="72" font-size="11" font-weight="800">= 5/6</text>
        <text class="art-hand-bad" x="${X0 + W + 4}" y="126" font-size="11" font-weight="800">2/5 ✗</text>
        <text class="art-hand" x="${X0 + W / 2 + 4}" y="166" font-size="10">반 판</text>
        <text class="art-hand-bad" x="40" y="194" font-size="10.5" font-weight="800">2/5는 반 판(1/2)보다도 작다 — 더했는데 줄어들 리 없다</text>`);
    },
    'fa-p-units'() {
      return SK(186, '1/2 조각과 1/3 조각은 크기가 달라 그냥 "조각 2개"라고 셀 수 없다. 사과 1개와 수박 1개를 과일 2개라고 해도 무게를 알 수 없는 것과 같다', `
        ${PIE(80, 90, 36, 2, 1, 'hl')}${PIE(170, 90, 36, 3, 1, 'ac')}
        <circle class="art-bad-line" cx="250" cy="100" r="12" stroke-width="2.2"/>
        <ellipse class="art-hl" cx="310" cy="96" rx="30" ry="24" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">크기가 다른 조각은 못 센다</text>
        <text class="art-hand" x="80" y="146" font-size="11" text-anchor="middle">1/2 조각</text>
        <text class="art-hand-accent" x="170" y="146" font-size="11" text-anchor="middle">1/3 조각</text>
        <text class="art-hand" x="280" y="146" font-size="10.5" text-anchor="middle">사과 1 + 수박 1</text>
        <text class="art-hand-bad" x="40" y="176" font-size="11" font-weight="800">"2조각"? "과일 2개"? → 양을 알 수 없다</text>`);
    },
    'fa-p-equiv'() {
      return SK(176, '1/2의 조각마다 다시 3등분하면 3/6. 조각 수는 3배, 조각 크기는 1/3배라 먹는 양은 그대로', `
        ${BAR(60, 56, 240, 24, 2, 1, 'hl')}${BAR(60, 106, 240, 24, 6, 3, 'ac')}
        <path class="art-pen" d="M180 48 V138" stroke-width="1.2" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1/2 = 3/6</text>
        <text class="art-hand" x="310" y="74" font-size="11" font-weight="800">1/2</text>
        <text class="art-hand-accent" x="310" y="124" font-size="11" font-weight="800">3/6</text>
        <text class="art-hand" x="40" y="160" font-size="10.5">분자 ×3, 분모 ×3 → 같은 길이</text>`);
    },
    'fa-p-lcm'() {
      return SK(196, '1/4 + 1/6을 12로 통분하면 3/12 + 2/12 = 5/12. 24로 통분해도 6/24 + 4/24 = 10/24 = 5/12로 답은 같지만 약분이 필요하다', `
        <rect x="60" y="58" width="${240 * 3 / 12}" height="22" fill="${FILL.hl}" fill-opacity="0.28"/><rect x="${60 + 240 * 3 / 12}" y="58" width="${240 * 2 / 12}" height="22" fill="${FILL.ac}" fill-opacity="0.35"/>
        ${BAR(60, 58, 240, 22, 12, 0)}
        <rect x="60" y="118" width="${240 * 6 / 24}" height="22" fill="${FILL.hl}" fill-opacity="0.28"/><rect x="${60 + 240 * 6 / 24}" y="118" width="${240 * 4 / 24}" height="22" fill="${FILL.ac}" fill-opacity="0.35"/>
        ${BAR(60, 118, 240, 22, 24, 0)}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1/4 + 1/6, 어떻게 통분해도 같다</text>
        <text class="art-hand-accent" x="60" y="100" font-size="11" font-weight="800">12로: 3/12 + 2/12 = 5/12 (바로 끝)</text>
        <text class="art-hand" x="60" y="160" font-size="11">24로: 6/24 + 4/24 = 10/24</text>
        <text class="art-hand" x="60" y="178" font-size="11">→ 약분해서 5/12</text>`);
    },
    'fa-p-mixed'() {
      return SK(196, '2와 1/3 + 1과 1/2: 자연수끼리 2 + 1 = 3, 분수끼리 1/3 + 1/2 = 5/6, 합쳐서 3과 5/6', `
        ${PIE(60, 76, 20, 1, 1, 'hl')}${PIE(106, 76, 20, 1, 1, 'hl')}${PIE(152, 76, 20, 3, 1, 'hl')}
        ${PIE(60, 136, 20, 1, 1, 'ac')}${PIE(152, 136, 20, 2, 1, 'ac')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">대분수 더하기</text>
        <text class="art-hand" x="190" y="82" font-size="11" font-weight="800">2와 1/3</text>
        <text class="art-hand-accent" x="190" y="142" font-size="11" font-weight="800">1과 1/2</text>
        <text class="art-hand" x="250" y="82" font-size="10.5">자연수: 2 + 1 = 3</text>
        <text class="art-hand" x="250" y="100" font-size="10.5">분수: 1/3 + 1/2</text>
        <text class="art-hand" x="250" y="116" font-size="10.5">= 2/6 + 3/6 = 5/6</text>
        <text class="art-hand-accent" x="40" y="184" font-size="13" font-weight="800">= 3과 5/6</text>`);
    },
    'fa-f-music'() {
      return SK(186, '4/4박자 한 마디: 2분음표 1/2 + 4분음표 1/4 + 8분음표 2개 1/8 + 1/8 = 정확히 1마디', `
        <path class="art-pen" d="M50 60 h290 M50 72 h290 M50 84 h290 M50 96 h290 M50 108 h290 M50 60 v48 M340 60 v48" stroke-width="1.2"/>
        <ellipse class="art-pen" cx="90" cy="96" rx="8" ry="6" stroke-width="2"/><path class="art-pen" d="M98 96 V60" stroke-width="2"/>
        <ellipse class="art-hl" cx="200" cy="90" rx="8" ry="6" stroke-width="5"/><path class="art-hl" d="M208 90 V56" stroke-width="2"/>
        <ellipse class="art-accent-line" cx="260" cy="90" rx="7" ry="5" stroke-width="5"/><ellipse class="art-accent-line" cx="300" cy="90" rx="7" ry="5" stroke-width="5"/>
        <path class="art-accent-line" d="M267 90 V58 M307 90 V58 M267 58 h40" stroke-width="2.4"/>
        ${BAR(50, 130, 290, 16, 8, 0)}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">악보 한 마디 = 1</text>
        <text class="art-hand" x="122" y="164" font-size="10.5" text-anchor="middle">1/2</text>
        <text class="art-hand" x="213" y="164" font-size="10.5" text-anchor="middle">1/4</text>
        <text class="art-hand-accent" x="285" y="164" font-size="10.5" text-anchor="middle">1/8 + 1/8</text>
        <text class="art-hand-accent" x="40" y="182" font-size="11" font-weight="800">1/2 + 1/4 + 1/8 + 1/8 = 1</text>`);
    },
    'fa-f-egypt'() {
      const row = (y, segs) => { let x = 60, s = ''; segs.forEach((g, i) => { const w = 240 * g; s += `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="20" fill="${i ? FILL.ac : FILL.hl}" fill-opacity="0.3"/>`; x += w; }); return s + `<path class="art-pen" d="M60 ${y} h240 v20 h-240 z" stroke-width="1.6"/>`; };
      return SK(176, '이집트식 단위분수: 5/6 = 1/2 + 1/3, 7/12 = 1/3 + 1/4', `${row(58, [1 / 2, 1 / 3])}${row(110, [1 / 3, 1 / 4])}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">단위분수로 쪼개기</text>
        <text class="art-hand" x="120" y="73" font-size="10.5" font-weight="800" text-anchor="middle">1/2</text><text class="art-hand-accent" x="220" y="73" font-size="10.5" font-weight="800" text-anchor="middle">1/3</text>
        <text class="art-hand" x="306" y="73" font-size="11">= 5/6</text>
        <text class="art-hand" x="100" y="125" font-size="10.5" font-weight="800" text-anchor="middle">1/3</text><text class="art-hand-accent" x="170" y="125" font-size="10.5" font-weight="800" text-anchor="middle">1/4</text>
        <text class="art-hand" x="306" y="125" font-size="11">= 7/12</text>
        <text class="art-hand" x="40" y="160" font-size="10.5">지금도 연구되는 단위분수 분해 문제</text>`);
    },
    'fa-f-series'() {
      const S = 130, x0 = 70, y0 = 46;
      const parts = [[x0, y0, S / 2, S, '1/2'], [x0 + S / 2, y0, S / 2, S / 2, '1/4'], [x0 + S / 2, y0 + S / 2, S / 4, S / 2, '1/8'], [x0 + S * 3 / 4, y0 + S / 2, S / 4, S / 4, '1/16'], [x0 + S * 3 / 4, y0 + S * 3 / 4, S / 8, S / 4, '']];
      return SK(196, '1/2 + 1/4 + 1/8 + 1/16 + …: 정사각형을 반씩 잘라 채워 가면 끝없이 더해 정확히 1이 된다', `
        ${parts.map((p, i) => `<rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[3]}" fill="${i % 2 ? FILL.ac : FILL.hl}" fill-opacity="${0.18 + i * 0.06}"/><path class="art-pen" d="M${p[0]} ${p[1]} h${p[2]} v${p[3]} h-${p[2]} z" stroke-width="1.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">반씩 끝없이 더하면</text>
        ${parts.slice(0, 4).map(p => `<text class="art-hand" x="${p[0] + p[2] / 2}" y="${p[1] + p[3] / 2 + 4}" font-size="${p[2] < 40 ? 9 : 11}" font-weight="800" text-anchor="middle">${p[4]}</text>`).join('')}
        <text class="art-hand" x="220" y="90" font-size="11">1/2 + 1/4 + 1/8 + …</text>
        <text class="art-hand-accent" x="220" y="112" font-size="13" font-weight="800">= 1</text>
        <text class="art-hand" x="220" y="136" font-size="10">정사각형 하나를</text>
        <text class="art-hand" x="220" y="150" font-size="10">빈틈없이 채운다</text>`);
    },
    // ---- 분수·소수의 곱셈과 나눗셈 (공책 손그림) ----
    'fm-intro'() {
      const G = 90, x0 = 60, y0 = 56;
      return SK(206, '1/2 × 1/3은 정사각형의 반의 1/3이라 1/6로 작아지고, 3 ÷ 1/2은 3 안에 1/2이 6번 들어가 6으로 커진다', `
        <rect x="${x0}" y="${y0}" width="${G / 2}" height="${G / 3}" fill="${FILL.ac}" fill-opacity="0.4"/>
        <rect x="${x0}" y="${y0}" width="${G / 2}" height="${G}" fill="${FILL.hl}" fill-opacity="0.15"/>
        <path class="art-pen" d="M${x0} ${y0} h${G} v${G} h-${G} z M${x0 + G / 2} ${y0} v${G} M${x0} ${y0 + G / 3} h${G} M${x0} ${y0 + G * 2 / 3} h${G}" stroke-width="1.8"/>
        ${[0, 1, 2].map(i => BAR(200, 60 + i * 30, 120, 20, 2, 2, 'ac')).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">곱했는데 작아지고, 나눴는데 커진다</text>
        <text class="art-hand-accent" x="${x0 + G / 2}" y="${y0 + G + 22}" font-size="12" font-weight="800" text-anchor="middle">1/2 × 1/3 = 1/6</text>
        <text class="art-hand" x="330" y="74" font-size="10">1</text><text class="art-hand" x="330" y="104" font-size="10">1</text><text class="art-hand" x="330" y="134" font-size="10">1</text>
        <text class="art-hand-accent" x="260" y="174" font-size="12" font-weight="800" text-anchor="middle">3 ÷ 1/2 = 6 (반쪽 6개)</text>`);
    },
    'fm-p-smaller'() {
      return SK(176, '× 1/2은 "~의 절반". 6 × 1/2 = 3. 1보다 작은 수를 곱하면 일부만 가져가므로 작아진다', `
        ${BAR(60, 70, 240, 28, 6, 3, 'ac')}
        <path class="art-accent-line" d="M60 108 h120" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">× 1/2 = 절반 가져가기</text>
        <text class="art-hand" x="310" y="90" font-size="11">6</text>
        <text class="art-hand-accent" x="120" y="126" font-size="12" font-weight="800" text-anchor="middle">6 × 1/2 = 3</text>
        <text class="art-hand" x="40" y="160" font-size="10.5">곱셈이 늘 커진다는 것은 자연수만의 경험</text>`);
    },
    'fm-p-bigger'() {
      return SK(176, '3 ÷ 1/2은 3 안에 1/2이 몇 번 들어가나: 1 안에 2번, 3 안에 6번. 작은 그릇으로 퍼낼수록 여러 번 퍼야 한다', `
        ${[0, 1, 2].map(i => BAR(60 + i * 90, 70, 80, 30, 2, 2, i % 2 ? 'hl' : 'ac')).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1/2 그릇으로 몇 번 퍼낼까</text>
        ${[0, 1, 2, 3, 4, 5].map(k => `<text class="art-hand" x="${80 + Math.floor(k / 2) * 90 + (k % 2) * 40}" y="90" font-size="11" font-weight="800" text-anchor="middle">${k + 1}</text>`).join('')}
        <text class="art-hand-accent" x="40" y="140" font-size="13" font-weight="800">3 ÷ 1/2 = 6</text>
        <text class="art-hand" x="40" y="162" font-size="10.5">작은 그릇일수록 더 여러 번</text>`);
    },
    'fm-p-flip'() {
      return SK(196, '3/4 ÷ 1/8: 3/4 = 6/8이라 1/8이 6번 들어간다. 3/4 × 8 = 6과 같다. 1/8로 나누기 = 8을 곱하기', `
        ${BAR(60, 56, 240, 24, 4, 3, 'hl')}${BAR(60, 100, 240, 24, 8, 6, 'ac')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">÷ 1/8 = × 8</text>
        <text class="art-hand" x="310" y="74" font-size="11" font-weight="800">3/4</text>
        <text class="art-hand-accent" x="310" y="118" font-size="11" font-weight="800">6/8</text>
        ${[0, 1, 2, 3, 4, 5].map(k => `<text class="art-hand-accent" x="${75 + k * 30}" y="118" font-size="10" font-weight="800" text-anchor="middle">${k + 1}</text>`).join('')}
        <text class="art-hand" x="40" y="156" font-size="11">3/4 ÷ 1/8 = 6 = 3/4 × 8</text>
        <text class="art-hand-accent" x="40" y="178" font-size="11.5" font-weight="800">c/d로 나누기 = × d/c (뒤집어 곱하기)</text>`);
    },
    'fm-p-decimal'() {
      const g = 11, x0 = 60, y0 = 46;
      return SK(196, '0.3 × 0.2: 가로 10칸 중 3칸, 세로 10칸 중 2칸이 겹친 6칸은 100칸 중 6칸이라 0.06. 소수 한 자리 × 한 자리 = 두 자리', `
        <rect x="${x0}" y="${y0}" width="${g * 3}" height="${g * 10}" fill="${FILL.hl}" fill-opacity="0.15"/>
        <rect x="${x0}" y="${y0}" width="${g * 10}" height="${g * 2}" fill="${FILL.ac}" fill-opacity="0.15"/>
        <rect x="${x0}" y="${y0}" width="${g * 3}" height="${g * 2}" fill="${FILL.ac}" fill-opacity="0.5"/>
        <path class="art-pen" d="${Array.from({ length: 11 }, (_, i) => `M${x0 + i * g} ${y0} v${g * 10} M${x0} ${y0 + i * g} h${g * 10}`).join(' ')}" stroke-width="0.8"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">0.3 × 0.2 = 0.06</text>
        <text class="art-hand" x="${x0 + g * 1.5}" y="${y0 + g * 10 + 14}" font-size="10" text-anchor="middle">0.3</text>
        <text class="art-hand" x="${x0 + g * 10 + 6}" y="${y0 + g + 4}" font-size="10">0.2</text>
        <text class="art-hand" x="200" y="100" font-size="11">3/10 × 2/10 = 6/100</text>
        <text class="art-hand-accent" x="200" y="122" font-size="13" font-weight="800">= 0.06</text>
        <text class="art-hand" x="200" y="150" font-size="10">소수 자릿수 1 + 1 = 2자리</text>`);
    },
    'fm-f-teacher'() {
      return SK(176, '분수 나눗셈은 미국 교사들 사이에서도 왜 되는지 설명하기 가장 어려운 초등 수학으로 자주 꼽힌다', `
        <path class="art-hl" d="M60 46 h240 v90 h-240 z" stroke-width="2.6"/>
        <path class="art-pen" d="M60 136 h240 M100 136 v20 M260 136 v20" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">설명하기 가장 어려운 계산</text>
        <text class="art-hand" x="180" y="84" font-size="16" font-weight="800" text-anchor="middle">a/b ÷ c/d = a/b × d/c</text>
        <text class="art-hand-bad" x="180" y="116" font-size="14" font-weight="800" text-anchor="middle">왜?</text>
        <text class="art-hand" x="40" y="172" font-size="10.5">→ "몇 번 들어가나"로 생각하면 보인다</text>`);
    },
    'fm-f-flip'() {
      return SK(176, '"나누기를 만나면 그 수는 물구나무서고 곱하기로 변신한다" — 2/3로 나누기는 3/2를 곱하기', `
        <path class="art-pen" d="M150 92 h50 M192 86 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">물구나무서는 분수</text>
        <text class="art-hand" x="80" y="100" font-size="20" font-weight="800">÷ 2/3</text>
        <text class="art-hand-accent" x="220" y="100" font-size="20" font-weight="800">× 3/2</text>
        <text class="art-hand" x="40" y="146" font-size="10.5">분모와 분자가 자리를 바꾸고, ÷는 ×로</text>`);
    },
    'fm-f-swap'() {
      const R = [['× 0.5', '÷ 2'], ['× 0.25', '÷ 4'], ['÷ 0.5', '× 2'], ['÷ 0.25', '× 4']];
      return SK(186, '0.5를 곱하는 것은 2로 나누기, 0.25를 곱하는 것은 4로 나누기. 0.5로 나누는 것은 2를 곱하기', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">암산용 바꿔치기</text>
        ${R.map((r, i) => `<text class="art-hand" x="150" y="${64 + i * 26}" font-size="14" font-weight="800" text-anchor="end">${r[0]}</text><text class="art-hand" x="176" y="${64 + i * 26}" font-size="14" text-anchor="middle">=</text><text class="art-hand-accent" x="200" y="${64 + i * 26}" font-size="14" font-weight="800">${r[1]}</text>`).join('')}
        <text class="art-hand" x="40" y="176" font-size="10.5">예: 48 × 0.25 = 48 ÷ 4 = 12</text>`);
    },
    'as-intro'() {
      const ten = (x, y, cls) => `<path class="${cls}" d="M${x} ${y} h8 v60 h-8 z" stroke-width="1.6"/>`;
      const one = (x, y, cls) => `<path class="${cls}" d="M${x} ${y} h8 v8 h-8 z" stroke-width="1.4"/>`;
      return SK(214, '47 + 38: 일의 자리 7 + 8 = 15에서 10개를 십 모형 하나로 묶어 십의 자리로 올리고 5만 남긴다. 4 + 3 + 1 = 8, 답은 85', `
        <path class="art-pen" d="M60 150 h90" stroke-width="2"/>
        ${[0, 1, 2, 3].map(i => ten(190 + i * 12, 60, 'art-hl')).join('')}${[0, 1, 2].map(i => ten(250 + i * 12, 60, 'art-pen')).join('')}
        ${Array.from({ length: 7 }, (_, i) => one(190 + (i % 4) * 11, 132 + Math.floor(i / 4) * 11, 'art-hl')).join('')}
        ${Array.from({ length: 8 }, (_, i) => one(250 + (i % 4) * 11, 132 + Math.floor(i / 4) * 11, 'art-pen')).join('')}
        <path class="art-accent-line" d="M186 128 h108 v28 h-108 z" stroke-width="1.8" stroke-dasharray="4 3"/>
        <path class="art-accent-line" d="M300 142 q30 0 30 -40 q0 -40 -14 -46 M310 60 l6 -4 2 8" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">받아올림은 묶음 하나</text>
        <text class="art-hand-accent" x="96" y="64" font-size="13" font-weight="800">1</text>
        <text class="art-hand" x="104" y="96" font-size="22" font-weight="800" text-anchor="middle" letter-spacing="6">47</text>
        <text class="art-hand" x="70" y="132" font-size="20" font-weight="800">+</text>
        <text class="art-hand" x="104" y="134" font-size="22" font-weight="800" text-anchor="middle" letter-spacing="6">38</text>
        <text class="art-hand-accent" x="104" y="180" font-size="22" font-weight="800" text-anchor="middle" letter-spacing="6">85</text>
        <text class="art-hand-accent" x="240" y="180" font-size="10.5" font-weight="800" text-anchor="middle">7 + 8 = 15 → 10개 묶기</text>
        <text class="art-hand" x="336" y="96" font-size="10" text-anchor="end">십의 자리로</text>
        <text class="art-hand" x="40" y="206" font-size="10.5">남은 5는 일의 자리에, 묶음 1은 십의 자리로</text>`);
    },
    'as-p-carry'() {
      return SK(186, '일의 자리 15개 가운데 10개는 묶음 1개로 바꿔 십의 자리로 보내고, 묶음에 들지 못한 5개만 남는다. 9 + 9 = 18이어도 묶음은 하나뿐', `
        ${Array.from({ length: 15 }, (_, i) => `<circle class="${i < 10 ? 'art-hl' : 'art-pen'}" cx="${60 + (i % 5) * 18 + (i >= 10 ? 0 : 0)}" cy="${72 + Math.floor(i / 5) * 20}" r="6" stroke-width="1.8"/>`).join('')}
        <path class="art-accent-line" d="M48 60 h96 v44 h-96 z" stroke-width="2" stroke-dasharray="5 3"/>
        <path class="art-pen" d="M160 82 h40 M192 76 l8 6 -8 6" stroke-width="2"/>
        <path class="art-accent-line" d="M216 60 h12 v100 h-12 z" stroke-width="2.4"/>
        ${Array.from({ length: 5 }, (_, i) => `<circle class="art-pen" cx="${270 + i * 16}" cy="140" r="6" stroke-width="1.8"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">15 = 묶음 1 + 낱개 5</text>
        <text class="art-hand-accent" x="96" y="140" font-size="10.5" font-weight="800" text-anchor="middle">10개 → 묶음 1</text>
        <text class="art-hand-accent" x="222" y="176" font-size="10.5" font-weight="800" text-anchor="middle">십의 자리 1</text>
        <text class="art-hand" x="302" y="166" font-size="10.5" text-anchor="middle">일의 자리 5</text>`);
    },
    'as-p-borrow'() {
      const ten = (x, cls, dash) => `<path class="${cls}" d="M${x} 56 h10 v70 h-10 z" stroke-width="1.8"${dash ? ' stroke-dasharray="4 3"' : ''}/>`;
      return SK(196, '52 − 27: 일의 자리 2에서 7을 뺄 수 없어 십 모형 하나를 풀어 낱개 10개로 바꾼다. 일의 자리 12, 십의 자리 4가 되어 12 − 7 = 5, 4 − 2 = 2, 답 25', `
        ${[0, 1, 2, 3].map(i => ten(60 + i * 16, 'art-hl')).join('')}${ten(124, 'art-bad-line', true)}
        <path class="art-pen" d="M150 92 h24 M166 86 l8 6 -8 6" stroke-width="2"/>
        ${Array.from({ length: 12 }, (_, i) => `<path class="${i < 2 ? 'art-hl' : 'art-accent-line'}" d="M${190 + (i % 4) * 14} ${60 + Math.floor(i / 4) * 16} h10 v10 h-10 z" stroke-width="1.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">받아내림은 묶음 하나 풀기</text>
        <text class="art-hand" x="100" y="146" font-size="10.5" text-anchor="middle">십 모형 5개 → 4개</text>
        <text class="art-hand-accent" x="216" y="122" font-size="10.5" font-weight="800" text-anchor="middle">낱개 2 + 10 = 12</text>
        <text class="art-hand" x="40" y="172" font-size="11.5">일: 12 − 7 = 5,  십: 4 − 2 = 2</text>
        <text class="art-hand-accent" x="260" y="172" font-size="13" font-weight="800">→ 25</text>`);
    },
    'as-p-inverse'() {
      return SK(186, '25 + 27 = 52이면 52 − 27 = 25, 52 − 25 = 27. 덧셈과 뺄셈은 서로 되돌리는 관계라 뺄셈은 덧셈으로 확인한다', `
        <path class="art-pen" d="M180 50 L100 140 H260 Z" stroke-width="2"/>
        <circle class="art-accent-line" cx="180" cy="50" r="18" stroke-width="2.4"/>
        <circle class="art-hl" cx="100" cy="140" r="18" stroke-width="2.4"/><circle class="art-hl" cx="260" cy="140" r="18" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">세 수 가족</text>
        <text class="art-hand-accent" x="180" y="55" font-size="13" font-weight="800" text-anchor="middle">52</text>
        <text class="art-hand" x="100" y="145" font-size="13" font-weight="800" text-anchor="middle">25</text><text class="art-hand" x="260" y="145" font-size="13" font-weight="800" text-anchor="middle">27</text>
        <text class="art-hand" x="236" y="80" font-size="10.5">25 + 27 = 52</text>
        <text class="art-hand" x="236" y="96" font-size="10.5">52 − 27 = 25</text>
        <text class="art-hand" x="236" y="112" font-size="10.5">52 − 25 = 27</text>
        <text class="art-hand-accent" x="40" y="176" font-size="10.5" font-weight="800">뺄셈 답은 덧셈으로 확인!</text>`);
    },
    'as-p-mental'() {
      const X = v => 56 + (v - 40) * 5.4;
      const Y2 = v => 50 + (v - 250) * 1.04;
      return SK(222, '47 + 38은 47 + 40 = 87에서 2를 빼 85. 500 − 273은 273에서 300까지 27, 300에서 500까지 200을 더해 227', `
        <path class="art-pen" d="M44 96 H340" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(47)} 92 Q${(X(47) + X(87)) / 2} 46 ${X(87)} 92" stroke-width="2.2"/>
        <path class="art-bad-line" d="M${X(87)} 100 Q${(X(85) + X(87)) / 2} 126 ${X(85)} 100" stroke-width="2.2"/>
        <path class="art-pen" d="M44 184 H340" stroke-width="1.8"/>
        <path class="art-hl" d="M${Y2(273)} 180 Q${(Y2(273) + Y2(300)) / 2} 150 ${Y2(300)} 180" stroke-width="2.2"/>
        <path class="art-accent-line" d="M${Y2(300)} 180 Q${(Y2(300) + Y2(500)) / 2} 130 ${Y2(500)} 180" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">딱 떨어지는 수를 징검다리로</text>
        <text class="art-hand" x="${X(47)}" y="114" font-size="10" text-anchor="middle">47</text>
        <text class="art-hand" x="${X(85) - 4}" y="114" font-size="10" text-anchor="end">85</text>
        <text class="art-hand" x="${X(87) + 4}" y="114" font-size="10">87</text>
        <text class="art-hand" x="${(X(47) + X(87)) / 2}" y="62" font-size="10.5" font-weight="800" text-anchor="middle">+40</text>
        <text class="art-hand-bad" x="${(X(85) + X(87)) / 2}" y="134" font-size="10.5" font-weight="800" text-anchor="middle">−2</text>
        ${[273, 300, 500].map(v => `<text class="art-hand" x="${Y2(v) + (v === 273 ? -4 : v === 300 ? 4 : 0)}" y="200" font-size="10" text-anchor="${v === 273 ? 'end' : v === 300 ? 'start' : 'middle'}">${v}</text>`).join('')}
        <text class="art-hand" x="${(Y2(273) + Y2(300)) / 2}" y="160" font-size="10" font-weight="800" text-anchor="middle">+27</text>
        <text class="art-hand-accent" x="${(Y2(300) + Y2(500)) / 2}" y="148" font-size="10.5" font-weight="800" text-anchor="middle">+200</text>
        <text class="art-hand" x="60" y="134" font-size="10.5" font-weight="800">47 + 38 = 87 − 2 = 85</text>
        <text class="art-hand-accent" x="40" y="216" font-size="10.5" font-weight="800">500 − 273 = 27 + 200 = 227 (거스름돈 세기)</text>`);
    },
    'as-f-abacus'() {
      const cols = [3, 0, 7, 5, 2];
      return SK(186, '주판은 위 알 하나가 5, 아래 알 하나가 1. 주판으로 훈련한 사람은 머릿속에 주판을 그려 수십 자리 덧셈을 몇 초 만에 하기도 한다', `
        <path class="art-pen" d="M70 46 h220 v120 h-220 z M70 82 h220" stroke-width="2.4"/>
        ${cols.map((d, i) => { const x = 100 + i * 40; const up = d >= 5; const lows = d % 5; return `<path class="art-pen" d="M${x} 46 v120" stroke-width="1.2"/><ellipse class="${up ? 'art-accent-line' : 'art-pen'}" cx="${x}" cy="${up ? 74 : 56}" rx="12" ry="6" stroke-width="2"/>${[0, 1, 2, 3].map(k => `<ellipse class="${k < lows ? 'art-hl' : 'art-pen'}" cx="${x}" cy="${k < lows ? 92 + k * 13 : 116 + k * 13}" rx="12" ry="6" stroke-width="${k < lows ? 2.2 : 1.4}"/>`).join('')}`; }).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">머릿속 주판</text>
        <text class="art-hand" x="300" y="70" font-size="10">위 알 = 5</text><text class="art-hand" x="300" y="110" font-size="10">아래 알 = 1</text>
        <text class="art-hand-accent" x="180" y="182" font-size="11" font-weight="800" text-anchor="middle">3 0 7 5 2</text>`);
    },
    'as-f-odometer'() {
      const A = '09999'.split(''), B = '10000'.split('');
      return SK(176, '주행거리계는 숫자 바퀴가 9에서 0으로 넘어갈 때 옆 바퀴를 하나 올리는 받아올림 장치다', `
        ${A.map((d, i) => `<path class="art-pen" d="M${60 + i * 26} 60 h22 v32 h-22 z" stroke-width="2"/>`).join('')}
        ${B.map((d, i) => `<path class="${i === 0 ? 'art-accent-line' : 'art-hl'}" d="M${60 + i * 26} 116 h22 v32 h-22 z" stroke-width="2"/>`).join('')}
        <path class="art-pen" d="M200 76 q30 0 30 30 q0 26 -30 26 M206 126 l-6 6 8 4" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">계기판의 받아올림</text>
        ${A.map((d, i) => `<text class="art-hand" x="${71 + i * 26}" y="83" font-size="16" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        ${B.map((d, i) => `<text class="${i === 0 ? 'art-hand-accent' : 'art-hand'}" x="${71 + i * 26}" y="139" font-size="16" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        <text class="art-hand" x="244" y="110" font-size="10.5">+1 km</text>
        <text class="art-hand-accent" x="244" y="140" font-size="10.5" font-weight="800">9 → 0, 옆으로 올림</text>`);
    },
    'as-f-pascal'() {
      return SK(186, '보수로 뺄셈을 덧셈으로 바꾸기: 27의 100에 대한 보수는 73. 52 − 27 대신 52 + 73 = 125를 계산하고 맨 앞 1(100)을 떼면 25', `
        <path class="art-hl" d="M60 60 h100 v26 h-100 z" stroke-width="2"/>
        <path class="art-accent-line" d="M200 60 h120 v26 h-120 z" stroke-width="2.2"/>
        <path class="art-pen" d="M166 73 h28 M186 67 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">빼기를 더하기로 (보수)</text>
        <text class="art-hand" x="110" y="78" font-size="13" font-weight="800" text-anchor="middle">52 − 27</text>
        <text class="art-hand-accent" x="260" y="78" font-size="13" font-weight="800" text-anchor="middle">52 + 73</text>
        <text class="art-hand" x="200" y="112" font-size="11">27 + 73 = 100 → 73은 27의 보수</text>
        <text class="art-hand" x="200" y="132" font-size="11">52 + 73 = <tspan class="art-hand-bad" text-decoration="line-through">1</tspan>25</text>
        <text class="art-hand-accent" x="200" y="156" font-size="12" font-weight="800">→ 25</text>
        <text class="art-hand" x="40" y="176" font-size="10.5">파스칼의 계산기, 오늘날 컴퓨터도 같은 아이디어</text>`);
    },
    // ---- 곱셈과 곱셈구구 (공책 손그림) ----
    'mu-intro'() {
      return SK(206, '사과 5개씩 든 봉지 8개: 5를 여덟 번 더하는 대신 5 × 8 = 40으로 한 번에 쓴다', `
        ${Array.from({ length: 8 }, (_, b) => { const x = 50 + (b % 4) * 72, y = 50 + Math.floor(b / 4) * 62; return `<path class="art-hl" d="M${x} ${y + 8} q30 -14 60 0 v36 h-60 z" stroke-width="1.8"/>${Array.from({ length: 5 }, (_, k) => `<circle class="art-bad-line" cx="${x + 10 + k * 10}" cy="${y + 28 + (k % 2) * 8}" r="4" stroke-width="1.6"/>`).join('')}`; }).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">5개씩 8봉지</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">5 + 5 + 5 + 5 + 5 + 5 + 5 + 5 = 40</text>
        <text class="art-hand-accent" x="248" y="186" font-size="14" font-weight="800">5 × 8 = 40</text>`);
    },
    'mu-p-comm'() {
      const grid = (ox, oy, c, r, cls) => Array.from({ length: c * r }, (_, i) => `<circle class="${cls}" cx="${ox + (i % c) * 18}" cy="${oy + Math.floor(i / c) * 18}" r="6" stroke-width="2"/>`).join('');
      return SK(186, '사탕을 가로 3개씩 4줄로 놓으면 3 × 4. 이 배열을 90° 돌리면 가로 4개씩 3줄로 4 × 3. 같은 사탕을 다르게 셌을 뿐이니 둘 다 12', `
        ${grid(70, 60, 3, 4, 'art-hl')}
        <path class="art-pen" d="M150 90 q20 -24 40 0 M184 84 l6 6 -8 2" stroke-width="2"/>
        ${grid(220, 70, 4, 3, 'art-accent-line')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">돌려도 개수는 같다</text>
        <text class="art-hand" x="88" y="148" font-size="12" font-weight="800" text-anchor="middle">3 × 4</text>
        <text class="art-hand" x="170" y="70" font-size="10" text-anchor="middle">90° 돌리기</text>
        <text class="art-hand-accent" x="247" y="138" font-size="12" font-weight="800" text-anchor="middle">4 × 3</text>
        <text class="art-hand" x="40" y="174" font-size="11">둘 다 12개</text>`);
    },
    'mu-p-split'() {
      return SK(186, '23 × 4를 넓이로: 가로 23을 20과 3으로 나누면 20 × 4 = 80과 3 × 4 = 12, 합해서 92. 세로셈은 이것을 정리해 쓴 것', `
        <path class="art-hl" d="M60 60 h200 v80 h-200 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M260 60 h40 v80 h-40 z" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">23 = 20 + 3 으로 나눠 곱하기</text>
        <text class="art-hand" x="160" y="54" font-size="11" text-anchor="middle">20</text><text class="art-hand-accent" x="280" y="54" font-size="11" text-anchor="middle">3</text>
        <text class="art-hand" x="52" y="104" font-size="11" text-anchor="end">4</text>
        <text class="art-hand" x="160" y="106" font-size="14" font-weight="800" text-anchor="middle">20 × 4 = 80</text>
        <text class="art-hand-accent" x="280" y="106" font-size="11" font-weight="800" text-anchor="middle">12</text>
        <text class="art-hand-accent" x="180" y="170" font-size="13" font-weight="800" text-anchor="middle">80 + 12 = 92</text>`);
    },
    'mu-p-ten'() {
      return SK(186, '37 × 10: 3은 백의 자리로, 7은 십의 자리로 한 칸씩 옮겨 가고 빈 일의 자리에 0이 들어가 370', `
        <path class="art-pen" d="M80 56 h180 v100 h-180 z M80 80 h180 M140 56 v100 M200 56 v100 M80 118 h180" stroke-width="1.6"/>
        <path class="art-accent-line" d="M170 104 q-10 12 -30 22 M146 120 l-6 6 8 2 M230 104 q-10 12 -30 22 M206 120 l-6 6 8 2" stroke-width="1.8"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">10배 = 한 자리 위로</text>
        ${['백', '십', '일'].map((t, i) => `<text class="art-hand" x="${110 + i * 60}" y="74" font-size="11" font-weight="800" text-anchor="middle">${t}</text>`).join('')}
        <text class="art-hand" x="170" y="106" font-size="18" font-weight="800" text-anchor="middle">3</text><text class="art-hand" x="230" y="106" font-size="18" font-weight="800" text-anchor="middle">7</text>
        <text class="art-hand-accent" x="110" y="146" font-size="18" font-weight="800" text-anchor="middle">3</text><text class="art-hand-accent" x="170" y="146" font-size="18" font-weight="800" text-anchor="middle">7</text><text class="art-hand-bad" x="230" y="146" font-size="18" font-weight="800" text-anchor="middle">0</text>
        <text class="art-hand" x="272" y="106" font-size="11">37</text><text class="art-hand-accent" x="272" y="146" font-size="11" font-weight="800">370</text>
        <text class="art-hand-bad" x="230" y="176" font-size="10" text-anchor="middle">빈자리에 0</text>`);
    },
    'mu-p-nine'() {
      const R = Array.from({ length: 10 }, (_, i) => 9 * (i + 1));
      return SK(206, '9단: 09, 18, 27, …, 90. 십의 자리는 1씩 커지고 일의 자리는 1씩 작아진다. 9 = 10 − 1이라 9 × 7 = 70 − 7 = 63', `
        <path class="art-hl" d="M150 50 v130" stroke-width="1.2" stroke-dasharray="3 3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">9단의 비밀</text>
        ${R.map((v, i) => { const s = String(v).padStart(2, '0'), x = 70 + (i % 2) * 0, y = 54 + i * 14; return `<text class="art-hand" x="80" y="${y}" font-size="10.5" text-anchor="end">9 × ${i + 1} =</text><text class="art-hand" x="100" y="${y}" font-size="11.5" font-weight="800">${s[0]}</text><text class="art-hand-accent" x="112" y="${y}" font-size="11.5" font-weight="800">${s[1]}</text>`; }).join('')}
        <text class="art-hand" x="170" y="70" font-size="11">십의 자리: 0, 1, 2, … ↑</text>
        <text class="art-hand-accent" x="170" y="90" font-size="11" font-weight="800">일의 자리: 9, 8, 7, … ↓</text>
        <text class="art-hand" x="170" y="130" font-size="11">9 = 10 − 1 이니까</text>
        <text class="art-hand-accent" x="170" y="150" font-size="12" font-weight="800">9 × 7 = 70 − 7 = 63</text>`);
    },
    'mu-f-fingers'() {
      const X = i => 70 + i * 24;
      return SK(196, '9 × 4: 열 손가락 중 왼쪽에서 네 번째를 접으면 그 왼쪽에 3개, 오른쪽에 6개가 남아 36', `
        ${Array.from({ length: 10 }, (_, i) => { const fold = i === 3; return `<path class="${fold ? 'art-bad-line' : i < 3 ? 'art-hl' : 'art-accent-line'}" d="M${X(i) - 6} 140 V${fold ? 124 : 76} q6 -10 12 0 V140" stroke-width="2.2"/>`; }).join('')}
        <path class="art-pen" d="M56 140 H${X(9) + 14}" stroke-width="2"/>
        <path class="art-hl" d="M${X(0) - 8} 150 H${X(2) + 8}" stroke-width="2"/>
        <path class="art-accent-line" d="M${X(4) - 8} 150 H${X(9) + 8}" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">손가락 9단: 9 × 4</text>
        ${Array.from({ length: 10 }, (_, i) => `<text class="art-hand" x="${X(i)}" y="66" font-size="9" text-anchor="middle">${i + 1}</text>`).join('')}
        <text class="art-hand-bad" x="${X(3)}" y="116" font-size="9.5" font-weight="800" text-anchor="middle">접기</text>
        <text class="art-hand" x="${X(1)}" y="168" font-size="11" font-weight="800" text-anchor="middle">3개 → 30</text>
        <text class="art-hand-accent" x="${X(6.5)}" y="168" font-size="11" font-weight="800" text-anchor="middle">6개 → 6</text>
        <text class="art-hand-accent" x="330" y="110" font-size="18" font-weight="800" text-anchor="end">36</text>
        <text class="art-hand" x="40" y="188" font-size="10">9 × n: 왼쪽에서 n번째 손가락을 접는다</text>`);
    },
    'mu-f-ones'() {
      const R = [['11 × 11', '121'], ['111 × 111', '12321'], ['1111 × 1111', '1234321'], ['11111 × 11111', '123454321']];
      return SK(186, '11 × 11 = 121, 111 × 111 = 12321, 1111 × 1111 = 1234321, 11111 × 11111 = 123454321. 1로만 된 수를 곱하면 대칭인 수가 나온다(9자리까지)', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1로만 된 수의 곱</text>
        ${R.map((r, i) => `<text class="art-hand" x="170" y="${66 + i * 26}" font-size="12" text-anchor="end">${r[0]} =</text><text class="art-hand-accent" x="250" y="${66 + i * 26}" font-size="14" font-weight="800" text-anchor="middle">${r[1]}</text>`).join('')}
        <text class="art-hand" x="40" y="176" font-size="10.5">가운데를 중심으로 좌우 대칭 (1이 9개까지)</text>`);
    },
    'mu-f-chess'() {
      return SK(196, '체스판 첫 칸에 쌀 1톨, 다음 칸 2톨, 4톨… 두 배씩 64칸째에는 2⁶³ ≈ 922경 톨. 전 세계가 수백 년 먹을 쌀보다 많다는 옛이야기', `
        ${Array.from({ length: 64 }, (_, i) => `<path class="art-pen" d="M${50 + (i % 8) * 16} ${50 + Math.floor(i / 8) * 16} h16 v16 h-16 z" stroke-width="0.8"/>`).join('')}
        ${[0, 1, 2, 3, 4, 5].map(k => `<path class="art-accent-line" d="M${200 + k * 22} 170 v-${Math.min(120, Math.pow(2, k) * 3.6)}" stroke-width="12" stroke-linecap="butt"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">두 배씩 64칸</text>
        ${['1', '2', '4', '8', '16', '32'].map((t, k) => `<text class="art-hand" x="${200 + k * 22}" y="184" font-size="9.5" text-anchor="middle">${t}</text>`).join('')}
        <text class="art-hand" x="114" y="192" font-size="10" text-anchor="middle">64칸</text>
        <text class="art-hand-accent" x="200" y="50" font-size="11" font-weight="800">64칸째: 2⁶³ ≈ 922경 톨</text>`);
    },
    // ---- 나눗셈 (공책 손그림) ----
    'dv-intro'() {
      return SK(214, '사탕 17개를 5명에게 3개씩 주면 15개, 2개가 남는다. 학생 32명을 한 대에 10명씩 태우면 3대로는 2명이 남아 4대가 필요하다', `
        ${Array.from({ length: 5 }, (_, p) => `<circle class="art-pen" cx="${60 + p * 46}" cy="60" r="8" stroke-width="2"/><path class="art-pen" d="M${60 + p * 46} 68 v14" stroke-width="2"/>${[0, 1, 2].map(k => `<circle class="art-hl" cx="${48 + p * 46 + k * 12}" cy="98" r="5" stroke-width="1.8"/>`).join('')}`).join('')}
        <circle class="art-bad-line" cx="300" cy="98" r="5" stroke-width="1.8"/><circle class="art-bad-line" cx="314" cy="98" r="5" stroke-width="1.8"/>
        ${[0, 1, 2, 3].map(b => `<path class="${b === 3 ? 'art-accent-line' : 'art-pen'}" d="M${50 + b * 72} 140 h60 v30 h-60 z" stroke-width="2"/><circle class="art-pen" cx="${60 + b * 72}" cy="172" r="4" stroke-width="1.6"/><circle class="art-pen" cx="${100 + b * 72}" cy="172" r="4" stroke-width="1.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">남는 것을 어떻게 할까?</text>
        <text class="art-hand-bad" x="307" y="118" font-size="10" font-weight="800" text-anchor="middle">남음 2</text>
        <text class="art-hand" x="40" y="128" font-size="10.5">17 ÷ 5 = 3 … 2</text>
        ${[0, 1, 2].map(b => `<text class="art-hand" x="${80 + b * 72}" y="160" font-size="10" text-anchor="middle">10명</text>`).join('')}
        <text class="art-hand-accent" x="296" y="160" font-size="10" font-weight="800" text-anchor="middle">2명</text>
        <text class="art-hand-accent" x="40" y="204" font-size="10.5" font-weight="800">32 ÷ 10 = 3 … 2 → 버스는 4대</text>`);
    },
    'dv-p-two'() {
      return SK(196, '12개를 3명이 똑같이 나누면 한 명에 4개(똑같이 나누기), 12개를 3개씩 담으면 4봉지(몇 번 덜어 내기). 둘 다 12 ÷ 3 = 4', `
        ${[0, 1, 2].map(p => `<ellipse class="art-hl" cx="${70 + p * 46}" cy="110" rx="20" ry="8" stroke-width="2"/>${[0, 1, 2, 3].map(k => `<circle class="art-bad-line" cx="${62 + p * 46 + (k % 2) * 14}" cy="${90 - Math.floor(k / 2) * 12}" r="5" stroke-width="1.6"/>`).join('')}`).join('')}
        <path class="art-pen" d="M180 46 V180" stroke-width="1.2" stroke-dasharray="4 5"/>
        ${[0, 1, 2, 3].map(b => `<path class="art-accent-line" d="M${196 + b * 38} 84 h30 v30 h-30 z" stroke-width="2"/>${[0, 1, 2].map(k => `<circle class="art-bad-line" cx="${204 + b * 38 + k * 8}" cy="${100 + (k % 2) * 6}" r="3.5" stroke-width="1.4"/>`).join('')}`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">같은 12 ÷ 3, 다른 질문</text>
        <text class="art-hand" x="116" y="146" font-size="10.5" font-weight="800" text-anchor="middle">똑같이 나누기</text>
        <text class="art-hand" x="116" y="164" font-size="10" text-anchor="middle">3명 → 한 명에 4개</text>
        <text class="art-hand-accent" x="266" y="146" font-size="10.5" font-weight="800" text-anchor="middle">덜어 내기</text>
        <text class="art-hand" x="266" y="164" font-size="10" text-anchor="middle">3개씩 → 4봉지</text>`);
    },
    'dv-p-check'() {
      return SK(176, '17 ÷ 5 = 3 … 2가 맞다면 5 × 3 + 2 = 17. 나누는 수 × 몫 + 나머지 = 나뉘는 수로 검산한다', `
        ${[0, 1, 2].map(k => `<path class="art-hl" d="M${60 + k * 70} 70 h66 v30 h-66 z" stroke-width="2"/>`).join('')}
        <path class="art-bad-line" d="M270 70 h28 v30 h-28 z" stroke-width="2"/>
        <path class="art-pen" d="M60 116 h238 M60 110 v12 M298 110 v12" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">곱셈으로 되돌려 확인</text>
        ${[0, 1, 2].map(k => `<text class="art-hand" x="${93 + k * 70}" y="90" font-size="11" font-weight="800" text-anchor="middle">5</text>`).join('')}
        <text class="art-hand-bad" x="284" y="90" font-size="11" font-weight="800" text-anchor="middle">2</text>
        <text class="art-hand" x="179" y="138" font-size="11" text-anchor="middle">17</text>
        <text class="art-hand-accent" x="40" y="164" font-size="12" font-weight="800">5 × 3 + 2 = 17 ✓</text>`);
    },
    'dv-p-round'() {
      return SK(196, '32명을 10명씩 버스에 태우면 몫 3, 나머지 2 → 남은 2명도 타야 하니 4대(올림). 30 cm 리본을 7 cm씩 자르면 4개, 2 cm는 버림', `
        ${[0, 1, 2, 3].map(b => `<path class="${b === 3 ? 'art-accent-line' : 'art-hl'}" d="M${50 + b * 34} 70 h28 v20 h-28 z" stroke-width="2"/>`).join('')}
        <path class="art-pen" d="M186 46 V180" stroke-width="1.2" stroke-dasharray="4 5"/>
        ${[0, 1, 2, 3].map(k => `<path class="art-hl" d="M${200 + k * 30} 120 h28" stroke-width="8" stroke-linecap="butt"/>`).join('')}
        <path class="art-bad-line" d="M322 120 h8" stroke-width="8" stroke-linecap="butt"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">질문에 따라 올림, 버림</text>
        <text class="art-hand" x="40" y="116" font-size="10.5">32 ÷ 10 = 3 … 2</text>
        <text class="art-hand-accent" x="40" y="138" font-size="11" font-weight="800">→ 버스 4대 (올림)</text>
        <text class="art-hand" x="200" y="80" font-size="10.5">30 ÷ 7 = 4 … 2</text>
        <text class="art-hand" x="200" y="150" font-size="10" >7 cm × 4</text><text class="art-hand-bad" x="330" y="150" font-size="10" text-anchor="end">2 cm</text>
        <text class="art-hand-accent" x="200" y="172" font-size="11" font-weight="800">→ 리본 4개 (버림)</text>`);
    },
    'dv-p-zero'() {
      const T = [['0 × 1', '0'], ['0 × 5', '0'], ['0 × 100', '0'], ['0 × □', '12 ?']];
      return SK(186, '12 ÷ 0 = □라면 0 × □ = 12여야 하는데, 0에 무엇을 곱해도 0이다. 맞는 □가 없어 0으로 나눌 수 없다', ``, `
        <text class="art-hand" x="40" y="30" font-size="13.5">12 ÷ 0 = □ ?</text>
        <text class="art-hand" x="40" y="58" font-size="11">12 ÷ 3 = 4 인 이유: 3 × 4 = 12</text>
        ${T.map((t, i) => `<text class="${i === 3 ? 'art-hand-bad' : 'art-hand'}" x="170" y="${86 + i * 22}" font-size="12" text-anchor="end"${i === 3 ? ' font-weight="800"' : ''}>${t[0]} =</text><text class="${i === 3 ? 'art-hand-bad' : 'art-hand'}" x="180" y="${86 + i * 22}" font-size="12" font-weight="800">${t[1]}</text>`).join('')}
        <text class="art-hand-bad" x="230" y="152" font-size="11" font-weight="800">맞는 □가 없다</text>`);
    },
    'dv-f-week'() {
      const D = ['월', '화', '수', '목', '금', '토', '일'];
      return SK(186, '100 ÷ 7 = 14 … 2. 14주는 같은 요일로 돌아오고 2일만 더 가면 되니, 오늘이 월요일이면 100일 뒤는 수요일', `
        ${D.map((d, i) => `<path class="${i === 0 ? 'art-hl' : i === 2 ? 'art-accent-line' : 'art-pen'}" d="M${60 + i * 38} 70 h32 v32 h-32 z" stroke-width="${i === 0 || i === 2 ? 2.4 : 1.6}"/>`).join('')}
        <path class="art-accent-line" d="M76 110 q38 22 76 0 M146 106 l6 4 -6 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">100일 뒤는 무슨 요일?</text>
        ${D.map((d, i) => `<text class="${i === 2 ? 'art-hand-accent' : 'art-hand'}" x="${76 + i * 38}" y="92" font-size="12" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        <text class="art-hand-accent" x="114" y="140" font-size="10.5" font-weight="800" text-anchor="middle">+2일</text>
        <text class="art-hand" x="40" y="166" font-size="11">100 ÷ 7 = 14 … 2 → 14주(제자리) + 2일</text>`);
    },
    'dv-f-error'() {
      return SK(186, '계산기에 1 ÷ 0을 넣으면 Error나 정의되지 않음이 뜬다. 프로그램이 0으로 나누다 멈추는 것은 흔한 버그', `
        <path class="art-pen" d="M110 40 h120 v140 h-120 z" stroke-width="2.4"/>
        <path class="art-hl" d="M122 52 h96 v30 h-96 z" stroke-width="2"/>
        ${Array.from({ length: 12 }, (_, i) => `<path class="art-pen" d="M${124 + (i % 4) * 24} ${96 + Math.floor(i / 4) * 26} h18 v18 h-18 z" stroke-width="1.4"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1 ÷ 0 = ?</text>
        <text class="art-hand-bad" x="210" y="74" font-size="14" font-weight="800" text-anchor="end">Error</text>
        <text class="art-hand" x="250" y="100" font-size="10.5">"정의되지 않음"</text>
        <text class="art-hand" x="250" y="130" font-size="10.5">프로그램도</text>
        <text class="art-hand" x="250" y="146" font-size="10.5">여기서 멈춘다</text>`);
    },
    'dv-f-repeat'() {
      return SK(176, '1 ÷ 7 = 0.142857 142857 … 나누어떨어지지 않는 나눗셈은 같은 숫자 묶음이 끝없이 되풀이된다(순환소수)', `
        <path class="art-accent-line" d="M118 104 q36 14 72 0 M198 104 q36 14 72 0" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">끝없이 되풀이되는 몫</text>
        <text class="art-hand" x="40" y="94" font-size="16" font-weight="800">1 ÷ 7 = 0.</text>
        <text class="art-hand-accent" x="120" y="94" font-size="16" font-weight="800" letter-spacing="1">142857</text>
        <text class="art-hand-accent" x="200" y="94" font-size="16" font-weight="800" letter-spacing="1">142857</text>
        <text class="art-hand" x="280" y="94" font-size="16" font-weight="800">…</text>
        <text class="art-hand" x="40" y="150" font-size="10.5">같은 6자리가 계속 반복 (중학교: 순환소수)</text>`);
    },
    'gr-intro'() {
      const cx = 180, cy = 300, R = 210;
      return SK(214, '뉴턴의 대포: 산 위에서 옆으로 쏜 포탄은 빠를수록 멀리 떨어지고, 충분히 빠르면 땅이 휘는 만큼 계속 떨어지며 지구를 돈다. 달도 그렇게 떨어지고 있다', `
        <path class="art-pen" d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}" stroke-width="2.4"/>
        <path class="art-pen" d="M170 92 l10 -14 10 14" stroke-width="2"/>
        <path class="art-hl" d="M184 80 Q210 80 222 96" stroke-width="2" stroke-dasharray="5 4"/>
        <path class="art-hl" d="M184 80 Q250 76 268 110" stroke-width="2" stroke-dasharray="5 4"/>
        <path class="art-accent-line" d="M184 80 A${R + 12} ${R + 12} 0 0 1 ${cx + R + 6} ${cy - 30}" stroke-width="2.6"/>
        <circle class="art-pen" cx="320" cy="44" r="12" stroke-width="2"/>
        <path class="art-pen" d="M100 106 v-24 M88 88 q12 -26 24 0 z" stroke-width="2"/>
        <circle class="art-bad-line" cx="116" cy="92" r="4" stroke-width="2"/>
        <path class="art-bad-line" d="M116 98 v8" stroke-width="1.6" stroke-dasharray="2 3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">사과도, 포탄도, 달도 떨어진다</text>
        <text class="art-hand" x="304" y="40" font-size="10" text-anchor="end">달</text>
        <text class="art-hand" x="212" y="114" font-size="9.5">느리게</text>
        <text class="art-hand" x="262" y="128" font-size="9.5">빠르게</text>
        <text class="art-hand-accent" x="240" y="74" font-size="10.5" font-weight="800">충분히 빠르면 궤도</text>
        <text class="art-hand" x="100" y="128" font-size="10" text-anchor="middle">사과</text>
        <text class="art-hand" x="180" y="200" font-size="11" text-anchor="middle">지구</text>`);
    },
    'gr-p-square'() {
      return SK(206, '중력의 영향이 공 모양으로 퍼진다고 보면 거리 2배에서 같은 영향이 4배 넓이에 나뉘어 세기는 1/4이 된다', `
        <circle class="art-bad-line" cx="70" cy="116" r="5" stroke-width="2.4"/>
        ${[-1, 0, 1].map(k => `<path class="art-pen" d="M70 116 L320 ${116 + k * 70}" stroke-width="1" stroke-dasharray="3 4"/>`).join('')}
        <path class="art-hl" d="M150 84 v64 M150 84 h0" stroke-width="2.6"/>
        <path class="art-accent-line" d="M230 52 v128" stroke-width="2.6"/>
        <path class="art-hl" d="M144 100 h12 M144 116 h12 M144 132 h12" stroke-width="1" opacity="0"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">거리 2배 → 넓이 4배 → 세기 1/4</text>
        <text class="art-hand" x="70" y="140" font-size="10" text-anchor="middle">지구</text>
        <text class="art-hand" x="150" y="168" font-size="10.5" text-anchor="middle">거리 r</text>
        <text class="art-hand" x="150" y="184" font-size="10.5" font-weight="800" text-anchor="middle">넓이 1, 세기 1</text>
        <text class="art-hand-accent" x="230" y="198" font-size="10.5" text-anchor="middle">거리 2r: 넓이 4, 세기 1/4</text>
        <text class="art-hand" x="44" y="60" font-size="11" font-weight="800">F ∝ 1/r²</text>
        <text class="art-hand" x="44" y="76" font-size="10">겉넓이 4πr²에 퍼짐</text>`);
    },
    'gr-p-orbit'() {
      return SK(206, '위성은 1초에 옆으로 약 7.7 km 가는 동안 약 5 m 떨어진다. 그런데 7.7 km 앞에서 지구 표면도 약 5 m 휘어 내려가 높이가 그대로다', `
        <path class="art-pen" d="M40 160 Q190 128 340 160" stroke-width="2.4"/>
        <path class="art-pen" d="M40 70 Q190 38 340 70" stroke-width="1.4" stroke-dasharray="6 5"/>
        <circle class="art-hl" cx="80" cy="62" r="6" stroke-width="2.4"/>
        <path class="art-pen" d="M86 60 H300" stroke-width="1.6" stroke-dasharray="3 4"/>
        <path class="art-bad-line" d="M300 60 V78 M295 72 l5 6 5 -6" stroke-width="2.4"/>
        <circle class="art-accent-line" cx="300" cy="72" r="6" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">계속 떨어지는데 땅에 닿지 않는다</text>
        <text class="art-hand" x="190" y="52" font-size="10.5" text-anchor="middle">1초에 옆으로 약 7.7 km</text>
        <text class="art-hand-bad" x="292" y="100" font-size="10.5" font-weight="800" text-anchor="end">약 5 m 떨어짐</text>
        <text class="art-hand" x="190" y="186" font-size="10.5" text-anchor="middle">지표도 같은 만큼 휘어 내려간다</text>
        <text class="art-hand-accent" x="190" y="122" font-size="10.5" font-weight="800" text-anchor="middle">→ 높이 그대로 = 궤도</text>`);
    },
    'gr-p-mass'() {
      return SK(196, '위성 질량 m이 GMm/r² = mv²/r의 양변에서 지워져 궤도 속력은 높이만으로 정해진다. 그래서 우주인과 우주정거장이 나란히 같은 궤도를 돈다', `
        <circle class="art-pen" cx="110" cy="120" r="44" stroke-width="2.4"/>
        <path class="art-pen" d="M110 120 m-70 0 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0" stroke-width="1.4" stroke-dasharray="5 5"/>
        <path class="art-hl" d="M158 64 h22 v12 h-22 z M150 70 h8 M180 70 h8" stroke-width="2.2"/>
        <circle class="art-accent-line" cx="196" cy="84" r="4" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무거워도 같은 속력</text>
        <text class="art-hand" x="110" y="124" font-size="11" text-anchor="middle">지구</text>
        <text class="art-hand" x="148" y="58" font-size="9.5">정거장</text><text class="art-hand-accent" x="204" y="92" font-size="9.5">우주인</text>
        <text class="art-hand" x="226" y="120" font-size="11">GM<tspan class="art-hand-bad" text-decoration="line-through">m</tspan>/r² = <tspan class="art-hand-bad" text-decoration="line-through">m</tspan>v²/r</text>
        <text class="art-hand-accent" x="226" y="142" font-size="11.5" font-weight="800">v = √(GM/r)</text>
        <text class="art-hand" x="226" y="162" font-size="10">질량과 무관</text>`);
    },
    'gr-p-inside'() {
      const X = r => 60 + r * 90, Y = g => 176 - g * 110;
      let out = ''; for (let i = 0; i <= 30; i++) { const r = 1 + i * 0.1; out += (i ? 'L' : 'M') + X(r).toFixed(1) + ' ' + Y(1 / (r * r)).toFixed(1); }
      return SK(206, '밀도가 고른 지구라면 땅속에서 중력은 중심까지 거리에 비례해 줄어 중심에서 0, 지표에서 가장 크고, 밖으로 나가면 거리의 제곱에 반비례해 줄어든다', `
        <path class="art-pen" d="M54 176 H340 M60 182 V40" stroke-width="1.8"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(0)} L${X(1)} ${Y(1)}" stroke-width="2.8"/>
        <path class="art-hl" d="${out}" stroke-width="2.8"/>
        <path class="art-pen" d="M${X(1)} 182 V${Y(1)}" stroke-width="1.2" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">땅속으로 들어가면?</text>
        <text class="art-hand" x="${X(0)}" y="194" font-size="10" text-anchor="middle">중심</text>
        <text class="art-hand" x="${X(1)}" y="194" font-size="10" text-anchor="middle">지표</text>
        <text class="art-hand-accent" x="${X(0.5) + 6}" y="${Y(0.5) + 18}" font-size="10.5" font-weight="800">땅속: 거리에 비례</text>
        <text class="art-hand" x="${X(2.2)}" y="${Y(0.3)}" font-size="10.5">밖: 1/r²</text>
        <text class="art-hand" x="66" y="50" font-size="10">중력</text>`);
    },
    'gr-p-tide'() {
      return SK(196, '달은 가까운 바다를 가장 세게, 지구 중심을 그보다 약하게, 반대편 바다를 가장 약하게 당긴다. 그 차이로 달 쪽과 반대쪽 두 군데가 부풀어 만조가 하루 두 번', `
        <ellipse class="art-hl" cx="120" cy="108" rx="72" ry="50" stroke-width="2.4"/>
        <circle class="art-pen" cx="120" cy="108" r="46" stroke-width="2.2"/>
        <circle class="art-pen" cx="320" cy="108" r="14" stroke-width="2.2"/>
        <path class="art-accent-line" d="M196 108 h46 M234 102 l8 6 -8 6" stroke-width="2.6"/>
        <path class="art-accent-line" d="M120 124 h30 M142 118 l8 6 -8 6" stroke-width="2.2"/>
        <path class="art-accent-line" d="M40 150 h14 M48 144 l6 6 -6 6" stroke-width="1.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">밀물이 하루 두 번인 이유</text>
        <text class="art-hand" x="320" y="140" font-size="10" text-anchor="middle">달</text>
        <text class="art-hand-accent" x="218" y="96" font-size="9.5" text-anchor="middle">가장 셈</text>
        <text class="art-hand" x="120" y="100" font-size="9.5" text-anchor="middle">중간</text>
        <text class="art-hand" x="46" y="170" font-size="9.5">가장 약함</text>
        <text class="art-hand" x="120" y="186" font-size="10.5" text-anchor="middle">세기 차이 → 양쪽이 부푼다</text>`);
    },
    'gr-f-iss'() {
      return SK(186, '국제우주정거장 높이(약 400 km)의 중력은 지표의 약 90%. 우주인이 뜨는 것은 정거장과 함께 자유낙하 중이기 때문', `
        <path class="art-pen" d="M60 150 H300" stroke-width="1.8"/>
        <path class="art-pen" d="M110 150 v-90" stroke-width="22" stroke-linecap="butt"/>
        <path class="art-accent-line" d="M230 150 v-81" stroke-width="22" stroke-linecap="butt"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">우주정거장에도 중력은 있다</text>
        <text class="art-hand" x="110" y="52" font-size="11" font-weight="800" text-anchor="middle">100%</text>
        <text class="art-hand-accent" x="230" y="62" font-size="11" font-weight="800" text-anchor="middle">약 90%</text>
        <text class="art-hand" x="110" y="168" font-size="10" text-anchor="middle">지표</text>
        <text class="art-hand" x="230" y="168" font-size="10" text-anchor="middle">고도 약 400 km</text>
        <text class="art-hand-accent" x="40" y="182" font-size="10.5" font-weight="800">뜨는 이유: 함께 자유낙하 중</text>`);
    },
    'gr-f-cavendish'() {
      return SK(196, '캐번디시의 비틀림 저울: 가는 줄에 매단 막대 양끝의 작은 공이 큰 납공에 끌려 줄이 살짝 비틀린다. 이것으로 G를 재서 지구의 질량을 계산할 수 있었다', `
        <path class="art-pen" d="M180 40 V100" stroke-width="1.4"/>
        <path class="art-pen" d="M150 36 h60" stroke-width="2.4"/>
        <path class="art-hl" d="M100 108 L260 92" stroke-width="2.4"/>
        <circle class="art-hl" cx="100" cy="108" r="7" stroke-width="2.2"/><circle class="art-hl" cx="260" cy="92" r="7" stroke-width="2.2"/>
        <circle class="art-pen" cx="96" cy="140" r="20" stroke-width="2.4"/><circle class="art-pen" cx="264" cy="60" r="20" stroke-width="2.4"/>
        <path class="art-accent-line" d="M100 116 v6 M260 84 v-6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">"지구의 무게를 단 실험"</text>
        <text class="art-hand" x="190" y="60" font-size="9.5">가는 줄</text>
        <text class="art-hand" x="128" y="146" font-size="10">큰 납공</text>
        <text class="art-hand-accent" x="150" y="182" font-size="10.5" font-weight="800">작은 끌림 → 줄이 비틀림 → G</text>`);
    },
    'gr-f-moon'() {
      return SK(176, '달은 지금도 1년에 약 3.8 cm씩 지구에서 멀어지고 있다. 밀물·썰물이 지구 자전 에너지를 달의 궤도로 옮기기 때문', `
        <circle class="art-hl" cx="90" cy="100" r="34" stroke-width="2.4"/>
        <circle class="art-pen" cx="250" cy="100" r="12" stroke-width="2.2"/>
        <circle class="art-pen" cx="290" cy="100" r="12" stroke-width="1.4" stroke-dasharray="3 3"/>
        <path class="art-accent-line" d="M264 82 h20 M276 76 l8 6 -8 6" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">멀어지는 달</text>
        <text class="art-hand" x="90" y="104" font-size="10.5" text-anchor="middle">지구</text>
        <text class="art-hand-accent" x="274" y="66" font-size="11" font-weight="800" text-anchor="middle">1년에 약 3.8 cm</text>
        <text class="art-hand" x="40" y="160" font-size="10.5">밀물·썰물이 자전 에너지를 달 궤도로 옮긴다</text>`);
    },
    'gr-f-bh'() {
      return SK(186, '탈출 속도가 빛의 속도보다 커지면 블랙홀. 지구를 블랙홀로 만들려면 지구 질량 전체를 지름 약 1.8 cm 구슬 크기로 압축해야 한다', `
        <circle class="art-hl" cx="100" cy="100" r="50" stroke-width="2.4"/>
        <path class="art-pen" d="M160 100 h60 M212 94 l8 6 -8 6" stroke-width="2"/>
        <circle class="art-pen" cx="262" cy="100" r="4" stroke-width="3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">지구를 블랙홀로 만들려면</text>
        <text class="art-hand" x="100" y="104" font-size="11" text-anchor="middle">지구</text>
        <text class="art-hand" x="100" y="170" font-size="10" text-anchor="middle">지름 약 12,700 km</text>
        <text class="art-hand-accent" x="262" y="130" font-size="11" font-weight="800" text-anchor="middle">지름 약 1.8 cm</text>
        <text class="art-hand" x="262" y="148" font-size="10" text-anchor="middle">(같은 질량)</text>
        <text class="art-hand" x="190" y="76" font-size="10" text-anchor="middle">압축</text>`);
    },
    // ---- 큰 수와 자릿값 (공책 손그림) ----
    'pv-intro'() {
      const C = [['백', 100], ['십', 160], ['일', 220]];
      return SK(206, '305는 백의 자리 3, 십의 자리 0, 일의 자리 5. 0을 빼면 35가 되어 3이 십의 자리로 내려가 값이 거의 열 배 작아진다', `
        <path class="art-pen" d="M70 56 h180 v110 h-180 z M70 80 h180 M130 56 v110 M190 56 v110 M70 122 h180" stroke-width="1.6"/>
        <path class="art-bad-line" d="M140 144 l40 -14" stroke-width="1.6" opacity="0"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">0 하나 차이로 열 배 가까이</text>
        ${C.map(c => `<text class="art-hand" x="${c[1]}" y="74" font-size="11" font-weight="800" text-anchor="middle">${c[0]}</text>`).join('')}
        <text class="art-hand" x="100" y="112" font-size="20" font-weight="800" text-anchor="middle">3</text>
        <text class="art-hand-accent" x="160" y="112" font-size="20" font-weight="800" text-anchor="middle">0</text>
        <text class="art-hand" x="220" y="112" font-size="20" font-weight="800" text-anchor="middle">5</text>
        <text class="art-hand-bad" x="160" y="154" font-size="20" font-weight="800" text-anchor="middle">3</text>
        <text class="art-hand-bad" x="220" y="154" font-size="20" font-weight="800" text-anchor="middle">5</text>
        <text class="art-hand" x="262" y="112" font-size="12" font-weight="800">= 305</text>
        <text class="art-hand-bad" x="262" y="154" font-size="12" font-weight="800">= 35</text>
        <text class="art-hand-accent" x="40" y="192" font-size="11" font-weight="800">0은 "빈자리"를 지켜 준다</text>`);
    },
    'pv-p-zero'() {
      return SK(186, '0이 없으면 빈칸을 띄워 써야 해서 3 5가 35인지 305인지 3005인지 알기 어렵다. 0을 쓰면 자리가 분명해진다', `
        <path class="art-pen" d="M60 70 h120 v40 h-120 z" stroke-width="1.6"/>
        <path class="art-accent-line" d="M210 70 h120 v40 h-120 z" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">0이 없던 시절의 헷갈림</text>
        <text class="art-hand" x="120" y="98" font-size="20" font-weight="800" text-anchor="middle">3   5</text>
        <text class="art-hand-bad" x="120" y="134" font-size="10.5" font-weight="800" text-anchor="middle">35? 305? 3005?</text>
        <text class="art-hand-accent" x="270" y="98" font-size="20" font-weight="800" text-anchor="middle">305</text>
        <text class="art-hand-accent" x="270" y="134" font-size="10.5" font-weight="800" text-anchor="middle">분명하다</text>
        <text class="art-hand" x="40" y="170" font-size="10.5">바빌로니아는 빈칸을 띄워 표시했다</text>`);
    },
    'pv-p-ten'() {
      return SK(196, '낱개 10개는 십 모형 1개, 십 모형 10개는 백 모형 1개로 바꾼다. 왼쪽으로 한 자리 갈 때마다 10배', `
        ${Array.from({ length: 10 }, (_, i) => `<path class="art-hl" d="M${50 + (i % 5) * 12} ${90 + Math.floor(i / 5) * 12} h8 v8 h-8 z" stroke-width="1.6"/>`).join('')}
        <path class="art-pen" d="M118 104 h20 M130 98 l8 6 -8 6" stroke-width="2"/>
        <path class="art-hl" d="M150 62 h10 v90 h-10 z" stroke-width="2"/>
        ${Array.from({ length: 9 }, (_, i) => `<path class="art-pen" d="M150 ${71 + i * 9} h10" stroke-width="0.8"/>`).join('')}
        <path class="art-pen" d="M180 104 h20 M192 98 l8 6 -8 6" stroke-width="2"/>
        <path class="art-accent-line" d="M216 62 h90 v90 h-90 z" stroke-width="2.2"/>
        ${Array.from({ length: 9 }, (_, i) => `<path class="art-accent-line" d="M${225 + i * 9} 62 v90 M216 ${71 + i * 9} h90" stroke-width="0.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">10개 모이면 윗자리 1개</text>
        <text class="art-hand" x="80" y="140" font-size="10.5" text-anchor="middle">1이 10개</text>
        <text class="art-hand" x="155" y="170" font-size="10.5" text-anchor="middle">10</text>
        <text class="art-hand-accent" x="261" y="170" font-size="10.5" font-weight="800" text-anchor="middle">100 (10이 10개)</text>
        <text class="art-hand" x="40" y="190" font-size="10.5">일 → 십 → 백 → 천 → 만, 한 칸에 ×10</text>`);
    },
    'pv-p-read'() {
      const D = '123456789'.split('');
      return SK(196, '123456789는 오른쪽부터 네 자리씩 끊어 1 | 2345 | 6789 = 1억 2345만 6789로 읽는다. 영어식 쉼표는 세 자리씩이다', `
        <path class="art-accent-line" d="M${70 + 1 * 28 - 14} 54 v50 M${70 + 5 * 28 - 14} 54 v50" stroke-width="2.4"/>
        <path class="art-pen" d="M${70 + 3 * 28 - 14} 124 v26 M${70 + 6 * 28 - 14} 124 v26" stroke-width="1.6" stroke-dasharray="3 3"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">우리말은 네 자리씩</text>
        ${D.map((d, i) => `<text class="art-hand" x="${70 + i * 28}" y="88" font-size="20" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        <text class="art-hand-accent" x="70" y="116" font-size="11" font-weight="800" text-anchor="middle">억</text>
        <text class="art-hand-accent" x="${70 + 2.5 * 28}" y="116" font-size="11" font-weight="800" text-anchor="middle">만</text>
        <text class="art-hand-accent" x="200" y="56" font-size="12" font-weight="800">→ 1억 2345만 6789</text>
        ${D.map((d, i) => `<text class="art-hand" x="${70 + i * 28}" y="144" font-size="12" text-anchor="middle" opacity="0.7">${d}</text>`).join('')}
        <text class="art-hand" x="40" y="176" font-size="10.5">영어식 123,456,789 (세 자리씩) — 우리말로는 다시 네 자리로</text>`);
    },
    'pv-p-compare'() {
      return SK(176, '98765는 다섯 자리, 100000은 여섯 자리. 자릿수가 많은 쪽이 크다. 자릿수가 같으면 가장 높은 자리부터 비교', `
        ${'98765'.split('').map((d, i) => `<path class="art-hl" d="M${70 + i * 30} 60 h24 v30 h-24 z" stroke-width="1.6"/>`).join('')}
        ${'100000'.split('').map((d, i) => `<path class="art-accent-line" d="M${70 + i * 30} 110 h24 v30 h-24 z" stroke-width="1.8"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">먼저 자릿수를 센다</text>
        ${'98765'.split('').map((d, i) => `<text class="art-hand" x="${82 + i * 30}" y="82" font-size="15" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        ${'100000'.split('').map((d, i) => `<text class="art-hand-accent" x="${82 + i * 30}" y="132" font-size="15" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        <text class="art-hand" x="260" y="82" font-size="11">5자리</text>
        <text class="art-hand-accent" x="260" y="132" font-size="11.5" font-weight="800">6자리 → 더 크다</text>
        <text class="art-hand" x="40" y="166" font-size="10.5">자릿수가 같으면: 높은 자리부터 하나씩</text>`);
    },
    'pv-f-units'() {
      const U = [['만', '10⁴'], ['억', '10⁸'], ['조', '10¹²'], ['경', '10¹⁶'], ['해', '10²⁰']];
      return SK(186, '우리말 큰 수 단위 만 10⁴, 억 10⁸, 조 10¹², 경 10¹⁶, 해 10²⁰. 네 자리마다 새 이름이 붙고, 1경은 1조의 1만 배', `
        ${U.map((u, i) => `<path class="${i === 3 ? 'art-accent-line' : 'art-hl'}" d="M${60 + i * 56} ${150 - i * 22} h44 v${22 + i * 22} h-44 z" stroke-width="2"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">네 자리마다 새 이름</text>
        ${U.map((u, i) => `<text class="${i === 3 ? 'art-hand-accent' : 'art-hand'}" x="${82 + i * 56}" y="${144 - i * 22}" font-size="13" font-weight="800" text-anchor="middle">${u[0]}</text><text class="art-hand" x="${82 + i * 56}" y="168" font-size="10" text-anchor="middle">${u[1]}</text>`).join('')}
        <text class="art-hand-accent" x="40" y="60" font-size="10.5" font-weight="800">1경 = 1조 × 1만</text>`);
    },
    'pv-f-googol'() {
      return SK(196, '구글(googol)은 1 뒤에 0이 100개 붙은 수 10¹⁰⁰. 회사 이름 Google은 이 말에서 왔다', `
        <path class="art-pen" d="M58 50 h270 v120 h-270 z" stroke-width="1.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">googol = 10¹⁰⁰</text>
        <text class="art-hand-accent" x="66" y="72" font-size="13" font-weight="800">1</text>
        ${Array.from({ length: 10 }, (_, r) => `<text class="art-hand" x="${r ? 66 : 80}" y="${72 + r * 10.4}" font-size="9" letter-spacing="2">${'0'.repeat(r ? 10 : 9).split('').join(' ')}${r === 9 ? ' 0' : ''}</text>`).join('')}
        <text class="art-hand" x="200" y="120" font-size="11">0이 100개</text>
        <text class="art-hand-accent" x="200" y="140" font-size="11" font-weight="800">→ Google의 이름</text>`);
    },
    'pv-f-binary'() {
      const P = [['8', 'art-pen'], ['4', 'art-pen'], ['2', 'art-hl'], ['1', 'art-hl']];
      return SK(186, '이진법 자리는 오른쪽부터 1, 2, 4, 8로 2배씩 커진다. 그래서 이진법의 10은 둘, 100은 넷이다', `
        ${P.map((p, i) => `<path class="art-pen" d="M${90 + i * 50} 70 h40 v36 h-40 z" stroke-width="1.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">이진법은 2배씩</text>
        ${P.map((p, i) => `<text class="art-hand" x="${110 + i * 50}" y="62" font-size="10.5" text-anchor="middle">${p[0]}의 자리</text>`).join('')}
        ${['0', '1', '0', '0'].map((d, i) => `<text class="art-hand-accent" x="${110 + i * 50}" y="96" font-size="16" font-weight="800" text-anchor="middle">${d}</text>`).join('')}
        <text class="art-hand-accent" x="300" y="96" font-size="12" font-weight="800">= 4</text>
        <text class="art-hand" x="40" y="140" font-size="11">이진법 "10" = 2 (둘)</text>
        <text class="art-hand" x="40" y="160" font-size="11">이진법 "100" = 4 (넷)</text>
        <text class="art-hand" x="200" y="150" font-size="10.5">같은 기호, 다른 약속</text>`);
    },
    'ec-intro'() {
      const H = [[70, 150], [150, 60], [220, 100], [290, 120]];
      return SK(214, '롤러코스터 첫 언덕의 높이가 전체 에너지 예산이다. 그보다 높은 언덕은 넘을 수 없고, 마찰로 잃는 몫까지 생각해 뒤쪽 언덕은 점점 낮게 만든다', `
        <path class="art-accent-line" d="M44 60 H336" stroke-width="1.6" stroke-dasharray="6 4"/>
        <path class="art-hl" d="M44 170 L70 170 Q110 170 150 62 Q178 170 190 170 Q205 170 220 102 Q240 170 255 170 Q272 170 290 122 Q306 170 336 170" stroke-width="3"/>
        <path class="art-pen" d="M70 170 L148 64" stroke-width="1.2" stroke-dasharray="3 4"/>
        <path class="art-pen" d="M140 52 h20 v8 h-20 z" stroke-width="2.2"/><circle class="art-pen" cx="144" cy="62" r="2.5"/><circle class="art-pen" cx="156" cy="62" r="2.5"/>
        <path class="art-pen" d="M44 186 H336" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">첫 언덕 = 에너지 예산</text>
        <text class="art-hand-accent" x="334" y="54" font-size="10.5" font-weight="800" text-anchor="end">처음 높이에 해당하는 에너지</text>
        <text class="art-hand" x="78" y="120" font-size="10" text-anchor="middle">체인</text>
        <text class="art-hand" x="220" y="94" font-size="10" text-anchor="middle">더 낮게</text>
        <text class="art-hand" x="290" y="114" font-size="10" text-anchor="middle">더 낮게</text>
        <text class="art-hand" x="40" y="204" font-size="10.5">높이 ↔ 속력으로 바꿔 쓰며 달린다 (엔진 없음)</text>`);
    },
    'ec-p-half'() {
      const X = t => 70 + t * 60, Y = v => 180 - v * 6;
      return SK(206, '0에서 v까지 일정하게 가속하면 평균 속력은 v/2. 간 거리는 속도-시간 그래프의 삼각형 넓이 ½vt이고, 여기서 ½mv²의 ½이 나온다', `
        <path class="art-pen" d="M62 180 H330 M70 186 V40" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} 180 L${X(4)} ${Y(22)} V180 Z" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(11)} H${X(4)}" stroke-width="2" stroke-dasharray="6 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">½은 "평균 속력"에서 나온다</text>
        <text class="art-hand" x="${X(4) + 6}" y="${Y(22) + 4}" font-size="11" font-weight="800">v</text>
        <text class="art-hand-accent" x="${X(4) + 6}" y="${Y(11) + 4}" font-size="11" font-weight="800">평균 v/2</text>
        <text class="art-hand" x="${X(4)}" y="196" font-size="10" text-anchor="middle">t</text>
        <text class="art-hand" x="90" y="56" font-size="11">거리 = 삼각형 넓이 = ½ v t</text>
        <text class="art-hand" x="90" y="72" font-size="11">일 = F × 거리 = ma × v²/2a</text>
        <text class="art-hand-accent" x="90" y="92" font-size="12.5" font-weight="800">= ½ m v²</text>`);
    },
    'ec-p-mass'() {
      return SK(196, '같은 높이에서 떨어진 무거운 공과 가벼운 공은 mgh = ½mv²에서 m이 지워져 같은 속력 v = √(2gh)로 땅에 닿는다(공기 저항 무시)', `
        <path class="art-pen" d="M44 170 H336 M60 50 h12 M60 50 v120" stroke-width="1.8"/>
        <circle class="art-hl" cx="120" cy="64" r="16" stroke-width="2.8"/><circle class="art-hl" cx="200" cy="64" r="7" stroke-width="2.4"/>
        <path class="art-accent-line" d="M120 90 v60 M114 142 l6 8 6 -8 M200 90 v60 M194 142 l6 8 6 -8" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무거워도 가벼워도 같은 속력</text>
        <text class="art-hand" x="56" y="114" font-size="10.5" text-anchor="end">h</text>
        <text class="art-hand" x="120" y="68" font-size="9" text-anchor="middle">큰 m</text>
        <text class="art-hand-accent" x="160" y="164" font-size="11" font-weight="800" text-anchor="middle">같은 v</text>
        <text class="art-hand" x="236" y="80" font-size="11"><tspan class="art-hand-bad" text-decoration="line-through">m</tspan>gh = ½<tspan class="art-hand-bad" text-decoration="line-through">m</tspan>v²</text>
        <text class="art-hand-accent" x="236" y="104" font-size="12" font-weight="800">v = √(2gh)</text>`);
    },
    'ec-p-friction'() {
      const B = [[80, 100, 0], [190, 88, 12], [300, 76, 24]];
      return SK(206, '언덕을 지날 때마다 마찰과 공기 저항이 역학적 에너지 일부를 열과 소리로 바꿔, 쓸 수 있는 몫이 조금씩 줄어든다. 전체 에너지는 보존된다', `
        <path class="art-pen" d="M44 186 H336" stroke-width="1.6"/>
        ${B.map(b => `<path class="art-hl" d="M${b[0]} 186 v-${b[1]}" stroke-width="22" stroke-linecap="butt"/>${b[2] ? `<path class="art-bad-line" d="M${b[0]} ${186 - b[1]} v-${b[2]}" stroke-width="22" stroke-linecap="butt"/>` : ''}`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">새는 에너지: 열과 소리</text>
        ${B.map((b, i) => `<text class="art-hand" x="${b[0]}" y="202" font-size="10" text-anchor="middle">${['첫 언덕', '둘째', '셋째'][i]}</text>`).join('')}
        <path class="art-hl" d="M104 61 h10" stroke-width="8" stroke-linecap="butt"/><text class="art-hand" x="120" y="66" font-size="10.5">역학적 에너지</text>
        <path class="art-bad-line" d="M104 77 h10" stroke-width="8" stroke-linecap="butt"/><text class="art-hand-bad" x="120" y="82" font-size="10.5" font-weight="800">열·소리로 간 몫</text>
        <text class="art-hand-accent" x="40" y="50" font-size="11" font-weight="800">막대 전체 높이 = 처음 에너지 (보존)</text>`);
    },
    'ec-p-work'() {
      return SK(196, '공을 밀어 준 일은 운동 에너지로, 상자를 들어 올린 일은 위치 에너지로 저장된다. 물체에 해 준 일만큼 에너지가 변한다', `
        <path class="art-pen" d="M44 150 H170" stroke-width="1.8"/>
        <circle class="art-hl" cx="100" cy="136" r="14" stroke-width="2.4"/>
        <path class="art-pen" d="M60 136 h20 M74 130 l6 6 -6 6" stroke-width="2.2"/>
        <path class="art-accent-line" d="M120 136 h40 M152 130 l8 6 -8 6" stroke-width="2.4"/>
        <path class="art-pen" d="M200 150 H336 M186 50 v100" stroke-width="1.8"/>
        <path class="art-hl" d="M246 74 h28 v24 h-28 z" stroke-width="2.4"/>
        <path class="art-pen" d="M246 140 h28 v10 h-28 z" stroke-width="1.4" stroke-dasharray="3 3"/>
        <path class="art-accent-line" d="M290 138 V84 M284 92 l6 -8 6 8" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">일 = 에너지를 옮기는 방법</text>
        <text class="art-hand" x="70" y="122" font-size="10" text-anchor="middle">민 일</text>
        <text class="art-hand-accent" x="107" y="176" font-size="11" font-weight="800" text-anchor="middle">→ 운동 에너지</text>
        <text class="art-hand" x="300" y="116" font-size="10">들어 올린 일</text>
        <text class="art-hand-accent" x="262" y="176" font-size="11" font-weight="800" text-anchor="middle">→ 위치 에너지</text>`);
    },
    'ec-p-fall'() {
      const D = [[1, 4.4, 588], [2, 6.3, 1176], [4, 8.9, 2352]];
      return SK(206, '60 kg 사람이 1, 2, 4 m에서 떨어지면 속력은 4.4, 6.3, 8.9 m/s로 √h에 비례하지만, 받아 내야 할 에너지는 588, 1176, 2352 J로 높이에 정비례한다', `
        <path class="art-pen" d="M44 176 H170 M196 176 H336" stroke-width="1.8"/>
        ${D.map((d, i) => `<path class="art-hl" d="M${70 + i * 40} 176 v-${(d[1] * 12).toFixed(0)}" stroke-width="18" stroke-linecap="butt"/><path class="art-accent-line" d="M${222 + i * 46} 176 v-${(d[2] / 20).toFixed(0)}" stroke-width="18" stroke-linecap="butt"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">높이 4배: 속력 2배, 에너지 4배</text>
        <text class="art-hand" x="110" y="52" font-size="11" font-weight="800" text-anchor="middle">속력 ∝ √h</text>
        <text class="art-hand-accent" x="268" y="52" font-size="11" font-weight="800" text-anchor="middle">에너지 ∝ h</text>
        ${D.map((d, i) => `<text class="art-hand" x="${70 + i * 40}" y="${(168 - d[1] * 12).toFixed(0)}" font-size="9.5" text-anchor="middle">${d[1]}</text><text class="art-hand" x="${70 + i * 40}" y="192" font-size="10" text-anchor="middle">${d[0]} m</text><text class="art-hand-accent" x="${222 + i * 46}" y="${(168 - d[2] / 20).toFixed(0)}" font-size="9.5" text-anchor="middle">${d[2]} J</text><text class="art-hand" x="${222 + i * 46}" y="192" font-size="10" text-anchor="middle">${d[0]} m</text>`).join('')}
        <text class="art-hand" x="40" y="204" font-size="9.5">(60 kg, g = 9.8)</text>`);
    },
    'ec-f-apple'() {
      return SK(176, '1 J은 사과 하나(약 100 g)를 1 m 들어 올리는 데 드는 에너지 정도', `
        <path class="art-pen" d="M70 150 H200 M90 60 h-16 M90 150 h-16 M82 60 V150" stroke-width="1.8"/>
        <circle class="art-bad-line" cx="140" cy="132" r="14" stroke-width="2.2" opacity="0.45"/>
        <circle class="art-bad-line" cx="140" cy="70" r="14" stroke-width="2.4"/>
        <path class="art-accent-line" d="M162 128 V82 M156 90 l6 -8 6 8" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">1 J은 어느 정도?</text>
        <text class="art-hand" x="70" y="108" font-size="11" text-anchor="end">1 m</text>
        <text class="art-hand-accent" x="220" y="100" font-size="15" font-weight="800">≈ 1 J</text>
        <text class="art-hand" x="220" y="124" font-size="10.5">0.1 kg × 9.8 × 1 m</text>`);
    },
    'ec-f-perpetual'() {
      const cx = 120, cy = 104, r = 54;
      const balls = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; const out = Math.cos(a) > 0 ? 18 : 0; return [cx + (r + out) * Math.cos(a), cy + (r + out) * Math.sin(a), cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      return SK(196, '한쪽 추를 바깥으로 내밀어 영원히 돌게 만들겠다는 영구기관 설계는 에너지 보존 때문에 작동하지 않는다. 특허 신청이 끊이지 않자 작동하는 모형을 함께 내라고 한 특허청도 있었다', `
        <circle class="art-pen" cx="${cx}" cy="${cy}" r="${r}" stroke-width="2.4"/>
        ${balls.map(b => `<path class="art-pen" d="M${b[2].toFixed(1)} ${b[3].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke-width="1.6"/><circle class="art-hl" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="6" stroke-width="2"/>`).join('')}
        <path class="art-pen" d="M${cx} ${cy} L${cx - 20} 186 M${cx} ${cy} L${cx + 20} 186" stroke-width="2"/>
        <path class="art-bad-line" d="M60 50 l120 120 M180 50 l-120 120" stroke-width="2.6" opacity="0.7"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">영원히 도는 바퀴?</text>
        <text class="art-hand-bad" x="220" y="90" font-size="11" font-weight="800">작동하지 않는다</text>
        <text class="art-hand" x="220" y="112" font-size="10.5">에너지는 공짜로</text>
        <text class="art-hand" x="220" y="128" font-size="10.5">생기지 않는다</text>
        <text class="art-hand-accent" x="220" y="160" font-size="10.5" font-weight="800">특허청: "모형도 내세요"</text>`);
    },
    'ec-f-food': function () { return ART['ec-f-height']('food'); },
    'ec-f-kwh': function () { return ART['ec-f-height']('kwh'); },
    'ec-f-height'(k) {
      const food = k === 'food';
      return SK(206, food ? '하루에 쓰는 약 2000 kcal는 약 840만 J로, 60 kg 사람을 약 14 km 높이까지 들어 올릴 수 있는 에너지' : '1 kWh는 360만 J로, 60 kg 사람을 약 6000 m 높이까지 들어 올릴 수 있는 에너지', `
        <path class="art-pen" d="M44 186 H336 M230 186 V44" stroke-width="1.8"/>
        <path class="art-pen" d="M150 186 l40 -60 20 24 20 -40" stroke-width="1.8" opacity="0.5"/>
        <path class="art-accent-line" d="M230 ${food ? 50 : 126} h50" stroke-width="2.4"/>
        <path class="art-hl" d="M256 180 V${food ? 60 : 136} M250 ${food ? 68 : 144} l6 -8 6 8" stroke-width="2.4"/>
        ${food ? `<path class="art-hl" d="M60 120 q40 30 80 0 M56 120 h88" stroke-width="2.4"/><path class="art-pen" d="M80 112 q4 -14 0 -26 M100 112 q4 -14 0 -26 M120 112 q4 -14 0 -26" stroke-width="1.2"/>`
              : `<path class="art-hl" d="M80 90 h40 v40 h-40 z M90 80 v10 M110 80 v10 M100 130 v30" stroke-width="2.4"/>`}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">${food ? '하루 밥심으로 얼마나 올라갈까?' : '1 kWh로 얼마나 올라갈까?'}</text>
        <text class="art-hand" x="100" y="${food ? 152 : 178}" font-size="11.5" font-weight="800" text-anchor="middle">${food ? '하루 약 2000 kcal' : '1 kWh'}</text>
        <text class="art-hand" x="100" y="${food ? 170 : 72}" font-size="10.5" text-anchor="middle">${food ? '≈ 840만 J' : '= 360만 J'}</text>
        <text class="art-hand-accent" x="286" y="${food ? 56 : 132}" font-size="12" font-weight="800">${food ? '약 14 km' : '약 6000 m'}</text>
        <text class="art-hand" x="286" y="${food ? 74 : 150}" font-size="10">(60 kg 사람)</text>`);
    },
    // ---- 운동량 보존 (공책 손그림) ----
    'mo-intro'() {
      const X = t => 60 + t * 2400, Y = f => 180 - f * 0.014;
      return SK(214, '같은 속도에서 멈출 때 필요한 충격량(그래프 아래 넓이)은 같다. 핸들에 부딪혀 0.01초 만에 서면 힘이 매우 크고, 에어백으로 0.1초에 걸쳐 서면 힘은 약 1/10', `
        <path class="art-pen" d="M54 180 H336 M60 186 V40" stroke-width="1.8"/>
        <path class="art-bad-line" d="M${X(0)} 180 L${X(0.002)} ${Y(9000)} L${X(0.008)} ${Y(9000)} L${X(0.01)} 180" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(0)} 180 L${X(0.01)} ${Y(900)} L${X(0.09)} ${Y(900)} L${X(0.1)} 180" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">에어백은 시간을 번다</text>
        <text class="art-hand-bad" x="${X(0.01) + 8}" y="${Y(8000)}" font-size="11" font-weight="800">핸들: 0.01초, 큰 힘</text>
        <text class="art-hand-accent" x="${X(0.06)}" y="${Y(900) - 8}" font-size="11" font-weight="800" text-anchor="middle">에어백: 0.1초, 힘 약 1/10</text>
        <text class="art-hand" x="200" y="120" font-size="10.5">넓이(충격량 = FΔt)는 같다</text>
        <text class="art-hand" x="66" y="50" font-size="10">힘</text><text class="art-hand" x="336" y="196" font-size="10" text-anchor="end">시간</text>`);
    },
    'mo-p-conserve'() {
      return SK(196, '부딪치는 동안 두 물체는 같은 크기의 힘을 같은 시간 동안 반대로 주고받는다. 한쪽이 얻은 운동량 FΔt만큼 다른 쪽이 잃어 합은 그대로', `
        <path class="art-pen" d="M44 140 H336" stroke-width="1.8"/>
        <path class="art-hl" d="M110 100 h60 v40 h-60 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M172 104 h48 v36 h-48 z" stroke-width="2.4"/>
        <path class="art-pen" d="M150 84 h-36 M122 78 l-8 6 8 6 M192 84 h36 M220 78 l8 6 -8 6" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">주고받은 만큼, 합은 그대로</text>
        <text class="art-hand" x="132" y="74" font-size="10.5" font-weight="800" text-anchor="middle">−F</text>
        <text class="art-hand-accent" x="210" y="74" font-size="10.5" font-weight="800" text-anchor="middle">+F</text>
        <text class="art-hand" x="140" y="124" font-size="11" text-anchor="middle">A</text><text class="art-hand-accent" x="196" y="126" font-size="11" text-anchor="middle">B</text>
        <text class="art-hand" x="40" y="166" font-size="11">A: −FΔt (잃음), B: +FΔt (얻음)</text>
        <text class="art-hand-accent" x="40" y="186" font-size="12" font-weight="800">운동량의 합 = 그대로</text>`);
    },
    'mo-p-rocket'() {
      return SK(196, '로켓은 공기가 아니라 자기가 뿜어낸 가스를 민다. 처음 운동량이 0이니 가스가 뒤로 가져간 만큼 로켓이 앞으로 운동량을 얻는다', `
        <path class="art-hl" d="M150 96 h110 l30 18 -30 18 h-110 z M150 96 l-16 -12 v60 l16 -12" stroke-width="2.4"/>
        ${[0, 1, 2, 3, 4].map(k => `<path class="art-accent-line" d="M128 ${100 + k * 7} h-${30 + (k % 2) * 14}" stroke-width="2"/>`).join('')}
        <path class="art-pen" d="M70 160 h-30 M48 154 l-8 6 8 6 M220 160 h60 M272 154 l8 6 -8 6" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">진공에서 로켓은 무엇을 밀까?</text>
        <text class="art-hand-accent" x="56" y="88" font-size="11" font-weight="800">가스</text>
        <text class="art-hand" x="56" y="184" font-size="10.5">가스: 뒤로 운동량</text>
        <text class="art-hand" x="250" y="184" font-size="10.5" text-anchor="middle">로켓: 앞으로 운동량</text>
        <text class="art-hand" x="200" y="60" font-size="10.5">처음 합 0 → 나중 합도 0</text>`);
    },
    'mo-p-knee'() {
      const man = (cx, bent) => `<circle class="art-pen" cx="${cx}" cy="60" r="8" stroke-width="2"/><path class="art-pen" d="M${cx} 68 v34 M${cx - 12} 80 l12 -4 12 4" stroke-width="2"/>${bent ? `<path class="art-hl" d="M${cx} 102 l14 14 -14 16 M${cx} 102 l-14 14 14 16" stroke-width="2.4"/>` : `<path class="art-bad-line" d="M${cx} 102 l-6 30 M${cx} 102 l6 30" stroke-width="2.4"/>`}`;
      return SK(196, '멈추는 데 필요한 운동량 변화는 같다. 다리를 펴고 착지하면 짧은 시간에 큰 힘, 무릎을 굽히면 멈추는 시간이 길어져 힘이 줄어든다', `
        ${man(90, false)}${man(250, true)}
        <path class="art-pen" d="M44 134 H336" stroke-width="1.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무릎을 굽히는 이유</text>
        <text class="art-hand-bad" x="90" y="156" font-size="11" font-weight="800" text-anchor="middle">짧은 시간 → 큰 힘</text>
        <text class="art-hand-accent" x="250" y="156" font-size="11" font-weight="800" text-anchor="middle">긴 시간 → 작은 힘</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">에어백·매트·번지점프 줄도 같은 원리</text>`);
    },
    'mo-p-bounce'() {
      return SK(196, '벽에 부딪혀 멈추면 운동량 변화는 mv, 같은 속력으로 튕겨 나오면 mv − (−mv) = 2mv로 두 배라서 같은 시간이면 힘도 두 배', `
        <path class="art-pen" d="M180 44 V166" stroke-width="5"/>
        <circle class="art-hl" cx="160" cy="80" r="12" stroke-width="2.4"/>
        <path class="art-pen" d="M70 80 h60 M122 74 l8 6 -8 6" stroke-width="2.2"/>
        <circle class="art-hl" cx="160" cy="140" r="12" stroke-width="2.4"/>
        <path class="art-pen" d="M70 128 h60 M122 122 l8 6 -8 6" stroke-width="2.2"/>
        <path class="art-bad-line" d="M130 152 h-60 M78 146 l-8 6 8 6" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">튕겨 나오면 왜 더 아플까</text>
        <text class="art-hand" x="200" y="76" font-size="11">멈춤: Δp = mv</text>
        <text class="art-hand-bad" x="200" y="140" font-size="11" font-weight="800">튕김: Δp = 2mv</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">찌그러지며 흡수하는 범퍼가 안전한 이유</text>`);
    },
    'mo-p-ke'() {
      const R = [['', '운동량 mv', '운동 에너지 ½mv²'], ['방향', '있음', '없음'], ['부딪혀 붙을 때', '보존', '일부 열·소리로'], ['충돌 문제', '먼저 이것으로', '탄성 충돌일 때만']];
      return SK(196, '운동량 mv는 방향이 있고 어떤 충돌에서도 보존된다. 운동 에너지 ½mv²는 방향이 없고, 찌그러지거나 붙는 충돌에서는 일부가 열과 소리로 바뀐다', `
        <path class="art-pen" d="M40 62 H344 M130 44 V176 M236 44 V176" stroke-width="1.3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">운동량 vs 운동 에너지</text>
        ${R.map((r, j) => { const y = 56 + j * 36 + (j ? 8 : 0); return `<text class="art-hand" x="44" y="${y}" font-size="10.5">${r[0]}</text><text class="${j ? 'art-hand' : 'art-hand'}" x="183" y="${y}" font-size="10.5" font-weight="800" text-anchor="middle">${r[1]}</text><text class="${j === 2 ? 'art-hand-bad' : 'art-hand-accent'}" x="290" y="${y}" font-size="10.5" font-weight="800" text-anchor="middle">${r[2]}</text>`; }).join('')}`);
    },
    'mo-f-bat'() {
      const X = t => 80 + t * 300000, Y = f => 170 - f * 0.012;
      let c = ''; for (let i = 0; i <= 40; i++) { const t = i * 0.0007 / 40; c += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(9000 * Math.sin(Math.PI * t / 0.0007)).toFixed(1); }
      return SK(196, '배트와 공이 붙어 있는 시간은 약 0.0007초. 그 짧은 시간에 수천 N의 힘이 오간다', `
        <path class="art-pen" d="M70 170 H336 M80 176 V40" stroke-width="1.8"/>
        <path class="art-bad-line" d="${c}" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">배트와 공의 만남</text>
        <text class="art-hand" x="${X(0.00035)}" y="186" font-size="10.5" text-anchor="middle">약 0.0007초</text>
        <text class="art-hand-bad" x="${X(0.0007) + 10}" y="70" font-size="11.5" font-weight="800">수천 N</text>
        <text class="art-hand" x="86" y="50" font-size="10">힘</text>`);
    },
    'mo-f-recoil'() {
      return SK(186, '총과 총알은 같은 크기의 운동량을 반대로 나눠 갖는다. 총알은 가볍고 빠르게, 총은 무겁고 느리게 움직인다(반동)', `
        <path class="art-hl" d="M80 90 h90 v40 h-90 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M196 104 h18 v12 h-18 z" stroke-width="2.4"/>
        <path class="art-pen" d="M70 110 h-30 M48 104 l-8 6 8 6" stroke-width="2.4"/>
        <path class="art-accent-line" d="M224 110 h100 M316 104 l8 6 -8 6" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">반동도 운동량 보존</text>
        <text class="art-hand" x="125" y="114" font-size="11" font-weight="800" text-anchor="middle">총 (무거움)</text>
        <text class="art-hand" x="56" y="150" font-size="10.5" text-anchor="middle">느리게</text>
        <text class="art-hand-accent" x="270" y="96" font-size="10.5" font-weight="800" text-anchor="middle">총알: 빠르게</text>
        <text class="art-hand" x="40" y="174" font-size="10.5">큰 m × 작은 v = 작은 m × 큰 v</text>`);
    },
    'mo-f-astronaut'() {
      return SK(186, '줄이 끊긴 우주인은 들고 있던 공구를 바깥으로 던지면 반대 방향, 우주정거장 쪽으로 움직인다', `
        <path class="art-pen" d="M44 60 h50 v80 h-50 z M94 80 h20 M94 120 h20" stroke-width="2.4"/>
        <circle class="art-hl" cx="190" cy="92" r="10" stroke-width="2.2"/><path class="art-hl" d="M190 102 v30 M176 112 l14 -4 14 4 M190 132 l-8 18 M190 132 l8 18" stroke-width="2.2"/>
        <path class="art-accent-line" d="M260 100 l12 -6 4 8 -12 6 z" stroke-width="2.2"/>
        <path class="art-accent-line" d="M226 106 h30 M248 100 l8 6 -8 6" stroke-width="2"/>
        <path class="art-pen" d="M170 160 h-40 M138 154 l-8 6 8 6" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">공구를 던져 돌아오기</text>
        <text class="art-hand" x="69" y="158" font-size="10" text-anchor="middle">정거장</text>
        <text class="art-hand-accent" x="280" y="132" font-size="10.5" font-weight="800" text-anchor="middle">공구를 밖으로</text>
        <text class="art-hand" x="150" y="180" font-size="10.5" text-anchor="middle">우주인은 반대로</text>`);
    },
    'mo-f-billiard'() {
      return SK(196, '질량이 같은 공이 정면으로 탄성 충돌하면 수구는 그 자리에 멈추고 맞은 공이 같은 속력으로 나간다. 운동량과 에너지를 동시에 보존하는 유일한 방법', `
        <circle class="art-hl" cx="110" cy="76" r="14" stroke-width="2.4"/><circle class="art-accent-line" cx="160" cy="76" r="14" stroke-width="2.4"/>
        <path class="art-pen" d="M50 76 h40 M82 70 l8 6 -8 6" stroke-width="2.2"/>
        <circle class="art-hl" cx="160" cy="140" r="14" stroke-width="2.4"/><circle class="art-accent-line" cx="240" cy="140" r="14" stroke-width="2.4"/>
        <path class="art-pen" d="M260 140 h40 M292 134 l8 6 -8 6" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">당구: 멈추는 수구</text>
        <text class="art-hand" x="210" y="80" font-size="10.5">충돌 전: 수구 v, 목적구 0</text>
        <text class="art-hand" x="40" y="146" font-size="10.5">충돌 후:</text>
        <text class="art-hand" x="160" y="172" font-size="10.5" font-weight="800" text-anchor="middle">멈춤</text>
        <text class="art-hand-accent" x="270" y="172" font-size="10.5" font-weight="800" text-anchor="middle">같은 속력 v</text>`);
    },
    'ua-intro'() {
      const S = [[30, 8.3, 5.0, '8.3', '5.0'], [50, 13.9, 13.8, '13.9', '13.8']], X = m => 60 + m * 10;
      return SK(214, '반응시간 1초, 감속도 7 m/s²일 때 정지거리: 30 km/h는 반응 8.3 m + 제동 5.0 m = 13.3 m, 50 km/h는 13.9 m + 13.8 m = 27.7 m. 13.3 m 앞 아이 앞에서 50 km/h 차는 아직 브레이크도 걸리지 않았다', `
        ${S.map((s, i) => { const y = 78 + i * 62; return `<path class="art-pen" d="M${X(0)} ${y} H${X(s[1])}" stroke-width="12" opacity="0.45"/><path class="art-accent-line" d="M${X(s[1])} ${y} H${X(s[1] + s[2])}" stroke-width="12"/>`; }).join('')}
        <path class="art-bad-line" d="M${X(13.3)} 52 V190" stroke-width="2" stroke-dasharray="5 4"/>
        <path class="art-pen" d="M60 196 H340" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">30과 50, 멈추는 데 필요한 길이</text>
        ${S.map((s, i) => { const y = 78 + i * 62; return `<text class="art-hand" x="60" y="${y - 12}" font-size="11.5" font-weight="800">${s[0]} km/h</text><text class="art-hand" x="${X(s[1] / 2)}" y="${y + 22}" font-size="9.5" text-anchor="middle">반응 ${s[3]} m</text><text class="art-hand-accent" x="${X(s[1] + s[2] / 2)}" y="${y + 22}" font-size="9.5" font-weight="800" text-anchor="middle">제동 ${s[4]} m</text>`; }).join('')}
        <text class="art-hand" x="${X(27.7) - 2}" y="${140 - 12}" font-size="11" font-weight="800" text-anchor="end">합 27.7 m</text>
        <text class="art-hand" x="${X(13.3) + 6}" y="${78 - 12}" font-size="11" font-weight="800">합 13.3 m</text>
        <text class="art-hand-bad" x="${X(13.3) + 6}" y="190" font-size="10.5" font-weight="800">13.3 m 앞의 아이</text>
        <text class="art-hand" x="40" y="210" font-size="10">(반응시간 1초, 감속도 7 m/s² 가정)</text>`);
    },
    'ua-p-area'() {
      const X = t => 60 + t * 100, Y = v => 180 - v * 9;
      let r = ''; for (let k = 0; k < 10; k++) { const t = k * 0.2, v = 14 - 7 * (t + 0.1); r += `M${X(t).toFixed(1)} 180 V${Y(v).toFixed(1)} H${X(t + 0.2).toFixed(1)} V180 `; }
      return SK(206, '브레이크를 밟은 차의 속도-시간 그래프. 아주 짧은 시간 동안 간 거리는 가는 막대의 넓이 v × Δt이고, 막대를 모두 더하면 그래프 아래 삼각형 넓이가 제동거리가 된다', `
        <path class="art-pen" d="M54 180 H340 M60 186 V40" stroke-width="1.8"/>
        <path class="art-accent-line" d="${r}" stroke-width="1.4"/>
        <path class="art-hl" d="M${X(0)} ${Y(14)} L${X(2)} ${Y(0)}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">가는 막대 넓이 = 간 거리</text>
        <text class="art-hand-accent" x="${X(0.9) + 20}" y="${Y(9) - 10}" font-size="10.5" font-weight="800">막대 하나 = v × Δt</text>
        <text class="art-hand" x="220" y="120" font-size="11">모두 더하면</text>
        <text class="art-hand" x="220" y="138" font-size="11" font-weight="800">삼각형 넓이 = 제동거리</text>
        <text class="art-hand" x="66" y="50" font-size="10">속도</text><text class="art-hand" x="336" y="196" font-size="10" text-anchor="end">시간</text>`);
    },
    'ua-p-square'() {
      const X = t => 60 + t * 60, Y = v => 186 - v * 5;
      return SK(206, '속도가 2배면 멈추는 시간도 2배, 평균속도도 2배라 속도-시간 그래프의 삼각형 넓이(제동거리)는 4배', `
        <path class="art-pen" d="M54 186 H340 M60 192 V40" stroke-width="1.8"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(28)} L${X(4)} 186 L${X(0)} 186 Z" stroke-width="2.4"/>
        <path class="art-hl" d="M${X(0)} ${Y(14)} L${X(2)} 186 L${X(0)} 186 Z" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">속도 2배 → 거리 4배</text>
        <text class="art-hand" x="${X(0.5)}" y="${Y(4)}" font-size="12" font-weight="800">1</text>
        <text class="art-hand-accent" x="${X(1.7)}" y="${Y(9)}" font-size="13" font-weight="800">4</text>
        <text class="art-hand" x="${X(2)}" y="200" font-size="10" text-anchor="middle">t</text><text class="art-hand-accent" x="${X(4)}" y="200" font-size="10" text-anchor="middle">2t</text>
        <text class="art-hand" x="52" y="${Y(14) + 4}" font-size="10" text-anchor="end">v₀</text><text class="art-hand-accent" x="52" y="${Y(28) + 4}" font-size="10" text-anchor="end">2v₀</text>
        <text class="art-hand" x="200" y="80" font-size="11">시간 ×2, 평균속도 ×2</text>
        <text class="art-hand-accent" x="200" y="100" font-size="12" font-weight="800">넓이 ×4 ∝ v₀²</text>`);
    },
    'ua-p-limits'() {
      const X = t => 60 + t * 60, Y = v => 180 - v * 9;
      let real = ''; for (let i = 0; i <= 40; i++) { const t = i * 0.075; const a = 7 * Math.min(1, t / 0.6); const v = Math.max(0, 14 - (t <= 0.6 ? 7 * t * t / 1.2 : 2.1 + 7 * (t - 0.6))); real += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(v).toFixed(1); }
      return SK(206, '가정한 일정 감속(직선)과 달리 실제 브레이크는 처음에 서서히 걸리고(주황), 빗길·빙판에서는 감속도가 줄어 훨씬 늦게 선다(빨강)', `
        <path class="art-pen" d="M54 180 H340 M60 186 V40" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} ${Y(14)} L${X(2)} ${Y(0)}" stroke-width="2.4" stroke-dasharray="7 4"/>
        <path class="art-accent-line" d="${real}" stroke-width="2.6"/>
        <path class="art-bad-line" d="M${X(0)} ${Y(14)} L${X(4.4)} ${Y(0)}" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">공식은 단순하게 만든 모델</text>
        <path class="art-hl" d="M196 50 h18" stroke-width="2.4" stroke-dasharray="6 3"/><text class="art-hand" x="220" y="54" font-size="10.5">모델: 일정 감속</text>
        <path class="art-accent-line" d="M196 68 h18" stroke-width="2.6"/><text class="art-hand-accent" x="220" y="72" font-size="10.5" font-weight="800">실제: 서서히 걸림</text>
        <path class="art-bad-line" d="M196 86 h18" stroke-width="2.4"/><text class="art-hand-bad" x="220" y="90" font-size="10.5" font-weight="800">빗길·빙판</text>
        <text class="art-hand" x="66" y="50" font-size="10">속도</text><text class="art-hand" x="336" y="196" font-size="10" text-anchor="end">시간</text>`);
    },
    'ua-p-negative'() {
      const X = t => 70 + t * 60, Y = v => 110 - v * 3;
      return SK(206, '위로 20 m/s로 던진 공: 속도가 1초마다 9.8씩 줄어 약 2초에 0(꼭대기)이 되고, 그 뒤 음수(아래로)가 된다. 가속도는 내내 −9.8로 일정', `
        <path class="art-pen" d="M60 110 H340 M70 190 V40" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} ${Y(20)} L${X(4.2)} ${Y(20 - 9.8 * 4.2)}" stroke-width="2.8"/>
        <path class="art-pen" d="M${X(20 / 9.8)} 40 V190" stroke-width="1.2" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">위로 던진 공의 속도</text>
        <circle class="art-dot" cx="${X(20 / 9.8).toFixed(1)}" cy="110" r="5"/>
        <text class="art-hand" x="${X(20 / 9.8) + 8}" y="104" font-size="10.5" font-weight="800">꼭대기: v = 0</text>
        <text class="art-hand" x="${X(0.9)}" y="60" font-size="10.5">올라가는 중 (+)</text>
        <text class="art-hand-bad" x="${X(3.0)}" y="${Y(-6)}" font-size="10.5" font-weight="800">내려오는 중 (−)</text>
        <text class="art-hand-accent" x="200" y="60" font-size="12" font-weight="800">a = −9.8 m/s² 일정</text>
        <text class="art-hand" x="76" y="50" font-size="10">속도</text>`);
    },
    'ua-p-fall'() {
      const D = [[1, 4.9], [2, 19.6], [3, 44.1]], Y = d => 56 + d * 3;
      return SK(206, '공기 저항이 없으면 1초에 4.9 m, 2초에 19.6 m, 3초에 44.1 m 떨어진다. s = ½ × 9.8 × t²', `
        <path class="art-pen" d="M120 50 V196" stroke-width="1.6"/>
        <circle class="art-pen" cx="150" cy="56" r="7" stroke-width="2" opacity="0.5"/>
        ${D.map(d => `<circle class="art-hl" cx="150" cy="${Y(d[1])}" r="7" stroke-width="2.4"/><path class="art-pen" d="M114 ${Y(d[1])} h12" stroke-width="1.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">떨어지는 물체도 등가속도</text>
        <text class="art-hand" x="108" y="60" font-size="10" text-anchor="end">0 m</text>
        ${D.map(d => `<text class="art-hand" x="108" y="${Y(d[1]) + 4}" font-size="10" text-anchor="end">${d[1]} m</text><text class="art-hand-accent" x="168" y="${Y(d[1]) + 4}" font-size="11" font-weight="800">${d[0]}초</text>`).join('')}
        <text class="art-hand" x="210" y="90" font-size="12" font-weight="800">s = ½ g t²</text>
        <text class="art-hand" x="210" y="110" font-size="10.5">g ≈ 9.8 m/s²</text>
        <text class="art-hand-bad" x="210" y="150" font-size="10.5">빗방울·낙하산은</text>
        <text class="art-hand-bad" x="210" y="166" font-size="10.5">공기 저항 때문에 예외</text>`);
    },
    'ua-f-pisa'() {
      return SK(196, '피사의 사탑 낙하 실험 이야기는 제자 비비아니의 전기에만 나오고 갈릴레이 본인의 저술에는 없다. 실제로 했는지는 의견이 갈린다', `
        <path class="art-pen" d="M90 182 L120 50 h40 L134 182 z" stroke-width="2.4"/>
        ${[0, 1, 2, 3, 4].map(k => `<path class="art-pen" d="M${92 + k * 6.6} ${170 - k * 26} h${42 - 0.4 * k}" stroke-width="1.2"/>`).join('')}
        <circle class="art-hl" cx="174" cy="80" r="6" stroke-width="2.2"/><circle class="art-hl" cx="174" cy="80" r="0.5"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">정말 탑에서 떨어뜨렸을까?</text>
        <text class="art-hand-accent" x="200" y="86" font-size="28" font-weight="800">?</text>
        <text class="art-hand" x="200" y="120" font-size="10.5">제자 비비아니의 전기에만</text>
        <text class="art-hand" x="200" y="138" font-size="10.5">갈릴레이 본인 글에는 없음</text>
        <text class="art-hand-bad" x="200" y="164" font-size="10.5" font-weight="800">→ 지금도 의견이 갈림</text>`);
    },
    'ua-f-moon'() {
      return SK(190, '1971년 아폴로 15호 데이비드 스콧이 달에서 망치와 깃털을 함께 떨어뜨리자 공기가 없어 둘이 동시에 땅에 닿았다', `
        <path class="art-pen" d="M44 170 Q180 160 330 170 M90 176 q8 -5 16 0 M250 176 q8 -5 16 0" stroke-width="2"/>
        <path class="art-pen" d="M140 70 v40 M128 64 h24 v10 h-24 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M220 66 q10 20 0 44 q-10 -24 0 -44 M220 110 v8" stroke-width="2"/>
        <path class="art-hl" d="M140 124 v28 M135 146 l5 7 5 -7 M220 124 v28 M215 146 l5 7 5 -7" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">달 위의 망치와 깃털</text>
        <text class="art-hand" x="140" y="56" font-size="10.5" text-anchor="middle">망치</text>
        <text class="art-hand-accent" x="220" y="56" font-size="10.5" text-anchor="middle">깃털</text>
        <text class="art-hand" x="180" y="140" font-size="10" font-weight="800" text-anchor="middle">동시에!</text>
        <text class="art-hand" x="40" y="188" font-size="10.5">1971 아폴로 15호 · 공기가 없는 달</text>`);
    },
    'ua-f-units'() {
      return SK(190, '가속도 2 m/s²는 1초마다 속도가 2 m/s씩 변한다는 뜻. 속도(m/s)를 만들 때 한 번, 1초마다 변하는 정도를 잴 때 또 한 번 초로 나눈다', `
        ${[0, 1, 2, 3].map(k => `<path class="art-hl" d="M${60 + k * 74} 130 v-${20 + k * 24}" stroke-width="18"/>`).join('')}
        <path class="art-pen" d="M44 130 H336" stroke-width="1.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">m/s² = (m/s) ÷ s</text>
        ${[0, 1, 2, 3].map(k => `<text class="art-hand" x="${60 + k * 74}" y="${120 - (20 + k * 24)}" font-size="10.5" font-weight="800" text-anchor="middle">${k * 2} m/s</text><text class="art-hand" x="${60 + k * 74}" y="148" font-size="10" text-anchor="middle">${k}초</text>`).join('')}
        <text class="art-hand-accent" x="40" y="176" font-size="11" font-weight="800">1초마다 +2 m/s → 가속도 2 m/s²</text>`);
    },
    'ua-f-f1'() {
      return SK(186, 'F1 경주차는 강하게 제동할 때 중력 가속도의 약 5배 이상으로 감속하고, 운전자는 앞으로 체중의 5배가 넘는 힘을 받는다', `
        <path class="art-hl" d="M50 120 h30 l14 -18 h60 l14 18 h40 v14 h-158 z" stroke-width="2.4"/>
        <circle class="art-pen" cx="80" cy="136" r="9" stroke-width="2.2"/><circle class="art-pen" cx="180" cy="136" r="9" stroke-width="2.2"/>
        <path class="art-bad-line" d="M150 80 h-60 M98 74 l-8 6 8 6" stroke-width="2.4"/>
        <path class="art-pen" d="M240 150 v-22 M290 150 v-110" stroke-width="18"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">F1의 급제동</text>
        <text class="art-hand-bad" x="120" y="70" font-size="10.5" font-weight="800" text-anchor="middle">몸이 앞으로</text>
        <text class="art-hand" x="240" y="170" font-size="10" text-anchor="middle">1g</text>
        <text class="art-hand-accent" x="290" y="170" font-size="11" font-weight="800" text-anchor="middle">약 5g 이상</text>
        <text class="art-hand" x="40" y="176" font-size="10.5">체중의 5배가 넘는 힘</text>`);
    },
    // ---- 뉴턴 제2법칙 (공책 손그림) ----
    'ns-intro'() {
      const E = [[80, '멈춤', '50', 0], [180, '위로 출발', '60', 1], [280, '위로 가다 멈춤', '40', -1]];
      return SK(214, '질량 50 kg인 사람의 체중계 눈금(g = 10): 멈춰 있으면 50, 위로 2 m/s²로 출발하면 60, 위로 가다 2 m/s²로 멈추면 40', `
        ${E.map(e => `<path class="art-pen" d="M${e[0] - 36} 50 h72 v130 h-72 z" stroke-width="2.2"/><circle class="art-pen" cx="${e[0]}" cy="96" r="7" stroke-width="2"/><path class="art-pen" d="M${e[0]} 103 v28 M${e[0] - 10} 114 l10 -4 10 4 M${e[0]} 131 l-7 24 M${e[0]} 131 l7 24" stroke-width="2"/><path class="${e[3] ? 'art-accent-line' : 'art-hl'}" d="M${e[0] - 16} 158 h32 v10 h-32 z" stroke-width="2"/>${e[3] ? `<path class="art-accent-line" d="M${e[0] + 26} ${e[3] > 0 ? 80 : 60} v${e[3] > 0 ? -20 : 20} M${e[0] + 21} ${e[3] > 0 ? 66 : 74} l5 ${e[3] > 0 ? -6 : 6} 5 ${e[3] > 0 ? 6 : -6}" stroke-width="2.2"/>` : ''}`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">엘리베이터 속 체중계</text>
        ${E.map(e => `<text class="${e[3] ? 'art-hand-accent' : 'art-hand'}" x="${e[0]}" y="196" font-size="14" font-weight="800" text-anchor="middle">${e[2]} kg</text><text class="art-hand" x="${e[0]}" y="212" font-size="10" text-anchor="middle">${e[1]}</text>`).join('')}`);
    },
    'ns-p-mass'() {
      return SK(196, '같은 힘으로 밀면 빈 수레(질량 m)는 가속도 a, 짐을 실은 수레(질량 2m)는 a/2', `
        <path class="art-hl" d="M80 92 h70 v30 h-70 z" stroke-width="2.4"/><circle class="art-pen" cx="96" cy="128" r="6" stroke-width="2"/><circle class="art-pen" cx="134" cy="128" r="6" stroke-width="2"/>
        <path class="art-pen" d="M48 106 h24 M64 100 l8 6 -8 6" stroke-width="2.4"/>
        <path class="art-accent-line" d="M160 106 h80 M232 100 l8 6 -8 6" stroke-width="2.6"/>
        <path class="art-hl" d="M80 156 h70 v-34 M80 156 v-0" stroke-width="0"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">질량은 버티는 정도</text>
        <text class="art-hand" x="56" y="96" font-size="10" text-anchor="middle">F</text>
        <text class="art-hand" x="115" y="112" font-size="11" font-weight="800" text-anchor="middle">m</text>
        <text class="art-hand-accent" x="200" y="98" font-size="11" font-weight="800" text-anchor="middle">a</text>`) .replace('</svg>', `<g filter="url(#sketchy)" fill="none">
        <path class="art-hl" d="M80 152 h70 v34 h-70 z" stroke-width="2.4"/><path class="art-pen" d="M88 152 v-14 h22 v14 M116 152 v-10 h26 v10" stroke-width="2"/>
        <path class="art-pen" d="M48 168 h24 M64 162 l8 6 -8 6" stroke-width="2.4"/>
        <path class="art-accent-line" d="M160 168 h40 M192 162 l8 6 -8 6" stroke-width="2.6"/></g>
        <text class="art-hand" x="56" y="158" font-size="10" text-anchor="middle">F</text>
        <text class="art-hand" x="115" y="176" font-size="11" font-weight="800" text-anchor="middle">2m</text>
        <text class="art-hand-accent" x="180" y="160" font-size="11" font-weight="800" text-anchor="middle">a/2</text>
        <text class="art-hand" x="250" y="150" font-size="12" font-weight="800">a = F ÷ m</text></svg>`);
    },
    'ns-p-friction'() {
      return SK(196, '바퀴가 잠겨 미끄러지는 차에는 마찰력 μmg가 일정하게 작용해 a = μg. 마른 노면 μ ≈ 0.7이면 약 7 m/s² — 등가속도 단원의 감속도', `
        <path class="art-pen" d="M44 140 H336" stroke-width="2"/>
        <path class="art-hl" d="M120 120 h30 l14 -18 h60 l14 18 h30 v14 h-148 z" stroke-width="2.4"/>
        <circle class="art-pen" cx="150" cy="136" r="9" stroke-width="2.2"/><circle class="art-pen" cx="240" cy="136" r="9" stroke-width="2.2"/>
        <path class="art-pen" d="M280 112 h40 M312 106 l8 6 -8 6" stroke-width="2"/>
        <path class="art-bad-line" d="M140 150 h-70 M78 144 l-8 6 8 6" stroke-width="2.6"/>
        <path class="art-pen" d="M128 150 l-10 8 M138 150 l-10 8 M232 150 l-10 8 M244 150 l-10 8" stroke-width="1.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">7 m/s²는 어디서 왔을까?</text>
        <text class="art-hand" x="300" y="100" font-size="10" text-anchor="middle">미끄러짐</text>
        <text class="art-hand-bad" x="100" y="174" font-size="11" font-weight="800" text-anchor="middle">마찰력 μmg</text>
        <text class="art-hand" x="40" y="60" font-size="11">μmg = m a → a = μg</text>
        <text class="art-hand-accent" x="40" y="80" font-size="12" font-weight="800">0.7 × 9.8 ≈ 7 m/s²</text>
        <text class="art-hand" x="200" y="186" font-size="10" text-anchor="middle">바퀴 잠김</text>`);
    },
    'ns-p-normal'() {
      return SK(206, '위로 가속하는 엘리베이터에서 바닥이 떠받치는 힘 N이 중력 mg보다 커야 위로 알짜힘 ma가 생긴다. 체중계는 N을 잰다', `
        <path class="art-pen" d="M110 40 h110 v150 h-110 z" stroke-width="2"/>
        <circle class="art-pen" cx="165" cy="80" r="8" stroke-width="2"/><path class="art-pen" d="M165 88 v34 M153 100 l12 -4 12 4 M165 122 l-8 30 M165 122 l8 30" stroke-width="2"/>
        <path class="art-hl" d="M145 156 h40 v10 h-40 z" stroke-width="2"/>
        <path class="art-accent-line" d="M196 170 V100 M190 108 l6 -8 6 8" stroke-width="2.8"/>
        <path class="art-bad-line" d="M134 110 V160 M128 152 l6 8 6 -8" stroke-width="2.4"/>
        <path class="art-pen" d="M250 140 V80 M244 88 l6 -8 6 8" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">체중계가 재는 것은 N</text>
        <text class="art-hand-accent" x="204" y="130" font-size="11" font-weight="800">N</text>
        <text class="art-hand-bad" x="126" y="136" font-size="11" font-weight="800" text-anchor="end">mg</text>
        <text class="art-hand" x="258" y="104" font-size="10.5">가속도 a</text>
        <text class="art-hand" x="236" y="164" font-size="11" font-weight="800">N − mg = ma</text>
        <text class="art-hand-accent" x="236" y="184" font-size="11" font-weight="800">N = m(g + a)</text>`);
    },
    'ns-p-third'() {
      return SK(206, '말이 수레를 당기는 힘과 수레가 말을 당기는 힘은 크기가 같고 방향이 반대(제3법칙). 말이 앞으로 가는 것은 땅이 말을 앞으로 미는 힘 때문이고, 가속도는 각자에게 작용하는 힘을 모두 합쳐 따로 계산한다', `
        <path class="art-pen" d="M44 152 H336" stroke-width="2"/>
        <path class="art-pen" d="M70 104 h80 v28 h-80 z M150 116 H216" stroke-width="2.2"/>
        <circle class="art-pen" cx="92" cy="140" r="9" stroke-width="2"/><circle class="art-pen" cx="132" cy="140" r="9" stroke-width="2"/>
        <ellipse class="art-hl" cx="252" cy="112" rx="36" ry="14" stroke-width="2.4"/>
        <path class="art-hl" d="M282 104 L298 80 M294 74 h20 v10 h-16 M226 122 v28 M240 124 v26 M264 124 v26 M278 122 v28 M216 108 q-8 4 -10 14" stroke-width="2.4"/>
        <path class="art-accent-line" d="M120 90 h40 M152 84 l8 6 -8 6" stroke-width="2.6"/>
        <path class="art-accent-line" d="M260 90 h-40 M228 84 l-8 6 8 6" stroke-width="2.6"/>
        <path class="art-hl" d="M232 166 h40 M264 160 l8 6 -8 6" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">주고받는 힘은 같다</text>
        <text class="art-hand-accent" x="140" y="80" font-size="10" text-anchor="middle">말 → 수레</text>
        <text class="art-hand-accent" x="240" y="80" font-size="10" text-anchor="middle">수레 → 말</text>
        <text class="art-hand-accent" x="190" y="58" font-size="11" font-weight="800" text-anchor="middle">크기 같고 방향 반대</text>
        <text class="art-hand" x="252" y="190" font-size="10" text-anchor="middle">땅이 말을 미는 힘</text>
        <text class="art-hand" x="40" y="200" font-size="10">가속도는 각자 따로 계산</text>`);
    },
    'ns-p-truck'() {
      return SK(214, '트럭은 무거워서 마찰력도 크지만 움직이기도 그만큼 어렵다. 마찰력 ÷ 질량 = μg로 이론상 감속도는 승용차와 같다', `
        <path class="art-pen" d="M44 150 H336" stroke-width="2"/>
        <path class="art-hl" d="M60 126 h20 l10 -14 h40 l10 14 h20 v14 h-100 z" stroke-width="2.2"/>
        <path class="art-hl" d="M200 82 h90 v52 h-90 z M290 100 h26 l14 16 v18 h-40" stroke-width="2.4"/>
        <path class="art-bad-line" d="M86 156 h-30 M64 150 l-8 6 8 6" stroke-width="2.4"/>
        <path class="art-bad-line" d="M240 160 h-90 M158 154 l-8 6 8 6" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무거우면 덜 설까?</text>
        <text class="art-hand-bad" x="70" y="178" font-size="10.5" text-anchor="middle">마찰 작음</text>
        <text class="art-hand-bad" x="200" y="178" font-size="10.5" text-anchor="middle">마찰 큼 (무게 비례)</text>
        <text class="art-hand-accent" x="40" y="58" font-size="11.5" font-weight="800">a = μmg ÷ m = μg (같다)</text>
        <text class="art-hand" x="40" y="198" font-size="10">실제로는 브레이크·타이어·짐 쏠림 때문에</text>
        <text class="art-hand" x="40" y="211" font-size="10">트럭이 더 길어지는 경우가 많다</text>`);
    },
    'ns-f-apple'() {
      return SK(176, '힘의 단위 1 N은 대략 사과 하나(약 100 g)를 손에 들고 있을 때 느끼는 무게', `
        <path class="art-pen" d="M80 140 q30 -10 60 0 q10 6 0 12 h-60 z" stroke-width="2.2"/>
        <circle class="art-bad-line" cx="110" cy="112" r="22" stroke-width="2.6"/>
        <path class="art-pen" d="M110 90 q2 -10 8 -14" stroke-width="2"/>
        <path class="art-accent-line" d="M150 100 v40 M144 132 l6 8 6 -8" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">1 N은 어느 정도?</text>
        <text class="art-hand-accent" x="164" y="124" font-size="14" font-weight="800">≈ 1 N</text>
        <text class="art-hand" x="210" y="92" font-size="11">사과 하나 (약 100 g)</text>
        <text class="art-hand" x="210" y="112" font-size="10.5">0.1 kg × 9.8 ≈ 1 N</text>`);
    },
    'ns-f-9g'() {
      return SK(186, '전투기 조종사는 급선회할 때 몸무게의 9배(9G)에 해당하는 힘을 견디도록 훈련한다', `
        <path class="art-hl" d="M80 150 A110 110 0 0 1 280 70" stroke-width="2" stroke-dasharray="6 5"/>
        <path class="art-accent-line" d="M262 64 l26 6 -14 18 M276 70 l-30 -8 M272 76 l-10 14" stroke-width="2.4"/>
        <path class="art-pen" d="M300 150 v-12 M330 150 v-100" stroke-width="16"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">급선회의 9G</text>
        <text class="art-hand" x="300" y="168" font-size="10" text-anchor="middle">1G</text>
        <text class="art-hand-accent" x="330" y="168" font-size="11" font-weight="800" text-anchor="middle">9G</text>
        <text class="art-hand" x="130" y="130" font-size="11">몸무게의 9배 힘으로</text>
        <text class="art-hand" x="130" y="148" font-size="11">좌석에 눌린다</text>`);
    },
    'ns-f-iss'() {
      let sp = 'M60 100'; for (let i = 0; i < 8; i++) sp += ` L${70 + i * 10} ${i % 2 ? 90 : 110}`; sp += ' L150 100';
      return SK(186, '우주정거장에서는 체중계가 소용없어 용수철에 매단 의자의 진동 주기로 질량을 잰다. 질량이 크면 주기가 길다', `
        <path class="art-pen" d="M50 80 v40" stroke-width="4"/>
        <path class="art-hl" d="${sp}" stroke-width="2.2"/>
        <path class="art-accent-line" d="M150 82 h40 v36 h-40 z" stroke-width="2.4"/>
        <path class="art-pen" d="M160 136 h30 M168 130 l-8 6 8 6 M182 130 l8 6 -8 6" stroke-width="1.8"/>
        <path class="art-hl" d="M230 100 q12 -30 24 0 t24 0 t24 0 t24 0" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무중력에서 질량 재기</text>
        <text class="art-hand" x="170" y="104" font-size="10" text-anchor="middle">사람</text>
        <text class="art-hand" x="270" y="140" font-size="10.5" text-anchor="middle">흔들리는 주기 T</text>
        <text class="art-hand-accent" x="40" y="172" font-size="11" font-weight="800">질량이 크면 → 천천히 흔들린다</text>`);
    },
    'ns-f-kg'() {
      return SK(190, '1 kg은 2019년부터 프랑스에 보관된 금속 원기 대신 플랑크 상수 h = 6.62607015 × 10⁻³⁴ J·s로 정의된다', `
        <path class="art-pen" d="M60 150 h100 M70 150 v-70 q40 -40 80 0 v70" stroke-width="2"/>
        <path class="art-hl" d="M96 150 v-34 h28 v34" stroke-width="2.4"/>
        <path class="art-pen" d="M176 112 h30 M198 106 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">1 kg의 기준이 바뀌다</text>
        <text class="art-hand" x="110" y="172" font-size="10.5" text-anchor="middle">금속 원기 (프랑스)</text>
        <text class="art-hand-accent" x="220" y="104" font-size="11" font-weight="800">플랑크 상수 h</text>
        <text class="art-hand" x="220" y="122" font-size="10">6.62607015 × 10⁻³⁴ J·s</text>
        <text class="art-hand" x="220" y="150" font-size="10.5">2019년부터</text>`);
    },
    'in-intro'() {
      const f = x => 120 - 34 * Math.sin((x - 60) / 70) - 14 * Math.sin((x - 60) / 23);
      let c = ''; for (let x = 60; x <= 320; x += 4) c += (x === 60 ? 'M' : 'L') + x + ' ' + f(x).toFixed(1);
      let r = ''; for (let x = 60; x < 320; x += 20) r += `M${x} 186 V${f(x + 10).toFixed(1)} H${x + 20} V186 `;
      return SK(214, '구불구불한 곡선 아래 땅을 폭 20짜리 직사각형으로 잘게 나누어 더하면 넓이에 가까워진다. 더 가늘게 자를수록 정확해진다', `
        <path class="art-pen" d="M50 186 H336" stroke-width="2"/>
        <path class="art-accent-line" d="${r}" stroke-width="1.6"/>
        <path class="art-hl" d="${c}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">구불구불한 땅 = 직사각형 여러 개</text>
        <text class="art-hand-accent" x="190" y="204" font-size="11" font-weight="800" text-anchor="middle">가로 × 세로를 잘게 나눠 더하기</text>
        <text class="art-hand" x="260" y="58" font-size="10.5" text-anchor="middle">곡선 경계</text>`);
    },
    'in-p-strip'() {
      const X = x => 60 + x * 50, f = x => 0.6 + 0.35 * x + 0.12 * x * x, Y = y => 186 - y * 28;
      let c = '', a = `M${X(0)} 186 `; for (let i = 0; i <= 50; i++) { const x = i * 0.105; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); if (x <= 3) a += 'L' + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
      a += `L${X(3)} ${Y(f(3)).toFixed(1)} L${X(3)} 186 Z`;
      return SK(206, '0부터 x까지의 넓이 A(x)에 폭 h, 높이 약 f(x)인 가는 띠가 붙으면 A(x + h) − A(x) ≈ f(x)·h. h로 나누고 h → 0이면 A′(x) = f(x)', `
        <path class="art-pen" d="M54 186 H336 M60 192 V40" stroke-width="1.8"/>
        <path class="art-hl" d="${a}" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path class="art-accent-line" d="M${X(3)} 186 V${Y(f(3)).toFixed(1)} H${X(3.35)} V186" stroke-width="2.6"/>
        <path class="art-hl" d="${c}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">넓이에 가는 띠 하나를 더하면</text>
        <text class="art-hand" x="${X(1.5)}" y="174" font-size="14" font-weight="800" text-anchor="middle">A(x)</text>
        <text class="art-hand" x="${X(3)}" y="200" font-size="10.5" text-anchor="middle">x</text>
        <text class="art-hand-accent" x="${X(3.6)}" y="178" font-size="10.5" font-weight="800">폭 h</text>
        <text class="art-hand-accent" x="${X(3.6)}" y="${(Y(f(3)) + 30).toFixed(1)}" font-size="10.5" font-weight="800">높이 ≈ f(x)</text>
        <text class="art-hand" x="80" y="60" font-size="11">늘어난 넓이 ≈ f(x) × h</text>
        <text class="art-hand-accent" x="80" y="80" font-size="12.5" font-weight="800">A′(x) = f(x)</text>`);
    },
    'in-p-over'() {
      const panel = (ox, right) => {
        const X = x => ox + x * 34, Y = y => 176 - y * 26, f = x => 0.3 + x * x * 0.3;
        let c = ''; for (let i = 0; i <= 40; i++) { const x = i * 0.1; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
        let r = ''; for (let k = 0; k < 4; k++) r += `M${X(k)} 176 V${Y(f(right ? k + 1 : k)).toFixed(1)} H${X(k + 1)} V176 `;
        return `<path class="art-pen" d="M${ox - 4} 176 H${ox + 146}" stroke-width="1.8"/><path class="${right ? 'art-accent-line' : 'art-pen'}" d="${r}" stroke-width="1.8"/><path class="art-hl" d="${c}" stroke-width="2.6"/>`;
      };
      return SK(214, '올라가는 곡선에서 오른쪽 끝 높이로 세운 막대는 곡선 위로 삐져나와 실제보다 크고, 왼쪽 끝 높이로 세우면 실제보다 작다. 막대를 가늘게 할수록 두 값이 한 값으로 모인다', `${panel(44, false)}${panel(204, true)}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">작게 어림, 크게 어림</text>
        <text class="art-hand" x="112" y="196" font-size="11" text-anchor="middle">왼쪽 끝 높이</text>
        <text class="art-hand" x="112" y="210" font-size="10.5" font-weight="800" text-anchor="middle">→ 실제보다 작다</text>
        <text class="art-hand-accent" x="272" y="196" font-size="11" text-anchor="middle">오른쪽 끝 높이</text>
        <text class="art-hand-accent" x="272" y="210" font-size="10.5" font-weight="800" text-anchor="middle">→ 실제보다 크다</text>`);
    },
    'in-p-signed'() {
      const X = t => 60 + t * 34, Y = v => 110 - v * 14, f = t => 4 * Math.sin(t * Math.PI / 5);
      let c = '', a = `M${X(0)} 110 `, b = `M${X(5)} 110 `; for (let i = 0; i <= 80; i++) { const t = i * 0.1; c += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); if (t <= 5) a += 'L' + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); else b += 'L' + X(t).toFixed(1) + ' ' + Y(f(t)).toFixed(1); }
      return SK(206, '속도 그래프가 x축 위면 앞으로 간 거리(+), 아래면 되돌아간 거리(−). 정적분은 둘을 더한 부호 있는 누적량이다', `
        <path class="art-pen" d="M54 110 H340 M60 190 V40" stroke-width="1.8"/>
        <path class="art-hl" d="${a} Z" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path class="art-bad-line" d="${b} L${X(8)} 110 Z" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path class="art-pen" d="${c}" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">아래쪽 넓이는 빼서 센다</text>
        <text class="art-hand" x="${X(2.5)}" y="104" font-size="18" font-weight="800" text-anchor="middle">+</text>
        <text class="art-hand" x="${X(2.5)}" y="84" font-size="10.5" text-anchor="middle">앞으로 간 거리</text>
        <text class="art-hand-bad" x="${X(6.5)}" y="134" font-size="18" font-weight="800" text-anchor="middle">−</text>
        <text class="art-hand-bad" x="${X(6.5)}" y="178" font-size="10.5" text-anchor="middle">되돌아간 거리</text>
        <text class="art-hand" x="66" y="48" font-size="10">속도</text><text class="art-hand" x="336" y="124" font-size="10" text-anchor="end">시간</text>`);
    },
    'in-p-uses'() {
      return SK(196, '잘게 쪼개 더하는 적분은 회전체의 부피, 곡선의 길이, 하루 동안의 누적량 계산에도 쓰인다', `
        <path class="art-hl" d="M70 60 q-20 40 0 70 q10 26 -6 40 h52 q-16 -14 -6 -40 q20 -30 0 -70" stroke-width="2.4"/>
        ${[78, 100, 122, 144].map(y => `<ellipse class="art-pen" cx="96" cy="${y}" rx="${y === 78 ? 16 : y === 100 ? 22 : y === 122 ? 14 : 18}" ry="4" stroke-width="1.2"/>`).join('')}
        <path class="art-accent-line" d="M150 150 C170 60 210 160 240 80" stroke-width="2.6"/>
        ${[0, 1, 2, 3, 4, 5].map(k => { const t = k / 5, x = (1 - t) ** 3 * 150 + 3 * (1 - t) ** 2 * t * 170 + 3 * (1 - t) * t * t * 210 + t ** 3 * 240, y = (1 - t) ** 3 * 150 + 3 * (1 - t) ** 2 * t * 60 + 3 * (1 - t) * t * t * 160 + t ** 3 * 80; return `<circle class="art-pen" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" stroke-width="1.6"/>`; }).join('')}
        <path class="art-pen" d="M262 160 h80 M266 160 V70" stroke-width="1.8"/>
        <path class="art-hl" d="M266 140 C280 80 300 80 312 120 S332 150 340 130" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">잘게 쪼개 더하는 모든 계산</text>
        <text class="art-hand" x="96" y="188" font-size="11" font-weight="800" text-anchor="middle">부피 (얇은 원판)</text>
        <text class="art-hand-accent" x="196" y="188" font-size="11" font-weight="800" text-anchor="middle">곡선 길이</text>
        <text class="art-hand" x="302" y="188" font-size="11" font-weight="800" text-anchor="middle">누적량</text>`);
    },
    'in-f-tomb'() {
      return SK(196, '아르키메데스의 무덤에 새겨졌다는 "구와 원기둥": 구에 꼭 맞는 원기둥의 부피와 구의 부피 비는 3 : 2', `
        <path class="art-pen" d="M80 60 h120 v110 h-120 z" stroke-width="2.4"/>
        <ellipse class="art-pen" cx="140" cy="60" rx="60" ry="10" stroke-width="1.6"/>
        <circle class="art-hl" cx="140" cy="115" r="55" stroke-width="2.6"/>
        <ellipse class="art-hl" cx="140" cy="115" rx="55" ry="12" stroke-width="1.2" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">구와 원기둥</text>
        <text class="art-hand" x="224" y="90" font-size="11">원기둥 : 구</text>
        <text class="art-hand-accent" x="224" y="116" font-size="16" font-weight="800">3 : 2</text>
        <text class="art-hand" x="224" y="140" font-size="10.5">(부피의 비)</text>
        <text class="art-hand" x="40" y="190" font-size="10.5">키케로가 덤불 속에서 찾았다고 기록한 그림</text>`);
    },
    'in-f-sign'() {
      return SK(186, '라이프니츠는 1675년 메모에서 "omn."(모두 더한 것) 대신 합을 뜻하는 s를 길게 늘인 ∫ 기호를 쓰기 시작했다', `
        <path class="art-bad-line" d="M60 92 h86" stroke-width="2.4"/>
        <path class="art-pen" d="M160 92 h32 M184 86 l8 6 -8 6" stroke-width="2"/>
        <path class="art-accent-line" d="M240 136 q-6 10 -14 4 M240 136 C248 100 242 70 258 54 q8 -6 14 4" stroke-width="3.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">∫ 는 길게 늘인 S</text>
        <text class="art-hand" x="100" y="100" font-size="22" text-anchor="middle">omn.</text>
        <text class="art-hand" x="100" y="128" font-size="10.5" text-anchor="middle">"모두 더한 것"</text>
        <text class="art-hand-accent" x="250" y="166" font-size="11" font-weight="800" text-anchor="middle">summa(합)의 s</text>
        <text class="art-hand" x="290" y="100" font-size="10.5">1675년</text>
        <text class="art-hand" x="290" y="116" font-size="10.5">라이프니츠</text>`);
    },
    'in-f-kwh'() {
      const X = h => 60 + h * 11, Y = p => 176 - p * 40;
      const P = h => 0.4 + 0.8 * Math.exp(-((h - 8) ** 2) / 4) + 1.6 * Math.exp(-((h - 20) ** 2) / 6);
      let c = '', a = `M${X(0)} 176 `; for (let i = 0; i <= 96; i++) { const h = i * 0.25; const pt = X(h).toFixed(1) + ' ' + Y(P(h)).toFixed(1); c += (i ? 'L' : 'M') + pt; a += 'L' + pt; }
      return SK(206, '하루 동안 집의 전력(kW) 곡선. 그래프 아래 넓이, 즉 전력 × 시간이 전기요금 고지서의 kWh다', `
        <path class="art-pen" d="M54 176 H330 M60 182 V40" stroke-width="1.8"/>
        <path class="art-accent-line" d="${a} L${X(24)} 176 Z" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path class="art-hl" d="${c}" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">전기요금 kWh = 그래프 아래 넓이</text>
        ${[0, 6, 12, 18, 24].map(h => `<text class="art-hand" x="${X(h)}" y="194" font-size="10" text-anchor="middle">${h}시</text>`).join('')}
        <text class="art-hand" x="66" y="50" font-size="10">전력 (kW)</text>
        <text class="art-hand-accent" x="${X(20)}" y="142" font-size="10" font-weight="800" text-anchor="middle">넓이 =</text><text class="art-hand-accent" x="${X(20)}" y="156" font-size="10" font-weight="800" text-anchor="middle">사용한 전기</text>
        <text class="art-hand" x="${X(20)}" y="${(Y(P(20)) - 8).toFixed(1)}" font-size="10" text-anchor="middle">저녁</text>`);
    },
    'in-f-ct'() {
      const cx = 140, cy = 110;
      const beams = [0, 45, 90, 135].map(d => { const a = d * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a); return `<path class="art-accent-line" d="M${(cx - 80 * dx).toFixed(1)} ${(cy - 80 * dy).toFixed(1)} L${(cx + 80 * dx).toFixed(1)} ${(cy + 80 * dy).toFixed(1)}" stroke-width="1.6" stroke-dasharray="5 4"/>`; }).join('');
      return SK(206, 'CT는 몸을 여러 방향에서 X선으로 찍어 각 방향으로 모아서 더한 값(적분값)을 얻고, 그 값들로부터 단면 사진을 거꾸로 계산한다', `
        <ellipse class="art-pen" cx="${cx}" cy="${cy}" rx="60" ry="48" stroke-width="2.4"/>
        <circle class="art-hl" cx="${cx - 18}" cy="${cy - 6}" r="12" stroke-width="2.2"/>
        <circle class="art-hl" cx="${cx + 22}" cy="${cy + 10}" r="8" stroke-width="2.2"/>
        ${beams}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">여러 방향의 "합"으로 단면을 되살린다</text>
        <text class="art-hand" x="236" y="80" font-size="11">X선 한 줄 =</text>
        <text class="art-hand-accent" x="236" y="98" font-size="11" font-weight="800">지나간 길의 합(적분)</text>
        <text class="art-hand" x="236" y="130" font-size="11">여러 방향의 합 →</text>
        <text class="art-hand" x="236" y="148" font-size="11" font-weight="800">단면 사진 계산</text>`);
    },
    // ---- 조건부확률 (공책 손그림) ----
    'by-intro'() {
      const box = (x, y, w, cls, t1, t2) => `<path class="${cls}" d="M${x} ${y} h${w} v30 h-${w} z" stroke-width="2.2"/>`;
      return SK(226, '1만 명 중 환자 100명(99명 양성), 건강한 9,900명 중 1%인 99명도 양성. 양성 198명 중 진짜 환자는 99명, 50%', `
        ${box(140, 40, 90, 'art-pen')}
        ${box(60, 100, 90, 'art-hl')}${box(220, 100, 110, 'art-pen')}
        ${box(60, 160, 90, 'art-accent-line')}${box(220, 160, 110, 'art-bad-line')}
        <path class="art-pen" d="M170 70 L110 100 M200 70 L270 100 M105 130 V160 M275 130 V160" stroke-width="1.8"/>`, `
        <text class="art-hand" x="185" y="60" font-size="11.5" font-weight="800" text-anchor="middle">1만 명</text>
        <text class="art-hand" x="105" y="120" font-size="11" text-anchor="middle">환자 100명</text>
        <text class="art-hand" x="275" y="120" font-size="11" text-anchor="middle">건강 9,900명</text>
        <text class="art-hand-accent" x="105" y="180" font-size="11" font-weight="800" text-anchor="middle">양성 99명</text>
        <text class="art-hand-bad" x="275" y="180" font-size="11" font-weight="800" text-anchor="middle">양성 99명 (1%)</text>
        <text class="art-hand" x="40" y="28" font-size="13.5">사람 수로 세어 보면</text>
        <text class="art-hand" x="40" y="214" font-size="11">양성 198명 중 환자 99명 →</text>
        <text class="art-hand-accent" x="230" y="214" font-size="13" font-weight="800">50%</text>`);
    },
    'by-p-flip'() {
      return SK(196, 'P(양성 | 환자)는 환자 100명 중 양성 99명으로 99%, P(환자 | 양성)은 양성 198명 중 환자 99명으로 50%. 분모가 다르다', `
        <path class="art-hl" d="M50 70 h130 v80 h-130 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M200 70 h130 v80 h-130 z" stroke-width="2.4"/>
        <path class="art-pen" d="M70 112 h90 M220 112 h90" stroke-width="1.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무엇을 전체로 놓았나?</text>
        <text class="art-hand" x="115" y="60" font-size="11" font-weight="800" text-anchor="middle">P(양성 | 환자)</text>
        <text class="art-hand" x="115" y="102" font-size="12" text-anchor="middle">양성 99</text>
        <text class="art-hand" x="115" y="134" font-size="12" text-anchor="middle">환자 100</text>
        <text class="art-hand" x="115" y="174" font-size="13" font-weight="800" text-anchor="middle">99%</text>
        <text class="art-hand-accent" x="265" y="60" font-size="11" font-weight="800" text-anchor="middle">P(환자 | 양성)</text>
        <text class="art-hand" x="265" y="102" font-size="12" text-anchor="middle">환자 99</text>
        <text class="art-hand" x="265" y="134" font-size="12" text-anchor="middle">양성 198</text>
        <text class="art-hand-accent" x="265" y="174" font-size="13" font-weight="800" text-anchor="middle">50%</text>`);
    },
    'by-p-count'() {
      return SK(186, '양성인 198명만 모아 새 전체로 놓으면 그중 절반 99명이 진짜 환자, 나머지 99명은 건강한데 양성(위양성)', `
        <path class="art-pen" d="M50 70 h280 v40 h-280 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M54 74 h132 v32 h-132 z" stroke-width="2.2"/>
        <path class="art-bad-line" d="M194 74 h132 v32 h-132 z" stroke-width="2.2"/>
        <path class="art-pen" d="M50 124 h280 M50 118 v12 M330 118 v12" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">양성인 사람만 모아서 센다</text>
        <text class="art-hand" x="190" y="60" font-size="11" text-anchor="middle">새 전체: 양성 198명</text>
        <text class="art-hand-accent" x="120" y="96" font-size="11.5" font-weight="800" text-anchor="middle">진짜 환자 99</text>
        <text class="art-hand-bad" x="260" y="96" font-size="11.5" font-weight="800" text-anchor="middle">위양성 99</text>
        <text class="art-hand" x="40" y="160" font-size="11">확률 대신 "1만 명 중 몇 명"(자연 빈도)</text>
        <text class="art-hand-accent" x="40" y="178" font-size="11" font-weight="800">99 ÷ 198 = 50%</text>`);
    },
    'by-p-twice'() {
      const S = [[80, '1%', '검사 전'], [190, '50%', '양성 1번'], [300, '99%', '양성 2번']];
      return SK(186, '검사 전 1%, 첫 양성 뒤 50%, 그 50%를 사전확률로 두 번째 양성이 나오면 약 99% (두 검사가 독립일 때)', `
        ${S.map((s, i) => `<circle class="${i === 2 ? 'art-accent-line' : 'art-hl'}" cx="${s[0]}" cy="96" r="32" stroke-width="2.6"/>`).join('')}
        <path class="art-pen" d="M116 96 h36 M144 90 l8 6 -8 6 M226 96 h36 M254 90 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">사후확률이 다음 사전확률로</text>
        ${S.map((s, i) => `<text class="${i === 2 ? 'art-hand-accent' : 'art-hand'}" x="${s[0]}" y="102" font-size="15" font-weight="800" text-anchor="middle">${s[1]}</text><text class="art-hand" x="${s[0]}" y="148" font-size="10.5" text-anchor="middle">${s[2]}</text>`).join('')}
        <text class="art-hand" x="40" y="176" font-size="10.5">선별 검사 → 확진 검사 (두 검사가 서로 독립일 때)</text>`);
    },
    'by-p-cap'() {
      return SK(206, '전체(전교생) 안에 여학생 B와 안경 A. P(A ∩ B)는 겹친 부분 ÷ 전체, P(A | B)는 겹친 부분 ÷ 여학생. 그래서 P(A | B) = P(A ∩ B) ÷ P(B)', `
        <path class="art-pen" d="M44 44 h190 v140 h-190 z" stroke-width="2"/>
        <circle class="art-hl" cx="112" cy="114" r="50" stroke-width="2.4"/>
        <circle class="art-accent-line" cx="168" cy="114" r="46" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">무엇으로 나누느냐</text>
        <text class="art-hand" x="50" y="58" font-size="10">전교생</text>
        <text class="art-hand" x="90" y="118" font-size="11" font-weight="800" text-anchor="middle">B 여학생</text>
        <text class="art-hand-accent" x="192" y="118" font-size="11" font-weight="800" text-anchor="middle">A 안경</text>
        <text class="art-hand" x="140" y="178" font-size="10" text-anchor="middle">겹친 곳: 안경 쓴 여학생</text>
        <text class="art-hand" x="246" y="80" font-size="10.5">P(A ∩ B)</text>
        <text class="art-hand" x="246" y="96" font-size="10">= 겹침 ÷ 전교생</text>
        <text class="art-hand-accent" x="246" y="128" font-size="10.5" font-weight="800">P(A | B)</text>
        <text class="art-hand-accent" x="246" y="144" font-size="10">= 겹침 ÷ 여학생</text>`);
    },
    'by-p-indep'() {
      return SK(196, '동전 첫 번째가 앞면이어도 두 번째 앞면 확률은 여전히 1/2로 독립. 흐린 날이라는 조건은 비 올 확률을 바꾸므로 독립이 아니다', `
        <circle class="art-hl" cx="76" cy="90" r="20" stroke-width="2.4"/><circle class="art-hl" cx="146" cy="90" r="20" stroke-width="2.4"/>
        <path class="art-pen" d="M100 90 h20 M114 85 l6 5 -6 5" stroke-width="1.8"/>
        <path class="art-pen" d="M186 40 V180" stroke-width="1.2" stroke-dasharray="4 5"/>
        <path class="art-accent-line" d="M226 92 q-4 -22 18 -24 q8 -18 30 -8 q22 -6 24 16 q14 4 6 18 z" stroke-width="2.4"/>
        <path class="art-hl" d="M240 108 l-6 14 M258 108 l-6 14 M276 108 l-6 14" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">조건이 확률을 바꾸나?</text>
        <text class="art-hand" x="76" y="95" font-size="12" font-weight="800" text-anchor="middle">앞</text><text class="art-hand" x="146" y="95" font-size="12" font-weight="800" text-anchor="middle">?</text>
        <text class="art-hand" x="110" y="140" font-size="11" text-anchor="middle">두 번째도 1/2</text>
        <text class="art-hand-accent" x="110" y="164" font-size="12" font-weight="800" text-anchor="middle">독립</text>
        <text class="art-hand" x="264" y="140" font-size="11" text-anchor="middle">흐리면 비 올 확률 ↑</text>
        <text class="art-hand-bad" x="264" y="164" font-size="12" font-weight="800" text-anchor="middle">독립 아님</text>`);
    },
    'by-f-bayes'() {
      return SK(186, '베이즈는 장로교 목사였고, 그의 이름이 붙은 정리는 생전에 발표되지 않았다', `
        <path class="art-pen" d="M60 170 V100 l40 -30 40 30 V170 z M100 70 V44 M92 52 h16" stroke-width="2.4"/>
        <path class="art-pen" d="M88 170 v-26 h24 v26" stroke-width="2"/>
        <path class="art-hl" d="M200 60 h100 v110 h-100 z" stroke-width="2.4"/>
        ${[0, 1, 2, 3, 4].map(k => `<path class="art-pen" d="M212 ${82 + k * 16} h76" stroke-width="1" stroke-dasharray="3 3"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">목사의 서랍 속 원고</text>
        <text class="art-hand" x="100" y="184" font-size="10.5" text-anchor="middle">장로교 목사</text>
        <text class="art-hand" x="250" y="76" font-size="10.5" font-weight="800" text-anchor="middle">베이즈 정리</text>
        <text class="art-hand-accent" x="250" y="184" font-size="10.5" font-weight="800" text-anchor="middle">생전에는 발표 안 됨</text>`);
    },
    'by-f-spam'() {
      const W = [['무료', '0.9'], ['당첨', '0.95'], ['회의', '0.05']];
      return SK(186, '메일의 단어마다 스팸일 확률을 매기고 베이즈 정리로 합쳐 스팸인지 판단한다. 2002년 폴 그레이엄의 글로 널리 퍼진 생각', `
        <path class="art-hl" d="M50 50 h150 v100 h-150 z M50 50 l75 50 75 -50" stroke-width="2.4"/>
        <path class="art-pen" d="M210 100 h30 M232 94 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">베이즈 스팸 필터</text>
        ${W.map((w, i) => `<text class="${i < 2 ? 'art-hand-bad' : 'art-hand'}" x="250" y="${76 + i * 22}" font-size="11">"${w[0]}" → ${w[1]}</text>`).join('')}
        <text class="art-hand-accent" x="250" y="152" font-size="11.5" font-weight="800">→ 스팸일 확률</text>
        <text class="art-hand" x="40" y="176" font-size="10.5">2002년 「A Plan for Spam」으로 퍼짐 (숫자는 예시)</text>`);
    },
    'by-f-court'() {
      return SK(196, '"무고한 사람이 증거와 일치할 확률"과 "증거와 일치하는 사람이 무고할 확률"은 다르다. 둘을 바꿔 말하는 실수가 검사의 오류', `
        <path class="art-pen" d="M180 50 V112 M150 116 h60 M110 64 h140" stroke-width="2.4"/>
        <path class="art-hl" d="M110 64 l-24 44 h48 z" stroke-width="2.2"/>
        <path class="art-accent-line" d="M250 64 l-24 44 h48 z" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">검사의 오류</text>
        <text class="art-hand" x="110" y="146" font-size="10.5" font-weight="800" text-anchor="middle">P(일치 | 무고)</text>
        <text class="art-hand-accent" x="250" y="146" font-size="10.5" font-weight="800" text-anchor="middle">P(무고 | 일치)</text>
        <text class="art-hand-bad" x="180" y="148" font-size="18" font-weight="800" text-anchor="middle">≠</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">분모가 다른 두 확률 — 바꿔 말하면 안 된다</text>`);
    },
    'by-f-monty'() {
      const D = [70, 160, 250];
      return SK(196, '세 문 중 하나를 고른 뒤 사회자가 염소가 있는 다른 문을 열어 준다. 처음 선택을 바꾸면 이길 확률은 2/3, 그대로면 1/3', `
        ${D.map((x, i) => `<path class="${i === 0 ? 'art-hl' : i === 1 ? 'art-pen' : 'art-accent-line'}" d="M${x} 150 V64 h60 V150" stroke-width="2.4"/>`).join('')}
        <path class="art-pen" d="M160 64 l20 12 v74" stroke-width="1.6"/>
        <path class="art-accent-line" d="M100 168 Q190 196 280 168 M270 164 l10 4 -6 8" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">몬티 홀 문제</text>
        <text class="art-hand" x="100" y="112" font-size="11" font-weight="800" text-anchor="middle">내 선택</text>
        <text class="art-hand" x="196" y="112" font-size="11" text-anchor="middle">염소</text>
        <text class="art-hand-accent" x="280" y="112" font-size="18" font-weight="800" text-anchor="middle">?</text>
        <text class="art-hand" x="100" y="58" font-size="10.5" text-anchor="middle">그대로 1/3</text>
        <text class="art-hand-accent" x="280" y="58" font-size="11" font-weight="800" text-anchor="middle">바꾸면 2/3</text>`);
    },
    'qf-intro'() {
      return SK(220, '알콰리즈미의 그림: x² 정사각형 옆에 5x 직사각형 두 개를 붙이면 39, 빈 모서리 5×5 = 25를 채우면 64인 정사각형이 되어 한 변 x + 5 = 8, x = 3', `
        <path class="art-hl" d="M60 52 h84 v84 h-84 z" stroke-width="2.4"/>
        <path class="art-pen" d="M144 52 h44 v84 h-44 z M60 136 h84 v44 h-84 z" stroke-width="2.2"/>
        <path class="art-accent-line" d="M144 136 h44 v44 h-44 z" stroke-width="2.4" stroke-dasharray="5 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">x² + 10x = 39를 그림으로</text>
        <text class="art-hand" x="102" y="46" font-size="11" text-anchor="middle">x</text><text class="art-hand" x="166" y="46" font-size="11" text-anchor="middle">5</text>
        <text class="art-hand" x="102" y="100" font-size="15" font-weight="800" text-anchor="middle">x²</text>
        <text class="art-hand" x="166" y="98" font-size="12" text-anchor="middle">5x</text><text class="art-hand" x="102" y="162" font-size="12" text-anchor="middle">5x</text>
        <text class="art-hand-accent" x="166" y="162" font-size="12" font-weight="800" text-anchor="middle">25</text>
        <text class="art-hand" x="206" y="66" font-size="11">x² + 10x = 39</text>
        <text class="art-hand-accent" x="206" y="88" font-size="11" font-weight="800">모서리 25를 채우면</text>
        <text class="art-hand" x="206" y="110" font-size="11">(x + 5)² = 39 + 25 = 64</text>
        <text class="art-hand" x="206" y="132" font-size="11">x + 5 = 8</text>
        <text class="art-hand-accent" x="206" y="156" font-size="13" font-weight="800">x = 3</text>
        <text class="art-hand" x="40" y="206" font-size="10.5">공식이 아니라 "정사각형 완성하기"</text>`);
    },
    'qf-p-pm'() {
      const X = t => 180 + t * 40, Y = v => 182 - v * 12;
      let c = ''; for (let i = 0; i <= 60; i++) { const t = -3 + i * 0.1; c += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(t * t).toFixed(1); }
      return SK(206, 't² = 4를 만족하는 t는 포물선 y = t²과 직선 y = 4가 만나는 두 점, t = −2와 t = 2. 그래서 ±가 붙는다', `
        <path class="art-pen" d="M50 182 H320 M180 190 V44" stroke-width="1.8"/>
        <path class="art-hl" d="${c}" stroke-width="2.6"/>
        <path class="art-accent-line" d="M60 ${Y(4)} H300" stroke-width="2.2"/>
        <path class="art-pen" d="M${X(-2)} ${Y(4)} V182 M${X(2)} ${Y(4)} V182" stroke-width="1.3" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">제곱해서 4가 되는 수는 둘</text>
        <circle class="art-dot" cx="${X(-2)}" cy="${Y(4)}" r="5"/><circle class="art-dot" cx="${X(2)}" cy="${Y(4)}" r="5"/>
        <text class="art-hand-accent" x="${X(-2)}" y="198" font-size="11" font-weight="800" text-anchor="middle">t = −2</text>
        <text class="art-hand-accent" x="${X(2)}" y="198" font-size="11" font-weight="800" text-anchor="middle">t = 2</text>
        <text class="art-hand-accent" x="304" y="${Y(4) - 6}" font-size="11" text-anchor="end">y = 4</text>
        <text class="art-hand" x="${X(-2.2)}" y="${Y(6.4)}" font-size="11">y = t²</text>
        <text class="art-hand" x="60" y="60" font-size="11.5" font-weight="800">t² = 4 → t = ±2</text>`);
    },
    'qf-p-axis'() {
      const X = x => 140 + x * 40, Y = y => 108 - y * 14;
      let c = ''; for (let i = 0; i <= 60; i++) { const x = -2 + i * 0.1; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(x * x - 2 * x - 3).toFixed(1); }
      return SK(206, 'y = x² − 2x − 3의 두 근 −1과 3은 대칭축 x = 1(= −b/2a)에서 왼쪽·오른쪽으로 똑같이 2만큼 떨어져 있다', `
        <path class="art-pen" d="M50 108 H330 M140 196 V40" stroke-width="1.6"/>
        <path class="art-hl" d="${c}" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(1)} 44 V190" stroke-width="2" stroke-dasharray="6 4"/>
        <path class="art-accent-line" d="M${X(1) - 4} 124 H${X(-1) + 4} M${X(-1) + 10} 119 l-6 5 6 5 M${X(1) + 4} 124 H${X(3) - 4} M${X(3) - 10} 119 l6 5 -6 5" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">두 근은 대칭축을 사이에 두고</text>
        <circle class="art-dot" cx="${X(-1)}" cy="108" r="5"/><circle class="art-dot" cx="${X(3)}" cy="108" r="5"/>
        <text class="art-hand" x="${X(-1) - 8}" y="100" font-size="11" text-anchor="end">−1</text><text class="art-hand" x="${X(3)}" y="100" font-size="11" text-anchor="middle">3</text>
        <text class="art-hand-accent" x="${X(0)}" y="140" font-size="11" font-weight="800" text-anchor="middle">2</text><text class="art-hand-accent" x="${X(2)}" y="140" font-size="11" font-weight="800" text-anchor="middle">2</text>
        <text class="art-hand-accent" x="${X(1) + 6}" y="56" font-size="11" font-weight="800">x = −b/2a = 1</text>
        <text class="art-hand" x="${X(3.3)}" y="196" font-size="10.5" text-anchor="end">y = x² − 2x − 3</text>`);
    },
    'qf-p-fail'() {
      let p = ''; for (let i = 0; i <= 40; i++) { const x = 160 + i * 1.9; p += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (112 - 38 * Math.pow((x - 198) / 38, 2)).toFixed(1); }
      return SK(206, 'a = 0이면 이차방정식이 아니고 공식에서 0으로 나누게 된다. b² − 4ac < 0이면 포물선이 x축과 만나지 않아 실수 근이 없다. 5차 이상 일반 방정식에는 근의 공식이 없다(아벨, 1824)', `
        <path class="art-pen" d="M44 140 H138 M152 140 H246" stroke-width="1.8"/>
        <path class="art-hl" d="M52 172 L132 84" stroke-width="2.6"/>
        <path class="art-hl" d="${p}" stroke-width="2.6"/>
        <path class="art-pen" d="M146 50 V196 M254 50 V196" stroke-width="1.2" stroke-dasharray="4 5"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">공식을 못 쓰는 세 경우</text>
        <text class="art-hand-bad" x="90" y="62" font-size="11.5" font-weight="800" text-anchor="middle">a = 0</text>
        <text class="art-hand" x="90" y="188" font-size="10" text-anchor="middle">직선: 이차가 아님</text>
        <text class="art-hand" x="90" y="202" font-size="10" text-anchor="middle">÷2a = ÷0</text>
        <text class="art-hand-bad" x="200" y="62" font-size="11" font-weight="800" text-anchor="middle">b² − 4ac &lt; 0</text>
        <text class="art-hand" x="200" y="188" font-size="10" text-anchor="middle">x축과 안 만남</text>
        <text class="art-hand" x="200" y="202" font-size="10" text-anchor="middle">실수 근 없음</text>
        <text class="art-hand-bad" x="306" y="62" font-size="11.5" font-weight="800" text-anchor="middle">5차 이상</text>
        <text class="art-hand" x="306" y="108" font-size="11" text-anchor="middle">x⁵ + … = 0</text>
        <text class="art-hand" x="306" y="132" font-size="10.5" text-anchor="middle">일반 공식이</text>
        <text class="art-hand" x="306" y="148" font-size="10.5" text-anchor="middle">존재하지 않음</text>
        <text class="art-hand" x="306" y="188" font-size="10" text-anchor="middle">(아벨, 1824)</text>`);
    },
    'qf-p-complex'() {
      const X = x => 180 + x * 44, Y = y => 170 - y * 22;
      let c = ''; for (let i = 0; i <= 40; i++) { const x = -2 + i * 0.1; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(x * x + 1).toFixed(1); }
      return SK(214, 'y = x² + 1은 x축 위에 떠 있어 실수 근이 없다. 제곱하면 −1이 되는 새 수 i를 만들면 x = ±i가 근이 된다', `
        <path class="art-pen" d="M50 170 H320 M180 178 V40" stroke-width="1.8"/>
        <path class="art-hl" d="${c}" stroke-width="2.6"/>
        <path class="art-bad-line" d="M180 ${Y(1)} V166" stroke-width="1.6" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">x² + 1 = 0의 근은?</text>
        <text class="art-hand" x="${X(1.6) + 8}" y="${Y(3.56)}" font-size="11">y = x² + 1</text>
        <text class="art-hand-bad" x="188" y="${Y(0.4)}" font-size="10">x축과 안 만남</text>
        <text class="art-hand" x="40" y="190" font-size="11">실수 범위: 근 없음</text>
        <text class="art-hand-accent" x="40" y="208" font-size="11.5" font-weight="800">새 수 i (i² = −1) → x = ±i (복소수)</text>`);
    },
    'qf-p-degree'() {
      const P = [[86, '2차', '고대 ~ 9세기', '공식 있음', 0], [200, '3차·4차', '16세기 이탈리아', '공식 있음', 0], [304, '5차 이상', '1824 아벨', '있을 수 없음', 1]];
      return SK(196, '2차 방정식 공식은 고대부터, 3차·4차 공식은 16세기 이탈리아에서 찾았고, 5차 이상의 일반 공식은 1824년 아벨이 존재할 수 없음을 증명했다', `
        <path class="art-pen" d="M50 110 H336" stroke-width="2.2"/>
        ${P.map(p => `<path class="${p[4] ? 'art-bad-line' : 'art-hl'}" d="M${p[0]} 102 v16" stroke-width="3"/>`).join('')}
        <path class="art-bad-line" d="M${304 - 12} 132 l24 24 M${304 + 12} 132 l-24 24" stroke-width="2.4"/>
        ${[86, 200].map(x => `<path class="art-accent-line" d="M${x - 10} 144 l7 8 14 -18" stroke-width="2.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">차수가 올라가면?</text>
        ${P.map(p => `<text class="${p[4] ? 'art-hand-bad' : 'art-hand'}" x="${p[0]}" y="70" font-size="12" font-weight="800" text-anchor="middle">${p[1]}</text><text class="art-hand" x="${p[0]}" y="90" font-size="10" text-anchor="middle">${p[2]}</text><text class="${p[4] ? 'art-hand-bad' : 'art-hand-accent'}" x="${p[0]}" y="180" font-size="10.5" font-weight="800" text-anchor="middle">${p[3]}</text>`).join('')}`);
    },
    'qf-f-x'() {
      const A = 'abcdefghijklmnopqrstuvwxyz'.split('');
      return SK(186, '데카르트는 1637년 『기하학』에서 앞쪽 알파벳 a, b, c를 아는 값, 뒤쪽 x, y, z를 모르는 값으로 썼다', `
        <path class="art-hl" d="M44 60 h${3 * 11.6 + 4} v26 h-${3 * 11.6 + 4} z" stroke-width="2.2"/>
        <path class="art-accent-line" d="M${44 + 23 * 11.6 - 2} 60 h${3 * 11.6 + 4} v26 h-${3 * 11.6 + 4} z" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">왜 하필 x일까?</text>
        ${A.map((ch, i) => `<text class="${i < 3 ? 'art-hand' : i > 22 ? 'art-hand-accent' : 'art-hand'}" x="${50 + i * 11.6}" y="78" font-size="11"${i < 3 || i > 22 ? ' font-weight="800"' : ' opacity="0.5"'} text-anchor="middle">${ch}</text>`).join('')}
        <text class="art-hand" x="44" y="112" font-size="11.5" font-weight="800">a, b, c = 아는 값</text>
        <text class="art-hand-accent" x="210" y="112" font-size="11.5" font-weight="800">x, y, z = 모르는 값</text>
        <text class="art-hand" x="44" y="146" font-size="11">ax² + bx + c = 0</text>
        <text class="art-hand" x="44" y="170" font-size="10.5">데카르트 『기하학』(1637)에서 퍼진 습관</text>`);
    },
    'ex-p-e'() {
      const D = [['1번', 2], ['2번', 2.25], ['4번', 2.4414], ['12번', 2.6130], ['365번', 2.7146]];
      const X = i => 84 + i * 56, Y = v => 186 - (v - 1.8) * 140;
      return SK(206, '연 100% 이자를 1년에 1, 2, 4, 12, 365번 나눠 붙이면 2, 2.25, 2.44, 2.61, 2.71배. 아무리 자주 붙여도 e = 2.71828…을 넘지 못한다', `
        <path class="art-pen" d="M54 186 H340" stroke-width="1.8"/>
        <path class="art-accent-line" d="M54 ${Y(Math.E)} H340" stroke-width="2" stroke-dasharray="6 4"/>
        ${D.map((d, i) => `<path class="art-hl" d="M${X(i)} 186 V${Y(d[1])}" stroke-width="16" stroke-linecap="butt"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">이자를 더 자주 붙이면? (1 + 1/n)ⁿ</text>
        ${D.map((d, i) => `<text class="art-hand" x="${X(i)}" y="${Y(d[1]) - 12}" font-size="10.5" font-weight="800" text-anchor="middle">${d[1].toFixed(d[1] === 2 ? 0 : 2)}</text><text class="art-hand" x="${X(i)}" y="200" font-size="10" text-anchor="middle">${d[0]}</text>`).join('')}
        <text class="art-hand-accent" x="58" y="${Y(Math.E) - 6}" font-size="11" font-weight="800">e = 2.71828… (넘지 못하는 벽)</text>`);
    },
    'ex-f-scales'() {
      const C = [[90, 'pH', ['7', '6', '5', '4'], '산성 10배씩'], [190, '데시벨', ['60', '70', '80', '90'], '에너지 10배씩'], [290, '지진 규모', ['4', '5', '6', '7'], '진폭 10배씩']];
      return SK(196, 'pH, 데시벨, 지진 규모는 모두 로그 눈금: 숫자가 1(데시벨은 10) 바뀔 때 실제 크기는 10배 안팎으로 뛴다', `
        ${C.map(c => `<path class="art-pen" d="M${c[0] - 18} 50 V160 M${c[0] + 18} 50 V160" stroke-width="2"/>${[0, 1, 2, 3].map(k => `<path class="${k === 3 ? 'art-accent-line' : 'art-hl'}" d="M${c[0] - 18} ${150 - k * 30} h36" stroke-width="2.2"/>`).join('')}`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">생활 속 로그 눈금</text>
        ${C.map(c => `<text class="art-hand" x="${c[0]}" y="46" font-size="11" font-weight="800" text-anchor="middle">${c[1]}</text>${c[2].map((v, k) => `<text class="${k === 3 ? 'art-hand-accent' : 'art-hand'}" x="${c[0] + 24}" y="${154 - k * 30}" font-size="10">${v}</text>`).join('')}<text class="art-hand-accent" x="${c[0]}" y="180" font-size="10.5" font-weight="800" text-anchor="middle">${c[3]}</text>`).join('')}`);
    },
    'qf-f-algo'() {
      return SK(200, '9세기 바그다드의 알콰리즈미 → 라틴어 번역 Algoritmi → 계산 절차를 뜻하는 algorithm', `
        <path class="art-hl" d="M60 46 h240 v36 h-240 z" stroke-width="2.2"/>
        <path class="art-pen" d="M60 104 h240 v36 h-240 z" stroke-width="2.2"/>
        <path class="art-accent-line" d="M60 162 h240 v34 h-240 z" stroke-width="2.4"/>
        <path class="art-pen" d="M180 84 v16 M175 94 l5 6 5 -6 M180 142 v16 M175 152 l5 6 5 -6" stroke-width="2"/>`, `
        <text class="art-hand" x="180" y="62" font-size="12" font-weight="800" text-anchor="middle">al-Khwārizmī</text>
        <text class="art-hand" x="180" y="77" font-size="9.5" text-anchor="middle">9세기 바그다드의 수학자</text>
        <text class="art-hand" x="180" y="120" font-size="12" font-weight="800" text-anchor="middle">Algoritmi</text>
        <text class="art-hand" x="180" y="135" font-size="9.5" text-anchor="middle">라틴어로 옮긴 이름</text>
        <text class="art-hand-accent" x="180" y="184" font-size="13" font-weight="800" text-anchor="middle">algorithm = 계산 절차</text>
        <text class="art-hand" x="40" y="28" font-size="13.5">이름이 단어가 되다</text>`);
    },
    'qf-f-root'() {
      return SK(186, '근호 √는 라틴어 radix(뿌리)의 첫 글자 r을 변형했다는 설이 있다. 기원은 학자마다 의견이 다르다', `
        <path class="art-pen" d="M130 104 h30 M152 98 l8 6 -8 6 M226 104 h30 M248 98 l8 6 -8 6" stroke-width="2"/>
        <path class="art-hl" d="M176 96 q8 -20 18 0 l6 20 M184 80 q14 -6 26 2" stroke-width="2.6"/>
        <path class="art-accent-line" d="M270 106 l8 -4 10 26 18 -64 h40" stroke-width="3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">√ 는 r에서 왔을까?</text>
        <text class="art-hand" x="90" y="118" font-size="38" font-weight="800" text-anchor="middle">r</text>
        <text class="art-hand" x="90" y="150" font-size="10.5" text-anchor="middle">radix (뿌리)</text>
        <text class="art-hand-accent" x="300" y="150" font-size="10.5" text-anchor="middle">근호</text>
        <text class="art-hand" x="40" y="176" font-size="10.5">하나의 설 — 정확한 기원은 의견이 갈린다</text>`);
    },
    'qf-f-neg'() {
      const X = v => 300 + v * 15;
      return SK(186, 'x² + 10x = 39의 근은 3과 −13. 알콰리즈미는 음수를 답으로 인정하지 않아 3만 적었다. 오늘날에는 −13도 근이다', `
        <path class="art-pen" d="M50 110 H340" stroke-width="2"/>
        ${[-15, -10, -5, 0, 5].map(v => `<path class="art-pen" d="M${X(v)} 104 v12" stroke-width="1.5"/>`).join('')}
        <path class="art-bad-line" d="M${X(-13) - 10} 74 l20 20 M${X(-13) + 10} 74 l-20 20" stroke-width="2.4"/>
        <path class="art-accent-line" d="M${X(3) - 9} 84 l6 8 14 -18" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">음수 근은 근이 아니었다</text>
        ${[-15, -10, -5, 0, 5].map(v => `<text class="art-hand" x="${X(v)}" y="132" font-size="10" text-anchor="middle">${v < 0 ? '−' + (-v) : v}</text>`).join('')}
        <circle class="art-dot" cx="${X(-13)}" cy="110" r="5"/><circle class="art-dot" cx="${X(3)}" cy="110" r="5"/>
        <text class="art-hand-accent" x="${X(3)}" y="150" font-size="12" font-weight="800" text-anchor="middle">3</text>
        <text class="art-hand" x="${X(-13)}" y="150" font-size="12" font-weight="800" text-anchor="middle">−13</text>
        <text class="art-hand-bad" x="${X(-13) + 16}" y="80" font-size="10.5">9세기: 답이 아님</text>
        <text class="art-hand-accent" x="40" y="176" font-size="11" font-weight="800">오늘날: 둘 다 근</text>`);
    },
    // ---- 지수·로그와 복리 (공책 손그림) ----
    'ex-intro'() {
      const B = [[0, 1], [12, 2], [24, 4], [36, 8]];
      return SK(214, '연 6% 복리라면 72 ÷ 6 = 12년마다 두 배: 0년 1배, 12년 2배, 24년 4배, 36년 8배', `
        <path class="art-pen" d="M50 172 H330" stroke-width="2"/>
        ${B.map((b, i) => `<path class="${i === 3 ? 'art-accent-line' : 'art-hl'}" d="M${80 + i * 70} 172 v-${b[1] * 15}" stroke-width="20"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">돈이 두 배가 되는 시간</text>
        ${B.map((b, i) => `<text class="${i === 3 ? 'art-hand-accent' : 'art-hand'}" x="${80 + i * 70}" y="${160 - b[1] * 15}" font-size="11.5" font-weight="800" text-anchor="middle">${b[1]}배</text><text class="art-hand" x="${80 + i * 70}" y="190" font-size="10.5" text-anchor="middle">${b[0]}년</text>`).join('')}
        <text class="art-hand" x="40" y="58" font-size="11.5" font-weight="800">연 6%: 72 ÷ 6 = 12년</text>
        <text class="art-hand" x="40" y="76" font-size="10.5">12년마다 또 두 배</text>
        <text class="art-hand" x="40" y="208" font-size="10.5">(세금·수수료 없이 매년 같은 이자율일 때)</text>`);
    },
    'ex-p-log'() {
      const X = e => 56 + e * 44;
      const lab = ['1', '10', '100', '1000', '10⁴', '10⁵', '10⁶'];
      return SK(196, '로그 눈금 위에서 100(지수 2)에 1000(지수 3)을 곱하는 것은 2칸 뒤에 3칸을 더 가는 것과 같아 10⁵(지수 5)에 닿는다', `
        <path class="art-pen" d="M46 120 H330" stroke-width="2.2"/>
        ${lab.map((_, e) => `<path class="art-pen" d="M${X(e)} 112 v16" stroke-width="1.6"/>`).join('')}
        <path class="art-hl" d="M${X(0)} 104 Q${X(1)} 70 ${X(2)} 104 M${X(2) - 8} 98 l8 6 2 -9" stroke-width="2.2"/>
        <path class="art-accent-line" d="M${X(2)} 104 Q${X(3.5)} 56 ${X(5)} 104 M${X(5) - 8} 98 l8 6 2 -9" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">곱하기가 더하기로</text>
        ${lab.map((l, e) => `<text class="art-hand" x="${X(e)}" y="144" font-size="10.5" text-anchor="middle">${l}</text><text class="art-hand" x="${X(e)}" y="160" font-size="9" text-anchor="middle">(${e})</text>`).join('')}
        <text class="art-hand" x="${X(1)}" y="72" font-size="10.5" font-weight="800" text-anchor="middle">×100: +2칸</text>
        <text class="art-hand-accent" x="${X(3.5)}" y="62" font-size="10.5" font-weight="800" text-anchor="middle">×1000: +3칸</text>
        <text class="art-hand" x="40" y="184" font-size="11">100 × 1000 = 10⁵ ↔ 2 + 3 = 5</text>
        <text class="art-hand-accent" x="232" y="184" font-size="11" font-weight="800">log(xy) = log x + log y</text>`);
    },
    'ex-p-72'() {
      const R = [['2%', '35.0', '36', '34.7', 2], ['6%', '11.9', '12', '11.6', 1], ['8%', '9.0', '9', '8.7', 1], ['10%', '7.3', '7.2', '6.9', 1]];
      const C = [72, 150, 230, 306];
      return SK(216, '두 배가 되는 햇수: 연 2%는 정확히 35.0년(69.3 규칙이 더 가깝다), 6·8·10%는 11.9, 9.0, 7.3년으로 72 규칙(12, 9, 7.2)이 더 가깝다', `
        <path class="art-pen" d="M40 54 H344 M40 74 H344 M110 46 V176 M190 46 V176 M270 46 V176" stroke-width="1.3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">두 배가 되는 햇수 비교</text>
        ${['연이율', '정확한 값', '72 ÷ r', '69.3 ÷ r'].map((h, i) => `<text class="art-hand" x="${C[i]}" y="68" font-size="10.5" text-anchor="middle">${h}</text>`).join('')}
        ${R.map((r, j) => { const y = 98 + j * 24; return [r[0], r[1], r[2], r[3]].map((v, i) => `<text class="${i === r[4] + 1 ? 'art-hand-accent' : 'art-hand'}" x="${C[i]}" y="${y}" font-size="11" text-anchor="middle"${i === r[4] + 1 || i === 1 ? ' font-weight="800"' : ''}>${v}</text>`).join(''); }).join('')}
        <text class="art-hand-accent" x="40" y="194" font-size="10.5">주황 = 정확한 값에 더 가까운 쪽</text>
        <text class="art-hand" x="40" y="210" font-size="10.5">72는 2, 3, 4, 6, 8, 9, 12로 나누어떨어진다</text>`);
    },
    'ex-p-limits'() {
      const ret = [0.25, -0.1, 0.15, 0.05, -0.15, 0.3, 0.1, -0.05, 0.2, 0.08, -0.2, 0.25, 0.12, 0.03, -0.08, 0.22, 0.1, -0.12, 0.18, 0.06];
      const X = t => 60 + t * 13, Y = v => 186 - v * 20;
      let a = '', b = '', c = 'M' + X(0) + ' ' + Y(1), v = 1;
      for (let i = 0; i <= 40; i++) { const t = i * 0.5; a += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.pow(1.1, t)).toFixed(1); b += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.pow(1.0846, t)).toFixed(1); }
      ret.forEach((r, i) => { v *= 1 + r; c += 'L' + X(i + 1).toFixed(1) + ' ' + Y(v).toFixed(1); });
      return SK(206, '매년 10%로 같다고 가정한 곡선, 이자소득세(15.4%)를 떼면 실제로는 약 8.5%로 낮아진 곡선, 해마다 수익률이 오르내리는 실제 투자의 꺾은선', `
        <path class="art-pen" d="M54 186 H332 M60 192 V40" stroke-width="1.8"/>
        <path class="art-hl" d="${a}" stroke-width="2.6"/>
        <path class="art-pen" d="${b}" stroke-width="2" stroke-dasharray="6 4"/>
        <path class="art-accent-line" d="${c}" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">가정이 깨지면 곡선도 달라진다</text>
        <path class="art-hl" d="M70 54 h18" stroke-width="2.6"/><text class="art-hand" x="94" y="58" font-size="10.5" font-weight="800">가정: 매년 10%</text>
        <path class="art-pen" d="M70 72 h18" stroke-width="2" stroke-dasharray="5 3"/><text class="art-hand" x="94" y="76" font-size="10.5">세금 떼면 약 8.5%</text>
        <path class="art-accent-line" d="M70 90 h18" stroke-width="2"/><text class="art-hand-accent" x="94" y="94" font-size="10.5" font-weight="800">해마다 오르내리는 실제 투자</text>
        <text class="art-hand" x="326" y="200" font-size="10" text-anchor="end">20년</text>`);
    },
    'ex-f-napier'() {
      return SK(190, '네이피어가 약 20년 들여 만든 로그표 덕분에 다른 사람들은 몇 분 만에 큰 수의 곱셈을 끝냈다', `
        <path class="art-hl" d="M60 50 h100 v120 h-100 z M70 50 v120" stroke-width="2.4"/>
        ${[0, 1, 2, 3, 4, 5].map(k => `<path class="art-pen" d="M80 ${72 + k * 16} h70" stroke-width="1" stroke-dasharray="3 3"/>`).join('')}
        <circle class="art-accent-line" cx="270" cy="108" r="40" stroke-width="2.6"/>
        <path class="art-accent-line" d="M270 108 v-26 M270 108 l16 8" stroke-width="2.4"/>
        <path class="art-pen" d="M186 108 h36 M214 102 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">20년의 계산 → 몇 분의 곱셈</text>
        <text class="art-hand" x="114" y="66" font-size="10.5" font-weight="800" text-anchor="middle">로그표</text>
        <text class="art-hand" x="110" y="186" font-size="11" font-weight="800" text-anchor="middle">약 20년</text>
        <text class="art-hand-accent" x="270" y="172" font-size="11" font-weight="800" text-anchor="middle">몇 분</text>`);
    },
    'ex-f-laplace'() {
      const star = (x, y) => `<path class="art-accent-line" d="M${x - 5} ${y} h10 M${x} ${y - 5} v10 M${x - 3} ${y - 3} l6 6 M${x + 3} ${y - 3} l-6 6" stroke-width="1.4"/>`;
      return SK(190, '라플라스는 로그가 천문학자의 수명을 두 배로 늘렸다고 말했다고 전해진다. 계산에 쓰던 시간이 크게 줄었기 때문', `
        ${[[200, 52], [250, 70], [310, 48], [290, 96], [220, 92]].map(p => star(p[0], p[1])).join('')}
        <path class="art-hl" d="M70 140 L150 84 l10 14 -80 56 z" stroke-width="2.4"/>
        <path class="art-pen" d="M110 128 l-20 50 M110 128 l0 50 M110 128 l20 50" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">천문학자의 계산</text>
        <text class="art-hand" x="180" y="136" font-size="11">밤새 별을 보고,</text>
        <text class="art-hand" x="180" y="152" font-size="11">낮에는 끝없는 곱셈</text>
        <text class="art-hand-accent" x="180" y="176" font-size="11.5" font-weight="800">로그 → "수명 두 배" (전해지는 말)</text>`);
    },
    'ex-f-sliderule'() {
      const L = 260, x0 = 50, off = L * Math.log10(2);
      const P = v => x0 + L * Math.log10(v);
      return SK(190, '계산자: 위 자의 1을 아래 자의 2에 맞추면 위 자의 3 아래에 6이 온다. log 2 + log 3 = log 6, 길이를 더해 2 × 3 = 6', `
        <path class="art-pen" d="M${x0} 118 h${L} v24 h-${L} z" stroke-width="2"/>
        <path class="art-hl" d="M${x0 + off} 86 h${L - off + 30} v24 h-${L - off + 30} z" stroke-width="2"/>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<path class="art-pen" d="M${P(v).toFixed(1)} 118 v8" stroke-width="1.4"/>`).join('')}
        ${[1, 2, 3, 4, 5, 6, 7].map(v => `<path class="art-hl" d="M${(P(v) + off).toFixed(1)} 110 v-8" stroke-width="1.4"/>`).join('')}
        <path class="art-accent-line" d="M${P(6).toFixed(1)} 74 V154" stroke-width="2" stroke-dasharray="5 4"/>
        <path class="art-accent-line" d="M${x0} 164 H${P(2).toFixed(1)} M${P(2).toFixed(1)} 170 H${P(6).toFixed(1)}" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">계산자: 길이를 더하면 곱셈</text>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<text class="art-hand" x="${P(v).toFixed(1)}" y="138" font-size="9.5" text-anchor="middle">${v}</text>`).join('')}
        ${[1, 2, 3, 4, 5, 6, 7].map(v => `<text class="art-hand" x="${(P(v) + off).toFixed(1)}" y="100" font-size="9.5" text-anchor="middle">${v}</text>`).join('')}
        <text class="art-hand-accent" x="${P(6) + 6}" y="70" font-size="11" font-weight="800">2 × 3 = 6</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">log 2 + log 3 = log 6</text>
        <text class="art-hand-accent" x="${((x0 + P(2)) / 2).toFixed(1)}" y="158" font-size="9.5" text-anchor="middle">log 2</text>
        <text class="art-hand-accent" x="${((P(2) + P(6)) / 2).toFixed(1)}" y="184" font-size="9.5" text-anchor="middle">log 3</text>`);
    },
    'lf-intro'() {
      const X = x => 64 + x * 42, Y = y => 186 - y / 80;
      return SK(214, '택시 요금 y = 1000x + 4800: 0 km에서 기본요금 4,800원으로 출발해 1 km마다 1,000원씩 일정하게 올라 직선이 된다', `
        <path class="art-pen" d="M58 186 H330 M64 192 V40" stroke-width="1.8"/>
        ${[0, 1, 2, 3, 4, 5].map(x => `<path class="art-accent-line" d="M${X(x)} ${Y(1000 * x + 4800)} H${X(x + 1)} V${Y(1000 * (x + 1) + 4800)}" stroke-width="2" stroke-dasharray="5 4"/>`).join('')}
        <path class="art-hl" d="M${X(0)} ${Y(4800)} L${X(6)} ${Y(10800)}" stroke-width="2.8"/>
        <path class="art-pen" d="M64 ${Y(4800)} V186" stroke-width="5" opacity="0.35"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">기본요금에서 출발해 일정하게</text>
        ${[0, 1, 2, 3, 4, 5, 6].map(x => `<circle class="art-dot" cx="${X(x)}" cy="${Y(1000 * x + 4800)}" r="3.5"/><text class="art-hand" x="${X(x)}" y="202" font-size="10" text-anchor="middle">${x}</text>`).join('')}
        <text class="art-hand" x="72" y="${Y(4800) + 16}" font-size="10.5" font-weight="800">기본 4,800원</text>
        <text class="art-hand-accent" x="${X(2) + 6}" y="${Y(6300) + 14}" font-size="10.5" font-weight="800">+1,000</text>
        <text class="art-hand" x="${X(4)}" y="${Y(9800) - 18}" font-size="12.5" font-weight="800" text-anchor="end">y = 1000x + 4800</text>
        <text class="art-hand" x="330" y="182" font-size="10" text-anchor="end">km</text>`);
    },
    'lf-p-line'() {
      const X = x => 70 + x * 48, Y = y => 186 - y * 13;
      return SK(206, 'x가 1 늘 때마다 y가 늘 같은 양 2만큼 늘어나는 계단의 모서리를 이으면 곧은 직선 y = 2x + 1이 된다', `
        <path class="art-pen" d="M62 186 H340 M70 192 V40" stroke-width="1.8"/>
        ${[0, 1, 2, 3, 4].map(x => `<path class="art-accent-line" d="M${X(x)} ${Y(2 * x + 1)} H${X(x + 1)} V${Y(2 * x + 3)}" stroke-width="2.4"/>`).join('')}
        <path class="art-hl" d="M${X(0)} ${Y(1)} L${X(5.3)} ${Y(11.6)}" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">같은 계단 → 곧은 선</text>
        ${[0, 1, 2, 3, 4].map(x => `<text class="art-hand-accent" x="${X(x + 1) + 6}" y="${Y(2 * x + 2) + 4}" font-size="10" font-weight="800">+2</text>`).join('')}
        <text class="art-hand" x="100" y="62" font-size="12.5" font-weight="800">y = 2x + 1</text>
        <text class="art-hand" x="100" y="80" font-size="10.5">가로 1칸마다 세로 +2 — 어디서나 같다</text>`);
    },
    'lf-p-shift'() {
      const X = x => 120 + x * 44, Y = y => 150 - y * 12;
      return SK(206, 'y = 2x + 3은 y = 2x를 y축 방향으로 3만큼 평행이동한 직선. 기울기는 같고 출발점만 3 올라간다', `
        <path class="art-pen" d="M50 150 H340 M120 196 V40" stroke-width="1.8"/>
        <path class="art-pen" d="M${X(-1.5)} ${Y(-3)} L${X(4.4)} ${Y(8.8)}" stroke-width="2.2" stroke-dasharray="7 5"/>
        <path class="art-accent-line" d="M${X(-1.5)} ${Y(0)} L${X(3.7)} ${Y(10.4)}" stroke-width="2.8"/>
        ${[-1, 1, 3].map(x => `<path class="art-hl" d="M${X(x)} ${Y(2 * x)} V${Y(2 * x + 3) + 4} M${X(x) - 5} ${Y(2 * x + 3) + 10} l5 -6 5 6" stroke-width="2.2"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">+b는 통째로 위로 올리기</text>
        <text class="art-hand" x="${X(2.6)}" y="${Y(5.2) + 20}" font-size="11">y = 2x</text>
        <text class="art-hand-accent" x="${X(3.7) - 8}" y="${Y(10.4) + 4}" font-size="11.5" font-weight="800" text-anchor="end">y = 2x + 3</text>
        ${[-1, 1, 3].map(x => `<text class="art-hand" x="${X(x) + 6}" y="${Y(2 * x + 1.5) + 4}" font-size="10" font-weight="800">+3</text>`).join('')}
        <circle class="art-dot" cx="${X(0)}" cy="${Y(3)}" r="4"/><text class="art-hand" x="${X(0) - 6}" y="${Y(3) - 4}" font-size="10" text-anchor="end">(0, 3)</text>`);
    },
    'lf-p-slope'() {
      const X = x => 70 + x * 40, Y = y => 186 - y * 13;
      return SK(206, '직선 y = 2x 위에서 가로 1칸 갈 때 세로 2칸, 가로 3칸 갈 때 세로 6칸. 2 ÷ 1 = 6 ÷ 3 = 2로 어느 두 점이든 기울기는 같다', `
        <path class="art-pen" d="M62 186 H340 M70 192 V40" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} ${Y(0)} L${X(6.4)} ${Y(12.8)}" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(1)} ${Y(2)} H${X(2)} V${Y(4)}" stroke-width="2.4"/>
        <path class="art-pen" d="M${X(3)} ${Y(6)} H${X(6)} V${Y(12)}" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">작은 계단이든 큰 계단이든</text>
        <text class="art-hand-accent" x="${X(1.5)}" y="${Y(2) + 14}" font-size="10" text-anchor="middle">1</text><text class="art-hand-accent" x="${X(2) + 5}" y="${Y(3) + 4}" font-size="10">2</text>
        <text class="art-hand" x="${X(4.5)}" y="${Y(6) + 16}" font-size="10.5" text-anchor="middle">3</text><text class="art-hand" x="${X(6) + 6}" y="${Y(9) + 4}" font-size="10.5">6</text>
        <text class="art-hand-accent" x="90" y="64" font-size="12.5" font-weight="800">2 ÷ 1 = 6 ÷ 3 = 2</text>
        <text class="art-hand" x="90" y="82" font-size="10.5">기울기 = 세로 변화 ÷ 가로 변화</text>`);
    },
    'lf-p-two'() {
      const X = x => 70 + x * 52, Y = y => 190 - y * 15;
      const A = [1, 3], B = [4, 9];
      return SK(206, '점 A(1, 3) 하나를 지나는 직선은 무수히 많지만 B(4, 9)까지 지나는 직선은 하나뿐. 기울기 (9−3)÷(4−1)=2, 3 = 2×1 + b에서 b = 1, y = 2x + 1', `
        <path class="art-pen" d="M62 190 H340 M70 196 V40" stroke-width="1.8"/>
        ${[[-0.5, 1], [0.6, 1], [4.5, 0.35]].map(([a, w]) => `<path class="art-pen" d="M${X(1 - w)} ${Y(3 - a * w)} L${X(1 + w)} ${Y(3 + a * w)}" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.5"/>`).join('')}
        <path class="art-hl" d="M${X(0)} ${Y(1)} L${X(5)} ${Y(11)}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">두 점이면 직선 하나</text>
        <circle class="art-dot" cx="${X(A[0])}" cy="${Y(A[1])}" r="5"/><circle class="art-dot" cx="${X(B[0])}" cy="${Y(B[1])}" r="5"/>
        <text class="art-hand" x="${X(A[0]) + 8}" y="${Y(A[1]) + 16}" font-size="11" font-weight="800">A(1, 3)</text>
        <text class="art-hand" x="${X(B[0]) + 8}" y="${Y(B[1]) + 14}" font-size="11" font-weight="800">B(4, 9)</text>
        <text class="art-hand" x="200" y="150" font-size="10.5">a = (9 − 3) ÷ (4 − 1) = 2</text>
        <text class="art-hand" x="200" y="166" font-size="10.5">3 = 2 × 1 + b → b = 1</text>
        <text class="art-hand-accent" x="200" y="184" font-size="12" font-weight="800">y = 2x + 1</text>`);
    },
    'lf-f-slope'() {
      return SK(190, '경사 10%는 수평으로 100 m 갈 때 10 m 오른다는 뜻, 기울기 0.1', `
        <path class="art-pen" d="M50 160 H320 V118 Z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M150 144 h26 v-6 l6 -6 h14 l6 6 h4 v6 z" stroke-width="2"/>
        <circle class="art-pen" cx="160" cy="146" r="4" stroke-width="2"/><circle class="art-pen" cx="196" cy="142" r="4" stroke-width="2"/>
        <path class="art-hl" d="M80 60 l22 -20 22 20 -22 20 z" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">도로 경사 10%</text>
        <text class="art-hand" x="102" y="64" font-size="12" font-weight="800" text-anchor="middle">10%</text>
        <text class="art-hand" x="185" y="178" font-size="11" text-anchor="middle">수평 100 m</text>
        <text class="art-hand-accent" x="326" y="144" font-size="11" font-weight="800">10 m</text>
        <text class="art-hand" x="150" y="64" font-size="11">기울기 = 10 ÷ 100 = 0.1</text>
        <text class="art-hand" x="150" y="82" font-size="10.5">17% 이상이면 아주 가파른 편</text>`);
    },
    'lf-f-temp'() {
      const X = c => 196 + c * 2.4, Y = f => 118 - f * 0.8;
      return SK(206, '화씨 F = 1.8C + 32(기울기 1.8, y절편 32)와 F = C 직선은 −40에서 만나 −40 °C = −40 °F', `
        <path class="art-pen" d="M50 118 H330 M196 196 V40" stroke-width="1.8"/>
        <path class="art-accent-line" d="M${X(-60)} ${Y(-76)} L${X(35)} ${Y(95)}" stroke-width="2.8"/>
        <path class="art-pen" d="M${X(-60)} ${Y(-60)} L${X(55)} ${Y(55)}" stroke-width="2" stroke-dasharray="7 5"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">섭씨 → 화씨도 일차함수</text>
        <circle class="art-dot" cx="${X(-40)}" cy="${Y(-40)}" r="5"/>
        <text class="art-hand-accent" x="${X(-40) + 10}" y="${Y(-40) + 16}" font-size="11" font-weight="800">(−40, −40)</text>
        <text class="art-hand-accent" x="${X(-5)}" y="${Y(70)}" font-size="11.5" font-weight="800" text-anchor="end">F = 1.8C + 32</text>
        <text class="art-hand" x="${X(55) - 4}" y="${Y(55) + 18}" font-size="11" text-anchor="end">F = C</text>
        <circle class="art-dot" cx="${X(0)}" cy="${Y(32)}" r="3.5"/><text class="art-hand" x="${X(0) + 6}" y="${Y(32) + 14}" font-size="10">32</text>
        <text class="art-hand" x="330" y="134" font-size="10" text-anchor="end">C</text><text class="art-hand" x="202" y="48" font-size="10">F</text>`);
    },
    'lf-f-candle'() {
      const X = t => 200 + t * 30, Y = l => 170 - l * 11;
      return SK(196, '눈금 초는 일정한 속도로 타서 남은 길이가 시간의 일차함수에 가깝다. 옛날에는 이것을 시계로 썼다', `
        <path class="art-hl" d="M70 60 h30 v110 h-30 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M85 56 q-8 -14 0 -26 q8 12 0 26" stroke-width="2"/>
        ${[1, 2, 3, 4].map(k => `<path class="art-pen" d="M70 ${60 + k * 22} h12" stroke-width="1.6"/>`).join('')}
        <path class="art-pen" d="M194 170 H330 M200 176 V60" stroke-width="1.8"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(10)} L${X(4)} ${Y(2)}" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">눈금 초 시계</text>
        ${[1, 2, 3, 4].map(k => `<text class="art-hand" x="108" y="${64 + k * 22}" font-size="10">${k}시간</text>`).join('')}
        ${[0, 1, 2, 3, 4].map(t => `<text class="art-hand" x="${X(t)}" y="186" font-size="10" text-anchor="middle">${t}</text>`).join('')}
        <text class="art-hand" x="208" y="52" font-size="10">남은 길이</text>
        <text class="art-hand-accent" x="258" y="84" font-size="11" font-weight="800">일정하게 줄어듦</text>
        <text class="art-hand" x="330" y="166" font-size="10" text-anchor="end">시간</text>`);
    },
    // ---- 일차부등식 (공책 손그림) ----
    'iq-intro'() {
      const X = t => 64 + t * 0.88, Y = c => 186 - c / 250;
      return SK(214, '요금제 A(5,000원 + 1분당 100원)와 B(15,000원 + 1분당 50원)는 200분에서 25,000원으로 같아지고, 200분을 넘으면 B가 더 싸다', `
        <path class="art-pen" d="M58 186 H336 M64 192 V40" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} ${Y(5000)} L${X(300)} ${Y(35000)}" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(15000)} L${X(300)} ${Y(30000)}" stroke-width="2.6"/>
        <path class="art-pen" d="M${X(200)} ${Y(25000)} V186" stroke-width="1.4" stroke-dasharray="5 4"/>
        <path class="art-accent-line" d="M${X(200)} 186 H${X(300)}" stroke-width="6" opacity="0.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">몇 분부터 B가 이득일까?</text>
        <text class="art-hand" x="${X(300) - 4}" y="${Y(35000) + 2}" font-size="11.5" font-weight="800" text-anchor="end">A</text>
        <text class="art-hand-accent" x="${X(300) - 4}" y="${Y(30000) + 18}" font-size="11.5" font-weight="800" text-anchor="end">B</text>
        <circle class="art-dot" cx="${X(200)}" cy="${Y(25000)}" r="4.5"/>
        <text class="art-hand" x="${X(200) - 8}" y="${Y(25000) - 6}" font-size="10.5" text-anchor="end">200분: 둘 다 25,000원</text>
        <text class="art-hand" x="${X(200)}" y="202" font-size="10" text-anchor="middle">200</text>
        <text class="art-hand-accent" x="${X(250)}" y="178" font-size="10.5" font-weight="800" text-anchor="middle">B가 이득</text>
        <text class="art-hand-accent" x="72" y="${Y(15000) + 16}" font-size="10" font-weight="800">B 15,000</text>
        <text class="art-hand" x="80" y="${Y(5000) + 14}" font-size="10" font-weight="800">A 5,000</text>`);
    },
    'iq-p-add'() {
      const X = v => 60 + v * 30;
      return SK(198, '3 < 5인 두 수에 똑같이 2를 더하면 둘 다 오른쪽으로 2칸 옮겨 5 < 7. 순서가 그대로다', `
        <path class="art-pen" d="M50 120 H340" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<path class="art-pen" d="M${X(v)} 115 v10" stroke-width="1.4"/>`).join('')}
        <path class="art-hl" d="M${X(3)} 108 q${30} -30 60 0 M${X(5) - 6} 104 l6 4 2 -7" stroke-width="2.2"/>
        <path class="art-accent-line" d="M${X(5)} 148 q30 30 60 0 M${X(7) - 7} 150 l7 -2 0 7" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">똑같이 옮기면 순서는 그대로</text>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<text class="art-hand" x="${X(v)}" y="140" font-size="10" text-anchor="middle">${v}</text>`).join('')}
        <circle class="art-dot" cx="${X(3)}" cy="120" r="4.5"/><circle class="art-dot" cx="${X(5)}" cy="120" r="4.5"/><circle class="art-dot" cx="${X(7)}" cy="120" r="4.5"/>
        <text class="art-hand" x="${X(4)}" y="80" font-size="10.5" font-weight="800" text-anchor="middle">+2</text>
        <text class="art-hand-accent" x="${X(6)}" y="188" font-size="10.5" font-weight="800" text-anchor="middle">+2</text>
        <text class="art-hand" x="40" y="56" font-size="12" font-weight="800">3 < 5 → 5 < 7</text>`);
    },
    'iq-p-flip'() {
      const X = v => 180 + v * 24;
      return SK(196, '−1을 곱하면 수직선이 0을 중심으로 뒤집혀 3은 −3, 5는 −5로 간다. 3 < 5였던 순서가 −3 > −5로 바뀐다', `
        <path class="art-pen" d="M40 120 H330" stroke-width="2"/>
        ${[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(v => `<path class="art-pen" d="M${X(v)} 115 v10" stroke-width="1.4"/>`).join('')}
        <path class="art-pen" d="M180 50 V160" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path class="art-hl" d="M${X(3)} 110 Q180 50 ${X(-3)} 110" stroke-width="2"/>
        <path class="art-accent-line" d="M${X(5)} 130 Q180 196 ${X(-5)} 130" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">−1을 곱하면 거울처럼 뒤집힌다</text>
        ${[-5, -3, 0, 3, 5].map(v => `<text class="art-hand" x="${X(v)}" y="${v === 0 ? 140 : v === 3 || v === -3 ? 140 : 114}" font-size="10" text-anchor="middle">${v < 0 ? '−' + (-v) : v}</text>`).join('')}
        ${[-5, -3, 3, 5].map(v => `<circle class="art-dot" cx="${X(v)}" cy="120" r="4.5"/>`).join('')}
        <text class="art-hand" x="248" y="56" font-size="12" font-weight="800">3 < 5</text>
        <text class="art-hand-bad" x="40" y="56" font-size="12" font-weight="800">−3 > −5</text>`);
    },
    'iq-p-same'() {
      const X = v => 200 + v * 24;
      return SK(214, '방정식 −2x + 1 = 7의 해는 x = −3 한 점, 부등식 −2x + 1 < 7은 −2로 나눌 때 방향이 뒤집혀 x > −3인 범위', `
        <path class="art-pen" d="M180 40 V140" stroke-width="1.4" stroke-dasharray="4 5"/>
        <path class="art-pen" d="M60 172 H330 M60 202 H330" stroke-width="1.8"/>
        ${[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(v => `<path class="art-pen" d="M${X(v)} 168 v8 M${X(v)} 198 v8" stroke-width="1.2"/>`).join('')}
        <path class="art-accent-line" d="M${X(-3) + 5} 202 H326 M318 196 l8 6 -8 6" stroke-width="3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">푸는 길은 같고, 끝만 다르다</text>
        <text class="art-hand" x="44" y="56" font-size="11" font-weight="800">방정식</text>
        <text class="art-hand" x="44" y="78" font-size="11">−2x + 1 = 7</text>
        <text class="art-hand" x="44" y="98" font-size="11">−2x = 6</text>
        <text class="art-hand" x="44" y="118" font-size="11.5" font-weight="800">x = −3</text>
        <text class="art-hand-accent" x="196" y="56" font-size="11" font-weight="800">부등식</text>
        <text class="art-hand" x="196" y="78" font-size="11">−2x + 1 < 7</text>
        <text class="art-hand" x="196" y="98" font-size="11">−2x < 6</text>
        <text class="art-hand-bad" x="196" y="118" font-size="11.5" font-weight="800">x > −3 (뒤집힘!)</text>
        <circle class="art-dot" cx="${X(-3)}" cy="172" r="5"/>
        <circle class="art-glass" cx="${X(-3)}" cy="202" r="5" stroke-width="2"/>
        <text class="art-hand" x="56" y="168" font-size="10" text-anchor="end">한 점</text>
        <text class="art-hand-accent" x="56" y="198" font-size="10" font-weight="800" text-anchor="end">범위</text>
        <text class="art-hand" x="${X(-3)}" y="160" font-size="9.5" text-anchor="middle">−3</text>`);
    },
    'iq-p-boundary'() {
      const X = m => 180 + (m - 200) * 46;
      return SK(196, '199분이면 A가 싸고, 정확히 200분이면 25,000원으로 같고, 201분부터 B가 싸다. 경계값을 넣어 보면 "초과"인지 "이상"인지 확실해진다', `
        <path class="art-pen" d="M40 110 H330" stroke-width="2"/>
        ${[197, 198, 199, 200, 201, 202, 203].map(m => `<path class="art-pen" d="M${X(m)} 104 v12" stroke-width="1.6"/>`).join('')}
        <path class="art-accent-line" d="M${X(200) + 6} 110 H326 M318 104 l8 6 -8 6" stroke-width="3.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">경계에서는 어떻게 될까?</text>
        ${[197, 198, 199, 200, 201, 202, 203].map(m => `<text class="art-hand" x="${X(m)}" y="134" font-size="10" text-anchor="middle">${m}</text>`).join('')}
        <circle class="art-glass" cx="${X(200)}" cy="110" r="6" stroke-width="2.2"/>
        <text class="art-hand" x="${X(199)}" y="88" font-size="10.5" text-anchor="middle">A가 쌈</text>
        <text class="art-hand" x="${X(200)}" y="70" font-size="10.5" font-weight="800" text-anchor="middle">같다!</text>
        <text class="art-hand-accent" x="${X(201)}" y="88" font-size="10.5" font-weight="800" text-anchor="middle">B가 쌈</text>
        <text class="art-hand" x="40" y="164" font-size="11">200분: 5000 + 20000 = 15000 + 10000 = 25,000원</text>
        <text class="art-hand-accent" x="40" y="184" font-size="12" font-weight="800">x > 200 → 201분부터 B</text>`);
    },
    'iq-f-elevator'() {
      return SK(196, '엘리베이터의 최대 정원 15명, 1000 kg은 부등식 두 개: 사람 수 ≤ 15, 총무게 ≤ 1000', `
        <path class="art-pen" d="M60 50 h110 v134 h-110 z M115 50 V184" stroke-width="2.4"/>
        <path class="art-hl" d="M190 60 h140 v70 h-140 z" stroke-width="2.4"/>
        <circle class="art-pen" cx="88" cy="110" r="7" stroke-width="2"/><path class="art-pen" d="M88 117 v28 M78 128 l10 -4 10 4 M88 145 l-6 20 M88 145 l6 20" stroke-width="2"/>
        <circle class="art-pen" cx="142" cy="110" r="7" stroke-width="2"/><path class="art-pen" d="M142 117 v28 M132 128 l10 -4 10 4 M142 145 l-6 20 M142 145 l6 20" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">엘리베이터 속 부등식</text>
        <text class="art-hand" x="200" y="84" font-size="11.5" font-weight="800">사람 수 ≤ 15</text>
        <text class="art-hand" x="200" y="110" font-size="11.5" font-weight="800">총무게 ≤ 1000 kg</text>
        <text class="art-hand-bad" x="190" y="160" font-size="11">하나라도 어기면</text>
        <text class="art-hand-bad" x="190" y="178" font-size="11" font-weight="800">삐— 경고음</text>`);
    },
    'iq-f-pi'() {
      const cx = 110, cy = 112, r = 56;
      const hex = R => Array.from({ length: 6 }, (_, i) => [cx + R * Math.cos(i * Math.PI / 3), cy + R * Math.sin(i * Math.PI / 3)]).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('') + 'Z';
      return SK(200, '원 안쪽 다각형과 바깥쪽 다각형의 둘레로 π를 위아래에서 가둔다. 아르키메데스는 96각형으로 3.1408 < π < 3.1429를 얻었다', `
        <path class="art-hl" d="${hex(r)}" stroke-width="2.2"/>
        <circle class="art-pen" cx="${cx}" cy="${cy}" r="${r}" stroke-width="2.4"/>
        <path class="art-accent-line" d="${hex(r / Math.cos(Math.PI / 6))}" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">안팎으로 가두기</text>
        <text class="art-hand" x="196" y="80" font-size="10.5">안쪽 다각형 둘레 &lt; 원 둘레</text>
        <text class="art-hand-accent" x="196" y="98" font-size="10.5">원 둘레 &lt; 바깥 다각형 둘레</text>
        <text class="art-hand" x="196" y="132" font-size="12.5" font-weight="800">3.1408 &lt; π &lt; 3.1429</text>
        <text class="art-hand" x="196" y="154" font-size="10">아르키메데스는 96각형으로</text>
        <text class="art-hand" x="196" y="170" font-size="10">(그림은 6각형)</text>`);
    },
    'iq-f-code'() {
      const X = v => 60 + v * 2.6;
      return SK(196, '프로그램의 조건문 if (score >= 60)은 부등식. 60점 이상이면 합격, 아니면 불합격으로 갈라진다', `
        <path class="art-hl" d="M50 44 h180 v34 h-180 z" stroke-width="2.2"/>
        <path class="art-pen" d="M140 78 v14 M140 92 L90 112 M140 92 L200 112" stroke-width="2"/>
        <path class="art-pen" d="M50 162 H330" stroke-width="2"/>
        ${[0, 20, 40, 60, 80, 100].map(v => `<path class="art-pen" d="M${X(v)} 157 v10" stroke-width="1.4"/>`).join('')}
        <path class="art-accent-line" d="M${X(60)} 162 H${X(100)}" stroke-width="4"/>`, `
        <text class="art-hand" x="60" y="66" font-size="13" font-weight="800">if (score >= 60)</text>
        <text class="art-hand-accent" x="214" y="124" font-size="11.5" font-weight="800">합격</text>
        <text class="art-hand" x="60" y="124" font-size="11.5">불합격</text>
        ${[0, 20, 40, 60, 80, 100].map(v => `<text class="art-hand" x="${X(v)}" y="182" font-size="10" text-anchor="middle">${v}</text>`).join('')}
        <circle class="art-dot" cx="${X(60)}" cy="162" r="5"/>
        <text class="art-hand" x="250" y="60" font-size="10.5">게임, 신호등,</text>
        <text class="art-hand" x="250" y="76" font-size="10.5">결제 시스템도</text>`);
    },
    'wm-intro'() {
      const man = (cx, cls) => `<circle class="${cls}" cx="${cx}" cy="70" r="9" stroke-width="2.2"/><path class="${cls}" d="M${cx} 79 v40 M${cx - 20} 96 l20 -6 20 6 M${cx} 119 l-12 34 M${cx} 119 l12 34" stroke-width="2.4"/><path class="art-pen" d="M${cx - 30} 156 h60 v16 h-60 z" stroke-width="2.2"/>`;
      return SK(226, '체중계 위 같은 사람: 지구에서는 눈금 60, 달에서는 약 10. 질량은 둘 다 60 kg 그대로이고 끌어당기는 힘(무게)만 약 1/6로 줄었다', `
        ${man(90, 'art-hl')}${man(250, 'art-accent-line')}
        <path class="art-pen" d="M44 180 H160" stroke-width="2"/>
        <path class="art-pen" d="M200 180 Q250 174 330 180 M226 186 q6 -4 12 0 M288 186 q6 -4 12 0" stroke-width="2"/>
        <path class="art-pen" d="M180 46 V196" stroke-width="1.4" stroke-dasharray="4 5"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">체중계 숫자는 왜 달라질까?</text>
        <text class="art-hand" x="126" y="120" font-size="12" font-weight="800">눈금 60</text>
        <text class="art-hand-accent" x="286" y="120" font-size="12" font-weight="800">눈금 약 10</text>
        <text class="art-hand" x="90" y="200" font-size="11.5" text-anchor="middle">지구</text>
        <text class="art-hand-accent" x="250" y="200" font-size="11.5" text-anchor="middle">달</text>
        <text class="art-hand" x="40" y="220" font-size="11">질량은 둘 다 60 kg — 끄는 힘(무게)만 약 1/6</text>`);
    },
    'wm-p-moon'() {
      return SK(196, '질량이 큰 지구는 표면의 물체를 세게, 질량이 작은 달은 약 1/6의 힘으로 끌어당긴다', `
        <circle class="art-pen" cx="100" cy="116" r="50" stroke-width="2.4"/>
        <circle class="art-pen" cx="268" cy="116" r="20" stroke-width="2.2"/>
        <circle class="art-pen" cx="261" cy="110" r="3" stroke-width="1.3"/><circle class="art-pen" cx="276" cy="124" r="2.5" stroke-width="1.3"/>
        <path class="art-hl" d="M92 48 h16 v14 h-16 z M260 74 h16 v14 h-16 z" stroke-width="2.2"/>
        <path class="art-accent-line" d="M100 64 v44 M94 100 l6 9 6 -9" stroke-width="2.8"/>
        <path class="art-accent-line" d="M268 90 v8 M264 94 l4 6 4 -6" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">끄는 쪽(천체)이 약해졌다</text>
        <text class="art-hand-accent" x="156" y="66" font-size="11" font-weight="800">끌어당김 1</text>
        <text class="art-hand-accent" x="284" y="90" font-size="11" font-weight="800">약 1/6</text>
        <text class="art-hand" x="100" y="184" font-size="11" text-anchor="middle">지구</text>
        <text class="art-hand" x="268" y="152" font-size="11" text-anchor="middle">달 (질량 작음)</text>`);
    },
    'wm-p-inertia'() {
      const star = (x, y) => `<path class="art-pen" d="M${x - 4} ${y} h8 M${x} ${y - 4} v8" stroke-width="1.2" opacity="0.6"/>`;
      return SK(196, '우주에서 같은 힘으로 밀면 질량이 작은 상자는 쑥 나가고 질량이 큰 상자는 조금만 움직인다. 질량은 움직이기 어려운 정도(관성)', `
        ${[[70, 160], [150, 60], [320, 160], [230, 170], [330, 56]].map(p => star(p[0], p[1])).join('')}
        <path class="art-hl" d="M66 92 h24 v24 h-24 z" stroke-width="2.4"/>
        <path class="art-pen" d="M44 104 h16 M54 98 l6 6 -6 6" stroke-width="2.4"/>
        <path class="art-accent-line" d="M96 104 h70 M158 98 l8 6 -8 6" stroke-width="2.6"/>
        <path class="art-hl" d="M210 80 h50 v50 h-50 z" stroke-width="2.6"/>
        <path class="art-pen" d="M188 104 h16 M198 98 l6 6 -6 6" stroke-width="2.4"/>
        <path class="art-accent-line" d="M266 104 h18 M278 98 l6 6 -6 6" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">우주에서도 질량은 버틴다 (관성)</text>
        <text class="art-hand" x="78" y="108" font-size="9" text-anchor="middle">1</text>
        <text class="art-hand" x="235" y="110" font-size="11" font-weight="800" text-anchor="middle">10</text>
        <text class="art-hand" x="40" y="58" font-size="10.5">같은 힘으로 밀면</text>
        <text class="art-hand-accent" x="78" y="142" font-size="11" font-weight="800">질량 작음: 쑥</text>
        <text class="art-hand-accent" x="210" y="150" font-size="11" font-weight="800">질량 큼: 조금</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">무게가 없는 곳에서도 질량은 그대로 있다</text>`);
    },
    'wm-p-scales'() {
      const spring = (x, y0, y1) => { let d = `M${x} ${y0}`; const n = 8, h = (y1 - y0) / n; for (let i = 0; i < n; i++) d += ` L${x + (i % 2 ? -8 : 8)} ${(y0 + h * (i + 0.5)).toFixed(1)}`; return d + ` L${x} ${y1}`; };
      return SK(214, '용수철저울은 무게만큼 늘어나 달에서 눈금이 줄고, 윗접시저울은 양쪽이 함께 가벼워져 달에서도 같은 추로 수평이 된다', `
        <path class="art-pen" d="M50 46 h110" stroke-width="2.4"/>
        <path class="art-hl" d="${spring(76, 46, 128)}" stroke-width="2"/>
        <path class="art-hl" d="${spring(134, 46, 76)}" stroke-width="2"/>
        <path class="art-pen" d="M66 128 h20 v18 h-20 z M124 76 h20 v18 h-20 z" stroke-width="2.2"/>
        <path class="art-pen" d="M180 46 V196" stroke-width="1.4" stroke-dasharray="4 5"/>
        <path class="art-pen" d="M270 166 v-64 M250 166 h40 M216 102 h108 M216 102 l-14 22 h28 z M324 102 l-14 22 h28 z" stroke-width="2.2"/>
        <circle class="art-accent-line" cx="216" cy="114" r="7" stroke-width="2.2"/>
        <path class="art-pen" d="M316 108 h16 v12 h-16 z" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">무게를 재는 저울, 질량을 재는 저울</text>
        <text class="art-hand" x="76" y="166" font-size="11" text-anchor="middle">지구</text>
        <text class="art-hand-accent" x="134" y="112" font-size="11" text-anchor="middle">달</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">용수철저울: 달에서 덜 늘어난다</text>
        <text class="art-hand-accent" x="40" y="204" font-size="11" font-weight="800">→ 무게를 잰다</text>
        <text class="art-hand" x="196" y="186" font-size="10.5">윗접시저울: 달에서도 수평</text>
        <text class="art-hand-accent" x="196" y="204" font-size="11" font-weight="800">→ 질량을 잰다</text>`);
    },
    'wm-p-g'() {
      const X = m => 64 + m * 60, Y = w => 180 - w * 3.3;
      return SK(206, '질량 1, 2, 3, 4 kg의 무게는 9.8, 19.6, 29.4, 39.2 N. 질량 1 kg마다 9.8 N씩 늘어나는 정비례 W = mg', `
        <path class="art-pen" d="M58 180 H330 M64 186 V40" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} ${Y(0)} L${X(4.3)} ${Y(9.8 * 4.3)}" stroke-width="2.6"/>
        ${[1, 2, 3, 4].map(m => `<path class="art-pen" d="M${X(m)} 180 V${Y(9.8 * m)}" stroke-width="1.2" stroke-dasharray="4 4"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">질량 1 kg마다 무게 9.8 N</text>
        ${[1, 2, 3, 4].map(m => `<circle class="art-dot" cx="${X(m)}" cy="${Y(9.8 * m)}" r="4"/><text class="art-hand" x="${X(m)}" y="196" font-size="10" text-anchor="middle">${m} kg</text><text class="art-hand-accent" x="${X(m) + 8}" y="${Y(9.8 * m) + 12}" font-size="10" font-weight="800">${(9.8 * m).toFixed(1)} N</text>`).join('')}
        <text class="art-hand" x="80" y="62" font-size="13" font-weight="800">W = m × g</text>
        <text class="art-hand" x="80" y="80" font-size="10.5">g = 9.8 N/kg (지구 표면)</text>
        <text class="art-hand" x="326" y="172" font-size="10" text-anchor="end">질량</text>`);
    },
    'wm-f-equator'() {
      return SK(196, '지구는 적도가 조금 부풀어 있고 자전하므로 적도의 g(약 9.78)가 극지방(약 9.83)보다 작다', `
        <ellipse class="art-hl" cx="160" cy="112" rx="84" ry="68" stroke-width="2.6"/>
        <path class="art-pen" d="M160 36 V188" stroke-width="1.4" stroke-dasharray="5 4"/>
        <path class="art-pen" d="M70 112 H250" stroke-width="1.4" stroke-dasharray="5 4"/>
        <path class="art-accent-line" d="M140 40 q20 -10 40 0 M174 36 l6 4 -7 3" stroke-width="2"/>
        <circle class="art-pen" cx="160" cy="44" r="3.5" stroke-width="2"/>
        <circle class="art-pen" cx="244" cy="112" r="3.5" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">적도가 조금 부푼 지구</text>
        <text class="art-hand" x="186" y="40" font-size="10.5" font-weight="800">극: g ≈ 9.83</text>
        <text class="art-hand-accent" x="256" y="106" font-size="11" font-weight="800">적도:</text>
        <text class="art-hand-accent" x="256" y="122" font-size="11" font-weight="800">g ≈ 9.78</text>
        <text class="art-hand" x="40" y="190" font-size="10.5">적도에서 체중계 숫자 약 0.5% 적게</text>`);
    },
    'wm-f-jupiter'() {
      const B = [[90, 8, 'art-hl', '약 8', '달'], [180, 50, 'art-pen', '50', '지구'], [270, 120, 'art-accent-line', '약 120', '목성']];
      return SK(196, '지구에서 50 kg으로 나오는 사람의 체중계 눈금: 달에서 약 8, 목성 근처에서 약 120', `
        <path class="art-pen" d="M50 170 H330" stroke-width="2"/>
        ${B.map(b => `<path class="${b[2]}" d="M${b[0]} 170 v-${b[1]}" stroke-width="22"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">같은 사람, 체중계 눈금</text>
        ${B.map(b => `<text class="${b[2] === 'art-accent-line' ? 'art-hand-accent' : 'art-hand'}" x="${b[0]}" y="${154 - b[1]}" font-size="11.5" font-weight="800" text-anchor="middle">${b[3]}</text><text class="art-hand" x="${b[0]}" y="192" font-size="11" text-anchor="middle">${b[4]}</text>`).join('')}`);
    },
    'wm-f-iss'() {
      const cx = 120, cy = 118, a = -Math.PI / 4, sx = cx + 76 * Math.cos(a), sy = cy + 76 * Math.sin(a);
      return SK(206, '국제우주정거장 높이에서도 지구 중력은 지표의 약 90%. 지구 둘레를 돌며 계속 떨어지고 있어서 무게를 느끼지 못한다', `
        <circle class="art-pen" cx="${cx}" cy="${cy}" r="58" stroke-width="2.4"/>
        <circle class="art-pen" cx="${cx}" cy="${cy}" r="76" stroke-width="1.4" stroke-dasharray="5 5"/>
        <path class="art-hl" d="M${sx - 5} ${sy - 4} h10 v8 h-10 z M${sx - 16} ${sy} h10 M${sx + 6} ${sy} h10" stroke-width="2.2"/>
        <path class="art-accent-line" d="M${sx + 6} ${sy + 6} l26 26 M${sx + 24} ${sy + 34} l8 -2 -2 -8" stroke-width="2.4"/>
        <path class="art-hl" d="M${sx - 4} ${sy + 8} L${sx - 20} ${sy + 24} M${sx - 20} ${sy + 16} v8 h8" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">우주정거장은 계속 떨어지는 중</text>
        <text class="art-hand" x="${cx}" y="${cy + 4}" font-size="11" text-anchor="middle">지구</text>
        <text class="art-hand" x="226" y="78" font-size="10.5">높이 약 400 km</text>
        <text class="art-hand" x="226" y="98" font-size="11" font-weight="800">중력: 지표의 약 90%</text>
        <text class="art-hand-accent" x="216" y="134" font-size="10.5">옆으로 달리면서</text>
        <text class="art-hand-accent" x="216" y="150" font-size="10.5">지구 쪽으로 떨어져</text>
        <text class="art-hand-accent" x="216" y="170" font-size="11" font-weight="800">→ 무게를 못 느낀다</text>`);
    },
    // ---- 좌표평면 (공책 손그림) ----
    'co-intro'() {
      const X = x => 60 + x * 34, Y = y => 180 - y * 30;
      let grid = ''; for (let i = 1; i <= 6; i++) grid += `M${X(i)} 180 V${Y(4.4)} `; for (let j = 1; j <= 4; j++) grid += `M60 ${Y(j)} H${X(6.4)} `;
      return SK(214, '가로로 4, 세로로 3 — 두 수 (4, 3)만 있으면 평면 위의 점을 정확히 짚을 수 있다', `
        <path class="art-pen" d="${grid}" stroke-width="0.8" opacity="0.3"/>
        <path class="art-pen" d="M54 180 H${X(6.6)} M60 186 V${Y(4.6)}" stroke-width="2"/>
        <path class="art-accent-line" d="M60 ${Y(3)} H${X(4)} M${X(4)} 180 V${Y(3)}" stroke-width="2" stroke-dasharray="6 4"/>
        <path class="art-hl" d="M${X(4) - 8} ${Y(3) - 8} l16 16 M${X(4) + 8} ${Y(3) - 8} l-16 16" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">두 수로 한 점을 짚는다</text>
        ${[1, 2, 3, 4, 5, 6].map(i => `<text class="art-hand" x="${X(i)}" y="196" font-size="10" text-anchor="middle">${i}</text>`).join('')}
        ${[1, 2, 3, 4].map(j => `<text class="art-hand" x="52" y="${Y(j) + 4}" font-size="10" text-anchor="end">${j}</text>`).join('')}
        <text class="art-hand-accent" x="${X(4) + 12}" y="${Y(3) - 8}" font-size="12.5" font-weight="800">(4, 3)</text>
        <text class="art-hand-accent" x="${X(2)}" y="${Y(3) - 6}" font-size="10.5" text-anchor="middle">세로 3</text>
        <text class="art-hand-accent" x="${X(4) + 6}" y="${Y(1.5)}" font-size="10.5">가로 4</text>
        <text class="art-hand" x="290" y="120" font-size="11">바둑돌, 지도,</text>
        <text class="art-hand" x="290" y="136" font-size="11">게임 캐릭터</text>`);
    },
    'co-p-two'() {
      const X = x => 70 + x * 24, Y = y => 188 - y * 24;
      return SK(214, '수직선 위 점은 수 1개(3), 평면 위 점은 수 2개(3, 2), 공간의 점은 수 3개(x, y, z)로 나타낸다', `
        <path class="art-pen" d="M50 62 H330" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<path class="art-pen" d="M${70 + i * 24} 57 v10" stroke-width="1.4"/>`).join('')}
        <path class="art-pen" d="M62 ${Y(0)} H${X(5)} M${X(0)} ${Y(0) + 6} V${Y(3.6)}" stroke-width="2"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(2)} H${X(3)} V${Y(0)}" stroke-width="1.6" stroke-dasharray="5 4"/>
        <path class="art-pen" d="M260 168 H336 M260 168 V100 M260 168 L222 196" stroke-width="2"/>
        <path class="art-accent-line" d="M260 168 L246 178 L300 178 L300 128" stroke-width="1.6" stroke-dasharray="5 4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">방향 하나에 수 하나씩</text>
        <circle class="art-dot" cx="${70 + 3 * 24}" cy="62" r="5"/>
        <text class="art-hand" x="70" y="82" font-size="10" text-anchor="middle">0</text><text class="art-hand-accent" x="142" y="50" font-size="11" font-weight="800" text-anchor="middle">3</text>
        <text class="art-hand" x="200" y="82" font-size="11">수직선: 수 1개</text>
        <circle class="art-dot" cx="${X(3)}" cy="${Y(2)}" r="5"/>
        <text class="art-hand-accent" x="${X(3) + 8}" y="${Y(2) - 6}" font-size="11" font-weight="800">(3, 2)</text>
        <text class="art-hand" x="80" y="108" font-size="11">평면: 수 2개</text>
        <circle class="art-dot" cx="300" cy="128" r="5"/>
        <text class="art-hand-accent" x="306" y="122" font-size="10.5" font-weight="800">(x, y, z)</text>
        <text class="art-hand" x="338" y="100" font-size="11" text-anchor="end">공간: 수 3개</text>`);
    },
    'co-p-order'() {
      const X = x => 70 + x * 42, Y = y => 182 - y * 34;
      return SK(206, '(3, 1)과 (1, 3)은 같은 두 수지만 순서가 달라 서로 다른 점이다. x좌표를 먼저 쓴다', `
        <path class="art-pen" d="M62 182 H${X(5)} M70 188 V${Y(4.2)}" stroke-width="2"/>
        <path class="art-accent-line" d="M70 ${Y(1)} H${X(3)} V182" stroke-width="1.6" stroke-dasharray="5 4"/>
        <path class="art-hl" d="M70 ${Y(3)} H${X(1)} V182" stroke-width="1.6" stroke-dasharray="5 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">순서가 바뀌면 다른 점</text>
        ${[1, 2, 3, 4].map(i => `<text class="art-hand" x="${X(i)}" y="198" font-size="10" text-anchor="middle">${i}</text>`).join('')}
        ${[1, 2, 3].map(j => `<text class="art-hand" x="62" y="${Y(j) + 4}" font-size="10" text-anchor="end">${j}</text>`).join('')}
        <circle class="art-dot" cx="${X(3)}" cy="${Y(1)}" r="5"/><circle class="art-dot" cx="${X(1)}" cy="${Y(3)}" r="5"/>
        <text class="art-hand-accent" x="${X(3) + 9}" y="${Y(1) - 6}" font-size="12" font-weight="800">(3, 1)</text>
        <text class="art-hand" x="${X(1) + 9}" y="${Y(3) - 6}" font-size="12" font-weight="800">(1, 3)</text>
        <text class="art-hand" x="270" y="80" font-size="11">(x좌표, y좌표)</text>
        <text class="art-hand" x="270" y="98" font-size="10.5">가로 먼저,</text>
        <text class="art-hand" x="270" y="114" font-size="10.5">세로 나중</text>`);
    },
    'co-p-quad'() {
      const Q = [[250, 80, '제1사분면', '(+, +)'], [110, 80, '제2사분면', '(−, +)'], [110, 160, '제3사분면', '(−, −)'], [250, 160, '제4사분면', '(+, −)']];
      return SK(214, '제1사분면 (+, +), 제2사분면 (−, +), 제3사분면 (−, −), 제4사분면 (+, −). x의 부호가 좌우, y의 부호가 위아래를 정한다', `
        <path class="art-pen" d="M50 120 H320 M180 44 V200 M314 114 l6 6 -6 6 M174 50 l6 -6 6 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">부호 두 개로 네 구역</text>
        ${Q.map((q, i) => `<text class="art-hand" x="${q[0]}" y="${q[1]}" font-size="11" text-anchor="middle">${q[2]}</text><text class="${i % 2 ? 'art-hand-accent' : 'art-hand'}" x="${q[0]}" y="${q[1] + 20}" font-size="13" font-weight="800" text-anchor="middle">${q[3]}</text>`).join('')}
        <text class="art-hand" x="326" y="136" font-size="10.5" text-anchor="end">x</text><text class="art-hand" x="188" y="54" font-size="10.5">y</text>
        <text class="art-hand" x="186" y="136" font-size="10">O</text>`);
    },
    'co-p-read'() {
      const D = [[0, 6], [3, 5], [6, 4], [9, 10], [12, 16], [15, 18], [18, 13], [21, 9], [24, 7]];
      const X = h => 64 + h * 11, Y = t => 182 - t * 7;
      return SK(206, '하루 기온 그래프: 6시가 가장 낮고(4도) 15시가 가장 높으며(18도), 6시에서 12시 사이에 가장 가파르게 오른다', `
        <path class="art-pen" d="M58 182 H340 M64 188 V40" stroke-width="1.8"/>
        <path class="art-hl" d="${D.map((d, i) => (i ? 'L' : 'M') + X(d[0]) + ' ' + Y(d[1])).join('')}" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(6)} ${Y(4)} L${X(12)} ${Y(16)}" stroke-width="4" opacity="0.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">그래프 한 장에서 읽기 — 하루 기온</text>
        ${D.map(d => `<circle class="art-dot" cx="${X(d[0])}" cy="${Y(d[1])}" r="3.2"/>`).join('')}
        <text class="art-hand" x="${X(15)}" y="${Y(18) - 8}" font-size="10.5" font-weight="800" text-anchor="middle">최고 18도 (15시)</text>
        <text class="art-hand" x="${X(6)}" y="${Y(4) + 16}" font-size="10.5" font-weight="800" text-anchor="middle">최저 4도 (6시)</text>
        <text class="art-hand-accent" x="${X(9) - 6}" y="${Y(12) - 6}" font-size="10.5" font-weight="800" text-anchor="end">가장 급하게 오름</text>
        ${[0, 6, 12, 18, 24].map(h => `<text class="art-hand" x="${X(h)}" y="198" font-size="10" text-anchor="middle">${h}시</text>`).join('')}
        <text class="art-hand" x="70" y="48" font-size="10">기온(도)</text>`);
    },
    'co-f-fly'() {
      return SK(200, '천장 위 파리의 위치를 두 벽까지의 거리 두 개로 나타낼 수 있다 — 데카르트에 관해 전해지는 이야기', `
        <path class="art-pen" d="M60 44 V180 H330" stroke-width="4"/>
        <path class="art-accent-line" d="M60 92 H206" stroke-width="1.8" stroke-dasharray="6 4"/>
        <path class="art-hl" d="M220 106 V180" stroke-width="1.8" stroke-dasharray="6 4"/>
        <ellipse class="art-pen" cx="220" cy="94" rx="7" ry="11" stroke-width="2.4"/>
        <path class="art-pen" d="M214 88 q-14 -14 -18 2 q6 6 18 2 M226 88 q14 -14 18 2 q-6 6 -18 2" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">천장의 파리 (전해지는 이야기)</text>
        <text class="art-hand-accent" x="134" y="84" font-size="11" font-weight="800" text-anchor="middle">벽 ①까지 거리</text>
        <text class="art-hand" x="228" y="148" font-size="11" font-weight="800">벽 ②까지 거리</text>
        <text class="art-hand" x="50" y="194" font-size="10">벽 ①</text><text class="art-hand" x="300" y="196" font-size="10">벽 ②</text>
        <text class="art-hand" x="250" y="60" font-size="10.5">두 거리 = 두 수</text>`);
    },
    'co-f-chess'() {
      const x0 = 70, y0 = 44, c = 18;
      let g = ''; for (let i = 0; i <= 8; i++) g += `M${x0 + i * c} ${y0} V${y0 + 8 * c} M${x0} ${y0 + i * c} H${x0 + 8 * c} `;
      return SK(214, '체스판은 가로 a~h, 세로 1~8로 칸을 부른다. e4는 가로 e, 세로 4인 칸', `
        <path class="art-pen" d="${g}" stroke-width="1.3"/>
        <path class="art-accent-line" d="M${x0 + 4 * c} ${y0 + 4 * c} h${c} v${c} h-${c} z" stroke-width="3"/>
        <path class="art-hl" d="M${x0 + 4.5 * c} ${y0 + 8 * c} V${y0 + 5 * c} M${x0} ${y0 + 4.5 * c} H${x0 + 4 * c}" stroke-width="1.6" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">체스판도 좌표</text>
        ${'abcdefgh'.split('').map((ch, i) => `<text class="art-hand" x="${x0 + i * c + c / 2}" y="${y0 + 8 * c + 14}" font-size="10" text-anchor="middle">${ch}</text>`).join('')}
        ${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<text class="art-hand" x="${x0 - 6}" y="${y0 + (8 - n) * c + 13}" font-size="10" text-anchor="end">${n}</text>`).join('')}
        <text class="art-hand-accent" x="250" y="100" font-size="22" font-weight="800">e4</text>
        <text class="art-hand" x="250" y="124" font-size="11">가로 e, 세로 4</text>
        <text class="art-hand" x="250" y="144" font-size="10.5">바둑 기보도</text>
        <text class="art-hand" x="250" y="160" font-size="10.5">가로세로 번호</text>`);
    },
    'co-f-screen'() {
      return SK(206, '수학 좌표평면은 위로 갈수록 y가 커지지만 컴퓨터 화면은 왼쪽 위가 (0, 0)이고 아래로 갈수록 y가 커진다', `
        <path class="art-pen" d="M60 170 H160 M60 170 V60 M154 164 l6 6 -6 6 M54 66 l6 -6 6 6" stroke-width="2.2"/>
        <path class="art-hl" d="M210 56 h120 v114 h-120 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M210 56 H310 M210 56 V156 M304 50 l6 6 -6 6 M204 150 l6 6 6 -6" stroke-width="2.2"/>
        <circle class="art-pen" cx="120" cy="100" r="4" stroke-width="2"/>
        <circle class="art-pen" cx="270" cy="126" r="4" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">수학 좌표 vs 화면 좌표</text>
        <text class="art-hand" x="52" y="184" font-size="10" text-anchor="end">O</text>
        <text class="art-hand" x="68" y="62" font-size="10.5">y ↑</text>
        <text class="art-hand-accent" x="214" y="70" font-size="10" font-weight="800">(0, 0)</text>
        <text class="art-hand-accent" x="218" y="150" font-size="10.5">y ↓</text>
        <text class="art-hand" x="110" y="194" font-size="10.5" text-anchor="middle">수학: 위로 갈수록 y 증가</text>
        <text class="art-hand-accent" x="270" y="194" font-size="10.5" font-weight="800" text-anchor="middle">화면: 아래로 갈수록 y 증가</text>`);
    },
    'di-intro'() {
      const L = [[1, 24], [2, 12], [3, 8], [4, 6]];
      return SK(214, '왼쪽: 펜 1, 2, 3자루의 값 500, 1000, 1500원은 함께 2배·3배가 되는 정비례. 오른쪽: 같은 일을 1, 2, 3, 4명이 하면 24, 12, 8, 6일로 곱이 24로 일정한 반비례', `
        ${[1, 2, 3].map(n => `<path class="art-hl" d="M50 ${150 - n * 0} h0" stroke-width="0"/><path class="art-hl" d="M${40 + n * 34} 170 v-${n * 30}" stroke-width="14"/>`).join('')}
        <path class="art-pen" d="M180 50 V186" stroke-width="1.4" stroke-dasharray="4 5"/>
        ${L.map((l, i) => `<path class="art-accent-line" d="M${206 + i * 32} 170 v-${l[1] * 4.0}" stroke-width="14"/>`).join('')}
        <path class="art-pen" d="M50 170 H170 M196 170 H336" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">함께 늘까, 맞바꿀까?</text>
        <text class="art-hand" x="56" y="50" font-size="11" font-weight="800">정비례: 펜 값</text>
        ${[1, 2, 3].map(n => `<text class="art-hand" x="${40 + n * 34}" y="${162 - n * 30}" font-size="9.5" text-anchor="middle">${n * 500}</text><text class="art-hand" x="${40 + n * 34}" y="184" font-size="10" text-anchor="middle">${n}자루</text>`).join('')}
        <text class="art-hand-accent" x="196" y="50" font-size="11" font-weight="800">반비례: 일하는 날</text>
        ${L.map((l, i) => `<text class="art-hand-accent" x="${206 + i * 32}" y="${164 - l[1] * 4.0}" font-size="9.5" text-anchor="middle">${l[1]}일</text><text class="art-hand" x="${206 + i * 32}" y="184" font-size="10" text-anchor="middle">${l[0]}명</text>`).join('')}
        <text class="art-hand" x="56" y="204" font-size="11">y ÷ x = 500 일정</text>
        <text class="art-hand-accent" x="206" y="204" font-size="11" font-weight="800">x × y = 24 일정</text>`);
    },
    'di-p-origin'() {
      const X = x => 180 + x * 30, Y = y => 116 - y * 13;
      const A = [[3, 'art-accent-line', 'y = 3x'], [1, 'art-hl', 'y = x'], [0.5, 'art-pen', 'y = 0.5x'], [-1, 'art-bad-line', 'y = −x']];
      return SK(214, '정비례 그래프 y = 3x, y = x, y = 0.5x, y = −x는 모두 원점을 지나는 직선이고 a가 클수록 가파르며 음수면 내려간다', `
        <path class="art-pen" d="M50 116 H320 M180 196 V40" stroke-width="1.8"/>
        ${A.map(a => { const x1 = Math.min(4.2, 5.6 / Math.abs(a[0])); return `<path class="${a[1]}" d="M${X(-x1)} ${Y(-a[0] * x1)} L${X(x1)} ${Y(a[0] * x1)}" stroke-width="2.6"/>`; }).join('')}`, `
        <circle class="art-dot" cx="180" cy="116" r="4.5"/>
        <text class="art-hand" x="40" y="28" font-size="13.5">모두 원점 (0, 0)을 지나는 직선</text>
        ${A.map(a => { const x1 = Math.min(4.2, 5.6 / Math.abs(a[0])); return `<text class="${a[1] === 'art-accent-line' ? 'art-hand-accent' : a[1] === 'art-bad-line' ? 'art-hand-bad' : 'art-hand'}" x="${X(x1) + 4}" y="${Y(a[0] * x1) + (a[0] < 0 ? 14 : -4)}" font-size="11" font-weight="800">${a[2]}</text>`; }).join('')}
        <text class="art-hand" x="188" y="132" font-size="10">원점</text>
        <text class="art-hand" x="40" y="204" font-size="10.5">x = 0 이면 y = a × 0 = 0</text>`);
    },
    'di-p-curve'() {
      const X = x => 56 + x * 22, Y = y => 186 - y * 11;
      let c = ''; for (let i = 0; i <= 60; i++) { const x = 1 + i * 0.18; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(12 / x).toFixed(1); }
      const R = [[2, 'art-accent-line'], [4, 'art-hl'], [6, 'art-pen']];
      return SK(214, 'y = 12/x 곡선 위 (2, 6), (4, 3), (6, 2)에서 원점과 만든 직사각형의 넓이는 모두 12', `
        <path class="art-pen" d="M50 186 H340 M56 192 V40" stroke-width="1.8"/>
        ${R.map(r => `<path class="${r[1]}" d="M56 ${Y(12 / r[0])} H${X(r[0])} V186" stroke-width="1.8" stroke-dasharray="5 4"/>`).join('')}
        <path class="art-hl" d="${c}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">반비례: 곱(넓이)이 늘 같다</text>
        ${R.map(r => `<circle class="art-dot" cx="${X(r[0])}" cy="${Y(12 / r[0])}" r="4"/><text class="art-hand" x="${X(r[0]) + 6}" y="${Y(12 / r[0]) - 6}" font-size="10.5">(${r[0]}, ${12 / r[0]})</text>`).join('')}
        <text class="art-hand-accent" x="180" y="62" font-size="12" font-weight="800">2 × 6 = 4 × 3 = 6 × 2 = 12</text>
        <text class="art-hand" x="180" y="82" font-size="10.5">x가 커질수록 y는 0에 다가간다</text>
        <text class="art-hand" x="336" y="204" font-size="10" text-anchor="end">x</text>`);
    },
    'di-p-judge'() {
      const T = [['① 1, 2, 4', '8, 4, 2', '8, 2, 0.5', '8, 8, 8', '반비례', 1], ['② 1, 2, 4', '3, 6, 12', '3, 3, 3', '3, 12, 48', '정비례', 0], ['③ 1, 2, 4', '4, 5, 7', '4, 2.5, 1.75', '4, 10, 28', '둘 다 아님', 2]];
      return SK(196, '표의 y ÷ x와 x × y를 계산해 일정한 쪽을 찾는다. ① xy가 8로 일정해 반비례, ② y/x가 3으로 일정해 정비례, ③ 둘 다 아님', `
        <path class="art-pen" d="M40 52 H344 M40 74 H344 M108 44 V160 M168 44 V160 M236 44 V160 M292 44 V160" stroke-width="1.3"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">계산해 보고 판단한다</text>
        <text class="art-hand" x="74" y="68" font-size="10.5" text-anchor="middle">x</text><text class="art-hand" x="138" y="68" font-size="10.5" text-anchor="middle">y</text><text class="art-hand" x="202" y="68" font-size="10.5" text-anchor="middle">y ÷ x</text><text class="art-hand" x="264" y="68" font-size="10.5" text-anchor="middle">x × y</text><text class="art-hand" x="318" y="68" font-size="10.5" text-anchor="middle">판단</text>
        ${T.map((r, i) => { const y = 98 + i * 26; return `<text class="art-hand" x="74" y="${y}" font-size="10" text-anchor="middle">${r[0]}</text><text class="art-hand" x="138" y="${y}" font-size="10" text-anchor="middle">${r[1]}</text><text class="${r[5] === 0 ? 'art-hand-accent' : 'art-hand'}" x="202" y="${y}" font-size="10" text-anchor="middle"${r[5] === 0 ? ' font-weight="800"' : ''}>${r[2]}</text><text class="${r[5] === 1 ? 'art-hand-accent' : 'art-hand'}" x="264" y="${y}" font-size="10" text-anchor="middle"${r[5] === 1 ? ' font-weight="800"' : ''}>${r[3]}</text><text class="${r[5] === 2 ? 'art-hand-bad' : 'art-hand-accent'}" x="318" y="${y}" font-size="10.5" font-weight="800" text-anchor="middle">${r[4]}</text>`; }).join('')}
        <text class="art-hand" x="40" y="186" font-size="10.5">③은 함께 늘어나지만 정비례가 아니다 — 느낌 대신 계산!</text>`);
    },
    'di-p-real'() {
      const X = x => 50 + x * 26, Y = y => 180 - y * 13;
      let ideal = '', real = ''; for (let i = 0; i <= 40; i++) { const x = i * 0.25; ideal += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(1.2 * x).toFixed(1); real += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(1.2 * x - (x > 4 ? 0.09 * (x - 4) * (x - 4) : 0)).toFixed(1); }
      return SK(206, '물건값은 개수에 정비례한다고 보지만 실제로는 많이 사면 할인되어 직선 아래로 휜다. 비례는 쓸 만한 범위가 있는 모델이다', `
        <path class="art-pen" d="M46 180 H330 M50 186 V40" stroke-width="1.8"/>
        <path class="art-pen" d="${ideal}" stroke-width="2" stroke-dasharray="6 5"/>
        <path class="art-accent-line" d="${real}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">현실은 비례에서 조금씩 벗어난다</text>
        <text class="art-hand" x="${X(8)}" y="${Y(1.2 * 8) - 8}" font-size="10.5" text-anchor="middle">모델: 정비례</text>
        <text class="art-hand-accent" x="${X(9.6)}" y="${Y(1.2 * 9.6 - 0.09 * 5.6 * 5.6) + 42}" font-size="10.5" font-weight="800" text-anchor="end">실제: 많이 사면 할인</text>
        <text class="art-hand" x="326" y="198" font-size="10" text-anchor="end">개수</text><text class="art-hand" x="56" y="50" font-size="10">값</text>
        <text class="art-hand" x="80" y="80" font-size="10.5">적은 개수에서는 잘 맞는다</text>`);
    },
    'di-f-string'() {
      return SK(186, '줄 길이를 반으로 하면 진동수가 2배가 되어 한 옥타브 높은 음이 난다. 진동수는 줄 길이에 반비례', `
        <path class="art-pen" d="M50 70 H330 M50 62 v16 M330 62 v16" stroke-width="2.4"/>
        <path class="art-hl" d="M50 70 Q190 52 330 70 Q190 88 50 70" stroke-width="1.6"/>
        <path class="art-pen" d="M50 130 H190 M50 122 v16 M190 122 v16" stroke-width="2.4"/>
        <path class="art-accent-line" d="M50 130 Q85 118 120 130 Q155 142 190 130" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">줄 길이와 음의 높이</text>
        <text class="art-hand" x="200" y="104" font-size="11" text-anchor="middle">길이 1 → 도</text>
        <text class="art-hand-accent" x="206" y="134" font-size="11" font-weight="800">길이 1/2 → 높은 도 (진동수 2배)</text>
        <text class="art-hand" x="40" y="172" font-size="11">진동수 × 길이 = 일정 → 반비례</text>`);
    },
    'di-f-brooks'() {
      const ring = (cx, cy, n, r) => { const P = Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i * 2 * Math.PI / n - Math.PI / 2), cy + r * Math.sin(i * 2 * Math.PI / n - Math.PI / 2)]); let e = ''; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e += `<path class="art-pen" d="M${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} L${P[j][0].toFixed(1)} ${P[j][1].toFixed(1)}" stroke-width="0.9" opacity="0.7"/>`; return e + P.map(p => `<circle class="art-hl" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" stroke-width="2"/>`).join(''); };
      return SK(200, '5명이면 서로 맞춰야 할 짝이 10쌍, 10명이면 45쌍. 사람을 두 배로 늘려도 기간이 절반이 되지 않는 이유', `${ring(100, 112, 5, 44)}${ring(250, 112, 10, 52)}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">사람 2배 ≠ 기간 절반 (브룩스 법칙)</text>
        <text class="art-hand" x="100" y="180" font-size="11.5" text-anchor="middle">5명: 소통 10쌍</text>
        <text class="art-hand-accent" x="250" y="188" font-size="11.5" font-weight="800" text-anchor="middle">10명: 소통 45쌍</text>`);
    },
    'di-f-aperture'() {
      const F = [['f/2', 34, '1'], ['f/2.8', 24, '1/2'], ['f/4', 17, '1/4']];
      return SK(186, '조리개 f/2, f/2.8, f/4로 구멍 지름이 1.4배씩 작아지면 들어오는 빛은 1, 1/2, 1/4로 줄어든다. 빛의 양은 넓이, 곧 지름의 제곱에 비례', `
        ${F.map((f, i) => `<circle class="${i === 0 ? 'art-accent-line' : 'art-hl'}" cx="${80 + i * 100}" cy="96" r="${f[1]}" stroke-width="2.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">카메라 조리개</text>
        ${F.map((f, i) => `<text class="art-hand" x="${80 + i * 100}" y="148" font-size="12" font-weight="800" text-anchor="middle">${f[0]}</text><text class="art-hand-accent" x="${80 + i * 100}" y="166" font-size="11" text-anchor="middle">빛 ${f[2]}</text>`).join('')}`);
    },
    // ---- 자유 낙하 (공책 손그림) ----
    'ff-intro'() {
      const ys = [1, 4, 9, 16].map(k => 50 + k * 8.4);
      const fyA = [1, 2.2, 3.6, 5].map(k => 50 + k * 11);
      return SK(214, '공기 속에서는 깃털이 쇠공보다 늦게 떨어지지만 진공 속에서는 둘이 같은 간격(1, 4, 9, 16)으로 나란히 떨어진다', `
        <path class="art-pen" d="M44 46 h120 v150 h-120 z" stroke-width="2"/>
        <path class="art-hl" d="M196 46 h120 v150 h-120 z" stroke-width="2.4"/>
        ${ys.map((y, i) => `<circle class="art-pen" cx="80" cy="${y}" r="6" stroke-width="2.2" opacity="${0.4 + i * 0.2}"/>`).join('')}
        ${fyA.map((y, i) => `<path class="art-accent-line" d="M124 ${y} q8 -8 16 0 q-8 6 -16 0" stroke-width="2" opacity="${0.35 + i * 0.16}"/>`).join('')}
        ${ys.map((y, i) => `<circle class="art-pen" cx="236" cy="${y}" r="6" stroke-width="2.2" opacity="${0.35 + i * 0.16}"/><path class="art-accent-line" d="M268 ${y} q8 -8 16 0 q-8 6 -16 0" stroke-width="2" opacity="${0.35 + i * 0.16}"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">쇠공과 깃털, 무엇이 먼저 떨어질까?</text>
        <text class="art-hand" x="104" y="208" font-size="11" text-anchor="middle">공기 속: 깃털이 늦다</text>
        <text class="art-hand-accent" x="256" y="208" font-size="11" font-weight="800" text-anchor="middle">진공 속: 나란히!</text>
        ${['1', '4', '9', '16'].map((k, i) => `<text class="art-hand" x="324" y="${ys[i] + 4}" font-size="9.5">${k}</text>`).join('')}`);
    },
    'ff-p-mass'() {
      return SK(196, '질량이 2배면 중력도 2배지만 움직이기도 2배 어려워 가속도는 똑같이 g', `
        <path class="art-hl" d="M70 60 h30 v30 h-30 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M85 94 v30 M79 116 l6 8 6 -8" stroke-width="2.4"/>
        <path class="art-hl" d="M220 52 h46 v46 h-46 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M234 102 v54 M240 102 v54 M231 148 l6 10 6 -10" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">무거워도 가속도는 같다</text>
        <text class="art-hand" x="85" y="80" font-size="11" font-weight="800" text-anchor="middle">1 kg</text>
        <text class="art-hand" x="243" y="80" font-size="11" font-weight="800" text-anchor="middle">2 kg</text>
        <text class="art-hand" x="100" y="120" font-size="10.5">중력 9.8 N</text>
        <text class="art-hand" x="250" y="134" font-size="10.5">중력 19.6 N</text>
        <text class="art-hand" x="40" y="176" font-size="11.5">가속도 = 힘 ÷ 질량</text>
        <text class="art-hand-accent" x="40" y="194" font-size="12" font-weight="800">9.8 ÷ 1 = 19.6 ÷ 2 = 9.8 → 똑같다</text>`);
    },
    'ff-p-vt'() {
      const X = t => 60 + t * 60, Y = v => 180 - v * 3.2;
      return SK(206, '1초마다 속력이 9.8 m/s씩 늘어 0, 9.8, 19.6, 29.4, 39.2 m/s. 계단처럼 같은 양이 더해져 v = gt 직선이 된다', `
        <path class="art-pen" d="M54 180 H330 M60 186 V40" stroke-width="1.8"/>
        ${[0, 1, 2, 3].map(t => `<path class="art-accent-line" d="M${X(t)} ${Y(9.8 * t)} H${X(t + 1)} V${Y(9.8 * (t + 1))}" stroke-width="2.4"/>`).join('')}
        <path class="art-hl" d="M${X(0)} ${Y(0)} L${X(4.3)} ${Y(9.8 * 4.3)}" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">1초마다 +9.8 m/s</text>
        ${[1, 2, 3, 4].map(t => `<text class="art-hand" x="${X(t)}" y="196" font-size="10" text-anchor="middle">${t}초</text><text class="art-hand" x="${X(t) - 6}" y="${Y(9.8 * t) - 4}" font-size="9.5" text-anchor="end">${(9.8 * t).toFixed(1)}</text>`).join('')}
        <text class="art-hand-accent" x="${X(1.5)}" y="${Y(9.8 * 1) + 18}" font-size="10" font-weight="800" text-anchor="middle">+9.8</text>
        <text class="art-hand" x="240" y="70" font-size="12" font-weight="800">v = gt</text>
        <text class="art-hand" x="66" y="48" font-size="10">속력 (m/s)</text>`);
    },
    'ff-p-area'() {
      const X = t => 60 + t * 62, Y = v => 180 - v * 3.3;
      const strips = [0, 1, 2, 3].map(t => `<path class="${t % 2 ? 'art-hl' : 'art-accent-line'}" d="M${X(t)} 180 L${X(t)} ${Y(10 * t)} L${X(t + 1)} ${Y(10 * (t + 1))} L${X(t + 1)} 180 z" stroke-width="1.8"/>`).join('');
      return SK(206, '속력-시간 그래프 아래 넓이가 떨어진 거리. 1초마다 넓이가 5, 15, 25, 35 m로 1 : 3 : 5 : 7, 누적하면 5, 20, 45, 80 m', `
        <path class="art-pen" d="M54 180 H330 M60 186 V40" stroke-width="1.8"/>${strips}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">그래프 아래 넓이 = 떨어진 거리 (g = 10)</text>
        ${['5', '15', '25', '35'].map((v, t) => `<text class="${t % 2 ? 'art-hand' : 'art-hand-accent'}" x="${X(t) + 31}" y="172" font-size="11" font-weight="800" text-anchor="middle">${v}</text>`).join('')}
        <text class="art-hand" x="80" y="70" font-size="11">1 : 3 : 5 : 7 (홀수)</text>
        <text class="art-hand" x="80" y="88" font-size="11">누적 5, 20, 45, 80 m</text>
        <text class="art-hand-accent" x="80" y="110" font-size="12.5" font-weight="800">s = ½ g t²</text>
        ${[1, 2, 3, 4].map(t => `<text class="art-hand" x="${X(t)}" y="196" font-size="10" text-anchor="middle">${t}초</text>`).join('')}`);
    },
    'ff-p-terminal'() {
      const X = t => 56 + t * 26, Y = v => 182 - v * 2.6;
      let ideal = '', real = ''; for (let i = 0; i <= 40; i++) { const t = i * 0.25; if (t <= 5.6) ideal += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(9.8 * t).toFixed(1); real += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(50 * Math.tanh(9.8 * t / 50)).toFixed(1); }
      return SK(206, '공기 저항이 있으면 속력이 점점 덜 늘어 일정한 종단 속도에 다가간다. 공기 저항이 없으면 직선으로 계속 빨라진다', `
        <path class="art-pen" d="M50 182 H330 M56 188 V40" stroke-width="1.8"/>
        <path class="art-pen" d="M56 ${Y(50)} H326" stroke-width="1.4" stroke-dasharray="5 5"/>
        <path class="art-pen" d="${ideal}" stroke-width="2" stroke-dasharray="7 5"/>
        <path class="art-accent-line" d="${real}" stroke-width="2.8"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">실제로는 끝없이 빨라지지 않는다</text>
        <text class="art-hand" x="${X(3.6) - 8}" y="${Y(9.8 * 3.6) - 4}" font-size="10.5" text-anchor="end">공기 저항 없음</text>
        <text class="art-hand-accent" x="${X(6.5)}" y="${Y(50 * Math.tanh(9.8 * 6.5 / 50)) + 22}" font-size="11" font-weight="800">공기 저항 있음</text>
        <text class="art-hand" x="326" y="${Y(50) - 6}" font-size="10" text-anchor="end">종단 속도</text>
        <text class="art-hand" x="326" y="198" font-size="10" text-anchor="end">시간</text><text class="art-hand" x="62" y="70" font-size="10">속력</text>`);
    },
    'ff-f-skydive'() {
      return SK(190, '스카이다이버는 몸을 펼치면 약 200 km/h, 웅크리면 300 km/h 가까이에서 더 빨라지지 않는다', `
        <circle class="art-hl" cx="90" cy="70" r="8" stroke-width="2.2"/>
        <path class="art-hl" d="M90 78 v26 M60 86 l30 6 30 -6 M90 104 l-20 20 M90 104 l20 20" stroke-width="2.4"/>
        <circle class="art-accent-line" cx="250" cy="70" r="8" stroke-width="2.2"/>
        <path class="art-accent-line" d="M250 78 v30 M242 88 l8 6 8 -6 M250 108 l-6 20 M250 108 l6 20" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">자세가 종단 속도를 바꾼다</text>
        <text class="art-hand" x="90" y="152" font-size="11.5" text-anchor="middle">펼치면</text>
        <text class="art-hand" x="90" y="170" font-size="12" font-weight="800" text-anchor="middle">약 200 km/h</text>
        <text class="art-hand-accent" x="250" y="152" font-size="11.5" text-anchor="middle">웅크리면</text>
        <text class="art-hand-accent" x="250" y="170" font-size="12" font-weight="800" text-anchor="middle">300 km/h 가까이</text>`);
    },
    'ff-f-tower'() {
      return SK(196, '독일 브레멘의 높이 약 146 m 낙하 탑: 안을 진공으로 만들고 캡슐을 떨어뜨려 약 4.7초 동안 무중력 실험을 한다', `
        <path class="art-pen" d="M150 186 V40 h24 V186 M130 186 h64" stroke-width="2.4"/>
        <path class="art-accent-line" d="M156 60 h12 v18 h-12 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M162 84 v70 M157 146 l5 8 5 -8" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">낙하 탑 (브레멘)</text>
        <text class="art-hand" x="190" y="60" font-size="11.5">높이 약 146 m</text>
        <text class="art-hand" x="190" y="80" font-size="11.5">안은 진공</text>
        <text class="art-hand-accent" x="190" y="110" font-size="13" font-weight="800">약 4.7초 무중력</text>
        <text class="art-hand" x="190" y="130" font-size="10.5">떨어지는 동안 캡슐 안이</text>
        <text class="art-hand" x="190" y="146" font-size="10.5">무게를 느끼지 못한다</text>`);
    },
    'ff-f-galileo'() {
      return SK(190, '갈릴레이는 물시계에서 흘러나온 물의 무게를 달아 시간을 재고, 맥박과 노래 박자도 썼다고 전해진다', `
        <path class="art-pen" d="M60 50 h60 l-8 40 h-44 z" stroke-width="2.2"/>
        <path class="art-hl" d="M66 60 h48 l-6 26 h-36 z" stroke-width="1.6"/>
        <path class="art-hl" d="M90 92 C90 110 92 120 90 136" stroke-width="2.6"/>
        <path class="art-pen" d="M70 136 h40 v24 h-40 z" stroke-width="2.2"/>
        <path class="art-pen" d="M164 160 h32 M180 160 v-42 M146 118 h68 M146 118 l-10 18 h20 z M214 118 l-10 18 h20 z" stroke-width="2.2"/><path class="art-hl" d="M138 134 h16" stroke-width="3"/>
        <path class="art-accent-line" d="M240 80 l12 0 6 -14 8 28 6 -14 30 0" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">갈릴레이의 시계</text>
        <text class="art-hand" x="90" y="178" font-size="10.5" text-anchor="middle">물시계</text>
        <text class="art-hand" x="180" y="178" font-size="10.5" text-anchor="middle">물 무게 달기</text>
        <text class="art-hand-accent" x="270" y="118" font-size="10.5" text-anchor="middle">맥박·노래 박자</text>`);
    },
    'prb-intro'() {
      const c = 22, x0 = 70, y0 = 56;
      let g = '';
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const sum = a + b, cls = sum === 7 ? 'art-accent-line' : sum === 2 || sum === 12 ? 'art-bad-line' : 'art-pen'; g += `<path class="${cls}" d="M${x0 + (b - 1) * c} ${y0 + (a - 1) * c} h${c} v${c} h-${c} z" stroke-width="${sum === 7 ? 2.4 : 1.2}" opacity="${cls === 'art-pen' ? 0.55 : 1}"/>`; }
      let t = '';
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const sum = a + b; t += `<text class="${sum === 7 ? 'art-hand-accent' : sum === 2 || sum === 12 ? 'art-hand-bad' : 'art-hand'}" x="${x0 + (b - 1) * c + c / 2}" y="${y0 + (a - 1) * c + 15}" font-size="10" text-anchor="middle"${sum === 7 ? ' font-weight="800"' : ' opacity="0.7"'}>${sum}</text>`; }
      return SK(214, '주사위 두 개의 눈을 6 × 6 표로 놓고 합을 적으면 합 7은 대각선으로 6칸, 합 2와 12는 1칸씩뿐이다', `${g}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">두 눈의 합, 36칸에 다 적어 보면</text>
        ${[1, 2, 3, 4, 5, 6].map(i => `<text class="art-hand" x="${x0 + (i - 1) * c + c / 2}" y="${y0 - 6}" font-size="9.5" text-anchor="middle">${i}</text><text class="art-hand" x="${x0 - 8}" y="${y0 + (i - 1) * c + 15}" font-size="9.5" text-anchor="middle">${i}</text>`).join('')}
        ${t}
        <text class="art-hand-accent" x="222" y="100" font-size="14" font-weight="800">합 7: 6칸</text>
        <text class="art-hand-accent" x="222" y="120" font-size="12">→ 6/36 = 1/6</text>
        <text class="art-hand-bad" x="222" y="150" font-size="12.5" font-weight="800">합 2, 12: 1칸씩</text>
        <text class="art-hand" x="222" y="170" font-size="12">→ 1/36</text>
        <text class="art-hand" x="40" y="206" font-size="11">결과 종류(11가지)가 아니라 똑같이 일어나는 칸(36)을 센다</text>`);
    },
    'prb-p-equal'() {
      const die = (x, y, cls) => `<path class="${cls}" d="M${x} ${y} h30 v30 h-30 z" stroke-width="2.4"/>`;
      return SK(200, '주사위를 빨강과 파랑으로 구별하면 (1, 2)와 (2, 1)은 다른 결과다. 합 3은 2가지, 합 2는 1가지', `
        ${die(60, 64, 'art-bad-line')}${die(100, 64, 'art-hl')}${die(60, 120, 'art-bad-line')}${die(100, 120, 'art-hl')}
        ${die(230, 92, 'art-bad-line')}${die(270, 92, 'art-hl')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">두 주사위를 색으로 구별하면</text>
        <text class="art-hand-bad" x="75" y="85" font-size="15" font-weight="800" text-anchor="middle">1</text><text class="art-hand" x="115" y="85" font-size="15" font-weight="800" text-anchor="middle">2</text>
        <text class="art-hand-bad" x="75" y="141" font-size="15" font-weight="800" text-anchor="middle">2</text><text class="art-hand" x="115" y="141" font-size="15" font-weight="800" text-anchor="middle">1</text>
        <text class="art-hand-accent" x="146" y="118" font-size="12" font-weight="800">합 3: 2가지</text>
        <text class="art-hand-bad" x="245" y="113" font-size="15" font-weight="800" text-anchor="middle">1</text><text class="art-hand" x="285" y="113" font-size="15" font-weight="800" text-anchor="middle">1</text>
        <text class="art-hand" x="236" y="146" font-size="12">합 2: 1가지</text>
        <text class="art-hand" x="40" y="186" font-size="11">(1, 2)와 (2, 1)은 다른 결과 → 36칸이 모두 똑같이 1/36</text>`);
    },
    'prb-p-range'() {
      const X = v => 56 + v * 260;
      const pts = [[0, '0', '불가능', '주사위 7'], [1 / 6, '1/6', '', '주사위 6'], [0.5, '1/2', '반반', '동전 앞면'], [1, '1', '확실', '주사위 6 이하']];
      return SK(190, '확률은 0과 1 사이: 주사위 7은 0, 주사위 6은 1/6, 동전 앞면은 1/2, 주사위 6 이하는 1', `
        <path class="art-pen" d="M${X(0)} 100 H${X(1)}" stroke-width="3"/>
        ${pts.map(p => `<path class="${p[0] === 0 || p[0] === 1 ? 'art-accent-line' : 'art-hl'}" d="M${X(p[0])} 90 v20" stroke-width="2.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">확률은 0부터 1까지</text>
        ${pts.map(p => `<text class="art-hand-accent" x="${X(p[0])}" y="82" font-size="12.5" font-weight="800" text-anchor="middle">${p[1]}</text><text class="art-hand" x="${X(p[0])}" y="128" font-size="10.5" text-anchor="middle">${p[2]}</text><text class="art-hand" x="${X(p[0])}" y="146" font-size="10" text-anchor="middle">${p[3]}</text>`).join('')}
        <text class="art-hand" x="40" y="178" font-size="11">0 ≤ n(A) ≤ n(S) 이니까 0 ≤ P(A) ≤ 1</text>`);
    },
    'prb-p-comp'() {
      const c = 18, x0 = 56, y0 = 50;
      let g = ''; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const six = a === 6 || b === 6; g += `<path class="${six ? 'art-accent-line' : 'art-pen'}" d="M${x0 + (b - 1) * c} ${y0 + (a - 1) * c} h${c} v${c} h-${c} z" stroke-width="${six ? 2.2 : 1}" opacity="${six ? 1 : 0.45}"/>`; }
      return SK(200, '36칸 중 둘 다 6이 아닌 5 × 5 = 25칸을 빼면 적어도 하나가 6인 칸은 11칸, 확률 1 − 25/36 = 11/36', `${g}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">"적어도 하나"는 반대쪽을 빼자</text>
        <text class="art-hand" x="${x0 + 2.5 * c}" y="${y0 + 2.5 * c + 4}" font-size="12" font-weight="800" text-anchor="middle">25</text>
        <text class="art-hand" x="200" y="70" font-size="11.5">둘 다 6이 아님: 5 × 5 = 25</text>
        <text class="art-hand-accent" x="200" y="96" font-size="11.5" font-weight="800">적어도 하나 6: 36 − 25 = 11</text>
        <text class="art-hand-accent" x="200" y="132" font-size="15" font-weight="800">1 − 25/36 = 11/36</text>
        <text class="art-hand" x="40" y="186" font-size="10.5">(6, 6)을 두 번 세는 실수가 없다</text>`);
    },
    'prb-p-lln'() {
      let seed = 20261127; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const N = 300, X = n => 50 + n * 0.94, Y = r => 170 - r * 300;
      let six = 0, d = '';
      for (let n = 1; n <= N; n++) { if (rnd() < 1 / 6) six++; const r = six / n; if (n < 8) continue; d += (n === 8 ? 'M' : 'L') + X(n).toFixed(1) + ' ' + Math.max(40, Y(r)).toFixed(1); }
      return SK(206, '주사위를 300번 던지는 모의실험에서 6이 나온 비율은 처음에는 크게 흔들리다가 점점 1/6 근처에 모인다', `
        <path class="art-pen" d="M46 170 H340 M50 176 V36" stroke-width="2"/>
        <path class="art-accent-line" d="M50 ${Y(1 / 6)} H336" stroke-width="2" stroke-dasharray="6 5"/>
        <path class="art-hl" d="${d}" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="26" font-size="13.5">많이 던질수록 1/6에 가까워진다</text>
        <text class="art-hand-accent" x="336" y="${Y(1 / 6) - 6}" font-size="11" font-weight="800" text-anchor="end">1/6</text>
        <text class="art-hand" x="336" y="190" font-size="10" text-anchor="end">던진 횟수 → 300</text>
        <text class="art-hand" x="56" y="50" font-size="10">6이 나온 비율</text>
        <text class="art-hand" x="40" y="204" font-size="10.5">6번 던져 한 번도 안 나올 확률도 (5/6)⁶ ≈ 0.33 (모의실험 예시)</text>`);
    },
    'prb-f-catan'() {
      const T = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12];
      return SK(176, '보드게임 숫자 토큰의 점 개수는 합이 나오는 경우의 수와 같다: 2와 12는 1개, 6과 8은 5개', `
        ${T.map((k, i) => `<circle class="${k === 6 || k === 8 ? 'art-accent-line' : 'art-pen'}" cx="${52 + i * 30}" cy="90" r="13" stroke-width="2"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">숫자 토큰의 점 = 경우의 수</text>
        ${T.map((k, i) => `<text class="${k === 6 || k === 8 ? 'art-hand-accent' : 'art-hand'}" x="${52 + i * 30}" y="94" font-size="11.5" font-weight="800" text-anchor="middle">${k}</text><text class="${k === 6 || k === 8 ? 'art-hand-accent' : 'art-hand'}" x="${52 + i * 30}" y="122" font-size="10" text-anchor="middle">${'•'.repeat(6 - Math.abs(k - 7))}</text>`).join('')}
        <text class="art-hand" x="40" y="160" font-size="11">7은 도둑 칸이라 토큰이 없다. 6과 8 옆이 명당</text>`);
    },
    'prb-f-birthday'() {
      const P = n => { let q = 1; for (let k = 0; k < n; k++) q *= (365 - k) / 365; return 1 - q; };
      const X = n => 50 + n * 4.8, Y = p => 176 - p * 130;
      let d = ''; for (let n = 1; n <= 60; n++) d += (n === 1 ? 'M' : 'L') + X(n).toFixed(1) + ' ' + Y(P(n)).toFixed(1);
      return SK(206, '같은 생일인 사람이 있을 확률: 10명 약 12%, 23명 약 51%, 40명 약 89%, 57명 약 99%', `
        <path class="art-pen" d="M46 176 H344 M50 182 V40" stroke-width="2"/>
        <path class="art-pen" d="M50 ${Y(0.5)} H${X(23)} V176" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path class="art-hl" d="${d}" stroke-width="2.6"/>`, `
        <circle class="art-dot" cx="${X(23)}" cy="${Y(P(23))}" r="4.5"/>
        <text class="art-hand" x="40" y="26" font-size="13.5">생일이 같은 사람이 있을 확률</text>
        <text class="art-hand-accent" x="${X(23) + 8}" y="${Y(P(23)) + 16}" font-size="12" font-weight="800">23명 → 50% 넘음</text>
        <text class="art-hand" x="44" y="${Y(0.5) + 4}" font-size="9.5" text-anchor="end">50%</text>
        <text class="art-hand" x="44" y="${Y(1) + 4}" font-size="9.5" text-anchor="end">100%</text>
        <text class="art-hand" x="${X(23)}" y="192" font-size="10" text-anchor="middle">23</text>
        <text class="art-hand" x="340" y="192" font-size="10" text-anchor="end">사람 수 60</text>
        <text class="art-hand" x="40" y="204" font-size="10">(윤년 빼고, 365일이 똑같이 나온다고 가정)</text>`);
    },
    'prb-f-gambler'() {
      return SK(176, '동전을 10번 던져 모두 앞면이 나와도 11번째에 앞면이 나올 확률은 여전히 1/2이다', `
        ${Array.from({ length: 10 }, (_, i) => `<circle class="art-pen" cx="${50 + i * 26}" cy="80" r="10" stroke-width="2"/>`).join('')}
        <circle class="art-accent-line" cx="${50 + 10 * 26 + 8}" cy="80" r="12" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">이번엔 뒷면 차례? 아니다!</text>
        ${Array.from({ length: 10 }, (_, i) => `<text class="art-hand" x="${50 + i * 26}" y="84" font-size="10" font-weight="800" text-anchor="middle">앞</text>`).join('')}
        <text class="art-hand-accent" x="${50 + 10 * 26 + 8}" y="85" font-size="13" font-weight="800" text-anchor="middle">?</text>
        <text class="art-hand-accent" x="40" y="128" font-size="14" font-weight="800">11번째 앞면 확률 = 1/2</text>
        <text class="art-hand" x="40" y="152" font-size="11">동전은 지난 결과를 기억하지 않는다 (도박사의 오류)</text>`);
    },
    // ---- 일차방정식 (공책 손그림) ----
    'leq-intro'() {
      const box = x => `<path class="art-hl" d="M${x} 76 h18 v18 h-18 z" stroke-width="2.2"/>`;
      const wt = (x, w) => `<path class="art-pen" d="M${x} 94 l4 -18 h${w - 8} l4 18 z" stroke-width="2"/>`;
      return SK(214, '저울 왼쪽에 x 상자 3개와 5 kg, 오른쪽에 15 kg과 5 kg. 양쪽에서 5 kg씩 빼도 수평이라 3x = 15, 상자 하나는 5 kg', `
        <path class="art-pen" d="M50 96 H310 M180 96 l-14 26 h28 z M150 122 h60" stroke-width="2.4"/>
        ${box(60)}${box(82)}${box(104)}${wt(130, 26)}
        ${wt(220, 38)}${wt(264, 26)}
        <path class="art-bad-line" d="M128 70 l30 30 M158 70 l-30 30 M262 70 l30 30 M292 70 l-30 30" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">수평 저울 = 등식, 양쪽에서 똑같이 빼기</text>
        <text class="art-hand" x="143" y="90" font-size="10" font-weight="800" text-anchor="middle">5</text>
        <text class="art-hand" x="239" y="90" font-size="10" font-weight="800" text-anchor="middle">15</text>
        <text class="art-hand" x="277" y="90" font-size="10" font-weight="800" text-anchor="middle">5</text>
        <text class="art-hand" x="96" y="62" font-size="10.5" text-anchor="middle">x 상자 3개 + 5 kg</text>
        <text class="art-hand" x="258" y="62" font-size="10.5" text-anchor="middle">15 kg + 5 kg</text>
        <text class="art-hand" x="40" y="150" font-size="12.5">3x + 5 = 15 + 5</text>
        <text class="art-hand" x="40" y="172" font-size="12.5">→ 양쪽에서 5씩 빼면 3x = 15</text>
        <text class="art-hand" x="40" y="196" font-size="12.5">→ 양쪽을 3으로 나누면</text>
        <text class="art-hand-accent" x="214" y="196" font-size="16" font-weight="800">x = 5 kg</text>`);
    },
    'leq-p-same'() {
      return SK(196, '10 = 10에서 양변에 3을 더하면 13 = 13, 한쪽에만 더하면 13과 10으로 같지 않다', `
        <path class="art-accent-line" d="M140 84 l6 7 12 -14" stroke-width="2.6"/>
        <path class="art-bad-line" d="M140 140 l14 14 M154 140 l-14 14" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">같은 일을 양쪽 모두에</text>
        <text class="art-hand" x="40" y="62" font-size="12">10 = 10</text>
        <text class="art-hand" x="40" y="88" font-size="13" font-weight="800">10 + 3 = 10 + 3</text>
        <text class="art-hand-accent" x="166" y="88" font-size="12" font-weight="800">13 = 13 그대로 같다</text>
        <text class="art-hand" x="40" y="152" font-size="13" font-weight="800">10 + 3 ≠ 10</text>
        <text class="art-hand-bad" x="166" y="152" font-size="12" font-weight="800">한쪽만 하면 저울이 기운다</text>
        <text class="art-hand" x="40" y="184" font-size="10.5">더하기·빼기·곱하기·(0이 아닌 수로) 나누기 모두 같다</text>`);
    },
    'leq-p-move'() {
      return SK(196, 'x + 5 = 9의 양변에서 5를 빼면 왼쪽 +5가 사라지고 오른쪽에 −5가 생겨 x = 9 − 5. 이를 한 번에 적은 것이 이항', `
        <path class="art-accent-line" d="M100 60 C140 30 190 30 222 56 M214 50 l8 6 -10 2" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">이항 = 양변에서 빼기를 줄인 것</text>
        <text class="art-hand" x="60" y="80" font-size="16" font-weight="800">x <tspan class="art-hand-accent">+ 5</tspan> = 9</text>
        <text class="art-hand-accent" x="232" y="64" font-size="11" font-weight="800">부호를 바꿔 건너간다</text>
        <text class="art-hand" x="60" y="118" font-size="13">x + 5 − 5 = 9 − 5</text>
        <text class="art-hand" x="60" y="146" font-size="16" font-weight="800">x = 9 <tspan class="art-hand-accent">− 5</tspan> = 4</text>
        <text class="art-hand" x="40" y="182" font-size="10.5">부호를 안 바꾸고 옮기는 것이 가장 흔한 실수</text>`);
    },
    'leq-p-sort'() {
      return SK(196, '5x − 7 = 2x + 8에서 x항은 왼쪽, 수는 오른쪽으로 모아 3x = 15, x = 5', `
        <path class="art-hl" d="M44 58 h130 v34 h-130 z" stroke-width="2"/>
        <path class="art-accent-line" d="M190 58 h130 v34 h-130 z" stroke-width="2"/>
        <path class="art-pen" d="M180 112 V176" stroke-width="1.4" stroke-dasharray="4 5"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">x는 왼쪽 방, 수는 오른쪽 방</text>
        <text class="art-hand" x="109" y="80" font-size="12" font-weight="800" text-anchor="middle">x가 있는 항</text>
        <text class="art-hand-accent" x="255" y="80" font-size="12" font-weight="800" text-anchor="middle">숫자만 있는 항</text>
        <text class="art-hand" x="40" y="126" font-size="13">5x − 7 = 2x + 8</text>
        <text class="art-hand" x="40" y="150" font-size="13">5x − 2x = 8 + 7</text>
        <text class="art-hand" x="190" y="150" font-size="13" font-weight="800">3x = 15</text>
        <text class="art-hand-accent" x="190" y="176" font-size="15" font-weight="800">x = 5</text>`);
    },
    'leq-p-none'() {
      const X = x => 60 + x * 26, Y = y => 160 - y * 12;
      return SK(206, '해가 없는 경우는 두 직선이 평행해 만나지 않고(0x = 5), 해가 무수히 많은 경우는 두 직선이 겹친다(0x = 0)', `
        <path class="art-pen" d="M50 160 H170 M60 166 V50" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(0)} ${Y(1)} L${X(4)} ${Y(9)}" stroke-width="2.6"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(-1)} L${X(4)} ${Y(7)}" stroke-width="2.6"/>
        <path class="art-pen" d="M210 160 H330 M220 166 V50" stroke-width="1.8"/>
        <path class="art-hl" d="M${X(6.15)} ${Y(1)} L${X(10.15)} ${Y(9)}" stroke-width="5"/>
        <path class="art-accent-line" d="M${X(6.15)} ${Y(1)} L${X(10.15)} ${Y(9)}" stroke-width="2" stroke-dasharray="6 5"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">해가 없다 vs 해가 무수히 많다</text>
        <text class="art-hand" x="60" y="190" font-size="11">평행: 만나지 않음</text>
        <text class="art-hand-bad" x="60" y="204" font-size="11" font-weight="800">0x = 5 → 해 없음</text>
        <text class="art-hand" x="220" y="190" font-size="11">겹침: 모든 점에서 만남</text>
        <text class="art-hand-accent" x="220" y="204" font-size="11" font-weight="800">0x = 0 → 모든 x가 해</text>`);
    },
    'leq-f-dio'() {
      const parts = [[1 / 6, '소년 1/6'], [1 / 12, '1/12'], [1 / 7, '1/7'], [5 / 84, '5년'], [1 / 2, '아들 1/2'], [4 / 84, '4년']];
      let x = 40; const W = 290;
      const segs = parts.map((p, i) => { const w = p[0] * W, cx = x + w / 2; const r = `<path class="${i % 2 ? 'art-hl' : 'art-accent-line'}" d="M${x.toFixed(1)} 76 h${w.toFixed(1)} v26 h-${w.toFixed(1)} z" stroke-width="2"/>`; const lab = [cx, p[1]]; x += w; return [r, lab]; });
      return SK(196, '디오판토스의 일생 84년을 막대로 나누면 소년 1/6(14년), 수염 1/12(7년), 결혼까지 1/7(12년), 5년 뒤 아들, 아들이 1/2(42년), 그 뒤 4년', `${segs.map(q => q[0]).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">디오판토스의 일생 = x년</text>
        ${segs.map((q, i) => `<text class="art-hand" x="${q[1][0].toFixed(1)}" y="${i % 2 ? 122 : 70}" font-size="9.5" text-anchor="middle">${q[1][1]}</text>`).join('')}
        <text class="art-hand" x="40" y="150" font-size="11.5">x/6 + x/12 + x/7 + 5 + x/2 + 4 = x</text>
        <text class="art-hand-accent" x="40" y="176" font-size="14" font-weight="800">→ 9x = 756, x = 84세</text>`);
    },
    'leq-f-solve'() {
      return SK(176, '보물 지도의 X 표시처럼 "x를 구하라"는 답을 찾으라는 말로 쓰인다', `
        <path class="art-pen" d="M60 50 h150 l-10 100 h-140 z" stroke-width="2"/>
        <path class="art-pen" d="M80 130 C100 100 130 120 150 90" stroke-width="1.6" stroke-dasharray="4 5"/>
        <path class="art-bad-line" d="M150 80 l16 16 M166 80 l-16 16" stroke-width="3"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">Solve for x = 답을 찾아라</text>
        <text class="art-hand-accent" x="230" y="96" font-size="14" font-weight="800">x 를 구하라!</text>
        <text class="art-hand" x="230" y="118" font-size="10.5">영어권 관용구로도 쓰인다</text>`);
    },
    'leq-f-goal'() {
      const R = [['1000', '10,000'], ['1100', '11,000'], ['1150', '11,500'], ['1200', '12,000']];
      return SK(190, '스프레드시트 목표값 찾기: 결과가 12,000이 되도록 입력을 바꿔 보며 1200을 찾아낸다', `
        <path class="art-pen" d="M50 50 H250 M50 74 H250 M50 98 H250 M50 122 H250 M50 146 H250 M50 170 H250 M150 50 V170" stroke-width="1.4"/>
        <path class="art-accent-line" d="M52 148 h196 v20 h-196 z" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">목표값 찾기 (결과 = 12,000)</text>
        <text class="art-hand" x="100" y="68" font-size="11" text-anchor="middle">입력 x</text><text class="art-hand" x="200" y="68" font-size="11" text-anchor="middle">결과 10x</text>
        ${R.map((r, i) => `<text class="${i === 3 ? 'art-hand-accent' : 'art-hand'}" x="100" y="${92 + i * 24}" font-size="11.5" text-anchor="middle"${i === 3 ? ' font-weight="800"' : ''}>${r[0]}</text><text class="${i === 3 ? 'art-hand-accent' : 'art-hand'}" x="200" y="${92 + i * 24}" font-size="11.5" text-anchor="middle"${i === 3 ? ' font-weight="800"' : ''}>${r[1]}</text>`).join('')}
        <text class="art-hand" x="264" y="110" font-size="10.5">컴퓨터가</text>
        <text class="art-hand" x="264" y="126" font-size="10.5">바꿔 보며</text>
        <text class="art-hand" x="264" y="142" font-size="10.5">해를 찾는다</text>`);
    },
    'spd-intro'() {
      const cam = x => `<path class="art-pen" d="M${x} 150 V92 M${x - 10} 92 h20 v-14 h-20 z" stroke-width="2.2"/><circle class="art-accent-line" cx="${x + 4}" cy="85" r="3" stroke-width="2"/>`;
      return SK(214, '구간 단속: 20 km 구간의 입구 카메라와 출구 카메라가 통과 시각 10:00:00과 10:12:00을 찍으면 평균 속력은 20 ÷ 0.2 = 100 km/h', `
        <path class="art-pen" d="M40 154 H330 M40 176 H330" stroke-width="2"/>
        <path class="art-pen" d="M44 165 H326" stroke-width="1.4" stroke-dasharray="10 8"/>
        ${cam(70)}${cam(300)}
        <path class="art-accent-line" d="M70 118 H300 M70 112 v12 M300 112 v12" stroke-width="2.4"/>
        <path class="art-car" d="M150 166 v-7 q0-4 5-5 l9-1 l7-7 h18 l8 8 l6 1 q5 1 5 5 v6 z" stroke-width="0"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">구간 단속은 어떻게 평균 속력을 알까?</text>
        <text class="art-hand" x="70" y="64" font-size="10.5" text-anchor="middle">입구 10:00:00</text>
        <text class="art-hand" x="300" y="64" font-size="10.5" text-anchor="middle">출구 10:12:00</text>
        <text class="art-hand-accent" x="185" y="110" font-size="13" font-weight="800" text-anchor="middle">20 km</text>
        <text class="art-hand" x="40" y="200" font-size="12">20 km ÷ 12분(0.2시간) =</text>
        <text class="art-hand-accent" x="214" y="200" font-size="15" font-weight="800">100 km/h</text>`);
    },
    'spd-p-compare'() {
      return SK(200, '3시간에 180 km와 2시간에 130 km는 바로 비교가 어렵지만 1시간 기준으로 맞추면 60 km/h와 65 km/h로 비교가 쉽다', `
        <path class="art-pen" d="M44 70 h${180 * 1.2} M44 110 h${130 * 1.2}" stroke-width="6"/>
        <path class="art-accent-line" d="M44 156 h${60 * 2.6} M44 182 h${65 * 2.6}" stroke-width="7"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">1시간 기준으로 맞추면 비교가 쉽다</text>
        <text class="art-hand" x="44" y="60" font-size="11">버스: 3시간에 180 km</text>
        <text class="art-hand" x="44" y="100" font-size="11">기차: 2시간에 130 km</text>
        <text class="art-hand" x="${44 + 60 * 2.6 + 8}" y="160" font-size="12" font-weight="800">60 km/h</text>
        <text class="art-hand-accent" x="${44 + 65 * 2.6 + 8}" y="186" font-size="12" font-weight="800">65 km/h ← 더 빠름</text>
        <text class="art-hand" x="44" y="140" font-size="10.5">÷ 걸린 시간 = 1시간에 가는 거리</text>`);
    },
    'spd-p-unit'() {
      const L = [[10, 36], [20, 72], [25, 90], [30, 108]];
      return SK(200, '1 m/s는 1시간(3600초)에 3600 m = 3.6 km를 가므로 3.6 km/h. 10 m/s = 36, 20 m/s = 72, 25 m/s = 90, 30 m/s = 108 km/h', `
        <path class="art-accent-line" d="M170 74 h30 M192 68 l8 6 -8 6" stroke-width="2.4"/>
        <path class="art-pen" d="M60 120 H320 M190 112 V196" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">m/s × 3.6 = km/h</text>
        <text class="art-hand" x="48" y="66" font-size="12">1초에 1 m</text>
        <text class="art-hand" x="48" y="84" font-size="10.5">→ 1시간(3600초)에 3600 m</text>
        <text class="art-hand-accent" x="214" y="80" font-size="14" font-weight="800">= 3.6 km/h</text>
        <text class="art-hand" x="125" y="114" font-size="10.5" text-anchor="middle">m/s</text>
        <text class="art-hand" x="255" y="114" font-size="10.5" text-anchor="middle">km/h</text>
        ${L.map((l, i) => `<text class="art-hand" x="125" y="${138 + i * 17}" font-size="12" text-anchor="middle">${l[0]}</text><text class="art-hand-accent" x="255" y="${138 + i * 17}" font-size="12" font-weight="800" text-anchor="middle">${l[1]}</text>`).join('')}`);
    },
    'spd-p-avg'() {
      const k = 100;
      return SK(206, '60 km를 갈 때 60 km/h로 1시간, 올 때 40 km/h로 1.5시간. 전체 120 km ÷ 2.5시간 = 48 km/h, 50이 아니다', `
        <path class="art-hl" d="M60 70 h${k}" stroke-width="10"/>
        <path class="art-accent-line" d="M60 104 h${k * 1.5}" stroke-width="10"/>
        <path class="art-bad-line" d="M232 160 l40 0" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">왕복 60 km: 갈 때 60, 올 때 40 km/h</text>
        <text class="art-hand" x="${60 + k + 8}" y="74" font-size="11">갈 때 1시간</text>
        <text class="art-hand" x="${60 + k * 1.5 + 8}" y="108" font-size="11">올 때 1.5시간 (더 오래!)</text>
        <text class="art-hand" x="40" y="142" font-size="12">전체 거리 ÷ 전체 시간 = 120 ÷ 2.5</text>
        <text class="art-hand-accent" x="40" y="166" font-size="16" font-weight="800">= 48 km/h</text>
        <text class="art-hand-bad" x="232" y="166" font-size="13" font-weight="800">(60 + 40) ÷ 2 = 50</text>
        <text class="art-hand" x="40" y="192" font-size="10.5">느린 쪽에서 더 오래 머물러 평균이 그쪽으로 끌려간다</text>`);
    },
    'spd-p-slope'() {
      const X = t => 50 + t * 62, Y = d => 186 - d * 1.15;
      return SK(206, '거리-시간 그래프: 가파른 구간은 빠르고, 수평 구간은 멈춘 것이고, 완만한 구간은 느리다. 기울기가 속력이다', `
        <path class="art-pen" d="M46 186 H340 M50 192 V40" stroke-width="2"/>
        <path class="art-accent-line" d="M${X(0)} ${Y(0)} L${X(1.5)} ${Y(100)}" stroke-width="3"/>
        <path class="art-hl" d="M${X(1.5)} ${Y(100)} L${X(2.7)} ${Y(100)}" stroke-width="3"/>
        <path class="art-pen" d="M${X(2.7)} ${Y(100)} L${X(4.5)} ${Y(125)}" stroke-width="3"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">거리-시간 그래프의 기울기 = 속력</text>
        <text class="art-hand-accent" x="${X(0.55)}" y="${Y(70)}" font-size="11.5" font-weight="800" text-anchor="end">가파름: 빠르다</text>
        <text class="art-hand" x="${X(2.1)}" y="${Y(100) - 10}" font-size="11.5" text-anchor="middle">수평: 멈춤</text>
        <text class="art-hand" x="${X(3.6)}" y="${Y(112) - 14}" font-size="11.5" text-anchor="middle">완만: 느리다</text>
        <text class="art-hand" x="336" y="202" font-size="10" text-anchor="end">시간</text>
        <text class="art-hand" x="56" y="48" font-size="10">거리</text>`);
    },
    'spd-f-bolt'() {
      return SK(190, '우사인 볼트의 100 m 9.58초: 평균 약 10.4 m/s(약 37.6 km/h), 가장 빠른 구간은 약 44 km/h', `
        <path class="art-pen" d="M44 70 H320 M44 92 H320 M44 64 v34 M320 64 v34" stroke-width="2"/>
        <path class="art-hl" d="M44 136 h${37.6 * 5.6}" stroke-width="9"/>
        <path class="art-accent-line" d="M44 164 h${44 * 5.6}" stroke-width="9"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">100 m 세계 기록 9.58초</text>
        <text class="art-hand" x="182" y="86" font-size="11" text-anchor="middle">100 m</text>
        <text class="art-hand" x="44" y="124" font-size="10.5">평균: 100 ÷ 9.58 ≈ 10.4 m/s</text>
        <text class="art-hand" x="${44 + 37.6 * 5.6 + 8}" y="140" font-size="11.5" font-weight="800">≈ 37.6 km/h</text>
        <text class="art-hand-accent" x="${44 + 44 * 5.6 - 4}" y="184" font-size="11.5" font-weight="800" text-anchor="end">가장 빠른 구간 ≈ 44 km/h</text>`);
    },
    'spd-f-light'() {
      return SK(190, '태양에서 지구까지 약 1억 5천만 km를 빛이 초속 30만 km로 오면 약 500초, 8분 20초 걸린다', `
        <circle class="art-accent-line" cx="70" cy="100" r="30" stroke-width="3"/>
        ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path class="art-accent-line" d="M${(70 + 36 * Math.cos(a)).toFixed(1)} ${(100 + 36 * Math.sin(a)).toFixed(1)} L${(70 + 46 * Math.cos(a)).toFixed(1)} ${(100 + 46 * Math.sin(a)).toFixed(1)}" stroke-width="2"/>`; }).join('')}
        <circle class="art-hl" cx="300" cy="100" r="10" stroke-width="2.6"/>
        <path class="art-pen" d="M124 100 H282 M274 94 l8 6 -8 6" stroke-width="2" stroke-dasharray="6 5"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">지금 보는 태양은 8분 전 모습</text>
        <text class="art-hand" x="200" y="88" font-size="11" text-anchor="middle">약 1억 5천만 km</text>
        <text class="art-hand" x="200" y="120" font-size="10.5" text-anchor="middle">빛: 1초에 30만 km</text>
        <text class="art-hand" x="300" y="128" font-size="10.5" text-anchor="middle">지구</text>
        <text class="art-hand" x="40" y="170" font-size="12">15000만 ÷ 30만 = 500초 =</text>
        <text class="art-hand-accent" x="224" y="170" font-size="14" font-weight="800">8분 20초</text>`);
    },
    'spd-f-snail': function () {
      return SK(180, '달팽이는 1초에 약 1 cm, 1시간이면 약 36 m를 간다', `
        <path class="art-pen" d="M44 140 H320" stroke-width="2"/>
        ${Array.from({ length: 12 }, (_, i) => `<path class="art-pen" d="M${50 + i * 24} 140 v${i % 5 === 0 ? -12 : -7}" stroke-width="1.4"/>`).join('')}
        <path class="art-hl" d="M120 128 q-6 -30 22 -32 q26 0 24 24 q-2 16 -18 14 q-14 -2 -12 -14 q2 -8 10 -6" stroke-width="2.4"/>
        <path class="art-pen" d="M100 130 h80 q10 0 14 -10 l6 -14 M198 106 l-6 -12 M200 108 l4 -14" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">달팽이의 속력</text>
        <text class="art-hand-accent" x="224" y="80" font-size="13" font-weight="800">1초에 약 1 cm</text>
        <text class="art-hand" x="224" y="100" font-size="11">= 1시간에 약 36 m</text>
        <text class="art-hand" x="40" y="166" font-size="10.5">한 칸 = 1 cm</text>`);
    },
    // ---- 경우의 수 (공책 손그림) ----
    'cnt-intro'() {
      const dial = x => `<path class="art-pen" d="M${x} 70 h40 v70 h-40 z" stroke-width="2.2"/>`;
      return SK(206, '숫자 4자리 자물쇠: 자리마다 0~9 열 가지라 10 × 10 × 10 × 10 = 10000가지', `
        <path class="art-pen" d="M60 70 v-20 q0 -30 30 -30 h100 q30 0 30 30 v20" stroke-width="3"/>
        ${[50, 100, 150, 200].map(dial).join('')}
        <path class="art-hl" d="M44 66 h212 v78 h-212 z" stroke-width="2.4"/>`, `
        <text class="art-hand" x="268" y="40" font-size="13" font-weight="800">비밀번호 4자리</text>
        ${[50, 100, 150, 200].map(x => `<text class="art-hand" x="${x + 20}" y="86" font-size="10" text-anchor="middle" opacity="0.5">8</text><text class="art-hand" x="${x + 20}" y="112" font-size="18" font-weight="800" text-anchor="middle">?</text><text class="art-hand" x="${x + 20}" y="134" font-size="10" text-anchor="middle" opacity="0.5">0</text>`).join('')}
        ${[50, 100, 150, 200].map(x => `<text class="art-hand-accent" x="${x + 20}" y="162" font-size="12" font-weight="800" text-anchor="middle">10</text>`).join('')}
        ${[90, 140, 190].map(x => `<text class="art-hand-accent" x="${x + 5}" y="162" font-size="12" text-anchor="middle">×</text>`).join('')}
        <text class="art-hand-accent" x="250" y="162" font-size="13" font-weight="800">= 10,000</text>
        <text class="art-hand" x="40" y="194" font-size="11.5">하나씩 적으면 1만 줄, 곱하면 한 줄</text>`);
    },
    'cnt-p-tree'() {
      const sh = [60, 110, 160];
      let br = '', lv = '';
      sh.forEach((y, i) => { br += `<path class="art-hl" d="M60 110 L130 ${y}" stroke-width="2.2"/>`; [0, 1, 2, 3].forEach(j => { const yy = y - 18 + j * 12; br += `<path class="art-pen" d="M150 ${y} L230 ${yy}" stroke-width="1.6"/>`; lv += `<circle class="art-accent-line" cx="236" cy="${yy}" r="3" stroke-width="2"/>`; }); });
      return SK(206, '셔츠 3벌 각각에서 바지 4가지로 가지가 뻗어 끝 가지가 3 × 4 = 12개', `${br}${lv}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">"그리고"면 곱한다 (수형도)</text>
        <text class="art-hand" x="56" y="128" font-size="10.5" text-anchor="end">출발</text>
        ${sh.map((y, i) => `<text class="art-hand" x="140" y="${y + 4}" font-size="11" font-weight="800" text-anchor="middle">셔츠${i + 1}</text>`).join('')}
        <text class="art-hand" x="250" y="60" font-size="10.5">바지 4가지씩</text>
        <text class="art-hand-accent" x="250" y="120" font-size="15" font-weight="800">3 × 4 = 12</text>
        <text class="art-hand" x="250" y="140" font-size="10.5">끝 가지의 수</text>`);
    },
    'cnt-p-or'() {
      return SK(206, '집에서 학교로 버스 3가지 또는 지하철 2가지면 3 + 2 = 5가지. 겹치는 경우가 있으면 한 번 뺀다: 4의 배수 5개와 5의 배수 4개 중 20이 겹쳐 5 + 4 − 1 = 8', `
        <circle class="art-pen" cx="50" cy="80" r="6" stroke-width="2.2"/><circle class="art-pen" cx="190" cy="80" r="6" stroke-width="2.2"/>
        ${[0, 1, 2].map(i => `<path class="art-hl" d="M56 78 Q120 ${44 + i * 10} 184 78" stroke-width="2"/>`).join('')}
        ${[0, 1].map(i => `<path class="art-accent-line" d="M56 84 Q120 ${112 + i * 10} 184 84" stroke-width="2"/>`).join('')}
        <circle class="art-pen" cx="262" cy="130" r="38" stroke-width="2"/><circle class="art-pen" cx="306" cy="130" r="38" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">"또는"이면 더한다</text>
        <text class="art-hand" x="50" y="102" font-size="10" text-anchor="middle">집</text><text class="art-hand" x="190" y="102" font-size="10" text-anchor="middle">학교</text>
        <text class="art-hand" x="120" y="48" font-size="10.5" text-anchor="middle">버스 3</text>
        <text class="art-hand-accent" x="120" y="140" font-size="10.5" text-anchor="middle">지하철 2</text>
        <text class="art-hand-accent" x="70" y="170" font-size="15" font-weight="800">3 + 2 = 5</text>
        <text class="art-hand" x="250" y="134" font-size="10" text-anchor="middle">4의 배수</text>
        <text class="art-hand" x="318" y="134" font-size="10" text-anchor="middle">5의 배수</text>
        <text class="art-hand-accent" x="284" y="134" font-size="11" font-weight="800" text-anchor="middle">20</text>
        <text class="art-hand" x="226" y="190" font-size="11">겹치면: 5 + 4 − 1 = 8</text>`);
    },
    'cnt-p-line'() {
      const P = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
      return SK(200, '세 사람 A, B, C를 한 줄로: 첫 자리 3가지, 둘째 2가지, 셋째 1가지라 3 × 2 × 1 = 6가지', `
        ${[0, 1, 2].map(i => `<path class="art-hl" d="M${50 + i * 62} 60 h48 v40 h-48 z" stroke-width="2.4"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">한 줄로 세우기: 자리마다 하나씩 준다</text>
        ${['3', '2', '1'].map((n, i) => `<text class="art-hand-accent" x="${74 + i * 62}" y="88" font-size="18" font-weight="800" text-anchor="middle">${n}</text><text class="art-hand" x="${74 + i * 62}" y="118" font-size="10" text-anchor="middle">${['첫째', '둘째', '셋째'][i]} 자리</text>`).join('')}
        <text class="art-hand-accent" x="240" y="88" font-size="15" font-weight="800">3 × 2 × 1 = 6</text>
        ${P.map((q, i) => `<text class="art-hand" x="${50 + i * 46}" y="160" font-size="13" font-weight="800">${q}</text>`).join('')}
        <text class="art-hand" x="40" y="186" font-size="10.5">빠짐없이 적어 보면 정말 6가지</text>`);
    },
    'cnt-p-pair'() {
      const pts = Array.from({ length: 5 }, (_, i) => [100 + 56 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5), 118 + 56 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5)]);
      let ed = ''; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) ed += `<path class="art-pen" d="M${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} L${pts[j][0].toFixed(1)} ${pts[j][1].toFixed(1)}" stroke-width="1.6"/>`;
      return SK(206, '5명 사이의 모든 짝을 선으로 이으면 10개. 회장·부회장처럼 순서가 있으면 5 × 4 = 20이고, 순서가 없으면 2로 나눠 10', `
        ${ed}${pts.map(p => `<circle class="art-hl" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7" stroke-width="2.4"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">순서가 있나, 없나</text>
        <text class="art-hand" x="190" y="78" font-size="12">회장·부회장 (순서 O)</text>
        <text class="art-hand" x="190" y="98" font-size="13" font-weight="800">5 × 4 = 20</text>
        <text class="art-hand" x="190" y="136" font-size="12">대표 2명, 악수 (순서 X)</text>
        <text class="art-hand-accent" x="190" y="156" font-size="13" font-weight="800">20 ÷ 2 = 10</text>
        <text class="art-hand" x="190" y="178" font-size="10.5">= 왼쪽 선의 개수</text>`);
    },
    'cnt-f-cards'() {
      const cards = [-36, -22, -8, 6, 20].map(a => `<path class="art-pen" d="M-6 -62 h34 v52 h-34 z" transform="translate(84 160) rotate(${a})" stroke-width="2"/>`).join('');
      return SK(190, '카드 52장을 한 줄로 섞는 방법은 52 × 51 × … × 1 ≈ 8 × 10의 67제곱 가지', `${cards}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">카드 52장 섞기</text>
        <text class="art-hand" x="160" y="76" font-size="12.5">52 × 51 × 50 × … × 1</text>
        <text class="art-hand-accent" x="160" y="104" font-size="16" font-weight="800">≈ 8 × 10⁶⁷ 가지</text>
        <text class="art-hand" x="160" y="132" font-size="10.5">잘 섞은 순서는 역사상 처음일</text>
        <text class="art-hand" x="160" y="148" font-size="10.5">가능성이 매우 크다</text>`);
    },
    'cnt-f-cube'() {
      const top = (i, j) => { const x = 90 + (i - j) * 18, y = 64 + (i + j) * 10; return `M${x} ${y} l18 10 l-18 10 l-18 -10 z`; };
      let g = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g += `<path class="${(i + j) % 2 ? 'art-hl' : 'art-pen'}" d="${top(i, j)}" stroke-width="1.8"/>`;
      return SK(190, '루빅큐브의 상태는 약 4325경 가지지만 어떤 상태든 20번 안에 맞출 수 있다는 것이 2010년에 증명되었다', `
        ${g}<path class="art-pen" d="M36 94 v50 l54 30 l54 -30 v-50 M90 124 v50" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">루빅큐브</text>
        <text class="art-hand" x="170" y="80" font-size="12">가능한 상태</text>
        <text class="art-hand-accent" x="170" y="104" font-size="15" font-weight="800">약 4325경 가지</text>
        <text class="art-hand" x="170" y="134" font-size="12">그래도 어떤 상태든</text>
        <text class="art-hand-accent" x="170" y="156" font-size="13" font-weight="800">20번 안에 맞춘다</text>
        <text class="art-hand" x="170" y="174" font-size="10">(2010년 컴퓨터로 증명)</text>`);
    },
    'cnt-f-hangul'() {
      return SK(190, '한글 음절은 초성 19 × 중성 21 × 종성 28(받침 없음 포함) = 11,172자. "한"은 ㅎ + ㅏ + ㄴ', `
        <path class="art-hl" d="M50 56 h40 v40 h-40 z M100 56 h40 v40 h-40 z M150 56 h40 v40 h-40 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M240 50 h64 v64 h-64 z" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">한글 글자 수 = 경우의 수</text>
        <text class="art-hand" x="70" y="84" font-size="20" font-weight="800" text-anchor="middle">ㅎ</text>
        <text class="art-hand" x="120" y="84" font-size="20" font-weight="800" text-anchor="middle">ㅏ</text>
        <text class="art-hand" x="170" y="84" font-size="20" font-weight="800" text-anchor="middle">ㄴ</text>
        <text class="art-hand" x="214" y="88" font-size="16" text-anchor="middle">→</text>
        <text class="art-hand-accent" x="272" y="94" font-size="34" font-weight="800" text-anchor="middle">한</text>
        <text class="art-hand" x="70" y="114" font-size="10" text-anchor="middle">초성 19</text>
        <text class="art-hand" x="120" y="114" font-size="10" text-anchor="middle">중성 21</text>
        <text class="art-hand" x="170" y="114" font-size="10" text-anchor="middle">종성 28</text>
        <text class="art-hand" x="40" y="150" font-size="12.5">19 × 21 × 28 =</text>
        <text class="art-hand-accent" x="150" y="150" font-size="15" font-weight="800">11,172자</text>
        <text class="art-hand" x="40" y="174" font-size="10.5">종성 28 = 받침 27가지 + 받침 없음 1</text>`);
    },
    'alg-intro'() {
      const T = [[500, '2,800'], [800, '4,300'], [1200, '6,300']];
      return SK(214, '사과 한 개 값을 x원이라 하면 사과 5개와 봉투 300원의 값은 5x + 300. x가 500, 800, 1200원이면 2800, 4300, 6300원', `
        <path class="art-pen" d="M62 98 q20 -40 40 0 M48 98 h68 l-9 44 h-50 z" stroke-width="2.2"/>
        ${[0, 1, 2, 3, 4].map(i => `<circle class="art-bad-line" cx="${68 + (i % 3) * 14}" cy="${108 + Math.floor(i / 3) * 14}" r="6" stroke-width="2"/>`).join('')}
        <path class="art-accent-line" d="M130 104 h40 M162 98 l8 6 -8 6" stroke-width="2.4"/>
        <path class="art-hl" d="M184 84 h140 v40 h-140 z" stroke-width="2.4"/>
        <path class="art-pen" d="M188 150 H330 M240 140 V198" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">말로 쓰면 길고, x로 쓰면 한 줄</text>
        <text class="art-hand" x="40" y="54" font-size="10.5">사과 한 개 x원 × 5개 + 봉투 300원</text>
        <text class="art-hand-accent" x="254" y="111" font-size="18" font-weight="800" text-anchor="middle">5x + 300</text>
        <text class="art-hand" x="214" y="166" font-size="11" text-anchor="middle">x</text><text class="art-hand" x="286" y="166" font-size="11" text-anchor="middle">값 (원)</text>
        ${T.map((t, i) => `<text class="art-hand" x="214" y="${182 + i * 12}" font-size="10.5" text-anchor="middle">${t[0]}</text><text class="art-hand" x="286" y="${182 + i * 12}" font-size="10.5" text-anchor="middle">${t[1]}</text>`).join('')}
        <text class="art-hand" x="40" y="176" font-size="11">사과값이 바뀌어도</text>
        <text class="art-hand" x="40" y="192" font-size="11">식은 그대로!</text>`);
    },
    'alg-p-why'() {
      return SK(200, '긴 문장 "사과 한 개 값에 5를 곱하고 봉투값 300원을 더한 금액"이 5x + 300 한 줄이 되고, 짧다·일반적이다·계산할 수 있다는 세 장점', `
        <path class="art-pen" d="M40 52 h150 v58 h-150 z" stroke-width="1.8"/>
        <path class="art-accent-line" d="M200 80 h30 M222 74 l8 6 -8 6" stroke-width="2.4"/>
        ${[0, 1, 2].map(i => `<path class="art-accent-line" d="M48 ${136 + i * 20} l5 6 10 -12" stroke-width="2.4"/>`).join('')}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">문자를 쓰면 좋은 점 세 가지</text>
        <text class="art-hand" x="48" y="70" font-size="10">사과 한 개 값에 5를 곱하고</text>
        <text class="art-hand" x="48" y="84" font-size="10">봉투값 300원을 더한 금액은</text>
        <text class="art-hand" x="48" y="98" font-size="10">얼마인가요? (사과값마다 다시…)</text>
        <text class="art-hand-accent" x="290" y="86" font-size="17" font-weight="800" text-anchor="middle">5x + 300</text>
        <text class="art-hand" x="70" y="142" font-size="12">짧다 — 한 줄로 끝</text>
        <text class="art-hand" x="70" y="162" font-size="12">일반적이다 — 사과값이 얼마든 성립</text>
        <text class="art-hand" x="70" y="182" font-size="12">계산할 수 있다 — 식끼리 정리하고 비교</text>`);
    },
    'alg-p-like'() {
      const bar = (x, y) => `<path class="art-hl" d="M${x} ${y} h12 v40 h-12 z" stroke-width="2"/>`;
      const sq = (x, y) => `<path class="art-pen" d="M${x} ${y} h12 v12 h-12 z" stroke-width="2"/>`;
      return SK(206, 'x 막대 2개와 5개를 합치면 x 막대 7개라 2x + 5x = 7x. x 막대 2개와 작은 정사각형 3개는 종류가 달라 2x + 3으로 둔다', `
        ${[0, 1].map(i => bar(46 + i * 16, 54)).join('')}${[0, 1, 2, 3, 4].map(i => bar(96 + i * 16, 54)).join('')}
        <path class="art-accent-line" d="M182 74 h22 M196 68 l8 6 -8 6" stroke-width="2.4"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(i => bar(214 + i * 16, 54)).join('')}
        ${[0, 1].map(i => bar(46 + i * 16, 128)).join('')}${[0, 1, 2].map(i => sq(96 + i * 16, 156)).join('')}
        <path class="art-bad-line" d="M184 140 l20 20 M204 140 l-20 20" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">같은 종류(동류항)끼리만 합친다</text>
        <text class="art-hand" x="82" y="112" font-size="11.5" text-anchor="middle">2x + 5x</text>
        <text class="art-hand-accent" x="266" y="112" font-size="13" font-weight="800" text-anchor="middle">= 7x</text>
        <text class="art-hand" x="90" y="190" font-size="11.5" text-anchor="middle">2x + 3</text>
        <text class="art-hand-bad" x="216" y="156" font-size="12" font-weight="800">5x 가 아니다!</text>
        <text class="art-hand" x="216" y="176" font-size="10.5">막대와 작은 칸은 다른 종류</text>`);
    },
    'alg-p-dist'() {
      return SK(206, '가로 x + 2, 세로 3인 직사각형을 3 × x와 3 × 2 두 조각으로 나누면 넓이는 3x + 6', `
        <path class="art-pen" d="M60 70 h200 v84 h-200 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M200 70 v84" stroke-width="2.4" stroke-dasharray="6 5"/>
        <path class="art-pen" d="M60 60 h140 M200 60 h60 M50 70 v84" stroke-width="1.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">분배법칙 = 직사각형 두 조각</text>
        <text class="art-hand" x="130" y="54" font-size="12" text-anchor="middle">x</text>
        <text class="art-hand" x="230" y="54" font-size="12" text-anchor="middle">2</text>
        <text class="art-hand" x="42" y="116" font-size="12" text-anchor="middle">3</text>
        <text class="art-hand-accent" x="130" y="118" font-size="15" font-weight="800" text-anchor="middle">3x</text>
        <text class="art-hand-accent" x="230" y="118" font-size="15" font-weight="800" text-anchor="middle">6</text>
        <text class="art-hand" x="40" y="186" font-size="13">3(x + 2) = 3x + 6</text>
        <text class="art-hand" x="200" y="186" font-size="10.5">괄호 안 모든 항에 곱한다</text>`);
    },
    'alg-p-neg'() {
      return SK(200, 'x = 3일 때 −x²은 −(x²) = −9이고 (−x)²은 (−3)² = 9', `
        <path class="art-pen" d="M180 48 V170" stroke-width="1.6" stroke-dasharray="4 5"/>
        <path class="art-hl" d="M64 88 q-8 14 0 28 M108 88 q8 14 0 28" stroke-width="2.4"/>
        <path class="art-accent-line" d="M222 88 q-8 14 0 28 M262 88 q8 14 0 28" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">x = 3 일 때, 둘은 다르다</text>
        <text class="art-hand" x="100" y="70" font-size="15" font-weight="800" text-anchor="middle">−x²</text>
        <text class="art-hand" x="86" y="108" font-size="14" text-anchor="middle">− (x²)</text>
        <text class="art-hand" x="100" y="140" font-size="13" text-anchor="middle">= −(9)</text>
        <text class="art-hand-bad" x="100" y="164" font-size="16" font-weight="800" text-anchor="middle">= −9</text>
        <text class="art-hand" x="260" y="70" font-size="15" font-weight="800" text-anchor="middle">(−x)²</text>
        <text class="art-hand" x="242" y="108" font-size="14" text-anchor="middle">(−3)²</text>
        <text class="art-hand" x="260" y="140" font-size="13" text-anchor="middle">= (−3) × (−3)</text>
        <text class="art-hand-accent" x="260" y="164" font-size="16" font-weight="800" text-anchor="middle">= 9</text>
        <text class="art-hand" x="40" y="192" font-size="11">거듭제곱이 먼저 · 음수를 넣을 땐 괄호부터</text>`);
    },
    'alg-f-equals'() {
      return SK(190, '1557년 로버트 레코드가 "같다"를 쓰는 대신 길이가 같은 두 평행선을 등호로 쓰기 시작했고 처음에는 선이 아주 길었다', `
        <path class="art-pen" d="M50 76 H210 M50 92 H210" stroke-width="3"/>
        <path class="art-accent-line" d="M226 84 h24 M242 78 l8 6 -8 6" stroke-width="2.4"/>
        <path class="art-pen" d="M276 78 h40 M276 90 h40" stroke-width="3.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">"=" 의 탄생 (1557, 로버트 레코드)</text>
        <text class="art-hand" x="130" y="118" font-size="10.5" text-anchor="middle">처음엔 아주 긴 두 평행선</text>
        <text class="art-hand" x="296" y="118" font-size="10.5" text-anchor="middle">지금의 =</text>
        <text class="art-hand" x="40" y="150" font-size="11.5">"길이가 같은 두 평행선만큼 같은 것은 없다"</text>
        <text class="art-hand" x="40" y="172" font-size="10.5">그전에는 "같다"를 매번 말로 썼다</text>`);
    },
    'alg-f-x'() {
      return SK(196, 'x가 모르는 수가 된 이유에 대한 두 가지 이야기: 인쇄소에 x 활자가 많았다는 설, 아랍어 "어떤 것"이 번역되며 x가 되었다는 설. 둘 다 확실하지 않다', `
        <path class="art-hl" d="M150 60 l40 50 M190 60 l-40 50" stroke-width="5"/>
        <path class="art-pen" d="M140 120 C110 140 90 150 70 152 M200 120 C230 140 250 150 272 152" stroke-width="1.8" stroke-dasharray="4 5"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">왜 하필 x일까?</text>
        <text class="art-hand" x="70" y="172" font-size="11" text-anchor="middle">인쇄소에 x 활자가</text>
        <text class="art-hand" x="70" y="186" font-size="11" text-anchor="middle">남아서? (설)</text>
        <text class="art-hand" x="272" y="172" font-size="11" text-anchor="middle">아랍어 "어떤 것"의</text>
        <text class="art-hand" x="272" y="186" font-size="11" text-anchor="middle">번역에서? (설)</text>
        <text class="art-hand-accent" x="250" y="76" font-size="12" font-weight="800">정답: 확실하지 않음</text>`);
    },
    'alg-f-code'() {
      return SK(200, '프로그램의 x = x + 1은 x에 1을 더해 다시 x에 넣으라는 명령이라 5가 6이 된다. 수학의 방정식으로 보면 해가 없다', `
        <path class="art-pen" d="M44 50 h150 v70 h-150 z" stroke-width="2"/>
        <path class="art-hl" d="M232 62 h46 v36 h-46 z M290 62 h46 v36 h-46 z" stroke-width="2.4"/>
        <path class="art-accent-line" d="M280 80 h8" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">같은 "=", 다른 뜻</text>
        <text class="art-hand" x="56" y="76" font-size="13">x = 5</text>
        <text class="art-hand-accent" x="56" y="102" font-size="13" font-weight="800">x = x + 1</text>
        <text class="art-hand" x="255" y="56" font-size="10" text-anchor="middle">x 상자</text>
        <text class="art-hand" x="255" y="86" font-size="15" font-weight="800" text-anchor="middle">5</text>
        <text class="art-hand-accent" x="313" y="86" font-size="15" font-weight="800" text-anchor="middle">6</text>
        <text class="art-hand" x="40" y="150" font-size="11.5">프로그램: "1을 더해 다시 넣어라" (명령)</text>
        <text class="art-hand" x="40" y="172" font-size="11.5">수학: x = x + 1 → 0 = 1, 해가 없는 방정식</text>`);
    },
    'int-intro'() {
      const rows = [[2, '−6', ''], [1, '−3', ''], [0, '0', ''], [-1, '3', '?'], [-2, '6', '?']];
      const tr = rows.map((r, i) => { const y = 64 + i * 24, q = r[2]; return `<text class="art-hand" x="44" y="${y}" font-size="13">(−3) × ${r[0] < 0 ? '(' + String(r[0]).replace('-', '−') + ')' : r[0]}</text><text class="art-hand" x="122" y="${y}" font-size="13">=</text><text class="${q ? 'art-hand-accent' : 'art-hand'}" x="146" y="${y}" font-size="14" font-weight="800">${r[1]}${q ? ' ?' : ''}</text>`; }).join('');
      const arrows = [0, 1, 2, 3].map(i => `<path class="art-accent-line" d="M176 ${58 + i * 24} q12 12 0 24 M172 ${78 + i * 24} l4 4 5 -3" stroke-width="2"/>`).join('');
      const plus = [0, 1, 2, 3].map(i => `<text class="art-hand-accent" x="196" y="${74 + i * 24}" font-size="11" font-weight="800">+3</text>`).join('');
      const X = v => 238 + (v + 6) * 8.4;
      const dots = [-6, -3, 0, 3, 6].map((v, i) => `<circle class="${i > 2 ? 'art-accent-line' : 'art-hl'}" cx="${X(v)}" cy="150" r="4" stroke-width="2.4"/>`).join('');
      return SK(210, '(−3)에 2, 1, 0, −1, −2를 곱하면 −6, −3, 0, 3, 6. 곱하는 수가 1 줄 때마다 3씩 커지는 규칙을 이어 가면 음수 × 음수는 양수', `
        ${arrows}
        <path class="art-pen" d="M232 150 H352 M344 144 l8 6 -8 6" stroke-width="2"/>
        ${[-6, -3, 0, 3, 6].map(v => `<path class="art-pen" d="M${X(v)} 144 v12" stroke-width="1.8"/>`).join('')}
        ${dots}`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">음수 × 음수 = ?  규칙을 이어 가 보자</text>
        ${tr}${plus}
        ${[-6, -3, 0, 3, 6].map(v => `<text class="art-hand" x="${X(v)}" y="172" font-size="10.5" text-anchor="middle">${String(v).replace('-', '−')}</text>`).join('')}
        <text class="art-hand" x="292" y="130" font-size="10.5" text-anchor="middle">곱이 오른쪽으로 3칸씩</text>
        <text class="art-hand-accent" x="40" y="200" font-size="12.5" font-weight="800">→ (−3) × (−2) = 6 : 질서를 지키면 저절로 양수</text>`);
    },
    'int-p-mul'() {
      const X = b => 190 + b * 36, Y = v => 118 - v * 7;
      const pts = [-3, -2, -1, 0, 1, 2, 3].map(b => `<circle class="${b < 0 ? 'art-accent-line' : 'art-hl'}" cx="${X(b)}" cy="${Y(-3 * b)}" r="4" stroke-width="2.4"/>`).join('');
      const labs = [-2, -1, 1, 2].map(b => `<text class="${b < 0 ? 'art-hand-accent' : 'art-hand'}" x="${X(b) + 9}" y="${Y(-3 * b) + 4}" font-size="10.5">${String(-3 * b).replace('-', '−')}</text>`).join('');
      return SK(214, '(−3) × b를 b에 따라 찍으면 한 직선 위에 놓이고, b가 음수인 쪽에서는 곱이 양수가 된다', `
        <path class="art-pen" d="M56 118 H330 M190 196 V40" stroke-width="2"/>
        <path class="art-pen" d="M${X(-3.4)} ${Y(10.2)} L${X(3.4)} ${Y(-10.2)}" stroke-width="1.6" stroke-dasharray="5 5"/>
        ${pts}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">(−3) × b 를 찍어 보면 한 줄로</text>
        ${labs}
        <text class="art-hand" x="328" y="134" font-size="10.5" text-anchor="end">b</text>
        <text class="art-hand-accent" x="210" y="62" font-size="11" font-weight="800">← b가 음수면 곱은 양수</text>
        <text class="art-hand" x="44" y="186" font-size="11">b가 양수면 곱은 음수 →</text>`);
    },
    'int-p-sub'() {
      const X = v => 58 + (v + 4) * 26;
      return SK(200, '수직선에서 −2와 5 사이는 7칸이라 5 − (−2) = 7 = 5 + 2', `
        <path class="art-pen" d="M44 120 H328 M320 114 l8 6 -8 6" stroke-width="2"/>
        ${Array.from({ length: 11 }, (_, i) => i - 4).map(v => `<path class="art-pen" d="M${X(v)} 114 v12" stroke-width="1.6"/>`).join('')}
        <path class="art-accent-line" d="M${X(-2)} 96 H${X(5)} M${X(-2)} 90 v12 M${X(5)} 90 v12" stroke-width="2.6"/>
        <circle class="art-hl" cx="${X(-2)}" cy="120" r="5" stroke-width="2.4"/><circle class="art-hl" cx="${X(5)}" cy="120" r="5" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">빼기 = 얼마나 떨어져 있나(차이)</text>
        ${Array.from({ length: 11 }, (_, i) => i - 4).map(v => `<text class="art-hand" x="${X(v)}" y="142" font-size="10" text-anchor="middle">${String(v).replace('-', '−')}</text>`).join('')}
        <text class="art-hand-accent" x="${(X(-2) + X(5)) / 2}" y="84" font-size="13" font-weight="800" text-anchor="middle">7칸</text>
        <text class="art-hand" x="40" y="170" font-size="12.5">5 − (−2) = 7 = 5 + 2</text>
        <text class="art-hand" x="40" y="190" font-size="11">빚 2만 원을 없애 주기 = 2만 원을 주기</text>`);
    },
    'int-p-compare'() {
      const T = v => 100 - v * 12;
      const ticks = [2, 0, -2, -4].map(v => `<path class="art-pen" d="M150 ${T(v)} h10" stroke-width="1.6"/>`).join('');
      return SK(210, '온도계에서 영하 2도가 영하 5도보다 위에 있어 −2 > −5', `
        <path class="art-pen" d="M140 44 V168 a16 16 0 1 0 20 0 V44 a10 10 0 0 0 -20 0 z" stroke-width="2.4"/>
        <path class="art-bad-line" d="M150 ${T(-2)} V182" stroke-width="7"/>
        ${ticks}
        <path class="art-accent-line" d="M168 ${T(-2)} h44" stroke-width="2.4"/>
        <path class="art-pen" d="M168 ${T(-5)} h44" stroke-width="2" stroke-dasharray="4 4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">음수끼리는 어느 쪽이 클까?</text>
        ${[2, 0, -2, -4].map(v => `<text class="art-hand" x="134" y="${T(v) + 4}" font-size="10" text-anchor="end">${String(v).replace('-', '−')}</text>`).join('')}
        <text class="art-hand-accent" x="218" y="${T(-2) + 4}" font-size="12.5" font-weight="800">영하 2도 (−2)</text>
        <text class="art-hand" x="218" y="${T(-5) + 4}" font-size="12.5">영하 5도 (−5)</text>
        <text class="art-hand-accent" x="218" y="70" font-size="15" font-weight="800">−2 > −5</text>
        <text class="art-hand" x="218" y="88" font-size="10.5">위(수직선의 오른쪽)일수록 크다</text>`);
    },
    'int-p-rational'() {
      const X = v => 60 + (v + 2) * 56;
      const fr = [[-0.5, '−1/2'], [1 / 3, '1/3'], [2.5, '2.5']];
      return SK(190, '정수 눈금 사이사이에 −1/2, 1/3, 2.5 같은 유리수가 들어간다. 1 ÷ 3은 정수가 아니라 유리수 1/3', `
        <path class="art-pen" d="M44 110 H332 M324 104 l8 6 -8 6" stroke-width="2"/>
        ${[-2, -1, 0, 1, 2, 3, 4].map(v => `<path class="art-pen" d="M${X(v)} 102 v16" stroke-width="2"/>`).join('')}
        ${fr.map(f => `<circle class="art-accent-line" cx="${X(f[0])}" cy="110" r="4" stroke-width="2.6"/>`).join('')}`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">정수 사이의 빈자리 = 유리수</text>
        ${[-2, -1, 0, 1, 2, 3, 4].map(v => `<text class="art-hand" x="${X(v)}" y="136" font-size="11" text-anchor="middle">${String(v).replace('-', '−')}</text>`).join('')}
        ${fr.map(f => `<text class="art-hand-accent" x="${X(f[0])}" y="92" font-size="11.5" font-weight="800" text-anchor="middle">${f[1]}</text>`).join('')}
        <text class="art-hand" x="40" y="170" font-size="12">1 ÷ 3 = 1/3 : 나눗셈까지 하려면 유리수가 필요</text>`);
    },
    'int-f-elevator'() {
      const fl = ['3', '2', '1', 'B1', 'B2'];
      const btn = fl.map((f, i) => `<circle class="${f === 'B2' || f === '3' ? 'art-accent-line' : 'art-pen'}" cx="80" cy="${50 + i * 28}" r="11" stroke-width="2.2"/>`).join('');
      const steps = [0, 1, 2, 3].map(i => `<path class="art-hl" d="M108 ${158 - i * 28} q16 -14 0 -28" stroke-width="2.2"/>`).join('');
      return SK(200, '엘리베이터 버튼 3, 2, 1, B1, B2에는 0층이 없어 B2에서 3층까지 4층을 올라간다', `
        <rect class="art-pen" x="58" y="30" width="44" height="150" rx="8" stroke-width="2.4"/>
        ${btn}${steps}`, `
        <text class="art-hand" x="130" y="30" font-size="13.5">0층이 없는 엘리베이터</text>
        ${fl.map((f, i) => `<text class="art-hand" x="80" y="${54 + i * 28}" font-size="10" font-weight="800" text-anchor="middle">${f}</text>`).join('')}
        ${[1, 2, 3, 4].map((n, i) => `<text class="art-hand-accent" x="132" y="${148 - i * 28}" font-size="11" font-weight="800">${n}</text>`).join('')}
        <text class="art-hand" x="160" y="90" font-size="12">B2 → 3층</text>
        <text class="art-hand" x="160" y="110" font-size="12">수로는 −2 → 3, 차이 5</text>
        <text class="art-hand-accent" x="160" y="134" font-size="13" font-weight="800">실제로는 4층만 올라간다</text>
        <text class="art-hand" x="160" y="154" font-size="10.5">(0층이 빠져서 하나 적다)</text>`);
    },
    'int-f-ledger'() {
      const R = [['용돈', '20,000', 0], ['간식', '(8,000)', 1], ['책', '(15,000)', 1], ['남은 돈', '(3,000)', 1]];
      return SK(190, '가계부에서 지출과 모자란 돈을 빨간 글씨와 괄호로 적어 적자를 나타낸다', `
        <path class="art-pen" d="M60 50 H300 M60 74 H300 M60 98 H300 M60 122 H300 M60 152 H300 M200 40 V156" stroke-width="1.6"/>
        <path class="art-pen" d="M60 146 H300" stroke-width="1.6"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">장부의 빨간 글씨 = 적자(赤字)</text>
        ${R.map((r, i) => { const y = i < 3 ? 68 + i * 24 : 142; return `<text class="art-hand" x="70" y="${y}" font-size="12"${i === 3 ? ' font-weight="800"' : ''}>${r[0]}</text><text class="${r[2] ? 'art-hand-bad' : 'art-hand'}" x="290" y="${y}" font-size="12.5" font-weight="800" text-anchor="end">${r[1]}</text>`; }).join('')}
        <text class="art-hand" x="40" y="178" font-size="11">괄호 (3,000) = −3,000 : 3천 원 모자람</text>`);
    },
    'int-f-golf'() {
      const H = [[3, -1], [4, 0], [5, 1], [3, -1], [2, -2]];
      return SK(196, '파 4 홀에서 3, 4, 5, 3, 2타를 치면 −1, 0, +1, −1, −2로 기록하고 합계 −3이 좋은 성적', `
        <path class="art-pen" d="M50 64 H320 M50 96 H320 M50 128 H320 M110 48 V140" stroke-width="1.6"/>
        ${H.map((h, i) => `<path class="art-pen" d="M${150 + i * 34} 48 V140" stroke-width="1"/>`).join('')}
        <path class="art-pen" d="M330 150 V60 M330 60 l24 10 -24 10" stroke-width="2.2"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">골프: 낮을수록 잘한 것 (기준 파 4)</text>
        <text class="art-hand" x="58" y="86" font-size="11">타수</text>
        <text class="art-hand" x="58" y="118" font-size="11">기록</text>
        ${H.map((h, i) => `<text class="art-hand" x="${130 + i * 34}" y="86" font-size="12" text-anchor="middle">${h[0]}</text><text class="${h[1] < 0 ? 'art-hand-accent' : 'art-hand'}" x="${130 + i * 34}" y="118" font-size="12" font-weight="800" text-anchor="middle">${h[1] > 0 ? '+' + h[1] : String(h[1]).replace('-', '−')}</text>`).join('')}
        <text class="art-hand-accent" x="58" y="166" font-size="13" font-weight="800">합계 −3 → 기준보다 3타 적게, 잘했다!</text>`);
    },
    'int-h-rods'() {
      const rod = (x, y, red, vert) => `<path class="${red ? 'art-bad-line' : 'art-pen'}" d="M${x} ${y} ${vert ? 'v30' : 'h30'}" stroke-width="4"/>`;
      return SK(180, '붉은 산가지는 이익(양수), 검은 산가지는 손해(음수)를 나타내고 같은 수의 붉은 것과 검은 것은 서로 지운다', `
        ${[0, 1, 2].map(i => rod(60 + i * 12, 60, true, true)).join('')}
        ${[0, 1].map(i => rod(60 + i * 12, 120, false, true)).join('')}
        <path class="art-accent-line" d="M120 90 h40 M152 84 l8 6 -8 6" stroke-width="2.4"/>
        ${rod(196, 76, true, true)}
        <path class="art-pen" d="M56 116 l40 38 M96 116 l-40 38" stroke-width="1.4" opacity="0.5"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">구장산술의 산가지 계산</text>
        <text class="art-hand-bad" x="110" y="80" font-size="12" font-weight="800">붉은 3개 = +3</text>
        <text class="art-hand" x="110" y="140" font-size="12" font-weight="800">검은 2개 = −2</text>
        <text class="art-hand-accent" x="214" y="96" font-size="13" font-weight="800">= +1</text>
        <text class="art-hand" x="40" y="172" font-size="11">붉은 것과 검은 것이 짝지어 서로 지워진다</text>`);
    },
    'p-sign-change'() {
      const X = x => 44 + x * 72;
      const sl = [[0.4, '+3'], [1.2, '+1'], [2, '0'], [2.8, '−1'], [3.6, '−3']];
      const marks = sl.map((q, i) => { const m = [3, 1, 0, -1, -3][i]; const x = X(q[0]); return `<path class="${m === 0 ? 'art-accent-line' : 'art-pen'}" d="M${x - 16} ${(84 + m * 7).toFixed(1)} L${x + 16} ${(84 - m * 7).toFixed(1)}" stroke-width="${m === 0 ? 3.2 : 2.4}"/>`; }).join('');
      const labs = sl.map(q => `<text class="${q[1] === '0' ? 'art-hand-accent' : 'art-hand'}" x="${X(q[0])}" y="140" font-size="${q[1] === '0' ? 15 : 13}" font-weight="800" text-anchor="middle">${q[1]}</text>`).join('');
      return SK(200, '왼쪽에서 오른쪽으로 접선의 기울기가 +3, +1, 0, −1, −3으로 바뀌며 양수에서 음수로 넘어가는 사이에 반드시 0을 지난다', `
        ${marks}
        <path class="art-pen" d="M40 120 H330 M322 114 l8 6 -8 6" stroke-width="2"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">기울기가 + 에서 − 로 바뀌려면</text>
        <text class="art-hand" x="40" y="52" font-size="10.5">접선의 기울기</text>
        ${labs}
        <text class="art-hand" x="${X(0.8)}" y="164" font-size="11" text-anchor="middle">오르막</text>
        <text class="art-hand-accent" x="${X(2)}" y="164" font-size="11" font-weight="800" text-anchor="middle">꼭대기</text>
        <text class="art-hand" x="${X(3.2)}" y="164" font-size="11" text-anchor="middle">내리막</text>
        <text class="art-hand" x="40" y="190" font-size="12">사이 어딘가에서 반드시 0을 지난다</text>`);
    },
    'p-uses'() {
      const B = [[70, 66, '물가 상승률'], [290, 66, '인구 증가율'], [62, 140, '반응 속도'], [298, 140, '한계비용'], [180, 178, '인공지능 학습']];
      const lines = B.map(b => `<path class="art-pen" d="M180 104 L${b[0]} ${b[1] - 6}" stroke-width="1.6" stroke-dasharray="4 5"/>`).join('');
      const bub = B.map(b => `<ellipse class="art-pen" cx="${b[0]}" cy="${b[1] - 6}" rx="46" ry="15" stroke-width="2"/>`).join('');
      const txt = B.map(b => `<text class="art-hand" x="${b[0]}" y="${b[1] - 2}" font-size="11.5" text-anchor="middle">${b[2]}</text>`).join('');
      return SK(200, '가운데 "얼마나 빨리 변하나 = 미분"에서 물가 상승률, 인구 증가율, 반응 속도, 한계비용, 인공지능 학습으로 가지가 뻗은 생각 지도', `
        ${lines}${bub}<ellipse class="art-hl" cx="180" cy="102" rx="74" ry="20" stroke-width="2.6"/>`, `
        <text class="art-hand" x="40" y="26" font-size="13.5">"얼마나 빨리 변하나?" = 미분</text>
        <text class="art-hand-accent" x="180" y="107" font-size="13" font-weight="800" text-anchor="middle">변화의 빠르기</text>
        ${txt}`);
    },
    'f-gd-sk'() {
      const X = x => 60 + (x + 3) * 46, Y = y => 176 - y * 14;
      const f = x => 0.9 * x * x + 0.6;
      let c = ''; for (let i = 0; i <= 60; i++) { const x = -3 + i / 10; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
      const pts = []; let x = 2.7; for (let k = 0; k < 4; k++) { pts.push(x); x = x - 0.28 * 1.8 * x; }
      const arr = pts.slice(0, -1).map((p, i) => { const q = pts[i + 1]; if (Math.abs(X(p) - X(q)) < 14) return ''; return `<path class="art-accent-line" d="M${X(p).toFixed(1)} ${(Y(f(p)) - 12).toFixed(1)} Q${((X(p) + X(q)) / 2).toFixed(1)} ${(Math.min(Y(f(p)), Y(f(q))) - 12 - Math.abs(X(p) - X(q)) * 0.35).toFixed(1)} ${X(q).toFixed(1)} ${(Y(f(q)) - 12).toFixed(1)}" stroke-width="2.2"/>`; }).join('');
      const balls = pts.map((p, i) => `<circle class="art-hl" cx="${X(p).toFixed(1)}" cy="${Y(f(p)).toFixed(1)}" r="5" stroke-width="2.4" opacity="${(0.45 + i * 0.17).toFixed(2)}"/>`).join('');
      return SK(206, '오차 곡선 위 공이 기울기의 반대 방향으로 점점 짧게 뛰며 오차가 가장 작은 바닥으로 내려간다', `
        <path class="art-pen" d="M40 186 H340" stroke-width="2"/>
        <path class="art-pen" d="${c}" stroke-width="2.6"/>${arr}${balls}`, `
        <text class="art-hand" x="40" y="26" font-size="13.5">경사하강법: 내리막으로 한 걸음씩</text>
        <text class="art-hand" x="${X(2.7) + 10}" y="${(Y(f(2.7)) + 4).toFixed(1)}" font-size="11">출발</text>
        <text class="art-hand-accent" x="${X(0)}" y="200" font-size="12" font-weight="800" text-anchor="middle">오차가 가장 작은 곳</text>
        <text class="art-hand" x="40" y="46" font-size="10.5">기울기가 클수록 크게, 작을수록 작게 움직인다</text>`);
    },
    'p-zero-over-zero'() {
      const rows = [['0.1', '10.5'], ['0.01', '10.05'], ['0.001', '10.005']];
      const tr = rows.map((r, i) => `<text class="art-hand" x="62" y="${82 + i * 24}" font-size="12.5" text-anchor="middle">${r[0]}</text><text class="art-hand" x="128" y="${82 + i * 24}" font-size="12.5" text-anchor="middle">${r[1]}</text>`).join('');
      return SK(210, 'h를 0.1, 0.01, 0.001로 줄이면 평균 변화율이 10.5, 10.05, 10.005로 10에 다가가지만 h = 0을 바로 넣으면 0/0이 되어 계산할 수 없다', `
        <path class="art-pen" d="M38 64 H200 M92 46 V178" stroke-width="2"/>
        <path class="art-bad-line" d="M104 148 L152 164 M104 164 L152 148" stroke-width="2.4"/>
        <path class="art-accent-line" d="M230 112 h70 M292 104 l9 8 -9 8" stroke-width="2.6"/>
        <path class="art-hl" d="M222 64 h112 v32 h-112 z" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="30" font-size="13.5">h를 0에 바로 넣으면?</text>
        <text class="art-hand" x="250" y="30" font-size="11">f(x) = 5x²,  x = 1</text>
        <text class="art-hand" x="62" y="58" font-size="12" text-anchor="middle">h</text>
        <text class="art-hand" x="146" y="58" font-size="11" text-anchor="middle">(f(1+h) − f(1)) ÷ h</text>
        ${tr}
        <text class="art-hand" x="62" y="160" font-size="12.5" text-anchor="middle">0</text>
        <text class="art-hand-bad" x="128" y="160" font-size="14" font-weight="800" text-anchor="middle">0/0 ?!</text>
        <text class="art-hand" x="278" y="58" font-size="11" text-anchor="middle">먼저 식을 정리</text>
        <text class="art-hand-accent" x="278" y="86" font-size="16" font-weight="800" text-anchor="middle">10 + 5h</text>
        <text class="art-hand" x="265" y="132" font-size="11" text-anchor="middle">h → 0</text>
        <text class="art-hand-accent" x="320" y="118" font-size="17" font-weight="800" text-anchor="middle">10</text>
        <text class="art-hand" x="40" y="200" font-size="12">0으로 나누지 않고, 다가가는 값을 본다!</text>`);
    },
    'p-secant-sk'() {
      const X = x => 44 + x * 70, Y = y => 186 - y * 26;
      const f = x => x * x / 2 + 0.3;
      let c = ''; for (let i = 0; i <= 42; i++) { const x = i / 10; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
      const a = 1.2, fa = f(a);
      const ln = m => `M${X(0.1)} ${Y(fa + m * (0.1 - a)).toFixed(1)} L${X(4.2)} ${Y(fa + m * (4.2 - a)).toFixed(1)}`;
      const sec = [3.8, 2.8, 2.0].map((b, i) => `<path class="art-pen" d="${ln((f(b) - fa) / (b - a))}" stroke-width="1.7" opacity="${0.3 + i * 0.2}"/><circle class="art-pen" cx="${X(b).toFixed(1)}" cy="${Y(f(b)).toFixed(1)}" r="3.5" stroke-width="2" opacity="${0.35 + i * 0.2}"/>`).join('');
      return SK(210, '곡선 위 고정한 점으로 두 번째 점이 다가갈수록 할선이 접선에 겹쳐 간다', `
        <defs><clipPath id="psclip"><rect x="40" y="40" width="300" height="150"/></clipPath></defs>
        <path class="art-pen" d="M40 186 H340 M44 192 V40" stroke-width="2"/>
        <g clip-path="url(#psclip)">${sec}<path class="art-hl" d="${c}" stroke-width="3"/><path class="art-accent-line" d="${ln(a)}" stroke-width="3"/></g>`, `
        <circle class="art-dot" cx="${X(a)}" cy="${Y(fa).toFixed(1)}" r="5"/>
        <text class="art-hand" x="40" y="28" font-size="13.5">두 번째 점을 미끄러뜨리면…</text>
        <text class="art-hand" x="${X(a) - 8}" y="${(Y(fa) + 20).toFixed(1)}" font-size="11" text-anchor="end">고정한 점</text>
        <text class="art-hand" x="300" y="62" font-size="11">흐린 선: 할선</text>
        <text class="art-hand-accent" x="232" y="176" font-size="12.5" font-weight="800">진한 선: 접선 = 미분값</text>`);
    },
    'p-max-zero'() {
      const X = x => 48 + x * 64, Y = y => 180 - y * 30;
      const f = x => -(x - 2) * (x - 2) + 4.2;
      let c = ''; for (let i = 0; i <= 40; i++) { const x = i / 10; c += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
      const tan = (x, w) => { const m = -2 * (x - 2); return `M${X(x - w).toFixed(1)} ${Y(f(x) + m * -w).toFixed(1)} L${X(x + w).toFixed(1)} ${Y(f(x) + m * w).toFixed(1)}`; };
      return SK(210, '언덕 모양 곡선에서 꼭대기의 접선은 수평이라 기울기가 0이고, 왼쪽은 기울기가 양수, 오른쪽은 음수다', `
        <path class="art-pen" d="M40 180 H340" stroke-width="2"/>
        <path class="art-hl" d="${c}" stroke-width="3"/>
        <path class="art-pen" d="${tan(0.8, 0.45)}" stroke-width="2.4"/>
        <path class="art-pen" d="${tan(3.2, 0.45)}" stroke-width="2.4"/>
        <path class="art-accent-line" d="${tan(2, 0.7)}" stroke-width="3.2"/>`, `
        <circle class="art-dot" cx="${X(2)}" cy="${Y(f(2)).toFixed(1)}" r="5"/>
        <text class="art-hand" x="40" y="28" font-size="13.5">꼭대기에서는 접선이 수평</text>
        <text class="art-hand-accent" x="${X(2)}" y="${(Y(f(2)) - 14).toFixed(1)}" font-size="13" font-weight="800" text-anchor="middle">기울기 0</text>
        <text class="art-hand" x="${X(0.8) - 4}" y="${(Y(f(0.8)) - 16).toFixed(1)}" font-size="11.5" text-anchor="end">+ 오르막</text>
        <text class="art-hand" x="${X(3.2) + 6}" y="${(Y(f(3.2)) - 16).toFixed(1)}" font-size="11.5">− 내리막</text>
        <text class="art-hand" x="40" y="202" font-size="12">미분해서 0이 되는 곳 = 가장 큰 곳·가장 작은 곳 후보</text>`);
    },
    'f-priority'() {
      const ev = [[1666, '뉴턴: 유율법', '(발표는 안 함)', -1], [1684, '라이프니츠', '첫 미분 논문', 1], [1687, '뉴턴', '『프린키피아』', -1], [1712, '왕립학회 보고서', '(뉴턴이 주도)', 1]];
      const X = y => 52 + (y - 1660) * 4.9;
      const marks = ev.map(e => `<path class="art-pen" d="M${X(e[0]).toFixed(1)} 112 v${e[3] * 18}" stroke-width="2"/>`).join('');
      const labs = ev.map(e => { const y0 = e[3] < 0 ? 52 : 152; return `<text class="art-hand-accent" x="${X(e[0]).toFixed(1)}" y="${y0}" font-size="12" font-weight="800" text-anchor="middle">${e[0]}</text><text class="art-hand" x="${X(e[0]).toFixed(1)}" y="${y0 + 14}" font-size="10.5" text-anchor="middle">${e[1]}</text><text class="art-hand" x="${X(e[0]).toFixed(1)}" y="${y0 + 27}" font-size="9.5" text-anchor="middle">${e[2]}</text>`; }).join('');
      return SK(210, '연표: 1666 뉴턴 유율법(발표 안 함), 1684 라이프니츠 첫 미분 논문, 1687 뉴턴 프린키피아, 1712 왕립학회 보고서', `
        <path class="art-pen" d="M40 112 H336 M328 106 l8 6 -8 6" stroke-width="2.4"/>
        ${marks}
        <path class="art-accent-line" d="M262 70 l-8 14 h10 l-8 14" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">미분, 누가 먼저?</text>
        <text class="art-hand-accent" x="272" y="84" font-size="11" font-weight="800">다툼!</text>
        ${labs}
        <text class="art-hand" x="40" y="204" font-size="12">지금의 결론: 두 사람이 각자 따로 발명했다</text>`);
    },
    'f-notation'() {
      return SK(210, '뉴턴의 점 기호와 라이프니츠의 dy/dx 기호 비교, 연쇄법칙이 분수처럼 보이는 라이프니츠 기호', `
        <path class="art-pen" d="M180 44 V160" stroke-width="1.6" stroke-dasharray="4 5"/>
        <circle class="art-pen" cx="81" cy="80" r="2.4" stroke-width="2.4"/><circle class="art-pen" cx="125" cy="80" r="2.4" stroke-width="2.4"/>
        <path class="art-pen" d="M244 108 h28" stroke-width="2.2"/>
        <path class="art-accent-line" d="M302 70 l7 8 14 -18" stroke-width="3"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">좋은 기호는 생각을 돕는다</text>
        <text class="art-hand" x="100" y="58" font-size="12" text-anchor="middle">뉴턴</text>
        <text class="art-hand" x="80" y="104" font-size="24" text-anchor="middle">x</text>
        <text class="art-hand" x="124" y="104" font-size="24" text-anchor="middle">y</text>
        <text class="art-hand" x="100" y="138" font-size="10.5" text-anchor="middle">위에 점을 찍어 "변하는 빠르기"</text>
        <text class="art-hand" x="258" y="58" font-size="12" text-anchor="middle">라이프니츠</text>
        <text class="art-hand" x="258" y="100" font-size="20" text-anchor="middle">dy</text>
        <text class="art-hand" x="258" y="128" font-size="20" text-anchor="middle">dx</text>
        <text class="art-hand" x="258" y="152" font-size="10.5" text-anchor="middle">대륙에서 널리 쓰였다</text>
        <text class="art-hand-accent" x="40" y="186" font-size="12.5" font-weight="800">dy/dx = (dy/du) · (du/dx)</text>
        <text class="art-hand" x="40" y="203" font-size="10.5">분수처럼 약분되는 듯 보여 연쇄법칙을 떠올리기 쉽다</text>`);
    },
    'f-prime'() {
      const box = (x, t, n, acc) => `<text class="${acc ? 'art-hand-accent' : 'art-hand'}" x="${x}" y="100" font-size="17" font-weight="800" text-anchor="middle">${t}</text><text class="art-hand" x="${x}" y="126" font-size="11" text-anchor="middle">${n}</text>`;
      return SK(200, 'f(x) = x³에 프라임을 붙일 때마다 한 번 더 미분: f\'(x) = 3x², f\'\'(x) = 6x', `
        <path class="art-accent-line" d="M120 94 h26 M140 88 l7 6 -7 6 M238 94 h26 M258 88 l7 6 -7 6" stroke-width="2.4"/>`, `
        <text class="art-hand" x="40" y="28" font-size="13.5">프라임(′) 하나 = 한 번 미분</text>
        ${box(76, 'f(x) = x³', '원래 함수')}
        ${box(192, "f′(x) = 3x²", '기울기', true)}
        ${box(306, "f″(x) = 6x", '기울기의 기울기')}
        <text class="art-hand" x="40" y="176" font-size="11.5">라그랑주가 1797년 책에서 쓰며 퍼뜨린 표기</text>`);
    },
    // 출발 질문(미분) 확정 스타일: 공책 손그림 + 그래프(할선 → 접선) + 속도계 (s = 5t², 2초 순간 20 m/s)
    'instant-sketch-graph'() {
      const rules = Array.from({ length: 10 }, (_, i) => `<line class="art-rule" x1="0" y1="${24 + i * 20}" x2="360" y2="${24 + i * 20}" stroke-width="1"/>`).join('');
      const X = t => 48 + t * 46, Y = v => 190 - v * 2.15;
      let curve = ''; for (let i = 0; i <= 34; i++) { const t = i / 10; curve += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(5 * t * t).toFixed(1); }
      const a = 2, sa = 20;
      const seg = (m, t0, t1) => `M${X(t0).toFixed(1)} ${Y(sa + m * (t0 - a)).toFixed(1)} L${X(t1).toFixed(1)} ${Y(sa + m * (t1 - a)).toFixed(1)}`;
      const H = [{ h: 1, v: '25' }, { h: 0.5, v: '22.5' }, { h: 0.1, v: '20.5' }];
      const secs = H.map((q, i) => { const m = 20 + 5 * q.h, tq = a + q.h; return `<path class="art-pen" d="${seg(m, 1.25, 3.45)}" stroke-width="1.6" opacity="${0.3 + i * 0.18}"/><circle class="art-pen" cx="${X(tq).toFixed(1)}" cy="${Y(5 * tq * tq).toFixed(1)}" r="3" stroke-width="2" opacity="${0.35 + i * 0.2}"/>`; }).join('');
      const notes = H.map((q, i) => `<text class="art-hand" x="56" y="${70 + i * 18}" font-size="11.5">${q.h}초 동안 → ${q.v} m/s</text>`).join('');
      const px = X(a), py = Y(sa);
      const cx = 296, cy = 112, r = 42;
      const ang = v => Math.PI * (1 - v / 120), pt = (v, rr) => [cx + rr * Math.cos(ang(v)), cy - rr * Math.sin(ang(v))];
      const ticks = [0, 30, 60, 90, 120].map(v => { const [a1, b1] = pt(v, r - 3), [c1, d1] = pt(v, r - 12); return `<line class="art-pen" x1="${a1.toFixed(1)}" y1="${b1.toFixed(1)}" x2="${c1.toFixed(1)}" y2="${d1.toFixed(1)}" stroke-width="2.2"/>`; }).join('');
      const [nx, ny] = pt(72, r - 9);
      return `
      <svg class="fig art art-sketch" viewBox="0 0 360 224" role="img" aria-label="공책에 손으로 그린 그림: 거리-시간 곡선 s = 5t² 위 2초 지점에서 할선의 기울기 25, 22.5, 20.5 m/s가 접선의 기울기 20 m/s로 다가가고, 이 값이 속도계의 순간 속도 20 m/s(72 km/h)와 같다">
        <defs><filter id="skg" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></defs>
        <rect class="art-paper" x="0" y="0" width="360" height="224" rx="10"/>
        ${rules}
        <line class="art-margin" x1="30" y1="0" x2="30" y2="224" stroke-width="1.5"/>
        <g filter="url(#skg)" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path class="art-pen" d="M${X(0) - 6} 190 L${X(3.75)} 190" stroke-width="2.2"/>
          <path class="art-pen" d="M${X(0)} 196 L${X(0)} 50" stroke-width="2.2"/>
          <path class="art-pen" d="M${X(3.75) - 6} 186 L${X(3.75)} 190 L${X(3.75) - 6} 194 M${X(0) - 4} 56 L${X(0)} 50 L${X(0) + 4} 56" stroke-width="2"/>
          ${secs}
          <path class="art-hl" d="${curve}" stroke-width="3"/>
          <path class="art-accent-line" d="${seg(20, 1.05, 3.55)}" stroke-width="3"/>
          <path class="art-pen" d="M${px} ${py + 6} L${px} 190" stroke-width="1.2" stroke-dasharray="3 4"/>
          <circle class="art-hl" cx="${px}" cy="${py}" r="15" stroke-width="2.4"/>
          <path class="art-hl" d="M${px + 11} ${py + 11} L${px + 22} ${py + 22}" stroke-width="5"/>
          <path class="art-pen" d="M${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" stroke-width="3"/>
          ${ticks}
          <path class="art-accent-line" d="M${cx} ${cy} L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke-width="3.5"/>
        </g>
        <circle class="art-dot" cx="${px}" cy="${py}" r="4.5"/>
        <text class="art-hand" x="40" y="40" font-size="13.5">지금 이 순간의 속도 = ?</text>
        ${notes}
        <text class="art-hand-accent" x="56" y="128" font-size="13" font-weight="800">→ 순간 20 m/s !</text>
        <text class="art-hand" x="${X(3.4)}" y="${Y(5 * 3.4 * 3.4) - 8}" font-size="11" text-anchor="end">s = 5t²</text>
        <text class="art-hand" x="${px}" y="204" font-size="10.5" text-anchor="middle">2초</text>
        <text class="art-hand" x="${X(3.75)}" y="204" font-size="10" text-anchor="end">t (초)</text>
        <text class="art-hand" x="${X(0) + 6}" y="58" font-size="10">s (m)</text>
        <text class="art-hand-accent" x="240" y="104" font-size="20" font-weight="800" text-anchor="middle">≈</text>
        <text class="art-hand-accent" x="${cx}" y="${cy + 20}" font-size="15" font-weight="800" text-anchor="middle">20 m/s</text>
        <text class="art-hand" x="${cx}" y="${cy + 35}" font-size="11" text-anchor="middle">= 72 km/h</text>
        <text class="art-hand" x="${cx}" y="${cy - r - 8}" font-size="11" text-anchor="middle">속도계</text>
        <text class="art-hand" x="40" y="218" font-size="12">시간을 0에 한없이 가깝게 → 접선의 기울기 = 순간 속도!</text>
      </svg>`;
    },
    // 출발 질문(미분) 다른 스타일 ①: 3컷 만화 — 구간을 10배씩 확대해 들여다본다
    'instant-comic'() {
      const car = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><path class="art-car" d="M4 22 v-9 q0-5 6-6 l12-2 l9-9 h24 l10 10 l8 1 q6 1 6 7 v8 z"/><path class="art-glass" d="M29 6 l7-7 h10 v8 z M50 -1 h5 l7 8 h-12 z"/><circle class="art-wheel" cx="18" cy="23" r="7"/><circle class="art-wheel" cx="58" cy="23" r="7"/></g>`;
      const P = [{ n: '①', dt: '1초', v: '66', len: 54, z: '' }, { n: '②', dt: '0.1초', v: '60.6', len: 30, z: '10배 확대' }, { n: '③', dt: '0.01초', v: '60.06', len: 12, z: '100배 확대' }];
      const cells = P.map((c, i) => {
        const x0 = 6 + i * 118, w = 110, fx = x0 + 50, last = i === 2;
        return `<rect class="art-panel" x="${x0}" y="14" width="${w}" height="150" rx="12" stroke-width="2"/>
          <text class="art-ink" x="${x0 + 10}" y="34" font-size="12" font-weight="800">${c.n} ${c.dt} 동안</text>
          ${c.z ? `<text class="art-ink" x="${x0 + w - 8}" y="52" font-size="9.5" text-anchor="end" opacity="0.8">🔍 ${c.z}</text>` : ''}
          <line class="art-ground" x1="${x0 + 6}" y1="112" x2="${x0 + w - 6}" y2="112" stroke-width="2"/>
          ${car(x0 + 8, 92, 0.55)}
          <circle class="art-dot" cx="${fx - 8}" cy="108" r="3.5"/>
          <line class="${last ? 'art-tan' : 'art-sec'}" x1="${fx - 8}" y1="80" x2="${fx - 8 + c.len}" y2="80" stroke-width="${last ? 3 : 2.5}"/>
          <line class="${last ? 'art-tan' : 'art-sec'}" x1="${fx - 8}" y1="74" x2="${fx - 8}" y2="86" stroke-width="2"/>
          <line class="${last ? 'art-tan' : 'art-sec'}" x1="${fx - 8 + c.len}" y1="74" x2="${fx - 8 + c.len}" y2="86" stroke-width="2"/>
          <text class="art-ink" x="${x0 + w / 2}" y="132" font-size="9.5" text-anchor="middle">평균 속도</text>
          <text class="${last ? 'art-accent' : 'art-ink'}" x="${x0 + w / 2}" y="152" font-size="${last ? 17 : 16}" font-weight="900" text-anchor="middle">${c.v}<tspan font-size="10" font-weight="700"> km/h</tspan></text>
          ${i < 2 ? `<text class="art-accent" x="${x0 + w + 4}" y="94" font-size="14" font-weight="900" text-anchor="middle">›</text>` : ''}`;
      }).join('');
      return `
      <svg class="fig art" viewBox="0 0 360 196" role="img" aria-label="세 컷 그림: 1초, 0.1초, 0.01초로 구간을 줄이면 평균 속도가 66, 60.6, 60.06 km/h로 60에 다가간다">
        ${cells}
        <text class="art-accent" x="180" y="186" font-size="12.5" font-weight="800" text-anchor="middle">계속 줄이면 → 속도계의 순간 속도 60 km/h</text>
      </svg>`;
    },
    // 출발 질문(미분) 다른 스타일 ②: 그래프 — 할선이 접선으로 (s = 5t², 2초 순간)
    'instant-graph'() {
      const X = t => 36 + t * 92, Y = s => 172 - s * 3.3;
      let curve = ''; for (let i = 0; i <= 36; i++) { const t = i / 10; curve += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(5 * t * t).toFixed(1); }
      const a = 2, sa = 20;
      const ln = (m, cls, w, op) => `<line class="${cls}" x1="${X(0.9)}" y1="${Y(sa + m * (0.9 - a)).toFixed(1)}" x2="${X(3.55)}" y2="${Y(sa + m * (3.55 - a)).toFixed(1)}" stroke-width="${w}" opacity="${op}"/>`;
      const H = [{ h: 1, v: '25' }, { h: 0.5, v: '22.5' }, { h: 0.1, v: '20.5' }];
      const secs = H.map((q, i) => { const m = 20 + 5 * q.h, tq = a + q.h; return ln(m, 'art-sec', 2, 0.45 + i * 0.2) + `<circle class="art-ball" cx="${X(tq).toFixed(1)}" cy="${Y(5 * tq * tq).toFixed(1)}" r="4.5" opacity="${0.45 + i * 0.2}"/>`; }).join('');
      const tbl = H.map((q, i) => `<text class="art-ink" x="48" y="${56 + i * 17}" font-size="11">${q.h}초 동안 → ${q.v} m/s</text>`).join('');
      return `
      <svg class="fig art" viewBox="0 0 360 200" role="img" aria-label="거리-시간 그래프에서 두 점을 잇는 할선의 기울기 25, 22.5, 20.5 m/s가 접선의 기울기 20 m/s로 다가가는 그림">
        <defs><clipPath id="igclip"><rect x="36" y="8" width="300" height="164"/></clipPath></defs>
        <line class="art-ground" x1="36" y1="172" x2="344" y2="172" stroke-width="1.5"/>
        <line class="art-ground" x1="36" y1="180" x2="36" y2="8" stroke-width="1.5"/>
        <text class="art-ink" x="340" y="188" font-size="10" text-anchor="end">시간 t (초)</text>
        <text class="art-ink" x="42" y="18" font-size="10">거리 s (m)</text><text class="art-ink" x="300" y="30" font-size="11" font-weight="800" text-anchor="end">s = 5t²</text>
        <g clip-path="url(#igclip)">
          <path class="art-curve" d="${curve}" stroke-width="3" fill="none"/>
          ${secs}
          ${ln(20, 'art-tan', 3, 1)}
        </g>
        <line class="art-sec" x1="${X(a)}" y1="${Y(sa)}" x2="${X(a)}" y2="172" stroke-width="1" stroke-dasharray="3 4"/>
        <text class="art-ink" x="${X(a)}" y="186" font-size="10" text-anchor="middle">2초</text>
        <circle class="art-dot" cx="${X(a)}" cy="${Y(sa)}" r="6"/>
        <text class="art-ink" x="48" y="38" font-size="11" font-weight="800">평균 속도 (할선 기울기)</text>
        ${tbl}
        <text class="art-accent" x="48" y="112" font-size="12.5" font-weight="900">→ 순간 20 m/s</text>
        <text class="art-accent" x="48" y="127" font-size="10.5">(접선 기울기, 72 km/h)</text>
      </svg>`;
    },
    // 출발 질문(미분) 다른 스타일 ③: 공책 손그림 — 돋보기로 들여다본 "지금 이 순간"
    'instant-sketch'() {
      const lines = Array.from({ length: 9 }, (_, i) => `<line class="art-rule" x1="0" y1="${30 + i * 20}" x2="360" y2="${30 + i * 20}" stroke-width="1"/>`).join('');
      const cx = 290, cy = 92, r = 44;
      const ang = v => Math.PI * (1 - v / 120), pt = (v, rr) => [cx + rr * Math.cos(ang(v)), cy - rr * Math.sin(ang(v))];
      const ticks = [0, 30, 60, 90, 120].map(v => { const [a, b] = pt(v, r - 3), [c, d] = pt(v, r - 12); return `<line class="art-pen" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke-width="2.2"/>`; }).join('');
      const [nx, ny] = pt(60, r - 10);
      return `
      <svg class="fig art art-sketch" viewBox="0 0 360 210" role="img" aria-label="공책에 손으로 그린 그림: 돋보기로 아주 짧은 0.01초 구간을 보면 평균 속도 60.06 km/h가 속도계의 60 km/h와 거의 같다">
        <defs><filter id="skw" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
        <rect class="art-paper" x="0" y="0" width="360" height="210" rx="10"/>
        ${lines}
        <line class="art-margin" x1="26" y1="0" x2="26" y2="210" stroke-width="1.5"/>
        <g filter="url(#skw)" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <line class="art-pen" x1="38" y1="150" x2="210" y2="150" stroke-width="2.5"/>
          <path class="art-pen" d="M52 148 v-10 q0-5 6-6 l10-2 l8-9 h20 l9 10 l7 1 q5 1 5 6 v10" stroke-width="2.4"/>
          <circle class="art-pen" cx="66" cy="150" r="6" stroke-width="2.4"/><circle class="art-pen" cx="100" cy="150" r="6" stroke-width="2.4"/>
          <circle class="art-hl" cx="150" cy="104" r="40" stroke-width="3"/>
          <line class="art-hl" x1="178" y1="132" x2="200" y2="156" stroke-width="6"/>
          <line class="art-accent-line" x1="134" y1="104" x2="166" y2="104" stroke-width="3"/>
          <line class="art-accent-line" x1="134" y1="97" x2="134" y2="111" stroke-width="2.5"/>
          <line class="art-accent-line" x1="166" y1="97" x2="166" y2="111" stroke-width="2.5"/>
          <path class="art-pen" d="M${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" stroke-width="3"/>
          ${ticks}
          <line class="art-accent-line" x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke-width="3.5"/>
        </g>
        <text class="art-hand" x="150" y="90" font-size="12" text-anchor="middle">0.01초</text>
        <text class="art-hand" x="150" y="126" font-size="12" text-anchor="middle">60.06</text>
        <text class="art-hand-accent" x="227" y="86" font-size="20" font-weight="800" text-anchor="middle">≈</text>
        <text class="art-hand-accent" x="${cx}" y="${cy + 22}" font-size="15" font-weight="800" text-anchor="middle">60 km/h</text>
        <text class="art-hand" x="${cx}" y="${cy + 38}" font-size="11" text-anchor="middle">속도계</text>
        <text class="art-hand" x="40" y="44" font-size="13">지금 이 순간의 속도 = ?</text>
        <text class="art-hand" x="40" y="188" font-size="12.5">시간을 0에 한없이 가깝게 → 순간 속도!</text>
      </svg>`;
    },
    // 출발 질문(미분): 구간을 줄여 가면 평균 속도가 속도계의 순간 속도에 다가간다
    'speedometer-instant'() {
      const x0 = 96, road = 158;
      const spans = [{ x: 252, dt: '1초', v: '66', y: 104 }, { x: 150, dt: '0.1초', v: '60.6', y: 74 }, { x: 108, dt: '0.01초', v: '60.06', y: 44 }];
      const br = spans.map((b, i) => `
        <line class="${i === 2 ? 'art-tan' : 'art-sec'}" x1="${x0}" y1="${b.y}" x2="${b.x}" y2="${b.y}" stroke-width="${i === 2 ? 3 : 2}"/>
        <line class="${i === 2 ? 'art-tan' : 'art-sec'}" x1="${b.x}" y1="${b.y - 6}" x2="${b.x}" y2="${b.y + 6}" stroke-width="2"/>
        <line class="art-sec" x1="${b.x}" y1="${b.y + 6}" x2="${b.x}" y2="${road - 4}" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>
        <text class="${i === 2 ? 'art-accent' : 'art-ink'}" x="${x0 + 4}" y="${b.y - 9}" font-size="11.5"${i === 2 ? ' font-weight="800"' : ''}>${b.dt} 동안 평균 ${b.v} km/h</text>`).join('');
      // 속도계: 0~120 km/h 반원, 바늘은 60
      const cx = 306, cy = 92, r = 40;
      const ang = v => Math.PI * (1 - v / 120);
      const pt = (v, rr) => [cx + rr * Math.cos(ang(v)), cy - rr * Math.sin(ang(v))];
      const ticks = [0, 20, 40, 60, 80, 100, 120].map(v => { const [a, b] = pt(v, r - 2), [c, d] = pt(v, r - 9); return `<line class="art-ink-line" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke-width="2"/>`; }).join('');
      const [nx, ny] = pt(60, r - 8);
      return `
      <svg class="fig art" viewBox="0 0 360 200" role="img" aria-label="자동차가 지나는 구간을 1초, 0.1초, 0.01초로 줄이면 평균 속도가 66, 60.6, 60.06 km/h로 속도계의 60 km/h에 다가가는 그림">
        <line class="art-ground" x1="10" y1="${road + 16}" x2="262" y2="${road + 16}" stroke-width="2"/>
        <line class="art-sec" x1="14" y1="${road + 8}" x2="258" y2="${road + 8}" stroke-width="1.5" stroke-dasharray="10 8"/>
        <g transform="translate(${x0 - 62},${road - 22})">
          <path class="art-car" d="M4 22 v-9 q0-5 6-6 l12-2 l9-9 h24 l10 10 l8 1 q6 1 6 7 v8 z"/>
          <path class="art-glass" d="M29 6 l7-7 h10 v8 z M50 -1 h5 l7 8 h-12 z"/>
          <circle class="art-wheel" cx="18" cy="23" r="7"/><circle class="art-wheel" cx="58" cy="23" r="7"/>
        </g>
        <circle class="art-dot" cx="${x0}" cy="${road - 2}" r="5"/>
        <text class="art-ink" x="${x0}" y="${road + 34}" font-size="11" text-anchor="middle">지금 이 순간</text>
        ${br}
        <path class="art-gauge" d="M${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" stroke-width="5" fill="none"/>
        ${ticks}
        <line class="art-tan" x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke-width="3.5" stroke-linecap="round"/>
        <circle class="art-dot" cx="${cx}" cy="${cy}" r="5"/>
        <text class="art-ink" x="${cx - r}" y="${cy + 15}" font-size="10" text-anchor="middle">0</text>
        <text class="art-ink" x="${cx + r}" y="${cy + 15}" font-size="10" text-anchor="middle">120</text>
        <text class="art-accent" x="${cx}" y="${cy + 30}" font-size="13" font-weight="800" text-anchor="middle">60 km/h</text>
        <text class="art-ink" x="${cx}" y="${cy + 46}" font-size="11" text-anchor="middle">속도계 = 순간 속도</text>
        <text class="art-ink" x="${cx}" y="${cy - r - 10}" font-size="11" text-anchor="middle">속도계</text>
      </svg>`;
    },
    // 할선이 접선으로: 두 번째 점이 다가갈수록 직선이 접선에 가까워진다
    'secant-tangent'() {
      const X = x => 40 + x * 72, Y = y => 200 - y * 19;
      const f = x => x * x / 2 + 0.3;
      let curve = ''; for (let i = 0; i <= 40; i++) { const x = i / 10; curve += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
      const a = 1.2, fa = f(a);
      const line = (m, cls, op) => { const x0 = 0.1, x1 = 4; return `<line class="${cls}" x1="${X(x0)}" y1="${Y(fa + m * (x0 - a)).toFixed(1)}" x2="${X(x1)}" y2="${Y(fa + m * (x1 - a)).toFixed(1)}" stroke-width="2" opacity="${op}"/>`; };
      const secs = [3.6, 2.8, 2.1].map((b, i) => { const m = (f(b) - fa) / (b - a); return line(m, 'art-sec', 0.35 + i * 0.2) + `<circle class="art-ball" cx="${X(b).toFixed(1)}" cy="${Y(f(b)).toFixed(1)}" r="5" opacity="${0.35 + i * 0.2}"/>`; }).join('');
      return `
      <svg class="fig art" viewBox="0 0 360 230" role="img" aria-label="곡선 위 두 점을 잇는 할선이 점이 가까워질수록 접선에 다가가는 그림">
        <defs><clipPath id="stclip"><rect x="30" y="10" width="320" height="200"/></clipPath></defs>
        <line class="art-ground" x1="30" y1="200" x2="350" y2="200" stroke-width="1.5"/>
        <line class="art-ground" x1="40" y1="210" x2="40" y2="14" stroke-width="1.5"/>
        <g clip-path="url(#stclip)">
          <path class="art-curve" d="${curve}" stroke-width="3" fill="none"/>
          ${secs}
          ${line(a, 'art-tan', 1)}
        </g>
        <circle class="art-dot" cx="${X(a)}" cy="${Y(fa).toFixed(1)}" r="6"/>
        <text class="art-ink" x="${X(a) - 12}" y="${(Y(fa) - 12).toFixed(1)}" font-size="12" text-anchor="end">고정한 점</text>
        <text class="art-accent" x="52" y="30" font-size="13" font-weight="800">점이 다가갈수록 → 접선</text>
        <text class="art-ink" x="52" y="48" font-size="11">흐린 선: 할선 · 진한 선: 접선</text>
      </svg>`;
    },
    // 경사하강법: 기울기(미분값)의 반대 방향으로 조금씩 내려간다
    'gradient-descent'() {
      const X = x => 30 + (x + 3) * 50, Y = y => 196 - y * 15;
      const f = x => 0.9 * x * x + 0.6;
      let curve = ''; for (let i = 0; i <= 60; i++) { const x = -3 + i / 10; curve += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
      const pts = []; let x = 2.7; for (let k = 0; k < 4; k++) { pts.push(x); x = x - 0.28 * 1.8 * x; }
      const steps = pts.map((p, i) => {
        const nx = pts[i + 1];
        const arrow = nx === undefined ? '' : `<line class="art-tan" x1="${X(p).toFixed(1)}" y1="${(Y(f(p)) - 10).toFixed(1)}" x2="${X(nx).toFixed(1)}" y2="${(Y(f(nx)) - 10).toFixed(1)}" stroke-width="2" marker-end="url(#gdarrow)"/>`;
        return `<circle class="art-ball" cx="${X(p).toFixed(1)}" cy="${Y(f(p)).toFixed(1)}" r="6" opacity="${(0.4 + i * 0.12).toFixed(2)}"/>${arrow}`;
      }).join('');
      return `
      <svg class="fig art" viewBox="0 0 360 230" role="img" aria-label="공이 기울기의 반대 방향으로 조금씩 움직여 오차가 가장 작은 바닥으로 내려가는 그림">
        <defs><marker id="gdarrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path class="art-arrowhead" d="M0 0 L6 3 L0 6 z"/></marker></defs>
        <line class="art-ground" x1="20" y1="206" x2="350" y2="206" stroke-width="1.5"/>
        <path class="art-curve" d="${curve}" stroke-width="3" fill="none"/>
        ${steps}
        <text class="art-ink" x="${X(2.7) + 12}" y="${(Y(f(2.7)) + 4).toFixed(1)}" font-size="12">출발</text>
        <text class="art-accent" x="${X(0)}" y="222" font-size="12" font-weight="800" text-anchor="middle">오차가 가장 작은 곳</text>
        <text class="art-ink" x="26" y="26" font-size="11">세로: 오차 · 가로: 모델의 값</text>
        <text class="art-ink" x="26" y="42" font-size="11">기울기가 클수록 한 번에 많이 움직인다</text>
      </svg>`;
    },
    'galileo-ramp'() {
      // 빗면을 따라 1초마다 공의 위치: 누적 거리 0, 1, 4, 9, 16 (홀수 법칙 1:3:5:7)
      const ax = 34, ay = 78, bx = 330, by = 186;
      const L = 0.94;
      const pos = [0, 1, 4, 9, 16].map(d => ({ x: ax + (bx - ax) * L * d / 16, y: ay + (by - ay) * L * d / 16 }));
      const nx = -(by - ay), ny = (bx - ax); const nl = Math.hypot(nx, ny);
      const off = (p, k) => ({ x: p.x + nx / nl * k, y: p.y + ny / nl * k });
      const balls = pos.map((p, i) => {
        const c = off(p, -9);
        return `<circle class="art-ball" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="8" opacity="${(0.35 + i * 0.16).toFixed(2)}"/>
          ${i === 0 ? `<text class="art-ink" x="${(c.x - 12).toFixed(1)}" y="${(c.y - 12).toFixed(1)}" font-size="11" text-anchor="end">출발</text>`
            : `<text class="art-ink" x="${(c.x + (i === 1 ? 6 : 0)).toFixed(1)}" y="${(c.y - 16).toFixed(1)}" font-size="11" text-anchor="middle">${i}초</text>`}`;
      }).join('');
      const gaps = [1, 3, 5, 7].map((g, i) => {
        const m = { x: (pos[i].x + pos[i + 1].x) / 2, y: (pos[i].y + pos[i + 1].y) / 2 };
        const c = off(m, 16);
        return `<text class="art-accent" x="${c.x.toFixed(1)}" y="${(c.y + 4).toFixed(1)}" font-size="14" font-weight="800" text-anchor="middle">${g}</text>`;
      }).join('');
      return `
      <svg class="fig art" viewBox="0 0 360 230" role="img" aria-label="갈릴레이 빗면 실험: 공이 1초마다 1, 3, 5, 7 비율로 더 멀리 간다">
        <polygon class="art-wood" points="${ax - 14},${ay + 2} ${bx},${by} ${bx},${by + 10} ${ax - 14},${by + 10}"/>
        <line class="art-groove" x1="${ax - 10}" y1="${ay + 1}" x2="${bx}" y2="${by}" stroke-width="2.5"/>
        <line class="art-ground" x1="8" y1="${by + 10}" x2="352" y2="${by + 10}" stroke-width="2"/>
        ${balls}${gaps}
        <g transform="translate(250,24)">
          <path class="art-bucket" d="M0 0 h44 l-6 30 h-32 z"/>
          <path class="art-water" d="M5 8 h34 l-4.5 21 h-25 z" opacity="0.8"/>
          <path class="art-water" d="M22 30 C22 44 23 52 22 60" stroke-width="3" fill="none"/>
          <rect class="art-bucket" x="10" y="60" width="24" height="18" rx="3"/>
          <rect class="art-water" x="12" y="68" width="20" height="8" rx="2"/>
          <text class="art-ink" x="22" y="94" font-size="11" text-anchor="middle">물시계</text>
        </g>
        <text class="art-ink" x="180" y="222" font-size="12" text-anchor="middle">1초마다 더 가는 거리 → 1 : 3 : 5 : 7 (누적 1, 4, 9, 16)</text>
      </svg>`;
    }
  };

  // 막대 쪼개기: 넓이 = 이동거리 (적분의 원리)
  // v = 2 + t (m/s), 0~8초. 실제 이동거리 = 2×8 + ½×1×64 = 48 m
  function riemannHtml(k) {
    const n = Math.pow(2, k), T = 8, v = t => 2 + t;
    const X = t => 50 + t * 32, Y = vv => 196 - vv * 13;
    const w = T / n;
    let bars = '', sum = 0;
    for (let i = 0; i < n; i++) {
      const t = i * w, h = v(t);
      sum += h * w;
      bars += `<rect class="rb-bar" x="${X(t).toFixed(2)}" y="${Y(h).toFixed(2)}" width="${(w * 32).toFixed(2)}" height="${(h * 13).toFixed(2)}"/>`;
    }
    const exact = 48, gap = exact - sum;
    return `
      <svg class="fig" viewBox="0 0 360 236" role="img" aria-label="v-t 그래프 아래를 막대 ${n}개로 채운 그림">
        <polygon class="rb-area" points="${X(0)},${Y(0)} ${X(0)},${Y(v(0))} ${X(T)},${Y(v(T))} ${X(T)},${Y(0)}"/>
        ${bars}
        <line class="graph" x1="${X(0)}" y1="${Y(v(0))}" x2="${X(T)}" y2="${Y(v(T))}" stroke-width="2.5"/>
        <line class="axis" x1="${X(0)}" y1="206" x2="${X(0)}" y2="40" stroke-width="1.5"/>
        <line class="axis" x1="40" y1="${Y(0)}" x2="${X(T) + 24}" y2="${Y(0)}" stroke-width="1.5"/>
        <text class="axis-t" x="${X(0) - 8}" y="44" font-size="13" text-anchor="end">v</text>
        <text class="axis-t" x="${X(T) + 26}" y="${Y(0) + 16}" font-size="13">t</text>
        <text class="axis-t" x="${X(4)}" y="224" font-size="12" text-anchor="middle">0 ~ 8초, v = 2 + t</text>
      </svg>
      <div class="rb-stats">
        <div><b>${n}</b><span>막대 수</span></div>
        <div><b>${sum.toFixed(2)}</b><span>막대 넓이 합 (m)</span></div>
        <div><b>${gap.toFixed(2)}</b><span>실제 48 m와 차이</span></div>
      </div>`;
  }

  // 달리다 멈추는 차 애니메이션 (등가속도 운동 사회 적용)
  let animRAF = null;
  const AX = m => 16 + Math.min(m, 60) * 6;            // 위쪽 도로: 0~60 m
  const GT = t => 40 + t * 66, GV = kmh => 196 - kmh * 0.8;  // 아래쪽 그래프: 0~5초, 0~80 km/h
  function animHtml() {
    const A = UNIT.application;
    let ticks = '';
    for (let m = 0; m <= 60; m += 10) ticks += `<text class="s-tick" x="${AX(m)}" y="104" font-size="11" text-anchor="middle">${m}m</text>`;
    let gt = '';
    for (let t = 0; t <= 5; t++) gt += `<text class="s-tick" x="${GT(t)}" y="210" font-size="11" text-anchor="middle">${t}s</text>`;
    return `
      <svg viewBox="0 0 400 216" role="img" aria-label="차가 달리다 멈추는 장면과 속도-시간 그래프">
        <rect class="an-road" x="8" y="50" width="388" height="38" rx="6"/>
        <line class="an-lane" x1="8" x2="396" y1="69" y2="69" stroke-width="2" stroke-dasharray="10 8"/>
        ${ticks}
        <g class="an-child" transform="translate(${AX(A.childAt)},40)">
          <circle cx="0" cy="0" r="5"/><rect x="-4" y="6" width="8" height="12" rx="3"/>
        </g>
        <line class="s-child" x1="${AX(A.childAt)}" x2="${AX(A.childAt)}" y1="58" y2="88" stroke-width="2" stroke-dasharray="4 3"/>
        <text class="s-child-t" x="${AX(A.childAt) + 9}" y="38" font-size="11" font-weight="700">아이</text>
        <g id="animCar" transform="translate(${AX(0) - 30},58)">
          <rect class="an-car" x="0" y="8" width="30" height="11" rx="4"/>
          <path class="an-car" d="M6 8 L10 1 H21 L26 8 Z"/>
          <path class="an-glass" d="M11 7 L13 3 H20 L23 7 Z"/>
          <circle class="an-wheel" cx="8" cy="20" r="4"/><circle class="an-wheel" cx="23" cy="20" r="4"/>
        </g>
        <line class="s-axis" x1="${GT(0)}" x2="${GT(5)}" y1="${GV(0)}" y2="${GV(0)}" stroke-width="1.5"/>
        <line class="s-axis" x1="${GT(0)}" x2="${GT(0)}" y1="${GV(0)}" y2="124" stroke-width="1.5"/>
        <text class="s-tick" x="${GT(0) - 6}" y="130" font-size="11" text-anchor="end">속도</text>
        ${gt}
        <path id="animPath" class="an-vt" d="" stroke-width="2.5" fill="none"/>
        <text id="animInfo" class="art-ink" x="392" y="130" font-size="12" text-anchor="end"></text>
      </svg>
      <div class="row" style="justify-content:space-between;margin-top:6px">
        <div id="animMsg" class="result" style="visibility:hidden"></div>
        <button class="btn small" data-act="anim-play">▶ 실제로 달려 보기</button>
      </div>`;
  }
  function animStop() { if (animRAF) cancelAnimationFrame(animRAF); animRAF = null; }
  function animPlay() {
    animStop();
    const A = UNIT.application, kmh = S.sim.speed || 30;
    const v0 = kmh / 3.6, tr = A.reaction, a = A.decel, tb = v0 / a, T = tr + tb;
    const car = document.getElementById('animCar'), path = document.getElementById('animPath');
    const info = document.getElementById('animInfo'), msg = document.getElementById('animMsg');
    if (!car) return;
    msg.style.visibility = 'hidden';
    let d = '', passed = false;
    const at = t => {
      const x = t <= tr ? v0 * t : v0 * tr + v0 * (t - tr) - 0.5 * a * (t - tr) * (t - tr);
      const v = t <= tr ? v0 : Math.max(0, v0 - a * (t - tr));
      return { x, v };
    };
    const draw = t => {
      const p = at(t);
      car.setAttribute('transform', `translate(${(AX(p.x) - 30).toFixed(1)},58)`);
      d += `${d ? 'L' : 'M'}${GT(Math.min(t, 5)).toFixed(1)} ${GV(p.v * 3.6).toFixed(1)} `;
      path.setAttribute('d', d);
      info.textContent = `${t.toFixed(1)}초 · ${(p.v * 3.6).toFixed(0)} km/h · ${p.x.toFixed(1)} m · ${t < tr ? '반응 중' : p.v > 0 ? '제동 중' : '정지'}`;
      if (p.x > A.childAt && p.v > 0) passed = true;
      return p;
    };
    const finish = () => {
      const p = draw(T);
      const ok = !passed && p.x <= A.childAt;
      msg.className = 'result ' + (ok ? 'ok' : 'ng');
      msg.textContent = ok ? `${p.x.toFixed(1)} m에서 멈췄습니다` : `${p.x.toFixed(1)} m가 필요합니다 — 아이 앞에서 멈추지 못했습니다`;
      msg.style.visibility = 'visible';
      animRAF = null;
    };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { for (let t = 0; t < T; t += 0.05) draw(t); finish(); return; }
    const t0 = performance.now();
    const step = now => {
      const t = (now - t0) / 1000;
      if (t >= T) { finish(); return; }
      draw(t);
      animRAF = requestAnimationFrame(step);
    };
    animRAF = requestAnimationFrame(step);
  }

  // ---------- 화면: 유도 ----------
  function vtFigure() {
    return `
    <svg class="fig" viewBox="0 0 360 230" role="img" aria-label="v-t 그래프: 직사각형과 삼각형 넓이">
      <rect class="rect" x="50" y="130" width="250" height="60" stroke-width="1"/>
      <polygon class="tri" points="50,130 300,50 300,130" stroke-width="1"/>
      <line class="graph" x1="50" y1="130" x2="300" y2="50" stroke-width="2.5"/>
      <line class="axis" x1="50" y1="200" x2="50" y2="20" stroke-width="1.5"/>
      <line class="axis" x1="40" y1="190" x2="330" y2="190" stroke-width="1.5"/>
      <text class="axis-t" x="40" y="22" font-size="14" text-anchor="end">v</text>
      <text class="axis-t" x="335" y="205" font-size="14">t</text>
      <text class="rect-t" x="44" y="135" font-size="13" text-anchor="end">v₀</text>
      <text class="rect-t" x="175" y="166" font-size="14" text-anchor="middle" font-weight="700">v₀ × t</text>
      <text class="tri-t" x="240" y="118" font-size="14" text-anchor="middle" font-weight="700">½ × t × at</text>
      <line class="tri-l" x1="312" y1="52" x2="312" y2="128" stroke-width="1"/>
      <text class="tri-t" x="318" y="95" font-size="13">at</text>
      <text class="axis-t" x="175" y="214" font-size="13" text-anchor="middle">시간 t</text>
    </svg>`;
  }

  function renderStep(step, i) {
    const n = i + 1;
    const pending = step.blank && !S.blanks[n];
    const blankState = S['blank_' + n] || {};
    let body = `<p>${esc(step.text)}</p>`;
    if (step.figure === 'vt') body += vtFigure();
    else if (step.svg) body += step.svg;
    body += needChips(step.needs);
    if (pending) {
      body += `<div class="options">` + step.blank.options.map((o, k) => {
        const cls = blankState.wrong && blankState.wrong.includes(k) ? 'wrong' : '';
        return `<button class="option ${cls}" data-act="blank" data-step="${n}" data-k="${k}">${K(o)}</button>`;
      }).join('') + `</div>`;
      if (blankState.wrong && blankState.wrong.length) {
        body += `<div class="feedback bad">${esc(step.blank.wrong)}</div>`;
      }
    } else {
      body += `<div class="formula">${K(step.tex, true)}</div>`;
      if (step.interactive === 'riemann') {
        const k = S.riemannK == null ? 0 : S.riemannK;
        body += `<div class="try-box"><div class="try-label">직접 해 보기 — 막대를 잘게 쪼개면?</div>
          <div id="riemannOut">${riemannHtml(k)}</div>
          <input type="range" id="riemannRange" min="0" max="6" step="1" value="${k}" aria-label="막대 수">
          <p class="muted" style="margin:6px 0 0">막대가 많아질수록 넓이 합이 실제 이동거리 48 m에 다가간다. 막대를 한없이 가늘게 하는 것, 그것이 적분이다.</p></div>`;
      }
      if (step.graph) body += graphFig(step.graph, 'd' + i);
      if (step.ex) body += `<div class="ex-box"><div class="ex-label">예를 들어</div><p>${esc(step.ex)}</p>${step.exTex ? `<div class="formula">${K(step.exTex, true)}</div>` : ''}</div>`;
      if (step.detail) body += `<details class="why"><summary>더 자세히</summary><p>${esc(step.detail)}</p></details>`;
      body += `<details class="why"><summary>왜 이렇게 하지?</summary><p>${esc(step.why)}</p></details>`;
      if (step.history) body += `<div class="history-note"><b>역사 메모</b> ${esc(step.history)}</div>`;
    }
    const target = S.target === n ? ' target' : '';
    return `
      <section class="card step${target}" id="step-${n}">
        <div class="step-head"><h2><span class="num">${n}</span>${esc(step.title)}</h2>${ttsBtn('step-' + n)}</div>
        ${body}
      </section>`;
  }

  function renderDerive() {
    const steps = UNIT.derivation;
    let html = `<div class="eyebrow" style="margin-bottom:8px">유도 — 공식을 직접 만들어 보자</div>`;
    for (let i = 0; i < S.revealed; i++) html += renderStep(steps[i], i);
    const last = steps[S.revealed - 1];
    const lastPending = last.blank && !S.blanks[S.revealed];

    if (S.returnTo) {
      html += `<div class="actions row"><button class="btn" data-act="return">${S.returnTo === 'apply' ? '적용 문제로' : '문제로'} 돌아가기</button></div>`;
    } else if (lastPending && locked()) {
      html += `<p class="muted">빈칸을 채우면 다음 단계로 넘어갑니다.</p>`;
    } else if (S.revealed < steps.length) {
      html += `<div class="actions row"><button class="btn" data-act="next-step">${lastPending ? '빈칸은 나중에, 다음 단계' : '다음 단계'}</button>${!locked() ? `<button class="btn ghost" data-act="reveal-all">모든 단계 펼치기</button>` : ''}</div>`;
    } else {
      html += `<div class="card"><div class="insight">${esc(UNIT.insight)}</div>
        <div class="actions"><button class="btn" data-act="to-examples">${(UNIT.examples || []).length ? '예제로 감 잡기' : '문제 풀러 가기'}</button></div></div>`;
      if (UNIT.lab && window.MathExpr) html += `<section class="card lab" id="labBox">${labInner()}</section>`;
    }
    return html;
  }

  // ---------- 문제 공통 ----------
  function problemCard(p, ps, opts) {
    const disabled = ps.solved ? 'disabled' : '';
    let fb = '';
    if (ps.solved && !ps.showSolution) {
      fb = `<div class="feedback good">정답입니다. ${esc(p.solution)}</div>`;
    } else if (ps.showSolution) {
      fb = `<div class="feedback info"><b>풀이</b> ${esc(p.solution)}</div>`;
    } else if (ps.tries > 0) {
      fb = `<div class="feedback bad">아직 아닙니다 (${ps.tries}번째 시도). 다시 생각해 보거나, 막힌 부분을 유도에서 확인해 보세요.
        <div class="row" style="margin-top:8px">
          <button class="btn small ghost" data-act="review" data-step="${p.step}">유도 ${p.step}단계 다시 보기</button>
          ${ps.tries >= 2 ? `<button class="btn small ghost" data-act="solution" data-scope="${opts.scope}">풀이 보기</button>` : ''}
        </div>
        ${needChips(p.needs || (UNIT.derivation[p.step - 1] || {}).needs)}</div>`;
    }
    const hints = p.hints.slice(0, ps.hints).map(h => `<li>${esc(h)}</li>`).join('');
    const hintBtn = !ps.solved && ps.hints < p.hints.length
      ? `<button class="btn small ghost" data-act="hint" data-scope="${opts.scope}">힌트 ${ps.hints + 1}/${p.hints.length}</button>` : '';
    const passage = p.passage ? `<div class="passage"><div class="ps-label">지문</div>${p.passage.split('\n').filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}${p.table ? tableHtml(p.table) : ''}</div>` : (p.table ? tableHtml(p.table) : '');
    const gfig = p.graph && (ps.solved || ps.showSolution) ? graphFig(p.graph, 'p' + opts.scope + (p.text || '').length) : '';
    const partTag = p.part ? `<span class="part-tag">소문항 ${esc(p.part)}</span>` : '';
    const answerUi = p.choices
      ? `<div class="choices">${p.choices.map((c, k) => {
          const cls = ps.solved && k === p.answer ? 'right' : (!ps.solved && ps.tries > 0 && String(k) === String(ps.last)) ? 'wrong' : '';
          return `<button class="choice ${cls}" data-act="choose" data-k="${k}" data-scope="${opts.scope}" ${disabled}>${esc(c)}</button>`;
        }).join('')}</div>`
      : `<div class="answer-row">
        <button class="btn small ghost sign-btn" data-act="neg" aria-label="부호 바꾸기 (음수 입력)" ${disabled}>±</button>
        <input id="ans" inputmode="decimal" autocomplete="off" placeholder="답 입력" value="${esc(ps.last)}" ${disabled}>
        <span class="unit">${esc(p.unit)}</span>
        <button class="btn" data-act="check" data-scope="${opts.scope}" ${disabled}>확인</button>
      </div>`;
    return `
      ${passage}
      <p class="${p.passage ? 'ps-q' : ''}">${partTag}${esc(p.text)}</p>
      ${answerUi}
      ${hints ? `<ol class="hints">${hints}</ol>` : ''}
      <div class="row" style="margin-top:10px">${hintBtn}</div>
      ${fb}${gfig}`;
  }
  function tableHtml(t) {
    return `<div class="ptable-wrap"><table class="ptable"><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function scopeState(scope) { return scope === 'drill' ? D.st : scope === 'app' ? S.app : S.problems[S.pIdx]; }
  function scopeProblem(scope) { return scope === 'drill' ? D.cur : scope === 'app' ? UNIT.application.problem : UNIT.problems[S.pIdx]; }

  // ---------- 화면: 문제 ----------
  function renderProblems() {
    const p = UNIT.problems[S.pIdx];
    const ps = S.problems[S.pIdx];
    const isLast = S.pIdx === UNIT.problems.length - 1;
    const dots = UNIT.problems.map((q, i) => {
      const st = S.problems[i];
      const c = (i === S.pIdx ? 'now' : st.solved ? (st.firstTry ? 'ok' : 'late') : '') + (q.level === 4 ? ' adv' : '');
      return locked() ? `<span class="${c}"></span>` : `<button class="${c}" data-act="goto-p" data-i="${i}" aria-label="문제 ${i + 1}"></button>`;
    }).join('');
    return `
      <section class="card">
        <div class="eyebrow">문제 ${S.pIdx + 1} / ${UNIT.problems.length}<span class="level-tag lv${p.level}">${LEVEL_NAME[p.level]}</span></div>
        <div class="dots dots-line">${dots}</div>
        ${problemCard(p, ps, { scope: 'p' })}
        <div class="actions row">
          ${S.pIdx > 0 ? `<button class="btn ghost" data-act="prev-p">이전</button>` : ''}
          ${ps.solved || ps.showSolution || !locked() ? `<button class="btn ${ps.solved || ps.showSolution ? '' : 'ghost'}" data-act="next-p">${isLast ? '사회 적용으로' : (ps.solved || ps.showSolution ? '다음 문제' : '건너뛰기')}</button>` : ''}
          ${(ps.solved || ps.showSolution) && p.gen ? `<button class="btn ghost" data-act="similar">비슷한 문제 더 풀기</button>` : ''}
        </div>
      </section>`;
  }

  // ---------- 화면: 예제 (풀이가 있는 본보기 문제) ----------
  function renderExamples() {
    const ex = UNIT.examples || [];
    const cards = ex.map((e, i) => {
      const open = S.exOpen && S.exOpen[i];
      const shown = open ? e.steps.length : 0;
      return `
      <section class="card example">
        <div class="row" style="justify-content:space-between"><div class="eyebrow">예제 ${i + 1}${e.tag ? ` · ${esc(e.tag)}` : ''}</div>${ttsBtn('ex-' + i)}</div>
        <h2>${esc(e.title)}</h2>
        <p>${esc(e.problem)}</p>
        ${e.tex ? `<div class="formula">${K(e.tex, true)}</div>` : ''}
        ${shown ? `<ol class="ex-steps">${e.steps.map(st => `<li><p>${esc(st.text)}</p>${st.tex ? `<div class="formula">${K(st.tex, true)}</div>` : ''}</li>`).join('')}</ol>
          ${e.graph ? graphFig(e.graph, 'e' + i) : ''}
          <div class="ex-answer"><b>답</b> ${esc(e.answer)}</div>
          ${e.tip ? `<div class="history-note"><b>포인트</b> ${esc(e.tip)}</div>` : ''}`
        : `<div class="actions"><button class="btn ghost" data-act="ex-open" data-i="${i}">먼저 풀어 보고 풀이 보기</button></div>`}
      </section>`;
    }).join('');
    return `
      <div class="eyebrow" style="margin-bottom:8px">예제 — 풀이를 따라가며 감 잡기</div>
      ${ex.length ? cards : '<section class="card"><p class="muted" style="margin:0">이 단원의 예제는 준비 중입니다.</p></section>'}
      <div class="actions row">${ex.length ? `<button class="btn ghost" data-act="ex-all">풀이 모두 펼치기</button>` : ''}<button class="btn" data-act="to-problems">문제 풀러 가기 (${UNIT.problems.length}문제)</button></div>`;
  }

  // ---------- 화면: 사회 적용 ----------
  // 시뮬레이터는 단원의 application.sim 이름으로 고른다. 슬라이더 하나 + 그림 + 결과 문장.
  const SIMS = {
    stopping: {
      key: 'speed', label: '속도를 바꿔 보세요', unit: 'km/h', min: 10, max: 80, step: 5, def: 30,
      out(kmh) {
        const A = UNIT.application;
        const v = kmh / 3.6, r = v * A.reaction, b = v * v / (2 * A.decel), total = r + b;
        const maxM = 60, x0 = 16, pxm = 6;
        const X = m => x0 + Math.min(m, maxM) * pxm;
        let ticks = '';
        for (let m = 0; m <= maxM; m += 10) {
          ticks += `<line class="s-axis" x1="${X(m)}" x2="${X(m)}" y1="96" y2="102"/><text class="s-tick" x="${X(m)}" y="118" font-size="12" text-anchor="middle">${m}m</text>`;
        }
        const over = total > maxM ? `<text class="s-over" x="${X(maxM) - 4}" y="62" font-size="12" text-anchor="end">→ ${total.toFixed(1)} m</text>` : '';
        const ok = total <= A.childAt;
        return `
          <svg viewBox="0 0 400 130" role="img" aria-label="정지거리 막대">
            <line class="s-axis" x1="${x0}" x2="${X(maxM)}" y1="96" y2="96" stroke-width="1.5"/>
            ${ticks}
            <rect class="s-react" x="${X(0)}" y="40" width="${X(r) - X(0)}" height="28" rx="6"/>
            <rect class="s-brake" x="${X(r)}" y="40" width="${Math.max(0, X(total) - X(r))}" height="28" rx="6"/>
            <line class="s-child" x1="${X(A.childAt)}" x2="${X(A.childAt)}" y1="18" y2="96" stroke-width="2" stroke-dasharray="5 4"/>
            <text class="s-child-t" x="${X(A.childAt) + 6}" y="28" font-size="13" font-weight="700">아이 (${A.childAt} m)</text>
            ${over}
          </svg>
          <div class="legend"><span><i style="background:var(--sim-react)"></i>반응거리</span><span><i style="background:var(--sim-brake)"></i>제동거리</span></div>
          <p class="muted" style="margin:8px 0 0">반응거리 ${r.toFixed(1)} m + 제동거리 ${b.toFixed(1)} m = 정지거리 <b>${total.toFixed(1)} m</b></p>
          <div class="result ${ok ? 'ok' : 'ng'}">${ok ? '아이 앞에서 멈춥니다.' : '아이 앞에서 멈추지 못합니다.'}</div>`;
      }
    },
    revenue: {
      key: 'price', label: '한 그릇 가격을 바꿔 보세요', unit: '천원', min: 1, max: 9.5, step: 0.5, def: 5,
      out(p) {
        const cost = UNIT.application.cost;
        const R = x => x * (100 - 10 * x);
        const X = x => 36 + x * 34, Y = r => 180 - r * 0.6;
        let curve = '', good = '';
        for (let x = 0; x <= 10.0001; x += 0.125) curve += `${x === 0 ? 'M' : 'L'}${X(x).toFixed(1)} ${Y(R(x)).toFixed(1)} `;
        for (let x = 3; x <= 7.0001; x += 0.125) good += `${x === 3 ? 'M' : 'L'}${X(x).toFixed(1)} ${Y(R(x)).toFixed(1)} `;
        let ticks = '';
        for (let x = 0; x <= 10; x += 2) ticks += `<line class="s-axis" x1="${X(x)}" x2="${X(x)}" y1="180" y2="186"/><text class="s-tick" x="${X(x)}" y="200" font-size="12" text-anchor="middle">${x}천원</text>`;
        const sold = 100 - 10 * p, rev = R(p), profit = rev - cost;
        return `
          <svg viewBox="0 0 400 210" role="img" aria-label="가격에 따른 매출 포물선과 비용선">
            <line class="s-axis" x1="${X(0)}" x2="${X(10)}" y1="180" y2="180" stroke-width="1.5"/>
            ${ticks}
            <line class="s-cost" x1="${X(0)}" x2="${X(10)}" y1="${Y(cost)}" y2="${Y(cost)}" stroke-width="1.5" stroke-dasharray="5 4"/>
            <text class="s-child-t" x="${X(10)}" y="${Y(cost) - 6}" font-size="12" text-anchor="end" font-weight="700">비용 ${cost / 10}만원</text>
            <path class="s-curve" d="${curve}" stroke-width="2.5" fill="none"/>
            <path class="s-good" d="${good}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <line class="s-axis" x1="${X(p)}" x2="${X(p)}" y1="${Y(rev)}" y2="180" stroke-dasharray="3 3"/>
            <circle class="s-dot" cx="${X(p)}" cy="${Y(rev)}" r="7"/>
            <text class="s-tick" x="${X(5)}" y="${Y(250) - 10}" font-size="12" text-anchor="middle">최고 매출 (5천원)</text>
          </svg>
          <div class="legend"><span><i style="background:var(--good)"></i>이익 구간 (3~7천원)</span><span><i style="background:var(--bad)"></i>하루 비용</span></div>
          <p class="muted" style="margin:8px 0 0">하루 ${sold}그릇 × ${p}천원 = 매출 <b>${(rev / 10).toFixed(1)}만원</b></p>
          <div class="result ${profit >= 0 ? 'ok' : 'ng'}">${profit >= 0 ? `이익 ${(profit / 10).toFixed(1)}만원` : `손해 ${(-profit / 10).toFixed(1)}만원`}</div>`;
      }
    }
  };
  function simDef() {
    const A = UNIT.application;
    if (A.sim === 'plot' && A.plot) return Object.assign({ key: 'x' }, A.plot, { out: v => plotOut(A.plot, v) });
    return SIMS[A.sim] || null;
  }
  function simValue(def) {
    S.sim = S.sim || {};
    if (S.sim[def.key] == null) S.sim[def.key] = (def.key === 'speed' && S.speed) ? S.speed : def.def;
    return S.sim[def.key];
  }

  function renderApply() {
    const A = UNIT.application;
    const def = simDef();
    const v = def ? simValue(def) : null;
    return `
      <section class="card">
        <div class="eyebrow">사회 적용</div>
        <h1>${esc(A.title)}</h1>
        <p>${esc(A.story)}</p>
        ${A.tex ? `<div class="formula">${K(A.tex, true)}</div>` : ''}
        <p class="muted">${esc(A.assumption)}</p>
      </section>
      ${def ? `<section class="card sim">
        <label for="simRange">${esc(def.label)}</label>
        <div class="speed"><span id="simVal">${v}</span> <small>${esc(def.unit)}</small></div>
        <input type="range" id="simRange" min="${def.min}" max="${def.max}" step="${def.step}" value="${v}">
        <div id="simOut">${def.out(v)}</div>
      </section>` : ''}
      ${A.anim ? `<section class="card sim"><label>실제로 달려 보기</label><p class="muted" style="margin:2px 0 8px">위에서 고른 속도로 차가 달리다가, 1초 뒤 브레이크를 밟습니다. 아래 그래프는 그 순간의 속도입니다.</p><div id="animBox">${animHtml()}</div></section>` : ''}
      <section class="card">
        <div class="eyebrow">적용 문제</div>
        ${problemCard(A.problem, S.app, { scope: 'app' })}
        ${S.app.solved || S.app.showSolution ? `
          <div class="insight" style="margin-top:14px">${esc(A.conclusion)}</div>
          <div class="actions"><button class="btn" data-act="finish">단원 마치기</button></div>` : (!locked() ? `<div class="actions"><button class="btn ghost" data-act="finish">단원 마치기</button></div>` : '')}
      </section>
      ${(A.cases || []).length ? `<section class="card"><div class="eyebrow">생활 속 사례</div><div class="cases">${A.cases.map(c => `<div class="case"><b>${esc(c.title)}</b><p>${esc(c.body)}</p>${c.tex ? `<div class="formula">${K(c.tex, true)}</div>` : ''}</div>`).join('')}</div></section>` : ''}`;
  }

  // ---------- 화면: 완료 ----------
  function renderDone() {
    const first = S.problems.filter(p => p.firstTry).length;
    const solved = S.problems.filter(p => p.solved).length;
    const hints = S.problems.reduce((a, p) => a + p.hints, 0) + S.app.hints;
    return `
      <section class="card">
        <div class="eyebrow">단원 완료</div>
        <h1>${esc(UNIT.title)}</h1>
        <div class="formula big">${K(UNIT.summaryTex, true)}</div>
        <div class="insight">${esc(UNIT.insight)}</div>
      </section>
      <section class="card">
        <h2>이번 학습 기록</h2>
        <table class="score">
          <tr><td>첫 시도에 맞힌 문제</td><td>${first} / ${UNIT.problems.length}</td></tr>
          <tr><td>풀어낸 문제 (풀이 보기 제외)</td><td>${solved} / ${UNIT.problems.length}</td></tr>
          <tr><td>사용한 힌트</td><td>${hints}개</td></tr>
          <tr><td>적용 문제</td><td>${S.app.solved ? (S.app.firstTry ? '첫 시도 정답' : '정답') : '풀이 확인'}</td></tr>
        </table>
        <div class="actions row"><button class="btn" data-act="home">홈으로</button>${practiceItems(UNIT, 1).length ? '<button class="btn ghost" data-act="practice">변형 문제 5개 더 풀기</button>' : ''}<button class="btn ghost" data-act="reset">처음부터 다시</button></div>
      </section>
      <section class="card">
        <h2>이 식은 어디로 이어지나</h2>
        <ul class="next-list">${UNIT.next.map(n => `<li><span class="lvl">${esc(n.level)}</span><b>${esc(n.title)}</b><div class="muted">${esc(n.why)}</div></li>`).join('')}</ul>
      </section>`;
  }

  // ---------- 먼저 알아야 할 것 (선수 지식 시트) ----------
  let PRE = UNIT.prerequisites || [];
  const sheet = document.getElementById('sheet');
  let sheetFocus = null;
  function preById(id) { return PRE.find(p => p.id === id); }
  function preState(id) { return (S.pre && S.pre[id]) || null; }      // 'ok' | 'wrong' | null
  function preDone() { return PRE.filter(p => preState(p.id) === 'ok').length; }
  function needChips(ids) {
    const list = (ids || []).map(preById).filter(Boolean);
    if (!list.length) return '';
    return `<div class="need-row"><span class="need-label">막히면 먼저</span>${list.map(p =>
      `<button class="need-chip ${preState(p.id) === 'ok' ? 'ok' : ''}" data-act="pre-open" data-focus="${p.id}">${esc(p.title)}</button>`).join('')}</div>`;
  }
  function chainHtml() {
    const c = UNIT.chain; if (!c) return '';
    const node = (n, cls) => `<button class="chain-node ${cls}" data-act="pre-unit" data-id="${n.unitId || ''}"><small>${esc(n.level)}</small>${esc(n.title)}</button>`;
    return `<div class="chain">
      <div class="chain-col">${c.before.map(n => node(n, 'before')).join('')}</div>
      <span class="chain-arrow">→</span>
      <div class="chain-col"><div class="chain-node now"><small>지금</small>${esc(UNIT.title)}</div></div>
      <span class="chain-arrow">→</span>
      <div class="chain-col">${c.after.map(n => node(n, 'after')).join('')}</div>
    </div>`;
  }
  function preItemHtml(p) {
    const st = preState(p.id);
    const picked = S.prePick && S.prePick[p.id];
    const opts = p.check.options.map((o, k) => {
      let cls = '';
      if (st === 'ok' && k === p.check.answer) cls = 'right';
      else if (picked != null && picked === k && k !== p.check.answer) cls = 'wrong';
      return `<button class="option ${cls}" data-act="pre-ans" data-id="${p.id}" data-k="${k}" ${st === 'ok' ? 'disabled' : ''}>${esc(o)}</button>`;
    }).join('');
    const fb = st === 'ok' ? `<div class="feedback good">알고 있어요. ${esc(p.check.explain)}</div>`
      : st === 'wrong' ? `<div class="feedback bad">다시 생각해 보세요. 위의 30초 복습을 읽고 한 번 더!</div>` : '';
    const cat = (window.CATALOG && p.unitId) ? window.CATALOG.units.find(u => u.id === p.unitId) : null;
    return `
      <article class="pre-item ${st === 'ok' ? 'is-ok' : ''} ${sheetFocus === p.id ? 'is-focus' : ''}" id="pre-${p.id}">
        <header class="pre-head">
          <span class="pre-status">${st === 'ok' ? '✓' : ''}</span>
          <div class="pre-title"><span class="lvl">${esc(p.level)}</span><b>${esc(p.title)}</b></div>
        </header>
        <p class="pre-why"><b>어디에 쓰이나</b> ${esc(p.why)}</p>
        <div class="pre-refresh">
          <div class="pre-refresh-label">30초 복습</div>
          <p>${esc(p.refresher)}</p>
          <div class="formula">${K(p.tex, true)}</div>
        </div>
        <div class="pre-check">
          <div class="pre-refresh-label">확인 문제</div>
          <p class="pre-q">${esc(p.check.q)}</p>
          <div class="options two">${opts}</div>
          ${fb}
        </div>
        ${cat ? `<button class="btn small ghost" data-act="pre-unit" data-id="${cat.id}">${esc(cat.title)} 단원 전체 보기</button>` : ''}
      </article>`;
  }
  function renderSheet() {
    const n = preDone();
    sheet.innerHTML = `
      <div class="sheet-backdrop" data-act="pre-close"></div>
      <section class="sheet-panel" role="dialog" aria-modal="true" aria-label="먼저 알아야 할 것">
        <div class="sheet-grip"></div>
        <header class="sheet-head">
          <div>
            <div class="eyebrow">먼저 알아야 할 것</div>
            <h2>${esc(UNIT.title)}${eulReul(UNIT.title)} 배우기 전에</h2>
          </div>
          <button class="sheet-close" data-act="pre-close" aria-label="닫기">✕</button>
        </header>
        <div class="sheet-body">
          <p class="muted">이 단원은 아래 기초 위에 서 있다. 확인 문제를 풀어 보고, 틀리면 복습한 뒤 돌아오면 된다.</p>
          <div class="pre-meter"><i style="width:${PRE.length ? n / PRE.length * 100 : 0}%"></i></div>
          <p class="pre-meter-t">${n} / ${PRE.length} 확인 완료${n === PRE.length ? ' — 준비 끝!' : ''}</p>
          <h3 class="sheet-sub">단원 연결 지도</h3>
          ${chainHtml()}
          <h3 class="sheet-sub">기초 점검</h3>
          ${PRE.map(preItemHtml).join('')}
        </div>
        <footer class="sheet-foot"><button class="btn" data-act="pre-close">${n === PRE.length ? '준비 완료, 계속하기' : '닫고 계속하기'}</button></footer>
      </section>`;
  }
  function openSheet(focus) {
    sheetFocus = focus || null;
    renderSheet();
    sheet.hidden = false;
    document.body.classList.add('sheet-open');
    const body = sheet.querySelector('.sheet-body');
    if (focus) {
      const el = document.getElementById('pre-' + focus);
      if (el && body) body.scrollTop = el.offsetTop - 12;
    } else if (body) body.scrollTop = 0;
  }
  function closeSheet() {
    sheet.hidden = true; sheet.innerHTML = '';
    document.body.classList.remove('sheet-open');
    sheetFocus = null;
    render();
  }
  sheet.addEventListener('click', onAct);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  // =========================================================
  // 고도화: 변형 문제 · 맞춤 복습 · 연속 학습 · 배지 · 읽어주기 · 계보 지도 · 설정
  // =========================================================

  // ---------- 저장 도우미 ----------
  function loadJSON(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 무시 */ } }
  const pad2 = n => String(n).padStart(2, '0');
  function dayStr(offset) {
    const d = new Date(); d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  // ---------- 변형 문제 생성 ----------
  // 단원 문제에 gen(R) 이 있으면 숫자를 바꾼 새 문제를 만든다. R 은 시드로 고정되는 난수 도우미.
  function makeRng(seed) {
    let a = seed >>> 0;
    const next = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: arr => arr[Math.floor(next() * arr.length)],
      round: (x, d) => { const f = Math.pow(10, d || 0); return Math.round(x * f) / f; }
    };
  }
  function newSeed() { return Math.floor(Math.random() * 1e9); }
  function baseProblem(unit, pIdx) { return pIdx === 'app' ? unit.application.problem : unit.problems[pIdx]; }
  function hasGen(unit, pIdx) { const b = baseProblem(unit, pIdx); return !!(b && b.gen); }
  function problemInstance(unit, pIdx, seed) {
    const base = baseProblem(unit, pIdx);
    if (!base) return null;
    if (!base.gen || seed == null) return base;
    const g = base.gen(makeRng(seed));
    return Object.assign({}, base, { tol: base.tol }, g);
  }

  // ---------- 맞춤 복습 (간격 반복) ----------
  const REV_KEY = 'suhaknori.v1.review';
  const STEPS = [1, 3, 7, 14, 30];
  let REV = loadJSON(REV_KEY, { items: {} });
  function saveREV() { saveJSON(REV_KEY, REV); }
  function revKey(unitId, pIdx) { return unitId + '#' + pIdx; }
  function scheduleReview(unitId, pIdx) {
    const k = revKey(unitId, pIdx);
    REV.items[k] = Object.assign(REV.items[k] || { unitId, pIdx, count: 0 }, { interval: 1, due: dayStr(1) });
    saveREV();
  }
  function gradeReview(k, ok) {
    const it = REV.items[k]; if (!it) return;
    if (ok) {
      const nx = STEPS[STEPS.indexOf(it.interval) + 1];
      it.count += 1;
      if (!nx) { delete REV.items[k]; G.mastered = (G.mastered || 0) + 1; }
      else { it.interval = nx; it.due = dayStr(nx); }
    } else { it.interval = 1; it.due = dayStr(1); }
    saveREV();
  }
  function dueItems() {
    const t = dayStr(0);
    return Object.keys(REV.items).map(k => Object.assign({ key: k }, REV.items[k]))
      .filter(it => it.due <= t && UNITS[it.unitId] && baseProblem(UNITS[it.unitId], it.pIdx));
  }
  function upcomingCount() {
    const t = dayStr(0), t7 = dayStr(7);
    return Object.keys(REV.items).filter(k => REV.items[k].due > t && REV.items[k].due <= t7).length;
  }

  // ---------- 연속 학습일 · 배지 ----------
  function logStudy() {
    G.days = G.days || [];
    const t = dayStr(0);
    if (!G.days.includes(t)) { G.days.push(t); G.days = G.days.slice(-120); saveG(); }
  }
  function streak() {
    const set = new Set(G.days || []);
    let n = 0, off = set.has(dayStr(0)) ? 0 : -1;
    while (set.has(dayStr(off))) { n += 1; off -= 1; }
    return n;
  }
  function globalStats() {
    const st = { started: 0, done: 0, solved: 0, pre: 0, notes: 0, streak: streak(), reviewOk: G.reviewOk || 0, practiceOk: G.practiceOk || 0 };
    Object.keys(UNITS).forEach(id => {
      const s = unitState(id); if (!s) return;
      st.started += 1;
      if (s.visited.includes('done')) st.done += 1;
      st.solved += s.problems.filter(p => p.solved).length + (s.app && s.app.solved ? 1 : 0);
      st.pre += Object.keys(s.pre || {}).filter(k => s.pre[k] === 'ok').length;
    });
    st.notes = Object.keys(loadJSON('suhaknori.v1.notes', {})).length;
    return st;
  }
  const BADGES = [
    { id: 'first-step', name: '첫 발걸음', desc: '첫 단원 시작', test: s => s.started >= 1 },
    { id: 'first-finish', name: '첫 완주', desc: '단원 1개 완료', test: s => s.done >= 1 },
    { id: 'five', name: '다섯 공식', desc: '단원 5개 완료', test: s => s.done >= 5 },
    { id: 'ten', name: '고등 정복', desc: '단원 10개 완료', test: s => s.done >= 10 },
    { id: 'streak3', name: '사흘 연속', desc: '3일 연속 학습', test: s => s.streak >= 3 },
    { id: 'streak7', name: '일주일 연속', desc: '7일 연속 학습', test: s => s.streak >= 7 },
    { id: 'review10', name: '복습의 힘', desc: '복습 문제 10개 정답', test: s => s.reviewOk >= 10 },
    { id: 'practice20', name: '연습벌레', desc: '변형 문제 20개 정답', test: s => s.practiceOk >= 20 },
    { id: 'base20', name: '기초 탄탄', desc: '선수 지식 20개 확인', test: s => s.pre >= 20 },
    { id: 'pen10', name: '손으로 푼다', desc: '필기 10페이지', test: s => s.notes >= 10 }
  ];
  function checkBadges() {
    G.badges = G.badges || [];
    const s = globalStats();
    const fresh = BADGES.filter(b => b.test(s) && !G.badges.includes(b.id));
    if (!fresh.length) return;
    fresh.forEach(b => G.badges.push(b.id));
    saveG();
    if (G.motivation !== false) toast('배지 획득: ' + fresh.map(b => b.name).join(', '));
  }

  // ---------- 읽어주기 (브라우저 음성 합성) ----------
  const canSpeak = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  let speakingId = null;
  function speak(id, text) {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
      if (speakingId === id) { speakingId = null; markSpeaking(); return; }
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR'; u.rate = G.ttsRate || 1;
    const ko = synth.getVoices().find(v => /ko/i.test(v.lang));
    if (ko) u.voice = ko;
    u.onend = u.onerror = () => { if (speakingId === id) { speakingId = null; markSpeaking(); } };
    speakingId = id; markSpeaking();
    synth.speak(u);
  }
  function stopSpeaking() { if (canSpeak) window.speechSynthesis.cancel(); speakingId = null; }
  function markSpeaking() {
    document.querySelectorAll('[data-act="tts"]').forEach(b => {
      const on = b.dataset.id === speakingId;
      b.classList.toggle('on', on);
      b.textContent = on ? '■ 멈춤' : '▶ 듣기';
    });
  }
  function ttsBtn(id) { return canSpeak ? `<button class="tts-btn" data-act="tts" data-id="${id}">▶ 듣기</button>` : ''; }
  function ttsText(id) {
    if (id.startsWith('story-')) {
      const st = UNIT.story, tab = id.slice(6);
      if (tab === 'history') return (st.lead || '') + ' ' + st.history.map(h => `${h.when}, ${h.who}. ${h.title}. ${h.body}`).join(' ');
      if (tab === 'terms') return st.terms.map(t => `${t.term}. ${t.meaning} 헷갈리는 점. ${t.trap}`).join(' ');
      if (tab === 'principles') return st.principles.map(p => `${p.q} ${p.a}`).join(' ');
      return st.funFacts.map(f => typeof f === 'string' ? f : f.t).join(' ');
    }
    if (id.startsWith('step-')) {
      const s = UNIT.derivation[+id.slice(5) - 1];
      return `${s.title}. ${s.text} ${S.blanks[+id.slice(5)] || !s.blank ? s.why : ''}`;
    }
    if (id === 'question') return UNIT.question.title + ' ' + UNIT.question.body;
    if (id.startsWith('ex-')) { const e = (UNIT.examples || [])[+id.slice(3)]; return e ? `${e.title}. ${e.problem} ${S.exOpen && S.exOpen[+id.slice(3)] ? e.steps.map(x => x.text).join(' ') + ' 답. ' + e.answer : ''}` : ''; }
    return '';
  }

  // ---------- 복습 · 연습 실행 화면 ----------
  let D = null;   // { mode, items:[{unitId,pIdx,seed,key?}], i, st, results, back, cur }
  function freshPs() { return { tries: 0, hints: 0, solved: false, firstTry: false, showSolution: false, last: '' }; }
  function startDrill(mode, items) {
    if (!items.length) { toast('풀 문제가 없습니다'); return; }
    stopSpeaking();
    D = { mode, items, i: 0, st: freshPs(), results: [], back: { view: G.view, unit: UNIT.id } };
    loadDrillItem();
    G.view = 'drill';
    render(); window.scrollTo(0, 0);
  }
  function loadDrillItem() {
    const it = D.items[D.i];
    if (UNIT.id !== it.unitId) setUnit(it.unitId);
    D.cur = problemInstance(UNITS[it.unitId], it.pIdx, it.seed);
    D.st = freshPs();
  }
  const DRILL_NAME = { review: '오늘의 복습', similar: '비슷한 문제', practice: '변형 문제 연습' };
  function renderDrill() {
    if (D.done) {
      const ok = D.results.filter(r => r).length;
      const next = upcomingCount();
      return `
        <section class="card">
          <div class="eyebrow">${DRILL_NAME[D.mode]} 완료</div>
          <h1>${D.results.length}문제 중 ${ok}문제를 첫 시도에 맞혔어요</h1>
          <p class="muted">${D.mode === 'review'
            ? '맞힌 문제는 다음 복습까지 간격이 늘어나고(1 → 3 → 7 → 14 → 30일), 틀린 문제는 내일 다시 나옵니다.'
            : '첫 시도에 틀린 문제는 내일 복습 목록에 자동으로 들어갑니다.'}${next ? ` 앞으로 7일 안에 복습할 문제 ${next}개.` : ''}</p>
          <div class="drill-dots">${D.results.map(r => `<span class="${r ? 'ok' : 'late'}"></span>`).join('')}</div>
          <div class="actions row">
            <button class="btn" data-act="drill-exit">${D.back.view === 'unit' ? '단원으로 돌아가기' : '홈으로'}</button>
          </div>
        </section>`;
    }
    const it = D.items[D.i], p = D.cur, u = UNITS[it.unitId];
    return `
      <section class="card">
        <div class="row" style="justify-content:space-between">
          <div class="eyebrow">${DRILL_NAME[D.mode]} ${D.i + 1} / ${D.items.length}${p.level ? `<span class="level-tag lv${p.level}">${LEVEL_NAME[p.level]}</span>` : ''}</div>
          <span class="badge">${esc(u.title)}</span>
        </div>
        ${p !== baseProblem(u, it.pIdx) ? '<p class="muted" style="margin:6px 0 0">숫자를 바꾼 새 문제입니다.</p>' : ''}
        ${problemCard(p, D.st, { scope: 'drill' })}
        <div class="actions row">
          ${D.st.solved || D.st.showSolution ? `<button class="btn" data-act="drill-next">${D.i < D.items.length - 1 ? '다음 문제' : '결과 보기'}</button>` : ''}
          <button class="btn ghost" data-act="drill-exit">그만하기</button>
        </div>
      </section>`;
  }
  function drillChecked(firstTryOk) {
    const it = D.items[D.i];
    D.results[D.i] = firstTryOk;
    if (D.mode === 'review') { gradeReview(it.key || revKey(it.unitId, it.pIdx), firstTryOk); if (firstTryOk) G.reviewOk = (G.reviewOk || 0) + 1; }
    else { if (firstTryOk) G.practiceOk = (G.practiceOk || 0) + 1; else scheduleReview(it.unitId, it.pIdx); }
    logStudy(); saveG();
  }
  function practiceItems(unit, n) {
    const pool = unit.problems.map((p, i) => i).filter(i => hasGen(unit, i));
    if (hasGen(unit, 'app')) pool.push('app');
    const out = [];
    for (let k = 0; k < n && pool.length; k++) out.push({ unitId: unit.id, pIdx: pool[k % pool.length], seed: newSeed() });
    return out.sort(() => Math.random() - 0.5);
  }

  // ---------- 공식 계보 지도 ----------
  function unitStatus(id) {
    const pr = unitProgress(id);
    if (pr && pr.done) return 'done';
    if (pr) return 'doing';
    return isReady(id) ? 'ready' : 'soon';
  }
  function renderMap() {
    const filt = G.mapSubject || 'all';
    const units = CAT.units.filter(u => filt === 'all' || u.subject === filt);
    const ids = new Set(units.map(u => u.id));
    const row = {}, pos = {};
    const NW = 172, NH = 50, CG = 236, RG = 62, TOP = 64;
    let maxRows = 0;
    CAT.levels.forEach((lv, ci) => {
      const col = units.filter(u => u.level === lv.id).map(u => {
        const ps = (u.pre || []).filter(p => row[p] != null);
        const b = ps.length ? ps.reduce((a, p) => a + row[p], 0) / ps.length : ({ math: -0.5, stats: 500 }[u.subject] ?? 999);
        return { u, b };
      });
      col.sort((a, b) => a.b - b.b || (a.u.subject < b.u.subject ? -1 : 1));
      col.forEach((c, i) => { row[c.u.id] = i; pos[c.u.id] = { x: 16 + ci * CG, y: TOP + i * RG }; });
      maxRows = Math.max(maxRows, col.length);
    });
    const W = 16 + (CAT.levels.length - 1) * CG + NW + 40, H = TOP + maxRows * RG + 10;
    // 선택한 단원의 앞뒤 계보
    const sel = G.mapSel && ids.has(G.mapSel) ? G.mapSel : null;
    const anc = new Set(), des = new Set();
    if (sel) {
      const up = id => (CAT.units.find(u => u.id === id).pre || []).forEach(p => { if (ids.has(p) && !anc.has(p)) { anc.add(p); up(p); } });
      const down = id => units.forEach(u => { if ((u.pre || []).includes(id) && !des.has(u.id)) { des.add(u.id); down(u.id); } });
      up(sel); down(sel);
    }
    const inChain = id => !sel || id === sel || anc.has(id) || des.has(id);
    let edges = '';
    units.forEach(u => (u.pre || []).forEach(p => {
      if (!ids.has(p)) return;
      const a = pos[p], b = pos[u.id];
      const hot = sel && inChain(p) && inChain(u.id) && (p === sel || u.id === sel || anc.has(u.id) || des.has(p));
      let d;
      if (a.x === b.x) {
        const x = a.x + NW, y1 = a.y + NH / 2, y2 = b.y + NH / 2;
        d = `M${x} ${y1} C${x + 34} ${y1}, ${x + 34} ${y2}, ${x} ${y2}`;
      } else {
        const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, mx = (x1 + x2) / 2;
        d = `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
      }
      edges += `<path class="m-edge ${hot ? 'hot' : ''} ${sel && !hot ? 'dim' : ''}" d="${d}"/>`;
    }));
    const label = { done: '완료', doing: '진행 중', ready: '학습 가능', soon: '곧 공개' };
    const nodes = units.map(u => {
      const p = pos[u.id], st = unitStatus(u.id);
      const t = u.title.length > 12 ? u.title.slice(0, 11) + '…' : u.title;
      return `<g class="m-node st-${st} ${u.id === sel ? 'sel' : ''} ${sel && !inChain(u.id) ? 'dim' : ''} sub-${u.subject}" data-act="map-node" data-id="${u.id}" transform="translate(${p.x},${p.y})" tabindex="0" role="button" aria-label="${esc(u.title)} ${label[st]}">
        <rect width="${NW}" height="${NH}" rx="12"/>
        <rect class="m-sub" width="5" height="${NH - 16}" x="8" y="8" rx="2.5"/>
        <text x="20" y="22" class="m-t">${esc(t)}</text>
        <text x="20" y="39" class="m-s">${label[st]}${st === 'doing' ? ' ' + unitProgress(u.id).pct + '%' : ''}</text>
      </g>`;
    }).join('');
    const heads = CAT.levels.map((l, ci) => `<text class="m-head" x="${16 + ci * CG}" y="34">${l.name}<tspan class="m-head-s" dx="8">${l.desc}</tspan></text>`).join('');
    let panel = '<p class="muted" style="margin:0">단원을 누르면 그 단원의 앞(먼저 알아야 할 것)과 뒤(이어지는 단원)가 불을 켭니다.</p>';
    if (sel) {
      const u = CAT.units.find(x => x.id === sel), st = unitStatus(sel);
      const chip = id => { const x = CAT.units.find(v => v.id === id); return x ? `<button class="chain-node" data-act="map-node" data-id="${x.id}"><small>${esc(unitMeta(x.id))}</small>${esc(x.title)}</button>` : ''; };
      const nexts = CAT.units.filter(x => (x.pre || []).includes(sel)).map(x => x.id);
      panel = `
        <div class="map-panel">
          <div class="row" style="justify-content:space-between;align-items:flex-start">
            <div><div class="eyebrow">${esc(unitMeta(sel))}</div><h2 style="margin:4px 0 2px">${esc(u.title)}</h2></div>
            <span class="chip ${st === 'done' ? 'done' : st === 'doing' ? 'doing' : st === 'ready' ? 'ready' : 'soon'}">${label[st]}</span>
          </div>
          <div class="formula" style="text-align:left">${K(u.tex, false)}</div>
          <p class="muted" style="margin:0 0 10px">${esc(u.hook)}</p>
          ${(u.pre || []).length ? `<div class="map-rel"><b>먼저</b>${u.pre.map(chip).join('')}</div>` : ''}
          ${nexts.length ? `<div class="map-rel"><b>다음</b>${nexts.map(chip).join('')}</div>` : ''}
          <div class="actions row">${isReady(sel) ? `<button class="btn" data-act="open-unit" data-id="${sel}">${st === 'done' ? '다시 보기' : st === 'doing' ? '이어서 학습' : '학습 시작'}</button>` : '<button class="btn" disabled>곧 공개</button>'}</div>
        </div>`;
    }
    const st = globalStats();
    return `
      <section class="card">
        <div class="eyebrow">공식 계보 지도</div>
        <h1 style="margin-bottom:6px">공식은 서로 이어져 있다</h1>
        <p class="muted" style="margin:0 0 12px">${CAT.units.length}개 단원 중 ${Object.keys(UNITS).length}개 학습 가능 · ${st.done}개 완료. 선은 "먼저 알면 좋은 단원 → 다음 단원"입니다.</p>
        <div class="tabs">${[['all', '전체']].concat(CAT.subjects.map(x => [x.id, x.name])).map(t => `<button class="${filt === t[0] ? 'on' : ''}" data-act="map-filter" data-id="${t[0]}">${t[1]}</button>`).join('')}</div>
        <div class="map-legend"><span class="lg done"></span>완료<span class="lg doing"></span>진행 중<span class="lg ready"></span>학습 가능<span class="lg soon"></span>곧 공개${CAT.subjects.map(x => `<span class="lg-sub ${x.id}"></span>${x.name}`).join('')}</div>
        <div class="map-wrap"><svg class="map-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="공식 계보 지도">${heads}${edges}${nodes}</svg></div>
        ${panel}
      </section>`;
  }

  // ---------- 설정 ----------
  let resetArmed = 0;
  function renderSettings() {
    sheet.innerHTML = `
      <div class="sheet-backdrop" data-act="pre-close"></div>
      <section class="sheet-panel" role="dialog" aria-modal="true" aria-label="설정">
        <div class="sheet-grip"></div>
        <header class="sheet-head"><div><div class="eyebrow">설정</div><h2>수학놀이 설정</h2></div><button class="sheet-close" data-act="pre-close" aria-label="닫기">✕</button></header>
        <div class="sheet-body">
          <div class="set-row"><div><b>연속 학습일 · 배지 보기</b><p class="muted">끄면 홈의 연속 학습일과 배지, 배지 알림이 숨겨집니다.</p></div>
            <button class="switch ${G.motivation !== false ? 'on' : ''}" data-act="set-motivation" aria-pressed="${G.motivation !== false}"><i></i></button></div>
          <div class="set-row"><div><b>순서대로 학습</b><p class="muted">켜면 빈칸을 채우고 문제를 풀어야 다음 단계로 넘어갑니다. 끄면 어느 화면이든 바로 볼 수 있습니다.</p></div>
            <button class="switch ${G.stepLock ? 'on' : ''}" data-act="set-lock" aria-pressed="${!!G.stepLock}"><i></i></button></div>
          <div class="set-row"><div><b>읽어주기 속도</b><p class="muted">${canSpeak ? '이야기와 유도 단계의 "▶ 듣기" 버튼에 적용됩니다.' : '이 브라우저는 읽어주기를 지원하지 않습니다.'}</p></div>
            <div class="seg mini">${[[0.8, '느리게'], [1, '보통'], [1.25, '빠르게']].map(r => `<button class="${(G.ttsRate || 1) === r[0] ? 'on' : ''}" data-act="set-tts" data-v="${r[0]}"><b>${r[1]}</b></button>`).join('')}</div></div>
          <div class="set-row"><div><b>펜으로 답 쓰기</b><p class="muted">아이패드에서는 애플펜슬로 답 칸에 바로 숫자를 쓰면 글자로 바뀝니다(설정 → Apple Pencil → 손글씨 입력). 분수는 3/4 처럼 써도 됩니다.</p></div></div>
          <div class="set-row"><div><b>모든 학습 기록 지우기</b><p class="muted">진도, 복습, 배지, 필기가 모두 지워집니다. 되돌릴 수 없습니다.</p></div>
            <button class="btn small ghost ${resetArmed ? 'danger' : ''}" data-act="reset-all">${resetArmed ? '한 번 더 누르면 삭제' : '지우기'}</button></div>
          <p class="muted" style="margin-top:18px">학습 기록은 이 기기의 브라우저에만 저장됩니다.</p>
        </div>
      </section>`;
  }
  function openSettings() { renderSettings(); sheet.hidden = false; document.body.classList.add('sheet-open'); }

  // ---------- 함수 그래프 시뮬레이터 (단원 내용에서 정의) ----------
  function plotOut(P, v) {
    const xMin = P.xMin != null ? P.xMin : P.min, xMax = P.xMax != null ? P.xMax : P.max;
    const X = t => 44 + (t - xMin) / (xMax - xMin) * 336;
    const Y = y => 184 - Math.max(P.yMin || 0, Math.min(y, P.yMax)) / P.yMax * 160;
    let curve = '', good = '', area = '';
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const t = xMin + (xMax - xMin) * i / N, y = P.f(t);
      curve += `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(y).toFixed(1)} `;
    }
    if (P.good) {
      let on = false;
      for (let i = 0; i <= N; i++) {
        const t = xMin + (xMax - xMin) * i / N;
        if (P.good(t)) { good += `${on ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(P.f(t)).toFixed(1)} `; on = true; } else on = false;
      }
    }
    if (P.area) {
      area = `M${X(xMin)} ${Y(0)} `;
      for (let i = 0; i <= 80; i++) { const t = xMin + (v - xMin) * i / 80; area += `L${X(t).toFixed(1)} ${Y(P.f(t)).toFixed(1)} `; }
      area += `L${X(v).toFixed(1)} ${Y(0)} Z`;
    }
    const ticks = (P.xTicks || []).map(t => `<line class="s-axis" x1="${X(t)}" x2="${X(t)}" y1="184" y2="190"/><text class="s-tick" x="${X(t)}" y="204" font-size="11" text-anchor="middle">${esc(P.xFmt ? P.xFmt(t) : t)}</text>`).join('');
    const lines = (P.lines || []).map(l => `<line class="s-cost" x1="${X(xMin)}" x2="${X(xMax)}" y1="${Y(l.y)}" y2="${Y(l.y)}" stroke-width="1.5" stroke-dasharray="5 4"/><text class="s-child-t" x="${X(xMax)}" y="${Y(l.y) - 6}" font-size="11" text-anchor="end" font-weight="700">${esc(l.label)}</text>`).join('');
    const vy = P.f(v);
    const r = P.result(v);
    return `
      <svg viewBox="0 0 400 212" role="img" aria-label="${esc(P.label)} 그래프">
        ${area ? `<path class="s-area" d="${area}"/>` : ''}
        <line class="s-axis" x1="${X(xMin)}" x2="${X(xMax)}" y1="184" y2="184" stroke-width="1.5"/>
        <line class="s-axis" x1="${X(xMin)}" x2="${X(xMin)}" y1="184" y2="18" stroke-width="1.5"/>
        <text class="s-tick" x="${X(xMin) + 6}" y="22" font-size="11">${esc(P.yLabel || '')}</text>
        ${ticks}${lines}
        <path class="s-curve" d="${curve}" stroke-width="2.5" fill="none"/>
        ${good ? `<path class="s-good" d="${good}" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}
        <line class="s-axis" x1="${X(v)}" x2="${X(v)}" y1="${Y(vy)}" y2="184" stroke-dasharray="3 3"/>
        <circle class="s-dot" cx="${X(v)}" cy="${Y(vy)}" r="7"/>
      </svg>
      ${P.legend ? `<div class="legend">${P.legend}</div>` : ''}
      ${r.info ? `<p class="muted" style="margin:8px 0 0">${r.info}</p>` : ''}
      ${r.text ? `<div class="result ${r.ok === false ? 'ng' : 'ok'}">${r.text}</div>` : ''}`;
  }

  // ---------- 홈 ----------
  const APP_KEY = 'suhaknori.v1.app';
  const CAT = window.CATALOG;
  const G = Object.assign({ view: 'home', level: 'high', subject: 'physics', lastUnit: null, story: null }, (function () {
    try { return JSON.parse(localStorage.getItem(APP_KEY)) || {}; } catch (e) { return {}; }
  })());
  window.__G = G;
  function saveG() {
    try { localStorage.setItem(APP_KEY, JSON.stringify(Object.assign({}, G, { view: G.view === 'drill' ? 'home' : G.view }))); } catch (e) { /* 무시 */ }
  }

  function unitState(id) {
    if (!UNITS[id]) return null;
    let s = null;
    if (UNIT && id === UNIT.id) s = S;
    else { try { s = JSON.parse(localStorage.getItem(storeKey(id))); } catch (e) { s = null; } }
    if (!s || !s.visited) return null;
    // 한 번이라도 연 단원만 (예전 버전 기록은 started 표시가 없어 방문 기록으로 판단)
    return (s.started || G.lastUnit === id || s.visited.length > 1) ? s : null;
  }
  function unitProgress(id) {
    const s = unitState(id);
    if (!s) return null;
    const idx = Math.max(...s.visited.map(v => SCREENS.findIndex(x => x.id === v)));
    return { pct: Math.round(idx / (SCREENS.length - 1) * 100), done: s.visited.includes('done'), screen: s.screen };
  }
  function isReady(id) { return !!UNITS[id]; }
  function ring(pct) {
    const r = 23, c = 2 * Math.PI * r;
    return `<svg class="continue-ring" viewBox="0 0 56 56" aria-hidden="true">
      <circle class="bg" cx="28" cy="28" r="${r}" fill="none" stroke-width="6"/>
      <circle class="fg" cx="28" cy="28" r="${r}" fill="none" stroke-width="6" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}" transform="rotate(-90 28 28)"/>
      <text x="28" y="32.5" text-anchor="middle">${pct}%</text></svg>`;
  }
  function renderHome() {
    const levelName = CAT.levels.find(l => l.id === G.level).name;
    const subjName = CAT.subjects.find(x => x.id === G.subject).name;
    const units = CAT.units.filter(u => u.level === G.level && u.subject === G.subject);
    const ready = CAT.units.find(u => isReady(u.id) && !(unitProgress(u.id) || {}).done) || CAT.units.find(u => isReady(u.id));
    const last = CAT.units.find(u => u.id === G.lastUnit) || null;
    const lp = last ? unitProgress(last.id) : null;
    const cont = last && lp
      ? { u: last, label: lp.done ? '다시 보기' : '이어서 학습', sub: lp.done ? '단원 완료 · 복습해 볼까요?' : `${SCREENS.find(x => x.id === lp.screen).label} 단계부터 이어서`, pct: lp.pct }
      : { u: ready, label: '첫 단원 시작하기', sub: ready.hook, pct: 0 };
    const si = G.story == null ? (Math.floor(Date.now() / 864e5) % CAT.stories.length) : G.story;
    const story = CAT.stories[si];
    const notes = (function () { try { return Object.keys(JSON.parse(localStorage.getItem('suhaknori.v1.notes')) || {}).length; } catch (e) { return 0; } })();
    let solved = 0, doneUnits = 0;
    Object.keys(UNITS).forEach(id => {
      const s = unitState(id); if (!s) return;
      solved += s.problems.filter(p => p.solved).length + (s.app && s.app.solved ? 1 : 0);
      if (s.visited.includes('done')) doneUnits += 1;
    });

    const cards = units.map(u => {
      const pr = unitProgress(u.id);
      const rd = isReady(u.id);
      let chip = rd ? '<span class="chip ready">학습 가능</span>' : '<span class="chip soon">곧 공개</span>';
      if (pr) chip = pr.done ? '<span class="chip done">완료</span>' : `<span class="chip doing">${pr.pct}%</span>`;
      return `
        <button class="unit-card ${rd ? 'ready' : 'soon'}" data-act="${rd ? 'open-unit' : 'soon'}" data-id="${u.id}">
          <div class="uc-art">${K(u.tex, true)}</div>
          <div class="uc-body">
            <div class="uc-top"><span class="uc-title">${esc(u.title)}</span>${chip}</div>
            <p class="uc-hook">${esc(u.hook)}</p>
            ${u.pre && u.pre.length ? `<p class="uc-pre">먼저 알면 좋아요 · ${u.pre.map(id => { const x = CAT.units.find(v => v.id === id); return x ? esc(x.title) : ''; }).filter(Boolean).join(', ')}</p>` : ''}
            ${pr && !pr.done ? `<div class="uc-bar"><i style="width:${pr.pct}%"></i></div>` : ''}
          </div>
        </button>`;
    }).join('');

    return `
      <div class="home-top">
        <section class="hero">
          <div class="hero-kicker">오늘의 공부</div>
          <h1>공식 뒤에 숨은<br><em>이야기</em>를 풀어볼까요?</h1>
          <button class="continue" data-act="open-unit" data-id="${cont.u.id}">
            ${ring(cont.pct)}
            <div class="continue-body">
              <div class="continue-label">${esc(cont.label)}</div>
              <div class="continue-title">${esc(cont.u.title)}</div>
              <div class="continue-sub">${esc(cont.sub)}</div>
            </div>
            <span class="continue-go">→</span>
          </button>
        </section>
        <section class="story-card">
          <div class="kicker">오늘의 이야기</div>
          <h3>${esc(story.title)}</h3>
          <p>${esc(story.body)}</p>
          <div class="formula">${K(story.tex, false)}</div>
          <div class="story-dots">${CAT.stories.map((_, i) => `<button class="${i === si ? 'on' : ''}" data-act="story-dot" data-i="${i}" aria-label="이야기 ${i + 1}"></button>`).join('')}</div>
        </section>
      </div>

      ${homeReviewAndMap()}
      <div class="section-head"><h2>무엇을 배워볼까요</h2><p class="muted">${levelName} · ${subjName} ${units.length}개 단원</p></div>
      <div class="seg" role="tablist">${CAT.levels.map(l => `<button class="${l.id === G.level ? 'on' : ''}" data-act="level" data-id="${l.id}"><b>${l.name}</b><small>${l.desc}</small></button>`).join('')}</div>
      <div class="subject-tabs">${CAT.subjects.map(x => `<button class="${x.id === G.subject ? 'on' : ''}" data-act="subject" data-id="${x.id}">${x.name}</button>`).join('')}</div>
      <div class="unit-grid" style="margin-top:14px">${cards}</div>

      <div class="section-head"><h2>내 기록</h2></div>
      <div class="stats">
        <div class="stat accent"><b>${doneUnits}</b><span>완료한 단원</span></div>
        <div class="stat"><b>${solved}</b><span>맞힌 문제</span></div>
        <div class="stat"><b>${notes}</b><span>필기 페이지</span></div>
      </div>
      ${G.motivation !== false ? homeMotivation() : ''}`;
  }
  function homeReviewAndMap() {
    const due = dueItems(), later = upcomingCount();
    return `
      <div class="home-duo">
        <section class="mini-card review ${due.length ? 'has' : ''}">
          <div class="mini-k">오늘의 복습</div>
          <div class="mini-big">${due.length}<small>문제</small></div>
          <p>${due.length ? '틀렸던 문제를 숫자를 바꿔 다시 풀어요.' : later ? `앞으로 7일 안에 ${later}문제가 기다리고 있어요.` : '틀린 문제가 생기면 여기에 모아 둘게요.'}</p>
          <button class="btn small ${due.length ? '' : 'ghost'}" data-act="review-start" ${due.length ? '' : 'disabled'}>복습 시작</button>
        </section>
        <section class="mini-card map" data-act="map-open" role="button" tabindex="0">
          <div class="mini-k">공식 계보 지도</div>
          <div class="mini-big">${CAT.units.length}<small>개 공식</small></div>
          <p>중등부터 대학원까지, 공식이 어떻게 이어지는지 한눈에.</p>
          <span class="btn small ghost">지도 열기</span>
        </section>
      </div>`;
  }
  function homeMotivation() {
    const s = streak();
    const got = new Set(G.badges || []);
    return `
      <div class="motiv">
        <div class="streak"><b>${s}</b><span>일 연속 학습</span></div>
        <div class="badges">${BADGES.map(b => `<span class="bdg ${got.has(b.id) ? 'on' : ''}" title="${esc(b.desc)}"><i>${got.has(b.id) ? '★' : '☆'}</i>${esc(b.name)}</span>`).join('')}</div>
      </div>`;
  }

  function renderTopLeft() {
    const el = document.getElementById('topLeft');
    if (G.view === 'home') {
      el.innerHTML = `<button class="logo" data-act="home"><span class="logo-mark">∫</span>수학놀이</button><button class="icon-btn" data-act="settings-open" aria-label="설정">설정</button>`;
    } else if (G.view === 'map') {
      el.innerHTML = `<button class="back-btn" data-act="home" aria-label="홈으로">‹</button><span class="unit-name">공식 계보 지도</span>`;
    } else if (G.view === 'drill') {
      el.innerHTML = `<button class="back-btn" data-act="drill-exit" aria-label="나가기">‹</button><span class="unit-name">${esc(DRILL_NAME[D.mode])}</span>`;
    } else {
      el.innerHTML = `<button class="back-btn" data-act="home" aria-label="홈으로">‹</button>
        <span class="unit-name">${esc(UNIT.title)}</span><span class="badge">${esc(unitMeta(UNIT.id))}</span>`;
    }
  }
  function toast(msg) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  // ---------- 렌더 ----------
  function render() {
    if (G.view === 'drill' && !D) G.view = 'home';
    stopSpeaking();
    ['home', 'unit', 'drill', 'map'].forEach(v => document.body.classList.toggle('view-' + v, G.view === v));
    document.body.classList.toggle('has-notebook', G.view === 'unit' || G.view === 'drill');
    renderTopLeft();
    checkBadges();
    if (G.view !== 'unit') document.body.classList.remove('theme-sketch');
    if (G.view === 'home' || G.view === 'map') {
      app.innerHTML = G.view === 'home' ? renderHome() : renderMap();
      requestAnimationFrame(syncTopbar);
      return;
    }
    if (G.view === 'drill') {
      app.innerHTML = renderDrill();
      bindGraphs(app);
      if (window.Notebook) window.Notebook.setPage('drill', '복습·연습');
      requestAnimationFrame(syncTopbar);
      bindAnsEnter();
      return;
    }
    document.body.classList.toggle('theme-sketch', !!(UNIT && UNIT.style === 'sketch'));
    renderProgress();
    const map = { intro: renderIntro, story: renderStory, derive: renderDerive, examples: renderExamples, problems: renderProblems, apply: renderApply, done: renderDone };
    app.innerHTML = map[S.screen]();
    bindGraphs(app);
    animStop();
    if (S.screen === 'apply') bindSim();
    const rr = document.getElementById('riemannRange');
    if (rr) rr.addEventListener('input', () => { S.riemannK = +rr.value; document.getElementById('riemannOut').innerHTML = riemannHtml(S.riemannK); save(); });
    if (window.Notebook) window.Notebook.setPage(pageKey(), pageLabel());
    requestAnimationFrame(syncTopbar);
    bindAnsEnter();
  }
  function bindAnsEnter() {
    const ans = document.getElementById('ans');
    if (ans && !ans.disabled) {
      ans.addEventListener('keydown', e => {
        if (e.key === 'Enter') { const b = app.querySelector('[data-act="check"]'); if (b) b.click(); }
      });
    }
  }

  function bindSim() {
    const def = simDef();
    const range = document.getElementById('simRange');
    if (!def || !range) return;
    range.addEventListener('input', () => {
      const v = parseFloat(range.value);
      S.sim[def.key] = v;
      document.getElementById('simVal').textContent = v;
      document.getElementById('simOut').innerHTML = def.out(v);
      const box = document.getElementById('animBox');
      if (box) { animStop(); box.innerHTML = animHtml(); }
      save();
    });
  }

  // ---------- 동작 ----------
  app.addEventListener('click', onAct);
  app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); onAct(e); } });
  progress.addEventListener('click', onAct);
  document.getElementById('topLeft').addEventListener('click', onAct);

  function onAct(e) {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = el.dataset.act;

    if (act === 'nav') {
      if (!locked() || S.visited.includes(el.dataset.to)) { S.target = null; S.returnTo = null; go(el.dataset.to); }
      return;
    }
    if (act === 'home') { G.view = 'home'; saveG(); render(); window.scrollTo(0, 0); return; }
    if (act === 'tts') { speak(el.dataset.id, ttsText(el.dataset.id)); return; }
    if (act === 'settings-open') { resetArmed = 0; openSettings(); return; }
    if (act === 'set-motivation') { G.motivation = G.motivation === false; saveG(); renderSettings(); return; }
    if (act === 'set-tts') { G.ttsRate = +el.dataset.v; saveG(); renderSettings(); return; }
    if (act === 'reset-all') {
      if (!resetArmed) { resetArmed = 1; renderSettings(); setTimeout(() => { resetArmed = 0; if (!sheet.hidden && sheet.querySelector('[data-act="reset-all"]')) renderSettings(); }, 3000); return; }
      try { Object.keys(localStorage).filter(k => k.startsWith('suhaknori.v1.') && k !== 'suhaknori.v1.mode').forEach(k => localStorage.removeItem(k)); } catch (err) { /* 무시 */ }
      location.reload(); return;
    }
    if (act === 'map-open') { G.view = 'map'; saveG(); render(); window.scrollTo(0, 0); return; }
    if (act === 'map-filter') { G.mapSubject = el.dataset.id; saveG(); render(); return; }
    if (act === 'map-node') {
      G.mapSel = G.mapSel === el.dataset.id && G.view === 'map' ? null : el.dataset.id;
      if (G.view !== 'map') G.view = 'map';
      saveG(); const y = window.scrollY; const sx = (document.querySelector('.map-wrap') || {}).scrollLeft || 0;
      render(); window.scrollTo(0, y); const mw = document.querySelector('.map-wrap'); if (mw) mw.scrollLeft = sx;
      return;
    }
    if (act === 'review-start') {
      startDrill('review', dueItems().slice(0, 10).map(it => ({ unitId: it.unitId, pIdx: it.pIdx, key: it.key, seed: hasGen(UNITS[it.unitId], it.pIdx) ? newSeed() : null })));
      return;
    }
    if (act === 'similar') { startDrill('similar', [0, 1, 2].map(() => ({ unitId: UNIT.id, pIdx: S.pIdx, seed: newSeed() }))); return; }
    if (act === 'practice') { startDrill('practice', practiceItems(UNIT, 5)); return; }
    if (act === 'drill-next') {
      if (D.i < D.items.length - 1) { D.i += 1; loadDrillItem(); } else D.done = true;
      render(); window.scrollTo(0, 0); return;
    }
    if (act === 'drill-exit') {
      const back = D ? D.back : { view: 'home' };
      if (back.view === 'unit' && UNITS[back.unit]) { setUnit(back.unit); G.view = 'unit'; } else G.view = back.view === 'map' ? 'map' : 'home';
      D = null; saveG(); render(); window.scrollTo(0, 0); return;
    }
    if (act === 'level') { G.level = el.dataset.id; saveG(); render(); return; }
    if (act === 'subject') { G.subject = el.dataset.id; saveG(); render(); return; }
    if (act === 'story-dot') { G.story = +el.dataset.i; saveG(); render(); return; }
    if (act === 'soon') { toast('이 단원은 곧 공개됩니다'); return; }
    if (act === 'pre-open') { openSheet(el.dataset.focus); return; }
    if (act === 'pre-close') { closeSheet(); return; }
    if (act === 'pre-ans') {
      const p = preById(el.dataset.id); const k = +el.dataset.k;
      S.prePick = S.prePick || {}; S.pre = S.pre || {};
      S.prePick[p.id] = k;
      S.pre[p.id] = k === p.check.answer ? 'ok' : 'wrong';
      save(); if (S.pre[p.id] === 'ok') { logStudy(); checkBadges(); }
      const body = sheet.querySelector('.sheet-body'); const top = body ? body.scrollTop : 0;
      sheetFocus = p.id; renderSheet();
      const nb = sheet.querySelector('.sheet-body'); if (nb) nb.scrollTop = top;
      return;
    }
    if (act === 'pre-unit') {
      const id = el.dataset.id;
      if (id === UNIT.id) { closeSheet(); return; }
      if (isReady(id)) { sheet.hidden = true; sheet.innerHTML = ''; document.body.classList.remove('sheet-open'); openUnit(id); return; }
      toast('이 단원은 곧 공개됩니다'); return;
    }
    if (act === 'open-unit') {
      if (!isReady(el.dataset.id)) { toast('이 단원은 곧 공개됩니다'); return; }
      openUnit(el.dataset.id); return;
    }
    if (act === 'start') { go('story'); return; }
    if (act === 'story-tab') { S.storyTab = el.dataset.tab; save(); render(); window.scrollTo(0, 0); return; }
    if (act === 'to-derive') { go('derive'); return; }
    if (act === 'next-step') {
      S.revealed = Math.min(S.revealed + 1, UNIT.derivation.length);
      save(); render();
      const el2 = document.getElementById('step-' + S.revealed);
      if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'blank') {
      const n = parseInt(el.dataset.step, 10), k = parseInt(el.dataset.k, 10);
      const step = UNIT.derivation[n - 1];
      const st = S['blank_' + n] || (S['blank_' + n] = { wrong: [] });
      if (k === step.blank.answer) {
        S.blanks[n] = true; logStudy();
      } else if (!st.wrong.includes(k)) {
        st.wrong.push(k);
      }
      save(); render();
      const el2 = document.getElementById('step-' + n);
      if (el2) el2.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (act === 'to-problems') { go('problems'); return; }
    if (act === 'to-examples') { go((UNIT.examples || []).length ? 'examples' : 'problems'); return; }
    if (act === 'ex-open') { S.exOpen = S.exOpen || {}; S.exOpen[+el.dataset.i] = true; logStudy(); save(); render(); const c = document.querySelectorAll('.example')[+el.dataset.i]; if (c) c.scrollIntoView({ block: 'start' }); return; }
    if (act === 'ex-all') { S.exOpen = S.exOpen || {}; (UNIT.examples || []).forEach((_, i) => { S.exOpen[i] = true; }); save(); render(); return; }
    if (act === 'reveal-all') { S.revealed = UNIT.derivation.length; save(); render(); return; }
    if (act === 'goto-p') { S.pIdx = +el.dataset.i; save(); render(); return; }
    if (act === 'set-lock') { G.stepLock = !G.stepLock; saveG(); renderSettings(); return; }
    if (act === 'return') {
      const to = S.returnTo; S.returnTo = null; S.target = null; go(to); return;
    }
    if (act === 'review' && G.view === 'drill') {
      const n = parseInt(el.dataset.step, 10);
      D = null; G.view = 'unit'; S.started = true; S.target = n; S.returnTo = null; S.revealed = Math.max(S.revealed, n);
      saveG(); go('derive');
      const el3 = document.getElementById('step-' + n); if (el3) el3.scrollIntoView({ block: 'center' });
      return;
    }
    if (act === 'review') {
      const n = parseInt(el.dataset.step, 10);
      S.returnTo = S.screen;
      S.target = n;
      S.revealed = Math.max(S.revealed, n);
      go('derive');
      const el2 = document.getElementById('step-' + n);
      if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (act === 'hint') {
      const ps = scopeState(el.dataset.scope); const p = scopeProblem(el.dataset.scope);
      ps.hints = Math.min(ps.hints + 1, p.hints.length);
      keepInput(ps); if (el.dataset.scope !== 'drill') save(); render(); return;
    }
    if (act === 'solution') {
      const ps = scopeState(el.dataset.scope);
      ps.showSolution = true;
      if (el.dataset.scope === 'drill') { if (!ps.solved && D.results[D.i] == null) drillChecked(false); }
      else { scheduleReview(UNIT.id, el.dataset.scope === 'app' ? 'app' : S.pIdx); save(); }
      render(); return;
    }
    if (act === 'neg') { const a = document.getElementById('ans'); if (a && !a.disabled) { const v = a.value.trim(); a.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : '-' + v; a.focus(); } return; }
    if (act === 'lab-draw') { const inp = document.getElementById('labSrc'); if (inp) { LAB.src = inp.value; labRefresh(true); } return; }
    if (act === 'lab-preset') { LAB.src = el.dataset.src; labRefresh(true); return; }
    if (act === 'g-play') { graphPlay(el.dataset.graph); return; }
    if (act === 'check' || act === 'choose') {
      const scope = el.dataset.scope;
      const ps = scopeState(scope); const p = scopeProblem(scope);
      if (act === 'choose') ps.last = el.dataset.k; else keepInput(ps);
      const x = parseNum(ps.last);
      if (isNaN(x)) return;
      if (Math.abs(x - p.answer) <= p.tol) {
        ps.solved = true;
        ps.firstTry = ps.tries === 0;
        ps.showSolution = false;
        if (scope === 'drill') drillChecked(ps.firstTry); else logStudy();
      } else {
        ps.tries += 1;
        if (scope !== 'drill' && ps.tries === 1) scheduleReview(UNIT.id, scope === 'app' ? 'app' : S.pIdx);
      }
      if (scope !== 'drill') save();
      render(); return;
    }
    if (act === 'prev-p') { S.pIdx = Math.max(0, S.pIdx - 1); save(); render(); return; }
    if (act === 'next-p') {
      if (S.pIdx < UNIT.problems.length - 1) { S.pIdx += 1; save(); render(); window.scrollTo(0, 0); }
      else go('apply');
      return;
    }
    if (act === 'finish') { go('done'); return; }
    if (act === 'anim-play') { animPlay(); return; }
    if (act === 'reset') {
      S = freshState(); S.started = true; save(); G.view = 'unit'; saveG(); render(); window.scrollTo(0, 0); return;
    }
  }

  function openUnit(id) {
    setUnit(id);
    S.started = true;
    G.view = 'unit'; G.lastUnit = id;
    saveG(); save(); render(); window.scrollTo(0, 0);
  }

  function keepInput(ps) {
    const ans = document.getElementById('ans');
    if (ans) ps.last = ans.value;
  }

  // ---------- 폰 / 패드 모드 ----------
  const MODE_KEY = 'suhaknori.v1.mode';
  const PAGE_LABEL = { intro: '출발 질문', story: '이야기', derive: '유도', apply: '사회 적용', done: '정리' };
  function pageKey() { return UNIT.id + ':' + (S.screen === 'problems' ? 'problems-' + S.pIdx : S.screen); }
  function pageLabel() { return S.screen === 'problems' ? '문제 ' + (S.pIdx + 1) : PAGE_LABEL[S.screen]; }

  function detectMode() {
    let saved = null;
    try { saved = localStorage.getItem(MODE_KEY); } catch (e) { /* 무시 */ }
    if (saved === 'phone' || saved === 'pad') return saved;
    // 화면의 짧은 변이 600px 이상이면 태블릿(또는 PC)으로 본다
    return Math.min(window.screen.width, window.screen.height) >= 600 ? 'pad' : 'phone';
  }
  function applyMode(mode, remember) {
    document.body.classList.toggle('mode-pad', mode === 'pad');
    document.body.classList.toggle('mode-phone', mode === 'phone');
    document.querySelectorAll('.mode-switch button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    if (remember) { try { localStorage.setItem(MODE_KEY, mode); } catch (e) { /* 무시 */ } }
    syncTopbar();
    if (mode === 'pad' && window.Notebook) window.Notebook.relayout();
  }
  function syncTopbar() {
    const h = document.getElementById('topbar').offsetHeight;
    document.documentElement.style.setProperty('--topbar-h', h + 'px');
    const nb = document.getElementById('notebook');
    document.body.classList.toggle('nb-collapsed', nb.classList.contains('collapsed'));
  }
  document.querySelector('.mode-switch').addEventListener('click', e => {
    const b = e.target.closest('[data-mode]');
    if (b) applyMode(b.dataset.mode, true);
  });
  document.addEventListener('notebook:layout', syncTopbar);
  window.addEventListener('resize', syncTopbar);

  // 긴 수식은 화면 폭에 맞게 줄인다 (최소 60%, 그보다 길면 가로 스크롤)
  function fitFormulas() {
    document.querySelectorAll('.formula').forEach(f => {
      const k = f.querySelector('.katex');
      if (!k) return;
      k.style.fontSize = '';
      const avail = f.clientWidth, need = f.scrollWidth;
      if (avail > 0 && need > avail + 1) {
        const s = Math.max(0.6, avail / need * 0.97);
        k.style.fontSize = (1.21 * s).toFixed(3) + 'em';
      }
    });
  }
  let fitQueued = false;
  function queueFit() { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitFormulas(); }); }
  new MutationObserver(queueFit).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', queueFit);

  if (G.lastUnit && UNITS[G.lastUnit] && G.lastUnit !== UNIT.id) setUnit(G.lastUnit);
  if (G.lastUnit === UNIT.id && !S.started) { S.started = true; save(); }
  if (window.Notebook) window.Notebook.init(document.getElementById('notebook'));
  applyMode(detectMode(), false);
  render();
  syncTopbar();

  // ---------- PWA: 오프라인 실행·홈 화면 추가 (https 에서만 동작) ----------
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* 지원 안 되는 환경은 그냥 웹으로 동작 */ }); });
  }
})();
