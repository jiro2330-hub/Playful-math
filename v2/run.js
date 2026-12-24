/* 수학놀이 v2 실행 부품. 화면 틀(#screen)의 {{ 이름 }}, sc-if, sc-for 를 채우고, 바뀐 곳만 다시 그린다. */
(function () {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const look = (path, scope) => { let v = scope; for (const k of path) { if (v == null) return undefined; v = v[k]; } return v; };
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const LIT = { true: true, false: false, null: null };
  // 글자 속 빈칸 → 값을 돌려주는 함수
  function text(src) {
    if (!src.includes('{{')) return () => src;
    const one = src.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/);
    const get = p => { if (p in LIT) return () => LIT[p]; const k = p.split('.'); return s => look(k, s); };
    if (one) return get(one[1]);
    const parts = []; let at = 0, m; HOLE.lastIndex = 0;
    while ((m = HOLE.exec(src))) { if (m.index > at) parts.push(src.slice(at, m.index)); parts.push(get(m[1])); at = m.index + m[0].length; }
    if (at < src.length) parts.push(src.slice(at));
    return s => parts.map(p => { if (typeof p === 'string') return p; const v = p(s); return v == null || v === false || v === true ? (typeof v === 'boolean' ? String(v) : '') : v; }).join('');
  }
  const words = v => v == null || typeof v === 'boolean' ? '' : String(v);
  let ids = 0;
  // 화면 틀 → 그리기 함수
  function compile(node) {
    const id = ++ids;
    if (node.nodeType === 3) {
      const raw = node.nodeValue;
      if (!raw.trim() && (raw.includes('\n') || node.parentNode.namespaceURI === SVG)) return null;
      const segs = raw.split(/(\{\{[^}]+\}\})/).filter(x => x !== '').map(text);
      return (s, out, k) => out.push({ k: id + k, t: segs.map(f => words(f(s))).join('') });
    }
    if (node.nodeType !== 1) return null;
    const tag = node.localName, kids = [...node.childNodes].map(compile).filter(Boolean);
    if (tag === 'sc-if') { const f = text(node.getAttribute('value') || ''); return (s, out, k) => { if (f(s)) kids.forEach(c => c(s, out, k)); }; }
    if (tag === 'sc-for') {
      const f = text(node.getAttribute('list') || ''), as = node.getAttribute('as') || 'item';
      return (s, out, k) => (f(s) || []).forEach((v, i) => { const q = Object.create(s); q[as] = v; kids.forEach(c => c(q, out, k + '.' + i)); });
    }
    const attrs = [], evs = [];
    for (const a of [...node.attributes]) { const f = text(a.value); if (/^on[a-z]+$/i.test(a.name)) evs.push([a.name.slice(2).toLowerCase(), f]); else attrs.push([a.name, f]); }
    return (s, out, k) => {
      const at = {}, ev = {}, ch = [];
      for (const [n, f] of attrs) { let v = f(s); if (typeof v === 'boolean' && /^(aria|data)-/.test(n)) v = String(v); if (v != null && v !== false) at[n] = v === true ? '' : String(v); }
      for (const [n, f] of evs) { const h = f(s); if (typeof h === 'function') ev[n] = h; }
      kids.forEach(c => c(s, ch, k)); out.push({ k: id + k, g: tag, ns: node.namespaceURI, at, ev, ch });
    };
  }
  function make(v) {
    if (v.g === undefined) { v.el = document.createTextNode(v.t); return v.el; }
    const el = v.el = document.createElementNS(v.ns, v.g); el._ev = {};
    dress(el, {}, v); (v.ch || []).forEach(c => el.appendChild(make(c))); if ('value' in v.at && 'value' in el) el.value = v.at.value;
    return el;
  }
  function dress(el, old, v) {
    for (const n in old) if (!(n in v.at)) el.removeAttribute(n);
    for (const n in v.at) {
      if (n === 'value' && /^(input|textarea)$/.test(v.g)) { if (el.value !== v.at.value) el.value = v.at.value; } else if (old[n] !== v.at[n]) el.setAttribute(n, v.at[n]);
    }
    for (const n in v.ev) if (!(n in el._ev)) el.addEventListener(n, e => el._ev[n] && el._ev[n](e));
    for (const n in el._ev) if (!(n in v.ev)) el._ev[n] = null;
    Object.assign(el._ev, v.ev);
  }
  function patch(box, old, now) {
    const had = new Map(old.map(o => [o.k, o]));
    for (const v of now) {
      const o = had.get(v.k); if (!o) continue; had.delete(v.k); v.el = o.el;
      if (v.g === undefined) { if (o.t !== v.t) v.el.nodeValue = v.t; } else { dress(v.el, o.at, v); patch(v.el, o.ch, v.ch); }
    }
    had.forEach(o => o.el.remove());
    let next = box.firstChild;
    for (const v of now) { const el = v.el || make(v); if (el === next) next = next.nextSibling; else box.insertBefore(el, next); }
  }
  window.DCLogic = class {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(change) { (this._q = this._q || []).push(change); if (!this._w) { this._w = true; queueMicrotask(() => { this._w = false; this._flush(); }); } }
    _flush() {
      const q = this._q || []; this._q = [];
      q.forEach(c => { this.state = Object.assign({}, this.state, typeof c === 'function' ? c(this.state) : c); });
      if (this._draw) this._draw();
    }
    renderVals() { return {}; }
  };
  window.showScreen = function (Screen) {
    const kids = [...document.getElementById('screen').content.childNodes].map(compile).filter(Boolean), box = document.getElementById('app');
    const open = () => {
      const me = new Screen({}); let old = []; box.textContent = '';
      me._draw = () => { const now = [], s = me.renderVals(); kids.forEach(c => c(s, now, '')); patch(box, old, now); old = now; };
      me._draw(); if (me.componentDidMount) me.componentDidMount(); return me;
    };
    let me = open();
    addEventListener('pagehide', () => { if (me.componentWillUnmount) me.componentWillUnmount(); });
    addEventListener('pageshow', e => { if (e.persisted) me = open(); }); // 뒤로 가기로 돌아오면 새 기록으로 다시 그림
  };
})();

