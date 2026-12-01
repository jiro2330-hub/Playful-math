// 단원 콘텐츠: 고등 물리 — 역학적 에너지 보존
window.UNITS = window.UNITS || {};
window.UNITS['energy-conservation'] = {
  id: 'energy-conservation',
  subject: 'physics',
  level: 'high',
  title: '역학적 에너지 보존',
  summaryTex: 'mgh + \\tfrac{1}{2}mv^2 = \\text{일정}',
  style: 'sketch',
  question: {
    title: '롤러코스터 첫 언덕은 왜 항상 제일 높을까?',
    body: '롤러코스터는 처음에만 체인으로 끌어올리고, 그 뒤로는 엔진 없이 끝까지 달린다. 그런데 어느 놀이공원이든 첫 언덕이 가장 높다. 높이와 속력 사이에 숨은 "환전 규칙"을 알면 이유가 보인다.',
    art: 'ec-intro',
    artCaption: '롤러코스터는 처음에 체인으로 올라간 높이만큼의 에너지로 끝까지 달린다. 그래서 첫 언덕이 에너지 예산이고, 마찰로 새는 몫 때문에 뒤쪽 언덕은 점점 낮아진다.'
  },

  prerequisites: [
    {
      id: 'uniform-acc', title: '등가속도 운동 공식', level: '고등', unitId: 'uniform-acceleration',
      why: '유도 2단계: 떨어지는 물체의 속력을 v² = 2gh 로 구한다.',
      refresher: '정지 상태에서 가속도 a로 거리 s만큼 가면 v² = 2as. 자유낙하면 a = g, s = h.',
      tex: 'v^2 = v_0^2 + 2as',
      check: { q: '정지 상태에서 5 m 떨어진 물체의 속력은? (g = 10 m/s²)', options: ['10 m/s', '50 m/s', '5 m/s', '100 m/s'], answer: 0, explain: 'v² = 2 × 10 × 5 = 100 → v = 10 m/s' }
    },
    {
      id: 'work', title: '일 = 힘 × 거리', level: '중등', unitId: 'work-energy',
      why: '유도 1단계: 물체를 들어 올린 일이 위치 에너지로 저장된다.',
      refresher: '힘을 주어 그 방향으로 물체를 옮기면 일을 한 것이다. 10 N으로 2 m 옮기면 20 J.',
      tex: 'W = F \\times s',
      check: { q: '무게 30 N인 가방을 2 m 들어 올린 일은?', options: ['60 J', '15 J', '32 J', '600 J'], answer: 0, explain: '30 N × 2 m = 60 J' }
    },
    {
      id: 'sqrt', title: '제곱근', level: '중등', unitId: 'square-root',
      why: '유도 4단계와 문제: v² 를 구한 뒤 속력 v를 얻으려면 제곱근을 씌운다.',
      refresher: '제곱해서 a가 되는 양수가 √a. √400 = 20, √2 ≈ 1.414.',
      tex: '\\sqrt{400} = 20',
      check: { q: '√900 은?', options: ['30', '90', '300', '45'], answer: 0, explain: '30 × 30 = 900' }
    }
  ],
  chain: {
    before: [{ title: '등가속도 운동', level: '고등', unitId: 'uniform-acceleration' }, { title: '일과 에너지', level: '중등', unitId: 'work-energy' }],
    after: [{ title: '열역학 제1법칙', level: '고등', unitId: 'thermo-first' }, { title: '라그랑지안 역학', level: '대학원', unitId: 'lagrangian' }]
  },

  story: {
    lead: '높이와 속력은 서로 바꿔 쓸 수 있는 같은 돈이었다.',
    terms: [
      { term: '에너지', hanja: '그리스어 energeia — "안에서 일하는 것"', meaning: '일을 할 수 있는 능력. 단위는 J(줄)이고, 1 N의 힘으로 1 m 옮기는 일이 1 J이다.', trap: '에너지는 사라지지 않고 모양만 바뀐다. "에너지를 썼다"는 말은 쓸모 있는 형태가 열 같은 형태로 바뀌었다는 뜻이다.' },
      { term: '위치 에너지', hanja: '位置 — 자리 위, 둘 치', meaning: '높은 곳에 있어서 갖는 에너지 mgh. 떨어지면서 다른 형태로 바뀔 수 있다.', trap: '높이 h는 기준을 어디로 잡느냐에 따라 달라진다. 중요한 것은 높이의 "차이"다.' },
      { term: '운동 에너지', hanja: '運動 — 옮길 운, 움직일 동', meaning: '움직이고 있어서 갖는 에너지 ½mv². 속력의 제곱에 비례한다.', trap: '속력이 2배가 되면 운동 에너지는 4배다. 과속이 위험한 이유다.' }
    ],
    history: [
      { when: '1638년', who: '갈릴레이 (이탈리아)', title: '진자는 같은 높이로 돌아온다', body: '진자의 줄 중간에 못을 박아 경로를 바꿔도 추는 처음과 같은 높이까지 올라간다는 것을 보였다. 높이에 무언가가 "저장"된다는 첫 단서였다.' },
      { when: '1686년', who: '라이프니츠 (독일)', title: '살아 있는 힘', body: '움직이는 물체가 가진 "살아 있는 힘(vis viva)"을 mv² 로 놓았다. 오늘날 운동 에너지 ½mv² 의 조상이다.' },
      { when: '1807년', who: '토머스 영 (영국)', title: '"에너지"라는 이름', body: '라이프니츠의 vis viva 에 처음으로 "에너지"라는 이름을 붙였다.' },
      { when: '1845년', who: '제임스 줄 (영국)', title: '일이 열이 된다', body: '추가 떨어지며 물속 날개를 돌리게 해, 물의 온도가 오르는 것을 정밀하게 쟀다. 역학적 에너지가 사라지는 게 아니라 열로 바뀐다는 증거였다.' },
      { when: '1847년', who: '헤르만 헬름홀츠 (독일)', title: '에너지 보존 법칙', body: '역학, 열, 전기, 화학까지 모든 에너지는 형태만 바뀔 뿐 총량은 보존된다는 일반 법칙으로 정리했다.' },
      { when: '지금', who: '공학 · 에너지', title: '양수발전과 회생제동', body: '밤에 남는 전기로 물을 높이 퍼 올렸다가 낮에 흘려 발전하는 양수발전소, 내리막에서 바퀴의 운동 에너지를 다시 전기로 바꾸는 전기차의 회생제동이 모두 이 원리다.', tag: '지금' },
      { when: '앞으로', who: '대학 · 현대 물리', title: '대칭과 보존', body: '"물리 법칙이 시간에 따라 변하지 않으면 에너지가 보존된다"는 뇌터 정리(1918)로 이어진다. 대학원 라그랑지안 역학의 핵심이다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 운동 에너지에는 ½이 붙을까?', a: '물체를 0에서 v까지 가속시키는 데 드는 일을 계산하면 F × s = ma × (v²/2a) = ½mv² 이 나온다. ½은 등가속도 운동에서 평균 속력이 최종 속력의 절반이라서 생긴다.', art: 'ec-p-half' },
      { q: '왜 질량이 답에서 사라질까?', a: 'mgh = ½mv² 의 양변에 m이 똑같이 있어서 지워진다. 그래서 무거운 공이나 가벼운 공이나 같은 높이에서 떨어지면 같은 속력이 된다(공기 저항 무시).', art: 'ec-p-mass' },
      { q: '실제로는 왜 보존되지 않는 것처럼 보일까?', a: '마찰과 공기 저항이 역학적 에너지 일부를 열과 소리로 바꾼다. 전체 에너지는 보존되지만, 높이와 속력으로 쓸 수 있는 "역학적" 에너지는 조금씩 줄어든다. 그래서 롤러코스터의 뒤쪽 언덕은 점점 낮아진다.', art: 'ec-p-friction' }
    ],
    funFacts: [
      { t: '1 J은 사과 하나(약 100 g)를 1 m 들어 올리는 데 드는 에너지 정도다.', art: 'ec-f-apple' },
      { t: '"영구기관"을 만들었다는 특허 신청이 끊이지 않자, 영국과 미국 특허청은 작동하는 모형을 함께 제출하라고 요구하기도 했다.', art: 'ec-f-perpetual' },
      { t: '우리 몸이 하루에 쓰는 약 2000 kcal는 약 840만 J로, 60 kg 사람을 약 14 km 높이까지 들어 올릴 수 있는 에너지다.', art: 'ec-f-food' }
    ]
  },

  derivation: [
    {
      title: '들어 올린 일 = 위치 에너지',
      text: '질량 m인 물체를 높이 h까지 천천히 들어 올리려면 무게 mg 만큼의 힘으로 h만큼 밀어야 한다. 이 일이 높이에 저장된다.',
      needs: ['work'],
      tex: 'W = F \\times s = mg \\times h \\quad\\Rightarrow\\quad E_p = mgh',
      why: '저장된 에너지는 물체가 떨어질 때 다시 꺼내 쓸 수 있다. 댐에 가둔 물이 발전기를 돌리는 원리다.'
    },
    {
      title: '떨어지면 무엇으로 바뀔까',
      text: '높이 h에서 놓으면 등가속도 공식으로 바닥에서의 속력은 v² = 2gh 다. 양변에 ½m 을 곱해 보자. 결과는?',
      needs: ['uniform-acc'],
      blank: {
        options: ['\\tfrac{1}{2}mv^2 = mgh', 'mv = mgh', 'mv^2 = mgh', '\\tfrac{1}{2}mv = gh'],
        answer: 0,
        wrong: 'v² = 2gh 의 양변에 ½m 을 곱하면 왼쪽은 ½mv², 오른쪽은 ½m × 2gh = mgh.'
      },
      tex: 'v^2 = 2gh \\quad\\xrightarrow{\\times \\frac{1}{2}m}\\quad \\tfrac{1}{2}mv^2 = mgh',
      why: '사라진 위치 에너지 mgh 와 생겨난 ½mv² 가 정확히 같다. 이 ½mv² 를 운동 에너지라고 부른다.',
      history: '라이프니츠(1686)는 mv² 를 "살아 있는 힘"이라 불렀고, ½이 붙은 지금의 꼴은 19세기에 일과 연결되며 자리 잡았다.'
    },
    {
      title: '어느 순간이든 합은 일정',
      text: '떨어지는 도중 어느 높이에서든, 위치 에너지가 줄어든 만큼 운동 에너지가 늘어난다. 그러니 둘의 합은 변하지 않는다.',
      needs: [],
      tex: 'mgh_1 + \\tfrac{1}{2}mv_1^2 = mgh_2 + \\tfrac{1}{2}mv_2^2',
      why: '이것이 역학적 에너지 보존이다. 경로가 곧든 굽든 상관없다. 마찰만 없으면 높이만으로 속력이 정해진다.'
    },
    {
      title: '속력은 높이만으로 결정된다',
      text: '정지 상태에서 높이 h만큼 내려온 순간의 속력을 구해 보자. 양변의 m이 지워진다.',
      needs: ['sqrt'],
      tex: 'mgh = \\tfrac{1}{2}mv^2 \\quad\\Rightarrow\\quad v = \\sqrt{2gh}',
      why: '질량도, 미끄럼틀의 모양도 답에 없다. 20 m를 내려오면 누구든 √(2 × 10 × 20) = 20 m/s.'
    }
  ],
  insight: '높이와 속력은 같은 에너지의 두 가지 모습이다. 마찰이 없다면 언제 어디서 재든 둘의 합은 일정하다.',

  problems: [
    {
      level: 1, step: 1, unit: 'J', answer: 100, tol: 0.1,
      gen: R => { const m = R.pick([1, 2, 3, 5]), h = R.pick([2, 4, 5, 10]); return { text: `질량 ${m} kg인 물체를 ${h} m 높이에 올렸다. 위치 에너지는? (g = 10 m/s²)`, answer: m * 10 * h, tol: 0.1, hints: ['E = mgh', `${m} × 10 × ${h}`, '단위는 J'], solution: `${m} × 10 × ${h} = ${m * 10 * h} J` }; },
      text: '질량 2 kg인 물체를 5 m 높이에 올렸다. 위치 에너지는? (g = 10 m/s²)',
      hints: ['E = mgh', '2 × 10 × 5', '단위는 J'],
      solution: '2 × 10 × 5 = 100 J'
    },
    {
      level: 1, step: 2, unit: 'J', answer: 18, tol: 0.1,
      gen: R => { const m = R.pick([2, 4, 6, 10]), v = R.int(2, 8); return { text: `질량 ${m} kg인 공이 ${v} m/s로 굴러간다. 운동 에너지는?`, answer: m * v * v / 2, tol: 0.1, hints: ['E = ½mv²', `${v}² = ${v * v}`, `½ × ${m} × ${v * v}`], solution: `½ × ${m} × ${v * v} = ${m * v * v / 2} J` }; },
      text: '질량 4 kg인 공이 3 m/s로 굴러간다. 운동 에너지는?',
      hints: ['E = ½mv²', '3² = 9', '½ × 4 × 9'],
      solution: '½ × 4 × 9 = 18 J'
    },
    {
      level: 2, step: 4, unit: 'm/s', answer: 20, tol: 0.05,
      gen: R => { const v = R.pick([10, 20, 30, 40]), h = v * v / 20; return { text: `마찰 없는 미끄럼틀에서 정지 상태로 출발해 ${h} m를 내려왔다. 속력은? (g = 10 m/s²)`, answer: v, tol: 0.05, hints: ['v = √(2gh)', `2 × 10 × ${h} = ${2 * 10 * h}`, `√${2 * 10 * h}`], solution: `v = √${2 * 10 * h} = ${v} m/s` }; },
      text: '마찰 없는 미끄럼틀에서 정지 상태로 출발해 20 m를 내려왔다. 속력은? (g = 10 m/s²)',
      hints: ['v = √(2gh)', '2 × 10 × 20 = 400', '√400'],
      solution: 'v = √400 = 20 m/s'
    },
    {
      level: 2, step: 3, unit: 'm', answer: 5, tol: 0.01,
      gen: R => { const v = R.pick([6, 8, 10, 12, 14]), h = v * v / 20; return { text: `공을 바로 위로 ${v} m/s로 던졌다. 최대 몇 m까지 올라갈까? (공기 저항 무시, g = 10 m/s²)`, answer: h, tol: 0.01, hints: ['꼭대기에서 속력 0 → 운동 에너지가 모두 위치 에너지로', '½mv² = mgh → h = v² / 2g', `${v * v} ÷ 20`], solution: `h = ${v * v} ÷ 20 = ${h} m` }; },
      text: '공을 바로 위로 10 m/s로 던졌다. 최대 몇 m까지 올라갈까? (공기 저항 무시, g = 10 m/s²)',
      hints: ['꼭대기에서 속력 0 → 운동 에너지가 모두 위치 에너지로', '½mv² = mgh → h = v² / 2g', '100 ÷ 20'],
      solution: 'h = 100 ÷ 20 = 5 m'
    },
    {
      level: 3, step: 3, unit: 'm/s', answer: 20, tol: 0.05,
      gen: R => { const v = R.pick([10, 20, 30]), h2 = R.pick([10, 15, 25]), h1 = h2 + v * v / 20; return { text: `롤러코스터가 ${h1} m 높이에서 거의 멈춘 상태로 출발해, ${h2} m 높이의 다음 언덕 꼭대기를 지난다. 그 순간 속력은? (마찰 무시, g = 10 m/s²)`, answer: v, tol: 0.05, hints: ['내려간 높이만큼 위치 에너지가 운동 에너지로 바뀐다.', `높이 차 = ${h1} − ${h2} = ${h1 - h2} m`, `v = √(2 × 10 × ${h1 - h2})`], solution: `v = √${20 * (h1 - h2)} = ${v} m/s` }; },
      text: '롤러코스터가 45 m 높이에서 거의 멈춘 상태로 출발해, 25 m 높이의 다음 언덕 꼭대기를 지난다. 그 순간 속력은? (마찰 무시, g = 10 m/s²)',
      hints: ['내려간 높이만큼 위치 에너지가 운동 에너지로 바뀐다.', '높이 차 = 45 − 25 = 20 m', 'v = √(2 × 10 × 20)'],
      solution: 'v = √400 = 20 m/s. 중간 경로가 어떻든 높이 차만 보면 된다.'
    }
  ],

  application: {
    title: '롤러코스터 첫 언덕 설계',
    sim: 'plot',
    story: '두 번째 언덕은 40 m다. 마찰과 공기 저항으로 역학적 에너지의 10%를 잃는다고 하자. 첫 언덕 높이 H를 바꿔 가며, 두 번째 언덕 꼭대기에서의 속력을 보자. 속력이 0이 되면 넘지 못하고 뒤로 밀린다.',
    tex: '\\begin{gathered} 0.9\\,mgH = mg(40) + \\tfrac{1}{2}mv^2 \\\\ \\Rightarrow\\; v = \\sqrt{2g(0.9H - 40)} \\end{gathered}',
    assumption: '교육용 가정값: 손실 10%, g = 10 m/s², 첫 언덕 꼭대기에서 거의 정지. 실제 손실은 구조와 속도에 따라 다르다.',
    plot: {
      label: '첫 언덕 높이 H', unit: 'm', min: 30, max: 70, step: 0.5, def: 45,
      xTicks: [30, 40, 50, 60, 70], xFmt: t => t + ' m', yMax: 25, yLabel: '두 번째 언덕 꼭대기 속력 (m/s)',
      f: x => Math.sqrt(Math.max(0, 20 * (0.9 * x - 40))),
      good: x => 0.9 * x - 40 > 0,
      result: x => { const e = 0.9 * x - 40; return e > 0 ? { info: `남은 높이 여유 ${e.toFixed(1)} m → 속력 <b>${Math.sqrt(20 * e).toFixed(1)} m/s</b>`, text: '두 번째 언덕을 넘습니다', ok: true } : { info: `에너지 부족: 첫 언덕의 90%는 ${(0.9 * x).toFixed(1)} m 높이에 해당`, text: '두 번째 언덕을 넘지 못하고 뒤로 밀립니다', ok: false }; }
    },
    problem: {
      unit: 'm', answer: 44.4, tol: 0.2, step: 3, needs: ['uniform-acc'],
      gen: R => { const h = R.pick([30, 40, 50]), loss = R.pick([10, 20]), k = 1 - loss / 100, v = R.round(h / k, 1); return { text: `두 번째 언덕이 ${h} m이고 역학적 에너지의 ${loss}%를 잃는다. 두 번째 언덕을 겨우 넘으려면 첫 언덕은 최소 몇 m여야 할까? (소수 첫째 자리까지)`, answer: v, tol: 0.2, hints: [`남는 에너지 ${100 - loss}% = 두 번째 언덕의 위치 에너지`, `${k} × mgH = mg × ${h}`, `H = ${h} ÷ ${k}`], solution: `H = ${h} ÷ ${k} ≈ ${v} m` }; },
      text: '두 번째 언덕이 40 m이고 역학적 에너지의 10%를 잃는다. 두 번째 언덕을 겨우 넘으려면 첫 언덕은 최소 몇 m여야 할까? (소수 첫째 자리까지)',
      hints: ['남는 에너지 90% = 두 번째 언덕의 위치 에너지', '0.9 × mgH = mg × 40', 'H = 40 ÷ 0.9'],
      solution: 'H = 40 ÷ 0.9 ≈ 44.4 m. 실제 설계에서는 여기에 여유를 더 둔다.'
    },
    conclusion: '엔진 없이 달리는 롤러코스터는 첫 언덕에서 받은 에너지를 끝까지 나눠 쓴다. 손실이 있으니 뒤의 언덕은 항상 첫 언덕보다 낮아야 한다. 같은 원리로 양수발전소는 물을 퍼 올려 에너지를 저장하고, 전기차는 내리막에서 에너지를 되찾는다.'
  },

  next: [
    { level: '고등', title: '열역학 제1법칙', why: '잃어버린 10%가 어디로 갔는지 — 열까지 포함한 에너지 보존.' },
    { level: '고등', title: '운동량 보존', why: '충돌에서는 에너지와 함께 운동량이라는 또 하나의 보존량이 등장한다.' },
    { level: '대학원', title: '라그랑지안 역학', why: '운동 에너지와 위치 에너지만으로 운동 방정식을 세운다.' }
  ]
};
