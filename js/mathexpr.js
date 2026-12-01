// 수식 해석기: 사용자가 입력한 f(x)를 안전하게 읽고(eval 사용 안 함), 값 계산 · 기호 미분 · TeX 출력을 한다.
// 지원: + − × ÷ ^ 괄호, 숫자, x, pi(π), e, sin cos tan exp ln log sqrt(√) abs |x|, 생략된 곱셈(2x, 3(x+1), x sin x)
(function () {
  const FN = ['sqrt', 'sin', 'cos', 'tan', 'exp', 'abs', 'ln', 'log'];
  const WORDS = FN.concat(['pi', 'x', 'e']);

  function tokenize(src) {
    let s = String(src).toLowerCase()
      .replace(/[−–]/g, '-').replace(/[×·*]/g, '*').replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/\s+/g, ' ');
    // |...| 를 abs(...) 로
    let out = '', open = false;
    for (const ch of s) { if (ch === '|') { out += open ? ')' : 'abs('; open = !open; } else out += ch; }
    if (open) throw new Error('| 가 닫히지 않았어요');
    s = out;
    const toks = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === ' ') { i++; continue; }
      if (/[0-9.]/.test(c)) {
        let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const v = parseFloat(s.slice(i, j));
        if (isNaN(v)) throw new Error('숫자를 읽을 수 없어요: ' + s.slice(i, j));
        toks.push({ k: 'num', v }); i = j; continue;
      }
      if (/[a-z]/.test(c)) {
        let j = i; while (j < s.length && /[a-z]/.test(s[j])) j++;
        let w = s.slice(i, j);
        while (w) {   // 붙어 쓴 글자를 아는 낱말로 쪼갠다 (xsin → x, sin)
          const hit = WORDS.slice().sort((a, b) => b.length - a.length).find(t => w.startsWith(t));
          if (!hit) throw new Error('모르는 글자예요: ' + w);
          toks.push(FN.includes(hit) ? { k: 'fn', v: hit } : hit === 'x' ? { k: 'x' } : { k: 'num', v: hit === 'pi' ? Math.PI : Math.E, name: hit });
          w = w.slice(hit.length);
        }
        i = j; continue;
      }
      if ('+-*/^()'.includes(c)) { toks.push({ k: c }); i++; continue; }
      throw new Error('쓸 수 없는 기호예요: ' + c);
    }
    return toks;
  }

  function parse(src) {
    const t = tokenize(src);
    if (!t.length) throw new Error('식을 입력해 주세요');
    let p = 0;
    const peek = () => t[p], eat = k => { if (t[p] && t[p].k === k) return t[p++]; throw new Error(k === ')' ? '괄호가 닫히지 않았어요' : '식이 어색해요'); };
    const startsAtom = tk => tk && (tk.k === 'num' || tk.k === 'x' || tk.k === 'fn' || tk.k === '(');
    function expr() {
      let n = term();
      while (peek() && (peek().k === '+' || peek().k === '-')) { const op = t[p++].k; n = { t: op === '+' ? 'add' : 'sub', a: n, b: term() }; }
      return n;
    }
    function term() {
      let n = unary();
      for (;;) {
        const tk = peek();
        if (tk && (tk.k === '*' || tk.k === '/')) { p++; n = { t: tk.k === '*' ? 'mul' : 'div', a: n, b: unary() }; }
        else if (startsAtom(tk)) n = { t: 'mul', a: n, b: power() };   // 생략된 곱셈
        else return n;
      }
    }
    function unary() {
      const tk = peek();
      if (tk && tk.k === '-') { p++; return { t: 'neg', a: unary() }; }
      if (tk && tk.k === '+') { p++; return unary(); }
      return power();
    }
    function power() {
      const base = atom();
      if (peek() && peek().k === '^') { p++; return { t: 'pow', a: base, b: unary() }; }
      return base;
    }
    function atom() {
      const tk = t[p++];
      if (!tk) throw new Error('식이 끝에서 끊겼어요');
      if (tk.k === 'num') return { t: 'num', v: tk.v, name: tk.name };
      if (tk.k === 'x') return { t: 'x' };
      if (tk.k === '(') { const n = expr(); eat(')'); return n; }
      if (tk.k === 'fn') {
        if (peek() && peek().k === '(') { p++; const a = expr(); eat(')'); return { t: 'fn', f: tk.v, a }; }
        return { t: 'fn', f: tk.v, a: power() };   // sin x
      }
      throw new Error('식이 어색해요 (' + tk.k + ' 위치)');
    }
    const n = expr();
    if (p < t.length) throw new Error(t[p].k === ')' ? '여는 괄호가 모자라요' : '식이 어색해요');
    return n;
  }

  const F = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, abs: Math.abs,
    ln: Math.log, log: Math.log10, sqrt: Math.sqrt, sign: Math.sign
  };
  function ev(n, x) {
    switch (n.t) {
      case 'num': return n.v;
      case 'x': return x;
      case 'add': return ev(n.a, x) + ev(n.b, x);
      case 'sub': return ev(n.a, x) - ev(n.b, x);
      case 'mul': return ev(n.a, x) * ev(n.b, x);
      case 'div': return ev(n.a, x) / ev(n.b, x);
      case 'pow': return Math.pow(ev(n.a, x), ev(n.b, x));
      case 'neg': return -ev(n.a, x);
      case 'fn': return F[n.f](ev(n.a, x));
    }
    return NaN;
  }

  const num = v => ({ t: 'num', v });
  const isNum = (n, v) => n.t === 'num' && (v === undefined || Math.abs(n.v - v) < 1e-12);
  const hasX = n => n.t === 'x' || (n.a && hasX(n.a)) || (n.b && hasX(n.b));
  const mk = (t, a, b) => b === undefined ? { t, a } : { t, a, b };

  function d(n) {
    switch (n.t) {
      case 'num': return num(0);
      case 'x': return num(1);
      case 'add': return mk('add', d(n.a), d(n.b));
      case 'sub': return mk('sub', d(n.a), d(n.b));
      case 'neg': return mk('neg', d(n.a));
      case 'mul': return mk('add', mk('mul', d(n.a), n.b), mk('mul', n.a, d(n.b)));
      case 'div': return mk('div', mk('sub', mk('mul', d(n.a), n.b), mk('mul', n.a, d(n.b))), mk('pow', n.b, num(2)));
      case 'pow': {
        const u = n.a, v = n.b;
        if (!hasX(v)) return mk('mul', mk('mul', v, mk('pow', u, mk('sub', v, num(1)))), d(u));
        if (!hasX(u)) return mk('mul', mk('mul', n, { t: 'fn', f: 'ln', a: u }), d(v));
        return mk('mul', n, mk('add', mk('mul', d(v), { t: 'fn', f: 'ln', a: u }), mk('div', mk('mul', v, d(u)), u)));
      }
      case 'fn': {
        const u = n.a, du = d(u), f = n.f;
        let g;
        if (f === 'sin') g = { t: 'fn', f: 'cos', a: u };
        else if (f === 'cos') g = mk('neg', { t: 'fn', f: 'sin', a: u });
        else if (f === 'tan') g = mk('div', num(1), mk('pow', { t: 'fn', f: 'cos', a: u }, num(2)));
        else if (f === 'exp') g = n;
        else if (f === 'ln') g = mk('div', num(1), u);
        else if (f === 'log') g = mk('div', num(1), mk('mul', u, { t: 'fn', f: 'ln', a: num(10) }));
        else if (f === 'sqrt') g = mk('div', num(1), mk('mul', num(2), n));
        else if (f === 'abs') g = { t: 'fn', f: 'sign', a: u };
        else g = num(0);
        return mk('mul', g, du);
      }
    }
    return num(0);
  }

  // 간단히 정리: 상수 계산, 0 · 1 규칙, 계수 모으기
  function simp(n) {
    if (n.t === 'num' || n.t === 'x') return n;
    if (n.t === 'fn') {
      const a = simp(n.a);
      if (a.t === 'num' && n.f === 'ln' && a.name === 'e') return num(1);
      if (a.t === 'num' && !a.name && n.f !== 'sign') { const v = F[n.f](a.v); if (Number.isInteger(v)) return num(v); }
      return { t: 'fn', f: n.f, a };
    }
    const a = simp(n.a), b = n.b ? simp(n.b) : null;
    const both = a.t === 'num' && b && b.t === 'num' && !a.name && !b.name;
    switch (n.t) {
      case 'neg':
        if (a.t === 'num' && !a.name) return num(-a.v);
        if (a.t === 'neg') return a.a;
        if (a.t === 'mul' && a.a.t === 'num' && !a.a.name) return mk('mul', num(-a.a.v), a.b);
        return mk('neg', a);
      case 'add':
        if (both) return num(a.v + b.v);
        if (isNum(a, 0)) return b;
        if (isNum(b, 0)) return a;
        if (b.t === 'neg') return simp(mk('sub', a, b.a));
        if (b.t === 'num' && !b.name && b.v < 0) return mk('sub', a, num(-b.v));
        if (b.t === 'mul' && b.a.t === 'num' && !b.a.name && b.a.v < 0) return mk('sub', a, simp(mk('mul', num(-b.a.v), b.b)));
        return mk('add', a, b);
      case 'sub':
        if (both) return num(a.v - b.v);
        if (isNum(b, 0)) return a;
        if (isNum(a, 0)) return simp(mk('neg', b));
        if (b.t === 'neg') return simp(mk('add', a, b.a));
        return mk('sub', a, b);
      case 'mul': {
        if (both) return num(a.v * b.v);
        if (isNum(a, 0) || isNum(b, 0)) return num(0);
        if (isNum(a, 1)) return b;
        if (isNum(b, 1)) return a;
        if (isNum(a, -1)) return simp(mk('neg', b));
        if (isNum(b, -1)) return simp(mk('neg', a));
        if (a.t === 'neg') return simp(mk('neg', mk('mul', a.a, b)));
        if (b.t === 'neg') return simp(mk('neg', mk('mul', a, b.a)));
        if (b.t === 'num' && !b.name && a.t !== 'num') return simp(mk('mul', b, a));          // 수를 앞으로
        if (a.t === 'num' && !a.name && b.t === 'mul' && b.a.t === 'num' && !b.a.name) return simp(mk('mul', num(a.v * b.a.v), b.b));
        if (a.t === 'mul' && a.a.t === 'num' && !a.a.name) return simp(mk('mul', a.a, mk('mul', a.b, b)));
        if (b.t === 'mul' && b.a.t === 'num' && !b.a.name && !(a.t === 'num' && !a.name)) return simp(mk('mul', b.a, mk('mul', a, b.b)));
        if (a.t === 'x' && b.t === 'x') return mk('pow', a, num(2));
        if (a.t === 'div' && isNum(a.a, 1)) return simp(mk('div', b, a.b));
        if (b.t === 'div' && isNum(b.a, 1)) return simp(mk('div', a, b.b));
        return mk('mul', a, b);
      }
      case 'div':
        if (both && b.v !== 0) { const v = a.v / b.v; if (Number.isInteger(v)) return num(v); }
        if (isNum(a, 0)) return num(0);
        if (isNum(b, 1)) return a;
        if (JSON.stringify(a) === JSON.stringify(b)) return num(1);
        return mk('div', a, b);
      case 'pow':
        if (both) return num(Math.pow(a.v, b.v));
        if (isNum(b, 0)) return num(1);
        if (isNum(b, 1)) return a;
        if (a.t === 'pow' && b.t === 'num' && a.b.t === 'num') return mk('pow', a.a, num(a.b.v * b.v));
        return mk('pow', a, b);
    }
    return n;
  }
  function simplify(n) { let prev = '', cur = n; for (let i = 0; i < 8; i++) { cur = simp(cur); const k = JSON.stringify(cur); if (k === prev) break; prev = k; } return cur; }

  // TeX 출력
  const PREC = { add: 1, sub: 1, mul: 2, div: 2, neg: 3, pow: 4, num: 5, x: 5, fn: 5 };
  function fmtNum(v) { const r = Math.round(v * 1e4) / 1e4; return String(r); }
  function tex(n, parent, side) {
    const wrap = (s, need) => need ? `\\left(${s}\\right)` : s;
    switch (n.t) {
      case 'num': return n.name === 'pi' ? '\\pi' : n.name === 'e' ? 'e' : (n.v < 0 ? wrap(fmtNum(n.v), parent && parent !== 'add') : fmtNum(n.v));
      case 'x': return 'x';
      case 'add': return wrap(`${tex(n.a, 'add')} + ${tex(n.b, 'add', 'r')}`, parent && PREC[parent] > 1);
      case 'sub': return wrap(`${tex(n.a, 'sub')} - ${tex(n.b, 'sub', 'r')}`, (parent && PREC[parent] > 1) || (parent === 'sub' && side === 'r'));
      case 'neg': return wrap(`-${tex(n.a, 'neg')}`, parent && parent !== 'add' && !(parent === 'sub' && side !== 'r'));
      case 'mul': {
        if (n.a.t === 'num' && !n.a.name && n.a.v < 0) {
          const inner = tex({ t: 'mul', a: { t: 'num', v: -n.a.v }, b: n.b });
          return wrap(`-${inner}`, parent && parent !== 'add' && !(parent === 'sub' && side !== 'r'));
        }
        const A = tex(n.a, 'mul'), B = tex(n.b, 'mul', 'r');
        const dot = n.b.t === 'num' || (n.a.t !== 'num' && n.b.t === 'num');
        return wrap(dot ? `${A} \\cdot ${B}` : `${A}${n.a.t === 'num' && !n.a.name ? '' : '\\,'}${B}`, parent === 'pow' || parent === 'neg');
      }
      case 'div': return wrap(`\\frac{${tex(n.a)}}{${tex(n.b)}}`, parent === 'pow');
      case 'pow': {
        if (n.a.t === 'num' && n.a.name === 'e') return `e^{${tex(n.b)}}`;
        const base = n.a.t === 'fn' ? `${tex(n.a)}` : tex(n.a, 'pow');
        return `${base}^{${tex(n.b)}}`;
      }
      case 'fn': {
        const a = tex(n.a);
        if (n.f === 'sqrt') return `\\sqrt{${a}}`;
        if (n.f === 'abs') return `\\left|${a}\\right|`;
        if (n.f === 'exp') return `e^{${a}}`;
        if (n.f === 'sign') return `\\operatorname{sgn}\\left(${a}\\right)`;
        return `\\${n.f}\\left(${a}\\right)`;
      }
    }
    return '?';
  }

  window.MathExpr = {
    compile(src) {
      const ast = parse(src);
      const dast = simplify(d(ast));
      return {
        f: x => ev(ast, x),
        df: x => ev(dast, x),
        tex: tex(simplify(ast)),
        dtex: tex(dast)
      };
    }
  };
})();
