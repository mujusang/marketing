# 마케팅 지니 — 1차 시안 (앞문)

1인 사업자·자영업을 위한 실전 마케팅 도구입니다.
**1단계 전체 지도 → 2단계 소재 발굴·생활 자동화 → (연결고리 1 안전벨트) → 3단계 피드백 → (연결고리 2 유입 길목) → 4단계 수익화** 흐름으로 완결됩니다.
화면은 모두 서울 서버(`marketing`)가 만들어 내려 주고, 앞문은 그리기만 합니다.

```
work/marketing-all/                        ← 앞문 (이 폴더) — 껍데기만
  index.html  style.css  app.js            화면 틀·스타일·탭과 통신
  _tests/dev_server.mjs                    로컬 검증 서버 (실제 server.mjs 를 그대로 씀)
  _tests/browser_check.py                  PC 1280 · 모바일 390 검증 100항목 + 스크린샷 (로컬)
  _tests/browser_check_live.py             같은 100항목을 배포 주소로 (라이브, 프로 코드 3항목은 로컬만)
  _tests/book_links_check.py               추천 도서 6권 링크·판매상태 확인
  _tests/deno_check.sh                     Deno 로 함수 자체를 띄워 16항목 확인
  _build/make_web.py                       배포본(work/marketing-web) 만들기
  screenshots/                             검증 스크린샷 (pc-*, mobile-*, live/)
work/marketing-web/                        ← 공개 저장소 mujusang/marketing 의 체크아웃
work/supabase/functions/marketing/         ← 주방 (서울 Edge Function)
  index.ts                                 Deno 진입점 · CORS · 호출 제한 · 등급 판단
  server.mjs                               화면 조각 렌더러
  core.mjs                                 로드맵·공식·채널·채점·생성·검수·멀티유즈·리뉴얼
  pillars.mjs                              9대 기둥 · 4단계 흐름 · 소재 7원천 · 생활 자동화 · 길목 · 수익화
  prompts40.mjs                            지시문 40선 원문 (서버에만)
  _src/prompts_raw.json                    원문 추출본 (전자책 → prompts40.mjs 생성용, 공개 금지)
  pass.mjs                                 프로 체험 토큰 (HMAC-SHA256 서명·확인)
```

## 화면 구조

### 기초편 (무료)

| 탭 | 내용 | 모드 |
|---|---|---|
| 1단계 지도 | 4단계+2 연결고리 흐름 · 9대 기둥(포지셔닝·20/80 포함) | `flow`, `pillars` |
| 6일 로드맵 | 6일 운영체계 · AI 3종 분업 · 카드마다 어느 기둥인지 표시 | `roadmap`, `ai` |
| 채널별 역할 | 8채널 역할표 | `channels` |
| 2단계 소재 발굴 | 소재 일곱 원천 + 업종·상황 입력 → 소재 7개 | `sources`, `discoverForm`, `discover` |
| 생활 자동화 | 가용 시간·보유 도구 → 실천 루틴 + 1→8 분배표 + 복사용 지시문 | `automationForm`, `automation` |
| 안전벨트 (연결고리 1) | 3초 공식(AIDMA·4공식·썸네일) + 저품질 6규칙 + 과장·체험단·링크 + (선택) 심의 업종 | `safety`, `hooks`, `thumb` |
| 진단 · 프롬프트 | 1분 자가진단(12문항) → 점수·유형·처방 + 기초 프롬프트 5개 | `checkForm`, `checkGrade`, `basics` |

### 심화편 (프로) — 잠금

무료 사용자가 `심화편` 탭을 누르면 **도구가 바로 열리지 않습니다.** 앞문(`app.js`)이 잠금 화면(`.gate-card`)을 먼저 그립니다.

| 탭 | 내용 | 모드 |
|---|---|---|
| 초안 생성기 | 업종·소재 → 후킹 + 채널별 초안 6종 | `genForm`, `generate` |
| 지시문 40선 | 여섯 영역 40개, 대괄호 칸 채우는 실행기 | `promptList`, `prompt` |
| 3단계 피드백 | 성과 리뉴얼 4걸음 + 원소스 멀티유즈 1→8 주간 루틴 | `renew`, `multi` |
| 유입 길목 (연결고리 2) | 3초 전환 동선 5칸 + 체크 10개 + 흔한 구멍 5 | `funnel` |
| 수익화 세팅 | 유입→신뢰→상품→결제 4단 · 가격 3층 · 안내 문구 · 재방문 장치 | `money` |
| 심의 검수 | 위험 표현 검수(과장·체험단·링크·개인정보 + 심의 업종) | `auditForm`, `audit` |

