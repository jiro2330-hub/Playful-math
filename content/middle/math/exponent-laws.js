// 단원 콘텐츠: 중등 수학 — 지수법칙과 다항식의 계산
window.UNITS = window.UNITS || {};
window.UNITS['exponent-laws'] = {
  id: 'exponent-laws',
  subject: 'math',
  level: 'middle',
  title: '지수법칙과 다항식의 계산',
  summaryTex: 'a^m \\times a^n = a^{m+n}, \\quad (a^m)^n = a^{mn}, \\quad (a + b)^2 = a^2 + 2ab + b^2',
  style: 'sketch',
  question: {
    title: '종이를 42번 접으면 정말 달까지 닿을까?',
    body: '두께 0.1 mm인 종이를 반으로 접으면 0.2 mm, 한 번 더 접으면 0.4 mm. 접을 때마다 두께가 2배가 된다. 10번 접으면 겨우 10 cm 남짓인데, 42번 접으면 계산상 약 44만 km로 달까지의 거리(약 38만 km)를 넘는다. 같은 수를 거듭 곱하는 "거듭제곱"은 상상보다 훨씬 빨리 커진다. 이 거대한 수를 다루는 규칙이 지수법칙이다.',
    art: 'el-intro',
    artCaption: '0.1 mm × 2⁴² ≈ 44만 km. 10번 접으면 약 10 cm, 20번이면 약 105 m, 30번이면 약 107 km. 실제 종이는 몇 번 접지 못하지만 계산은 이렇게 커진다.'
  },

  prerequisites: [
    {
      id: 'expr', title: '문자와 식', level: '중등', unitId: 'algebraic-expr',
      why: '유도 1~4단계: 문자를 곱할 때 곱셈 기호를 생략하고, 분배법칙으로 괄호를 푼다.',
      refresher: 'a × a × a 는 a³ 으로 쓴다. 3 × x × y = 3xy. 분배법칙: 2(x + 5) = 2x + 10.',
      tex: 'a(b + c) = ab + ac',
      check: { q: '3(x − 4) 를 전개하면?', options: ['3x − 12', '3x − 4', 'x − 12', '3x + 12'], answer: 0, explain: '3 × x − 3 × 4' }
    },
    {
      id: 'int', title: '정수의 곱셈', level: '중등', unitId: 'integers',
      why: '유도 2·4단계: 음수를 거듭제곱하거나 부호가 다른 항을 곱한다.',
      refresher: '(−2)² = 4, (−2)³ = −8. 음수를 짝수 번 곱하면 양수, 홀수 번 곱하면 음수.',
      tex: '(-2)^3 = -8',
      check: { q: '(−3)² 의 값은?', options: ['9', '−9', '6', '−6'], answer: 0, explain: '(−3) × (−3) = 9' }
    },
    {
      id: 'area', title: '직사각형의 넓이', level: '초등', unitId: 'area-polygon',
      why: '유도 4단계: (a + b)² 을 정사각형 넓이 그림으로 본다.',
      refresher: '직사각형의 넓이 = 가로 × 세로. 큰 직사각형을 작은 직사각형 여러 개로 나누면 넓이의 합이 같다.',
      tex: '(a + b) \\times c = ac + bc',
      check: { q: '가로 7, 세로 5 직사각형을 가로 3과 4로 나누면 두 넓이는?', options: ['15와 20', '21과 12', '10과 25', '35와 0'], answer: 0, explain: '3 × 5 = 15, 4 × 5 = 20' }
    }
  ],
  chain: {
    before: [{ title: '문자와 식', level: '중등', unitId: 'algebraic-expr' }, { title: '정수와 유리수', level: '중등', unitId: 'integers' }],
    after: [{ title: '인수분해', level: '중등', unitId: 'factorization' }, { title: '지수·로그와 복리', level: '고등', unitId: 'exponential' }]
  },

  story: {
    lead: '"몇 번 곱했나"를 세는 작은 숫자 하나가 큰 수의 계산을 덧셈으로 바꾼다.',
    terms: [
      { term: '거듭제곱', hanja: '거듭 + 제곱(諸乘)', meaning: '같은 수나 문자를 여러 번 곱한 것. 2 × 2 × 2 = 2³ 은 "2의 세제곱".', trap: '2³ 은 2 × 3 = 6 이 아니라 2 × 2 × 2 = 8 이다.' },
      { term: '밑과 지수', hanja: '指數 — 가리킬 지, 셈 수', meaning: 'aⁿ 에서 곱하는 수 a가 밑, 몇 번 곱했는지를 가리키는 작은 수 n이 지수.', trap: '−2² 은 −(2²) = −4 이고, (−2)² = 4 다. 괄호가 밑을 정한다.' },
      { term: '다항식', hanja: '多項式 — 많을 다, 항목 항', meaning: '3x² − 2x + 5 처럼 항이 하나 이상 더하기·빼기로 이어진 식. 항이 하나뿐이면 단항식.', trap: '동류항(문자와 지수가 같은 항)끼리만 더할 수 있다. x² + x 는 더 줄어들지 않는다.' },
      { term: '전개', hanja: '展開 — 펼 전, 열 개', meaning: '괄호로 묶인 곱을 분배법칙으로 풀어 다항식으로 늘어놓는 것. (x + 2)(x + 3) = x² + 5x + 6.', trap: '(a + b)² 을 a² + b² 으로 펼치면 안 된다. 가운데 2ab가 빠진다.' }
    ],
    history: [
      { when: '기원전 3세기', who: '아르키메데스 (시라쿠사)', title: '우주를 채울 모래알', body: '『모래알을 세는 사람』에서 우주를 가득 채울 모래알 수를 세려고 큰 수를 "단계"로 나눠 이름 붙였다. 두 수를 곱하면 단계 번호가 더해진다는, 지수법칙과 같은 생각을 보였다.' },
      { when: '1484년', who: '니콜라 쉬케 (프랑스)', title: '0과 음수 지수', body: '원고 『세 부분의 학문』에서 거듭제곱의 횟수를 작은 숫자로 적고, 0이나 음수인 지수까지 다뤘다. 당시로서는 매우 앞선 생각이었다.' },
      { when: '1544년', who: '미하엘 슈티펠 (독일)', title: '"지수"라는 이름', body: '『산술 전서』에서 1, 2, 4, 8, 16… 같은 거듭제곱 아래에 0, 1, 2, 3, 4… 를 나란히 적고, 위에서 곱하면 아래에서는 더해진다는 관계를 보였다. 아래 수를 "지수(exponens)"라 불렀다.' },
      { when: '1637년', who: '데카르트 (프랑스)', title: '오른쪽 위 작은 숫자', body: '『기하학』에서 a³, a⁴ 처럼 밑의 오른쪽 위에 작은 숫자로 지수를 쓰는 방법을 널리 썼다. 오늘날의 표기가 이때 자리 잡았다.' },
      { when: '지금', who: '컴퓨터 · 과학', title: '2¹⁰과 10ⁿ', body: '컴퓨터 저장 용량은 2의 거듭제곱(2¹⁰ = 1024)으로, 과학의 아주 큰 수와 작은 수는 10의 거듭제곱(빛의 속력 3 × 10⁸ m/s)으로 쓴다. 곱하면 지수끼리 더하면 된다.', tag: '지금' },
      { when: '앞으로', who: '중·고등학교', title: '인수분해와 지수함수', body: '전개를 거꾸로 하면 인수분해, 지수를 변수로 두면 지수함수와 로그가 된다. 복리, 인구, 방사능 반감기가 모두 여기서 나온다.', tag: '앞으로' }
    ],
    principles: [
      { q: '곱하면 왜 지수끼리 더할까?', a: 'a³ × a² = (a × a × a) × (a × a). a를 3번 곱한 것에 2번 더 곱했으니 모두 5번, a⁵ 이다. 지수는 "몇 번 곱했나"를 센 수라서, 곱하기를 이어 붙이면 횟수가 더해진다.', art: 'el-p-add' },
      { q: '거듭제곱의 거듭제곱은 왜 지수끼리 곱할까?', a: '(a²)³ = a² × a² × a². a를 2번 곱한 묶음이 3개 있으니 모두 2 × 3 = 6번, a⁶ 이다. "2번씩 3묶음"이라 곱셈이 된다.', art: 'el-p-mult' },
      { q: '나누면 왜 지수끼리 뺄까?', a: 'a⁵ ÷ a² = (a × a × a × a × a) ÷ (a × a). 분모의 a 두 개가 분자의 a 두 개와 약분되어 a 세 개가 남는다. 5 − 2 = 3. 같은 지수끼리 나누면 a³ ÷ a³ = 1 이다.', art: 'el-p-sub' },
      { q: '(a + b)² 은 왜 a² + b² 이 아닐까?', a: '한 변이 a + b인 정사각형을 그려 보면 a × a 정사각형, b × b 정사각형 말고도 a × b 직사각형이 두 개 더 있다. 그래서 (a + b)² = a² + 2ab + b². 가운데 2ab를 빼먹는 것이 가장 흔한 실수다.', art: 'el-p-square' }
    ],
    funFacts: [
      { t: '체스판 첫 칸에 쌀 1톨, 다음 칸에 2톨, 그다음 4톨… 64칸을 채우려면 모두 2⁶⁴ − 1 톨, 약 1800경 톨이 필요하다는 옛이야기가 있다.', art: 'el-f-chess' },
      { t: '컴퓨터는 2진법을 써서 용량 단위가 2의 거듭제곱에 가깝다. 1 KB를 1024 바이트(2¹⁰)로 세기도 한다. 1000과 비슷해서 "킬로"라는 이름을 빌렸다.', art: 'el-f-kb' },
      { t: '2002년 미국의 고등학생 브리트니 갤리번은 아주 길고 얇은 종이로 반 접기를 12번 해냈다. 접을수록 필요한 종이 길이가 거듭제곱보다도 빨리 늘어나 그 이상은 매우 어렵다.', art: 'el-f-fold' }
    ]
  },

  derivation: [
    {
      title: '곱하면 지수끼리 더한다',
      text: '지수는 "몇 번 곱했나"를 센 수다. 2³ × 2⁴ 은 2를 3번 곱한 뒤 4번 더 곱한 것이니 2를 모두 몇 번 곱한 걸까? 2³ × 2⁴ = 2^□',
      needs: ['expr'],
      blank: { options: ['7', '12', '1', '34'], answer: 0, wrong: '(2·2·2)(2·2·2·2): 2가 3 + 4 = 7개.' },
      tex: 'a^m \\times a^n = a^{m+n}',
      why: '곱셈을 줄줄이 이어 붙이면 개수가 더해진다. 그래서 거듭제곱끼리의 곱셈은 지수의 덧셈이 된다. 큰 수 계산을 작은 수의 덧셈으로 바꾸는 이 아이디어가 나중에 로그로 발전한다.',
      ex: 'x² × x⁵ = x⁷. 10³ × 10⁴ = 10⁷ (1000 × 10000 = 10000000).',
      exTex: '10^3 \\times 10^4 = 10^7',
      graph: {
        x: [0, 10], y: [0, 1100], xt: [0, 2, 4, 6, 8, 10], yt: [0, 256, 512, 768, 1024], xl: '접은 횟수 n', yl: '두께 (0.1 mm 단위)',
        slider: { label: 'n', min: 0, max: 10, step: 1, def: 3, fmt: v => 'n = ' + v, play: 'up' },
        items: p => [
          { fn: x => Math.pow(2, x), c: 'brand', w: 2.5, label: '2ⁿ', lx: 9.3 },
          { pt: [p, Math.pow(2, p)], label: '2^' + p + ' = ' + Math.pow(2, p), pos: 'left', guide: true }
        ],
        info: p => `${p}번 접기: 2<sup>${p}</sup> = <b>${Math.pow(2, p)}</b>겹 → 두께 ${(Math.pow(2, p) * 0.1).toLocaleString('en-US')} mm`,
        caption: '한 번 더 접을 때마다 두 배. 2³ × 2⁴ = 2⁷ 은 "3번 접은 뒤 4번 더 접기"와 같다.'
      }
    },
    {
      title: '거듭제곱의 거듭제곱, 곱의 거듭제곱',
      text: '(x³)⁴ 는 x³ 을 4번 곱한 것이다. x를 3번씩 4묶음 곱했으니 x^□. 또 (2x)³ = 2x × 2x × 2x = 8x³ 처럼 괄호 안의 모든 것에 지수가 걸린다.',
      needs: ['expr', 'int'],
      blank: { options: ['12', '7', '81', '64'], answer: 0, wrong: '3개씩 4묶음 → 3 × 4.' },
      tex: '(a^m)^n = a^{mn}, \\qquad (ab)^n = a^n b^n',
      why: '같은 묶음을 n번 곱하는 것은 묶음 안의 개수를 n배 하는 것이다. 곱의 거듭제곱은 곱셈의 순서를 바꿔도 되기 때문에 각 인수에 따로따로 지수가 붙는다.',
      ex: '(a²b)³ = a⁶b³. (−3x²)² = 9x⁴.',
      exTex: '(-3x^2)^2 = 9x^4',
      detail: '(a + b)² 처럼 괄호 안이 "합"이면 이 규칙을 쓸 수 없다. (ab)ⁿ = aⁿbⁿ 은 곱일 때만 성립한다. 합은 4단계처럼 직접 전개한다.'
    },
    {
      title: '나누면 지수끼리 뺀다',
      text: '분자와 분모에서 같은 문자를 약분하면 남는 개수는 지수의 차다. x⁷ ÷ x³ = x^□',
      needs: ['expr'],
      blank: { options: ['4', '10', '21', '7/3'], answer: 0, wrong: 'x 7개 중 3개가 약분 → 7 − 3.' },
      tex: 'a^m \\div a^n = \\begin{cases} a^{m-n} & (m > n) \\\\ 1 & (m = n) \\\\ \\dfrac{1}{a^{n-m}} & (m < n) \\end{cases}',
      why: '나눗셈은 곱셈의 반대이므로 지수의 덧셈이 뺄셈으로 바뀐다. 분모 쪽이 더 많이 남으면 결과도 분모에 남는다.',
      ex: '12x⁵ ÷ 3x² = 4x³. x² ÷ x⁶ = 1/x⁴.',
      exTex: '\\frac{12x^5}{3x^2} = 4x^3'
    },
    {
      title: '다항식의 곱셈과 곱셈 공식',
      text: '(a + b)(c + d) 는 분배법칙을 두 번 써서 ac + ad + bc + bd. 같은 괄호를 두 번 곱하면 (x + 3)² = x² + □x + 9.',
      needs: ['expr', 'area'],
      blank: { options: ['6', '3', '9', '0'], answer: 0, wrong: '3x 가 두 번: 3x + 3x = 6x.' },
      tex: '(a + b)^2 = a^2 + 2ab + b^2, \\quad (a - b)^2 = a^2 - 2ab + b^2, \\quad (a + b)(a - b) = a^2 - b^2',
      why: '정사각형 그림에서 x × 3 직사각형이 두 개 생긴다. 이 공식을 거꾸로 쓰면 다음 단원의 인수분해, 이차방정식의 완전제곱식이 된다.',
      ex: '(x + 2)(x + 5) = x² + 7x + 10. 99 × 101 = (100 − 1)(100 + 1) = 9999.',
      exTex: '(x + 2)(x + 5) = x^2 + 7x + 10',
      graph: {
        x: [0, 6], y: [0, 90], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 30, 60, 90], xl: 'x', yl: '값',
        slider: { label: 'x', min: 0, max: 6, step: 0.5, def: 2, fmt: v => 'x = ' + v, play: 'up' },
        items: p => [
          { fn: x => (x + 3) * (x + 3), c: 'brand', w: 2.5, label: '(x + 3)²', lx: 4.4 },
          { fn: x => x * x + 9, c: 'bad', w: 2, dash: true, label: 'x² + 9 (틀린 전개)', lx: 5.1 },
          { pt: [p, (p + 3) * (p + 3)], label: String((p + 3) * (p + 3)), pos: 'left' },
          { pt: [p, p * p + 9], c: 'bad', label: String(p * p + 9), pos: 'right' }
        ],
        info: p => `x = ${p}: (x + 3)² = <b>${(p + 3) * (p + 3)}</b>, x² + 9 = ${p * p + 9} → 차이 6x = <b>${6 * p}</b>`,
        caption: '두 곡선의 차이가 정확히 6x. 빠진 직사각형 두 개(3x + 3x)다.'
      }
    }
  ],
  insight: '지수는 "몇 번 곱했나"를 센 수다. 곱하면 지수를 더하고, 거듭제곱의 거듭제곱은 지수를 곱하고, 나누면 지수를 뺀다. 괄호 안이 곱이면 지수가 각각에 걸리지만, 합이면 분배법칙으로 전개해야 한다. (a + b)² = a² + 2ab + b² 의 가운데 2ab를 잊지 말자.',

  examples: [
    {
      tag: '지수법칙', title: '곱의 거듭제곱',
      problem: '(2a²b)³ 을 간단히 하라.',
      steps: [
        { text: '괄호 안 모든 인수에 지수 3: 2³ × (a²)³ × b³.' },
        { text: '2³ = 8, (a²)³ = a⁶.' },
        { text: '8a⁶b³.' }
      ],
      answer: '8a⁶b³',
      tip: '숫자 계수 2에도 세제곱이 걸린다. 2a⁶b³ 으로 쓰는 실수가 흔하다.'
    },
    {
      tag: '나눗셈', title: '단항식의 나눗셈',
      problem: '12x⁵y² ÷ 3x²y 를 간단히 하라.',
      steps: [
        { text: '수끼리: 12 ÷ 3 = 4.' },
        { text: '문자끼리: x⁵ ÷ x² = x³, y² ÷ y = y.' },
        { text: '4x³y.' }
      ],
      answer: '4x³y',
      tip: 'y 는 y¹ 이다. 지수 1은 생략해서 쓴다.'
    },
    {
      tag: '전개', title: '다항식 × 다항식',
      problem: '(2x − 1)(x + 3) 을 전개하라.',
      steps: [
        { text: '2x × x + 2x × 3 + (−1) × x + (−1) × 3.' },
        { text: '2x² + 6x − x − 3.' },
        { text: '동류항 정리: 2x² + 5x − 3.' }
      ],
      answer: '2x² + 5x − 3',
      tip: '항이 2개 × 2개면 곱도 4개. 다 곱했는지 개수를 세어 확인한다.'
    },
    {
      tag: '생활', title: '몇 번 접어야 1 m?',
      problem: '두께 0.1 mm 종이를 반씩 접을 때, 두께가 처음으로 1 m(1000 mm)를 넘는 것은 몇 번 접었을 때일까? (실제로 접을 수 있다고 가정)',
      steps: [
        { text: 'n번 접으면 0.1 × 2ⁿ mm. 0.1 × 2ⁿ > 1000 → 2ⁿ > 10000.' },
        { text: '2¹³ = 8192, 2¹⁴ = 16384.' },
        { text: '14번.' }
      ],
      answer: '14번',
      tip: '2¹⁰ = 1024 ≈ 1000 을 기억하면 2¹³ ≈ 8000, 2¹⁴ ≈ 16000 처럼 빠르게 어림할 수 있다.',
      graph: {
        x: [0, 16], y: [0, 7000], xt: [0, 4, 8, 12, 14, 16], yt: [0, 1000, 3000, 5000, 7000], xl: '접은 횟수', yl: '두께 (mm)',
        items: [
          { fn: x => 0.1 * Math.pow(2, x), c: 'brand', w: 2.5, label: '0.1 × 2ⁿ', lx: 15.2 },
          { fn: () => 1000, c: 'warn', w: 2, dash: true, label: '1 m', lx: 15.4 },
          { pt: [14, 1638.4], c: 'good', label: '14번: 약 1.6 m', pos: 'left', guide: true }
        ],
        caption: '13번까지는 1 m가 안 되다가 14번에 넘는다. 거듭제곱은 처음엔 느리고 나중엔 폭발한다.'
      }
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: '', answer: 7, tol: 0.001,
      gen: R => { const b = R.pick([2, 3, 5, 10]), m = R.int(2, 8), n = R.int(2, 8); return { text: `${b}^${m} × ${b}^${n} = ${b}^□ 일 때 □는?`, answer: m + n, hints: ['곱하면 지수끼리 더한다', `${b}를 ${m}번, 또 ${n}번`, `${m} + ${n}`], solution: `${b}^${m + n} → □ = ${m + n}` }; },
      text: '2^3 × 2^4 = 2^□ 일 때 □는?',
      hints: ['곱하면 지수끼리 더한다', '2를 3번, 또 4번', '3 + 4'],
      solution: '2^7 → □ = 7'
    },
    {
      level: 1, step: 2, unit: '', answer: 12, tol: 0.001,
      gen: R => { const m = R.int(2, 6), n = R.int(2, 5); return { text: `(x^${m})^${n} = x^□ 일 때 □는?`, answer: m * n, hints: ['거듭제곱의 거듭제곱은 지수끼리 곱한다', `${m}개씩 ${n}묶음`, `${m} × ${n}`], solution: `x^${m * n} → □ = ${m * n}` }; },
      text: '(x^3)^4 = x^□ 일 때 □는?',
      hints: ['거듭제곱의 거듭제곱은 지수끼리 곱한다', '3개씩 4묶음', '3 × 4'],
      solution: 'x^12 → □ = 12'
    },
    {
      level: 1, step: 3, unit: '', answer: 4, tol: 0.001,
      gen: R => { const n = R.int(2, 6), d = R.int(1, 7); const m = n + d; return { text: `x^${m} ÷ x^${n} = x^□ 일 때 □는?`, answer: d, hints: ['나누면 지수끼리 뺀다', `x ${m}개 중 ${n}개가 약분`, `${m} − ${n}`], solution: `x^${d} → □ = ${d}` }; },
      text: 'x^7 ÷ x^3 = x^□ 일 때 □는?',
      hints: ['나누면 지수끼리 뺀다', 'x 7개 중 3개가 약분', '7 − 3'],
      solution: 'x^4 → □ = 4'
    },
    {
      level: 1, step: 1, unit: '', answer: 1024, tol: 0.001,
      gen: R => { const n = R.int(5, 12); const v = Math.pow(2, n); return { text: `2^${n} 의 값은?`, answer: v, hints: ['2를 거듭 곱한다', '2^5 = 32, 2^10 = 1024', `2^${n}`], solution: `2^${n} = ${v}` }; },
      text: '2^10 의 값은?',
      hints: ['2를 거듭 곱한다', '2^5 = 32', '32 × 32'],
      solution: '2^10 = 1024'
    },
    {
      level: 2, step: 2, unit: '', answer: 8, tol: 0.001,
      gen: R => { const k = R.pick([-3, -2, 2, 3, 4, 5]), n = R.int(2, 3); const c = Math.pow(k, n); return { text: `(${k < 0 ? '(' + k + ')' : k}x)^${n} = □x^${n} 일 때 □는? (음수는 ± 버튼)`, answer: c, hints: ['괄호 안 숫자에도 지수가 걸린다', `${k}를 ${n}번 곱한다`, `(${k})^${n}`], solution: `(${k})^${n} = ${c} → ${c}x^${n}` }; },
      text: '(2x)^3 = □x^3 일 때 □는? (음수는 ± 버튼)',
      hints: ['괄호 안 숫자에도 지수가 걸린다', '2를 3번 곱한다', '(2)^3'],
      solution: '(2)^3 = 8 → 8x^3'
    },
    {
      level: 2, step: 3, unit: '', answer: 3, tol: 0.001,
      gen: R => { const q = R.int(2, 7), b = R.int(2, 5), n = R.int(1, 4), m = n + R.int(1, 4); const a = q * b; return { text: `${a}x^${m} ÷ ${b}x^${n} = ${q}x^□ 일 때 □는?`, answer: m - n, hints: ['수끼리, 문자끼리 나눈다', `${a} ÷ ${b} = ${q}`, `x^${m} ÷ x^${n} = x^(${m} − ${n})`], solution: `${q}x^${m - n} → □ = ${m - n}` }; },
      text: '12x^5 ÷ 3x^2 = 4x^□ 일 때 □는?',
      hints: ['수끼리, 문자끼리 나눈다', '12 ÷ 3 = 4', 'x^5 ÷ x^2 = x^(5 − 2)'],
      solution: '4x^3 → □ = 3'
    },
    {
      level: 2, step: 4, unit: '', answer: 6, tol: 0.001,
      gen: R => { const k = R.int(1, 9), neg = R.pick([true, false]); const c = neg ? -2 * k : 2 * k; return { text: `(x ${neg ? '−' : '+'} ${k})² = x² + □x + ${k * k} 일 때 □는? (음수는 ± 버튼)`, answer: c, hints: ['가운데 항은 두 번 생긴다', `${neg ? '−' : ''}${k}x 가 두 번`, `2 × (${neg ? -k : k})`], solution: `□ = ${c}, (x ${neg ? '−' : '+'} ${k})² = x² ${c < 0 ? '−' : '+'} ${Math.abs(c)}x + ${k * k}` }; },
      text: '(x + 3)² = x² + □x + 9 일 때 □는? (음수는 ± 버튼)',
      hints: ['가운데 항은 두 번 생긴다', '3x 가 두 번', '2 × (3)'],
      solution: '□ = 6, (x + 3)² = x² + 6x + 9'
    },
    {
      level: 2, step: 4, unit: '', answer: 10, tol: 0.001,
      gen: R => { let a = R.int(-6, 7), b = R.int(-6, 7); if (a === 0) a = 2; if (b === 0) b = -3; const f = n => n < 0 ? `− ${-n}` : `+ ${n}`; return { text: `(x ${f(a)})(x ${f(b)}) 를 전개했을 때 상수항은? (음수는 ± 버튼)`, answer: a * b, hints: ['상수항 = 두 상수의 곱', `(${a}) × (${b})`, '부호에 주의'], solution: `상수항 = ${a} × ${b} = ${a * b}` }; },
      text: '(x + 2)(x + 5) 를 전개했을 때 상수항은? (음수는 ± 버튼)',
      hints: ['상수항 = 두 상수의 곱', '(2) × (5)', '부호에 주의'],
      solution: '상수항 = 2 × 5 = 10'
    },
    {
      level: 2, step: 2, unit: '', tol: 0, choices: ['a² × a³', '(a²)³', 'a¹² ÷ a²', 'a³ + a³'], answer: 1,
      text: '다음 중 a⁶ 과 같은 것은?',
      hints: ['각각 지수법칙을 적용해 본다', 'a² × a³ = a⁵, a¹² ÷ a² = a¹⁰', 'a³ + a³ = 2a³'],
      solution: '(a²)³ = a⁶. a² × a³ = a⁵, a¹² ÷ a² = a¹⁰, a³ + a³ = 2a³'
    },
    {
      level: 4, step: 1, unit: '번', answer: 24, tol: 0.001,
      passage: '두께 0.1 mm인 종이를 반씩 접으면 n번 접었을 때 두께는 0.1 × 2ⁿ mm다(실제로 계속 접을 수 있다고 가정). 2¹⁰ = 1024 를 쓰면 어림이 쉽다.',
      gen: R => { const opts = [['1 m', 1000, 14], ['100 m', 100000, 20], ['1 km', 1000000, 24], ['에베레스트산 높이 8848 m', 8848000, 27]]; const [name, mm, n] = R.pick(opts); return { text: `두께가 처음으로 ${name}를 넘는 것은 몇 번 접었을 때일까?`, answer: n, hints: [`0.1 × 2ⁿ > ${mm.toLocaleString('en-US')} mm`, `2ⁿ > ${(mm * 10).toLocaleString('en-US')}`, `2^${n - 1} = ${Math.pow(2, n - 1).toLocaleString('en-US')}, 2^${n} = ${Math.pow(2, n).toLocaleString('en-US')}`], solution: `2^${n - 1}로는 모자라고 2^${n}에서 넘는다 → ${n}번` }; },
      text: '두께가 처음으로 1 km를 넘는 것은 몇 번 접었을 때일까?',
      hints: ['0.1 × 2ⁿ > 1,000,000 mm', '2ⁿ > 10,000,000', '2^23 = 8,388,608, 2^24 = 16,777,216'],
      solution: '2^23로는 모자라고 2^24에서 넘는다 → 24번'
    }
  ],

  application: {
    title: '종이 접기로 아파트 높이까지',
    sim: 'plot',
    story: '두께 0.1 mm(0.0001 m)인 종이를 n번 접으면 두께는 0.0001 × 2ⁿ m. 2¹⁰ ≈ 1000 이라 10번 접을 때마다 약 1000배가 된다. 10층 아파트 높이(약 30 m)를 넘으려면 몇 번 접어야 할까?',
    tex: '\\text{두께} = 0.0001 \\times 2^n\\,\\text{m}, \\qquad 2^{10} = 1024 \\approx 10^3',
    assumption: '실제 종이는 7~12번 이상 접기 어렵다. 거듭제곱이 얼마나 빨리 커지는지 보는 계산 모델이다.',
    plot: {
      label: '접은 횟수 n', unit: '번', min: 0, max: 20, step: 1, def: 10,
      xTicks: [0, 5, 10, 15, 20], xFmt: t => t, yMax: 110, yLabel: '두께 (m)',
      f: n => 0.0001 * Math.pow(2, n),
      good: n => 0.0001 * Math.pow(2, n) >= 30,
      lines: [{ y: 30, label: '아파트 10층 약 30 m' }],
      result: n => { const t = 0.0001 * Math.pow(2, n); const s = t >= 1 ? t.toFixed(1) + ' m' : (t * 100).toFixed(2) + ' cm'; return { info: `0.0001 × 2<sup>${n}</sup> = <b>${s}</b>`, text: t >= 30 ? '아파트 10층보다 높다!' : n >= 15 ? '아직 30 m 아래' : '아직 얇다 (그래프 바닥에 붙어 있음)', ok: t >= 30 }; }
    },
    problem: {
      unit: '번', answer: 19, tol: 0.001, step: 1, needs: ['expr'],
      gen: R => { const opts = [['3 m', 3, 15], ['10 m', 10, 17], ['30 m', 30, 19], ['100 m', 100, 20]]; const [name, h, n] = R.pick(opts); return { text: `두께 0.0001 m 종이를 n번 접으면 0.0001 × 2ⁿ m. 처음으로 ${name}를 넘는 n은?`, answer: n, hints: [`2ⁿ > ${(h * 10000).toLocaleString('en-US')}`, '2^10 = 1024 로 어림', `2^${n - 1} = ${Math.pow(2, n - 1).toLocaleString('en-US')}, 2^${n} = ${Math.pow(2, n).toLocaleString('en-US')}`], solution: `0.0001 × 2^${n} ≈ ${(0.0001 * Math.pow(2, n)).toFixed(1)} m → ${n}번` }; },
      text: '두께 0.0001 m 종이를 n번 접으면 0.0001 × 2ⁿ m. 처음으로 30 m를 넘는 n은?',
      hints: ['2ⁿ > 300,000', '2^10 = 1024 로 어림', '2^18 = 262,144, 2^19 = 524,288'],
      solution: '0.0001 × 2^19 ≈ 52.4 m → 19번'
    },
    cases: [
      { title: '과학의 큰 수, 작은 수', body: '지구의 질량은 약 6 × 10²⁴ kg, 원자의 지름은 약 10⁻¹⁰ m. 10의 거듭제곱으로 쓰면 곱셈과 나눗셈이 지수의 덧셈·뺄셈이 된다. 10⁸ × 10³ = 10¹¹.', tex: '10^8 \\times 10^3 = 10^{11}' },
      { title: '세균의 번식', body: '20분마다 둘로 나뉘는 세균 한 마리는 1시간 뒤 2³ = 8마리, 10시간 뒤 2³⁰ ≈ 10억 마리가 된다. 음식을 냉장 보관하는 이유다(실제로는 영양·공간 제한으로 계속 늘지는 않는다).' },
      { title: '암산 요령', body: '99 × 101 = (100 − 1)(100 + 1) = 100² − 1 = 9999. 곱셈 공식은 계산을 빠르게 하는 도구이기도 하다.', tex: '(a + b)(a - b) = a^2 - b^2' }
    ],
    conclusion: '거듭제곱은 처음엔 천천히, 나중엔 폭발적으로 커진다. 지수법칙은 이런 수를 곱하고 나눌 때 지수의 덧셈·뺄셈·곱셈으로 바꿔 준다. 다항식의 곱셈 공식을 거꾸로 쓰면 다음 단원 인수분해가 되고, 지수를 변수로 두면 고등학교의 지수함수와 로그가 된다.'
  },

  next: [
    { level: '중등', title: '인수분해', why: '곱셈 공식을 거꾸로 쓴다.' },
    { level: '중등', title: '이차방정식', why: '인수분해와 완전제곱식으로 x²이 있는 방정식을 푼다.' },
    { level: '고등', title: '지수·로그와 복리', why: '지수가 변수가 되면 복리와 성장의 수학이 된다.' }
  ]
};
