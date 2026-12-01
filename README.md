# 상훈 ♥ 가연 · 모바일 청첩장

2027년 5월 9일(일) 오후 12시 50분 · 로얄파크컨벤션

순수 HTML / CSS / JavaScript로 만든 모바일 청첩장입니다. 서버나 빌드 도구 없이
GitHub Pages, Cloudflare Pages, Netlify 같은 정적 호스팅에 올려서 사용할 수 있습니다.
방명록만 여러 사람이 함께 보려면 Supabase를 연결합니다. (연결하지 않으면 체험 모드)

---

## 1. 바로 미리보기

프로젝트 폴더에서 아래 명령을 실행합니다.

```powershell
python -m http.server 8000
```

브라우저에서 <http://localhost:8000> 을 엽니다.

> `index.html` 파일을 더블클릭해도 화면은 보이지만, 브라우저 보안 정책 때문에
> 클립보드 복사·방명록·음악 자동재생 등 일부 기능이 제대로 동작하지 않을 수 있습니다.
> 되도록 위처럼 로컬 서버로 확인해 주세요.

---

## 2. 들어 있는 기능

- 표지(히어로), 초대 글, 신랑·신부 소개와 전화/문자 버튼
- 갤러리 24장 · 처음에는 3×2(6장)만 보이고 **사진 더보기**로 전체 공개
- 사진 클릭 시 큰 이미지(라이트박스) · 화면에 보이는 6장이 아니라 **24장 전체**를 좌우로 넘길 수 있음
- 우측 상단 BGM 버튼(처음 켜짐, 모바일 자동재생이 막히면 안내 후 첫 터치에 재생)
- D-day, 2027년 5월 미니 달력, 5월 9일 하트 강조, **캘린더 저장**(ICS 다운로드)
- 오시는 길: 남영역·삼각지역·한강대로·이태원로를 표시한 약도, 주소 복사, 네이버 지도·티맵·카카오내비, 지하철/버스/주차/지방 안내
- 방명록: 로그인 없이 작성 · Supabase 연결 또는 브라우저 체험 모드
- 마음 전하실 곳: 신랑 측 3명 + 신부 측 3명 계좌, 계좌번호 복사
- 카카오톡·문자·링크 복사 공유
- 카카오톡 미리보기용 OG 메타, 파비콘, 애플 터치 아이콘
- 모바일 / 갤럭시 Z 폴드 펼친 화면 / 태블릿 / 데스크톱 반응형
- 스크롤 등장 애니메이션, `prefers-reduced-motion` 대응, 키보드 접근성

---

## 3. 파일 구조

```text
.
├─ index.html                  ← 화면 구조 · OG 메타
├─ README.md
├─ assets
│  ├─ css
│  │  └─ style.css             ← 디자인
│  ├─ js
│  │  ├─ config.js             ← ★ 내용 수정은 여기서 대부분 해결
│  │  └─ main.js               ← 동작
│  ├─ img
│  │  ├─ hero.svg              ← 모바일 표지(세로)
│  │  ├─ hero-wide.svg         ← 데스크톱 표지(가로)
│  │  ├─ map.png               ← 약도 (사용자 제공 지도)
│  │  ├─ favicon.svg
│  │  ├─ apple-touch-icon.png
│  │  ├─ og-cover.png          ← 카카오톡 미리보기 이미지 1200×630
│  │  └─ gallery/01.svg ~ 24.svg
│  └─ audio
│     ├─ bgm-placeholder.wav   ← 데모 음원(직접 만든 음악)
│     └─ bgm.mp3               ← ★ 직접 추가: 본인 음원을 이 이름으로 넣으면 자동 적용
└─ tools                       ← 제작용 스크립트(배포에는 없어도 됨)
```

---

## 4. 기본 정보 수정

`assets/js/config.js` 파일 하나에서 대부분의 내용을 바꿀 수 있습니다.

### 신랑 · 신부

```js
couple: {
  groom: {
    name: "상훈",             // 표지에 크게 나오는 이름
    fullName: "한상훈",       // 초대 글의 전체 이름
    phone: "010-xxxx-xxxx",   // 실제 번호로 교체
    parents: "한승완 · 임수현의 아들",
    father: { name: "한승완", phone: "010-xxxx-xxxx" },
    mother: { name: "임수현", phone: "010-xxxx-xxxx" },
  },
  bride: { ... },
}
```