/* 화면 전체가 커지거나 작아지지 않게 한다. 아이폰 사파리는 viewport 설정만으로는 막히지 않는다 */
(function () {
  var stop = function (e) { if (e.cancelable) e.preventDefault(); }, opt = { passive: false };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { document.addEventListener(n, stop, opt); });
  document.addEventListener('touchmove', function (e) { if (e.touches.length > 1) stop(e); }, opt);
  document.addEventListener('dblclick', stop, opt);
  document.addEventListener('wheel', function (e) { if (e.ctrlKey) stop(e); }, opt);
})();

/* 휴대폰은 세로로만 본다. 사파리는 웹에서 화면 방향을 잠글 수 없어서, 눕히면 안내로 덮고 세우면 보던 곳이 그대로 나온다 */
(function () {
  if (!document.body.hasAttribute('data-phone') || Math.min(screen.width, screen.height) >= 700 || !matchMedia('(pointer: coarse)').matches) return;
  var so = screen.orientation, box = document.createElement('div'), app = document.getElementById('app');
  box.setAttribute('role', 'alert');
  box.style.cssText = 'position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;gap:16px;background:#1c2438;color:#fff;font:700 1.0625rem/1.4 "IBM Plex Sans KR",sans-serif';
  document.body.appendChild(box);
  /* 자판이 올라와도 헷갈리지 않게 창 크기가 아니라 기기 방향을 본다 */
  function side() { return so && so.type ? so.type.indexOf('landscape') === 0 : Math.abs(window.orientation || 0) === 90; }
  function turn() {
    var on = side();
    box.style.display = on ? 'flex' : 'none'; app.inert = on;
    box.innerHTML = on ? '<svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="#ffcf5c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="18" y="8" width="22" height="40" rx="5"/><path d="M27 42h4M10 38a22 22 0 0 1 0-20M10 18l-5 4M10 18l4 5"/></svg><span>휴대폰을 세로로<br>돌려 주세요</span>' : '';
  }
  if (so && so.addEventListener) so.addEventListener('change', turn);
  addEventListener('orientationchange', function () { turn(); setTimeout(turn, 300); });
  turn();
})();
