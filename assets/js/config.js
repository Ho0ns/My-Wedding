/**
 * ─────────────────────────────────────────────────────────────
 *  모바일 청첩장 설정 파일
 *  이 파일의 값만 바꾸면 대부분의 내용을 수정할 수 있습니다.
 *  (index.html의 og: 메타태그는 카카오톡 미리보기용이라
 *   배포 후 별도로 주소를 바꿔주셔야 합니다. README 참고)
 * ─────────────────────────────────────────────────────────────
 */
window.WEDDING_CONFIG = {
  site: {
    // 배포 후 실제 주소로 바꿔주세요. 끝에 /는 없어도 됩니다.
    // 예: "https://minjun-seoyeon.pages.dev"
    url: "https://ho0ns.github.io/My-Wedding",
    title: "상훈 ♥ 가연의 결혼식에 초대합니다",
    description: "2027년 5월 9일 일요일 오후 12시 50분 · Royal Park Convention 1F Park Hall",
    ogImage: "assets/img/og-cover.png",
    themeColor: "#FDF4F7",
  },

  couple: {
    groom: {
      role: "신랑",
      name: "Sanghoon",
      fullName: "한상훈",
      englishName: "SANGHOON",
      phone: "010-0000-0000", // placeholder (공개용)
      parents: "한승완 · 임수현의 아들",
      photo: "assets/img/SH.jpg",
      intro: "말보다는 행동으로 마음을 전하는 사람!\n혼자서도 잘 지내는 줄 알았는데,\n 둘이 보내는 하루가 훨씬 좋더라고요.\n앞으로도 옆에서 함께 웃으며 차곡차곡 잘 살아보겠습니다.",
      father: { name: "한승완", phone: "010-0000-0000" },
      mother: { name: "임수현", phone: "010-xxxx-xxxx" },
    },
    bride: {
      role: "신부",
      name: "Gayeun",
      fullName: "임가연",
      englishName: "GAYEUN",
      phone: "010-0000-0000", // placeholder (공개용)
      parents: "임상진 · 박미희의 딸",
      photo: "assets/img/GY.jpg",
      intro: "좋아하는 것에는 진심인 사람\n함께하고 싶은 것도, 보여주고 싶은 것도 많은 저에게\n 평생을 함께할 짝꿍이 생겼어요.\n저희의 시작에 함께해 주세요!",
      father: { name: "임상진", phone: "010-xxxx-xxxx" },
      mother: { name: "박미희", phone: "010-xxxx-xxxx" },
    },
  },

  wedding: {
    // 한국 시간 기준입니다. (아래 값은 2027-05-09 12:50 KST)
    dateISO: "2027-05-09T12:50:00+09:00",
    displayDate: "2027. 05. 09 SUN",
    dateKorean: "2027년 5월 9일 일요일 오후 12시 50분",
    timeKorean: "오후 12시 50분",
    timeShort: "12:50",
    venue: "로얄파크컨벤션 1층 파크홀",
    hall: "",
    address: "서울특별시 용산구 이태원로 29",
    addressDetail: "1층 파크홀",
    lat: 37.5369663,
    lng: 126.9754187,
    phone: "02-793-2900",
    naverPlaceId: "1915861607",
    // 지도 앱 연결 주소 (필요하면 수정)
    map: {
      naver: "https://map.naver.com/p/search/%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98",
      kakao: "https://map.kakao.com/link/to/%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98,37.5369663,126.9754187",
      kakaoScheme: "kakaonavi://navigate?name=%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98&x=126.9754187&y=37.5369663",
      tmapScheme: "tmap://route?goalname=%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98&goalx=126.9754187&goaly=37.5369663",
      tmapAndroid: "https://play.google.com/store/apps/details?id=com.skt.tmap.ku",
      tmapIos: "https://apps.apple.com/kr/app/id431589174",
    },
    durationMinutes: 120,
  },

  hero: {
    image: "assets/img/main.jpeg",
    wideImage: "assets/img/main.jpeg",
    alt: "상훈과 가연의 결혼식 초대 이미지",
    eyebrow: "WEDDING INVITATION",
    tagline: "THE BEGINNING OF US",
    venue: "Royal Park Convention",
    venueDetail: "1F Park Hall",
  },

  invitation: {
    quote: "서로의 가장 빛나는 날을 함께 걷겠습니다.",
    message:
      "저희 두 사람이 사랑과 신뢰로 한 걸음을 내딛습니다.\n소중한 분들을 모시고 이 기쁨을 나누고 싶습니다.",
    closing: "따뜻한 축하의 마음으로 함께해 주시면 큰 기쁨이 되겠습니다.",
  },

  gallery: {
    initialCount: 6,
    hint: "클릭하면 이미지를 크게 보실 수 있습니다.",
    moreLabel: "사진 더보기",
    collapseLabel: "사진 접기",
    endText: "소중한 순간들을 담았습니다.",
    // 실제 사진 파일 목록입니다. 파일명/대소문자를 정확히 유지해 주세요.
    photos: [
      { src: "assets/img/gallery/01.JPG", alt: "웨딩 사진 1" },
      { src: "assets/img/gallery/02.jpg", alt: "웨딩 사진 2" },
      { src: "assets/img/gallery/03.jpg", alt: "웨딩 사진 3" },
      { src: "assets/img/gallery/04.jpg", alt: "웨딩 사진 4" },
      { src: "assets/img/gallery/05.jpg", alt: "웨딩 사진 5" },
      { src: "assets/img/gallery/06.jpg", alt: "웨딩 사진 6" },
      { src: "assets/img/gallery/07.JPG", alt: "웨딩 사진 7" },
      { src: "assets/img/gallery/08.jpg", alt: "웨딩 사진 8" },
      { src: "assets/img/gallery/09.jpg", alt: "웨딩 사진 9" },
      { src: "assets/img/gallery/10.JPG", alt: "웨딩 사진 10" },
      { src: "assets/img/gallery/11.jpg", alt: "웨딩 사진 11" },
      { src: "assets/img/gallery/12.JPG", alt: "웨딩 사진 12" },
      { src: "assets/img/gallery/13.jpg", alt: "웨딩 사진 13" },
      { src: "assets/img/gallery/14.JPG", alt: "웨딩 사진 14" },
      { src: "assets/img/gallery/15.JPG", alt: "웨딩 사진 15" },
      { src: "assets/img/gallery/16.jpg", alt: "웨딩 사진 16" },
      { src: "assets/img/gallery/17.JPG", alt: "웨딩 사진 17" },
      { src: "assets/img/gallery/18.JPG", alt: "웨딩 사진 18" },
      { src: "assets/img/gallery/IMGM0444.JPG", alt: "웨딩 사진 19" },
      { src: "assets/img/gallery/IMGM0675.JPG", alt: "웨딩 사진 20" },
      { src: "assets/img/gallery/IMGM0853.JPG", alt: "웨딩 사진 21" },
      { src: "assets/img/gallery/IMGM0913.JPG", alt: "웨딩 사진 22" },
      { src: "assets/img/gallery/IMGM0932.JPG", alt: "웨딩 사진 23" },
      { src: "assets/img/gallery/IMGM1049.JPG", alt: "웨딩 사진 24" },
      { src: "assets/img/gallery/IMGM1062.JPG", alt: "웨딩 사진 25" },
      { src: "assets/img/gallery/IMGM1098.JPG", alt: "웨딩 사진 26" },
      { src: "assets/img/gallery/IMGM1207.JPG", alt: "웨딩 사진 27" },
      { src: "assets/img/gallery/IMGM1280.JPG", alt: "웨딩 사진 28" },
      { src: "assets/img/gallery/22.jpg", alt: "웨딩 사진 29" },
      { src: "assets/img/gallery/24.jpg", alt: "웨딩 사진 30" },
    ],
  },

  calendar: {
    eventTitle: "상훈 ♥ 가연 결혼식",
    description: "로얄파크컨벤션 1층 파크홀에서 두 사람의 결혼식이 있습니다. 함께해 주세요.",
    reminderMinutes: 1440,
  },

  directions: {
    subway: [
      { line: "4", color: "#6E9BB8", text: "삼각지역 12번 출구에서 도보 3분" },
      { line: "6", color: "#8B6A4F", text: "삼각지역 12번 출구에서 도보 3분" },
      { line: "1", color: "#3D5A80", text: "남영역 1번 출구에서 도보 7분" },
    ],
    bus: [
      {
        stop: "전쟁기념관 정류장",
        routes: "용산03 · 110A · 110B · 421 · 740 · N72 · N75",
      },
      {
        stop: "삼각지역 정류장",
        routes:
          "100 · 150 · 151 · 152 · 421 · 500 · 501 · 502 · 504 · 506 · 507 · 605 · 742 · 750A · 750B · 752 · N15 · N75",
      },
    ],
    parking: [
      "서울 용산구 이태원로 29 로얄파크",
      "전쟁기념관 지상·지하 주차장 약 1,000대",
    ],
    ktx: [
      "서울역·용산역에서 택시로 약 10분 내외",
      "삼각지역에서 도보 3분",
    ],
  },

  guestbook: {
    // Supabase를 설정하면 방명록이 모든 방문자에게 공유됩니다.
    // 비워두면 체험용(내 브라우저에만 저장)으로 동작합니다.
    supabaseUrl: "", // 예: "https://abcdefgh.supabase.co"
    supabaseAnonKey: "", // Supabase anon public key (service_role 키는 절대 넣지 마세요)
    table: "guestbook",
    title: "축하의 한마디",
    subtitle: "우리에게 달린 첫 댓글처럼, 한 마디의 축하를 남겨주세요.",
    maxNameLength: 20,
    maxMessageLength: 200,
    rateLimitSeconds: 20,
    demoNotice: "체험 모드 · 지금 남긴 글은 이 브라우저에만 저장됩니다.",
  },

  accounts: {
    enabled: true,
    // 아래는 예시 계좌입니다. 실제 정보로 바꾸고 showSampleNotice를 false로 바꿔주세요.
    showSampleNotice: false,
    sampleNotice: "아래 계좌번호는 예시입니다. 실제 정보로 교체해 주세요.",
    title: "마음 전하실 곳",
    subtitle: "전해주시는 따뜻한 마음을 오래도록 간직하겠습니다.",
    groom: [
      { role: "신랑", name: "한상훈", bank: "우리은행", number: "000-0000-0000-00" },
      { role: "아버지", name: "한승완", bank: "신한은행", number: "000-0000-0000-00" },
      { role: "어머니", name: "임수현", bank: "하나은행", number: "000-0000-0000-00" },
    ],
    bride: [
      { role: "신부", name: "임가연", bank: "농협은행", number: "000-0000-0000-00" },
      { role: "아버지", name: "임상진", bank: "우리은행", number: "000-0000-0000-00" },
      { role: "어머니", name: "박미희", bank: "카카오뱅크", number: "000-0000-0000-00" },
    ],
  },

  bgm: {
    // 원하는 곡을 정식으로 구매·다운로드한 뒤
    // assets/audio/bgm.mp3 파일로 저장하면 자동으로 그 곡이 재생됩니다.
    // (유튜브 영상에서 음원만 추출하는 것은 저작권상 할 수 없어요.)
    src: "assets/audio/bgm.mp3",
    // bgm.mp3가 아직 없을 때 대신 재생되는 데모 음원입니다.
    fallbackSrc: "",
    volume: 0.34,
    fadeMs: 1500,
    label: "BGM",
    hint: "화면을 한 번 터치하면 음악이 재생돼요",
  },

  kakao: {
    // 카카오 JavaScript 키 (배포 도메인 등록 필요)
    // 비워두면 휴대폰의 기본 공유 시트 또는 링크 복사로 대체됩니다.
    jsKey: "",
    buttonTitle: "카카오톡으로 공유하기",
  },

  share: {
    // 비워두면 현재 페이지 주소를 사용합니다.
    url: "",
    message:
      "상훈 ♥ 가연의 결혼식에 초대합니다.\n2027. 05. 09 (일) 12:50 · 로얄파크컨벤션 1층 파크홀",
    smsMessage:
      "상훈 ♥ 가연의 결혼식에 초대합니다.\n2027. 05. 09 (일) 12:50 · 로얄파크컨벤션 1층 파크홀\n",
  },

  footer: {
    text: "함께해 주셔서 감사합니다.",
    copyright: "2027 SANGHOON & GAYEUN",
  },
};