## 업종

`local` 동네 가게·서비스(카페·베이커리·공방) · `studio` 뷰티·운동 스튜디오 ·
`commerce` 온라인 쇼핑몰 · `edu` 1인 강사·컨설턴트 · `medical` 병의원·전문직(심의 적용·선택).

기본값과 모든 예시 문구는 **일반 자영업(카페·베이커리·공방·스튜디오·온라인 판매·강사)** 기준입니다.
`medical` 은 목록의 마지막 선택지이고, 고를 때만 의료법 제56조 기준이 검수에 함께 켜집니다.

## 원칙

- **앞문에는 프롬프트 원문도, 채점 기준도, 검수 규칙도 없습니다.** `app.js` 는 화면 이름(`mode`)과
  입력만 보내고 돌려받은 HTML 조각을 그립니다.
- **저장하지 않습니다.** 업종·소재·검수할 글은 화면을 그리는 데만 쓰고 응답 뒤에 남기지 않습니다.
- **비밀 키를 쓰지 않습니다.** Supabase anon/service_role 키 없이, `pass.mjs` 의 열쇠 하나로 체험 토큰만 서명합니다.
- 심화편 잠금은 **서버가 정합니다.** 브라우저가 무엇을 보내든 토큰이 없으면 맛보기(demo)입니다.

## 등급(기초편 무료 / 프로)

| | 기초편(무료) | 프로 |
|---|---|---|
| 들어가는 길 | 첫 화면 기본 | `프로 체험 10분` 또는 `프로 코드` |
| 생활 자동화 | 루틴 앞 3단계 · 지시문 1개 | 루틴 전체 · 고른 도구의 지시문 전부 |
| 초안 생성기 | 잠금 | 후킹 3안 + 가치입증 1안 · 초안 전체 |
| 지시문 40선 | 잠금 | 40개 |
| 검수·길목·수익화·피드백 | 잠금 | 전부 |

- 첫 접속은 **언제나 `기초편`**(`state.lv='basic'`). `#pro/…` 주소로 들어와도 토큰이 없으면 기초편으로 돌려보냅니다(`startFromUrl`).
- 잠금 화면: `#gateTrial`(프로 체험 10분) · `#gateCode`(프로 코드) · `#gateBack`(기초편으로).
- `POST {mode:'unlock', op:'demo'}` → 10분짜리 서명 토큰.
- `POST {mode:'unlock', op:'code', code:'…'}` → 함수 환경변수 **`MARKETING_PRO_CODES`**(쉼표 구분)와 맞으면 토큰 발급(기본 30일, `MARKETING_PRO_DAYS`로 조정). 설정 전에는 `pro_code_not_set`.
  ```bash
  cd work/supabase && npx -y supabase secrets set --project-ref tygoqtirwodclwdnyfaw MARKETING_PRO_CODES=코드1,코드2
  ```
- 토큰은 `sessionStorage` 에만 두고, 만료되면 화면이 스스로 다시 잠깁니다(잠금 화면에 '체험 10분이 끝나 다시 잠겼습니다').

## 화면 아래 「함께 보기 · 추천 도구」

`index.html` 의 `.along` 섹션(뷰 바깥, 푸터 위)에 5개 링크를 둡니다. 본문 예시에는 쓰지 않습니다.

| 이름 | 주소 |
|---|---|
| 사주도사 (무료 만세력) | https://mujusang.github.io/saju/?utm_source=marketing |
| 『AI 에이전트로 마케팅 최적화』 (크몽 29,000원) | https://kmong.com/gig/881705 |
| 『한 장 공부법』 (크몽 17,000원) | https://kmong.com/gig/879548 |
| 가온자리TV (유튜브) | https://www.youtube.com/@gaonjari_omc |
| 네이버 블로그 | https://blog.naver.com/pkwing |

사주도사 링크에는 `?utm_source=marketing` 이 붙어 있습니다(301로 `saju.gaonnarae.com` 으로 넘어가며 쿼리는 유지).

## 화면 아래 「실전 마케팅·설득 필독 도서」

