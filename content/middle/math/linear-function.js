// 단원 콘텐츠: 중등 수학 — 일차함수
window.UNITS = window.UNITS || {};
window.UNITS['linear-function'] = {
  id: 'linear-function',
  subject: 'math',
  level: 'middle',
  title: '일차함수',
  summaryTex: 'y = ax + b, \\qquad a = \\frac{y\\text{의 증가량}}{x\\text{의 증가량}}, \\quad b = y\\text{절편}',
  style: 'sketch',
  question: {
    title: '택시 요금은 왜 기본요금에서 시작해 일정하게 오를까?',
    body: '택시를 타면 출발하자마자 기본요금이 찍히고, 일정 거리를 갈 때마다 같은 금액이 더해진다. 휴대폰 요금, 수도 요금, 양초가 타는 길이도 "처음 값 + 일정하게 변하는 양"이다. 이런 관계는 모두 y = ax + b 한 줄로 쓰고, 그래프는 곧은 직선이 된다. a는 얼마나 가파른지, b는 어디서 출발하는지를 알려 준다.',
    art: 'lf-intro',
    artCaption: '택시 요금은 기본요금 4,800원(b)에서 출발해 1 km마다 1,000원(a)씩 같은 만큼 올라, 그래프가 곧은 직선 y = 1000x + 4800이 된다(설명용 단순 모델).'
  },

  prerequisites: [
    {
      id: 'coord', title: '좌표평면과 그래프', level: '중등', unitId: 'coordinate',
      why: '유도 2~4단계: 점을 찍고, 그래프가 축과 만나는 점을 읽는다.',
      refresher: '점 (x, y)는 오른쪽 x, 위로 y. y축 위의 점은 x = 0, x축 위의 점은 y = 0.',
      tex: '(0,\\, b) \\in y\\text{축}, \\quad (p,\\, 0) \\in x\\text{축}',
      check: { q: 'y = 2x + 3의 그래프가 y축과 만나는 점은?', options: ['(0, 3)', '(3, 0)', '(0, 2)', '(−1.5, 0)'], answer: 0, explain: 'y축 위는 x = 0 → y = 3' }
    },
    {
      id: 'prop', title: '정비례와 반비례', level: '중등', unitId: 'direct-inverse',
      why: '유도 1·2단계: y = ax의 직선을 위아래로 옮긴 것이 y = ax + b다.',
      refresher: 'y = ax의 그래프는 원점을 지나는 직선, a가 기울기. a > 0이면 오른쪽 위로.',
      tex: 'y = ax',
      check: { q: 'y = 3x의 그래프가 지나는 점은?', options: ['(2, 6)', '(6, 2)', '(3, 0)', '(0, 3)'], answer: 0, explain: '3 × 2 = 6' }
    }
  ],
  chain: {
    before: [{ title: '좌표평면과 그래프', level: '중등', unitId: 'coordinate' }, { title: '정비례와 반비례', level: '중등', unitId: 'direct-inverse' }],
    after: [{ title: '연립방정식', level: '중등', unitId: 'simultaneous' }, { title: '등가속도 운동', level: '고등', unitId: 'uniform-acceleration' }, { title: '지수·로그와 복리', level: '고등', unitId: 'exponential' }]
  },

  story: {
    lead: '"처음 값 + 일정한 변화"를 한 줄의 직선으로.',
    terms: [
      { term: '일차함수', hanja: '一次函數', meaning: 'y = ax + b (a ≠ 0) 꼴로 나타나는 함수. x의 가장 높은 차수가 1이다.', trap: 'a = 0이면 y = b로 일차함수가 아니다(상수함수). y = x² + 1은 이차함수다.' },
      { term: '기울기', hanja: '—', meaning: 'x가 1 늘 때 y가 늘어나는 양 a. (y의 증가량) ÷ (x의 증가량)으로 어느 두 점에서 구해도 같다.', trap: 'a가 음수면 x가 늘 때 y가 준다. "증가량"이 음수일 수 있다.' },
      { term: 'y절편', hanja: '切片 — 끊을 절, 조각 편', meaning: '그래프가 y축과 만나는 점의 y좌표. x = 0일 때 y값 = b.', trap: 'y절편은 점 (0, b)의 b, 곧 하나의 수다. 점 자체와 구별한다.' },
      { term: 'x절편', hanja: '切片', meaning: '그래프가 x축과 만나는 점의 x좌표. y = 0으로 놓고 푼 x = −b/a.', trap: 'x절편을 구하는 것은 일차방정식 ax + b = 0을 푸는 것과 같다.' }
    ],
    history: [
      { when: '14세기', who: '오렘 (프랑스)', title: '변화를 선으로', body: '속도가 일정하게 늘어나는 운동을 높이가 고르게 커지는 막대들로 그렸다. 꼭대기를 이으면 곧은 비탈이 된다는 것을 알았다. 일차함수 그래프의 원형이다.' },
      { when: '1637년', who: '데카르트 (프랑스)', title: '직선의 식', body: '좌표를 도입해 직선을 x와 y의 일차식으로 나타냈다. "일차 방정식의 그래프는 직선"이라는 연결이 여기서 생겼다.' },
      { when: '1755년', who: '오일러 (스위스)', title: '함수의 정의', body: '"어떤 양이 다른 양에 따라 정해지면 함수"라는 정의를 정리했다. 일차함수는 가장 단순하면서도 쓸모가 많은 함수가 되었다.' },
      { when: '19세기', who: '공학과 경제학', title: '선형 근사', body: '복잡한 관계도 좁은 범위에서는 직선으로 근사할 수 있다는 생각이 공학, 경제학 전반에 퍼졌다. 미분은 바로 "그 점에서 가장 잘 맞는 직선의 기울기"다.' },
      { when: '지금', who: '생활 속', title: '요금표와 추세선', body: '택시·전기·통신 요금의 "기본료 + 사용량 × 단가", 스프레드시트의 추세선, 단순 선형 회귀가 모두 y = ax + b다.', tag: '지금' },
      { when: '앞으로', who: '중·고등학교', title: '연립방정식과 미분', body: '두 직선의 교점(연립방정식), 직선의 방정식과 거리, 곡선에 접하는 직선의 기울기(미분)로 이어진다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 그래프가 직선일까?', a: 'x가 1 늘 때마다 y가 항상 같은 양 a만큼 변한다. 같은 비율로 오르는 계단의 모서리를 이으면 곧은 선이 된다. 기울기가 구간마다 같다는 것이 직선이라는 뜻이다.', art: 'lf-p-line' },
      { q: 'y = ax + b는 y = ax와 어떤 관계일까?', a: '같은 x에서 y = ax + b의 값은 y = ax보다 항상 b만큼 크다. 그래서 y = ax의 직선을 y축 방향으로 b만큼 평행이동한 것이다. 기울기는 그대로, 출발점만 바뀐다.', art: 'lf-p-shift' },
      { q: '기울기는 왜 두 점 아무거나로 구해도 같을까?', a: '직선 위 두 점 사이를 계단으로 가면, 가로 1칸마다 세로 a칸이니 가로 k칸이면 세로 ak칸. 비율 ak ÷ k = a는 어느 두 점이든 같다.', art: 'lf-p-slope' },
      { q: '두 점만 알면 왜 직선이 정해질까?', a: '서로 다른 두 점을 지나는 직선은 하나뿐이다. 두 점으로 기울기 a를 구하고, 한 점을 대입해 b를 구하면 식이 완성된다.', art: 'lf-p-two' }
    ],
    funFacts: [
      { t: '도로 표지판의 "경사 10%"는 수평으로 100 m 갈 때 10 m 오른다는 뜻으로, 기울기 0.1이다. 한국 도로에서는 경사 17% 이상이면 아주 가파른 편이다.', art: 'lf-f-slope' },
      { t: '섭씨를 화씨로 바꾸는 F = 1.8C + 32도 일차함수다. 기울기 1.8, y절편 32. 두 직선(F = C와 비교)이 −40에서 만나 −40 °C = −40 °F다.', art: 'lf-f-temp' },
      { t: '촛불은 일정한 속도로 타서 남은 길이가 시간의 일차함수에 가깝다. 옛날에는 눈금을 새긴 초를 시계로 썼다.', art: 'lf-f-candle' }
    ]
  },

  derivation: [
    {
      title: 'y = ax + b: 처음 값 + 일정한 변화',
      text: '기본요금 4,800원에 1 km마다 1,000원이 더해지는 택시를 x km 타면 요금 y = 1000x + 4800. x가 1 늘 때마다 y는 항상 1000씩 는다.',
      needs: ['prop'],
      tex: 'y = ax + b \\quad (a \\ne 0)',
      why: '정비례 y = ax에 "처음부터 있는 양" b를 더한 꼴이다. 많은 요금표와 측정값이 이 모양이다.',
      ex: 'x = 0, 1, 2, 3 → y = 4800, 5800, 6800, 7800. 차이가 모두 1000.',
      exTex: '5800 - 4800 = 6800 - 5800 = 1000',
      detail: '실제 서울 택시 요금은 기본 거리(1.6 km)까지는 기본요금만, 그 뒤 일정 거리(약 131 m)마다 100원씩 오르고 시간 요금도 붙는다. 여기서는 설명을 위해 단순하게 만들었다.'
    },
    {
      title: '기울기 a: 얼마나 가파른가',
      text: '기울기는 (y의 증가량) ÷ (x의 증가량). 두 점 (1, 3), (4, 9)를 지나는 직선의 기울기는?',
      needs: ['coord'],
      blank: {
        options: ['2', '3', '6', '1/2'],
        answer: 0,
        wrong: 'y의 증가량 9 − 3 = 6, x의 증가량 4 − 1 = 3. 6 ÷ 3.'
      },
      tex: 'a = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{9 - 3}{4 - 1} = 2',
      why: '어느 두 점으로 구해도 같은 값이 나와야 직선이다. a > 0이면 오른쪽 위로, a < 0이면 오른쪽 아래로, |a|가 클수록 가파르다.',
      ex: '(0, 5), (2, 1): (1 − 5) ÷ (2 − 0) = −2. 오른쪽 아래로 내려가는 직선.',
      exTex: '\\frac{1 - 5}{2 - 0} = -2',
      graph: {
        x: [-4, 4], y: [-6, 8], xt: [-4, -2, 0, 2, 4], yt: [-6, -4, -2, 0, 2, 4, 6, 8], xl: 'x', yl: 'y',
        slider: { label: '기울기 a', min: -3, max: 3, step: 0.5, def: 2, fmt: v => 'a = ' + v, play: 'down' },
        items: p => [
          { fn: x => p * x + 1, c: 'brand', w: 2.5, label: 'y = ' + p + 'x + 1', lx: p ? Math.min(3.6, 5.5 / Math.abs(p)) : 3.6 },
          { seg: [[1, p + 1], [2, p + 1]], c: 'warn', w: 2 },
          { seg: [[2, p + 1], [2, 2 * p + 1]], c: 'warn', w: 2 },
          { text: [1.3, p + 1 - (p >= 0 ? 0.7 : -0.9)], t: '+1', c: 'warn' },
          { text: [2.15, 1.5 * p + 1], t: (p >= 0 ? '+' : '') + p, c: 'warn' },
          { pt: [0, 1], c: 'good', label: 'y절편 1', pos: 'left' }
        ],
        info: p => `x가 1 늘면 y가 <b>${p}</b> ${p > 0 ? '늘어난다 (오르막)' : p < 0 ? '줄어든다 (내리막)' : '변하지 않는다 (일차함수 아님)'}`,
        caption: '주황 계단: 가로 1칸에 세로 a칸. 기울기가 바뀌어도 y절편 (0, 1)은 그대로.'
      }
    },
    {
      title: 'y절편 b: 어디서 출발하는가',
      text: 'x = 0이면 y = b. 그래서 그래프는 점 (0, b)에서 y축과 만난다. y = ax의 직선을 위로 b만큼 옮긴 것이다. y = 2x − 3의 y절편은?',
      needs: ['coord'],
      blank: {
        options: ['-3', '2', '3', '1.5'],
        answer: 0,
        wrong: 'x = 0을 넣으면 y = 2 × 0 − 3.'
      },
      tex: 'x = 0 \\Rightarrow y = b, \\qquad y = ax + b = (y = ax)\\text{를 } y\\text{축 방향으로 } b\\text{만큼 평행이동}',
      why: '기울기가 같고 y절편만 다른 직선들은 서로 평행하다. 요금 단가는 같고 기본료만 다른 요금제들이 그렇다.',
      ex: 'y = 2x, y = 2x + 3, y = 2x − 3은 모두 평행. y절편은 0, 3, −3.',
      exTex: 'y = 2x + 3 \\parallel y = 2x - 3',
      graph: {
        x: [-4, 4], y: [-8, 10], xt: [-4, -2, 0, 2, 4], yt: [-8, -4, 0, 4, 8], xl: 'x', yl: 'y',
        slider: { label: 'y절편 b', min: -5, max: 5, step: 1, def: -3, fmt: v => 'b = ' + v, play: 'up' },
        items: p => [
          { fn: x => 2 * x, c: 'faint', w: 1.5, dash: true, label: 'y = 2x', lx: 3.8 },
          { fn: x => 2 * x + p, c: 'brand', w: 2.5, label: 'y = 2x ' + (p < 0 ? '− ' + (-p) : '+ ' + p), lx: 2.4 },
          { pt: [0, p], c: 'good', label: '(0, ' + p + ')', pos: 'right' },
          ...(p !== 0 ? [{ pt: [-p / 2, 0], c: 'warn', label: 'x절편 ' + (-p / 2), pos: 'top' }] : [])
        ],
        info: p => `y절편 <b>${p}</b>, x절편 <b>${-p / 2}</b> (2x ${p < 0 ? '− ' + (-p) : '+ ' + p} = 0의 해)`,
        caption: '점선 y = 2x를 b만큼 위아래로 옮긴 직선. 기울기는 그대로라 평행하다.'
      }
    },
    {
      title: '두 점으로 식 세우기',
      text: '두 점을 알면 ① 기울기 a를 구하고 ② 한 점을 y = ax + b에 넣어 b를 구한다. 두 점 (2, 5), (4, 9)를 지나는 직선의 식은?',
      needs: ['coord', 'prop'],
      tex: 'a = \\frac{9 - 5}{4 - 2} = 2, \\quad 5 = 2 \\times 2 + b \\Rightarrow b = 1, \\quad y = 2x + 1',
      why: '관찰한 두 값(예: 1시간 뒤 25 cm, 3시간 뒤 15 cm)만으로 전체 관계를 식으로 세워 예측할 수 있다.',
      ex: '양초가 2시간 뒤 18 cm, 5시간 뒤 12.0 cm → a = (12 − 18) ÷ 3 = −2, 18 = −4 + b → b = 22. 처음 길이 22 cm, 11시간 뒤 다 탄다.',
      exTex: 'y = -2x + 22, \\quad -2x + 22 = 0 \\Rightarrow x = 11'
    }
  ],
  insight: '일차함수 y = ax + b는 "처음 값 b에서 x가 1 늘 때마다 a씩 변하는" 관계이고, 그래프는 기울기 a, y절편 b인 직선이다. 기울기는 두 점의 (y 증가량) ÷ (x 증가량), y절편은 x = 0일 때의 y, x절편은 y = 0일 때의 x다. 두 점이면 식이 정해진다.',

  examples: [
    {
      tag: '식 세우기', title: '택시 요금',
      problem: '기본요금 4,800원에 1 km마다 1,000원이 더해진다(설명용 단순 모델). 요금 y를 거리 x의 식으로 쓰고, 12 km 탔을 때 요금을 구하라.',
      steps: [
        { text: '처음 값(y절편) 4800, 1 km당 변화(기울기) 1000.' },
        { text: 'y = 1000x + 4800.' },
        { text: 'x = 12: 12000 + 4800 = 16800원.' }
      ],
      answer: 'y = 1000x + 4800, 16,800원',
      tip: '"처음에 얼마"가 b, "~마다 얼마"가 a다. 문장에서 이 둘을 찾는다.'
    },
    {
      tag: '기울기 해석', title: '물탱크 수위',
      problem: '물탱크에서 물을 빼고 있다. 3분 뒤 수위 84 cm, 7분 뒤 60 cm였다. 기울기는 얼마이고 무엇을 뜻할까?',
      steps: [
        { text: 'a = (60 − 84) ÷ (7 − 3) = −24 ÷ 4 = −6.' },
        { text: '1분마다 수위가 6 cm씩 낮아진다.' },
        { text: '84 = −6 × 3 + b → b = 102. 처음 수위 102 cm.' }
      ],
      answer: '기울기 −6 (1분에 6 cm씩 감소)',
      tip: '기울기의 단위는 (y의 단위) ÷ (x의 단위). 여기서는 cm/분.'
    },
    {
      tag: '절편', title: '언제 다 빠질까',
      problem: '앞 예제의 물탱크(y = −6x + 102)는 몇 분 뒤 물이 다 빠질까?',
      steps: [
        { text: '다 빠짐 → y = 0. x절편을 구한다.' },
        { text: '−6x + 102 = 0 → 6x = 102.' },
        { text: 'x = 17분.' }
      ],
      answer: '17분 뒤',
      tip: 'x절편 = 일차방정식 ax + b = 0의 해. 그래프에서는 직선이 x축을 뚫는 지점.',
      graph: {
        x: [0, 20], y: [0, 110], xt: [0, 5, 10, 15, 20], yt: [0, 20, 40, 60, 80, 100], xl: '시간 x (분)', yl: '수위 y (cm)',
        items: [
          { fn: x => -6 * x + 102, c: 'brand', w: 2.5, label: 'y = −6x + 102', lx: 12 },
          { pt: [3, 84], label: '(3, 84)', pos: 'right' }, { pt: [7, 60], label: '(7, 60)', pos: 'right' },
          { pt: [0, 102], c: 'good', label: 'y절편 102', pos: 'right' }, { pt: [17, 0], c: 'warn', label: 'x절편 17', pos: 'top' }
        ],
        caption: '두 점으로 직선을 정하고, 두 축과 만나는 곳을 읽는다.'
      }
    },
    {
      tag: '비교', title: '두 요금제',
      problem: '요금제 A: 기본 10,000원 + 1 GB당 3,000원. 요금제 B: 기본 25,000원 + 1 GB당 1,500원. 몇 GB에서 요금이 같아질까?',
      steps: [
        { text: 'A: y = 3000x + 10000, B: y = 1500x + 25000.' },
        { text: '같아지는 x: 3000x + 10000 = 1500x + 25000.' },
        { text: '1500x = 15000 → x = 10 GB (둘 다 40,000원).' }
      ],
      answer: '10 GB',
      tip: '10 GB보다 적게 쓰면 기울기가 큰 A도 기본료가 싸서 유리, 많이 쓰면 B가 유리.',
      graph: {
        x: [0, 20], y: [0, 70000], xt: [0, 5, 10, 15, 20], yt: [0, 20000, 40000, 60000], xl: '데이터 x (GB)', yl: '요금 (원)',
        items: [
          { fn: x => 3000 * x + 10000, c: 'brand', w: 2.5, label: 'A', lx: 19 },
          { fn: x => 1500 * x + 25000, c: 'warn', w: 2.5, label: 'B', lx: 19.5 },
          { pt: [10, 40000], c: 'good', label: '(10, 40000)', pos: 'left', guide: true }
        ],
        caption: '기울기(단가)가 큰 A가 처음엔 싸지만 교점 이후로는 비싸다.'
      }
    }
  ],

  problems: [
    {
      level: 1, step: 3, unit: '', answer: -3, tol: 0.001,
      gen: R => { const a = R.int(-5, 5) || 2, b = R.int(-9, 9); const f = v => v < 0 ? `− ${-v}` : `+ ${v}`; return { text: `y = ${a}x ${f(b)}의 그래프의 y절편은? (음수는 ± 버튼)`, answer: b, hints: ['y절편은 x = 0일 때 y', `${a} × 0 ${f(b)}`, 'b의 값'], solution: `y절편 = ${b}` }; },
      text: 'y = 2x − 3의 그래프의 y절편은? (음수는 ± 버튼)',
      hints: ['y절편은 x = 0일 때 y', '2 × 0 − 3', 'b의 값'],
      solution: 'y절편 = -3'
    },
    {
      level: 1, step: 2, unit: '', answer: 2, tol: 0.001,
      gen: R => { const a = R.pick([-3, -2, -1, 1, 2, 3, 4]), x1 = R.int(-3, 2), dx = R.int(1, 4), b = R.int(-5, 5); const y1 = a * x1 + b, y2 = a * (x1 + dx) + b; const f = v => String(v).replace('-', '−'); return { text: `두 점 (${f(x1)}, ${f(y1)}), (${f(x1 + dx)}, ${f(y2)})를 지나는 직선의 기울기는? (음수는 ± 버튼)`, answer: a, hints: ['기울기 = (y의 증가량) ÷ (x의 증가량)', `(${y2} − (${y1})) ÷ (${x1 + dx} − (${x1}))`, `${y2 - y1} ÷ ${dx}`], solution: `${y2 - y1} ÷ ${dx} = ${a}` }; },
      text: '두 점 (1, 3), (4, 9)를 지나는 직선의 기울기는? (음수는 ± 버튼)',
      hints: ['기울기 = (y의 증가량) ÷ (x의 증가량)', '(9 − (3)) ÷ (4 − (1))', '6 ÷ 3'],
      solution: '6 ÷ 3 = 2'
    },
    {
      level: 1, step: 1, unit: '원', answer: 16800, tol: 0.5,
      gen: R => { const base = R.pick([3800, 4800, 5000]), per = R.pick([800, 1000, 1200]), x = R.int(3, 20); return { text: `기본요금 ${base.toLocaleString('en-US')}원에 1 km마다 ${per.toLocaleString('en-US')}원이 더해지는 택시(y = ${per}x + ${base})를 ${x} km 타면 요금은?`, answer: per * x + base, tol: 0.5, hints: [`x = ${x}를 넣는다`, `${per} × ${x} = ${per * x}`, `+ ${base}`], solution: `${per * x} + ${base} = ${per * x + base}원` }; },
      text: '기본요금 4,800원에 1 km마다 1,000원이 더해지는 택시(y = 1000x + 4800)를 12 km 타면 요금은?',
      hints: ['x = 12를 넣는다', '1000 × 12 = 12000', '+ 4800'],
      solution: '12000 + 4800 = 16800원'
    },
    {
      level: 2, step: 3, unit: '', answer: 1.5, tol: 0.001,
      gen: R => { const a = R.pick([-4, -2, 2, 4, 3, -3]), r = R.pick([-3, -2, -1.5, 1, 1.5, 2, 3]); const b = -a * r; if (!Number.isInteger(b)) return { text: 'y = 2x − 3의 그래프의 x절편은?', answer: 1.5, hints: ['x절편은 y = 0일 때 x', '2x − 3 = 0', 'x = 3 ÷ 2'], solution: '2x = 3 → x = 1.5' }; const f = v => v < 0 ? `− ${-v}` : `+ ${v}`; return { text: `y = ${a}x ${f(b)}의 그래프의 x절편은? (음수는 ± 버튼)`, answer: r, hints: ['x절편은 y = 0일 때 x', `${a}x ${f(b)} = 0`, `x = ${-b} ÷ ${a}`], solution: `${a}x = ${-b} → x = ${r}` }; },
      text: 'y = 2x − 3의 그래프의 x절편은?',
      hints: ['x절편은 y = 0일 때 x', '2x − 3 = 0', 'x = 3 ÷ 2'],
      solution: '2x = 3 → x = 1.5'
    },
    {
      level: 2, step: 4, unit: '', answer: 1, tol: 0.001,
      gen: R => { const a = R.pick([-3, -2, 2, 3, 4]), b = R.int(-6, 6), x1 = R.int(-2, 2), x2 = x1 + R.int(1, 3); const f = v => String(v).replace('-', '−'); return { text: `두 점 (${f(x1)}, ${f(a * x1 + b)}), (${f(x2)}, ${f(a * x2 + b)})를 지나는 직선 y = ax + b에서 b는? (음수는 ± 버튼)`, answer: b, hints: [`기울기 a = ${a * (x2 - x1)} ÷ ${x2 - x1} = ${a}`, `한 점 대입: ${a * x1 + b} = ${a} × (${x1}) + b`, `b = ${a * x1 + b} − (${a * x1})`], solution: `a = ${a}, b = ${b} → y = ${a}x ${b < 0 ? '− ' + (-b) : '+ ' + b}` }; },
      text: '두 점 (2, 5), (4, 9)를 지나는 직선 y = ax + b에서 b는? (음수는 ± 버튼)',
      hints: ['기울기 a = 4 ÷ 2 = 2', '한 점 대입: 5 = 2 × (2) + b', 'b = 5 − (4)'],
      solution: 'a = 2, b = 1 → y = 2x + 1'
    },
    {
      level: 2, step: 2, unit: '', answer: 2, tol: 0, choices: ['y = 2x + 5', 'y = −3x + 1', 'y = 0.5x − 4', 'y = x'],
      text: '다음 중 그래프가 오른쪽 아래로 내려가는(x가 늘면 y가 줄어드는) 직선은?',
      hints: ['기울기의 부호를 본다', '음수 기울기 → 내리막', '−3'],
      solution: 'y = −3x + 1 (기울기 −3 < 0)'
    },
    {
      level: 2, step: 3, unit: '', answer: 0, tol: 0, choices: ['y = 3x − 2', 'y = −3x + 4', 'y = 2x + 4', 'y = x + 3'],
      text: '직선 y = 3x + 4와 평행한 직선은?',
      hints: ['평행 = 기울기가 같다', 'y절편은 달라야 한다', '기울기 3인 것'],
      solution: 'y = 3x − 2 (기울기 3으로 같고 y절편이 다름)'
    },
    {
      level: 3, step: 4, unit: '분', answer: 17, tol: 0.001,
      gen: R => { const r = R.pick([4, 5, 6, 8]), T = R.int(10, 20), t1 = R.int(1, 4), t2 = t1 + R.int(2, 5); const h0 = r * T; return { text: `물탱크에서 일정하게 물을 뺀다. ${t1}분 뒤 수위 ${h0 - r * t1} cm, ${t2}분 뒤 ${h0 - r * t2} cm였다. 몇 분 뒤 물이 다 빠질까?`, answer: T, hints: [`기울기 = (${h0 - r * t2} − ${h0 - r * t1}) ÷ ${t2 - t1} = −${r}`, `처음 수위 b = ${h0 - r * t1} + ${r} × ${t1} = ${h0}`, `−${r}x + ${h0} = 0`], solution: `y = −${r}x + ${h0}, x절편 = ${h0} ÷ ${r} = ${T}분` }; },
      text: '물탱크에서 일정하게 물을 뺀다. 3분 뒤 수위 84 cm, 7분 뒤 60 cm였다. 몇 분 뒤 물이 다 빠질까?',
      hints: ['기울기 = (60 − 84) ÷ 4 = −6', '처음 수위 b = 84 + 6 × 3 = 102', '−6x + 102 = 0'],
      solution: 'y = −6x + 102, x절편 = 102 ÷ 6 = 17분'
    },
    {
      level: 3, step: 4, unit: 'GB', answer: 10, tol: 0.001,
      gen: R => { const opts = [[3000, 10000, 1500, 25000], [2000, 15000, 1000, 25000], [4000, 5000, 2000, 25000], [2500, 10000, 1000, 28000], [3000, 12000, 2000, 20000]]; const [a1, b1, a2, b2] = R.pick(opts); const x = (b2 - b1) / (a1 - a2); return { text: `요금제 A는 기본 ${b1.toLocaleString('en-US')}원 + 1 GB당 ${a1.toLocaleString('en-US')}원, 요금제 B는 기본 ${b2.toLocaleString('en-US')}원 + 1 GB당 ${a2.toLocaleString('en-US')}원이다. 몇 GB에서 두 요금이 같아질까?`, answer: x, hints: [`A: ${a1}x + ${b1}, B: ${a2}x + ${b2}`, `${a1}x + ${b1} = ${a2}x + ${b2}`, `${a1 - a2}x = ${b2 - b1}`], solution: `x = ${b2 - b1} ÷ ${a1 - a2} = ${x} GB` }; },
      text: '요금제 A는 기본 10,000원 + 1 GB당 3,000원, 요금제 B는 기본 25,000원 + 1 GB당 1,500원이다. 몇 GB에서 두 요금이 같아질까?',
      hints: ['A: 3000x + 10000, B: 1500x + 25000', '3000x + 10000 = 1500x + 25000', '1500x = 15000'],
      solution: 'x = 15000 ÷ 1500 = 10 GB'
    },
    {
      level: 4, step: 4, unit: '°C', answer: -40, tol: 0.001,
      passage: '미국 일기 예보는 화씨(°F)를 쓴다. 섭씨 C와 화씨 F는 F = 1.8C + 32라는 일차함수 관계다. 물이 어는 0 °C는 32 °F, 끓는 100 °C는 212 °F다.\n두 온도계의 눈금 간격이 다르니(섭씨 1도 = 화씨 1.8도), 두 온도계가 같은 숫자를 가리키는 온도가 딱 하나 있다.\n좌표평면에 가로축 C, 세로축 온도 숫자를 두고 직선 F = 1.8C + 32와 직선 F = C를 그리면, 두 직선의 교점이 그 온도다.',
      text: '섭씨와 화씨가 같은 숫자를 가리키는 온도는 몇 °C일까? (음수는 ± 버튼)',
      hints: ['C = 1.8C + 32를 푼다', '−0.8C = 32', 'C = 32 ÷ (−0.8)'],
      solution: 'C = 1.8C + 32 → −0.8C = 32 → C = -40. −40 °C = −40 °F.'
    }
  ],

  application: {
    title: '양초 시계',
    sim: 'plot',
    story: '길이 24 cm인 양초가 1시간에 1.5 cm씩 일정하게 탄다. x시간 뒤 남은 길이 y = −1.5x + 24 cm. 기울기 −1.5는 1시간당 줄어드는 길이, y절편 24는 처음 길이, x절편은 다 타는 시각이다. 슬라이더로 시간을 바꿔 보자.',
    tex: 'y = -1.5x + 24, \\qquad -1.5x + 24 = 0 \\Rightarrow x = 16',
    assumption: '실제 양초는 심지 길이, 바람, 굵기에 따라 타는 속도가 조금씩 변한다.',
    plot: {
      label: '경과 시간 x', unit: '시간', min: 0, max: 16, step: 0.5, def: 6,
      xTicks: [0, 4, 8, 12, 16], xFmt: t => t, yMax: 26, yLabel: '남은 길이 (cm)',
      f: x => -1.5 * x + 24,
      good: x => -1.5 * x + 24 >= 6,
      lines: [{ y: 6, label: '촛대 높이 6 cm (교체 시점)' }],
      result: x => { const y = -1.5 * x + 24; return { info: `−1.5 × ${x} + 24 = <b>${y} cm</b>`, text: y > 6 ? `교체까지 ${Math.round((y - 6) / 1.5 * 10) / 10}시간 남음` : y === 6 ? '지금 교체! (12시간)' : y > 0 ? '촛대 아래로 탔다 — 위험' : '다 탔다 (16시간)', ok: y >= 6 }; }
    },
    problem: {
      unit: '시간', answer: 12, tol: 0.001, step: 4, needs: ['coord'],
      gen: R => { const L = R.pick([20, 24, 30, 36]), r = R.pick([1.5, 2, 2.5, 3]), keep = R.pick([0, 3, 6]); if ((L - keep) / r !== Math.round((L - keep) / r * 10) / 10) return { text: '길이 24 cm, 1시간에 1.5 cm씩 타는 양초(y = −1.5x + 24)가 6 cm 남으면 교체한다. 몇 시간 뒤 교체할까?', answer: 12, hints: ['y = 6을 넣는다', '−1.5x + 24 = 6', '1.5x = 18'], solution: 'x = 18 ÷ 1.5 = 12시간' }; return { text: `길이 ${L} cm, 1시간에 ${r} cm씩 타는 양초(y = −${r}x + ${L})가 ${keep} cm 남으면 교체한다. 몇 시간 뒤 교체할까?`, answer: (L - keep) / r, hints: [`y = ${keep}을 넣는다`, `−${r}x + ${L} = ${keep}`, `${r}x = ${L - keep}`], solution: `x = ${L - keep} ÷ ${r} = ${(L - keep) / r}시간` }; },
      text: '길이 24 cm, 1시간에 1.5 cm씩 타는 양초(y = −1.5x + 24)가 6 cm 남으면 교체한다. 몇 시간 뒤 교체할까?',
      hints: ['y = 6을 넣는다', '−1.5x + 24 = 6', '1.5x = 18'],
      solution: 'x = 18 ÷ 1.5 = 12시간'
    },
    cases: [
      { title: '용수철 저울의 눈금', body: '용수철의 길이는 매단 무게에 따라 "처음 길이 + 무게 × 늘어나는 비율"로 일차함수다(탄성 한계 안에서). 그래서 저울 눈금을 같은 간격으로 새길 수 있다.', tex: 'L = kW + L_0' },
      { title: '휴대폰 배터리 예측', body: '"남은 사용 시간"은 최근 사용량을 기울기로 삼은 직선의 x절편을 계산한 값에 가깝다. 사용 패턴이 바뀌면 기울기가 바뀌어 예측 시간도 달라진다.' },
      { title: '추세선', body: '스프레드시트의 "추세선 추가"는 흩어진 자료에 가장 잘 맞는 y = ax + b를 찾아 준다. 고등학교에서 배우는 회귀 분석의 시작이다.' }
    ],
    conclusion: '일차함수는 "처음 값 b + 일정한 변화율 a"라는 가장 흔한 관계를 직선으로 보여 준다. 기울기는 변화의 빠르기, y절편은 출발점, x절편은 0이 되는 순간이다. 두 직선의 교점은 다음 단원 연립방정식의 해가 된다.'
  },

  next: [
    { level: '중등', title: '연립방정식', why: '두 직선의 교점 = 두 식을 동시에 만족하는 (x, y).' },
    { level: '고등', title: '직선의 방정식과 거리', why: '기울기와 한 점으로 직선 세우기, 점과 직선 사이 거리.' },
    { level: '고등', title: '등가속도 운동', why: '속도-시간 그래프 v = at + v₀는 일차함수.' }
  ]
};
