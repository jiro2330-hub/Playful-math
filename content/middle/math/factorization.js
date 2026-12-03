// 단원 콘텐츠: 중등 수학 — 인수분해
window.UNITS = window.UNITS || {};
window.UNITS['factorization'] = {
  id: 'factorization',
  subject: 'math',
  level: 'middle',
  title: '인수분해',
  summaryTex: 'a^2 - b^2 = (a+b)(a-b), \\quad a^2 \\pm 2ab + b^2 = (a \\pm b)^2, \\quad x^2 + (p+q)x + pq = (x+p)(x+q)',
  style: 'sketch',
  question: {
    title: '999 × 1001 을 3초 만에 암산하는 방법',
    body: '999 × 1001 은 (1000 − 1) × (1000 + 1) 이다. 이 꼴의 곱셈은 언제나 "큰 수의 제곱 − 작은 수의 제곱"과 같다. 그래서 1000² − 1² = 1000000 − 1 = 999999. 곱셈을 한 줄로 끝내는 이 공식을 거꾸로 읽으면, 덧셈·뺄셈으로 된 식을 곱셈으로 바꾸는 "인수분해"가 된다.',
    art: 'fz-intro',
    artCaption: '한 변 a인 정사각형에서 한 변 b인 정사각형을 떼어 내고, 남은 ㄱ자 모양을 잘라 붙이면 가로 a + b, 세로 a − b인 직사각형이 된다.'
  },

  prerequisites: [
    {
      id: 'expand', title: '다항식의 곱셈(전개)', level: '중등', unitId: 'exponent-laws',
      why: '유도 전체: 인수분해는 전개를 거꾸로 하는 것이다. 전개 공식을 알아야 되돌릴 수 있다.',
      refresher: '(a + b)(c + d) = ac + ad + bc + bd. 특히 (a + b)² = a² + 2ab + b², (a + b)(a − b) = a² − b².',
      tex: '(x + 2)(x + 3) = x^2 + 5x + 6',
      check: { q: '(x + 4)(x − 1) 을 전개하면?', options: ['x² + 3x − 4', 'x² − 3x − 4', 'x² + 5x − 4', 'x² + 3x + 4'], answer: 0, explain: 'x² − x + 4x − 4 = x² + 3x − 4' }
    },
    {
      id: 'gcd', title: '약수와 최대공약수', level: '초등', unitId: 'divisor-multiple',
      why: '유도 1단계: 각 항에 공통으로 들어 있는 인수(공통인수)를 찾아 묶는다.',
      refresher: '두 수를 모두 나누어떨어지게 하는 가장 큰 수가 최대공약수. 12와 18의 최대공약수는 6.',
      tex: '\\gcd(12, 18) = 6',
      check: { q: '6x² 과 9x 에 공통으로 들어 있는 가장 큰 인수는?', options: ['3x', '3', 'x', '9x'], answer: 0, explain: '수는 최대공약수 3, 문자는 공통인 x' }
    },
    {
      id: 'dist', title: '분배법칙', level: '중등', unitId: 'algebraic-expr',
      why: '유도 1단계: ab + ac = a(b + c). 분배법칙을 거꾸로 쓰면 공통인수로 묶기가 된다.',
      refresher: 'a(b + c) = ab + ac. 괄호 밖의 수를 안의 각 항에 곱한다. 거꾸로 각 항에 똑같이 곱해진 것을 밖으로 꺼낼 수 있다.',
      tex: 'a(b + c) = ab + ac',
      check: { q: '3(x + 5) 를 전개하면?', options: ['3x + 15', '3x + 5', 'x + 15', '3x + 8'], answer: 0, explain: '3 × x + 3 × 5' }
    }
  ],
  chain: {
    before: [{ title: '지수법칙과 다항식의 계산', level: '중등', unitId: 'exponent-laws' }],
    after: [{ title: '이차방정식', level: '중등', unitId: 'quadratic-equation' }, { title: '나머지정리', level: '고등', unitId: 'remainder-theorem' }]
  },

  story: {
    lead: '전개가 곱셈을 풀어 헤치는 일이라면, 인수분해는 덧셈 덩어리를 다시 곱셈으로 묶는 일이다.',
    terms: [
      { term: '인수', hanja: '因數 — 원인 인, 셈 수', meaning: '곱해서 어떤 식(수)을 만드는 재료. 6 = 2 × 3에서 2와 3, x² + 5x + 6 = (x + 2)(x + 3)에서 x + 2와 x + 3.', trap: '덧셈으로 나눈 조각은 인수가 아니다. x² + 5x + 6에서 x²은 "항"이지 인수가 아니다.' },
      { term: '인수분해', hanja: '因數分解', meaning: '다항식을 두 개 이상의 인수의 곱으로 나타내는 것. 전개의 반대 방향.', trap: '(x + 2)(x + 3)을 다시 전개해서 원래 식이 나오는지 확인하는 습관이 가장 좋은 검산이다.' },
      { term: '공통인수', hanja: '共通因數', meaning: '모든 항에 공통으로 곱해져 있는 인수. 6x² + 9x에서 3x.', trap: '공통인수를 남김없이 다 꺼내야 한다. 6x² + 9x = 3(2x² + 3x)는 x가 아직 안에 남아 있다.' },
      { term: '완전제곱식', hanja: '完全제곱式', meaning: '(a + b)² 처럼 어떤 다항식의 제곱으로 된 식. x² + 6x + 9 = (x + 3)².', trap: '가운데 항이 "양 끝 제곱근의 곱 × 2"여야 한다. x² + 6x + 8은 완전제곱식이 아니다.' }
    ],
    history: [
      { when: '기원전 300년경', who: '유클리드 (알렉산드리아)', title: '넓이로 증명한 공식', body: '『원론』 2권에서 (a + b)² = a² + 2ab + b², a² − b² = (a + b)(a − b) 같은 관계를 문자 대신 정사각형과 직사각형의 넓이로 증명했다. 이를 "기하학적 대수"라고 부른다.' },
      { when: '1643년', who: '페르마 (프랑스)', title: '두 제곱수의 차로 쪼개기', body: '큰 홀수 n을 인수분해하려고 n = a² − b² 이 되는 a, b를 찾았다. 그러면 n = (a + b)(a − b)로 곧바로 두 인수가 나온다. "페르마 인수분해법"이라 불리며 지금도 쓰인다.' },
      { when: '1801년', who: '가우스 (독일)', title: '소인수분해는 하나뿐', body: '『산술 연구』에서 모든 자연수는 순서를 빼면 단 한 가지 방법으로만 소수들의 곱으로 나뉜다는 것(산술의 기본 정리)을 엄밀히 증명했다. 다항식의 인수분해도 비슷한 성질을 가진다.' },
      { when: '1977년', who: '리베스트 · 샤미르 · 애들먼 (미국)', title: '인수분해가 어렵다는 것을 이용한 암호', body: '두 큰 소수를 곱하기는 쉽지만, 곱한 결과를 다시 인수분해하기는 엄청나게 어렵다는 점을 이용해 RSA 암호를 만들었다. 인터넷 뱅킹과 보안 접속에 오랫동안 쓰였다.' },
      { when: '지금', who: '계산 · 공학 · 컴퓨터', title: '식을 간단히', body: '공학용 계산기와 컴퓨터 대수 프로그램은 식을 인수분해해서 0이 되는 지점, 약분할 수 있는 부분을 찾는다. 암산 요령(98 × 102 = 100² − 4)도 같은 원리다.', tag: '지금' },
      { when: '앞으로', who: '중등 · 고등 수학', title: '방정식 풀기와 나머지정리', body: '이차방정식을 (x − 2)(x − 3) = 0 꼴로 바꿔 풀고, 고등학교에서는 삼차 이상의 다항식을 나머지정리와 조립제법으로 인수분해한다.', tag: '앞으로' }
    ],
    principles: [
      { q: '전개와 인수분해는 어떤 관계일까?', a: '가로 x + 2, 세로 x + 3인 직사각형의 넓이를 조각으로 나눠 세면 x² + 3x + 2x + 6 = x² + 5x + 6(전개). 거꾸로 조각들의 넓이 합 x² + 5x + 6을 보고 "가로·세로가 얼마인 직사각형인가"를 찾는 것이 인수분해다. 같은 넓이를 두 방식으로 쓴 것이다.', art: 'fz-p-rect' },
      { q: 'a² − b² 은 왜 (a + b)(a − b)일까?', a: '한 변 a인 정사각형에서 모서리의 한 변 b인 정사각형을 떼어 내면 ㄱ자 모양이 남는다. 이걸 두 조각으로 잘라 이어 붙이면 가로 a + b, 세로 a − b인 직사각형이 된다. 넓이는 그대로이니 a² − b² = (a + b)(a − b).', art: 'fz-p-diff' },
      { q: 'x² + 5x + 6 은 어떻게 쪼갤까?', a: '(x + p)(x + q) = x² + (p + q)x + pq 이다. 그러니 "더해서 5, 곱해서 6"인 두 수를 찾으면 된다. 곱이 6인 짝 (1, 6), (2, 3) 중 합이 5인 것은 (2, 3). 그래서 (x + 2)(x + 3).', art: 'fz-p-sumprod' },
      { q: '인수분해를 왜 할까?', a: '곱이 0이면 둘 중 하나는 반드시 0이다(AB = 0 → A = 0 또는 B = 0). x² − 5x + 6 = 0을 (x − 2)(x − 3) = 0으로 바꾸면 해가 x = 2, 3이라는 것이 바로 보인다. 덧셈 덩어리로는 알 수 없던 것이 곱으로 바꾸면 보인다.', art: 'fz-p-zero' }
    ],
    funFacts: [
      { t: '98 × 102 = (100 − 2)(100 + 2) = 10000 − 4 = 9996. 가운데 수가 딱 떨어지는 두 수의 곱은 "가운데 수의 제곱 − 차이의 제곱"으로 암산할 수 있다. 47 × 53 = 2500 − 9 = 2491.', art: 'fz-f-mental' },
      { t: '모든 홀수는 이웃한 두 제곱수의 차다. 7 = 16 − 9, 11 = 36 − 25, 2k + 1 = (k + 1)² − k². 정사각형에 한 줄씩 덧붙여 다음 정사각형을 만들 때 붙이는 칸 수가 바로 홀수 1, 3, 5, 7…이다.', art: 'fz-f-odd' },
      { t: '컴퓨터는 두 소수를 곱하는 일은 순식간에 하지만, 수백 자리 수를 다시 두 소수로 인수분해하는 일은 가장 빠른 슈퍼컴퓨터로도 상상할 수 없을 만큼 오래 걸린다. 이 "한쪽 방향만 쉬운" 성질이 암호의 열쇠가 된다.', art: 'fz-f-rsa' }
    ]
  },

  derivation: [
    {
      title: '공통인수로 묶기',
      text: '각 항에 똑같이 곱해진 것을 밖으로 꺼낸다(분배법칙 거꾸로). 6x² + 9x 는 두 항 모두 3x를 품고 있으니 6x² + 9x = 3x( □ ).',
      needs: ['gcd', 'dist'],
      blank: { options: ['2x + 3', '2x + 9', '6x + 9', '2x^2 + 3x'], answer: 0, wrong: '6x² ÷ 3x = 2x, 9x ÷ 3x = 3.' },
      tex: 'ma + mb = m(a + b), \\qquad 6x^2 + 9x = 3x(2x + 3)',
      why: '인수분해의 첫걸음은 언제나 공통인수부터다. 공통인수를 먼저 꺼내 두면 괄호 안이 단순해져 다음 공식을 쓰기 쉬워진다.',
      ex: '4x²y − 8xy² = 4xy(x − 2y).',
      exTex: '4x^2 y - 8xy^2 = 4xy(x - 2y)'
    },
    {
      title: '완전제곱식',
      text: '(x + a)² = x² + 2ax + a². 거꾸로 가운데 항이 "2 × (끝 항의 제곱근)"이면 완전제곱식이다. x² + 6x + 9 = (x + □)².',
      needs: ['expand'],
      blank: { options: ['3', '6', '9', '4.5'], answer: 0, wrong: '9 = 3², 가운데 6 = 2 × 3.' },
      tex: 'a^2 + 2ab + b^2 = (a + b)^2, \\qquad a^2 - 2ab + b^2 = (a - b)^2',
      why: '한 변 x + a인 정사각형은 x², a² 정사각형 하나씩과 xa 직사각형 두 개로 나뉜다. 그래서 가운데 항에 2가 붙는다. 이 2를 빠뜨리는 실수((x + 3)² = x² + 9)가 가장 흔하다.',
      ex: 'x² − 10x + 25 = (x − 5)².',
      exTex: 'x^2 - 10x + 25 = (x - 5)^2'
    },
    {
      title: '합차 공식: a² − b² = (a + b)(a − b)',
      text: '제곱에서 제곱을 빼면 합과 차의 곱이 된다. 999 × 1001 = (1000 − 1)(1000 + 1) = 1000² − 1² = □.',
      needs: ['expand'],
      blank: { options: ['999999', '1000001', '999000', '1000000'], answer: 0, wrong: '1000000 − 1.' },
      tex: 'a^2 - b^2 = (a + b)(a - b)',
      why: '(a + b)(a − b)를 전개하면 ab와 −ab가 지워져 a² − b² 만 남는다. 그래서 거꾸로 "제곱 − 제곱" 꼴을 보면 곧바로 두 인수로 나눌 수 있다.',
      ex: 'x² − 49 = (x + 7)(x − 7), 51² − 49² = 100 × 2 = 200.',
      exTex: '51^2 - 49^2 = (51 + 49)(51 - 49) = 200',
      graph: {
        x: [0, 20], y: [0, 460], xt: [0, 5, 10, 15, 20], yt: [0, 100, 200, 300, 400], xl: '떼어 낸 정사각형의 변 b', yl: '남은 넓이',
        slider: { label: 'b', min: 0, max: 20, step: 1, def: 8, fmt: v => 'a = 20, b = ' + v, play: 'up' },
        items: p => [
          { fn: b => 400 - b * b, c: 'brand', w: 2.5, label: '20² − b²', lx: 15 },
          { pt: [p, 400 - p * p], label: `${20 + p} × ${20 - p} = ${400 - p * p}`, pos: 'se', guide: true }
        ],
        info: p => `a = 20, b = ${p}: 20² − ${p}² = ${400} − ${p * p} = <b>${400 - p * p}</b> = (20 + ${p}) × (20 − ${p}) = ${20 + p} × ${20 - p}`,
        caption: '남은 넓이 a² − b² 은 언제나 (a + b) × (a − b)와 같다. b = a이면 넓이 0.'
      }
    },
    {
      title: 'x² + (p + q)x + pq = (x + p)(x + q)',
      text: '더해서 x의 계수, 곱해서 상수항이 되는 두 수 p, q를 찾는다. x² + 5x + 6: 곱이 6, 합이 5인 두 수는 2와 3이므로 x² + 5x + 6 = □.',
      needs: ['expand'],
      blank: { options: ['(x + 2)(x + 3)', '(x + 1)(x + 6)', '(x + 5)(x + 1)', '(x - 2)(x - 3)'], answer: 0, wrong: '1 × 6 = 6이지만 1 + 6 = 7. 2 + 3 = 5, 2 × 3 = 6.' },
      tex: 'x^2 + (p + q)x + pq = (x + p)(x + q)',
      why: '상수항이 음수면 p, q의 부호가 다르고, x의 계수가 음수면 큰 쪽이 음수다. x² − x − 6 = (x − 3)(x + 2). 곱의 짝을 먼저 나열하고 합을 맞추는 것이 가장 빠르다.',
      ex: 'x² − 7x + 12: 곱 12, 합 −7 → −3, −4 → (x − 3)(x − 4).',
      exTex: 'x^2 - 7x + 12 = (x - 3)(x - 4)',
      graph: {
        x: [-7, 2], y: [-4, 10], xt: [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2], yt: [-4, 0, 4, 8], xl: 'x', yl: 'y',
        slider: { label: 'c', min: 0, max: 6.25, step: 0.25, def: 6, fmt: v => 'x² + 5x + ' + v, play: 'down' },
        items: p => { const D = 25 - 4 * p; const r1 = (-5 + Math.sqrt(D)) / 2, r2 = (-5 - Math.sqrt(D)) / 2; const it = [{ fn: x => x * x + 5 * x + p, c: 'brand', w: 2.5 }, { fn: () => 0, c: 'faint', w: 1 }]; if (D >= 0) { it.push({ pt: [r1, 0], c: Number.isInteger(r1) ? 'good' : 'warn', label: String(R1(r1)), pos: 'ne' }); if (D > 0) it.push({ pt: [r2, 0], c: Number.isInteger(r2) ? 'good' : 'warn', label: String(R1(r2)), pos: 'nw' }); } return it; function R1(v) { return Math.round(v * 100) / 100; } },
        info: p => { const pairs = { 0: 'x(x + 5)', 4: '(x + 1)(x + 4)', 6: '(x + 2)(x + 3)', 6.25: '(x + 2.5)²' }; return `x² + 5x + ${p} = ${pairs[p] ? '<b>' + pairs[p] + '</b>' : '정수 계수로는 인수분해 안 됨'}`; },
        caption: '그래프가 x축과 만나는 점이 −p, −q. c = 0, 4, 6일 때 두 점이 모두 정수라 깔끔하게 인수분해된다.'
      }
    }
  ],
  insight: '인수분해는 전개를 거꾸로 하여 다항식을 곱으로 나타내는 일이다. 먼저 공통인수를 꺼내고, 완전제곱식 a² ± 2ab + b² = (a ± b)², 합차 a² − b² = (a + b)(a − b), 그리고 "합이 x의 계수, 곱이 상수항"인 두 수로 x² + (p + q)x + pq = (x + p)(x + q)를 쓴다. 곱이 0이면 인수 중 하나가 0이므로, 인수분해는 방정식을 푸는 열쇠가 된다.',

  examples: [
    {
      tag: '암산', title: '999 × 1001',
      problem: '999 × 1001 을 인수분해 공식으로 계산하라.',
      steps: [
        { text: '999 = 1000 − 1, 1001 = 1000 + 1.' },
        { text: '(1000 − 1)(1000 + 1) = 1000² − 1².' },
        { text: '1000000 − 1 = 999999.' }
      ],
      answer: '999999',
      tip: '두 수의 한가운데 수(1000)와 차이의 절반(1)을 찾으면 된다.'
    },
    {
      tag: '넓이', title: '직사각형 텃밭의 가로·세로',
      problem: '넓이가 x² + 7x + 12 (m²)인 직사각형 텃밭이 있다. 가로와 세로를 x에 대한 일차식으로 나타내라.',
      steps: [
        { text: '곱이 12, 합이 7인 두 수: (3, 4).' },
        { text: 'x² + 7x + 12 = (x + 3)(x + 4).' },
        { text: '가로 x + 3 m, 세로 x + 4 m (또는 반대).' }
      ],
      answer: '(x + 3) m, (x + 4) m',
      tip: 'x = 2면 5 m × 6 m = 30 m², 원래 식 4 + 14 + 12 = 30과 같다. 숫자를 넣어 검산하면 안심이다.'
    },
    {
      tag: '합차', title: '51² − 49²',
      problem: '51² − 49² 의 값을 구하라.',
      steps: [
        { text: 'a² − b² = (a + b)(a − b).' },
        { text: '(51 + 49)(51 − 49) = 100 × 2.' },
        { text: '200.' }
      ],
      answer: '200',
      tip: '2601 − 2401을 직접 계산하는 것보다 훨씬 빠르다.',
      graph: {
        x: [0, 60], y: [0, 3200], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 800, 1600, 2400, 3200], xl: 'n', yl: 'n²',
        items: [
          { fn: x => x * x, c: 'brand', w: 2.5, label: 'n²', lx: 55 },
          { pt: [49, 2401], label: '49² = 2401', pos: 'left', guide: true },
          { pt: [51, 2601], c: 'warn', label: '51² = 2601', pos: 'left' }
        ],
        caption: '이웃한 두 제곱수의 차이는 (합) × (차). 51² − 49² = 100 × 2.'
      }
    },
    {
      tag: '방정식', title: '인수분해로 방정식 풀기',
      problem: 'x² − 5x + 6 = 0 을 풀어라.',
      steps: [
        { text: '곱 6, 합 −5 → −2, −3.' },
        { text: '(x − 2)(x − 3) = 0.' },
        { text: 'x − 2 = 0 또는 x − 3 = 0 → x = 2 또는 x = 3.' }
      ],
      answer: 'x = 2 또는 x = 3',
      tip: '답을 원래 식에 넣어 확인: 4 − 10 + 6 = 0, 9 − 15 + 6 = 0.'
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: '', answer: 3, tol: 0.001,
      gen: R => { const g = R.pick([2, 3, 4, 5]), a = R.pick([1, 2, 3]), b = R.pick([1, 3, 5, 7]); return { text: `${g * a}x² + ${g * b}x = ${g}x(${a === 1 ? '' : a}x + □) 일 때 □ 안의 수는?`, answer: b, hints: ['공통인수 ' + g + 'x로 각 항을 나눈다', `${g * a}x² ÷ ${g}x = ${a === 1 ? '' : a}x`, `${g * b}x ÷ ${g}x = ?`], solution: `${g * b}x ÷ ${g}x = ${b}` }; },
      text: '6x² + 9x = 3x(2x + □) 일 때 □ 안의 수는?',
      hints: ['공통인수 3x로 각 항을 나눈다', '6x² ÷ 3x = 2x', '9x ÷ 3x = ?'],
      solution: '9x ÷ 3x = 3'
    },
    {
      level: 1, step: 2, unit: '', answer: 6, tol: 0.001,
      gen: R => { const a = R.int(2, 9); return { text: `x² + □x + ${a * a} 이 완전제곱식 (x + ${a})² 이 되려면 □ 안의 수는?`, answer: 2 * a, hints: ['(x + a)² = x² + 2ax + a²', `a = ${a}`, `2 × ${a}`], solution: `2 × ${a} = ${2 * a}` }; },
      text: 'x² + □x + 9 이 완전제곱식 (x + 3)² 이 되려면 □ 안의 수는?',
      hints: ['(x + a)² = x² + 2ax + a²', 'a = 3', '2 × 3'],
      solution: '2 × 3 = 6'
    },
    {
      level: 2, step: 3, unit: '', answer: 200, tol: 0.001,
      gen: R => { const m = R.pick([30, 40, 50, 60, 70, 80]), d = R.int(1, 4); const a = m + d, b = m - d; return { text: `${a}² − ${b}² 의 값은?`, answer: (a + b) * (a - b), hints: ['a² − b² = (a + b)(a − b)', `(${a} + ${b})(${a} − ${b})`, `${a + b} × ${a - b}`], solution: `${a + b} × ${a - b} = ${(a + b) * (a - b)}` }; },
      text: '51² − 49² 의 값은?',
      hints: ['a² − b² = (a + b)(a − b)', '(51 + 49)(51 − 49)', '100 × 2'],
      solution: '100 × 2 = 200'
    },
    {
      level: 2, step: 3, unit: '', answer: 9996, tol: 0.001,
      gen: R => { const m = R.pick([50, 100, 200, 1000]), k = R.int(1, 5); return { text: `${m - k} × ${m + k} 를 합차 공식으로 계산하면?`, answer: m * m - k * k, hints: [`(${m} − ${k})(${m} + ${k})`, `= ${m}² − ${k}²`, `= ${m * m} − ${k * k}`], solution: `${m * m} − ${k * k} = ${m * m - k * k}` }; },
      text: '98 × 102 를 합차 공식으로 계산하면?',
      hints: ['(100 − 2)(100 + 2)', '= 100² − 2²', '= 10000 − 4'],
      solution: '10000 − 4 = 9996'
    },
    {
      level: 2, step: 4, unit: '', answer: 3, tol: 0.001,
      gen: R => { let p = R.int(1, 8), q = R.int(1, 8); if (p === q) q = p + 1; const big = Math.max(p, q), small = Math.min(p, q); return { text: `x² + ${p + q}x + ${p * q} = (x + a)(x + b) (a < b)일 때 b의 값은?`, answer: big, hints: [`곱이 ${p * q}, 합이 ${p + q}인 두 수`, `곱이 ${p * q}인 짝을 나열해 보자`, `${small} × ${big} = ${p * q}, ${small} + ${big} = ${p + q}`], solution: `(x + ${small})(x + ${big}) 이므로 b = ${big}` }; },
      text: 'x² + 5x + 6 = (x + a)(x + b) (a < b)일 때 b의 값은?',
      hints: ['곱이 6, 합이 5인 두 수', '곱이 6인 짝을 나열해 보자', '2 × 3 = 6, 2 + 3 = 5'],
      solution: '(x + 2)(x + 3) 이므로 b = 3'
    },
    {
      level: 3, step: 4, unit: '', answer: 4, tol: 0.001,
      gen: R => { let p = R.int(1, 8), q = R.int(1, 8); if (p === q) q = p + 1; const big = Math.max(p, q), small = Math.min(p, q); return { text: `x² − ${p + q}x + ${p * q} = (x − a)(x − b) (a < b)일 때 b의 값은?`, answer: big, hints: ['(x − a)(x − b) = x² − (a + b)x + ab', `a + b = ${p + q}, ab = ${p * q}`, `${small}, ${big}`], solution: `(x − ${small})(x − ${big}) 이므로 b = ${big}` }; },
      text: 'x² − 7x + 12 = (x − a)(x − b) (a < b)일 때 b의 값은?',
      hints: ['(x − a)(x − b) = x² − (a + b)x + ab', 'a + b = 7, ab = 12', '3, 4'],
      solution: '(x − 3)(x − 4) 이므로 b = 4'
    },
    {
      level: 3, step: 4, unit: '', answer: 3, tol: 0.001,
      gen: R => { let p = R.int(1, 7), q = R.int(1, 7); if (p === q) q = p + 1; const big = Math.max(p, q), small = Math.min(p, q); return { text: `이차방정식 x² − ${p + q}x + ${p * q} = 0 의 두 해 중 큰 것은?`, answer: big, hints: ['인수분해부터', `(x − ${small})(x − ${big}) = 0`, '곱이 0이면 둘 중 하나가 0'], solution: `x = ${small} 또는 x = ${big}, 큰 해는 ${big}` }; },
      text: '이차방정식 x² − 5x + 6 = 0 의 두 해 중 큰 것은?',
      hints: ['인수분해부터', '(x − 2)(x − 3) = 0', '곱이 0이면 둘 중 하나가 0'],
      solution: 'x = 2 또는 x = 3, 큰 해는 3'
    },
    {
      level: 2, step: 2, unit: '', tol: 0, choices: ['x² + 6x + 9', 'x² + 6x + 8', 'x² + 9', 'x² + 3x + 9'], answer: 0,
      text: '다음 중 완전제곱식인 것은?',
      hints: ['(x + a)² = x² + 2ax + a²', '끝 항이 제곱수인지', '가운데 항 = 2 × a 인지'],
      solution: 'x² + 6x + 9 = (x + 3)². 9 = 3², 6 = 2 × 3'
    },
    {
      level: 2, step: 3, unit: '', tol: 0, choices: ['(x + 5)(x − 5)', '(x − 5)²', '(x + 5)²', '(x − 25)(x + 1)'], answer: 0,
      text: 'x² − 25 를 인수분해하면?',
      hints: ['제곱 − 제곱 꼴', '25 = 5²', 'a² − b² = (a + b)(a − b)'],
      solution: 'x² − 5² = (x + 5)(x − 5)'
    },
    {
      level: 4, step: 4, unit: 'm', answer: 9, tol: 0.001,
      passage: '직사각형 모양 화단의 넓이를 x에 대한 식으로 나타냈더니 x² + (p + q)x + pq (m²)가 되었다. 인수분해하면 (x + p)(x + q)이므로 가로와 세로는 x + p, x + q (m)이다.',
      gen: R => { let p = R.int(1, 6), q = R.int(1, 6); if (p === q) q = p + 1; const x = R.int(2, 8); const big = Math.max(p, q); return { text: `넓이가 x² + ${p + q}x + ${p * q} (m²)인 화단에서 x = ${x}일 때, 긴 쪽 변의 길이는 몇 m일까?`, answer: x + big, hints: [`곱 ${p * q}, 합 ${p + q} → ${Math.min(p, q)}, ${big}`, `긴 변 = x + ${big}`, `${x} + ${big}`], solution: `x + ${big} = ${x} + ${big} = ${x + big} m` }; },
      text: '넓이가 x² + 7x + 12 (m²)인 화단에서 x = 5일 때, 긴 쪽 변의 길이는 몇 m일까?',
      hints: ['곱 12, 합 7 → 3, 4', '긴 변 = x + 4', '5 + 4'],
      solution: 'x + 4 = 5 + 4 = 9 m'
    }
  ],

  application: {
    title: '화단 넓이를 56 m²로 맞추기',
    sim: 'plot',
    story: '가로 x + 3 m, 세로 x + 4 m인 직사각형 화단을 만든다. 넓이는 (x + 3)(x + 4) = x² + 7x + 12 (m²). 넓이가 정확히 56 m²가 되려면 x를 몇으로 해야 할까? x를 움직여 찾아보고, 인수분해로도 풀어 보자.',
    tex: 'x^2 + 7x + 12 = 56 \\;\\Rightarrow\\; x^2 + 7x - 44 = 0 \\;\\Rightarrow\\; (x + 11)(x - 4) = 0',
    assumption: '길이는 양수여야 하므로 x = −11은 버린다. 실제 시공에서는 테두리 블록 두께만큼 여유를 둔다.',
    plot: {
      label: 'x', unit: 'm', min: 0, max: 8, step: 0.5, def: 2,
      xTicks: [0, 2, 4, 6, 8], xFmt: t => t, yMax: 130, yLabel: '화단 넓이 (m²)',
      f: x => x * x + 7 * x + 12,
      good: x => Math.abs(x * x + 7 * x + 12 - 56) < 0.01,
      lines: [{ y: 56, label: '목표 56 m²' }],
      result: x => { const A = x * x + 7 * x + 12; return { info: `x = ${x}: (${x} + 3) × (${x} + 4) = ${x + 3} × ${x + 4} = <b>${A} m²</b>`, text: Math.abs(A - 56) < 0.01 ? '정확히 56 m²! 7 m × 8 m' : A < 56 ? '작다 — x를 늘리자' : '크다 — x를 줄이자', ok: Math.abs(A - 56) < 0.01 }; }
    },
    problem: {
      unit: 'm', answer: 4, tol: 0.001, step: 4, needs: ['expand'],
      gen: R => { const x = R.int(2, 9); const A = (x + 3) * (x + 4); return { text: `가로 x + 3, 세로 x + 4 (m)인 화단의 넓이가 ${A} m²일 때 x의 값은? (x > 0)`, answer: x, hints: [`x² + 7x + 12 = ${A}`, `x² + 7x − ${A - 12} = 0`, `(x + ${x + 7})(x − ${x}) = 0`], solution: `x = ${x} (x = −${x + 7}은 버린다)` }; },
      text: '가로 x + 3, 세로 x + 4 (m)인 화단의 넓이가 56 m²일 때 x의 값은? (x > 0)',
      hints: ['x² + 7x + 12 = 56', 'x² + 7x − 44 = 0', '(x + 11)(x − 4) = 0'],
      solution: 'x = 4 (x = −11은 버린다)'
    },
    cases: [
      { title: '암산과 검산', body: '98 × 102, 47 × 53 같은 곱셈을 합차 공식으로 순식간에 계산한다. 계산기 없이 값의 크기를 어림하거나 답을 검산할 때 쓸모 있다.' },
      { title: '인터넷 보안', body: '큰 수를 소인수분해하기 어렵다는 사실 위에 RSA 같은 공개키 암호가 세워졌다. 수학의 "어려움"이 개인 정보를 지키는 데 쓰인다.' },
      { title: '공학 계산의 단순화', body: '분수식을 약분하거나, 식이 0이 되는 지점(구조물의 처짐이 0인 곳, 신호가 사라지는 주파수)을 찾을 때 먼저 식을 인수분해한다.' }
    ],
    conclusion: '인수분해는 덧셈 덩어리를 곱셈으로 바꿔, 식의 구조를 드러낸다. 공통인수, 완전제곱식, 합차, 합과 곱의 네 가지 도구로 대부분의 이차식을 다룰 수 있다. 곱이 0이면 인수 중 하나가 0이므로, 다음 단원 이차방정식에서 인수분해는 해를 찾는 가장 빠른 방법이 된다.'
  },

  next: [
    { level: '중등', title: '이차방정식', why: '(x − a)(x − b) = 0 → x = a 또는 b.' },
    { level: '중등', title: '이차함수와 그래프', why: '인수분해한 식에서 그래프가 x축과 만나는 점이 보인다.' },
    { level: '고등', title: '나머지정리', why: '삼차 이상의 다항식 인수분해.' }
  ]
};