`index.html` 의 `.books` 섹션(뷰 바깥, `함께 보기` 위)에 6권을 두었습니다. 카드는 제목·한 줄 이유·판본 표시뿐이고,
누르면 그 책의 판매처 상품 페이지가 새 창으로 열립니다.

| # | 책 | 상품 ID | 판본 |
|---|---|---|---|
| 01 | 핑크펭귄 | `S000221505591` | 개정판(10주년 기념) |
| 02 | 스틱! | `S000200037580` | 15주년 기념판 |
| 03 | 설득의 심리학 1 | `S000201525819` | 20주년 기념 개정증보판 |
| 04 | 클루지 | `S000202316205` | 개정판 |
| 05 | 뇌, 욕망의 비밀을 풀다 | `S000001813670` | 단행본 |
| 06 | 아주 작은 습관의 힘 | `S000001813652` | 50만 부 기념 스페셜 에디션 |

링크는 모두 `product.kyobobook.co.kr/detail/<상품 ID>` 입니다. 카드에는 저자·출판사·특정인·업체 이름을 쓰지 않았고,
판매처 이름 대신 `↗` 만 두었습니다. 쿠팡 링크는 넣지 않았습니다.

## 로컬에서 보기 · 검증

```bash
cd work/marketing-all
node _tests/dev_server.mjs 8791        # http://127.0.0.1:8791/
python3 _tests/browser_check.py        # PC 1280 · 모바일 390, 100항목 + 콘솔 오류 0건
python3 _tests/book_links_check.py     # 추천 도서 6권 — 상품 페이지 200 + 제목·판매상태·재고
bash _tests/deno_check.sh              # Deno 로 index.ts 를 띄워 16항목 (포트 8000)
```

`browser_check.py` 에 배포 주소를 넘기면 라이브 모드로 돕니다(스크린샷은 `screenshots/live/`).
로컬 모드는 `MARKETING_PRO_CODES=GAON-TEST-2026` 로 프로 코드 길까지 확인합니다.
한 IP 1분 90회 제한이 있어 연달아 돌리면 429 가 섞입니다 — 라이브 검증은 1분 이상 띄우고 돌립니다.

`dev_server.mjs` 는 정적 파일을 서빙하면서 `/functions/v1/marketing` 요청을 **서울에 올릴
`server.mjs`·`core.mjs`·`pillars.mjs`·`pass.mjs` 그대로** 처리합니다.

## 배포 완료 (2026-12-10)

| 항목 | 값 |
|---|---|
| **라이브 주소** | **https://marketing.gaonnarae.com** (HTTPS 강제) |
| 서울 함수 | `https://tygoqtirwodclwdnyfaw.supabase.co/functions/v1/marketing` |
| 앞문 저장소 | `mujusang/marketing` (공개 · GitHub Pages `main` / 루트) |
| 저장소에 올린 파일 | `index.html` · `style.css` · `app.js` · `CNAME` · `.nojekyll` · `README.md` |
| DNS | 가비아 `CNAME marketing → mujusang.github.io.` (TTL 600, 12-10 12:51 등록) |
| 인증서 | Let's Encrypt `CN=marketing.gaonnarae.com` (2026-12-10 ~ 2027-03-10) |
| 검증 | 라이브 URL에서 PC 1280 · 모바일 390 **97/97 통과, 콘솔 오류 0 · 경고 0** (로컬은 프로 코드 길까지 100/100) |

### 2026-12-10 수정 (배포됨)

1. **첫 화면은 언제나 기초편(무료)** — `#pro/…` 해시로 들어와도 토큰이 없으면 기초편으로 돌리고 주소의 해시를 지웁니다. (`startFromUrl`)
2. **심화편 잠금 게이트** — 무료 사용자가 심화편을 열면 도구 대신 `.gate-card`(🔒 안내 + `프로 체험 10분 시작` + `프로 코드`)가 뜹니다. 체험·코드 없이는 초안 생성기·지시문 40선 등이 열리지 않습니다.
3. **지니 램프 아이콘** — 머리 `商` 한자를 금색 타일 위 램프·별빛 인라인 SVG 로 바꾸고 `favicon.svg` 를 새로 두었습니다.
4. **'처방' 문구 정리** — 앞문(`점수보다 처방`→`점수보다 실행 전략`, `처방을 고르는 중`→`전략을 짜는 중`)과 서울 함수(`이번 주 처방`→`이번 주 실행 전략`, `처방의 기준`→`전략의 기준`)까지 바꿔 재배포했습니다.
5. **화면 아래 「함께 보기 · 추천 도구」** 5개 링크 추가.
6. **화면 아래 「실전 마케팅·설득 필독 도서」** 6권 추가(교보문고 상품 링크, 새 창).
7. **사주도사 링크에 `?utm_source=marketing`** 추가.

