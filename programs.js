import { createSpringCarousel } from './spring-carousel.js';

const params = new URLSearchParams(window.location.search);
const screenshotMode = params.get('screenshot') === '1';
const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointerMq = window.matchMedia('(pointer: coarse)');
const isReducedMotion = () => reducedMotionMq.matches;
const allowPointerParallax = () => !isReducedMotion() && !coarsePointerMq.matches && !screenshotMode;

// All 20 live Idea Factory programs with authentic original Imweb thumbnails
const PROGRAMS = [
  {
    name: 'SHOPPING FACTORY',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: 'N사 쇼핑 상위노출 · 순위 추적 프로그램',
    desc: '상품 URL 자동 분석부터 맞춤 키워드 추천, 네이버 쇼핑 실시간 순위 추적까지 지원하는 PC·모바일 실전 커머스 자동화 도구입니다.',
    points: ['상품 URL 입력만으로 핵심 키워드·순위 상태 자동 분석', '네이버 스마트스토어·브랜드스토어 운영 셀러 추천', '자동결제 없는 기간제 이용권 · 1:1 원격 초기 세팅 지원'],
    badges: ['PC · 모바일'],
    thumb: './assets/programs/shopping-factory.webp',
    url: 'https://www.idea-factory.co.kr/shopping-factory',
  },
  {
    name: 'COUPANG FACTORY',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: 'C사 상품 노출 순위 · 유입 관리 프로그램',
    desc: '쿠팡 상품의 검색 노출 순위와 유입 흐름을 직접 관리하는 기간제 이커머스 자동화 프로그램입니다.',
    points: ['쿠팡 로켓·윙 판매 상품의 핵심 키워드 노출 관리', '신규 상품 초기 노출 확보 및 경쟁 상품 흐름 추적', '기간제 요금제 · 원격 세팅 및 사용 가이드 제공'],
    badges: ['기간제'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/489f5f0a35d75.jpg',
    url: 'https://www.idea-factory.co.kr/coupang-factory',
  },
  {
    name: 'LIVING STORE BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '인테리어 · 리빙 스토어 상위노출 모바일 앱',
    desc: '인테리어·리빙·홈데코 전문 플랫폼의 상품 노출을 스마트폰 하나로 간편하게 관리하는 모바일 전용 앱입니다.',
    points: ['가구·리빙·인테리어 전문 스토어 입점 브랜드 전용', 'PC 없이 안드로이드 기기만으로 365일 간편 실행', '도입 시 1:1 설치 및 세팅 안내 지원'],
    badges: ['NEW', '모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/c096b25813fa1.jpg',
    url: 'https://www.idea-factory.co.kr/o-living-booster-m',
  },
  {
    name: 'DUAL LAUNCH BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '크라우드 펀딩 · 프리랜서 플랫폼 초기 노출 앱',
    desc: '크라우드 펀딩 및 전문 프리랜서 플랫폼에서 오픈 초반 노출 흐름을 만들어 주는 모바일 전용 부스터 앱입니다.',
    points: ['신규 펀딩 프로젝트·전문 서비스 오픈 초기 반응 확보', '스마트폰 기반 간편 자동 실행 환경', '기간제 이용권 · 자동결제 없음'],
    badges: ['NEW', '모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/fbfaeb3de39a1.jpg',
    url: 'https://www.idea-factory.co.kr/wk-dual-booster-m',
  },
  {
    name: 'PLACE MANAGER PRO',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '네이버 플레이스 매장 노출 · 순위 관리 솔루션',
    desc: '지역 매장·병원·학원·음식점의 네이버 플레이스 노출 순위와 키워드 운영 데이터를 체계적으로 관리하는 PC 솔루션입니다.',
    points: ['지역 핵심 키워드별 플레이스 노출 현황 관리', '다수 지점·매장을 운영하는 대표님 및 실행사 최적화', '실전 운영 가이드 및 1:1 원격 지원 포함'],
    badges: ['PC 솔루션'],
    thumb: './assets/programs/place-manager-pro.webp',
    url: 'https://www.idea-factory.co.kr/place-manager-pro',
  },
  {
    name: 'BLOG BRIDGE PLACE',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '블로그 경유 플레이스 지역 노출 모바일 앱',
    desc: '네이버 블로그 경유 탐색 흐름을 연결해 플레이스 지역 검색 노출을 관리하는 전용 안드로이드 앱입니다.',
    points: ['콘텐츠 유입과 매장 플레이스 노출을 함께 키우는 구조', '공기계·안드로이드 스마트폰 기반 간편 실행', '기간제 이용 · 1:1 초기 세팅 지원'],
    badges: ['모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/d605fdeb55b3e.jpg',
    url: 'https://www.idea-factory.co.kr/blog-bridge-place',
  },
  {
    name: 'NAVERNAVI BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '네이버지도 지역 검색 · 길찾기 노출 앱',
    desc: '네이버지도 지역 검색 및 길찾기 목적지 노출 흐름을 관리하는 안드로이드 전용 모바일 앱입니다.',
    points: ['방문·예약 비중이 높은 오프라인 매장 최적화', '네이버지도 길찾기·지역 키워드 탐색 흐름 관리', '초보자도 쉬운 직관적 모바일 화면'],
    badges: ['모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/6be394aad6ee8.jpg',
    url: 'https://www.idea-factory.co.kr/navernavi-booster-m',
  },
  {
    name: 'KAKAOMAP FACTORY',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '카카오맵 지역 노출 전용 모바일 프로그램',
    desc: '매장 카카오맵 지역 검색 노출을 공기계 한 대로 간편하게 관리할 수 있는 안드로이드 전용 앱입니다.',
    points: ['카카오맵·카카오내비 유입 비중이 높은 지역 상권 추천', '별도 PC 없이 스마트폰 한 대로 상시 관리', '자동결제 없는 합리적 기간제 이용권'],
    badges: ['모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/5baf26a9cf861.jpg',
    url: 'https://www.idea-factory.co.kr/kakaomap-factory',
  },
  {
    name: 'TMAP BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '티맵 내비게이션 목적지 노출 전용 부스터 앱',
    desc: '티맵 내비게이션 목적지 검색 노출을 스마트폰 하나로 관리하는 전용 모바일 프로그램입니다.',
    points: ['차량 방문이 많은 대형 카페·골프장·맛집·병원·리조트 추천', '목적지 검색 유입 흐름을 꾸준히 유지하는 자동 실행', '도입 시 원격 세팅 지원'],
    badges: ['모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/0575cd84442e2.jpg',
    url: 'https://www.idea-factory.co.kr/tmap-booster-m',
  },
  {
    name: 'GOOGLEMAPS BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '구글맵 지역 비즈니스 노출 모바일 프로그램',
    desc: '구글맵 지역 비즈니스 검색 노출과 탐색 흐름을 관리하는 안드로이드 전용 모바일 프로그램입니다.',
    points: ['외국인 관광객·글로벌 상권·로컬 비즈니스 매장 최적화', '스마트폰 하나로 간편하게 실행하는 모바일 앱', '기간제 이용 · 1:1 안내 지원'],
    badges: ['모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/d6e124aa75670.jpg',
    url: 'https://www.idea-factory.co.kr/googlemaps-booster-m',
  },
  {
    name: 'TRAFFIC FACTORY',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '블로그 · 카페 · 스토어 · 자사몰 올라운드 상위노출 솔루션',
    desc: 'LTE/5G 통신사 IP 교체, 본문 정독 체류, 순위 자동 측정으로 자사몰과 웹사이트 유입을 관리하는 실전 도구입니다.',
    points: ['자사몰·공식 홈페이지·블로그·스토어 전방위 유입 관리', '통신사 모바일 IP 연동 및 정독 체류 시나리오 지원', '실시간 순위 자동 측정 리포트 제공'],
    badges: ['PC · 모바일'],
    thumb: './assets/programs/traffic-factory.webp',
    url: 'https://www.idea-factory.co.kr/web-optimizer-pro',
  },
  {
    name: 'SEARCH AUTO BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '포털 자동완성 · 연관검색어 노출 모바일 앱',
    desc: '포털 검색창 자동완성과 연관검색어에서 브랜드 키워드 노출 흐름을 관리하는 모바일 전용 앱입니다.',
    points: ['신제품·브랜드명 검색 인지도를 높이려는 기업 추천', '핵심 브랜드 키워드 검색 유입 흐름 관리', '안드로이드 스마트폰 기반 간편 실행'],
    badges: ['NEW', '모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/9099e56cfbe72.jpg',
    url: 'https://www.idea-factory.co.kr/n-search-booster-m',
  },
  {
    name: 'BLOGCAFE BOOSTER M',
    cat: 'ranking',
    catLabel: '상위노출 프로그램',
    sub: '네이버 블로그 · 카페 게시글 검색 노출 부스터 앱',
    desc: '네이버 블로그와 카페 게시글의 검색 노출 흐름을 관리하는 모바일 전용 프로그램입니다.',
    points: ['브랜드 블로그·카페 바이럴 게시글 노출 유지 관리', '공기계 기반 간편 실행 및 스케줄 운영', '기간제 요금제 · 원격 세팅 지원'],
    badges: ['모바일 앱'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/29eab5a083846.jpg',
    url: 'https://www.idea-factory.co.kr/blogcafe-booster-m',
  },
  {
    name: 'GEO / AEO STUDIO',
    cat: 'content',
    catLabel: 'AI · 포스팅',
    sub: 'ChatGPT · 제미나이 · 네이버 AI 인용 최적화 포스팅 프로그램',
    desc: '3대 AI 공식 API 인용 검사부터 경쟁사 출처 역추적, AI 친화 원고 확산 발행, 고객사 납품 보고서까지 올인원으로 실행합니다.',
    points: ['ChatGPT·Gemini·네이버 AI 실제 인용 여부 자동 점검', '경쟁사 출처 역추적 및 AEO·GEO 최적화 원고 발행', '브랜드 운영팀 및 마케팅 대행사 납품 보고서 출력'],
    badges: ['AI 최적화'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/9fc3a605cca0f.png',
    url: 'https://www.idea-factory.co.kr/geo',
  },
  {
    name: 'CONTENT FACTORY',
    cat: 'content',
    catLabel: 'AI · 포스팅',
    sub: '네이버 블로그 · 카페 원고 제작 및 자동 발행 도구',
    desc: '자료 수집부터 AI SEO 원고, 이미지, 내 홈페이지·제휴 링크 삽입, 네이버 블로그·카페 포스팅까지 한 번에 자동화합니다.',
    points: ['기존 3~4시간 반복 포스팅 작업을 10분 내외로 단축', '장기 약정·자동결제 없는 1·3·6·12개월 기간제 이용권 지원', '황금키워드·연관검색어·말투 저장 프롬프트 내장'],
    badges: ['기간제'],
    thumb: './assets/programs/content-factory.webp',
    url: 'https://www.idea-factory.co.kr/program#if-creator-detail',
  },
  {
    name: 'CREATOR FACTORY PC',
    cat: 'content',
    catLabel: 'AI · 포스팅',
    sub: 'Windows PC 대량 원고 생성 · 예약 발행 프로그램',
    desc: '내 Windows PC 환경에서 네이버 블로그·카페 원고를 대량 생성하고 원하는 일정에 맞춰 예약 발행하는 데스크톱 도구입니다.',
    points: ['다계정·대량 콘텐츠를 PC에서 안정적으로 자동 발행', '프롬프트·말투·SEO 구조 저장으로 일관된 브랜드 톤 유지', '기간제 이용권 · 1:1 원격 초기 세팅 제공'],
    badges: ['Windows PC'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/a1ea4c2c4080c.png',
    url: 'https://www.idea-factory.co.kr/creator-factory-pc',
  },
  {
    name: 'SHOPPING SHORTS',
    cat: 'media',
    catLabel: '쇼츠 · 이미지',
    sub: '쇼핑쇼츠 자동 제작 · 유튜브 채널 게시 프로그램',
    desc: '상품 URL과 영상만으로 쇼츠 대본 작성, 한국어 성우, 한글 자막 편집, 유튜브 채널 업로드까지 자동 완성합니다.',
    points: ['상품 링크만으로 숏폼 대본·성우·자막 편집 원클릭 완성', '쿠팡·스마트스토어 상품 쇼츠 대량 운영 셀러 최적화', '편집 외주비 없이 매일 쇼츠 채널 운영 가능'],
    badges: ['영상 자동화'],
    thumb: 'https://cdn.imweb.me/upload/S20241216790a03c75f46f/2b4902a7c614c.png',
    url: 'https://www.idea-factory.co.kr/shopping-shorts',
  },
  {
    name: 'GPT AUTO (AI PACKAGE)',
    cat: 'media',
    catLabel: '쇼츠 · 이미지',
    sub: 'ChatGPT 다중 프롬프트 이미지 일괄 실행 도구',
    desc: 'ChatGPT 화면에서 다중 프롬프트 이미지 생성·변환·프로필 사진 작업을 클릭 한 번으로 일괄 실행하는 크롬 확장 도구입니다.',
    points: ['반복 프롬프트 입력 없이 수십 장의 이미지를 자동 연속 생성', '상품 컷·배너·콘텐츠 이미지 제작 시간 대폭 단축', '크롬 브라우저 설치만으로 즉시 사용 가능'],
    badges: ['AI 최적화', '크롬 확장'],
    thumb: './assets/programs/gpt-auto.webp',
    url: 'https://www.idea-factory.co.kr/gpt-auto-guide',
  },
  {
    name: 'CUSTOM DEVELOPMENT',
    cat: 'auto',
    catLabel: '맞춤개발 · 도구',
    sub: '엑셀 · 발주 · 정산 · Windows 앱 1:1 주문 제작',
    desc: '다중 엑셀 정리, 견적·정산서 자동 생성, 쇼핑몰 발주·입금 대조, 순위 집계, 사내 전용 소프트웨어와 API 연동까지 1:1 맞춤 개발합니다.',
    points: ['하청 없는 내부 시니어 개발팀 직접 제작으로 합리적 견적', '우리 회사 실무 흐름에 꼭 필요한 기능만 맞춤형 설계', '자료 확인부터 완성 납품·유지보수까지 1:1 밀착 진행'],
    badges: ['1:1 주문개발'],
    thumb: './assets/visuals/prog-custom.webp',
    isCover: true,
    url: 'https://www.idea-factory.co.kr/custom-development',
  },
  {
    name: 'USB NET',
    cat: 'auto',
    catLabel: '맞춤개발 · 도구',
    sub: '테더링 제한 없이 스마트폰 무제한 데이터를 PC에서 쓰는 독보적 프로그램',
    desc: '일반 핫스팟·USB 테더링은 통신사별 공유 데이터 제한에 금방 걸립니다. USB NET은 테더링 방식이 아닌 독자 USB 연동 구조로, 스마트폰 무제한 요금제를 Windows PC에서 그대로 활용할 수 있는 독보적인 프로그램입니다.',
    points: [
      '일반 핫스팟·테더링 방식 아님 — 통신사 테더링 용량 제한 해소',
      '스마트폰 무제한 요금제 데이터를 USB 하나로 Windows PC에서 바로 활용',
      '외근·출장·사무실·마케팅 실무까지 안정적인 실시간 연결·전송 상태 관리',
    ],
    badges: ['독보적 기술', 'Windows'],
    thumb: './assets/programs/usb-net.svg',
    url: 'https://www.idea-factory.co.kr/usb-net',
  },
];

// =========================================================================
// 1. CINEMATIC 2.5D DAMPED-SPRING PROGRAM SHOWCASE
// =========================================================================
const filterBtns = [...document.querySelectorAll('.cat-filter-btn')];
const programInput = document.getElementById('lab-program');
const inquirySec = document.getElementById('lab-inquiry-sec');

const getScrollBehavior = () => (isReducedMotion() ? 'auto' : 'smooth');

function openInquiryFor(label) {
  if (programInput && label) programInput.value = label;
  if (inquirySec) {
    inquirySec.scrollIntoView({ behavior: getScrollBehavior() });
    setTimeout(() => document.getElementById('lab-company')?.focus({ preventScroll: true }), isReducedMotion() ? 40 : 400);
  }
}

document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-open-inquiry]');
  if (!btn) return;
  openInquiryFor(btn.getAttribute('data-open-inquiry') || 'I.F LAB 마케팅 자동화 프로그램');
});

const labCarousel = createSpringCarousel({
  stageOuter: document.getElementById('lab-stage-outer'),
  stageEl: document.getElementById('lab-stage'),
  filmstripEl: document.getElementById('carousel-markers'),
  counterEl: document.getElementById('carousel-counter'),
  statusEl: document.getElementById('carousel-status'),
  prevButtons: [document.getElementById('btn-prev'), document.getElementById('float-prev')],
  nextButtons: [document.getElementById('btn-next'), document.getElementById('float-next')],
  isReducedMotion,
  allowPointerTilt: allowPointerParallax,
  screenshotMode,
  autoAdvanceMs: 5200,
  getItemLabel: (item) => item.name,
  renderSlideHTML: (item, idx, total) => {
    const badgesHtml = item.badges.map((b) => {
      const cls = b === 'NEW' ? 'stage-badge stage-badge-new'
        : b === 'AI 최적화' ? 'stage-badge stage-badge-ai' : 'stage-badge';
      return `<span class="${cls}">${b}</span>`;
    }).join('');

    const pointsHtml = item.points.map((pt) => `<li>${pt}</li>`).join('');
    const numStr = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    return `
      <div class="stage-card">
        <a class="stage-thumb-link${item.isCover ? ' is-cover' : ''}" href="${item.url}" target="_blank" rel="noopener noreferrer" draggable="false" aria-label="${item.name} 상세 페이지 바로가기">
          <img src="${item.thumb}" alt="${item.name} 대표 썸네일" draggable="false" loading="${(idx <= 2 || idx >= total - 2) ? 'eager' : 'lazy'}">
          <span class="stage-open-pill">상세 페이지 열기 -></span>
        </a>
        <div class="stage-detail">
          <div class="stage-meta">
            <span class="stage-cat-tag">${item.catLabel}</span>
            <span class="stage-num-tag">${numStr}</span>
            ${badgesHtml}
          </div>
          <h3 class="stage-title">${item.name}</h3>
          <p class="stage-sub">${item.sub}</p>
          <p class="stage-desc">${item.desc}</p>
          <ul class="stage-points">${pointsHtml}</ul>
          <div class="stage-actions">
            <a class="btn-cta-gold" href="${item.url}" target="_blank" rel="noopener noreferrer">상세 · 요금 보기 -></a>
            <button type="button" class="btn-cta-dark" data-open-inquiry="${item.name}">도입 문의</button>
          </div>
        </div>
      </div>
    `;
  },
  renderFilmstripHTML: (item, idx) => `
    <span class="filmstrip-mini"><img src="${item.thumb}" alt="" loading="lazy"></span>
    <span class="filmstrip-txt">
      <span class="filmstrip-num">${String(idx + 1).padStart(2, '0')}</span>
      <span class="filmstrip-name">${item.name}</span>
    </span>
  `,
});

function renderCategory(catKey) {
  const list = catKey === 'all' ? PROGRAMS : PROGRAMS.filter((p) => p.cat === catKey);
  filterBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === catKey ? 'true' : 'false'));
  labCarousel.setItems(list);
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => renderCategory(btn.dataset.cat || 'all'));
});

function initFromHash() {
  const hash = window.location.hash.replace(/^#(cat-)?/, '').trim().toLowerCase();
  const alias = { commerce: 'ranking', map: 'ranking', traffic: 'ranking' };
  const resolved = alias[hash] || hash;
  const valid = ['ranking', 'content', 'media', 'auto'];
  if (valid.includes(resolved)) {
    renderCategory(resolved);
    document.getElementById('lab-carousel-sec')?.scrollIntoView({ behavior: 'instant' });
  } else {
    renderCategory('all');
  }
}

// =========================================================================
// 2. LIVING 2.5D HERO PARALLAX & SCROLL HAIRLINE
// =========================================================================
const heroFar = document.getElementById('hero-far');
const heroMid = document.getElementById('hero-mid');
const heroNear = document.getElementById('hero-near');
const hairlineFill = document.getElementById('lab-hairline-fill');

let targetPtrX = 0;
let targetPtrY = 0;
let ptrX = 0;
let ptrY = 0;
let ambientTime = 0;
let lastTs = 0;

window.addEventListener('pointermove', (e) => {
  if (!allowPointerParallax()) return;
  targetPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

window.addEventListener('pointerleave', () => { targetPtrX = 0; targetPtrY = 0; });

function updateHairline() {
  if (!hairlineFill) return;
  const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  hairlineFill.style.transform = `scaleX(${Math.max(0, Math.min(1, window.scrollY / maxY)).toFixed(4)})`;
}
window.addEventListener('scroll', updateHairline, { passive: true });

function tick(ts) {
  const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
  lastTs = ts;
  ambientTime += dt;
  if (!isReducedMotion() && !screenshotMode) {
    const a = 1 - Math.exp(-9.5 * dt);
    ptrX += (targetPtrX - ptrX) * a;
    ptrY += (targetPtrY - ptrY) * a;
    const dx = Math.sin(ambientTime * 0.44) * 0.24 + Math.sin(ambientTime * 0.18) * 0.08;
    const dy = Math.cos(ambientTime * 0.34) * 0.18;
    const px = (allowPointerParallax() ? ptrX * 1.15 : 0) + dx;
    const py = (allowPointerParallax() ? ptrY * 1.15 : 0) + dy;
    const br = Math.sin(ambientTime * 0.5) * 0.01;
    const sr = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    if (heroFar) heroFar.style.transform = `translate3d(${(-px * 8).toFixed(2)}px, ${(sr * 24 - py * 5).toFixed(2)}px, 0) scale(${(1.06 + br).toFixed(4)})`;
    if (heroMid) heroMid.style.transform = `translate3d(${(px * 15).toFixed(2)}px, ${(sr * 48 + py * 9).toFixed(2)}px, 0) scale(${(1.04 + sr * 0.04).toFixed(4)})`;
    if (heroNear) heroNear.style.transform = `translate3d(${(px * 24).toFixed(2)}px, ${(sr * 74 + py * 12).toFixed(2)}px, 0) scale(${(1.05 + sr * 0.06).toFixed(4)})`;
  }
  requestAnimationFrame(tick);
}

// =========================================================================
// 3. DIRECT INQUIRY FORM & SPLIT-CURTAIN LOADER
// =========================================================================
const form = document.getElementById('lab-inquiry-form');
const feedback = document.getElementById('lab-form-feedback');
if (form && feedback) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const company = String(fd.get('company') || '').trim();
    const name = String(fd.get('name') || '').trim();
    const prog = String(fd.get('program') || 'I.F LAB 마케팅 자동화 프로그램').trim();
    feedback.textContent = `${company} (${name}님)의 [${prog}] 문의가 접수 준비되었습니다. 대표 장지형 검토 후 빠르게 회신드리며, 급하신 경우 카카오톡 1:1 문의를 바로 이용해 주세요.`;
  });
}

const loader = document.getElementById('lab-loader');
const progressFill = document.getElementById('lab-progress-fill');
const percentEl = document.getElementById('lab-percent');
const statusTextEl = document.getElementById('lab-status-text');
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function runIntroProgress(durationMs) {
  return new Promise((resolve) => {
    const start = performance.now();
    function step(now) {
      const raw = Math.max(0, Math.min(1, (now - start) / durationMs));
      const eased = smoother(raw);
      if (progressFill) progressFill.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (percentEl) percentEl.textContent = `${String(Math.round(eased * 100)).padStart(2, '0')}%`;
      if (statusTextEl && eased > 0.78) statusTextEl.textContent = 'READY TO EXPLORE';
      if (raw < 1) requestAnimationFrame(step);
      else resolve();
    }
    requestAnimationFrame(step);
  });
}

async function boot() {
  updateHairline();
  initFromHash();
  if (screenshotMode || isReducedMotion()) {
    if (loader) loader.classList.add('is-opening', 'is-ready');
  } else {
    await Promise.all([
      document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
      runIntroProgress(1450),
    ]);
    if (loader) {
      loader.classList.add('is-opening');
      setTimeout(() => loader.classList.add('is-ready'), 860);
    }
  }
  lastTs = performance.now();
  requestAnimationFrame(tick);
}

boot();
