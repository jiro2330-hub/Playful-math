// 단원 콘텐츠: 대학원 수학 — 푸리에 변환
window.UNITS = window.UNITS || {};
window.UNITS['fourier'] = (function () {
  const r2 = v => Math.round(v * 100) / 100;
  const r3 = v => Math.round(v * 1000) / 1000;
  const PI = Math.PI;
  // 네모파와 부분합 (홀수 항 n개)
  const sq = x => { const m = ((x % (2 * PI)) + 2 * PI) % (2 * PI); return m < PI ? 1 : -1; };
  const sqS = (N, x) => { let s = 0; for (let k = 0; k < N; k++) { const n = 2 * k + 1; s += Math.sin(n * x) / n; } return 4 / PI * s; };
  const curve = (f, a, b, n, c, w, dash) => { const out = []; let p = null; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (p && Math.abs(y - p[1]) < 1.5) out.push({ seg: [p, [x, y]], c, w, dash }); p = [x, y]; } return out; };
  // 감기: g(t) = 1 + cos(2π·3t)를 빠르기 ξ로 감은 곡선
  const g = t => 1 + Math.cos(2 * PI * 3 * t);
  const wind = (xi, t) => [g(t) * Math.cos(2 * PI * xi * t), -g(t) * Math.sin(2 * PI * xi * t)];
  const com = xi => { let a = 0, b = 0; const n = 1200; for (let i = 0; i < n; i++) { const p = wind(xi, i * 4 / n); a += p[0]; b += p[1]; } return [a / n, b / n]; };
  const mb = fs => 14.4 * fs; // 1시간 16비트 스테레오 파일 크기(MB), fs는 kHz
  return {
  id: 'fourier',
  subject: 'math',
  level: 'graduate',
  title: '푸리에 변환',
  summaryTex: '\\hat{f}(\\xi) = \\int_{-\\infty}^{\\infty} f(x)\\, e^{-2\\pi i x \\xi}\\, dx, \\qquad f(x) = \\int_{-\\infty}^{\\infty} \\hat{f}(\\xi)\\, e^{2\\pi i x \\xi}\\, d\\xi',
  style: 'sketch',
  question: {
    title: 'MRI와 음악 압축은 같은 수학으로 돌아간다?',
    body: '피아노로 도와 솔을 함께 치면 마이크에는 구불구불한 선 하나만 들어온다. 그런데 휴대폰 튜너 앱은 그 선 하나만 보고 "262 Hz와 392 Hz"를 정확히 골라낸다. 몸속에서 나오는 전파 신호로 단면 사진을 만드는 MRI도, 노래 파일을 10분의 1로 줄이는 압축도 같은 일을 한다 — 섞인 신호를 "어떤 빠르기의 진동이 얼마나 들어 있나"로 바꿔 보는 것. 그 계산이 적분 하나, 푸리에 변환이다.',
    art: 'fo-intro',
    artCaption: '시간에 따라 출렁이는 선(왼쪽)을 주파수별 막대(오른쪽)로 바꿔 본다.'
  },

  prerequisites: [
    {
      id: 'eu', title: '복소수와 오일러 공식', level: '대학', unitId: 'euler-formula',
      why: '유도 3단계: e^(−2πixξ)는 단위원 위를 빠르기 ξ로 도는 점. 신호를 이것으로 "감아" 평균을 낸다.',
      refresher: 'e^(iθ) = cos θ + i sin θ, |e^(iθ)| = 1, e^(ia)e^(ib) = e^(i(a+b)).',
      tex: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta',
      check: { q: 'e^(−2πi · 3)의 값은?', options: ['1', '−1', 'i', '0'], answer: 0, explain: '정수 바퀴 돌면 제자리' }
    },
    {
      id: 'it', title: '적분', level: '고등', unitId: 'integral',
      why: '유도 2·3단계: 계수는 "곱해서 적분(평균)"으로 골라낸다. 넓이가 서로 지워지면 0.',
      refresher: '∫₀^(2π) sin x dx = 0 — 위쪽 넓이와 아래쪽 넓이가 같다.',
      tex: '\\int_0^{2\\pi} \\sin x\\, dx = 0',
      check: { q: '∫₀^(2π) 1 dx의 값은?', options: ['2π', 'π', '0', '1'], answer: 0, explain: '높이 1, 폭 2π인 직사각형' }
    },
    {
      id: 'tf', title: '삼각함수', level: '고등', unitId: 'trig-function',
      why: '유도 1·2단계: sin nx는 2π 사이에 n번 출렁인다. 주파수(1초에 몇 번)와 주기는 역수.',
      refresher: 'sin 3x의 주기는 2π/3. 주파수 f인 진동은 sin(2πft).',
      tex: '\\sin(2\\pi f t), \\quad T = 1/f',
      check: { q: '주기가 4 ms인 진동의 주파수는?', options: ['250 Hz', '4 Hz', '25 Hz', '400 Hz'], answer: 0, explain: '1 ÷ 0.004' }
    }
  ],
  chain: {
    before: [{ title: '복소수와 오일러 공식', level: '대학', unitId: 'euler-formula' }, { title: '적분', level: '고등', unitId: 'integral' }],
    after: [{ title: '측도론과 르베그 적분', level: '대학원', unitId: 'measure' }]
  },

  story: {
    lead: '어떤 신호든 여러 빠르기의 사인파를 더해 만들 수 있다. 사인파들은 서로 곱해 평균 내면 0이 되므로(직교성), 신호에 사인파 하나를 곱해 적분하면 그 성분의 양만 골라진다. 주기를 무한히 늘리면 그 합이 적분이 된다 — 푸리에 변환.',
    terms: [
      { term: '푸리에 급수', hanja: '級數 (등급 급, 셀 수)', meaning: '주기 함수를 a₀ + Σ(aₙ cos nx + bₙ sin nx)처럼 기본 주파수의 정수배 사인파들의 합으로 나타낸 것.', trap: '모서리(불연속점)가 있는 함수는 항을 아무리 늘려도 모서리 옆에 점프 크기의 약 9%만큼 튀어나온 부분이 남는다(깁스 현상).' },
      { term: '스펙트럼', hanja: 'spectrum', meaning: '신호에 어떤 주파수가 얼마나 들어 있는지를 주파수별로 나타낸 그림. 푸리에 변환의 크기 |f̂(ξ)|.', trap: '스펙트럼 크기만으로는 원래 신호를 되돌릴 수 없다. 각 성분의 위상(각)도 있어야 한다.' },
      { term: '직교성', hanja: '直交 (곧을 직, 사귈 교)', meaning: '서로 다른 주파수의 사인파 둘을 곱해 한 주기 동안 적분하면 0. 벡터의 내적이 0인 "수직"과 같은 관계다.', trap: '같은 주파수끼리는 0이 아니다: ∫₀^(2π) sin²nx dx = π.' },
      { term: '표본화 (나이퀴스트 주파수)', hanja: '標本化', meaning: '연속 신호를 일정 간격으로 재는 것. 1초에 fₛ번 재면 fₛ/2 Hz까지만 제대로 담긴다. 그 이상은 낮은 주파수로 둔갑한다(앨리어싱).', trap: '20 kHz까지 들으려면 40 kHz보다 조금 더 자주 재야 한다. 딱 2배면 위상에 따라 0만 잴 수도 있다.' }
    ],
    history: [
      { when: '1753년', who: '다니엘 베르누이 (스위스)', title: '현은 사인파들의 합', body: '바이올린 줄의 떨림은 기본음과 그 2배, 3배 빠르기의 사인파들이 겹친 것이라고 주장했다. 오일러와 달랑베르는 "뾰족하게 퉁긴 줄 모양을 매끈한 사인으로 만들 수는 없다"며 반대했고, 논쟁은 수십 년 이어졌다.' },
      { when: '1807년', who: '조제프 푸리에 (프랑스)', title: '심사위원이 믿지 않은 논문', body: '나폴레옹 아래에서 지사를 지내던 푸리에는 금속 막대에 열이 퍼지는 문제를 풀며 "아무 함수나, 모서리가 있어도" 사인 급수로 쓸 수 있다고 썼다. 라그랑주와 라플라스는 엄밀하지 않다며 발표를 미뤘다. 이 생각이 함수·적분·수렴의 뜻을 다시 묻게 만들어 19세기 해석학을 낳았다.' },
      { when: '1898 · 1899년', who: '마이컬슨 · 깁스 (미국)', title: '기계가 그린 9%의 뿔', body: '빛의 속도 측정으로 유명한 마이컬슨은 스프링과 지렛대로 80개 항을 더하는 조화 분석기를 만들었다. 네모파를 그리게 하자 모서리마다 뿔이 솟았는데, 기계 탓이 아니었다. 깁스가 항을 무한히 늘려도 점프 크기의 약 9%가 남는다는 것을 밝혔다.' },
      { when: '1949년', who: '클로드 섀넌 (미국)', title: '표본화 정리', body: '나이퀴스트(1928)의 결과를 이어, 최고 주파수가 B인 신호는 1초에 2B번만 재면 완벽히 되살릴 수 있다는 것을 증명했다. 푸리에 변환에서 나온 이 정리 덕분에 소리와 영상을 숫자로 저장하는 디지털 시대가 열렸다. CD의 44.1 kHz도 이 기준 위에 있다.' },
      { when: '지금', who: 'LIGO 중력파 검출기', title: '주파수로 듣는 우주', body: '2015년 9월 14일, 약 13억 광년 떨어진 두 블랙홀의 충돌 신호가 잡혔다. 0.2초 동안 진동수가 약 35 Hz에서 250 Hz로 치솟는 "처프"가 잡음 속에 묻혀 있었는데, 시간–주파수 분석으로 찾아냈다. 지진파, 심전도, 음성 인식도 같은 방법으로 읽는다.', tag: '지금' },
      { when: '앞으로', who: '더 깊은 공부', title: '웨이블릿과 불확정성', body: '푸리에 변환은 "언제" 정보를 잃는다. 짧은 물결(웨이블릿)로 시간과 주파수를 함께 보는 방법이 JPEG 2000과 지문 압축에 쓰인다. 양자역학의 위치와 운동량도 서로 푸리에 짝이라서, 하나를 좁히면 다른 하나가 넓어진다(불확정성 원리).', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 아무 모양이나 사인파로 만들 수 있을까?', a: '사인파는 빠르기가 다른 레고 블록과 같다. 느린 사인파가 큰 윤곽을, 빠른 사인파가 날카로운 모서리를 만든다. 네모파는 sin x + sin 3x/3 + sin 5x/5 + …처럼 홀수 배 사인파를 점점 작게 더하면 된다. 매끈한 함수일수록 빠른 성분이 빨리 작아져 적은 항으로 충분하다.', art: 'fo-p-lego' },
      { q: '섞인 신호에서 한 성분만 어떻게 골라낼까?', a: '신호에 찾고 싶은 사인파를 곱해 한 주기 동안 평균을 낸다. 같은 주파수 성분은 곱하면 늘 양수(sin² ≥ 0)라 평균이 남고, 다른 주파수 성분은 양수와 음수가 번갈아 나와 평균이 0으로 지워진다. 그래서 bₙ = (1/π)∫ f(x) sin nx dx — 라디오가 한 방송만 골라 듣는 원리와 같다.', art: 'fo-p-ortho' },
      { q: '왜 짧은 소리는 넓은 스펙트럼을 가질까?', a: '박수처럼 아주 짧게 끝나는 소리를 만들려면 수많은 주파수가 그 순간에만 맞물리고 나머지 시간에는 서로 지워져야 한다. 그래서 신호가 시간에서 좁을수록 주파수에서 넓다. 폭의 곱은 일정 값 아래로 줄일 수 없다. 피리의 긴 음은 날카로운 막대 하나, 박수는 넓게 퍼진 띠다.', art: 'fo-p-uncert' },
      { q: '압축은 왜 주파수에서 할까?', a: '자연의 소리와 사진은 대부분의 에너지가 몇몇 주파수 성분에 몰려 있다. 주파수로 바꾸면 작은 계수가 아주 많은데, 그것들을 0으로 버려도 귀와 눈은 차이를 거의 못 느낀다. 남은 큰 계수만 저장했다가 거꾸로 변환하면 원래와 비슷한 신호가 돌아온다.', art: 'fo-p-compress' }
    ],
    funFacts: [
      { t: '귀 속 달팽이관이 생체 푸리에 분석기다. 달팽이관 안의 기저막은 입구 쪽이 높은 소리(약 20 kHz), 안쪽 끝이 낮은 소리(약 20 Hz)에 떨리도록 폭과 두께가 달라서, 소리가 들어오면 주파수별로 다른 자리의 털세포가 반응한다.', art: 'fo-f-ear' },
      { t: '노래 몇 초만 듣고 제목을 찾아 주는 앱(예: 샤잠)은 소리를 시간–주파수 그림으로 바꾼 뒤, 가장 센 점들의 배치를 "별자리"처럼 지문으로 만들어 수백만 곡의 지문과 비교한다. 카페 잡음이 섞여도 센 점들은 남아 있어서 찾아낸다.', art: 'fo-f-shazam' },
      { t: '영화에서 달리는 마차 바퀴가 거꾸로 도는 것처럼 보이는 것은 앨리어싱이다. 1초에 24장 찍는 카메라는 12 Hz보다 빠른 회전을 제대로 담지 못해서, 바퀴살이 한 칸 거의 다 돌면 조금 뒤로 간 것으로 찍힌다.', art: 'fo-f-wheel' }
    ]
  },

  derivation: [
    {
      title: '푸리에 급수: 사인파를 쌓아 네모파 만들기',
      text: '네모파 = (4/π)(sin x + sin 3x/3 + sin 5x/5 + sin 7x/□ + …)',
      needs: ['tf'],
      blank: { options: ['7', '6', '49', '14'], answer: 0, wrong: '홀수 n마다 sin nx / n.' },
      tex: 'f(x) = \\frac{4}{\\pi}\\sum_{k=0}^{\\infty} \\frac{\\sin (2k+1)x}{2k+1} = \\frac{4}{\\pi}\\Big(\\sin x + \\frac{\\sin 3x}{3} + \\frac{\\sin 5x}{5} + \\cdots\\Big)',
      why: '주기 2π인 함수를 기본 사인파 sin x와 그 정수배 빠르기의 사인파들로 쌓는다. 네모파에는 홀수 배 성분만, 크기는 1/n씩 들어 있다. 그래프에서 항을 늘려 보자 — 평평한 부분은 점점 판판해지지만 모서리 옆의 뿔(점프 크기의 약 9%)은 좁아질 뿐 낮아지지 않는다(깁스 현상).',
      ex: '항 1개: 사인 곡선. 항 3개(1·3·5배): 어깨가 각지기 시작한다.',
      exTex: 'b_n = \\frac{4}{n\\pi} \\;(n \\text{ 홀수})',
      graph: {
        x: [-0.4, 6.7], y: [-1.6, 1.6], xt: [0, 1.57, 3.14, 4.71, 6.28], yt: [-1, 0, 1], xl: 'x', yl: 'f',
        slider: { label: '더한 사인파 수', min: 1, max: 25, step: 1, def: 3, fmt: v => v + '개' },
        items: p => [...curve(sq, 0.001, 2 * PI - 0.001, 400, 'ink', 1.2, true), ...curve(x => sqS(p, x), 0, 2 * PI, 500, 'brand', 2.2)],
        info: p => { let m = 0; for (let x = 0.0005; x < 1; x += 0.0005) m = Math.max(m, sqS(p, x)); return `사인파 ${p}개(마지막 sin ${2 * p - 1}x), 모서리 옆 최고점 <b>${r3(m)}</b> (점프 크기 2의 ${r2((m - 1) / 2 * 100)}%만큼 튀어나옴)`; },
        caption: '검은 점선이 네모파, 파랑이 부분합. 항이 늘어도 뿔은 1.179(점프의 약 9%)에서 멈춘다.'
      }
    },
    {
      title: '직교성: 곱해서 적분하면 한 성분만 남는다',
      text: '∫₀^(2π) sin 2x · sin 3x dx = □',
      needs: ['it'],
      blank: { options: ['0', 'π', '2π', '1'], answer: 0, wrong: '주파수가 다르면 양수와 음수 넓이가 정확히 지워진다.' },
      tex: '\\int_0^{2\\pi} \\sin mx \\sin nx\\, dx = \\begin{cases} \\pi & m = n \\\\ 0 & m \\ne n \\end{cases} \\quad\\Longrightarrow\\quad b_n = \\frac{1}{\\pi}\\int_0^{2\\pi} f(x) \\sin nx\\, dx',
      why: 'sin mx sin nx = ½[cos(m − n)x − cos(m + n)x]. m ≠ n이면 두 코사인 모두 한 주기 적분이 0이다. m = n이면 ½ × 2π = π가 남는다. 그래서 f = Σ bₖ sin kx에 sin nx를 곱해 적분하면 bₙ π만 남는다. 그래프는 f = sin 3x에 시험용 sin nx를 곱한 곡선이다. n = 3일 때만 곡선이 통째로 위로 올라간다.',
      ex: 'f(x) = 5 sin 3x + 2 sin 7x에 sin 7x를 곱해 적분하면 2π → b₇ = 2.',
      exTex: '\\int_0^{2\\pi} \\sin^2 3x\\, dx = \\pi',
      graph: {
        x: [-0.4, 6.7], y: [-1.3, 1.3], xt: [0, 1.57, 3.14, 4.71, 6.28], yt: [-1, 0, 1], xl: 'x', yl: '곱',
        slider: { label: '시험용 사인파 sin nx의 n', min: 1, max: 6, step: 1, def: 2, fmt: v => 'n = ' + v },
        items: p => [...curve(x => Math.sin(3 * x), 0, 2 * PI, 300, 'faint', 1.2, true), ...curve(x => Math.sin(3 * x) * Math.sin(p * x), 0, 2 * PI, 400, p === 3 ? 'good' : 'warn', 2.2)],
        info: p => `∫₀^(2π) sin 3x · sin ${p}x dx = <b>${p === 3 ? 'π ≈ 3.14' : '0'}</b> ${p === 3 ? '— 같은 주파수, 성분이 골라졌다' : '— 위아래 넓이가 지워진다'}`,
        caption: '점선 sin 3x, 실선 sin 3x × sin nx. n = 3에서만 0 위로 올라붙는다.'
      }
    },
    {
      title: '주기를 무한히: 감아서 무게중심 찾기',
      text: 'e^(−2πixξ)는 x가 1 늘 때마다 □ 위를 ξ바퀴 돈다.',
      needs: ['eu', 'it'],
      blank: { options: ['단위원', '수직선', '포물선', '사인 곡선'], answer: 0, wrong: '|e^(iθ)| = 1.' },
      tex: 'c_n = \\frac{1}{T}\\int_0^{T} f(x) e^{-2\\pi i n x/T}\\, dx \\;\\xrightarrow{\\;T \\to \\infty,\\; n/T \\to \\xi\\;}\\; \\hat{f}(\\xi) = \\int_{-\\infty}^{\\infty} f(x) e^{-2\\pi i x \\xi}\\, dx',
      why: '오일러 공식으로 sin과 cos를 e^(±iθ) 하나로 묶으면 계수는 cₙ = 평균[f(x) e^(−2πinx/T)]. 주기 T를 무한히 늘리면 허용되는 주파수 n/T가 촘촘해져 연속 변수 ξ가 되고, 합은 적분이 된다. 뜻은 이렇다: 신호 f(x)를 빠르기 ξ로 원에 감아 그 곡선의 무게중심을 본다. 그래프의 신호는 1 + cos(2π·3x)(3 Hz). 감는 빠르기가 3일 때만 곡선이 한쪽으로 몰려 무게중심이 원점을 벗어난다.',
      ex: 'ξ = 0이면 감지 않으니 무게중심 = 신호의 평균 1.',
      exTex: '\\hat{f}(\\xi) = \\int f(x)\\, e^{-2\\pi i x \\xi}\\, dx',
      graph: {
        x: [-3.5, 3.5], y: [-2.25, 2.25], xt: [-3, -2, -1, 0, 1, 2, 3], yt: [-2, -1, 0, 1, 2], xl: '실수', yl: '허수',
        slider: { label: '감는 빠르기 ξ (1초에 몇 바퀴)', min: 0, max: 5, step: 0.25, def: 1.5, fmt: v => v.toFixed(2) },
        items: p => { const out = []; let q = wind(p, 0); for (let i = 1; i <= 360; i++) { const r = wind(p, i * 4 / 360); out.push({ seg: [q, r], c: 'brand', w: 1.1 }); q = r; } const m = com(p); out.push({ pt: m, c: 'warn', label: '무게중심', pos: 'ne' }); return out; },
        info: p => { const m = com(p); return `ξ = ${p.toFixed(2)}: 무게중심 (${r3(m[0])}, ${r3(m[1])}), 크기 <b>${r3(Math.hypot(m[0], m[1]))}</b>${Math.abs(p - 3) < 0.01 ? ' — 신호의 주파수와 일치!' : ''}`; },
        caption: '신호를 원에 감은 곡선(파랑)과 무게중심(주황). ξ = 3에서 크기 0.5로 튀어나온다.'
      }
    },
    {
      title: '시간에서 좁으면 주파수에서 넓다',
      text: '신호를 시간축으로 2배 압축(2배속 재생)하면 스펙트럼의 폭은 □배가 된다.',
      needs: ['it'],
      blank: { options: ['2', '1/2', '1', '4'], answer: 0, wrong: '빠르게 재생하면 모든 음이 높아진다(주파수 2배).' },
      tex: 'f(ax) \\;\\longleftrightarrow\\; \\frac{1}{|a|}\\hat{f}\\Big(\\frac{\\xi}{a}\\Big), \\qquad e^{-\\pi x^2/\\sigma^2} \\;\\longleftrightarrow\\; \\sigma\\, e^{-\\pi \\sigma^2 \\xi^2}',
      why: '적분에서 u = ax로 바꾸면 증명된다. 시간 폭이 1/a로 줄면 주파수 폭은 a배로 는다. 종 모양(가우스) 신호는 푸리에 변환해도 종 모양인데, 폭이 σ에서 1/σ로 뒤집힌다. 그래프에서 σ를 바꿔 보자 — 두 폭의 곱은 늘 일정하다. 이것이 양자역학 불확정성 원리의 수학이다.',
      ex: '1 ms짜리 짧은 딸깍 소리 → 약 1 kHz 폭의 넓은 주파수 띠.',
      exTex: '\\Delta x \\cdot \\Delta \\xi \\ge \\frac{1}{4\\pi}',
      graph: {
        x: [-3, 3], y: [-0.25, 2.3], xt: [-2, -1, 0, 1, 2], yt: [0, 1, 2], xl: 'x 또는 ξ', yl: '',
        slider: { label: '시간 폭 σ', min: 0.5, max: 2, step: 0.1, def: 1, fmt: v => v.toFixed(1) },
        items: p => [...curve(x => Math.exp(-PI * x * x / (p * p)), -3, 3, 300, 'brand', 2.4), ...curve(x => p * Math.exp(-PI * p * p * x * x), -3, 3, 300, 'warn', 2.4, true)],
        info: p => `시간 신호 폭 ∝ <b>${p.toFixed(1)}</b>, 스펙트럼 폭 ∝ <b>${r2(1 / p)}</b>, 곱 = 1 (일정)`,
        caption: '파랑 실선이 시간 신호, 주황 점선이 그 스펙트럼. 하나가 좁아지면 다른 하나가 넓어진다.'
      }
    }
  ],
  insight: '주기 함수는 정수배 빠르기의 사인파들의 합(푸리에 급수)이고, 서로 다른 주파수의 사인파는 곱해 적분하면 0이 되므로(직교성) 신호에 e^(−2πixξ)를 곱해 적분하면 주파수 ξ 성분만 골라진다. 주기를 무한히 늘리면 그 합이 적분이 되어 푸리에 변환 f̂(ξ) = ∫ f(x) e^(−2πixξ) dx가 된다. 시간에서 좁은 신호는 주파수에서 넓고, 최고 주파수의 2배보다 자주 재면 신호를 완벽히 되살릴 수 있다. 소리·영상 압축, MRI, 통신, 양자역학이 이 위에 서 있다.',

  examples: [
    {
      tag: '급수', title: '네모파의 성분',
      problem: '진폭 1인 네모파에서 3배 주파수 성분 b₃과 5배 성분 b₅는?',
      steps: [
        { text: 'bₙ = (1/π)∫₀^(2π) f sin nx dx = (2/π)∫₀^π sin nx dx = (2/(nπ))(1 − cos nπ).' },
        { text: 'n이 홀수면 cos nπ = −1 → bₙ = 4/(nπ). 짝수면 0.' },
        { text: 'b₃ = 4/(3π) ≈ 0.424, b₅ = 4/(5π) ≈ 0.255.' }
      ],
      answer: 'b₃ ≈ 0.424, b₅ ≈ 0.255',
      tip: '1/n로 천천히 줄어드는 것은 모서리(불연속) 때문이다. 삼각파처럼 꺾이기만 하면 1/n²로 빨리 줄어든다.'
    },
    {
      tag: '화음', title: '도와 솔을 함께 치면',
      problem: 'f(t) = 3 sin(2π·262t) + 2 sin(2π·392t)의 스펙트럼에서 막대는 어디에 몇 개?',
      steps: [
        { text: '사인파 하나는 스펙트럼에서 자기 주파수에 막대 하나(크기 = 진폭).' },
        { text: '262 Hz에 3, 392 Hz에 2.' },
        { text: '복소수 형태로는 −262, −392 Hz에도 대칭 막대가 있다(실수 신호의 특징).' }
      ],
      answer: '262 Hz(3)와 392 Hz(2)',
      tip: '실제 피아노 소리에는 524, 786 Hz… 같은 배음 막대도 작게 붙는다. 배음의 비율이 악기 소리의 개성(음색)이다.'
    },
    {
      tag: '불확정성', title: '짧은 펄스의 대역폭',
      problem: '폭 1 μs인 레이더 펄스가 차지하는 주파수 폭은 대략 얼마인가? (폭 × 대역폭 ≈ 1)',
      steps: [
        { text: '시간 폭 Δt = 10⁻⁶ s.' },
        { text: '대역폭 Δf ≈ 1/Δt = 10⁶ Hz.' },
        { text: '약 1 MHz.' }
      ],
      answer: '약 1 MHz',
      tip: '펄스를 짧게 하면 거리 해상도는 좋아지지만 더 넓은 주파수 대역이 필요하다.'
    },
    {
      tag: '앨리어싱', title: '거꾸로 도는 바퀴',
      problem: '1초에 24장 찍는 카메라로 1초에 23바퀴 도는 (살이 하나인) 바퀴를 찍으면 어떻게 보이는가?',
      steps: [
        { text: '한 장 사이에 23/24바퀴 = 345° 돈다.' },
        { text: '345°는 −15°와 같은 자리다.' },
        { text: '한 장마다 15°씩 뒤로 → 1초에 24 × 15° = 360°, 거꾸로 1바퀴.' }
      ],
      answer: '1초에 1바퀴씩 거꾸로',
      tip: '겉보기 주파수 = 23 − 24 = −1 Hz. 표본화 주파수의 정수배만큼 옮겨진 자리로 보인다.'
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: '배', answer: 5, tol: 0.01,
      gen: R => { const n = R.pick([3, 5, 7, 9, 11, 13, 15]); return { text: `네모파의 푸리에 계수는 bₙ = 4/(nπ) (n 홀수)이다. b₁은 b${n}의 몇 배인가?`, answer: n, hints: [`b₁ = 4/π, b${n} = 4/(${n}π)`, '나누면 n', `${n}배`], solution: `${n}배` }; },
      text: '네모파의 푸리에 계수는 bₙ = 4/(nπ) (n 홀수)이다. b₁은 b₅의 몇 배인가?',
      hints: ['b₁ = 4/π, b₅ = 4/(5π)', '나누면 n', '5배'],
      solution: '5배'
    },
    {
      level: 1, step: 2, unit: '', tol: 0, choices: ['0', 'π', '2π', '1'], answer: 0,
      text: '∫₀^(2π) sin 2x · sin 5x dx의 값은?',
      hints: ['주파수가 다르다', '직교성', '½[cos 3x − cos 7x]를 적분'],
      solution: '0 — 서로 다른 주파수의 사인파는 직교한다'
    },
    {
      level: 2, step: 2, unit: 'π', answer: 4, tol: 0.01,
      gen: R => { const a = R.int(2, 9), n = R.int(2, 8); return { text: `∫₀^(2π) (${a} sin ${n}x) · sin ${n}x dx = □π일 때 □는?`, answer: a, hints: ['∫₀^(2π) sin² nx dx = π', `${a} × π`, '같은 주파수끼리는 남는다'], solution: `${a}` }; },
      text: '∫₀^(2π) (4 sin 3x) · sin 3x dx = □π일 때 □는?',
      hints: ['∫₀^(2π) sin² nx dx = π', '4 × π', '같은 주파수끼리는 남는다'],
      solution: '4'
    },
    {
      level: 1, step: 4, unit: 'Hz', answer: 200, tol: 0.01,
      gen: R => { const T = R.pick([2, 4, 5, 8, 10, 20, 25]); return { text: `주기가 ${T} ms인 진동의 기본 주파수는 몇 Hz인가?`, answer: 1000 / T, hints: ['f = 1/T', `1 ÷ ${T / 1000} s`, `1000 ÷ ${T}`], solution: `${1000 / T} Hz` }; },
      text: '주기가 5 ms인 진동의 기본 주파수는 몇 Hz인가?',
      hints: ['f = 1/T', '1 ÷ 0.005 s', '1000 ÷ 5'],
      solution: '200 Hz'
    },
    {
      level: 2, step: 4, unit: 'kHz', answer: 40, tol: 0.01,
      gen: R => { const F = R.pick([4, 8, 10, 12, 15, 20, 22, 24]); return { text: `최고 주파수가 ${F} kHz인 신호를 손실 없이 표본화하려면 1초에 적어도 몇 kHz(천 번)보다 자주 재야 하는가?`, answer: 2 * F, hints: ['나이퀴스트: 최고 주파수의 2배', `2 × ${F}`, '실제로는 조금 더 여유를 둔다'], solution: `${2 * F} kHz` }; },
      text: '최고 주파수가 20 kHz인 신호를 손실 없이 표본화하려면 1초에 적어도 몇 kHz(천 번)보다 자주 재야 하는가?',
      hints: ['나이퀴스트: 최고 주파수의 2배', '2 × 20', '실제로는 조금 더 여유를 둔다'],
      solution: '40 kHz'
    },
    {
      level: 3, step: 4, unit: 'kHz', answer: 3, tol: 0.01,
      gen: R => { const fs = R.pick([8, 16, 20, 32, 44, 48]); const f = R.int(fs / 2 + 1, fs - 1); return { text: `1초에 ${fs}천 번(${fs} kHz) 재는 장치로 ${f} kHz 소리를 녹음하면 몇 kHz 소리로 둔갑해 들리는가?`, answer: fs - f, hints: [`${f} kHz는 나이퀴스트 주파수 ${fs / 2} kHz보다 높다`, '겉보기 주파수 = fₛ − f', `${fs} − ${f}`], solution: `${fs - f} kHz` }; },
      text: '1초에 8천 번(8 kHz) 재는 장치로 5 kHz 소리를 녹음하면 몇 kHz 소리로 둔갑해 들리는가?',
      hints: ['5 kHz는 나이퀴스트 주파수 4 kHz보다 높다', '겉보기 주파수 = fₛ − f', '8 − 5'],
      solution: '3 kHz'
    },
    {
      level: 2, step: 4, unit: 'Hz', answer: 600, tol: 0.01,
      gen: R => { const W = R.pick([100, 150, 200, 250, 300]), k = R.pick([2, 3, 4]); return { text: `주파수 폭이 ${W} Hz인 녹음을 ${k}배속으로 재생하면 주파수 폭은 몇 Hz가 되는가?`, answer: W * k, hints: ['시간이 1/k로 줄면 주파수는 k배', `${W} × ${k}`, '모든 음이 k배 높아진다'], solution: `${W * k} Hz` }; },
      text: '주파수 폭이 200 Hz인 녹음을 3배속으로 재생하면 주파수 폭은 몇 Hz가 되는가?',
      hints: ['시간이 1/k로 줄면 주파수는 k배', '200 × 3', '모든 음이 k배 높아진다'],
      solution: '600 Hz'
    },
    {
      level: 2, step: 3, unit: 'Hz', answer: 330, tol: 0.01,
      gen: R => { const [f1, f2] = R.pick([[220, 330], [262, 392], [196, 294], [330, 440], [150, 450]]); const a = R.int(2, 9); let b = R.int(1, 9); if (b === a) b = a === 9 ? 8 : a + 1; const ans = a > b ? f1 : f2; return { text: `f(t) = ${a} sin(2π·${f1}t) + ${b} sin(2π·${f2}t)의 스펙트럼에서 가장 높은 막대는 몇 Hz에 있는가?`, answer: ans, hints: ['사인파 하나 = 막대 하나', '막대 높이 = 진폭', `${Math.max(a, b)}인 쪽`], solution: `${ans} Hz` }; },
      text: 'f(t) = 2 sin(2π·220t) + 5 sin(2π·330t)의 스펙트럼에서 가장 높은 막대는 몇 Hz에 있는가?',
      hints: ['사인파 하나 = 막대 하나', '막대 높이 = 진폭', '5인 쪽'],
      solution: '330 Hz'
    },
    {
      level: 3, step: 1, unit: '', tol: 0, choices: ['점프 크기의 약 9%에서 멈춘다', '0으로 줄어든다', '항이 많을수록 커진다', '점프 크기의 약 50%가 된다'], answer: 0,
      text: '네모파의 푸리에 급수에서 항을 계속 늘리면 모서리 옆 뿔(튀어나온 정도)은?',
      hints: ['깁스 현상', '뿔은 좁아지지만', '높이는 그대로'],
      solution: '최고점 약 1.179 — 점프 크기 2의 약 9%에서 멈춘다(깁스 현상)'
    },
    {
      level: 4, step: 3, unit: 'ms', answer: 500, tol: 0.01,
      passage: '주파수 분석은 신호를 일정 시간 T 동안 모아서 한다. 이때 구별할 수 있는 가장 작은 주파수 차이(주파수 분해능)는 약 1/T이다. 오래 들을수록 가까운 두 음을 가를 수 있지만, 결과가 늦게 나온다. 기타 튜너 앱이 낮은 줄에서 바늘이 늦게 움직이는 이유다.',
      gen: R => { const d = R.pick([1, 2, 4, 5, 10, 20]); return { text: `주파수가 ${d} Hz 차이 나는 두 음을 구별하려면 적어도 몇 ms 동안 소리를 모아야 하는가?`, answer: 1000 / d, hints: ['분해능 ≈ 1/T', `T ≈ 1/${d} s`, `1000 ÷ ${d} ms`], solution: `${1000 / d} ms` }; },
      text: '주파수가 2 Hz 차이 나는 두 음을 구별하려면 적어도 몇 ms 동안 소리를 모아야 하는가?',
      hints: ['분해능 ≈ 1/T', 'T ≈ 1/2 s', '1000 ÷ 2 ms'],
      solution: '500 ms'
    }
  ],

  application: {
    title: '녹음 장비의 표본화 주파수 정하기',
    sim: 'plot',
    story: '사람이 듣는 소리는 약 20 kHz까지다. 표본화 정리에 따라 1초에 40천 번보다 자주 재야 하고, 그 위의 소리를 걸러 내는 필터가 완벽하지 않아 10% 여유가 필요하다 — fₛ ≥ 44 kHz. 한편 16비트 스테레오로 1시간을 녹음한 파일이 650 MB(옛 CD 한 장 용량) 안에 들어가야 한다. 1시간 파일 크기는 fₛ(kHz) × 1000 × 2바이트 × 2채널 × 3600초. 표본화 주파수를 어디로 정해야 할까?',
    tex: '\\text{크기 (MB)} = f_s \\times 1000 \\times 2 \\times 2 \\times 3600 \\div 10^6 = 14.4\\, f_s, \\qquad f_s \\ge 2 \\times 20 \\times 1.1',
    assumption: '실제 CD가 44.1 kHz를 고른 데에는 비디오테이프 녹음 장비와 맞추려는 사정도 있었다. 여기서는 용량과 나이퀴스트 기준만으로 단순화했다.',
    plot: {
      label: '표본화 주파수 fₛ', unit: 'kHz', min: 30, max: 60, step: 0.1, def: 40,
      xTicks: [30, 40, 50, 60], xFmt: t => t + '', yMax: 900, yLabel: '1시간 파일 크기 (MB)',
      f: t => mb(t),
      good: t => t >= 44 - 1e-9 && mb(t) <= 650 + 1e-9,
      lines: [{ y: 650, label: '650 MB' }],
      result: t => { const s = mb(t), ny = t / 2; return { info: `나이퀴스트 주파수 ${r2(ny)} kHz, 여유 포함 최고 ${r2(t / 2.2)} kHz, 파일 <b>${r2(s)} MB</b>`, text: t < 44 - 1e-9 ? (t < 40 ? '20 kHz 소리가 낮은 소리로 둔갑한다' : '필터 여유가 부족하다') : (s > 650 + 1e-9 ? 'CD 한 장에 1시간이 안 들어간다' : '소리도, 용량도 OK!'), ok: t >= 44 - 1e-9 && s <= 650 + 1e-9 }; }
    },
    problem: {
      unit: 'kHz', answer: 3, tol: 0.01, step: 4, needs: ['tf'],
      gen: R => { const fs = R.pick([10, 12, 16, 24]); const f = R.int(fs / 2 + 1, fs - 1); return { text: `표본화 주파수 ${fs} kHz인 장치로 ${f} kHz 소리를 녹음하면 몇 kHz로 둔갑하는가?`, answer: fs - f, hints: [`나이퀴스트 주파수 ${fs / 2} kHz`, '겉보기 = fₛ − f', `${fs} − ${f}`], solution: `${fs - f} kHz` }; },
      text: '표본화 주파수 10 kHz인 장치로 7 kHz 소리를 녹음하면 몇 kHz로 둔갑하는가?',
      hints: ['나이퀴스트 주파수 5 kHz', '겉보기 = fₛ − f', '10 − 7'],
      solution: '3 kHz'
    },
    cases: [
      { title: 'MRI', body: 'MRI 장치는 몸속 수소 원자핵이 내는 전파를 위치마다 주파수가 다르게 만든 뒤 받는다. 받은 신호는 "영상의 푸리에 변환" 그 자체라서, 거꾸로 변환하면 단면 사진이 된다.' },
      { title: '소리 · 영상 압축', body: 'MP3·AAC는 소리를 짧은 구간마다 주파수로 바꿔 귀에 안 들리는 성분을 버리고, JPEG는 8 × 8 픽셀 묶음마다 코사인 성분으로 바꿔 작은 계수를 버린다.' },
      { title: '무선 통신', body: '와이파이와 5G는 데이터를 수백 개의 서로 직교하는 주파수에 나눠 싣는다(OFDM). 받는 쪽은 FFT 한 번으로 모든 주파수의 데이터를 동시에 골라낸다.' }
    ],
    conclusion: 'fₛ ≥ 44 kHz이고 14.4 fₛ ≤ 650 → fₛ ≤ 45.1 kHz. 그래서 0.1 kHz 간격으로 44.0~45.1 kHz다. 실제 CD는 44.1 kHz를 쓰는데, 이 범위의 아래쪽 끝에 가깝다 — 들리는 소리는 다 담으면서 용량은 가장 적게 쓰는 선택이다. 표본화 주파수를 너무 낮추면(40 kHz 아래) 20 kHz 소리가 낮은 소리로 둔갑해 섞이고, 너무 높이면 사람은 들을 수 없는 정보에 용량을 쓴다.'
  },

  next: [
    { level: '대학원', title: '편미분방정식', why: '열·파동 방정식을 푸리에 변환으로 푼다 — 푸리에가 처음 한 일.' },
    { level: '대학원', title: '측도론과 르베그 적분', why: '어떤 함수의 푸리에 급수가 수렴하는가를 엄밀히 묻는다.' },
    { level: '대학원', title: '양자역학', why: '위치와 운동량은 서로 푸리에 짝 — 불확정성 원리.' }
  ]
  };
})();
