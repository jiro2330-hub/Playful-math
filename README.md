# 수학놀이

공식이 어떻게 태어났는지 따라가며 유도하고, 문제를 풀고, 세상에 어떻게 쓰이는지 배우는 수학·통계·물리 학습 앱(PWA)입니다.
설치 없이 브라우저에서 열리고, 홈 화면에 추가하면 앱처럼 오프라인으로도 쓸 수 있습니다.

## 폴더 구조

| 경로 | 내용 |
|---|---|
| `index.html` | 첫 화면 |
| `js/app.js` | 앱 본체(화면, 그래프, 손그림 SVG) |
| `css/style.css` | 디자인 |
| `content/` | 단원 내용(초등·중등·고등, `catalog.js`는 단원 목록과 계보 지도) |
| `lib/katex/` | 수식 표시 라이브러리 |
| `icons/`, `manifest.webmanifest`, `sw.js` | 홈 화면 앱·오프라인 실행 |
| `tools/` | 검사·배포 도구(배포되지 않음) |

## 배포 (GitHub Pages)

`main` 브랜치에 올리면 `.github/workflows/deploy-pages.yml`이 자동으로

1. 단원 검사(`tools/validate-units.js`, `tools/gencheck.js`) — 오류가 있으면 배포 중단
2. `sw.js` 캐시 버전 갱신(`tools/stamp-sw.js`) — 사용자 기기에 새 버전이 내려가도록
3. `tools/`, `README.md` 등을 뺀 앱 파일만 GitHub Pages에 배포

주소: `https://<GitHub 아이디>.github.io/<저장소 이름>/`

## 내 컴퓨터에서 확인하기

서비스 워커 때문에 `index.html`을 더블클릭하면 일부 기능이 안 됩니다. 간단한 서버로 여세요.

```
python -m http.server 8000
```

브라우저에서 `http://localhost:8000` 을 엽니다.

## 그림과 사진

- 단원 안의 그림은 모두 직접 그린 SVG입니다.
- 역사 인물 초상은 저작권이 끝난 옛 그림을 위키미디어 공용에서 불러오며, 카드에 출처를 표시합니다.