> 이름을 바꾸면 `index.html`의 `<title>`, `og:title`, `twitter:title`,
> JSON-LD의 `organizer` 이름도 함께 바꿔 주세요. 카카오톡 미리보기는 서버가
> HTML을 읽어서 만드는 값이라, `config.js`만 바꿔서는 미리보기 제목이 바뀌지 않습니다.

### 예식 정보

```js
wedding: {
  dateISO: "2027-05-09T12:50:00+09:00", // ★ 시간을 바꾸면 여기도 함께
  displayDate: "2027. 05. 09 SUN",
  dateKorean: "2027년 5월 9일, 일요일",
  timeKorean: "오후 12시 50분",
  timeShort: "12:50",
  venue: "로얄파크컨벤션",
  hall: "",                             // 예: "파크홀" (모르면 비워두기)
  address: "서울특별시 용산구 이태원로 29",
  addressDetail: "전쟁기념관 내",
  phone: "02-793-2900",
  lat: 37.5369663,
  lng: 126.9754187,
}
```

- `dateISO`는 **대한민국 시간(+09:00)** 기준입니다. 시간을 바꾸면 D-day, 달력,
  캘린더 파일이 함께 바뀝니다.
- 예식장 주소·전화·주차 요금은 예식 전에 꼭 다시 확인해 주세요.
- `hall`을 입력하면 오시는 길에 홀 이름이 표시됩니다.

### 초대 글

```js
invitation: {
  quote: "서로의 가장 빛나는 날을 함께 걷겠습니다.",
  message: "저희 두 사람이 ...\n소중한 분들을 ...",
  closing: "따뜻한 축하의 마음으로 ...",
}
```

`\n`을 넣으면 줄이 바뀝니다.

### 오시는 길

`directions.subway`, `directions.bus`, `directions.parking`, `directions.ktx` 배열을
수정하면 화면에 그대로 반영됩니다. 지하철 `line`과 `color`로 노선 배지 색을 바꿀 수 있습니다.

지도 앱 링크는 `wedding.map`에 있습니다. 네이버 플레이스 ID(`naverPlaceId`)는
장소가 바뀌면 새로 확인해 주세요.

---

## 5. 사진 바꾸기

### 갤러리

1. 사진을 **3:4 세로 비율**로 준비합니다. (권장 900×1200px, JPG/WebP)
2. `assets/img/gallery/`에 `01.jpg` ~ `24.jpg` 같은 이름으로 넣습니다.
3. `config.js`의 `gallery.photos`에서 `src`와 `alt`를 바꿉니다.

```js
photos: [
  { src: "assets/img/gallery/01.jpg", alt: "웨딩 촬영 1" },
  { src: "assets/img/gallery/02.jpg", alt: "웨딩 촬영 2" },
  // ...
]
```

- 처음 보이는 장수는 `initialCount: 6`입니다. 3의 배수로 맞추면 3열이 깔끔합니다.
- 사진이 2:3 비율이면 `style.css`의 `.gallery-item` `aspect-ratio: 2 / 3` 그대로 두세요.
  다른 비율이면 이 값을 사진 비율에 맞게 바꾸거나 `object-fit: contain`으로 바꾸면 잘림 없이 보입니다.
- 사진 용량이 크면 `python tools/optimize_photos.py`로 1440px 이하·JPEG 품질 82로 줄일 수 있습니다.
- 사진 수를 줄이거나 늘리면 `photos` 배열도 함께 맞춰 주세요.
- 사진이 6장 이하이면 **더보기** 버튼이 자동으로 숨겨집니다.
- 사진 용량은 장당 300KB 안팎을 권장합니다. 너무 크면 모바일에서 느려집니다.
- `alt`는 사진을 설명하는 짧은 문장으로 적어주세요. (접근성)

### 표지

- 모바일: `assets/img/hero.svg` (1600×2400 세로)
- 데스크톱: `assets/img/hero-wide.svg` (2400×1600 가로)

같은 이름의 JPG로 바꾸려면 `index.html`의 `hero.svg` / `hero-wide.svg` 경로와
`config.js`의 `hero.image`, `hero.wideImage`도 함께 바꿔주세요.
얼굴이 잘리지 않도록 `hero--media img`의 `object-position`을 조정할 수 있습니다.

