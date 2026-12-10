# 셀프 마케팅 도우미 — 앞문 (marketing.gaonnarae.com)

1인 사업자·자영업을 위한 실전 마케팅 도구의 **공개 껍데기**입니다.
화면 조각(로드맵·채점·프롬프트 40선·초안·검수)은 모두 서울 서버
(`https://tygoqtirwodclwdnyfaw.supabase.co/functions/v1/marketing`)가 만들어 내려 줍니다.
이 저장소에는 그리기만 하는 `index.html`·`style.css`·`app.js` 세 개만 있습니다.

- 주소: https://marketing.gaonnarae.com (HTTPS 강제)
- 서버: 서울 리전 Edge Function `marketing` (비밀키·저장 없음)
- 원본·검증 자료: `work/marketing-all/` (비공개 작업 폴더)

`index.html` 의 `window.MARKETING_CFG.url` 이 서울 함수를 가리킵니다.

## 고칠 때

원본(`work/marketing-all/`)을 고친 뒤 배포본을 다시 만들어 올립니다.

```bash
cd work/marketing-all && python3 _build/make_web.py
cd ../marketing-web && git add -A && git commit -m "앞문 갱신" && git push
```

`make_web.py` 가 세 파일을 복사하면서 함수 주소 한 줄만 서울 주소로 바꿔 줍니다.
`_tests/`·`screenshots/` 같은 검증 자료와 프롬프트 원문은 여기 올리지 않습니다.

## 설정

- GitHub Pages: `main` 브랜치 / 루트
- `CNAME`: `marketing.gaonnarae.com` — 가비아 DNS 에 `CNAME marketing → mujusang.github.io.`
