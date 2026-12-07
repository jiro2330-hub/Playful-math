// 단원 콘텐츠: 고등 수학 — 자연상수 e와 여러 함수의 미분
window.UNITS = window.UNITS || {};
window.UNITS['natural-e'] = (function () {
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const r4 = v => Math.round(v * 10000) / 10000;
  const E = Math.E;
  const profit = t => 50 * (1 - Math.exp(-0.2 * t)) - 2 * t; // 물고기 한 마리 이익(천 원)
  const PMAX = profit(5 * Math.log(5));
  return {
  id: 'natural-e',
  subject: 'math',
  level: 'high',
  title: '자연상수 e와 여러 함수의 미분',
  summaryTex: "(e^x)' = e^x, \\quad (\\ln x)' = \\frac{1}{x}, \\quad (\\sin x)' = \\cos x",
  style: 'sketch',
  question: {
    title: '기울기가 언제나 자기 높이와 같은 곡선이 있을까?',
    body: '세균은 많을수록 빨리 불어난다. 100마리일 때보다 1000마리일 때 1분에 늘어나는 수가 10배 많다. "늘어나는 속도 = 지금의 양"인 함수가 있다면, 그래프의 어느 점에서든 접선의 기울기가 그 점의 높이와 같을 것이다. 2ˣ는 기울기가 높이의 약 0.69배, 3ˣ는 약 1.10배다. 그렇다면 2와 3 사이 어딘가에 기울기가 높이와 정확히 같아지는 밑이 있을 것이다. 그 수가 e = 2.71828…이다.',
    art: 'ne-intro',
    artCaption: 'y = eˣ 위의 어느 점에서든 접선의 기울기는 그 점의 높이와 같다.'
  },

  prerequisites: [
    {
      id: 'dv', title: '미분', level: '고등', unitId: 'derivative',
      why: '유도 1~4단계: 도함수 f′(x) = lim (f(x + h) − f(x))/h로 각 함수의 기울기를 구한다.',
      refresher: '(xⁿ)′ = nxⁿ⁻¹. 접선의 기울기 = 그 점에서의 순간 변화율.',
      tex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}",
      check: { q: 'f(x) = x³일 때 f′(2)는?', options: ['12', '8', '6', '3'], answer: 0, explain: '3x² = 3 × 4' }
    },
    {
      id: 'lg', title: '로그함수와 상용로그', level: '고등', unitId: 'log-function',
      why: '유도 3단계: ln x는 eˣ의 역함수다. 역함수의 기울기는 원래 기울기의 역수다.',
      refresher: 'y = logₐ x ⟺ x = aʸ. 로그함수와 지수함수는 y = x에 대칭.',
      tex: 'y = \\ln x \\iff x = e^y',
      check: { q: 'ln e³의 값은?', options: ['3', 'e³', '1/3', '0'], answer: 0, explain: 'logₐ aᵏ = k' }
    },
    {
      id: 'ex', title: '지수·로그와 복리', level: '고등', unitId: 'exponential',
      why: '유도 1단계: (1 + 1/n)ⁿ이 다가가는 수 e를 이미 만났다. 여기서는 e가 미분에서 왜 특별한지 본다.',
      refresher: '이자를 한없이 자주 붙이면 원금은 약 2.718배까지만 커진다.',
      tex: 'e = \\lim_{n\\to\\infty}\\left(1 + \\frac{1}{n}\\right)^n \\approx 2.718',
      check: { q: '(1 + 1/n)ⁿ에서 n = 1이면?', options: ['2', '1', 'e', '2.5'], answer: 0, explain: '(1 + 1)¹' }
    }
  ],
  chain: {
    before: [{ title: '미분', level: '고등', unitId: 'derivative' }, { title: '로그함수와 상용로그', level: '고등', unitId: 'log-function' }],
    after: [{ title: '미분방정식', level: '대학', unitId: 'ode' }, { title: '테일러 급수', level: '대학', unitId: 'taylor' }]
  },

  story: {
    lead: '밑을 e로 고르면 지수함수의 기울기가 자기 자신이 되고, 그 역함수 ln x의 기울기는 1/x이 된다 — 미분이 가장 깔끔해지는 밑이 "자연"상수다.',
    terms: [
      { term: '자연상수 e', hanja: '自然 (스스로 자, 그러할 연)', meaning: 'e = 2.718281828…. 지수함수 eˣ의 x = 0에서 접선 기울기가 정확히 1이 되는 밑. (1 + 1/n)ⁿ의 극한과 같다.', trap: '무리수이자 초월수라서 소수가 끝나지도, 되풀이되지도 않는다. 2.718은 어림값이다.' },
      { term: '자연로그 ln', hanja: 'logarithmus naturalis', meaning: '밑이 e인 로그. ln x = logₑ x. ln e = 1, ln 1 = 0, ln 2 ≈ 0.693.', trap: '고등 교과서의 log는 보통 밑 10, ln은 밑 e. 공학 계산기도 두 버튼이 다르다.' },
      { term: '연쇄 법칙', hanja: '連鎖 (잇닿을 연, 쇠사슬 쇄)', meaning: '함수 안에 함수가 들어 있으면 바깥 기울기 × 안쪽 기울기. (e^(kx))′ = k·e^(kx), (ln(g(x)))′ = g′(x)/g(x).', trap: '안쪽 함수의 미분을 곱하는 것을 자주 잊는다. (e^(3x))′는 e^(3x)가 아니라 3e^(3x).' },
      { term: '라디안과 미분', hanja: '弧度', meaning: '(sin x)′ = cos x는 x가 라디안일 때만 성립한다. 각도(°)로 쓰면 (sin x°)′ = (π/180)cos x°.', trap: '미분에 나오는 삼각함수는 언제나 라디안이다.' }
    ],
    history: [
      { when: '1668년', who: '니콜라우스 메르카토르 (독일)', title: '"자연로그"라는 이름', body: '『로그 기술』에서 ln(1 + x) = x − x²/2 + x³/3 − …을 발표하며, 쌍곡선 아래 넓이로 정의되는 이 로그를 "자연로그"라고 불렀다. 밑 10의 로그표보다 계산이 자연스럽게 나온다는 뜻이었다.' },
      { when: '1696년', who: '기욤 드 로피탈 (프랑스)', title: '첫 미적분 교과서', body: '요한 베르누이에게 배운 내용을 정리해 『무한소 해석』을 냈다. 곱, 몫, 거듭제곱의 미분 규칙을 차례로 설명한 최초의 미분 교과서로, 이후 100년 가까이 유럽 학생들이 이 책으로 미분을 배웠다.' },
      { when: '1727 · 1731년', who: '레온하르트 오일러 (스위스)', title: '"e"라는 글자', body: '대포 발사를 다룬 원고(1727경)와 골트바흐에게 보낸 편지(1731)에서 이 수를 처음 e라고 썼다. 1748년에는 e를 소수점 아래 23자리까지 계산하고, (eˣ)′ = eˣ를 중심으로 지수와 로그를 정리했다.' },
      { when: '1873년', who: '샤를 에르미트 (프랑스)', title: 'e는 초월수', body: 'e가 정수 계수 다항식의 근이 될 수 없는 수(초월수)라는 것을 증명했다. π가 초월수라는 증명(린데만, 1882)보다 9년 앞섰다. e는 √2처럼 방정식의 답으로 만들 수 없는 수다.' },
      { when: '지금', who: '인공지능 · 통계', title: '미분이 쉬운 함수', body: '인공지능은 수십억 번 미분을 계산하며 학습한다. 그래서 eˣ처럼 미분해도 모양이 그대로인 함수로 만든 시그모이드, 소프트맥스 함수를 많이 쓴다. 정규분포 곡선 e^(−x²/2)도 같은 이유로 다루기 쉽다.', tag: '지금' },
      { when: '앞으로', who: '대학 수학', title: '오일러 공식', body: 'e를 허수 지수로 올리면 e^(iθ) = cos θ + i sin θ. 지수함수와 삼각함수가 사실 하나라는 것을 보여 주며, 미분방정식과 전기 회로 계산의 기본 도구가 된다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 하필 2.718…일까?', a: '모든 지수함수 aˣ의 기울기는 높이 aˣ에 "x = 0에서의 기울기"를 곱한 값이다: (aˣ)′ = aˣ × (aʰ − 1)/h의 극한. 그 상수가 2는 약 0.693, 3은 약 1.099, 10은 약 2.303. 이 상수가 정확히 1이 되는 밑이 e다. 그래서 (eˣ)′ = eˣ, 그리고 다른 밑의 상수는 ln a.', art: 'ne-p-base' },
      { q: 'ln x를 미분하면 왜 1/x일까?', a: 'y = ln x는 x = eʸ를 y = x에 대해 뒤집은 것이다. 뒤집으면 가로와 세로가 바뀌므로 기울기는 역수가 된다. eʸ 위의 점 (y, x)에서 기울기는 eʸ = x였으니, ln x 위의 점 (x, y)에서 기울기는 1/x. x가 커질수록 로그 곡선이 평평해지는 이유다.', art: 'ne-p-ln' },
      { q: 'sin x를 미분하면 왜 cos x일까?', a: '반지름 1인 원 위를 일정한 빠르기로 도는 점을 떠올리자. 높이가 sin x, 가로 위치가 cos x다. 점은 언제나 반지름과 수직인 방향(접선)으로 움직이므로, 높이가 변하는 빠르기는 가로 위치 cos x와 같다. 같은 이유로 (cos x)′ = −sin x. 단, x가 라디안이어야 한다.', art: 'ne-p-sin' },
      { q: 'e^(kx)를 미분하면 왜 k가 앞으로 나올까?', a: '연쇄 법칙 때문이다. 안쪽 kx가 x보다 k배 빨리 변하므로 전체도 k배 빨리 변한다: (e^(kx))′ = k·e^(kx). k가 양수면 성장, 음수면 감소. "변하는 속도 = k × 지금의 양" — 세균 번식, 방사성 붕괴, 커피가 식는 속도가 모두 이 꼴이다.', art: 'ne-p-chain' }
    ],
    funFacts: [
      { t: 'e = 2.7 1828 1828 45 90 45…. 앞부분에 1828이 두 번 이어지고, 그다음 45 90 45(직각이등변삼각형의 각)가 나와서 외우기 쉽다. 컴퓨터로는 이미 소수점 아래 수조 자리 넘게 계산되었다.', art: 'ne-f-digits' },
      { t: '구글은 2004년 주식 상장 서류에서 모으려는 금액을 2,718,281,828달러로 적었다. e의 앞자리 10개다. 수학을 좋아하는 회사라는 장난스러운 신호였다.', art: 'ne-f-google' },
      { t: 'n명이 선물을 무작위로 바꿔 가질 때 아무도 자기 선물을 받지 않을 확률은 n이 커질수록 1/e ≈ 36.8%에 다가간다. 10명이든 1000명이든 거의 같다. e는 복리뿐 아니라 확률에서도 갑자기 나타난다.', art: 'ne-f-gift' }
    ]
  },

  derivation: [
    {
      title: '지수함수의 기울기와 e',
      text: '(aˣ)′ = aˣ × (x = 0에서의 기울기)이고, 이 기울기가 □이 되는 밑을 e라고 한다.',
      needs: ['dv', 'ex'],
      blank: { options: ['1', '0', 'e', '2'], answer: 0, wrong: '기울기가 높이와 정확히 같으려면 곱하는 상수가 1.' },
      tex: "(a^x)' = \\lim_{h\\to 0}\\frac{a^{x+h} - a^x}{h} = a^x \\cdot \\lim_{h\\to 0}\\frac{a^h - 1}{h}, \\quad (e^x)' = e^x",
      why: 'aˣ⁺ʰ = aˣ·aʰ이므로 aˣ를 밖으로 꺼낼 수 있다. 남은 극한은 x와 상관없는 상수 — 바로 x = 0에서의 기울기다. 그래프에서 밑 a를 바꾸며 (0, 1)에서의 접선 기울기를 보자. a = 2이면 0.69, a = 3이면 1.10, a ≈ 2.718에서 정확히 1이 된다.',
      ex: '그 상수는 ln a다: (2ˣ)′ = 2ˣ ln 2 ≈ 0.693 × 2ˣ.',
      exTex: "(a^x)' = a^x \\ln a",
      graph: {
        x: [-2.5, 2.5], y: [-0.3, 5], xt: [-2, -1, 0, 1, 2], yt: [0, 1, 2, 4], xl: 'x', yl: 'y',
        slider: { label: '밑 a', min: 1.5, max: 4, step: 0.05, def: 2, fmt: v => v.toFixed(2) },
        items: p => [
          { fn: t => { const v = Math.pow(p, t); return v > 5 ? NaN : v; }, c: 'brand', w: 2.8 },
          { fn: t => 1 + Math.log(p) * t, c: 'warn', w: 2 },
          { pt: [0, 1], c: 'warn', label: '기울기 ' + r2(Math.log(p)), pos: 'nw' }
        ],
        info: p => `y = ${p.toFixed(2)}ˣ: x = 0에서 기울기 ln ${p.toFixed(2)} = <b>${r4(Math.log(p))}</b> ${Math.abs(p - E) < 0.03 ? '— 거의 1, e에 가깝다!' : p < E ? '(1보다 작다)' : '(1보다 크다)'}`,
        caption: '주황 접선의 기울기가 1이 되도록 밑을 맞춰 보자 — 2.70~2.75 사이.'
      }
    },
    {
      title: 'e^(kx): 연쇄 법칙',
      text: '(e^(3x))′ = □·e^(3x)이다.',
      needs: ['dv'],
      blank: { options: ['3', '1', '3x', 'e'], answer: 0, wrong: '안쪽 3x의 미분 3을 곱한다.' },
      tex: "(e^{kx})' = k\\,e^{kx}, \\qquad (f(g(x)))' = f'(g(x))\\,g'(x)",
      why: 'u = kx라 하면 e^u의 u에 대한 기울기는 e^u, u의 x에 대한 기울기는 k. 바깥 × 안쪽 = k·e^(kx). 그래서 y = y₀e^(kt)는 dy/dt = ky — "변하는 속도가 지금 양의 k배"인 모든 현상을 나타낸다.',
      ex: '(e^(−0.1t))′ = −0.1·e^(−0.1t): 지금 양의 10%씩 줄어드는 속도.',
      exTex: "(e^{3x})' = 3e^{3x}"
    },
    {
      title: '자연로그의 미분: 1/x',
      text: 'y = ln x의 x = 4에서 접선의 기울기는 □이다.',
      needs: ['lg'],
      blank: { options: ['1/4', '4', 'ln 4', 'e⁴'], answer: 0, wrong: '(ln x)′ = 1/x.' },
      tex: "(\\ln x)' = \\frac{1}{x}, \\qquad (\\log_a x)' = \\frac{1}{x\\ln a}",
      why: 'y = ln x이면 x = eʸ. 양변을 x로 미분하면 1 = eʸ·y′(연쇄 법칙)이므로 y′ = 1/eʸ = 1/x. 그래프에서 접점을 옮겨 보자 — x = 1에서 기울기 1, x = 4에서 1/4. 다른 밑의 로그는 ln a로 나누면 된다.',
      ex: '(ln(x² + 1))′ = 2x/(x² + 1): 안쪽 미분 ÷ 안쪽.',
      exTex: "(\\ln x)'\\big|_{x=4} = \\frac{1}{4}",
      graph: {
        x: [0, 7.5], y: [-2.2, 2.6], xt: [1, 2, 4, 6], yt: [-2, -1, 0, 1, 2], xl: 'x', yl: 'y',
        slider: { label: '접점 x', min: 0.5, max: 7, step: 0.25, def: 4, fmt: v => v.toFixed(2) },
        items: p => [
          { fn: t => { if (t <= 0) return NaN; const v = Math.log(t); return v < -2.2 ? NaN : v; }, c: 'brand', w: 2.8 },
          { fn: t => Math.log(p) + (t - p) / p, c: 'warn', w: 2 },
          { pt: [p, Math.log(p)], c: 'warn', label: '기울기 1/' + p.toFixed(2), pos: 'se' }
        ],
        info: p => `x = ${p.toFixed(2)}에서 ln x = ${r4(Math.log(p))}, 기울기 1/x = <b>${r4(1 / p)}</b>`,
        caption: 'x가 커질수록 접선이 평평해진다. 기울기는 언제나 양수 — ln x는 끝없이 커지지만 점점 느려진다.'
      }
    },
    {
      title: '삼각함수의 미분',
      text: 'y = sin x의 x = 0에서 접선의 기울기는 cos 0 = □이다.',
      needs: ['dv'],
      blank: { options: ['1', '0', '−1', 'π'], answer: 0, wrong: 'cos 0 = 1.' },
      tex: "(\\sin x)' = \\cos x, \\qquad (\\cos x)' = -\\sin x \\quad (x\\text{는 라디안})",
      why: 'sin(x + h) − sin x = 2cos(x + h/2)sin(h/2)이고, 라디안에서 sin(h/2) ÷ (h/2) → 1이므로 극한은 cos x. 그래프에서 접점을 옮기면 기울기가 cos x를 따라 1 → 0 → −1 → 0 → 1로 바뀐다. 산꼭대기(x = π/2)에서 기울기 0.',
      ex: '(sin 3x)′ = 3cos 3x, (cos x)″ = −cos x — 두 번 미분하면 자기 자신의 음수.',
      exTex: "(\\sin x)'\\big|_{x=0} = \\cos 0 = 1",
      graph: {
        x: [-0.5, 7], y: [-2.2, 2.6], xt: [0, 1.57, 3.14, 4.71, 6.28], yt: [-1, 0, 1], xl: 'x (라디안)', yl: 'y',
        slider: { label: '접점 x', min: 0, max: 6.25, step: 0.25, def: 0, fmt: v => v.toFixed(2) },
        items: p => [
          { fn: t => Math.sin(t), c: 'brand', w: 2.8 },
          { fn: t => Math.cos(t), c: 'faint', w: 1.2, dash: true },
          { fn: t => { const v = Math.sin(p) + Math.cos(p) * (t - p); return Math.abs(t - p) > 1.4 ? NaN : v; }, c: 'warn', w: 2.2 },
          { pt: [p, Math.sin(p)], c: 'warn', label: '기울기 ' + r2(Math.cos(p)), pos: 'ne' }
        ],
        info: p => `x = ${p.toFixed(2)}: sin x = ${r2(Math.sin(p))}, 기울기 cos x = <b>${r2(Math.cos(p))}</b> (점선이 cos x)`,
        caption: '주황 접선의 기울기가 점선 cos x의 높이와 같다.'
      }
    }
  ],
  insight: 'aˣ의 기울기는 aˣ × ln a이고, ln a = 1이 되는 밑이 e다. 그래서 (eˣ)′ = eˣ, (ln x)′ = 1/x, (aˣ)′ = aˣ ln a, (sin x)′ = cos x, (cos x)′ = −sin x(라디안). 연쇄 법칙으로 (e^(kx))′ = k·e^(kx) — "변하는 속도 = k × 지금의 양"인 현상은 모두 e로 나타난다.',

  examples: [
    {
      tag: '성장', title: '세균이 늘어나는 속도',
      problem: '세균 수가 N(t) = 1000e^(0.2t) (t는 시간)이다. 5시간 뒤 세균이 늘어나는 속도는 1시간에 몇 마리일까?',
      steps: [
        { text: 'N′(t) = 1000 × 0.2 × e^(0.2t) = 200e^(0.2t).' },
        { text: 't = 5: 200e¹ ≈ 200 × 2.718 = 543.7.' },
        { text: '그때 세균 수 N(5) ≈ 2718마리의 20%와 같다.' }
      ],
      answer: '1시간에 약 544마리',
      tip: 'N′ = 0.2N — 속도가 언제나 지금 양의 20%다. 이것이 e의 성질이다.'
    },
    {
      tag: '감소', title: '약이 빠져나가는 속도',
      problem: '혈중 약물 농도가 C(t) = 20e^(−0.1t) mg/L (t는 시간)이다. 처음 순간과 7시간 뒤 농도가 줄어드는 속도는?',
      steps: [
        { text: 'C′(t) = 20 × (−0.1)e^(−0.1t) = −2e^(−0.1t).' },
        { text: 't = 0: −2 mg/L/h.' },
        { text: 't = 7: −2e^(−0.7) ≈ −2 × 0.497 ≈ −0.99 mg/L/h.' }
      ],
      answer: '처음 2 mg/L/h, 7시간 뒤 약 1 mg/L/h씩 감소',
      tip: '반감기(ln 2 ÷ 0.1 ≈ 6.9시간)쯤 지나면 줄어드는 속도도 절반이 된다.'
    },
    {
      tag: '로그', title: '연쇄 법칙과 ln',
      problem: 'f(x) = ln(x² + 1)의 x = 1에서의 기울기는?',
      steps: [
        { text: '바깥 ln u의 미분 1/u, 안쪽 u = x² + 1의 미분 2x.' },
        { text: 'f′(x) = 2x/(x² + 1).' },
        { text: 'x = 1: 2/2 = 1.' }
      ],
      answer: '1',
      tip: '(ln g)′ = g′/g — "안쪽의 변화율 ÷ 안쪽"은 상대 변화율, 즉 몇 %씩 변하는지다.'
    },
    {
      tag: '삼각', title: '교류 전압이 바뀌는 속도',
      problem: '가정용 전압은 V(t) = 311 sin(120πt) V(60 Hz)다. 전압이 가장 빠르게 변하는 순간의 변화율은?',
      steps: [
        { text: 'V′(t) = 311 × 120π × cos(120πt).' },
        { text: 'cos가 ±1일 때(전압이 0을 지날 때) 가장 빠르다.' },
        { text: '311 × 120π ≈ 117,000 V/s.' }
      ],
      answer: '약 11만 7천 V/s',
      tip: '전압이 0을 지나는 순간 가장 빨리 변하고, 꼭대기(311 V)에서는 변화율이 0이다.'
    }
  ],

  problems: [
    {
      level: 1, step: 2, unit: '', answer: 3, tol: 0.01,
      gen: R => { const k = R.pick([2, 3, 5, -1, -2, 0.5]); return { text: `f(x) = e^(${k}x)일 때 f′(0)의 값은?`, answer: k, hints: [`(e^(kx))′ = k·e^(kx)`, `f′(x) = ${k}e^(${k}x)`, 'e⁰ = 1'], solution: `${k}` }; },
      text: 'f(x) = e^(3x)일 때 f′(0)의 값은?',
      hints: ['(e^(kx))′ = k·e^(kx)', 'f′(x) = 3e^(3x)', 'e⁰ = 1'],
      solution: '3'
    },
    {
      level: 1, step: 3, unit: '', answer: 0.2, tol: 0.001,
      gen: R => { const a = R.pick([2, 4, 5, 8, 10, 0.5]); return { text: `y = ln x의 x = ${a}에서 접선의 기울기는?`, answer: 1 / a, hints: ['(ln x)′ = 1/x', `1 ÷ ${a}`, '로그 곡선은 갈수록 평평'], solution: `${1 / a}` }; },
      text: 'y = ln x의 x = 5에서 접선의 기울기는?',
      hints: ['(ln x)′ = 1/x', '1 ÷ 5', '로그 곡선은 갈수록 평평'],
      solution: '0.2'
    },
    {
      level: 2, step: 1, unit: '', answer: 1.0986, tol: 0.0005,
      gen: R => { const a = R.pick([2, 3, 5, 10]); const v = r4(Math.log(a)); return { text: `f(x) = ${a}ˣ일 때 f′(0)의 값은? (소수 넷째 자리)`, answer: v, hints: ['(aˣ)′ = aˣ ln a', `f′(0) = ln ${a}`, '계산기의 ln 버튼'], solution: `${v}` }; },
      text: 'f(x) = 3ˣ일 때 f′(0)의 값은? (소수 넷째 자리)',
      hints: ['(aˣ)′ = aˣ ln a', 'f′(0) = ln 3', '계산기의 ln 버튼'],
      solution: '1.0986'
    },
    {
      level: 2, step: 4, unit: '', answer: 0.5, tol: 0.001,
      gen: R => { const [t, c] = R.pick([['0', 1], ['π/3', 0.5], ['π/2', 0], ['π', -1], ['2π/3', -0.5]]); return { text: `y = sin x의 x = ${t}에서 접선의 기울기는?`, answer: c, hints: ['(sin x)′ = cos x', `cos ${t}`, 'x는 라디안'], solution: `${c}` }; },
      text: 'y = sin x의 x = π/3에서 접선의 기울기는?',
      hints: ['(sin x)′ = cos x', 'cos π/3', 'x는 라디안'],
      solution: '0.5'
    },
    {
      level: 2, step: 2, unit: '마리/시간', answer: 300, tol: 0.5,
      gen: R => { const k = R.pick([0.1, 0.2, 0.3, 0.05]), N = R.pick([1000, 1500, 2000, 4000]); const v = r1(k * N); return { text: `세균 수가 N = N₀e^(${k}t)를 따른다. 지금 ${N}마리라면 늘어나는 속도는 1시간에 몇 마리인가?`, answer: v, hints: ['dN/dt = kN', `${k} × ${N}`, 'N₀는 몰라도 된다'], solution: `${v}마리/시간` }; },
      text: '세균 수가 N = N₀e^(0.2t)를 따른다. 지금 1500마리라면 늘어나는 속도는 1시간에 몇 마리인가?',
      hints: ['dN/dt = kN', '0.2 × 1500', 'N₀는 몰라도 된다'],
      solution: '300마리/시간'
    },
    {
      level: 2, step: 2, unit: '', answer: 5.44, tol: 0.01,
      gen: R => { const x = R.pick([0, 0.5, 1, -1]); const v = r2(2 * x * Math.exp(x * x)); return { text: `f(x) = e^(x²)일 때 f′(${x})의 값은? (소수 둘째 자리)`, answer: v, hints: ['연쇄 법칙: 바깥 e^u, 안쪽 u = x²', 'f′(x) = 2x·e^(x²)', `2 × ${x} × e^${x * x}`], solution: `${v}` }; },
      text: 'f(x) = e^(x²)일 때 f′(1)의 값은? (소수 둘째 자리)',
      hints: ['연쇄 법칙: 바깥 e^u, 안쪽 u = x²', 'f′(x) = 2x·e^(x²)', '2 × 1 × e¹'],
      solution: '5.44'
    },
    {
      level: 3, step: 3, unit: '', answer: 0.25, tol: 0.001,
      gen: R => { const a = R.pick([2, 3, 5, 7, 10]), b = R.pick([2, 4, 5, 8]); return { text: `f(x) = ln(${a}x)일 때 f′(${b})의 값은?`, answer: 1 / b, hints: [`ln(${a}x) = ln ${a} + ln x`, 'ln a는 상수라 미분하면 0', `1 ÷ ${b}`], solution: `${1 / b}` }; },
      text: 'f(x) = ln(3x)일 때 f′(4)의 값은?',
      hints: ['ln(3x) = ln 3 + ln x', 'ln 3은 상수라 미분하면 0', '1 ÷ 4'],
      solution: '0.25'
    },
    {
      level: 1, step: 1, unit: '', tol: 0, choices: ['eˣ', 'xeˣ⁻¹', 'eˣ ln x', 'eˣ⁺¹'], answer: 0,
      text: '(eˣ)′는?',
      hints: ['e의 정의', '기울기 = 높이', 'x = 0에서 기울기 1'],
      solution: '(eˣ)′ = eˣ — 미분해도 그대로'
    },
    {
      level: 2, step: 4, unit: '', tol: 0, choices: ['−sin x', 'sin x', '−cos x', 'cos x'], answer: 0,
      text: '(cos x)′는? (x는 라디안)',
      hints: ['x = 0에서 cos는 꼭대기', '꼭대기를 지나면 내려간다', 'sin의 부호를 바꾼다'],
      solution: '(cos x)′ = −sin x'
    },
    {
      level: 4, step: 1, unit: '번', answer: 37, tol: 1,
      passage: '여러 사람이 이름을 적은 쪽지를 모아 섞은 뒤 하나씩 뽑는다(비밀 산타). 아무도 자기 이름을 뽑지 않을 확률은 사람 수 n이 커질수록 1/e ≈ 0.3679에 빠르게 다가간다. n = 5만 되어도 0.3667, n = 10이면 0.367879로 소수 넷째 자리까지 같다.',
      gen: R => { const T = R.pick([100, 200, 500, 1000]); const v = Math.round(T / E); return { text: `10명이 비밀 산타 뽑기를 ${T}번 했다. 아무도 자기 이름을 뽑지 않은 경우는 약 몇 번 나올까? (정수로)`, answer: v, hints: ['확률 ≈ 1/e ≈ 0.3679', `${T} × 0.3679`, '반올림'], solution: `약 ${v}번` }; },
      text: '10명이 비밀 산타 뽑기를 100번 했다. 아무도 자기 이름을 뽑지 않은 경우는 약 몇 번 나올까? (정수로)',
      hints: ['확률 ≈ 1/e ≈ 0.3679', '100 × 0.3679', '반올림'],
      solution: '약 37번'
    }
  ],

  application: {
    title: '양식 물고기, 언제 출하할까',
    sim: 'plot',
    story: '양식장의 물고기 한 마리 무게는 w(t) = 5(1 − e^(−0.2t)) kg(t는 개월)로 자라고, kg당 1만 원에 팔린다. 사료와 관리비는 한 마리에 매달 2천 원이 든다. 이익 P(t) = 50(1 − e^(−0.2t)) − 2t(천 원)이 가장 클 때 출하하고 싶지만, 날씨와 일손 때문에 정확히 그날은 어렵다. 최대 이익의 95% 이상을 얻을 수 있는 출하 시기는?',
    tex: "P'(t) = 50 \\times 0.2\\,e^{-0.2t} - 2 = 10e^{-0.2t} - 2 = 0 \\;\\Rightarrow\\; t = 5\\ln 5 \\approx 8.0",
    assumption: '성장 곡선과 가격·비용은 설명을 위해 단순화한 모형이다. 가격 변동과 폐사는 무시했다.',
    plot: {
      label: '출하 시기 t', unit: '개월', min: 0, max: 20, step: 0.5, def: 4,
      xTicks: [0, 4, 8, 12, 16, 20], xFmt: t => t + '', yMax: 30, yLabel: '한 마리 이익 (천 원)',
      f: t => profit(t),
      good: t => profit(t) >= 0.95 * PMAX,
      lines: [{ y: r1(0.95 * PMAX), label: '최대의 95%' }],
      result: t => { const P = profit(t), g = 10 * Math.exp(-0.2 * t); return { info: `t = ${t}개월 → 이익 <b>${r2(P)}천 원</b>, 한 달 더 키우면 몸값 +${r2(g)}천 원 vs 비용 2천 원`, text: P >= 0.95 * PMAX ? '출하하기 좋은 때!' : g > 2 ? '아직 빨리 자란다 — 더 키우자' : '자라는 값보다 비용이 크다 — 늦었다', ok: P >= 0.95 * PMAX }; }
    },
    problem: {
      unit: '개월', answer: 8.05, tol: 0.05, step: 2, needs: ['dv'],
      gen: R => { const [k, c] = R.pick([[0.2, 2], [0.2, 1], [0.1, 1], [0.25, 2.5], [0.1, 2]]); const t = r2(Math.log(50 * k / c) / k); return { text: `한 마리 이익이 P(t) = 50(1 − e^(−${k}t)) − ${c}t(천 원)일 때, 이익이 가장 큰 출하 시기는 몇 개월인가? (소수 둘째 자리)`, answer: t, hints: [`P′(t) = ${50 * k}e^(−${k}t) − ${c}`, `e^(−${k}t) = ${c} ÷ ${50 * k}`, `t = ln(${r2(50 * k / c)}) ÷ ${k}`], solution: `약 ${t}개월` }; },
      text: '한 마리 이익이 P(t) = 50(1 − e^(−0.2t)) − 2t(천 원)일 때, 이익이 가장 큰 출하 시기는 몇 개월인가? (소수 둘째 자리)',
      hints: ['P′(t) = 10e^(−0.2t) − 2', 'e^(−0.2t) = 2 ÷ 10', 't = ln 5 ÷ 0.2'],
      solution: '약 8.05개월'
    },
    cases: [
      { title: '수산 · 축산 · 임업', body: '양식 물고기, 가축, 조림지 나무를 언제 수확할지는 "한 기간 더 키울 때 늘어나는 가치(도함수)"와 "그동안의 비용"이 같아지는 때로 정한다. 성장 곡선에 지수함수가 들어간다.' },
      { title: '약학 · 의학', body: '약이 몸에서 빠져나가는 속도 C′ = −kC로 투여량과 간격을 정한다. 마취, 항생제, 방사성 의약품 모두 e^(−kt)의 미분으로 계산한다.' },
      { title: '인공지능 학습', body: '신경망은 오차를 줄이는 방향을 찾으려고 수십억 번 미분한다. 시그모이드 σ(x) = 1/(1 + e^(−x))는 σ′ = σ(1 − σ)처럼 미분이 자기 자신으로 표현되어 계산이 빠르다.' }
    ],
    conclusion: 'P′(t) = 10e^(−0.2t) − 2 = 0에서 e^(−0.2t) = 0.2, t = 5 ln 5 ≈ 8.0개월에 최대 이익 약 23.9천 원이다. 95% 이상인 시기는 약 6~10.5개월. 출하가 늦을 때의 손해가 이를 때보다 천천히 커지는 것은, 늦으면 비용만 일정하게 쌓이지만 이르면 아직 빠르게 자라는 몸값을 놓치기 때문이다. "한 달 더 키운 값 = 한 달 비용"이 되는 순간이 최적 — 도함수가 0인 곳이다.'
  },

  next: [
    { level: '대학', title: '미분방정식', why: 'dy/dt = ky의 해가 바로 e^(kt).' },
    { level: '대학', title: '테일러 급수', why: 'eˣ = 1 + x + x²/2! + … — e를 계산하는 가장 빠른 방법.' },
    { level: '대학', title: '복소수와 오일러 공식', why: 'e^(iθ) = cos θ + i sin θ.' }
  ]
  };
})();