### 카카오톡 미리보기 이미지

`assets/img/og-cover.png` (1200×630)를 원하는 이미지로 교체합니다.
파일 이름을 바꾸면 `index.html`의 `og:image` / `twitter:image`와
`config.js`의 `site.ogImage`도 함께 바꿔야 합니다.

---

## 6. 배경음악(BGM)

### 지금 상태

- `config.js`의 `bgm.src`는 `assets/audio/bgm.mp3`를 가리킵니다.
- 아직 `bgm.mp3`가 없으면 자동으로 `bgm-placeholder.wav`(데모 음원)가 재생됩니다.
- 데모 음원은 이 프로젝트를 위해 새로 만든 짧은 오르골풍 음악이라 저작권 문제가 없습니다.

### 원하는 곡으로 바꾸기

유튜브 영상에서 음원만 추출하는 것은 **유튜브 이용약관과 저작권상 할 수 없습니다.**
아래 방법 중 하나로 정식 음원 파일을 준비해 주세요.

1. iTunes/Amazon Music 등에서 MP3를 구매하거나,
2. 멜론·지니·벅스 등에서 다운로드한 파일을 사용하거나,
3. Artlist·Epidemic Sound 같은 라이선스 음원 사이트에서 곡을 받거나,
4. 유튜브 영상 제작자에게 사용 허락을 받습니다.

준비한 파일을 **`assets/audio/bgm.mp3`** 라는 이름으로 저장하면 끝입니다.
(설정을 다시 바꿀 필요 없이 자동으로 이 곡이 재생됩니다.)

- 다른 이름을 쓰려면 `config.js`의 `bgm.src`를 그 경로로 바꿉니다.
- 볼륨은 `bgm.volume`(0~1)에서 조절합니다.
- 모바일 브라우저는 자동재생을 막는 경우가 많습니다. 이때는 하단에
  “화면을 한 번 터치하면 음악이 재생돼요” 안내가 잠깐 나타나고,
  첫 터치에 음악이 시작됩니다. (아이폰 무음 모드에서는 소리가 나지 않을 수 있습니다.)
- MP3는 3~6MB 정도를 권장합니다. WAV는 용량이 커서 모바일에서 느릴 수 있습니다.

> 참고: 요청하신 유튜브 영상은 **“How Long Will I Love You? (Piano Instrumental)”** 입니다.
> 이 곡은 원곡과 연주 모두 저작권이 있는 음악이라 YouTube에서 파일로 추출해 드릴 수
> 없습니다. 정식으로 구매·다운로드한 MP3를 `assets/audio/bgm.mp3`로 넣어 주세요.

---

## 7. 계좌 안내

`config.js`의 `accounts`를 수정합니다.

```js
accounts: {
  enabled: true,
  showSampleNotice: false, // 실제 계좌를 넣은 뒤 false
  sampleNotice: "아래 계좌번호는 예시입니다. 실제 정보로 교체해 주세요.",
  groom: [
    { role: "신랑", name: "한상훈", bank: "국민은행", number: "000-0000-0000-00" },
    // ...
  ],
  bride: [ ... ],
}
```

- 계좌번호는 `number`에 적습니다. 복사 버튼은 이 번호만 복사합니다.
- `showSampleNotice: true`이면 “예시 계좌” 안내가 표시됩니다.
  실제 계좌를 넣은 뒤에는 반드시 `false`로 바꿔 주세요.
- 계좌 섹션 자체를 숨기려면 `enabled: false`.

---

## 8. 방명록

### 8-1. 체험 모드 (기본값)

`config.js`의 `guestbook.supabaseUrl`과 `supabaseAnonKey`가 비어 있으면
방명록은 **그 브라우저의 localStorage에만** 저장됩니다.

- 새로고침해도 같은 브라우저에서는 남아 있습니다.
- 다른 사람에게는 보이지 않습니다.
- 화면에 “체험 모드 · 지금 남긴 글은 이 브라우저에만 저장됩니다.”라고 표시됩니다.

실제 하객들과 함께 쓰려면 Supabase를 연결하세요.

### 8-2. Supabase 연결