```bash
# 1) 주방(서울 Edge Function)
cd work/supabase && python3 _build/deploy_function.py marketing

# 2) 앞문(배포본 만들기 → push)
cd work/marketing-all && python3 _build/make_web.py
cd ../marketing-web && git add -A && git commit -m "앞문 갱신" && git push

# 3) 라이브 검증 (스크린샷은 screenshots/live/)
cd /workspace/work/marketing-all && python3 _tests/browser_check_live.py https://marketing.gaonnarae.com/
```

- `_build/make_web.py` 가 세 파일을 `work/marketing-web/` 로 복사하면서 `window.MARKETING_CFG.url`
  한 줄만 서울 함수 주소로 바꿉니다(로컬 `dev_server.mjs` 검증은 지금처럼 상대 경로 그대로).
- **공개(정적 호스팅)에는 `index.html`·`style.css`·`app.js` 세 개만 올립니다.** `_tests/`·`screenshots/`는
  검증 자료라 올리지 않습니다. 프롬프트 원문 JSON은 서버 쪽 `functions/marketing/_src/` 에만 둡니다.
- CORS 허용: `marketing.gaonnarae.com` · `gaonnarae.com` · `www.gaonnarae.com` · `mujusang.github.io` · `http://localhost:*`.
  (`http://marketing.gaonnarae.com` 은 허용 목록에 없으므로 페이지는 반드시 HTTPS 로 엽니다.)
- 배포 뒤 확인: `curl -s <함수주소>` → `{ok:true, service:'marketing-all', ...}`.
- 배포 토큰 `SUPABASE_ACCESS_TOKEN_FUNCTIONS` 는 2026-12-11 만료 — 그 뒤에는 새로 만들어 `.env.local` 에.
- GitHub 연결(Pickle 앱)에는 저장소 생성·Pages API 권한이 없어, 저장소 만들기와 Pages 켜기는
  브라우저에서 원장님 GitHub 계정으로 했습니다. 이후 파일 갱신은 `git push` 만으로 됩니다.

## 남은 일 (2차)

1. **초안 생성기에 AI 연결** — 지금 `generate` 는 규칙 기반(업종 어휘 + 후킹 공식 + AIDMA 골격)입니다.
   `core.mjs` 의 `DRAFTERS` 옆에 서버에서만 AI 를 부르는 길을 하나 더 붙이면 같은 입력으로 더 자연스러운 초안이 나옵니다.
2. **로그인·결제** — Supabase Auth + `subscriptions` 표(이미 `schema.sql`)로 등급을 옮기고 세션에서 읽습니다.
3. 검수 규칙 확장 — 업종별(학원·부동산·금융) 규정 표 추가.
4. **서버 쪽 잠금** — 지금 잠금은 앞문(화면)에서 걸고, 함수는 토큰 없는 요청에도 맛보기(demo) 분량을 돌려줍니다.
   화면에서는 닿을 수 없지만 API 를 직접 부르면 심화편 맛보기가 나옵니다. 로그인·결제를 붙일 때 `index.ts` 에서
   pro 모드를 demo 등급에 막는 한 줄을 더하면 닫힙니다.
5. 지시문 40선 무료 공개 범위(영역마다 1개)를 다시 열지 여부는 원장님 결정 사항입니다.

## 내용 출처

- 마케팅 체계: 원장님이 검증해 온 운영 방식(6일 로드맵, AI 3종 분업, 3초 후킹, 썸네일 3레이어,
  채널 역할, 원소스 멀티유즈, 성과 리뉴얼, 20/80)을 일반 자영업 눈높이로 다시 썼습니다.
- 지시문 40선: 크몽 전자책 **『AI 에이전트로 마케팅 최적화 · 지시문 40선』(#881705)** 별책 원문을
  `prompts40.mjs` 로 옮겼습니다. 원문은 서버에만 있고, 열람 권한이 있는 만큼만 나갑니다.
- 개인정보·환자 기록·원내 처방·Supabase 키는 넣지 않았습니다.
