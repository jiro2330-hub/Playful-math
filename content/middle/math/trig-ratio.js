// 단원 콘텐츠: 중등 수학 — 삼각비
window.UNITS = window.UNITS || {};
window.UNITS['trig-ratio'] = (function () {
  const R = d => d * Math.PI / 180;
  const tan = d => Math.tan(R(d));
  return {
  id: 'trig-ratio',
  subject: 'math',
  level: 'middle',
  title: '삼각비',
  summaryTex: '\\sin A = \\frac{\\text{높이}}{\\text{빗변}}, \\quad \\cos A = \\frac{\\text{밑변}}{\\text{빗변}}, \\quad \\tan A = \\frac{\\text{높이}}{\\text{밑변}}',
  style: 'sketch',
  question: {
    title: '나무에 오르지 않고 나무 높이를 재는 방법',
    body: '나무에서 15 m 떨어진 곳에 서서 나무 꼭대기를 올려다본 각도가 35°였다. 이 두 가지만 알면 나무 높이를 계산할 수 있다. 각이 35°인 직각삼각형은 크기가 달라도 모두 닮은꼴이라서 "높이 ÷ 밑변"의 값이 언제나 약 0.7로 같기 때문이다. 이 값을 35°의 탄젠트(tan 35°)라고 부른다.',
    art: 'tr-intro',
    artCaption: '밑변 15 m × tan 35°(약 0.7) ≈ 10.5 m, 여기에 눈높이 1.5 m를 더하면 나무 높이는 약 12 m.'
  },

  prerequisites: [
    {
      id: 'pyth', title: '피타고라스 정리', level: '중등', unitId: 'pythagoras',
      why: '유도 2·3단계: 직각삼각형의 세 변 관계 a² + b² = c² 로 특수각의 변을 구하고, sin² + cos² = 1 을 얻는다.',
      refresher: '직각삼각형에서 두 직각변의 제곱의 합은 빗변의 제곱. 3, 4, 5나 1, 1, √2, 1, √3, 2 같은 삼각형이 자주 나온다.',
      tex: 'a^2 + b^2 = c^2',
      check: { q: '두 직각변이 1, 1인 직각삼각형의 빗변은?', options: ['√2', '2', '1', '√3'], answer: 0, explain: '1 + 1 = 2, 빗변 = √2' }
    },
    {
      id: 'sim', title: '도형의 닮음', level: '중등', unitId: 'similarity',
      why: '유도 1단계: 세 각이 같은 삼각형은 닮음이라 변의 비가 같다. 그래서 삼각비는 크기와 상관없이 각만으로 정해진다.',
      refresher: '두 삼각형의 대응하는 각이 모두 같으면 닮음이다. 닮은 도형은 대응하는 변의 길이의 비가 일정하다.',
      tex: '\\frac{a}{c} = \\frac{a\'}{c\'}',
      check: { q: '닮은 두 삼각형에서 작은 쪽의 높이 2, 빗변 4이고 큰 쪽의 빗변이 10이면 큰 쪽의 높이는?', options: ['5', '8', '4', '20'], answer: 0, explain: '2 : 4 = □ : 10 → 5' }
    },
    {
      id: 'ratio', title: '비와 비율', level: '초등', unitId: 'ratio-percent',
      why: '유도 2단계: 삼각비는 두 변의 길이를 나눈 "비율"이다. 경사도 %도 비율이다.',
      refresher: '비율 = 비교하는 양 ÷ 기준량. 3 : 5의 비율은 0.6, 백분율로 60%.',
      tex: '\\frac{3}{5} = 0.6 = 60\\%',
      check: { q: '높이 1 m, 수평 거리 12 m인 경사로의 기울기를 비율로 나타내면? (소수 둘째 자리)', options: ['0.08', '12', '0.12', '1.2'], answer: 0, explain: '1 ÷ 12 ≈ 0.083' }
    }
  ],
  chain: {
    before: [{ title: '피타고라스 정리', level: '중등', unitId: 'pythagoras' }, { title: '도형의 닮음', level: '중등', unitId: 'similarity' }],
    after: [{ title: '삼각함수', level: '고등', unitId: 'trig-function' }, { title: '포물선 운동', level: '고등', unitId: 'projectile' }]
  },

  story: {
    lead: '각이 같은 직각삼각형은 크기가 달라도 변의 비가 같다. 그래서 각도 하나로 길이를 잰다.',
    terms: [
      { term: '삼각비', hanja: '三角比', meaning: '직각삼각형에서 한 예각을 기준으로 두 변의 길이를 나눈 비. sin, cos, tan 세 가지가 있다.', trap: '삼각비는 직각삼각형에서 정의한다. 어느 각을 기준으로 하느냐에 따라 "높이"와 "밑변"이 바뀐다.' },
      { term: '사인 (sin)', hanja: '正弦 — 바를 정, 활시위 현', meaning: 'sin A = (각 A의 맞은편 변) ÷ 빗변. 빗변이 1이면 높이 그 자체.', trap: '빗변이 가장 긴 변이라 sin 값은 0과 1 사이다. sin A = 1.2 같은 값은 나올 수 없다.' },
      { term: '코사인 (cos)', hanja: '餘弦 — 나머지 여', meaning: 'cos A = (각 A를 끼고 있는 변, 밑변) ÷ 빗변. "나머지 각(90° − A)의 사인"이라는 뜻의 이름이다.', trap: 'cos A = sin(90° − A). 그래서 cos 30° = sin 60°.' },
      { term: '탄젠트 (tan)', hanja: '正接 — 바를 정, 닿을 접', meaning: 'tan A = 높이 ÷ 밑변. 비탈의 기울기와 같다.', trap: 'tan 값은 1보다 클 수 있다. 45°에서 1, 각이 90°에 가까워지면 한없이 커진다.' }
    ],
    history: [
      { when: '기원전 2세기', who: '히파르코스 (그리스)', title: '최초의 "현" 표', body: '별의 위치를 계산하려고 원에서 각에 따른 현(활시위)의 길이를 표로 만들었다. 각도만 알면 길이를 찾을 수 있는 첫 표로, 그래서 "삼각법의 아버지"로 불린다.' },
      { when: '5~6세기', who: '아리아바타 (인도)', title: '반쪽 현 — 사인의 탄생', body: '현 전체 대신 그 절반(반현, 산스크리트어 jyā)을 쓰면 계산이 편하다는 것을 알고 표를 만들었다. 오늘날의 사인이다. 이 말이 아랍어를 거쳐 라틴어로 옮겨지며 "굽은 곳·주머니"를 뜻하는 sinus가 되었다.' },
      { when: '1464년경', who: '레기오몬타누스 (독일)', title: '천문학에서 독립한 삼각법', body: '『모든 종류의 삼각형에 대하여』를 써서, 천문학의 도구였던 삼각법을 독립된 수학 분야로 정리했다. 측량·항해·포술에 널리 쓰이는 계기가 되었다.' },
      { when: '1802~1871년', who: '인도 대삼각측량', title: '에베레스트의 높이', body: '영국과 인도의 측량대가 인도 대륙을 삼각형 그물로 덮어 가며 거리와 각도를 쟀다. 1850년대에 멀리 떨어진 관측소에서 올려다본 각도로 에베레스트가 세계에서 가장 높은 산(당시 계산 약 8840 m)이라는 것을 밝혔다.' },
      { when: '지금', who: '건축 · 측량 · 스마트폰', title: '각도로 재는 길이', body: '경사로·계단·지붕의 기울기, 드론과 측량기의 거리 측정, 스마트폰 측정 앱의 높이 계산이 모두 삼각비다. 경사로 규정은 흔히 "1/12 이하"처럼 tan 값으로 정한다.', tag: '지금' },
      { when: '앞으로', who: '고등 수학 · 물리', title: '삼각함수와 벡터', body: '각을 0°~90° 밖으로 넓혀 원 위의 점으로 sin, cos를 정의하면 삼각함수가 된다. 파동, 회전, 힘의 분해, 포물선 운동에 모두 쓰인다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 삼각형 크기와 상관없이 값이 같을까?', a: '한 예각이 같은 직각삼각형은 세 각이 모두 같아 서로 닮음이다. 닮은 도형은 변의 비가 같으니, 높이 ÷ 빗변 같은 비도 크기와 상관없이 같다. 그래서 삼각비는 "각"만의 성질이 되고, 각도 하나로 길이를 계산할 수 있다.', art: 'tr-p-similar' },
      { q: 'sin과 cos 사이에는 어떤 관계가 있을까?', a: '빗변이 1인 직각삼각형을 그리면 높이가 sin A, 밑변이 cos A다. 피타고라스 정리에 넣으면 sin²A + cos²A = 1. 하나를 알면 다른 하나도 구할 수 있다. 또 한 예각이 A면 다른 예각은 90° − A라서 sin A = cos(90° − A)다.', art: 'tr-p-unit' },
      { q: 'tan은 왜 "기울기"일까?', a: 'tan A = 높이 ÷ 밑변 = 올라간 만큼 ÷ 옆으로 간 만큼. 일차함수의 기울기, 도로 표지판의 경사도(%)와 같은 값이다. 경사도 10%는 tan A = 0.1, 각도로는 약 5.7°다. 45°면 tan = 1, 곧 경사도 100%다.', art: 'tr-p-slope' },
      { q: '각이 커지면 삼각비는 어떻게 변할까?', a: '빗변을 1로 두고 각을 0°에서 90°로 키우면 높이(sin)는 0에서 1로 커지고, 밑변(cos)은 1에서 0으로 줄어든다. tan은 0에서 시작해 45°에서 1이 되고, 90°에 가까워지면 한없이 커진다.', art: 'tr-p-change' }
    ],
    funFacts: [
      { t: '"사인(sine)"은 원래 "활시위"라는 인도어였는데, 아랍어로 옮길 때 모음 없이 적힌 글자를 "주머니·굽이(jayb)"로 잘못 읽었고, 라틴어 번역가가 이를 sinus(굽은 곳)로 옮기면서 지금의 이름이 되었다고 전해진다.', art: 'tr-f-sine' },
      { t: '19세기 측량대는 에베레스트에 오르지 않고 160 km쯤 떨어진 여러 관측소에서 꼭대기를 올려다본 각도와 관측소 사이 거리로 높이를 계산했다. 당시 결과(약 8840 m)는 오늘날 측정값(8849 m)과 10 m도 차이 나지 않는다.', art: 'tr-f-everest' },
      { t: '휠체어 경사로는 흔히 높이 1에 수평 거리 12 이상(tan A ≤ 1/12, 약 4.8°)으로 만들도록 정한다. 겨우 5°도 안 되는 각이지만, 높이 60 cm를 오르려면 경사로가 7 m 넘게 필요하다.', art: 'tr-f-ramp' }
    ]
  },

  derivation: [
    {
      title: '각이 같으면 변의 비도 같다',
      text: '한 예각이 30°인 직각삼각형은 모두 닮음이다. 작은 삼각형이 빗변 2, 높이 1이라면, 빗변 10인 큰 삼각형의 높이는 □ 이다.',
      needs: ['sim'],
      blank: { options: ['5', '9', '10', '20'], answer: 0, wrong: '높이 ÷ 빗변 = 1 ÷ 2 로 같다. 10 × ½ = 5.' },
      tex: '\\frac{\\text{높이}}{\\text{빗변}} = \\frac{1}{2} = \\frac{5}{10}',
      why: '세 각이 같으니 닮음, 닮음이니 변의 비가 같다. 그래서 "30°일 때 높이 ÷ 빗변 = ½"이라는 사실 하나만 알면 어떤 크기의 30° 직각삼각형에도 쓸 수 있다.',
      ex: '빗변 7 m 사다리를 30°로 세우면 끝의 높이는 7 × ½ = 3.5 m.',
      exTex: '7 \\times \\tfrac{1}{2} = 3.5\\,\\text{m}'
    },
    {
      title: '세 가지 비에 이름 붙이기',
      text: '각 A의 맞은편 변(높이) a, 각 A를 끼는 변(밑변) b, 빗변 c. sin A = a/c, cos A = b/c, tan A = a/b. 세 변이 3, 4, 5이고 각 A의 맞은편이 3이면 sin A = □.',
      needs: ['ratio', 'pyth'],
      blank: { options: ['\\frac{3}{5}', '\\frac{4}{5}', '\\frac{3}{4}', '\\frac{5}{3}'], answer: 0, wrong: '맞은편 변 3 ÷ 빗변 5.' },
      tex: '\\sin A = \\frac{a}{c}, \\quad \\cos A = \\frac{b}{c}, \\quad \\tan A = \\frac{a}{b}',
      why: '어느 각을 기준으로 하느냐가 중요하다. 같은 3-4-5 삼각형에서 다른 예각 B를 기준으로 하면 맞은편이 4가 되어 sin B = 4/5 = cos A가 된다.',
      ex: '같은 삼각형에서 cos A = 4/5 = 0.8, tan A = 3/4 = 0.75.',
      exTex: '\\cos A = 0.8, \\quad \\tan A = 0.75'
    },
    {
      title: '특수각의 삼각비: 30°, 45°, 60°',
      text: '직각이등변삼각형(1, 1, √2)에서 45°의 tan = 1 ÷ 1. 정삼각형을 반으로 자른 (1, √3, 2) 삼각형에서 sin 30° = ½, cos 30° = √3/2. 그러면 tan 45° = □.',
      needs: ['pyth'],
      blank: { options: ['1', '\\sqrt{2}', '\\frac{1}{2}', '0'], answer: 0, wrong: '직각이등변삼각형은 높이와 밑변이 같다. 1 ÷ 1 = 1.' },
      tex: '\\sin 30^\\circ = \\tfrac{1}{2}, \\quad \\sin 45^\\circ = \\tfrac{\\sqrt{2}}{2}, \\quad \\sin 60^\\circ = \\tfrac{\\sqrt{3}}{2}, \\quad \\tan 45^\\circ = 1',
      why: '이 세 각은 자로 정확히 그릴 수 있는 도형(정사각형의 대각선, 정삼각형의 높이)에서 나와서 값이 깔끔하다. 다른 각은 삼각비 표나 계산기로 찾는다.',
      ex: 'sin 30° = cos 60° = ½, sin 60° = cos 30° ≈ 0.87.',
      exTex: '\\sin 30^\\circ = \\cos 60^\\circ = 0.5',
      graph: {
        x: [0, 90], y: [0, 2], xt: [0, 30, 45, 60, 90], yt: [0, 0.5, 1, 1.5, 2], xl: '각 A (°)', yl: '삼각비',
        slider: { label: 'A', min: 0, max: 85, step: 5, def: 30, fmt: v => 'A = ' + v + '°', play: 'up' },
        items: p => [
          { fn: d => Math.sin(R(d)), c: 'brand', w: 2.5, label: 'sin', lx: 80 },
          { fn: d => Math.cos(R(d)), c: 'warn', w: 2.2, label: 'cos', lx: 12 },
          { fn: d => (tan(d) > 2.05 ? NaN : tan(d)), c: 'bad', w: 2, dash: true, label: 'tan', lx: 55 },
          { pt: [p, Math.sin(R(p))], label: Math.sin(R(p)).toFixed(2), pos: 'se', guide: true },
          { pt: [p, Math.cos(R(p))], c: 'warn', label: Math.cos(R(p)).toFixed(2), pos: 'top' }
        ],
        info: p => `A = ${p}°: sin = <b>${Math.sin(R(p)).toFixed(3)}</b>, cos = <b>${Math.cos(R(p)).toFixed(3)}</b>, tan = <b>${tan(p).toFixed(3)}</b>`,
        caption: 'sin은 0→1로 커지고 cos는 1→0으로 줄어든다. 45°에서 sin = cos, tan = 1. tan은 90°에 가까워질수록 한없이 커진다.'
      }
    },
    {
      title: '각도로 높이 재기: h = d × tan A',
      text: '물체까지 수평 거리 d, 올려다본 각 A면 눈높이 위로 올라간 높이 = d × tan A. 나무까지 20 m, 올려다본 각 45°, 눈높이 1.5 m면 나무 높이 = 20 × 1 + 1.5 = □ m.',
      needs: ['ratio'],
      blank: { options: ['21.5', '20', '18.5', '30'], answer: 0, wrong: 'tan 45° = 1. 20 × 1 = 20, 눈높이 1.5를 더한다.' },
      tex: 'h = d \\tan A + (\\text{눈높이})',
      why: 'tan A = 높이 ÷ 밑변 을 높이에 대해 정리한 것이다. 거리는 땅 위에서 쉽게 재고, 각도는 각도기·스마트폰으로 잰다. 올라갈 필요가 없다.',
      ex: '같은 20 m에서 60°로 보였다면 20 × 1.73 + 1.5 ≈ 36.1 m.',
      exTex: '20 \\times \\tan 60^\\circ + 1.5 \\approx 36.1\\,\\text{m}',
      graph: {
        x: [0, 70], y: [0, 60], xt: [0, 15, 30, 45, 60, 70], yt: [0, 10, 20, 30, 40, 50, 60], xl: '올려다본 각 A (°)', yl: '높이 (m)',
        slider: { label: 'A', min: 5, max: 70, step: 5, def: 45, fmt: v => 'A = ' + v + '°', play: 'up' },
        items: p => [
          { fn: d => 20 * tan(d) + 1.5, c: 'brand', w: 2.5, label: 'd = 20 m', lx: 58 },
          { fn: d => 10 * tan(d) + 1.5, c: 'faint', w: 1.6, dash: true, label: 'd = 10 m', lx: 66 },
          { pt: [p, 20 * tan(p) + 1.5], label: (20 * tan(p) + 1.5).toFixed(1) + ' m', pos: 'se', guide: true }
        ],
        info: p => `d = 20 m, A = ${p}°: 20 × tan ${p}° + 1.5 = 20 × ${tan(p).toFixed(3)} + 1.5 = <b>${(20 * tan(p) + 1.5).toFixed(1)} m</b>`,
        caption: '같은 거리에서 각도가 클수록 높다. 각이 커질수록 1°의 차이가 높이를 크게 바꾸므로, 높은 물체는 멀리 떨어져서 재는 편이 정확하다.'
      }
    }
  ],
  insight: '한 예각이 같은 직각삼각형은 모두 닮음이라 변의 비가 각에 따라서만 정해진다. 그 비가 sin(높이/빗변), cos(밑변/빗변), tan(높이/밑변)이다. 30°, 45°, 60°는 정사각형과 정삼각형에서 값을 정확히 구할 수 있고, sin² + cos² = 1 이 성립한다. 거리와 각도만 재면 높이 = 거리 × tan(각)으로 올라가지 않고도 높이를 잴 수 있다.',

  examples: [
    {
      tag: '높이', title: '나무 높이 재기',
      problem: '나무에서 10 m 떨어진 곳에서 나무 꼭대기를 올려다본 각이 60°였다. 눈높이가 1.5 m라면 나무 높이는? (tan 60° ≈ 1.73)',
      steps: [
        { text: '눈높이 위의 높이 = 10 × tan 60° ≈ 17.3 m.' },
        { text: '눈높이를 더한다: 17.3 + 1.5.' },
        { text: '약 18.8 m.' }
      ],
      answer: '약 18.8 m',
      tip: '눈높이를 빼먹는 실수가 가장 흔하다. 각은 눈에서 쟀기 때문이다.'
    },
    {
      tag: 'sin', title: '연의 높이',
      problem: '연줄을 50 m 풀었더니 줄이 땅과 30°를 이루었다. 연은 손보다 몇 m 높이 있을까? (줄은 곧게 펴졌다고 본다)',
      steps: [
        { text: '연줄이 빗변, 구하는 높이는 30°의 맞은편 변.' },
        { text: '높이 = 50 × sin 30° = 50 × ½.' },
        { text: '25 m.' }
      ],
      answer: '25 m',
      tip: '빗변을 알고 높이를 구할 때는 sin, 밑변을 구할 때는 cos.'
    },
    {
      tag: 'cos', title: '사다리를 벽에서 얼마나 띄울까',
      problem: '길이 4 m 사다리를 바닥과 60°가 되게 벽에 세운다. 사다리 아래 끝은 벽에서 몇 m 떨어져야 할까?',
      steps: [
        { text: '사다리가 빗변, 벽까지 거리는 60°를 끼는 밑변.' },
        { text: '밑변 = 4 × cos 60° = 4 × ½.' },
        { text: '2 m.' }
      ],
      answer: '2 m',
      tip: '이때 사다리 끝 높이는 4 × sin 60° ≈ 3.46 m.'
    },
    {
      tag: 'tan', title: '경사도 표지판',
      problem: '도로 표지판에 "경사 10%"라고 적혀 있다. 수평으로 200 m 가는 동안 몇 m 올라갈까? 경사각은 대략 몇 도일까?',
      steps: [
        { text: '경사 10% = tan A = 0.1.' },
        { text: '올라가는 높이 = 200 × 0.1 = 20 m.' },
        { text: 'tan 값이 0.1인 각은 약 5.7°.' }
      ],
      answer: '20 m, 약 5.7°',
      tip: '경사 100%는 45°다. "100%면 수직"이 아니다.',
      graph: {
        x: [0, 60], y: [0, 1.2], xt: [0, 15, 30, 45, 60], yt: [0, 0.2, 0.4, 0.6, 0.8, 1], xl: '경사각 (°)', yl: 'tan = 경사도',
        items: [
          { fn: d => (tan(d) > 1.25 ? NaN : tan(d)), c: 'brand', w: 2.5, label: 'tan A', lx: 38 },
          { pt: [5.7, 0.1], c: 'bad', label: '10% ≈ 5.7°', pos: 'right', guide: true },
          { pt: [45, 1], c: 'warn', label: '100% = 45°', pos: 'left', guide: true }
        ],
        caption: '경사도(%)는 tan × 100. 작은 각에서는 거의 직선처럼 늘어난다.'
      }
    }
  ],

  problems: [
    {
      level: 1, step: 2, unit: '', answer: 0.6, tol: 0.01,
      gen: R0 => { const [a, b, c] = R0.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15]]); const kind = R0.pick(['sin', 'cos', 'tan']); const val = kind === 'sin' ? a / c : kind === 'cos' ? b / c : a / b; const ans = R0.round(val, 2); const frac = kind === 'sin' ? `${a}/${c}` : kind === 'cos' ? `${b}/${c}` : `${a}/${b}`; return { text: `세 변이 ${a}, ${b}, ${c}인 직각삼각형에서 각 A의 맞은편 변이 ${a}, 각 A를 끼는 직각변이 ${b}이다. ${kind} A의 값은? (소수 둘째 자리까지)`, answer: ans, hints: ['sin = 높이/빗변, cos = 밑변/빗변, tan = 높이/밑변', `빗변 ${c}, 높이 ${a}, 밑변 ${b}`, `${kind} A = ${frac}`], solution: `${frac} ≈ ${ans}` }; },
      text: '세 변이 3, 4, 5인 직각삼각형에서 각 A의 맞은편 변이 3, 각 A를 끼는 직각변이 4이다. sin A의 값은? (소수 둘째 자리까지)',
      hints: ['sin = 높이/빗변, cos = 밑변/빗변, tan = 높이/밑변', '빗변 5, 높이 3, 밑변 4', 'sin A = 3/5'],
      solution: '3/5 ≈ 0.6'
    },
    {
      level: 1, step: 3, unit: 'm', answer: 5, tol: 0.001,
      gen: R0 => { const c = R0.pick([4, 6, 10, 12, 20, 30, 50]); return { text: `빗변의 길이가 ${c} m이고 한 예각이 30°인 직각삼각형에서, 30°의 맞은편 변의 길이는?`, answer: c / 2, hints: ['맞은편 변 = 빗변 × sin 30°', 'sin 30° = ½', `${c} × ½`], solution: `${c} × ½ = ${c / 2} m` }; },
      text: '빗변의 길이가 10 m이고 한 예각이 30°인 직각삼각형에서, 30°의 맞은편 변의 길이는?',
      hints: ['맞은편 변 = 빗변 × sin 30°', 'sin 30° = ½', '10 × ½'],
      solution: '10 × ½ = 5 m'
    },
    {
      level: 2, step: 3, unit: 'm', answer: 2, tol: 0.001,
      gen: R0 => { const c = R0.pick([2, 3, 4, 5, 6, 8]); return { text: `길이 ${c} m 사다리를 바닥과 60°가 되게 벽에 세웠다. 사다리 아래 끝과 벽 사이의 거리는?`, answer: c / 2, hints: ['벽까지 거리는 60°를 끼는 밑변', '밑변 = 빗변 × cos 60°', `cos 60° = ½ → ${c} × ½`], solution: `${c} × ½ = ${c / 2} m` }; },
      text: '길이 4 m 사다리를 바닥과 60°가 되게 벽에 세웠다. 사다리 아래 끝과 벽 사이의 거리는?',
      hints: ['벽까지 거리는 60°를 끼는 밑변', '밑변 = 빗변 × cos 60°', 'cos 60° = ½ → 4 × ½'],
      solution: '4 × ½ = 2 m'
    },
    {
      level: 2, step: 4, unit: 'm', answer: 21.5, tol: 0.01,
      gen: R0 => { const d = R0.pick([8, 10, 12, 15, 20, 25]), e = R0.pick([1.5, 1.6, 1.7]); const h = R0.round(d + e, 1); return { text: `건물에서 ${d} m 떨어진 곳에서 건물 꼭대기를 올려다본 각이 45°였다. 눈높이가 ${e} m라면 건물 높이는?`, answer: h, hints: ['tan 45° = 1', `눈높이 위 높이 = ${d} × 1 = ${d} m`, `+ 눈높이 ${e}`], solution: `${d} + ${e} = ${h} m` }; },
      text: '건물에서 20 m 떨어진 곳에서 건물 꼭대기를 올려다본 각이 45°였다. 눈높이가 1.5 m라면 건물 높이는?',
      hints: ['tan 45° = 1', '눈높이 위 높이 = 20 × 1 = 20 m', '+ 눈높이 1.5'],
      solution: '20 + 1.5 = 21.5 m'
    },
    {
      level: 2, step: 2, unit: '', answer: 0.8, tol: 0.01,
      gen: R0 => { const [s, c] = R0.pick([[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]); return { text: `예각 A에 대하여 sin A = ${s}일 때, cos A의 값은?`, answer: c, hints: ['sin² A + cos² A = 1', `cos² A = 1 − ${s}² = 1 − ${R0.round(s * s, 4)} = ${R0.round(c * c, 4)}`, `cos A = √${R0.round(c * c, 4)}`], solution: `cos A = ${c}` }; },
      text: '예각 A에 대하여 sin A = 0.6일 때, cos A의 값은?',
      hints: ['sin² A + cos² A = 1', 'cos² A = 1 − 0.6² = 1 − 0.36 = 0.64', 'cos A = √0.64'],
      solution: 'cos A = 0.8'
    },
    {
      level: 2, step: 4, unit: 'm', answer: 20, tol: 0.001,
      gen: R0 => { const p = R0.pick([5, 8, 10, 12, 15]), d = R0.pick([100, 200, 300, 500]); return { text: `경사도 ${p}%인 도로를 수평으로 ${d} m 가는 동안 몇 m 올라갈까?`, answer: p * d / 100, hints: [`경사도 ${p}% = tan A = ${p / 100}`, '올라간 높이 = 수평 거리 × tan A', `${d} × ${p / 100}`], solution: `${d} × ${p / 100} = ${p * d / 100} m` }; },
      text: '경사도 10%인 도로를 수평으로 200 m 가는 동안 몇 m 올라갈까?',
      hints: ['경사도 10% = tan A = 0.1', '올라간 높이 = 수평 거리 × tan A', '200 × 0.1'],
      solution: '200 × 0.1 = 20 m'
    },
    {
      level: 3, step: 3, unit: '', answer: 1, tol: 0.001,
      gen: R0 => { const [q, ans, sol] = R0.pick([['sin 30° + cos 60°', 1, '½ + ½ = 1'], ['sin² 45° + cos² 45°', 1, '½ + ½ = 1'], ['tan 45° × 2', 2, '1 × 2 = 2'], ['sin 30° × 4', 2, '½ × 4 = 2'], ['2 sin 30° + tan 45°', 2, '1 + 1 = 2'], ['cos 60° × 6', 3, '½ × 6 = 3']]); return { text: `${q}의 값은?`, answer: ans, hints: ['sin 30° = cos 60° = ½', 'sin 45° = cos 45° = √2/2, 제곱하면 ½', 'tan 45° = 1'], solution: sol }; },
      text: 'sin 30° + cos 60°의 값은?',
      hints: ['sin 30° = cos 60° = ½', 'sin 45° = cos 45° = √2/2, 제곱하면 ½', 'tan 45° = 1'],
      solution: '½ + ½ = 1'
    },
    {
      level: 2, step: 2, unit: '', tol: 0, choices: ['cos 60°', 'sin 60°', 'tan 30°', 'cos 30°'], answer: 0,
      text: 'sin 30°와 값이 같은 것은?',
      hints: ['sin A = cos(90° − A)', '90° − 30° = 60°', '둘 다 ½'],
      solution: 'sin 30° = cos 60° = ½'
    },
    {
      level: 2, step: 3, unit: '', tol: 0, choices: ['커진다', '작아진다', '변하지 않는다', '커졌다가 작아진다'], answer: 0,
      text: '예각 A가 0°에서 90°에 가까워질수록 sin A의 값은 어떻게 변할까?',
      hints: ['빗변을 1로 고정해 보자', '각이 커지면 높이가 높아진다', 'sin A = 높이'],
      solution: '0에서 1로 점점 커진다 (cos A는 반대로 작아진다)'
    },
    {
      level: 4, step: 4, unit: 'm', answer: 15.5, tol: 0.05,
      passage: '각도기로 탑 꼭대기를 올려다본 각을 재고, 아래 삼각비 표로 높이를 계산한다. 눈높이 위의 높이 = 수평 거리 × tan(각). 표: tan 20° ≈ 0.36, tan 35° ≈ 0.70, tan 40° ≈ 0.84, tan 50° ≈ 1.19, tan 55° ≈ 1.43.',
      gen: R0 => { const [a, t] = R0.pick([[20, 0.36], [35, 0.7], [40, 0.84], [50, 1.19], [55, 1.43]]); const d = R0.pick([10, 20, 25, 50]); const h = R0.round(d * t + 1.5, 1); return { text: `탑에서 ${d} m 떨어진 곳에서 잰 각이 ${a}°, 눈높이가 1.5 m다. 탑의 높이는 약 몇 m일까? (소수 첫째 자리까지)`, answer: h, hints: [`표에서 tan ${a}° ≈ ${t}`, `${d} × ${t} = ${R0.round(d * t, 2)}`, '+ 눈높이 1.5'], solution: `${R0.round(d * t, 2)} + 1.5 ≈ ${h} m` }; },
      text: '탑에서 20 m 떨어진 곳에서 잰 각이 35°, 눈높이가 1.5 m다. 탑의 높이는 약 몇 m일까? (소수 첫째 자리까지)',
      hints: ['표에서 tan 35° ≈ 0.7', '20 × 0.7 = 14', '+ 눈높이 1.5'],
      solution: '14 + 1.5 ≈ 15.5 m'
    }
  ],

  application: {
    title: '각도기로 나무 높이 재기',
    sim: 'plot',
    story: '실제 높이가 12 m인 나무에서 15 m 떨어진 곳에 섰다. 눈높이는 1.5 m. 각도기로 나무 꼭대기를 올려다본 각을 정확히 재야 높이가 맞게 나온다. 각도를 바꿔 가며 계산한 높이 15 × tan A + 1.5 가 실제 높이와 얼마나 다른지 보자. 오차 0.6 m 안이면 성공이다.',
    tex: 'h = 15 \\tan A + 1.5',
    assumption: '땅이 평평하고 나무가 수직으로 서 있다고 가정했다. 실제로는 각도기 눈금을 1~2° 잘못 읽기 쉽고, 그만큼 높이가 크게 달라진다. 그래서 여러 번 재서 평균을 낸다.',
    plot: {
      label: '올려다본 각 A', unit: '°', min: 0, max: 70, step: 1, def: 25,
      xTicks: [0, 20, 35, 50, 70], xFmt: t => t + '°', yMax: 30, yLabel: '계산한 나무 높이 (m)',
      f: a => 15 * Math.tan(a * Math.PI / 180) + 1.5,
      good: a => Math.abs(15 * Math.tan(a * Math.PI / 180) + 1.5 - 12) <= 0.6,
      lines: [{ y: 12, label: '실제 나무 12 m' }],
      result: a => { const h = 15 * Math.tan(a * Math.PI / 180) + 1.5; return { info: `A = ${a}°: 15 × tan ${a}° + 1.5 = 15 × ${Math.tan(a * Math.PI / 180).toFixed(3)} + 1.5 = <b>${h.toFixed(2)} m</b>`, text: Math.abs(h - 12) <= 0.6 ? '정확하게 쟀다!' : h < 12 ? '낮게 나온다 — 각을 덜 쟀다' : '높게 나온다 — 각을 더 쟀다', ok: Math.abs(h - 12) <= 0.6 }; }
    },
    problem: {
      unit: 'm', answer: 11.5, tol: 0.01, step: 4, needs: ['ratio'],
      gen: R0 => { const d = R0.pick([6, 8, 10, 12, 15, 20]); const h = R0.round(d + 1.5, 1); return { text: `나무에서 ${d} m 떨어져서 올려다본 각이 45°, 눈높이 1.5 m다. 나무 높이는?`, answer: h, hints: ['tan 45° = 1', `${d} × 1 = ${d}`, '+ 1.5'], solution: `${d} + 1.5 = ${h} m` }; },
      text: '나무에서 10 m 떨어져서 올려다본 각이 45°, 눈높이 1.5 m다. 나무 높이는?',
      hints: ['tan 45° = 1', '10 × 1 = 10', '+ 1.5'],
      solution: '10 + 1.5 = 11.5 m'
    },
    cases: [
      { title: '경사로와 계단 설계', body: '휠체어 경사로, 계단, 지붕의 기울기는 높이 ÷ 수평 거리, 곧 tan 값으로 정한다. 설계도에는 각도 대신 "1 : 12"처럼 비로 적는 경우가 많다.' },
      { title: '측량과 지도', body: '측량기는 두 지점에서 같은 목표를 본 각도와 두 지점 사이 거리로 목표까지의 거리와 높이를 계산한다(삼각측량). 산 높이, 강 건너 거리를 직접 가지 않고 잰다.' },
      { title: '그림자와 태양 고도', body: '태양 고도가 A일 때 높이 h인 물체의 그림자 길이는 h ÷ tan A. 건물 사이 간격(일조권)과 태양광 패널의 기울기를 이 계산으로 정한다.' }
    ],
    conclusion: '각이 같은 직각삼각형은 닮음이라, 두 변의 비(sin, cos, tan)는 각만으로 정해진다. 그래서 거리 하나와 각도 하나만 재면 높이를 계산할 수 있다. 나무·건물·산의 높이, 도로의 경사, 그림자의 길이가 모두 이 계산이다. 고등학교에서는 각을 넓혀 삼각함수로, 힘과 운동을 가로·세로로 나누는 데 쓴다.'
  },

  next: [
    { level: '고등', title: '삼각함수', why: '각을 0°~360° 이상으로 넓히고 그래프로 본다.' },
    { level: '고등', title: '포물선 운동', why: '비스듬한 속도를 v cos θ, v sin θ로 나눈다.' },
    { level: '고등', title: '벡터', why: '화살표를 가로·세로 성분으로 나눈다.' }
  ]
  };
})();