1. <https://supabase.com> 에서 무료 프로젝트를 만듭니다.
2. 왼쪽 메뉴 **SQL Editor**에서 아래 SQL을 실행합니다.

```sql
create table if not exists public.guestbook (
  id bigint generated by default as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 20),
  message text not null check (char_length(btrim(message)) between 1 and 200),
  created_at timestamptz not null default now()
);

alter table public.guestbook enable row level security;

drop policy if exists "guestbook can be read by anyone" on public.guestbook;
create policy "guestbook can be read by anyone"
  on public.guestbook
  for select
  to anon
  using (true);

drop policy if exists "guestbook can be written by anyone" on public.guestbook;
create policy "guestbook can be written by anyone"
  on public.guestbook
  for insert
  to anon
  with check (
    char_length(btrim(name)) between 1 and 20
    and char_length(btrim(message)) between 1 and 200
  );
```

3. **Project Settings → API**에서
   - `Project URL`
   - `anon public` key
   두 값을 복사합니다.
4. `config.js`에 붙여넣습니다.

```js
guestbook: {
  supabaseUrl: "https://abcdefgh.supabase.co",
  supabaseAnonKey: "eyJhbGciOi...",
  table: "guestbook",
  // ...
}
```

5. 페이지를 새로고침하고 방명록을 남겨 봅니다. Supabase **Table Editor**의
   `guestbook` 테이블에 글이 들어오면 성공입니다.

> `anon public` key는 브라우저에 노출되는 공개 키입니다. RLS 정책으로 보호됩니다.
> **`service_role` 키는 절대 `config.js`에 넣지 마세요.**

### 8-3. 운영 팁

- 방명록은 로그인 없이 누구나 쓸 수 있으므로 스팸이 올 수 있습니다.
  Supabase Table Editor에서 글을 지우거나, 필요하면 RLS 정책을 강화하세요.
- 현재 속도 제한은 브라우저에서만 동작합니다. 강한 제한이 필요하면
  Cloudflare Turnstile + Supabase Edge Function 같은 별도 구성을 권장합니다.
- 하객에게 개인정보가 공개될 수 있으니, 방명록에는 전화번호·계좌번호를
  남기지 말아 달라고 안내하는 것이 좋습니다.

---

## 9. 배포하기

정적 사이트라서 서버가 필요 없습니다. 아래 중 하나를 고르면 됩니다.

### 9-1. GitHub Pages

1. GitHub에서 새 저장소를 만듭니다.
2. `index.html`, `assets` 폴더를 저장소 루트에 올립니다.
   (`tools`, `README.md`는 없어도 됩니다.)
3. 저장소 **Settings → Pages**로 이동합니다.
4. **Source: Deploy from a branch**, Branch: `main`, Folder: `/ (root)`를 선택합니다.
5. 1~2분 뒤 `https://아이디.github.io/저장소이름/` 주소가 생성됩니다.

- 저장소 이름이 `wedding`이면 주소는 `https://아이디.github.io/wedding/`입니다.
- 이 경우 `config.js`의 `site.url`과 `index.html`의 OG 주소도
  `https://아이디.github.io/wedding/`로 맞춰야 합니다.
- 저장소가 비공개이면 GitHub Pages 사용에 유료 플랜이 필요할 수 있습니다.
  무료로 쓰려면 공개 저장소를 사용하거나 Cloudflare Pages를 권장합니다.

### 9-2. Cloudflare Pages (추천)

1. <https://pages.cloudflare.com> 에서 **Create a project**를 선택합니다.
2. Git 저장소를 연결하거나, **Direct Upload**로 이 폴더를 통째로 올립니다.
3. 빌드 설정:
   - Framework preset: **None**
   - Build command: 비워둠
   - Build output directory: `/` (또는 비워둠)
4. 배포가 끝나면 `https://프로젝트이름.pages.dev` 주소가 나옵니다.

- GitHub 없이 드래그 앤 드롭으로도 배포할 수 있어 가장 간단합니다.
- 무료 HTTPS와 빠른 CDN을 제공합니다.
- 이후 사진을 바꾸면 같은 방법으로 다시 업로드하면 됩니다.

### 9-3. Netlify Drop

<https://app.netlify.com/drop> 에 폴더를 끌어다 놓으면 바로 배포됩니다.
임시 주소가 나오고, 사이트 이름을 바꿀 수 있습니다.

