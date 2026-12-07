// 단원 콘텐츠: 대학 수학 — 복소수와 오일러 공식
window.UNITS = window.UNITS || {};
window.UNITS['euler-formula'] = (function () {
  const r2 = v => Math.round(v * 100) / 100;
  const r3 = v => Math.round(v * 1000) / 1000;
  const D = Math.PI / 180;
  const cs = (a, b) => `${r3(a)} ${b >= 0 ? '+' : '−'} ${Math.abs(r3(b))}i`;
  // e^(iπ) 급수의 부분합 S_0 … S_n
  const partial = n => { const out = [[0, 0]]; let re = 0, im = 0, tr = 1, ti = 0; for (let k = 0; k < n; k++) { re += tr; im += ti; out.push([re, im]); const nr = -ti * Math.PI / (k + 1), ni = tr * Math.PI / (k + 1); tr = nr; ti = ni; } return out; };
  const ring = (r, c) => Array.from({ length: 60 }, (_, i) => ({ seg: [[r * Math.cos(i * Math.PI / 30), r * Math.sin(i * Math.PI / 30)], [r * Math.cos((i + 1) * Math.PI / 30), r * Math.sin((i + 1) * Math.PI / 30)]], c: c || 'faint', w: 1 }));
  const resid = p => 200 * Math.abs(Math.cos(p * D / 2)); // 남은 소음(%)
  return {
  id: 'euler-formula',
  subject: 'math',
  level: 'university',
  title: '복소수와 오일러 공식',
  summaryTex: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta, \\qquad e^{i\\pi} + 1 = 0',
  style: 'sketch',
  question: {
    title: '가장 아름다운 수식이라고 불리는 이유는?',
    body: 'e^(iπ) + 1 = 0. 이 짧은 식에 수학에서 가장 중요한 다섯 수가 모두 들어 있다. 덧셈의 기준 0, 곱셈의 기준 1, 미적분에서 온 e, 원에서 온 π, 방정식에서 온 i. 서로 다른 세계에서 따로 태어난 수들이 더하기·곱하기·거듭제곱 한 번씩으로 정확히 0이 된다. 우연일까? 아니다 — "e를 허수만큼 거듭제곱하는 것은 원 위를 도는 것"이라는 한 가지 사실에서 나온다.',
    art: 'eu-intro',
    artCaption: '0, 1, e, i, π — 출신이 다른 다섯 수가 한 식에 모인다.'
  },

  prerequisites: [
    {
      id: 'ty', title: '테일러 급수', level: '대학', unitId: 'taylor',
      why: '유도 1·2단계: eˣ, cos x, sin x를 무한 다항식으로 쓰고, eˣ의 x 자리에 iθ를 넣는다.',
      refresher: 'eˣ = 1 + x + x²/2! + x³/3! + …, cos x = 1 − x²/2! + x⁴/4! − …, sin x = x − x³/3! + x⁵/5! − …',
      tex: 'e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}',
      check: { q: 'eˣ 급수에서 x⁴의 계수는?', options: ['1/24', '1/4', '1/12', '4'], answer: 0, explain: '1/4! = 1/24' }
    },
    {
      id: 'tf', title: '삼각함수', level: '고등', unitId: 'trig-function',
      why: '유도 2·4단계: 단위원 위의 점은 (cos θ, sin θ). θ는 라디안으로 잰다.',
      refresher: 'cos 60° = 1/2, sin 90° = 1, π 라디안 = 180°.',
      tex: '(\\cos\\theta,\\, \\sin\\theta), \\quad \\pi = 180^\\circ',
      check: { q: 'cos π의 값은?', options: ['−1', '1', '0', 'π'], answer: 0, explain: '180°에서 단위원의 점은 (−1, 0)' }
    },
    {
      id: 'cx', title: '복소수', level: '고등', unitId: 'complex-number',
      why: '유도 1·3·4단계: i² = −1, 복소수는 평면 위의 점, i를 곱하면 90° 회전.',
      refresher: 'i, i² = −1, i³ = −i, i⁴ = 1. |a + bi| = √(a² + b²).',
      tex: 'i^2 = -1, \\quad |a + bi| = \\sqrt{a^2 + b^2}',
      check: { q: '|1 + i|의 값은?', options: ['√2', '2', '1', '0'], answer: 0, explain: '√(1 + 1)' }
    }
  ],
  chain: {
    before: [{ title: '테일러 급수', level: '대학', unitId: 'taylor' }, { title: '복소수', level: '고등', unitId: 'complex-number' }],
    after: [{ title: '푸리에 변환', level: '대학원', unitId: 'fourier' }]
  },

  story: {
    lead: 'e를 허수 iθ만큼 거듭제곱하면 단위원 위에서 각 θ만큼 돈 점 cos θ + i sin θ가 된다. 그래서 복소수의 곱셈은 "길이는 곱하고 각은 더하기"가 되고, 반 바퀴(θ = π)를 돌면 −1에 닿는다.',
    terms: [
      { term: '오일러 공식', hanja: '公式', meaning: 'e^(iθ) = cos θ + i sin θ. 지수함수와 삼각함수가 복소수 안에서 하나로 이어진다는 식.', trap: 'θ는 라디안이다. e^(i·180)은 −1이 아니다. e^(iπ)가 −1이다.' },
      { term: '극형식', hanja: '極形式 (다할 극)', meaning: '복소수를 길이 r과 각 θ로 z = r e^(iθ)처럼 쓰는 방법. a + bi = r(cos θ + i sin θ), r = √(a² + b²).', trap: '각 θ는 하나로 정해지지 않는다. θ와 θ + 2π는 같은 점이다.' },
      { term: '드무아브르 정리', hanja: '定理', meaning: '(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ. 오일러 공식으로 보면 (e^(iθ))ⁿ = e^(inθ) — 거듭제곱하면 각이 n배.', trap: '길이가 1이 아니면 길이도 n제곱된다: (r e^(iθ))ⁿ = rⁿ e^(inθ).' },
      { term: '위상', hanja: '位相 (자리 위, 서로 상)', meaning: '같은 주기로 도는 두 진동이 원 위에서 얼마나 앞서거나 늦는지를 나타내는 각. 소리·전기·전파 계산에서 e^(iθ)의 θ에 해당한다.', trap: '위상이 180° 어긋난 같은 크기의 두 진동은 더하면 0 — 사라진다.' }
    ],
    history: [
      { when: '1707 · 1722년', who: '아브라함 드무아브르 (프랑스 · 영국)', title: '각을 n배하는 공식', body: '종교 박해를 피해 런던으로 건너간 드무아브르는 cos nθ를 cos θ로 나타내는 문제를 허수를 써서 풀었다. 오늘날 쓰는 (cos θ + i sin θ)ⁿ = cos nθ + i sin nθ 모양으로 깔끔하게 정리한 사람은 뒤에 오일러다.' },
      { when: '1712년', who: '라이프니츠 · 요한 베르누이', title: '음수의 로그 논쟁', body: 'ln(−1)은 무엇일까? 요한 베르누이는 ln(−1) = ln 1 = 0이라 했고, 라이프니츠는 그런 수는 허수일 수밖에 없다고 맞섰다. 편지로 오간 이 논쟁은 결론 없이 끝났다. 1749년 오일러가 ln(−1) = iπ(그리고 2π씩 더한 값들)라는 답을 내놓는다.' },
      { when: '1740년', who: '레온하르트 오일러 (스위스)', title: '편지 한 통', body: '오일러는 스승의 아들 요한 베르누이에게 보낸 편지에서, y″ + y = 0의 해 2 cos x와 e^(ix) + e^(−ix)가 같은 함수라고 적었다. 미분방정식을 풀다 지수함수와 삼각함수가 같은 것임을 알아챈 것이다. 이 식은 1748년 책으로 정리되어 퍼졌다.' },
      { when: '1965년', who: '쿨리 · 튜키 (미국)', title: '고속 푸리에 변환 (FFT)', body: 'IBM의 쿨리와 프린스턴의 튜키는 e^(2πik/N)이 원 위에 고르게 놓인 점들이라는 성질을 이용해, 신호를 주파수로 나누는 계산을 N² 번에서 약 N log N 번으로 줄였다. 1000개 점이면 100만 번이 1만 번이 된다. 가우스가 1805년쯤 같은 방법을 써 두고 발표하지 않았다는 사실은 나중에 알려졌다.' },
      { when: '지금', who: '소리 · 영상 · 의료', title: '원 위를 도는 수로 계산한다', body: '노이즈 캔슬링 이어폰, MRI 영상 복원, 음성 인식, 3상 전력 설비가 모두 e^(iθ)로 계산한다. 진동을 원 위를 도는 점으로 보면, 소리를 더하는 일이 화살표 더하기가 된다.', tag: '지금' },
      { when: '앞으로', who: '대학원 수학', title: '푸리에 변환', body: '어떤 신호든 여러 빠르기로 도는 e^(iωt)들의 합으로 나눌 수 있다. 음악 압축, MRI, 양자역학이 같은 수학 위에 서 있다.', tag: '앞으로' }
    ],
    principles: [
      { q: 'e를 허수만큼 거듭제곱하면 왜 원을 돌까?', a: 'f(θ) = e^(iθ)를 미분하면 i e^(iθ) — 자기 자신에 i를 곱한 것이다. i를 곱하는 것은 90° 회전이므로, 움직이는 방향(속도)이 언제나 원점에서 뻗은 방향에 수직이다. 줄에 매단 돌처럼, 늘 수직으로 움직이는 점은 원 위를 돈다. 속력 |i e^(iθ)| = 1이니 θ만큼 가면 호의 길이 θ — 바로 라디안 각 θ에 있는 점 (cos θ, sin θ)이다.', art: 'eu-p-circle' },
      { q: '급수로 보면 어떻게 갈라질까?', a: 'e^(iθ) = 1 + iθ + (iθ)²/2! + (iθ)³/3! + …에서 i의 거듭제곱은 1, i, −1, −i를 되풀이한다. 그래서 i가 없는 항(1, −θ²/2!, +θ⁴/4!, …)은 cos θ의 급수, i가 붙은 항(θ, −θ³/3!, …)은 sin θ의 급수로 정확히 갈라진다.', art: 'eu-p-series' },
      { q: '곱하면 왜 각이 더해질까?', a: '지수법칙 e^(ia) × e^(ib) = e^(i(a+b))가 복소수에서도 성립한다. 그래서 복소수의 곱셈은 "길이는 곱하고, 각은 더하기". 이 한 줄을 실수부분·허수부분으로 나누면 cos(a + b) = cos a cos b − sin a sin b, sin(a + b) = sin a cos b + cos a sin b — 외우던 덧셈정리가 저절로 나온다.', art: 'eu-p-mult' },
      { q: 'e^(iπ) + 1 = 0은 무슨 뜻일까?', a: 'e^(iπ)는 1에서 출발해 단위원을 따라 반 바퀴(π 라디안 = 180°) 돈 점, 곧 −1이다. 거기에 1을 더하면 0. "−1을 곱하는 것은 180° 회전"이라는 사실을 e, i, π로 쓴 것이다. 한 바퀴 돌면 e^(2πi) = 1로 제자리.', art: 'eu-p-five' }
    ],
    funFacts: [
      { t: '1988년 수학 잡지 「매스매티컬 인텔리전서」가 독자들에게 가장 아름다운 정리 24개에 점수를 매겨 달라고 했다. 1990년 발표된 결과에서 1위는 e^(iπ) + 1 = 0이었다.', art: 'eu-f-poll' },
      { t: '물리학자 리처드 파인먼은 열네 살 때 공책에 이 식을 적고 "수학에서 가장 놀라운 공식"이라고 썼다. 뒤에 쓴 물리학 강의 책에서는 "우리의 보석"이라고 불렀다.', art: 'eu-f-feynman' },
      { t: 'i의 i제곱은 실수다. i = e^(iπ/2)이므로 iⁱ = e^(i·i·π/2) = e^(−π/2) ≈ 0.208. 허수를 허수만큼 거듭제곱했는데 보통 소수가 나온다(각에 2π를 더하면 다른 실수 값도 나온다).', art: 'eu-f-ii' }
    ]
  },

  derivation: [
    {
      title: 'eˣ 급수에 iθ를 넣는다',
      text: '(iθ)³/3! = □ iθ³/6 이다.',
      needs: ['ty', 'cx'],
      blank: { options: ['−', '+', 'i ×', '−i ×'], answer: 0, wrong: 'i³ = i² × i = −i.' },
      tex: 'e^{i\\theta} = 1 + i\\theta + \\frac{(i\\theta)^2}{2!} + \\frac{(i\\theta)^3}{3!} + \\cdots = 1 + i\\theta - \\frac{\\theta^2}{2!} - i\\frac{\\theta^3}{3!} + \\frac{\\theta^4}{4!} + \\cdots',
      why: 'eˣ의 테일러 급수는 곱셈과 덧셈만 쓰므로 x 자리에 복소수를 넣어도 계산할 수 있다 — 이것을 e^(iθ)의 정의로 삼는다. i의 거듭제곱이 1, i, −1, −i로 돌기 때문에 항마다 90°씩 방향이 꺾인다. 그래프에서 θ = π일 때 항을 하나씩 더해 보자. 화살표가 소용돌이처럼 감기며 −1로 모인다.',
      ex: 'θ = π: 1, 1 + πi, −3.93 + 3.14i, −3.93 − 2.03i, … → −1.',
      exTex: '(i\\theta)^2 = -\\theta^2, \\quad (i\\theta)^3 = -i\\theta^3',
      graph: {
        x: [-8.6, 4.3], y: [-3.2, 5], xt: [-6, -4, -2, 0, 2], yt: [-2, 0, 2], xl: '실수', yl: '허수',
        slider: { label: '더한 항의 수', min: 1, max: 12, step: 1, def: 3, fmt: v => v + '개' },
        items: p => {
          const S = partial(p), out = [];
          for (let k = 0; k < S.length - 1; k++) out.push({ seg: [S[k], S[k + 1]], c: k === S.length - 2 ? 'warn' : 'brand', w: k === S.length - 2 ? 2.6 : 1.8 });
          out.push({ pt: [-1, 0], c: 'good', label: '−1', pos: 'sw' });
          out.push({ pt: S[S.length - 1], c: 'warn', label: `S${p}`, pos: S[S.length - 1][1] >= 0 ? 'ne' : 'se' });
          return out;
        },
        info: p => { const s = partial(p).pop(); return `항 ${p}개의 합 = <b>${cs(s[0], s[1])}</b>, −1까지 거리 ${r3(Math.hypot(s[0] + 1, s[1]))}`; },
        caption: '항마다 90°씩 꺾이는 화살표(파랑, 마지막 항 주황)가 −1(초록)로 감겨 든다.'
      }
    },
    {
      title: '실수부분은 cos, 허수부분은 sin',
      text: 'i가 없는 항 1 − θ²/2! + θ⁴/4! − …는 □ θ의 급수이다.',
      needs: ['ty', 'tf'],
      blank: { options: ['cos', 'sin', 'tan', 'ln'], answer: 0, wrong: 'θ = 0에서 1이 되는 쪽.' },
      tex: 'e^{i\\theta} = \\Big(1 - \\frac{\\theta^2}{2!} + \\frac{\\theta^4}{4!} - \\cdots\\Big) + i\\Big(\\theta - \\frac{\\theta^3}{3!} + \\frac{\\theta^5}{5!} - \\cdots\\Big) = \\cos\\theta + i\\sin\\theta',
      why: '앞 단계의 항을 i가 없는 것과 있는 것으로 모으면, 테일러 급수 단원에서 본 cos θ와 sin θ의 급수가 그대로 나온다. 그러므로 e^(iθ)는 복소평면에서 (cos θ, sin θ) — 단위원 위 각 θ인 점이다. 절댓값은 √(cos²θ + sin²θ) = 1. 그래프에서 θ를 돌려 보자.',
      ex: 'θ = π/2: e^(iπ/2) = cos 90° + i sin 90° = i.',
      exTex: 'e^{i\\pi/2} = i, \\quad |e^{i\\theta}| = 1',
      graph: {
        x: [-1.9, 1.9], y: [-1.2, 1.2], xt: [-1, 0, 1], yt: [-1, 0, 1], xl: '실수', yl: '허수',
        slider: { label: '각 θ', min: 0, max: 360, step: 5, def: 60, fmt: v => v + '°' },
        items: p => { const c = Math.cos(p * D), s = Math.sin(p * D); return [...ring(1),
          { seg: [[0, 0], [c, 0]], c: 'good', w: 3 }, { seg: [[c, 0], [c, s]], c: 'bad', w: 3 },
          { seg: [[0, 0], [c, s]], c: 'brand', w: 2.2 }, { pt: [c, s], c: 'brand', label: 'e^(iθ)', pos: c >= 0 ? (s >= 0 ? 'ne' : 'se') : (s >= 0 ? 'nw' : 'sw') }]; },
        info: p => `cos ${p}° = <b>${r3(Math.cos(p * D))}</b>(초록), sin ${p}° = <b>${r3(Math.sin(p * D))}</b>(분홍), 라디안 ${r3(p * D)}`,
        caption: '파랑 화살표 끝이 e^(iθ). 가로 그림자가 cos θ, 세로 그림자가 sin θ.'
      }
    },
    {
      title: 'θ = π: 반 바퀴',
      text: 'e^(iπ) = cos π + i sin π = □이다.',
      needs: ['tf'],
      blank: { options: ['−1', '1', '0', 'i'], answer: 0, wrong: 'cos 180° = −1, sin 180° = 0.' },
      tex: 'e^{i\\pi} = -1 \\quad\\Longrightarrow\\quad e^{i\\pi} + 1 = 0, \\qquad e^{2\\pi i} = 1',
      why: '각 π(180°)는 단위원의 반 바퀴, 그 점은 (−1, 0)이다. 양변에 1을 더하면 e^(iπ) + 1 = 0. 한 바퀴(2π)를 돌면 1로 돌아오므로 e^(iθ)는 2π마다 같은 값이 되풀이된다 — 실수 지수함수에는 없던 주기가 생긴다. 그래서 ln(−1)은 iπ 하나가 아니라 iπ + 2πik 여러 값이다.',
      ex: 'e^(3πi) = e^(πi) × e^(2πi) = −1 × 1 = −1.',
      exTex: 'e^{i\\pi} + 1 = 0'
    },
    {
      title: '곱하면 각이 더해진다: 드무아브르',
      text: '(e^(iθ))ⁿ = e^(i□θ)이다.',
      needs: ['cx'],
      blank: { options: ['n', 'n²', '1/n', '2n'], answer: 0, wrong: '지수법칙 (aᵐ)ⁿ = aᵐⁿ.' },
      tex: 'r_1 e^{i\\alpha} \\cdot r_2 e^{i\\beta} = r_1 r_2\\, e^{i(\\alpha + \\beta)}, \\qquad (\\cos\\theta + i\\sin\\theta)^n = \\cos n\\theta + i\\sin n\\theta',
      why: '복소수 a + bi를 길이 r과 각 θ로 쓰면 r e^(iθ)(극형식). 곱하면 길이는 곱해지고 각은 더해진다. 같은 수를 n번 곱하면 각이 n배 — 드무아브르 정리다. 그래프에서 e^(i30°)를 거듭 곱하면 30°씩 돌아 12번째에 제자리로 온다. zⁿ = 1의 근이 원 위에 정n각형으로 놓이는 이유도 이것이다.',
      ex: '(1 + i)⁸ = (√2 e^(iπ/4))⁸ = 16 e^(2πi) = 16.',
      exTex: '(1+i)^8 = (\\sqrt{2})^8 e^{2\\pi i} = 16',
      graph: {
        x: [-1.9, 1.9], y: [-1.2, 1.2], xt: [-1, 0, 1], yt: [-1, 0, 1], xl: '실수', yl: '허수',
        slider: { label: 'e^(i30°)를 곱한 횟수 n', min: 0, max: 12, step: 1, def: 4, fmt: v => v + '번' },
        items: p => { const out = [...ring(1)]; for (let k = 0; k <= p; k++) out.push({ pt: [Math.cos(k * 30 * D), Math.sin(k * 30 * D)], c: k === p ? 'warn' : 'faint' });
          const c = Math.cos(p * 30 * D), s = Math.sin(p * 30 * D);
          out.push({ seg: [[0, 0], [c, s]], c: 'warn', w: 2.6 }, { pt: [c, s], c: 'warn', label: `${p * 30}°`, pos: c >= -0.01 ? (s >= -0.01 ? 'ne' : 'se') : (s >= 0 ? 'nw' : 'sw') }); return out; },
        info: p => `(e^(i30°))^${p} = e^(i${p * 30}°) = <b>${cs(Math.cos(p * 30 * D), Math.sin(p * 30 * D))}</b>`,
        caption: '한 번 곱할 때마다 30°씩. 12번이면 360°로 1에 돌아온다.'
      }
    }
  ],
  insight: 'eˣ의 급수에 iθ를 넣으면 i의 거듭제곱이 1, i, −1, −i로 돌면서 실수 항은 cos θ, 허수 항은 sin θ로 갈라진다: e^(iθ) = cos θ + i sin θ. e^(iθ)는 단위원 위 각 θ인 점이고, θ = π이면 −1이라 e^(iπ) + 1 = 0. 복소수를 r e^(iθ)로 쓰면 곱셈은 길이의 곱과 각의 합이 되어, 덧셈정리와 드무아브르 정리가 지수법칙 한 줄로 나온다. 진동을 원 위의 회전으로 보는 이 관점이 소리·전기·영상 계산의 바탕이다.',

  examples: [
    {
      tag: '대입', title: 'e^(iπ/2)와 e^(iπ/3)',
      problem: 'e^(iπ/2)와 e^(iπ/3)을 a + bi 꼴로 나타내라.',
      steps: [
        { text: 'e^(iπ/2) = cos 90° + i sin 90° = 0 + i = i.' },
        { text: 'e^(iπ/3) = cos 60° + i sin 60° = 1/2 + (√3/2) i.' },
        { text: '두 수 모두 절댓값이 1 — 단위원 위의 점이다.' }
      ],
      answer: 'i, 1/2 + (√3/2)i',
      tip: 'e^(iπ/2) = i이므로 "i를 곱한다 = e^(iπ/2)를 곱한다 = 90° 회전".'
    },
    {
      tag: '거듭제곱', title: '(1 + i)⁸',
      problem: '(1 + i)⁸을 계산하라.',
      steps: [
        { text: '극형식: |1 + i| = √2, 각 45° → 1 + i = √2 e^(iπ/4).' },
        { text: '8제곱: 길이 (√2)⁸ = 16, 각 8 × 45° = 360°.' },
        { text: '16 e^(2πi) = 16.' }
      ],
      answer: '16',
      tip: '전개하면 이항계수 9개를 계산해야 한다. 극형식이면 두 줄.'
    },
    {
      tag: '덧셈정리', title: 'cos(a + b)를 공짜로',
      problem: 'e^(i(a+b)) = e^(ia) e^(ib)에서 cos(a + b)의 공식을 얻어라.',
      steps: [
        { text: '오른쪽: (cos a + i sin a)(cos b + i sin b).' },
        { text: '전개: (cos a cos b − sin a sin b) + i(sin a cos b + cos a sin b).' },
        { text: '왼쪽은 cos(a + b) + i sin(a + b). 실수부분끼리 같으므로 cos(a + b) = cos a cos b − sin a sin b.' }
      ],
      answer: 'cos(a + b) = cos a cos b − sin a sin b',
      tip: '허수부분끼리 비교하면 sin(a + b) 공식도 동시에 나온다.'
    },
    {
      tag: '진동', title: '두 진동 더하기',
      problem: '같은 주기로 진동하는 두 전압 4 sin ωt와 3 cos ωt(위상이 90° 다름)를 더하면 진폭은?',
      steps: [
        { text: '각 진동을 원 위를 도는 화살표로: 길이 4와 길이 3, 사이각 90°.' },
        { text: '화살표 합의 길이 = √(4² + 3²) = 5.' },
        { text: '합은 5 sin(ωt + φ), tan φ = 3/4 → φ ≈ 37°.' }
      ],
      answer: '5',
      tip: '4 + 3 = 7이 아니다. 두 진동이 가장 큰 순간이 서로 다르기 때문이다.'
    }
  ],

  problems: [
    {
      level: 1, step: 2, unit: '', tol: 0, choices: ['1', '0', 'θ', '√2'], answer: 0,
      text: '모든 실수 θ에 대해 |e^(iθ)|의 값은?',
      hints: ['e^(iθ) = cos θ + i sin θ', '√(cos²θ + sin²θ)', '단위원 위의 점'],
      solution: '|e^(iθ)| = √(cos²θ + sin²θ) = 1'
    },
    {
      level: 1, step: 3, unit: '', answer: 1, tol: 0.01,
      gen: R => { const k = R.int(2, 9), v = k % 2 === 0 ? 1 : -1; return { text: `e^(${k}πi)의 값은?`, answer: v, hints: ['e^(iπ) = −1', `(e^(iπ))^${k} = (−1)^${k}`, '2π마다 제자리'], solution: `${v}` }; },
      text: 'e^(4πi)의 값은?',
      hints: ['e^(iπ) = −1', '(e^(iπ))⁴ = (−1)⁴', '2π마다 제자리'],
      solution: '1'
    },
    {
      level: 2, step: 4, unit: '', answer: 15, tol: 0.01,
      gen: R => { const a = R.int(2, 6), b = R.int(2, 6); return { text: `z₁ = ${a}e^(iπ/6), z₂ = ${b}e^(iπ/3)일 때 |z₁z₂|는?`, answer: a * b, hints: ['곱하면 길이는 곱한다', `${a} × ${b}`, '각은 π/6 + π/3 = π/2'], solution: `${a * b}` }; },
      text: 'z₁ = 3e^(iπ/6), z₂ = 5e^(iπ/3)일 때 |z₁z₂|는?',
      hints: ['곱하면 길이는 곱한다', '3 × 5', '각은 π/6 + π/3 = π/2'],
      solution: '15'
    },
    {
      level: 2, step: 4, unit: '°', answer: 120, tol: 0.01,
      gen: R => { const a = 15 * R.int(1, 12), b = 15 * R.int(1, 12), c = (a + b) % 360; return { text: `각이 ${a}°인 복소수와 각이 ${b}°인 복소수를 곱한 결과의 각은? (0° 이상 360° 미만)`, answer: c, hints: ['곱하면 각은 더한다', `${a} + ${b} = ${a + b}`, '360° 이상이면 360°를 뺀다'], solution: `${c}°` }; },
      text: '각이 75°인 복소수와 각이 45°인 복소수를 곱한 결과의 각은? (0° 이상 360° 미만)',
      hints: ['곱하면 각은 더한다', '75 + 45 = 120', '360° 이상이면 360°를 뺀다'],
      solution: '120°'
    },
    {
      level: 2, step: 4, unit: '°', answer: 150, tol: 0.01,
      gen: R => { const t = 30 * R.int(1, 3), n = R.int(2, 9), c = (t * n) % 360; return { text: `(cos ${t}° + i sin ${t}°)^${n}이 단위원에서 가리키는 각은? (0° 이상 360° 미만)`, answer: c, hints: ['드무아브르: 각이 n배', `${t} × ${n} = ${t * n}`, '360°를 빼서 범위 안으로'], solution: `${c}°` }; },
      text: '(cos 30° + i sin 30°)⁵이 단위원에서 가리키는 각은? (0° 이상 360° 미만)',
      hints: ['드무아브르: 각이 n배', '30 × 5 = 150', '360°를 빼서 범위 안으로'],
      solution: '150°'
    },
    {
      level: 3, step: 4, unit: '', answer: 16, tol: 0.01,
      gen: R => { const n = R.pick([2, 4, 6, 8, 10, 12]); const r = Math.pow(2, n / 2), ang = (45 * n) % 360; const re = Math.round(r * Math.cos(ang * D)), im = Math.round(r * Math.sin(ang * D)); return { text: `(1 + i)^${n} = a + bi일 때 a + b는?`, answer: re + im, hints: ['1 + i = √2 e^(iπ/4)', `길이 (√2)^${n} = ${r}, 각 ${45 * n}°`, `= ${re} + (${im})i`], solution: `${re + im}` }; },
      text: '(1 + i)⁸ = a + bi일 때 a + b는?',
      hints: ['1 + i = √2 e^(iπ/4)', '길이 (√2)⁸ = 16, 각 360°', '= 16 + 0i'],
      solution: '16'
    },
    {
      level: 3, step: 4, unit: '°', answer: 72, tol: 0.01,
      gen: R => { const n = R.pick([3, 4, 5, 6, 8, 9, 10, 12]); return { text: `zⁿ = 1 (n = ${n})의 근들을 복소평면에 찍으면 정${n}각형이 된다. 이웃한 두 근이 원점에서 이루는 각은?`, answer: 360 / n, hints: ['근은 e^(2πik/n)', `한 바퀴를 ${n}등분`, `360 ÷ ${n}`], solution: `${360 / n}°` }; },
      text: 'z⁵ = 1의 근들을 복소평면에 찍으면 정오각형이 된다. 이웃한 두 근이 원점에서 이루는 각은?',
      hints: ['근은 e^(2πik/5)', '한 바퀴를 5등분', '360 ÷ 5'],
      solution: '72°'
    },
    {
      level: 2, step: 2, unit: '', tol: 0, choices: ['i', '1', '−1', '0'], answer: 0,
      text: 'e^(iπ/2)의 값은?',
      hints: ['cos 90° + i sin 90°', 'cos 90° = 0', 'sin 90° = 1'],
      solution: 'e^(iπ/2) = 0 + 1 · i = i'
    },
    {
      level: 3, step: 3, unit: '', answer: 0.21, tol: 0.01,
      text: 'iⁱ의 값을 소수 둘째 자리까지 구하면? (i = e^(iπ/2)를 쓴다)',
      hints: ['iⁱ = (e^(iπ/2))ⁱ', '= e^(i · i · π/2) = e^(−π/2)', 'e^(−1.5708)'],
      solution: 'e^(−π/2) ≈ 0.208 → 0.21'
    },
    {
      level: 4, step: 4, unit: 'A', answer: 10, tol: 0.01,
      passage: '건물에 들어오는 3상 전기는 크기가 같고 위상이 120°씩 다른 세 전류로 이루어진다. 세 전류를 화살표(e^(i0°), e^(i120°), e^(i240°))로 더하면 0이 되어, 공용으로 쓰는 중성선에는 전류가 흐르지 않는다. 세 상의 부하가 고르지 않으면 중성선에 전류가 흐른다. 1상이 a, 2상과 3상이 b일 때 e^(i120°) + e^(i240°) = −1이므로 중성선 전류의 크기는 |a − b|이다.',
      gen: R => { const a = R.int(10, 40), b = R.int(10, 40); return { text: `1상 전류 ${a} A, 2상과 3상 전류가 각각 ${b} A일 때 중성선 전류의 크기는 몇 A인가?`, answer: Math.abs(a - b), hints: ['합 = a + b(e^(i120°) + e^(i240°))', 'e^(i120°) + e^(i240°) = −1', `|${a} − ${b}|`], solution: `${Math.abs(a - b)} A` }; },
      text: '1상 전류 30 A, 2상과 3상 전류가 각각 20 A일 때 중성선 전류의 크기는 몇 A인가?',
      hints: ['합 = a + b(e^(i120°) + e^(i240°))', 'e^(i120°) + e^(i240°) = −1', '|30 − 20|'],
      solution: '10 A'
    }
  ],

  application: {
    title: '노이즈 캔슬링 이어폰의 위상 맞추기',
    sim: 'plot',
    story: '노이즈 캔슬링 이어폰은 마이크로 바깥 소음을 듣고, 같은 크기에 위상이 반대(180°)인 소리를 만들어 더한다. 소음을 e^(iωt), 상쇄음을 e^(i(ωt + φ))로 쓰면 남는 소리의 크기는 |1 + e^(iφ)|. 회로가 조금 늦거나 빠르면 φ가 180°에서 벗어난다. 남는 소음을 원래의 10% 이하로 줄이려면 φ를 얼마 안에 맞춰야 할까?',
    tex: '|1 + e^{i\\varphi}| = 2\\,\\Big|\\cos\\frac{\\varphi}{2}\\Big|, \\quad \\text{남은 소음} = 200\\,\\Big|\\cos\\frac{\\varphi}{2}\\Big|\\;\\%',
    assumption: '소음은 한 가지 주파수의 순음이고, 상쇄음의 크기는 소음과 똑같이 맞았다고 가정했다.',
    plot: {
      label: '상쇄음의 위상 φ', unit: '°', min: 150, max: 210, step: 1, def: 165,
      xTicks: [150, 165, 180, 195, 210], xFmt: t => t + '°', yMax: 60, yLabel: '남은 소음 (%)',
      f: t => resid(t),
      good: t => resid(t) <= 10,
      lines: [{ y: 10, label: '10%' }],
      result: t => { const v = resid(t); return { info: `|1 + e^(i${t}°)| = ${r3(v / 100)} → 남은 소음 <b>${r2(v)}%</b>`, text: v <= 10 ? (t === 180 ? '완벽한 반대 위상 — 소음이 사라진다' : '소음이 충분히 줄었다!') : '아직 시끄럽다 — 위상을 180°에 더 가깝게', ok: v <= 10 }; }
    },
    problem: {
      unit: '', answer: 0, tol: 0.01, step: 4, needs: ['cx'],
      gen: R => { const A = R.int(2, 9), [phi, k] = R.pick([[180, 0], [120, 1], [0, 2]]); return { text: `진폭 ${A}인 소음에 진폭 ${A}, 위상 차 ${phi}°인 소리를 더하면 남는 진폭은?`, answer: A * k, hints: [`${A}(1 + e^(i${phi}°))`, phi === 120 ? '1 + e^(i120°) = 1/2 + (√3/2)i, 크기 1' : (phi === 0 ? '같은 방향 화살표 두 개' : '반대 방향 화살표 두 개'), `|1 + e^(i${phi}°)| = ${k}`], solution: `${A * k}` }; },
      text: '진폭 5인 소음에 진폭 5, 위상 차 180°인 소리를 더하면 남는 진폭은?',
      hints: ['5(1 + e^(i180°))', '반대 방향 화살표 두 개', '|1 + e^(i180°)| = 0'],
      solution: '0'
    },
    cases: [
      { title: '3상 전력', body: '발전소와 공장 모터는 위상이 120°씩 다른 세 전류를 쓴다. e^(i0°) + e^(i120°) + e^(i240°) = 0 덕분에 귀선을 가늘게 하거나 없앨 수 있고, 모터에는 저절로 도는 자기장이 생긴다.' },
      { title: 'MRI · 음성 인식', body: 'MRI는 몸속 수소 원자핵이 도는 신호를 e^(iωt) 성분으로 나누어(푸리에 변환, FFT) 영상을 만든다. 휴대폰 음성 인식도 목소리를 같은 방법으로 주파수별로 나눈 뒤 알아듣는다.' },
      { title: '양자 컴퓨터', body: '큐비트의 상태는 복소수 계수로 쓰고, 양자 게이트 중 상당수는 계수에 e^(iθ)를 곱해 위상만 돌린다. 위상이 맞는 경로는 더해지고 어긋난 경로는 지워지는 간섭이 계산의 핵심이다.' }
    ],
    conclusion: '200|cos(φ/2)| ≤ 10이려면 |cos(φ/2)| ≤ 0.05, 곧 φ ≈ 174.3°~185.7°. 1° 간격으로 175°~185°다. 위상 오차를 ±5.7° 안에 맞춰야 한다는 뜻인데, 1000 Hz 소리는 한 주기가 1 ms이므로 5.7°는 약 16 μs(100만분의 16초)다. 그래서 노이즈 캔슬링은 시간 지연에 아주 민감하고, 주파수가 높은 소리일수록 같은 지연이 더 큰 위상 오차가 되어 잘 지워지지 않는다 — 이어폰이 낮은 웅웅 소리는 잘 지우고 높은 말소리는 덜 지우는 이유다.'
  },

  next: [
    { level: '대학원', title: '푸리에 변환', why: '신호를 e^(iωt)들의 합으로 나눈다.' },
    { level: '대학', title: '복소함수론', why: '복소수 변수의 미분과 적분 — 원을 따라 적분하면 2πi가 나온다.' },
    { level: '대학', title: '양자역학', why: '파동함수 e^(i(kx − ωt))와 슈뢰딩거 방정식.' }
  ]
  };
})();
