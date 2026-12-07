// 단원 콘텐츠: 고등 수학 — 행렬
window.UNITS = window.UNITS || {};
window.UNITS['matrix'] = (function () {
  const r2 = v => Math.round(v * 100) / 100;
  const D = Math.PI / 180;
  const HOUSE = [[0, 0], [1, 0], [1, 1], [0.5, 1.6], [0, 1], [0, 0]];
  const ap = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
  const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const shape = (M, c, w, dash) => { const P = HOUSE.map(p => ap(M, p)), out = []; for (let i = 0; i < P.length - 1; i++) out.push({ seg: [P[i], P[i + 1]], c, w, dash }); return out; };
  const rot = t => [[Math.cos(t * D), -Math.sin(t * D)], [Math.sin(t * D), Math.cos(t * D)]];
  const fm = M => `(${M.map(r => r.map(v => r2(v)).join(', ')).join(' / ')})`;
  const share = r => 100 * 0.1 / (1.1 - r / 100); // 장기 점유율(%)
  return {
  id: 'matrix',
  subject: 'math',
  level: 'high',
  title: '행렬',
  summaryTex: 'A\\mathbf{x} = \\mathbf{b}, \\quad \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}',
  style: 'sketch',
  question: {
    title: '게임 속 캐릭터는 어떻게 화면에서 회전할까?',
    body: '캐릭터 하나는 점 수천 개로 이루어져 있다. 30° 돌리고, 1.5배 키우고, 살짝 기울이는 일을 점마다 따로 계산하면 너무 느리다. 그래서 그래픽 카드는 "돌리기·키우기·기울이기"를 숫자 네 개(3D에서는 열여섯 개)짜리 표 하나로 합쳐 두고, 모든 점에 그 표를 한 번씩 곱한다. 이 숫자 표가 행렬이다. 연립방정식의 계수표로 시작한 행렬이 어떻게 "변환을 담는 그릇"이 되었을까?',
    art: 'mx-intro',
    artCaption: '숫자 네 개짜리 표 하나가 집 모양 전체를 돌리고 키운다.'
  },

  prerequisites: [
    {
      id: 'sn', title: '연립방정식', level: '중등', unitId: 'simultaneous',
      why: '유도 1·4단계: 연립방정식의 계수만 모으면 행렬이 되고, 역행렬로 한 번에 푼다.',
      refresher: '2x + 3y = 8, x − y = −1 → 두 식을 더하고 빼서 x = 1, y = 2.',
      tex: '\\begin{cases} 2x + 3y = 8 \\\\ x - y = -1 \\end{cases}',
      check: { q: 'x + y = 5, x − y = 1의 x는?', options: ['3', '2', '4', '5'], answer: 0, explain: '두 식을 더하면 2x = 6' }
    },
    {
      id: 'tz', title: '도형의 이동', level: '고등', unitId: 'transformations',
      why: '유도 2·3단계: 대칭이동·회전이동을 행렬 곱셈 하나로 쓴다. 90° 회전은 (x, y) → (−y, x).',
      refresher: 'y = x 대칭: (x, y) → (y, x). x축 대칭: (x, y) → (x, −y).',
      tex: '(x,\\, y) \\mapsto (-y,\\, x)',
      check: { q: '(3, 1)을 원점 중심으로 90° 회전하면?', options: ['(−1, 3)', '(1, −3)', '(−3, −1)', '(1, 3)'], answer: 0, explain: '(x, y) → (−y, x)' }
    },
    {
      id: 'tf', title: '삼각함수', level: '고등', unitId: 'trig-function',
      why: '유도 2단계: 단위원 위 각 θ인 점이 (cos θ, sin θ). 회전 행렬의 성분이 된다.',
      refresher: 'cos 30° = √3/2, sin 30° = 1/2, cos 90° = 0, sin 90° = 1.',
      tex: '(\\cos\\theta,\\, \\sin\\theta)',
      check: { q: '(1, 0)을 원점 중심으로 60° 회전한 점의 x좌표는?', options: ['1/2', '√3/2', '0', '1'], answer: 0, explain: 'cos 60°' }
    }
  ],
  chain: {
    before: [{ title: '연립방정식', level: '중등', unitId: 'simultaneous' }, { title: '도형의 이동', level: '고등', unitId: 'transformations' }],
    after: [{ title: '고유값과 고유벡터', level: '대학', unitId: 'eigen' }]
  },

  story: {
    lead: '행렬은 수를 직사각형으로 늘어놓은 표다. 연립방정식은 Ax = b 한 줄이 되고, 평면의 회전·확대·대칭은 2 × 2 행렬 하나가 된다. 두 변환을 이어 하는 것이 행렬의 곱셈이라서, 곱하는 순서를 바꾸면 결과가 달라질 수 있다.',
    terms: [
      { term: '행렬', hanja: '行列 (다닐 행, 벌일 렬)', meaning: '수를 가로줄(행)과 세로줄(열)로 늘어놓은 표. m개의 행과 n개의 열이면 m × n 행렬. i행 j열의 수를 (i, j) 성분이라 한다.', trap: '행은 가로, 열은 세로. "2 × 3 행렬"은 2줄짜리(가로로 긴) 표다.' },
      { term: '행렬의 곱셈', hanja: '', meaning: 'AB의 (i, j) 성분 = A의 i행과 B의 j열을 짝지어 곱해 더한 값. A의 열 수와 B의 행 수가 같아야 곱할 수 있다.', trap: '성분끼리 곱하는 것이 아니다. 그리고 보통 AB ≠ BA.' },
      { term: '단위행렬과 역행렬', hanja: '單位 · 逆', meaning: '단위행렬 E는 대각선이 1, 나머지가 0 — 곱해도 아무것도 바뀌지 않는다. AX = XA = E인 X가 A의 역행렬 A⁻¹. 변환을 되돌리는 행렬이다.', trap: '모든 행렬에 역행렬이 있는 것은 아니다. ad − bc = 0이면 없다.' },
      { term: '행렬식', hanja: '行列式', meaning: '2 × 2 행렬 (a b / c d)의 ad − bc. 이 행렬로 변환하면 넓이가 |ad − bc|배가 된다. 음수면 도형이 뒤집힌다.', trap: '행렬식 0은 평면이 직선(또는 점)으로 납작해진다는 뜻 — 되돌릴 수 없다.' }
    ],
    history: [
      { when: '1850년', who: '제임스 조지프 실베스터 (영국)', title: '"matrix"라는 이름', body: '행렬식을 연구하던 실베스터는 수의 직사각형 배열에서 여러 행렬식이 "태어난다"고 보고, 라틴어로 "어머니 몸, 자궁"을 뜻하는 matrix라는 이름을 붙였다. 처음 행렬은 행렬식을 만드는 재료일 뿐이었다.' },
      { when: '1858년', who: '아서 케일리 (영국)', title: '행렬을 하나의 수처럼', body: '변호사로 일하며 수학 논문을 쓰던 케일리는 『행렬론 연구』에서 행렬끼리 더하고 곱하는 규칙, 역행렬을 정의했다. 행렬 곱셈은 두 변환을 이어 하는 것에서 나왔고, AB와 BA가 다를 수 있다는 것을 분명히 했다. 행렬이 계산의 대상이 된 순간이다.' },
      { when: '1925년', who: '하이젠베르크 · 보른 (독일)', title: '행렬역학', body: '23세의 하이젠베르크는 원자 속 전자의 상태를 이상한 숫자 표로 계산했는데, 곱하는 순서를 바꾸면 답이 달라져 당황했다. 스승 보른이 그것이 행렬 곱셈임을 알아보았다. 위치와 운동량을 곱하는 순서에 따라 결과가 다르다는 것(XP − PX ≠ 0)이 양자역학의 핵심이 되었다.' },
      { when: '1936년', who: '바실리 레온티예프 (러시아 · 미국)', title: '경제를 행렬로', body: '어떤 산업이 물건 1원어치를 만들려면 다른 산업의 물건이 얼마나 필요한지를 표로 정리하고, (E − A)x = d를 풀어 각 산업의 생산량을 구했다. 이 산업연관표로 1973년 노벨 경제학상을 받았다. 한국은행도 지금 같은 방법으로 산업연관표를 낸다.' },
      { when: '지금', who: 'AI · 그래픽 카드', title: '세상에서 가장 많이 하는 계산', body: '챗봇과 이미지 인식 같은 인공 신경망의 계산은 대부분 거대한 행렬 곱셈이다. 그래픽 카드(GPU)는 원래 3D 화면의 행렬 곱셈을 빨리 하려고 만든 칩인데, 같은 이유로 AI 계산의 주력이 되었다.', tag: '지금' },
      { when: '앞으로', who: '대학 수학', title: '고유값과 선형대수', body: '어떤 방향은 행렬을 곱해도 방향이 그대로이고 길이만 λ배가 된다(Av = λv). 이 고유값으로 진동, 인구 변화, 검색 순위, 데이터 압축을 분석한다.', tag: '앞으로' }
    ],
    principles: [
      { q: '왜 수를 표로 묶을까?', a: '2x + 3y = 8, x − y = −1에서 정말 중요한 것은 계수 2, 3, 1, −1과 오른쪽 8, −1뿐이다. 계수를 표 A로, 미지수를 x로, 오른쪽을 b로 묶으면 연립방정식이 Ax = b 한 줄이 된다. 일차방정식 ax = b를 x = b ÷ a로 풀듯, A의 역행렬을 곱해 x = A⁻¹b로 푼다. 식이 100개여도 모양은 같다.', art: 'mx-p-table' },
      { q: '곱셈은 왜 "행 × 열"일까?', a: '2 × 2 행렬은 점 (x, y)를 (ax + by, cx + dy)로 옮기는 변환이다. 첫 열 (a, c)는 (1, 0)이 가는 곳, 둘째 열 (b, d)는 (0, 1)이 가는 곳이다. 변환 B를 하고 이어서 A를 하면 결과도 하나의 변환인데, 그 행렬을 계산해 보면 정확히 "A의 행 × B의 열" 규칙이 나온다. 곱셈 규칙은 합성에서 나온 것이다.', art: 'mx-p-compose' },
      { q: '왜 AB와 BA가 다를까?', a: '"90° 돌린 뒤 가로로 2배 늘이기"와 "가로로 2배 늘인 뒤 90° 돌리기"를 해 보면, 앞의 것은 가로로 누운 집, 뒤의 것은 세로로 긴 집이 된다. 순서가 중요한 일을 행렬로 쓰니 곱셈의 순서도 중요해진다. 그래서 행렬에서는 교환법칙이 성립하지 않는다. 대신 결합법칙 (AB)C = A(BC)는 성립한다.', art: 'mx-p-order' },
      { q: '행렬식 ad − bc는 무엇을 잴까?', a: '넓이 1인 정사각형은 행렬 (a b / c d)를 거치면 두 열 (a, c), (b, d)가 만드는 평행사변형이 되고, 그 넓이가 |ad − bc|다. ad − bc = 0이면 평행사변형이 납작해져 직선이 된다. 납작해진 것은 되돌릴 수 없으므로 역행렬이 없고, 연립방정식은 해가 없거나 무수히 많다.', art: 'mx-p-det' }
    ],
    funFacts: [
      { t: '흑백 사진 한 장은 그 자체로 행렬이다. 1920 × 1080 화면이면 성분 약 207만 개, 각 성분은 0(검정)~255(흰색)의 밝기다. 사진을 좌우로 뒤집는 것은 열의 순서를 거꾸로 바꾸는 것, 밝게 하는 것은 모든 성분에 같은 수를 곱하거나 더하는 것이다.', art: 'mx-f-photo' },
      { t: '3D 게임은 점 (x, y, z)에 1을 덧붙여 (x, y, z, 1)로 쓰고 4 × 4 행렬을 곱한다. 이렇게 하면 회전·확대뿐 아니라 평행이동과 원근(멀리 있는 것을 작게)까지 곱셈 하나로 된다. 그래서 카메라와 물체의 움직임을 행렬 몇 개의 곱으로 미리 합쳐 둘 수 있다.', art: 'mx-f-4x4' },
      { t: '2 × 2 행렬 곱셈에는 곱셈이 8번 필요해 보이지만, 1969년 슈트라센은 7번으로 하는 방법을 찾았다. 큰 행렬을 2 × 2 덩어리로 쪼개 되풀이하면 계산량이 크게 준다. 2022년에는 AI(알파텐서)가 특정 크기의 행렬에서 사람이 찾은 것보다 적은 곱셈 방법을 찾아내기도 했다.', art: 'mx-f-strassen' }
    ]
  },

  derivation: [
    {
      title: '연립방정식을 행렬로: Ax = b',
      text: '(2 3 / 1 −1)(1, 2)의 첫 성분은 2 × 1 + 3 × 2 = □이다.',
      needs: ['sn'],
      blank: { options: ['8', '5', '7', '4'], answer: 0, wrong: '첫 행 (2, 3)과 열 (1, 2)를 짝지어 곱해 더한다.' },
      tex: '\\begin{cases} 2x + 3y = 8 \\\\ x - y = -1 \\end{cases} \\iff \\begin{pmatrix} 2 & 3 \\\\ 1 & -1 \\end{pmatrix}\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 8 \\\\ -1 \\end{pmatrix}',
      why: '행렬과 세로 벡터의 곱은 "각 행과 벡터를 짝지어 곱해 더하기"로 정한다. 그러면 첫 행은 2x + 3y, 둘째 행은 x − y — 연립방정식의 왼쪽이 그대로 나온다. 계수 표 A, 미지수 x, 오른쪽 b로 Ax = b. (x, y) = (1, 2)를 넣으면 (8, −1)이 나오므로 해가 맞다.',
      ex: '(1 2 / 3 4)(5, 6) = (1·5 + 2·6, 3·5 + 4·6) = (17, 39).',
      exTex: 'A\\mathbf{x} = \\mathbf{b}'
    },
    {
      title: '행렬은 점을 옮긴다: 회전 행렬',
      text: '(1, 0)을 원점 중심으로 θ만큼 돌리면 (cos θ, □)가 된다.',
      needs: ['tf', 'tz'],
      blank: { options: ['sin θ', 'cos θ', '−sin θ', 'tan θ'], answer: 0, wrong: '단위원 위 각 θ인 점.' },
      tex: 'R_\\theta = \\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}, \\qquad R_{90^\\circ} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}',
      why: '행렬의 첫 열은 (1, 0)이 가는 곳, 둘째 열은 (0, 1)이 가는 곳이다. 회전하면 (1, 0) → (cos θ, sin θ), (0, 1) → (−sin θ, cos θ). 이 둘을 열로 세우면 회전 행렬이 된다. θ = 90°를 넣으면 도형의 이동 단원의 (x, y) → (−y, x)가 그대로 나온다. 그래프에서 각을 바꿔 보자.',
      ex: 'R₆₀(2, 0) = (2 cos 60°, 2 sin 60°) = (1, √3).',
      exTex: 'R_{90^\\circ}\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} -y \\\\ x \\end{pmatrix}',
      graph: {
        x: [-3.1, 3.1], y: [-2, 2], xt: [-2, -1, 0, 1, 2], yt: [-1, 0, 1], xl: 'x', yl: 'y',
        slider: { label: '회전각 θ', min: 0, max: 360, step: 15, def: 45, fmt: v => v + '°' },
        items: p => { const M = rot(p); return [...shape([[1, 0], [0, 1]], 'faint', 1.4, true), ...shape(M, 'brand', 2.4),
          { seg: [[0, 0], ap(M, [1, 0])], c: 'warn', w: 2.6 }, { pt: ap(M, [1, 0]), c: 'warn', label: '(1, 0) →', pos: 'se' },
          { seg: [[0, 0], ap(M, [0, 1])], c: 'good', w: 2.6 }, { pt: ap(M, [0, 1]), c: 'good', label: '(0, 1) →', pos: 'nw' }]; },
        info: p => { const c = r2(Math.cos(p * D)), s = r2(Math.sin(p * D)); return `R = (<b>${c}  ${r2(-s)}</b> / <b>${s}  ${c}</b>) — 주황이 첫 열, 초록이 둘째 열`; },
        caption: '점선이 원래 집, 파랑이 돌린 집. 두 화살표 끝이 행렬의 두 열이다.'
      }
    },
    {
      title: '곱셈은 이어 하기: AB ≠ BA',
      text: '(1 2 / 3 4)(0 1 / 1 0)의 첫 행은 (□, 1)이다.',
      needs: ['tz'],
      blank: { options: ['2', '1', '3', '0'], answer: 0, wrong: '첫 행 (1, 2)와 첫 열 (0, 1): 1·0 + 2·1.' },
      tex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}\\begin{pmatrix} p & q \\\\ r & s \\end{pmatrix} = \\begin{pmatrix} ap + br & aq + bs \\\\ cp + dr & cq + ds \\end{pmatrix}',
      why: 'B로 옮긴 뒤 A로 옮긴 결과는 A(Bx) = (AB)x. 그래서 AB는 "B 먼저, 그다음 A"다(오른쪽부터). 위 계산을 하면 (1 2 / 3 4)의 두 열이 자리를 바꾼다 — (0 1 / 1 0)은 y = x 대칭이기 때문이다. 그래프에서 순서를 바꿔 보자: 90° 회전 R과 가로 2배 늘이기 S. RS와 SR은 다른 집을 만든다.',
      ex: 'S = (2 0 / 0 1), R = (0 −1 / 1 0): SR = (0 −2 / 1 0), RS = (0 −1 / 2 0).',
      exTex: 'SR \\ne RS',
      graph: {
        x: [-3.7, 2.6], y: [-1.3, 2.7], xt: [-3, -2, -1, 0, 1, 2], yt: [0, 1, 2], xl: 'x', yl: 'y',
        slider: { label: '순서', min: 0, max: 1, step: 1, def: 0, fmt: v => v ? '늘이고 → 돌리기 (RS)' : '돌리고 → 늘이기 (SR)' },
        items: p => { const R = [[0, -1], [1, 0]], S = [[2, 0], [0, 1]], M = p ? mul(R, S) : mul(S, R); return [...shape([[1, 0], [0, 1]], 'faint', 1.4, true), ...shape(M, p ? 'warn' : 'brand', 2.4)]; },
        info: p => { const R = [[0, -1], [1, 0]], S = [[2, 0], [0, 1]], M = p ? mul(R, S) : mul(S, R); return `${p ? 'RS' : 'SR'} = <b>${fm(M)}</b> — ${p ? '세로로 긴 집' : '가로로 누운 집'}`; },
        caption: '같은 두 변환이라도 순서에 따라 결과가 다르다.'
      }
    },
    {
      title: '행렬식과 역행렬',
      text: '(3 1 / 2 4)의 행렬식 ad − bc = □',
      needs: ['sn'],
      blank: { options: ['10', '14', '2', '−10'], answer: 0, wrong: '3 × 4 − 1 × 2.' },
      tex: '\\det A = ad - bc, \\qquad A^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}, \\qquad \\mathbf{x} = A^{-1}\\mathbf{b}',
      why: 'ax + by = p, cx + dy = q를 소거법으로 풀면 x = (dp − bq)/(ad − bc), y = (aq − cp)/(ad − bc). 분모가 모두 ad − bc라서 이것을 행렬식이라 부르고, 공식을 행렬로 정리하면 역행렬이 된다. 기하로는 넓이 1인 정사각형이 넓이 |ad − bc|인 평행사변형이 된다. 그래프에서 b를 늘려 보자. ad − bc = 0이 되면 평행사변형이 선으로 납작해진다.',
      ex: '(2 3 / 1 −1)⁻¹ = (1/−5)(−1 −3 / −1 2). b = (8, −1)에 곱하면 (1, 2).',
      exTex: '\\det\\begin{pmatrix} 2 & 3 \\\\ 1 & -1 \\end{pmatrix} = -5',
      graph: {
        x: [-2.5, 8.5], y: [-1.5, 5.5], xt: [-2, 0, 2, 4, 6, 8], yt: [0, 2, 4], xl: 'x', yl: 'y',
        slider: { label: '성분 b (A = (2 b / 1 2))', min: -2, max: 6, step: 0.5, def: 1, fmt: v => v.toFixed(1) },
        items: p => { const P = [[0, 0], [2, 1], [2 + p, 3], [p, 2], [0, 0]], det = 4 - p, out = [];
          for (let i = 0; i < 4; i++) out.push({ seg: [P[i], P[i + 1]], c: Math.abs(det) < 1e-9 ? 'bad' : 'brand', w: 2.4 });
          out.push({ seg: [[0, 0], [1, 0]], c: 'faint', w: 1.2, dash: true }, { seg: [[1, 0], [1, 1]], c: 'faint', w: 1.2, dash: true }, { seg: [[1, 1], [0, 1]], c: 'faint', w: 1.2, dash: true }, { seg: [[0, 1], [0, 0]], c: 'faint', w: 1.2, dash: true });
          out.push({ pt: [2, 1], c: 'warn', label: '(2, 1)', pos: 'se' }, { pt: [p, 2], c: 'good', label: `(${p}, 2)`, pos: p < 0.5 ? 'nw' : 'ne' }); return out; },
        info: p => { const det = 4 - p; return `ad − bc = 2 × 2 − ${p} × 1 = <b>${r2(det)}</b> → 넓이 ${r2(Math.abs(det))}배${Math.abs(det) < 1e-9 ? ' — 납작! 역행렬 없음' : (det < 0 ? ' (뒤집힘)' : '')}`; },
        caption: '점선 정사각형(넓이 1)이 두 열이 만드는 평행사변형으로 간다. b = 4에서 납작해진다.'
      }
    }
  ],
  insight: '행렬은 수의 표다. 연립방정식은 계수 행렬로 Ax = b가 되고, 역행렬 A⁻¹ = (1/(ad − bc))(d −b / −c a)로 x = A⁻¹b를 구한다. 2 × 2 행렬은 평면의 점을 옮기는 변환이며, 두 열은 (1, 0)과 (0, 1)이 가는 곳이다. 행렬 곱셈은 변환을 이어 하는 것이라 순서를 바꾸면 결과가 달라질 수 있다(AB ≠ BA). 행렬식 ad − bc는 넓이의 배율이고, 0이면 되돌릴 수 없어 역행렬이 없다.',

  examples: [
    {
      tag: '역행렬', title: '연립방정식 한 번에 풀기',
      problem: '2x + 3y = 8, x − y = −1을 역행렬로 풀어라.',
      steps: [
        { text: 'A = (2 3 / 1 −1), ad − bc = −2 − 3 = −5.' },
        { text: 'A⁻¹ = (1/−5)(−1 −3 / −1 2) = (0.2 0.6 / 0.2 −0.4).' },
        { text: 'A⁻¹(8, −1) = (1.6 − 0.6, 1.6 + 0.4) = (1, 2).' }
      ],
      answer: 'x = 1, y = 2',
      tip: '오른쪽 b만 바뀌는 문제가 여러 개라면 A⁻¹을 한 번 구해 두고 곱하기만 하면 된다.'
    },
    {
      tag: '회전', title: '60° 돌리기',
      problem: '점 (2, 0)과 (0, 2)를 원점 중심으로 60° 회전한 점을 구하라.',
      steps: [
        { text: 'R₆₀ = (1/2 −√3/2 / √3/2 1/2).' },
        { text: 'R₆₀(2, 0) = (1, √3).' },
        { text: 'R₆₀(0, 2) = (−√3, 1).' }
      ],
      answer: '(1, √3), (−√3, 1)',
      tip: '60°를 두 번 하면 R₆₀R₆₀ = R₁₂₀. 회전끼리는 곱해도 각이 더해질 뿐이라 순서가 상관없다.'
    },
    {
      tag: '순서', title: 'AB와 BA 비교',
      problem: 'A = (1 1 / 0 1), B = (1 0 / 1 1)일 때 AB와 BA를 구하라.',
      steps: [
        { text: 'AB = (1·1 + 1·1  1·0 + 1·1 / 0·1 + 1·1  0·0 + 1·1) = (2 1 / 1 1).' },
        { text: 'BA = (1·1 + 0·0  1·1 + 0·1 / 1·1 + 1·0  1·1 + 1·1) = (1 1 / 1 2).' },
        { text: 'AB ≠ BA. 하지만 둘 다 행렬식은 1이다(넓이를 바꾸지 않는 "밀기" 두 번).' }
      ],
      answer: 'AB = (2 1 / 1 1), BA = (1 1 / 1 2)',
      tip: 'det(AB) = det A × det B는 순서와 상관없이 늘 성립한다.'
    },
    {
      tag: '경제', title: '두 산업의 생산량 (레온티예프)',
      problem: '농업 1원어치 생산에 농산물 0.2원·공산품 0.4원, 공업 1원어치에 농산물 0.3원·공산품 0.1원이 든다. 소비자에게 농산물 60억, 공산품 30억 원어치를 팔려면 각각 얼마나 생산해야 하는가?',
      steps: [
        { text: 'x = 0.2x + 0.3y + 60, y = 0.4x + 0.1y + 30 → (0.8 −0.3 / −0.4 0.9)(x, y) = (60, 30).' },
        { text: '행렬식 0.72 − 0.12 = 0.6. 역행렬 = (1/0.6)(0.9 0.3 / 0.4 0.8).' },
        { text: '(x, y) = (1/0.6)(54 + 9, 24 + 24) = (105, 80).' }
      ],
      answer: '농업 105억, 공업 80억 원',
      tip: '확인: 105 − 21 − 24 = 60, 80 − 42 − 8 = 30. 서로 원료를 대 주므로 팔 양보다 더 만들어야 한다.'
    }
  ],

  problems: [
    {
      level: 1, step: 1, unit: '', answer: 7, tol: 0.01,
      gen: R => { const a = R.int(-5, 9), b = R.int(-5, 9); return { text: `A의 (1, 2) 성분이 ${a}, B의 (1, 2) 성분이 ${b}일 때 A + B의 (1, 2) 성분은?`, answer: a + b, hints: ['덧셈은 같은 자리끼리', `${a} + (${b})`, '크기가 같은 행렬끼리만 더한다'], solution: `${a + b}` }; },
      text: 'A의 (1, 2) 성분이 3, B의 (1, 2) 성분이 4일 때 A + B의 (1, 2) 성분은?',
      hints: ['덧셈은 같은 자리끼리', '3 + 4', '크기가 같은 행렬끼리만 더한다'],
      solution: '7'
    },
    {
      level: 2, step: 3, unit: '', answer: 19, tol: 0.01,
      gen: R => { const a = R.int(-3, 5), b = R.int(-3, 5), p = R.int(-3, 6), r = R.int(-3, 6); return { text: `A = (${a} ${b} / 1 2), B = (${p} 0 / ${r} 1)일 때 AB의 (1, 1) 성분은?`, answer: a * p + b * r, hints: ['A의 1행 × B의 1열', `${a} × ${p} + ${b} × ${r}`, '짝지어 곱해 더한다'], solution: `${a * p + b * r}` }; },
      text: 'A = (1 2 / 1 2), B = (5 0 / 7 1)일 때 AB의 (1, 1) 성분은?',
      hints: ['A의 1행 × B의 1열', '1 × 5 + 2 × 7', '짝지어 곱해 더한다'],
      solution: '19'
    },
    {
      level: 1, step: 4, unit: '', answer: 10, tol: 0.01,
      gen: R => { const a = R.int(-4, 6), b = R.int(-4, 6), c = R.int(-4, 6), d = R.int(-4, 6); return { text: `(${a} ${b} / ${c} ${d})의 행렬식 ad − bc는?`, answer: a * d - b * c, hints: ['ad − bc', `${a} × ${d} − ${b} × ${c}`, `${a * d} − (${b * c})`], solution: `${a * d - b * c}` }; },
      text: '(3 1 / 2 4)의 행렬식 ad − bc는?',
      hints: ['ad − bc', '3 × 4 − 1 × 2', '12 − 2'],
      solution: '10'
    },
    {
      level: 2, step: 4, unit: '', tol: 0, choices: ['역행렬이 없다', '역행렬은 단위행렬이다', '역행렬은 자기 자신이다', '역행렬의 성분이 모두 0이다'], answer: 0,
      text: '(2 4 / 1 2)에 대해 옳은 것은?',
      hints: ['ad − bc를 계산', '2 × 2 − 4 × 1', '0이면?'],
      solution: 'ad − bc = 0 → 역행렬이 없다 (두 열 (2, 1), (4, 2)가 한 직선 위)'
    },
    {
      level: 2, step: 2, unit: '', answer: -1, tol: 0.01,
      gen: R => { const a = R.int(-5, 6), b = R.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]); return { text: `점 (${a}, ${b})에 회전 행렬 (0 −1 / 1 0)을 곱한 점의 x좌표는?`, answer: -b, hints: ['(0 −1 / 1 0)은 90° 회전', '(x, y) → (−y, x)', `x좌표 = −(${b})`], solution: `${-b}` }; },
      text: '점 (3, 1)에 회전 행렬 (0 −1 / 1 0)을 곱한 점의 x좌표는?',
      hints: ['(0 −1 / 1 0)은 90° 회전', '(x, y) → (−y, x)', 'x좌표 = −(1)'],
      solution: '-1'
    },
    {
      level: 3, step: 4, unit: '', answer: 1, tol: 0.01,
      gen: R => { let a, b, c, d; const nz = [-3, -2, -1, 1, 2, 3, 4]; do { a = R.int(1, 5); b = R.pick(nz); c = R.pick(nz); d = R.int(1, 5); } while (a * d - b * c === 0); const x = R.int(-4, 5), y = R.int(-4, 5); const co = v => v === 1 ? '' : v === -1 ? '−' : String(v).replace('-', '−'); return { text: `${co(a)}x ${b < 0 ? '−' : '+'} ${co(Math.abs(b))}y = ${a * x + b * y}, ${co(c)}x + ${co(d)}y = ${c * x + d * y}의 해 x는?`, answer: x, hints: [`ad − bc = ${a * d - b * c}`, `x = (d·p − b·q) ÷ (ad − bc)`, `(${d} × ${a * x + b * y} − ${b} × ${c * x + d * y}) ÷ ${a * d - b * c}`], solution: `${x}` }; },
      text: '2x + 3y = 8, x − y = −1의 해 x는?',
      hints: ['ad − bc = −5', 'x = (d·p − b·q) ÷ (ad − bc)', '(−1 × 8 − 3 × (−1)) ÷ (−5)'],
      solution: '1'
    },
    {
      level: 2, step: 4, unit: 'cm²', answer: 40, tol: 0.01,
      gen: R => { const S = R.int(2, 9), a = R.int(1, 5), b = R.int(0, 3), c = R.int(0, 3), d = R.int(1, 5); const k = Math.abs(a * d - b * c); return { text: `넓이 ${S} cm²인 도형을 행렬 (${a} ${b} / ${c} ${d})로 변환하면 넓이는 몇 cm²인가?`, answer: S * k, hints: ['넓이 배율 = |ad − bc|', `|${a * d} − ${b * c}| = ${k}`, `${S} × ${k}`], solution: `${S * k} cm²` }; },
      text: '넓이 5 cm²인 도형을 행렬 (3 1 / 1 3)으로 변환하면 넓이는 몇 cm²인가?',
      hints: ['넓이 배율 = |ad − bc|', '|9 − 1| = 8', '5 × 8'],
      solution: '40 cm²'
    },
    {
      level: 2, step: 3, unit: '', tol: 0, choices: ['일반적으로 같지 않다', '항상 같다', '항상 BA = −AB', '항상 0이다'], answer: 0,
      text: '2 × 2 행렬 A, B에 대해 AB와 BA는?',
      hints: ['곱셈 = 이어 하기', '돌리고 늘이기 vs 늘이고 돌리기', '예제 3'],
      solution: '일반적으로 같지 않다 (교환법칙이 성립하지 않음)'
    },
    {
      level: 3, step: 3, unit: '', answer: 15, tol: 0.01,
      gen: R => { const k = R.int(2, 6), n = R.int(2, 9); return { text: `A = (1 ${k} / 0 1)일 때 A^${n}의 (1, 2) 성분은?`, answer: n * k, hints: [`A² = (1 ${2 * k} / 0 1)`, '곱할 때마다 오른쪽 위에 k가 더해진다', `${n} × ${k}`], solution: `${n * k}` }; },
      text: 'A = (1 3 / 0 1)일 때 A⁵의 (1, 2) 성분은?',
      hints: ['A² = (1 6 / 0 1)', '곱할 때마다 오른쪽 위에 k가 더해진다', '5 × 3'],
      solution: '15'
    },
    {
      level: 4, step: 3, unit: '', answer: 14, tol: 0.01,
      passage: '평행이동 (x, y) → (x + a, y + b)는 2 × 2 행렬로 쓸 수 없다. 그래서 그래픽에서는 점을 (x, y, 1)로 쓰고 3 × 3 행렬 T = (1 0 a / 0 1 b / 0 0 1)을 곱한다. 그러면 T(x, y, 1) = (x + a, y + b, 1). 확대는 S = (k 0 0 / 0 k 0 / 0 0 1). "평행이동한 뒤 확대"는 S × T 하나로 미리 합쳐 둘 수 있다.',
      gen: R => { const x = R.int(-3, 5), a = R.int(1, 6), k = R.int(2, 4); return { text: `점 (${x}, 1)을 x축 방향으로 ${a}만큼 평행이동한 뒤 원점 기준 ${k}배 확대하면(S × T) x좌표는?`, answer: k * (x + a), hints: [`T: x → x + ${a} = ${x + a}`, `S: ${k}배`, `${k} × ${x + a}`], solution: `${k * (x + a)}` }; },
      text: '점 (3, 1)을 x축 방향으로 4만큼 평행이동한 뒤 원점 기준 2배 확대하면(S × T) x좌표는?',
      hints: ['T: x → x + 4 = 7', 'S: 2배', '2 × 7'],
      solution: '14'
    }
  ],

  application: {
    title: '구독 서비스의 장기 점유율',
    sim: 'plot',
    story: '두 동영상 구독 서비스 A와 B만 있는 시장. 매달 A 가입자 중 r%는 남고 나머지는 B로 옮긴다. B 가입자는 90%가 남고 10%가 A로 온다. 점유율 (a, b)는 매달 행렬 P = (r 0.1 / 1 − r 0.9)를 곱해 바뀐다. 오래 지나면 Pv = v인 안정 점유율에 다가가는데, 그 A의 몫은 0.1 ÷ (1.1 − r)이다. A가 장기 점유율 40% 이상을 원한다. 하지만 혜택을 늘려 유지율 r을 92%보다 높이면 적자가 난다. r을 얼마로 해야 할까?',
    tex: 'P = \\begin{pmatrix} r & 0.1 \\\\ 1 - r & 0.9 \\end{pmatrix}, \\quad P\\mathbf{v} = \\mathbf{v} \\;\\Rightarrow\\; a = \\frac{0.1}{1.1 - r}',
    assumption: '다른 서비스로 빠지거나 새로 가입하는 사람은 없고, 옮기는 비율은 매달 같다고 가정했다.',
    plot: {
      label: 'A의 유지율 r', unit: '%', min: 70, max: 98, step: 1, def: 80,
      xTicks: [70, 77, 84, 91, 98], xFmt: t => t + '%', yMax: 100, yLabel: 'A의 장기 점유율 (%)',
      f: t => share(t),
      good: t => share(t) >= 40 - 1e-9 && t <= 92,
      lines: [{ y: 40, label: '40%' }],
      result: t => { const a = share(t); return { info: `P = (${r2(t / 100)} 0.1 / ${r2(1 - t / 100)} 0.9) → 장기 점유율 A <b>${r2(a)}%</b>, B ${r2(100 - a)}%`, text: a < 40 - 1e-9 ? '점유율 목표에 못 미친다' : (t > 92 ? '점유율은 좋지만 혜택 비용으로 적자' : '목표 달성, 예산 안!'), ok: a >= 40 - 1e-9 && t <= 92 }; }
    },
    problem: {
      unit: '%', answer: 50, tol: 0.01, step: 1, needs: ['sn'],
      gen: R => { const [a, b, s] = R.pick([[90, 10, 50], [80, 20, 50], [70, 10, 25], [85, 5, 25], [60, 10, 20], [95, 15, 75], [90, 30, 75], [80, 5, 20]]); return { text: `매달 A 가입자의 ${a}%가 남고, B 가입자의 ${b}%가 A로 온다. 장기적으로 A의 점유율은 몇 %인가?`, answer: s, hints: [`안정 상태: A에서 나가는 양 = 들어오는 양`, `${100 - a}% × a = ${b}% × (1 − a)`, `a = ${b} ÷ (${b} + ${100 - a})`], solution: `${s}%` }; },
      text: '매달 A 가입자의 90%가 남고, B 가입자의 10%가 A로 온다. 장기적으로 A의 점유율은 몇 %인가?',
      hints: ['안정 상태: A에서 나가는 양 = 들어오는 양', '10% × a = 10% × (1 − a)', 'a = 10 ÷ (10 + 10)'],
      solution: '50%'
    },
    cases: [
      { title: '3D 그래픽 · 게임', body: '캐릭터의 모든 꼭짓점에 "모델 → 세상 → 카메라 → 화면" 행렬을 곱한다. 네 행렬을 미리 곱해 하나로 만들어 두면 점마다 곱셈 한 번이면 된다.' },
      { title: '인공지능', body: '신경망의 한 층은 "입력 벡터에 가중치 행렬을 곱하고 더한 뒤 함수를 씌우는 것"이다. 수십억 개의 가중치를 학습한다는 것은 거대한 행렬의 성분을 고친다는 뜻이다.' },
      { title: '구조 해석 · 전기 회로', body: '다리나 건물의 기둥마다 힘의 평형식을, 회로의 마디마다 전류 법칙을 세우면 미지수 수천 개의 연립방정식 Ax = b가 된다. 컴퓨터가 행렬로 한 번에 푼다.' }
    ],
    conclusion: '0.1 ÷ (1.1 − r) ≥ 0.4 → 1.1 − r ≤ 0.25 → r ≥ 0.85. 예산 조건 r ≤ 0.92와 합치면 85%~92%다. r = 85%면 장기 점유율 딱 40%, r = 92%면 약 55.6%. 처음 점유율이 몇이든 행렬을 거듭 곱하면 같은 안정 점유율로 다가간다 — 이 "곱해도 변하지 않는 벡터"가 대학에서 배우는 고유벡터다.'
  },

  next: [
    { level: '대학', title: '고유값과 고유벡터', why: 'Av = λv — 행렬을 곱해도 방향이 그대로인 벡터.' },
    { level: '대학', title: '다변수 미적분', why: '여러 변수 함수의 미분(야코비 행렬).' },
    { level: '대학원', title: '푸리에 변환', why: '이산 푸리에 변환도 하나의 행렬 곱셈이다.' }
  ]
  };
})();