### 배포 후 주소 반영

배포 주소가 정해지면 아래를 실제 주소로 바꿉니다.

1. `assets/js/config.js`

```js
site: {
  url: "https://실제주소.com", // 끝에 /는 없어도 됩니다.
  ...
},
```

2. `index.html`의 `YOUR-DOMAIN.com` 6곳
   - `og:url`
   - `og:image`
   - `og:image:secure_url`
   - `twitter:image`
   - `canonical`
   - JSON-LD의 `image`

> `og:image`는 반드시 `https://`로 시작하는 **절대 주소**여야 합니다.
> 상대 경로(`assets/img/...`)로 두면 카카오톡 미리보기 이미지가 나오지 않습니다.

---

## 10. 카카오톡 공유 · 미리보기

### 10-1. 카카오 JavaScript 키

1. <https://developers.kakao.com> 에서 애플리케이션을 만듭니다.
2. **앱 설정 → 플랫폼 → Web**에 배포 도메인을 등록합니다.
   - 예: `https://프로젝트이름.pages.dev`
   - `localhost`는 테스트용으로만 등록합니다.
3. **제품 설정 → 카카오톡 공유**를 활성화합니다.
4. **앱 설정 → 앱 키 → JavaScript 키**를 복사해 `config.js`에 넣습니다.

```js
kakao: {
  jsKey: "자바스크립트_키",
  buttonTitle: "카카오톡으로 공유하기",
},
```

- 키가 비어 있으면 카카오 SDK 대신 **휴대폰 기본 공유 시트** 또는
  **링크 복사**로 자동 대체됩니다.
- 카카오 SDK는 배포된 HTTPS 주소에서만 정상 동작합니다.
  (`file://`, `localhost`에서는 제한될 수 있습니다.)
- 도메인 등록 시 `https://`와 포트, 서브도메인까지 정확히 맞춰야 합니다.

### 10-2. 미리보기 캐시

카카오톡은 한 번 읽은 미리보기 정보를 캐시합니다. 제목·이미지를 바꿨는데
예전 화면이 보이면 아래 도구에서 캐시를 초기화하세요.

- 카카오톡 공유 디버거: <https://developers.kakao.com/tool/debugger/sharing>
- OG 이미지 주소 끝에 `?v=2`처럼 버전을 붙여 새 주소로 만드는 방법도 있습니다.
  (`index.html`의 `og:image`와 `twitter:image`를 함께 바꿔야 합니다.)
- 반영까지 수 분~24시간 정도 걸릴 수 있습니다.

### 10-3. 미리보기 확인

- 배포 주소를 카카오톡 채팅창에 붙여넣고 전송합니다.
- 제목, 설명, 이미지가 의도대로 나오는지 확인합니다.
- 실제 공유 버튼은 카카오톡 안에서 열었을 때 가장 자연스럽게 동작합니다.
- 문자 공유는 `sms:` 링크를 사용합니다. PC에서는 문자 앱이 없어 동작하지 않을 수 있습니다.

---

## 11. 검색 노출 방지

이 청첩장에는 이름·전화번호·계좌번호가 들어갈 수 있어
`index.html`에 아래 메타 태그를 넣어 두었습니다.

```html
<meta name="robots" content="noindex, nofollow">
```

- 검색 결과에 노출되지 않게 하려면 그대로 두세요.
- 카카오톡 미리보기에는 영향을 주지 않습니다.
- 검색에 노출되길 원하면 이 줄을 지우면 됩니다. (권장하지 않습니다.)

---

## 12. 배포 전 체크리스트

