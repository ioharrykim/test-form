# 랜딩페이지 문의 폼 MVP

Next.js App Router로 만든 최소 문의 접수 흐름입니다.

- `/`: 문의 폼
- `/api/leads`: Supabase 저장 후 Google Sheets Web App으로 POST
- `/admin`: `.env`의 `ADMIN_PASSWORD` 기반 관리자 화면

## 1. 설치

```bash
npm install
npm run dev
```

## 2. 환경변수

`.env.local.example`을 복사해서 `.env.local`을 만듭니다.

```env
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_SHEETS_WEBHOOK_URL=
ADMIN_PASSWORD=
```

`SUPABASE_SERVICE_ROLE_KEY`는 서버 코드에서만 사용합니다. 클라이언트 컴포넌트에서는 import하지 않습니다.

## 3. Supabase 테이블

Supabase SQL Editor에서 `supabase/schema.sql` 내용을 실행합니다.

이 MVP는 브라우저가 Supabase에 직접 쓰지 않고 `/api/leads` 서버 라우트를 거칩니다. 그래서 `leads` 테이블은 RLS를 켜고 공개 policy를 만들지 않습니다.

## 4. Google Sheets

1. Google Sheets에서 `Extensions > Apps Script`를 엽니다.
2. `google-apps-script/Code.gs` 내용을 붙여넣습니다.
3. `Deploy > New deployment > Web app`으로 배포합니다.
4. 실행 권한은 본인, 접근 권한은 필요에 맞게 설정합니다.
5. Web App URL을 `.env.local`의 `GOOGLE_SHEETS_WEBHOOK_URL`에 넣습니다.

Sheets 전송이 실패해도 Supabase 저장이 성공하면 사용자 제출은 성공 처리됩니다. 실패 내용은 서버 콘솔에 warning으로 남습니다.

## 5. 관리자 화면

`.env.local`의 `ADMIN_PASSWORD` 값을 설정한 뒤 `/admin`으로 접속합니다.

로그인은 Supabase Auth가 아니라 HTTP-only 쿠키 기반의 아주 단순한 MVP 세션입니다. 운영용으로 확장할 때는 Supabase Auth, 접근 로그, 권한 관리, 상태 변경 기능을 추가하는 식으로 키우면 됩니다.