- [ ] 신랑·신부 이름, 부모님 성함, 전화번호
- [ ] 예식 날짜·시간(`dateISO` 포함), 예식장 이름, 홀 이름
- [ ] 주소·전화·지하철·버스·주차 안내 (예식 전 재확인)
- [ ] 갤러리 사진 24장과 `alt` 문구
- [ ] 표지 사진(모바일/데스크톱)
- [ ] BGM 파일(`assets/audio/bgm.mp3`)과 볼륨
- [ ] 신랑·신부 측 계좌 6개, `showSampleNotice: false`
- [ ] `site.url`, `index.html`의 `YOUR-DOMAIN.com` 6곳, OG 이미지
- [ ] 카카오 JavaScript 키와 배포 도메인 등록
- [ ] Supabase URL·anon key, 방명록 테스트
- [ ] `000-0000-0000`, `예시`, `YOUR-DOMAIN`, `placeholder` 검색해서 남은 더미 확인
- [ ] 320px / 390px / 갤럭시 Z 폴드 펼침 / 데스크톱에서 확인
- [ ] 아이폰·안드로이드 카카오톡 인앱 브라우저에서 확인
- [ ] 사진 더보기, 라이트박스, 캘린더 저장, 계좌 복사, 공유 버튼 확인
- [ ] 실제 하객에게 보내기 전에 테스트 링크로 미리 확인

---

## 13. 문제 해결

### BGM이 안 들려요

- 모바일은 자동재생이 차단됩니다. 화면을 한 번 터치하면 재생됩니다.
- 아이폰이 무음 모드이면 소리가 나지 않습니다. 벨소리 모드로 바꿔 주세요.
- `assets/audio/bgm.mp3` 파일 이름과 경로가 정확한지 확인하세요.
- MP3가 아닌 WAV라면 용량과 브라우저 지원을 확인하세요.
- 콘솔에 `bgm.mp3 404`가 보이면 파일이 없는 것입니다. 데모 음원으로 대체됩니다.

### 방명록이 “체험 모드”로 보여요

- `guestbook.supabaseUrl`과 `supabaseAnonKey`가 비어 있으면 체험 모드입니다.
- Supabase를 연결했는데도 안 되면:
  - URL이 `https://.....supabase.co` 형식인지
  - `anon public` 키를 넣었는지 (`service_role` 아님)
  - SQL의 테이블 이름이 `guestbook`인지
  - RLS 정책의 select/insert가 만들어졌는지
  - 브라우저 콘솔의 오류 메시지 확인

### 카카오톡 미리보기가 예전 그대로예요

- `YOUR-DOMAIN.com`을 실제 주소로 모두 바꿨는지 확인
- `og:image`가 `https://` 절대 주소인지 확인
- 카카오 공유 디버거에서 캐시 초기화
- 이미지 주소에 `?v=2` 같은 버전 붙이기
- 배포 후 몇 분~24시간 기다리기

### 지도 앱이 안 열려요

- 티맵·카카오내비는 모바일 앱 설치가 필요합니다.
- 앱이 없으면 스토어로 이동하도록 만들어 두었습니다.
- PC에서는 네이버 지도/카카오맵 웹으로 열립니다.
- 팝업 차단이 켜져 있으면 새 창이 열리지 않을 수 있습니다.

### 캘린더 파일이 안 열려요

- 버튼을 누르면 `wedding-invitation.ics` 파일이 다운로드됩니다.
- 아이폰은 파일 앱에 저장된 뒤 캘린더 앱에서 열 수 있습니다.
- 버튼 이름은 **캘린더 저장**이며, ICS 파일을 내려받아 기본 캘린더 앱에서 엽니다.

### 글꼴이 다르게 보여요

- 기본 폰트는 수성바탕체(jsDelivr fonts-archive), 영문/장식 폰트는 Google Fonts(Cormorant Garamond, Great Vibes, Nanum Pen Script)를 사용합니다.
- 오프라인/차단 환경에서는 시스템 명조체/손글씨 폰트로 대체됩니다.
- 폰트를 직접 호스팅하려면 `assets`에 woff2를 넣고 `@font-face`로 바꿀 수 있습니다.

---

## 14. 참고 · 라이선스

- 디자인·코드: 이 프로젝트용으로 새로 작성
- 갤러리·표지·약도 일러스트: 이 프로젝트용으로 생성한 플레이스홀더 SVG
- 데모 BGM: 이 프로젝트용으로 생성한 오리지널 음악
- Google Fonts: SIL Open Font License
- 실제 사진·음악을 넣을 때는 본인이 사용 권한을 가진 파일만 사용해 주세요.

`tools/`의 파이썬 스크립트는 플레이스홀더를 다시 만들 때만 사용합니다.
사진을 교체한 뒤 `python tools/generate_assets.py`를 실행하면 **덮어쓰여질 수 있으니**
주의해 주세요.
