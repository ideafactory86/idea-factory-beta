import { createSpringCarousel } from './spring-carousel.js';

const params = new URLSearchParams(window.location.search);
const screenshotMode = params.get('screenshot') === '1';
const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointerMq = window.matchMedia('(pointer: coarse)');
const isReducedMotion = () => reducedMotionMq.matches;
const allowPointerParallax = () => !isReducedMotion() && !coarsePointerMq.matches && !screenshotMode;

// =========================================================================
// 1. CINEMATIC 2.5D DAMPED-SPRING PORTFOLIO SHOWCASE (when #pf-stage exists)
// =========================================================================
const pfStage = document.getElementById('pf-stage');
if (pfStage) {
  const PORTFOLIOS = [
    {
      title: '오드원두 로스팅 원두',
      cat: 'food',
      label: '식품 · F&B',
      sub: '블라인드 맛 테스트 1위 원두 상세페이지',
      desc: '원두 본연의 로스팅 풍미와 시즐감을 첫 화면 3초 안에 각인시키고, 블라인드 테스트 1위 근거와 추출 가이드를 구매 흐름에 맞춰 구조화한 상세페이지입니다.',
      points: [
        { k: '기획', v: '블라인드 테스트 1위 결과와 테이스팅 노트 중심으로 첫 화면 이탈 방어' },
        { k: '연출', v: '다크 로스팅 톤과 크레마 추출 컷으로 원두 본연의 향미 시각화' },
        { k: '전환', v: '분쇄 옵션·추출 도구별 추천 가이드를 한눈에 정리해 선택 장벽 해소' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250311/9ad15334dab69.jpg',
      url: 'https://www.idea-factory.co.kr/25',
    },
    {
      title: '노궁동충하초',
      cat: 'food',
      label: '건강식품 · F&B',
      sub: '노루궁뎅이 × 밀리타리스 건강식품 상세페이지',
      desc: '고급 원재료의 신뢰감과 섭취 포인트를 무거운 톤앤매너로 정제해, 선물·건강식품 구매 고객의 망설임을 줄인 전환형 상세페이지입니다.',
      points: [
        { k: '기획', v: '핵심 원료 배합 근거와 섭취 대상별 고민을 초반부에 명확히 제시' },
        { k: '연출', v: '프리미엄 다크 보태니컬 무드로 선물용·건강식품 신뢰도 강화' },
        { k: '전환', v: '원재료 검수·제조 공정·섭취 방법을 도식화해 고관여 구매 설득' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/b39dd39173224.jpg',
      url: 'https://www.idea-factory.co.kr/22',
    },
    {
      title: '하늘 내린 초당 옥수수',
      cat: 'food',
      label: '신선식품',
      sub: '산지 직송 식품 시즐감 상세페이지',
      desc: '수확 직후 신선도와 아삭한 식감을 시각적으로 극대화해 계절 한정 신선식품의 빠른 구매 결정을 이끌어 낸 기획·디자인 작업입니다.',
      points: [
        { k: '기획', v: '제철 한정 수확·산지 당일 발송 포인트를 상단 후킹 카피에 배치' },
        { k: '연출', v: '과즙이 터지는 단면 클로즈업과 생식·조리 활용 컷으로 식욕 자극' },
        { k: '전환', v: '당도 기준·선별 크기 비교·보관법 안내로 신선식품 클레임 예방' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/3c9ba0f4fc585.jpg',
      url: 'https://www.idea-factory.co.kr/31',
    },
    {
      title: '유러피안 그린샐러드',
      cat: 'food',
      label: '신선식품',
      sub: '신선 샐러드 정기구독 · 커머스 상세페이지',
      desc: '매일 먹는 샐러드의 신선 관리·배송 구조와 식단 활용 장면을 깔끔한 에디토리얼 레이아웃으로 풀어낸 커머스 상세페이지입니다.',
      points: [
        { k: '기획', v: '무르기 쉬운 샐러드의 보관 고민을 세척·냉장 배송 구조로 정면 해결' },
        { k: '연출', v: '자연광 테이블 스타일링과 잎 채소 질감 컷으로 신선함 전달' },
        { k: '전환', v: '요일별 식단 조합·구성 중량 비교표로 재구매·묶음 구매 유도' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/4ee58c1a38a36.jpg',
      url: 'https://www.idea-factory.co.kr/27',
    },
    {
      title: '퓨어스펙 블랙라벨 오렌지',
      cat: 'food',
      label: '과일 · F&B',
      sub: '프리미엄 수입 과일 상세페이지',
      desc: '당도·선별 기준과 프리미엄 블랙라벨 포지셔닝을 선명한 비주얼 대비로 강조해 일반 과일과 확실히 차별화한 작업물입니다.',
      points: [
        { k: '기획', v: '일반 오렌지와 블랙라벨의 당도·과육 선별 격차를 숫자로 대비' },
        { k: '연출', v: '딥 블랙 배경 위 과즙 오렌지 컬러 대비로 프리미엄 인상 각인' },
        { k: '전환', v: '과수별 크기 가이드와 포장 안전성을 강조해 선물·가정용 전환 상승' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/a016d55b3d4ae.jpg',
      url: 'https://www.idea-factory.co.kr/21',
    },
    {
      title: 'Brand Zero 스탠드 미니히터',
      cat: 'living',
      label: '생활가전',
      sub: '소형 계절가전 전환형 상세페이지',
      desc: '발열 속도, 안전장치, 전기요금 등 겨울 가전 구매자가 가장 먼저 따지는 핵심 스펙을 직관적인 비교 구조로 설계했습니다.',
      points: [
        { k: '기획', v: '책상·발밑 냉기 고민을 3초 만에 짚고 즉각 발열 성능으로 연결' },
        { k: '연출', v: '원룸·오피스 실사용 공간 연출과 컴팩트한 비율 디테일 촬영' },
        { k: '전환', v: '전도 안전 스위치·소비전력·소음 수치를 비교 도식으로 명쾌히 정리' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/f248549f631a2.jpg',
      url: 'https://www.idea-factory.co.kr/29',
    },
    {
      title: 'Brand Zero 오방난로',
      cat: 'living',
      label: '생활가전',
      sub: '오방난로 특장점 구조화 상세페이지',
      desc: '5면 입체 난방 구조와 공간 활용 장면을 실생활 컷과 함께 구성해 높은 클릭 대비 구매 전환율을 만든 생활가전 상세페이지입니다.',
      points: [
        { k: '기획', v: '한쪽만 따뜻한 기존 난로의 불편함을 5면 개별 발열 구조로 해결' },
        { k: '연출', v: '거실·캠핑·매장 등 다용도 활용 장면과 발열 존 그래픽 강조' },
        { k: '전환', v: '단계별 전력 조절·안전망·KC 인증 정보를 체크리스트로 신뢰 확보' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/6de216dff761f.jpg',
      url: 'https://www.idea-factory.co.kr/26',
    },
    {
      title: 'Alair DIBO DRAWER',
      cat: 'living',
      label: '가구 · 수납',
      sub: '미니멀 수납 가구 브랜드 상세페이지',
      desc: '공간에 놓였을 때의 비율과 소재 디테일, 모듈 조합 방식을 미니멀 브랜드 무드로 완성한 수납 가구 상세페이지입니다.',
      points: [
        { k: '기획', v: '어지러운 수납 문제를 인테리어 오브제 수준의 모듈 가구로 재정의' },
        { k: '연출', v: '여백을 살린 건축적 조명과 표면 마감 클로즈업으로 브랜드 격상' },
        { k: '전환', v: '단수·컬러 조합 가이드와 정확한 실측 치수표로 구매 불확실성 제거' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/3c0331bbeac82.jpg',
      url: 'https://www.idea-factory.co.kr/24',
    },
    {
      title: 'VM-SF1300 18형 선풍기',
      cat: 'living',
      label: '생활가전',
      sub: '초강력 스탠드 선풍기 스펙 비교 상세페이지',
      desc: '풍량·날개 크기·저소음 모터를 수치와 시각 도식으로 명쾌하게 전달해 실용 가전 선택 고민을 줄인 상세페이지입니다.',
      points: [
        { k: '기획', v: '가정용 14형과 대형 18형의 바람 도달 거리 차이를 초반에 직관 비교' },
        { k: '연출', v: '공기 순환 흐름을 시각화한 그래픽과 실사용 거리 컷 결합' },
        { k: '전환', v: '모터 내구성·조립 방법·공간별 추천 기준을 깔끔하게 구조화' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250311/43a082feb5ed8.jpg',
      url: 'https://www.idea-factory.co.kr/23',
    },
    {
      title: '휴비스 듀라론 냉감패드',
      cat: 'living',
      label: '침구 · 리빙',
      sub: '100% 듀라론 쿨스킨 기능성 침구 상세페이지',
      desc: '정품 원사 인증, 접촉 냉감 수치, 세탁 관리 편의성까지 여름 기능성 침구의 신뢰 근거를 설득력 있게 정리했습니다.',
      points: [
        { k: '기획', v: '열대야 수면 불편에서 출발해 정품 100% 듀라론 원사 차이 입증' },
        { k: '연출', v: '원단 직조 확대 컷과 청량한 침실 스타일링으로 시원함 체감 유도' },
        { k: '전환', v: 'Q-MAX 냉감 수치·사이즈 매칭표·세탁 가이드를 한 번에 정리' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250311/a87f3b3eb0c9e.jpg',
      url: 'https://www.idea-factory.co.kr/20',
    },
    {
      title: 'GEOMAG MECHANICS',
      cat: 'goods',
      label: '교구 · 완구',
      sub: '글로벌 자석 교구 브랜드 상세페이지',
      desc: '스위스 글로벌 교구 브랜드의 정밀한 작동 원리와 아이의 창의력 발달 포인트를 부모 관점의 카피와 연출로 풀어냈습니다.',
      points: [
        { k: '기획', v: '단순 완구가 아닌 STEM 원리 학습 교구로 부모의 구매 명분 설계' },
        { k: '연출', v: '자력 회전 메커니즘 분해 컷과 단계별 조립 장면의 생생한 시각화' },
        { k: '전환', v: '연령별 추천 라인업·안전 인증 정보를 정리해 선물 선택 고민 축소' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/ed2c6cf74e9a7.jpg',
      url: 'https://www.idea-factory.co.kr/30',
    },
    {
      title: 'YIPEE × SYRACUSE 콜라보',
      cat: 'goods',
      label: '테이블웨어',
      sub: '시라쿠스 메이플 에디션 브랜드 상세페이지',
      desc: '컬래버레이션 테이블웨어만의 감성 테이블 스타일링과 패키지 가치를 브랜드 화보 톤으로 담아낸 작업물입니다.',
      points: [
        { k: '기획', v: '한정 에디션 콜라보 스토리와 일상 테이블 감도를 높이는 무드 강조' },
        { k: '연출', v: '브랜드 화보급 자연광 테이블 세팅과 유약·림 디테일 클로즈업' },
        { k: '전환', v: '세트 구성·선물 패키지·식기 관리 안내를 정갈하게 구성해 객단가 상승' },
      ],
      thumb: 'https://cdn.imweb.me/thumbnail/20250312/5bf1682eb2ddf.jpg',
      url: 'https://www.idea-factory.co.kr/28',
    },
  ];

  const filterBtns = [...document.querySelectorAll('.cat-filter-btn[data-pf-cat]')];
  const scopeInput = document.getElementById('f-scope');
  const inquirySec = document.getElementById('sub-inquiry-sec');
  const behavior = () => (isReducedMotion() ? 'auto' : 'smooth');

  const pfCarousel = createSpringCarousel({
    stageOuter: document.getElementById('pf-stage-outer'),
    stageEl: pfStage,
    filmstripEl: document.getElementById('pf-carousel-markers'),
    counterEl: document.getElementById('pf-carousel-counter'),
    statusEl: document.getElementById('pf-carousel-status'),
    prevButtons: [document.getElementById('pf-btn-prev'), document.getElementById('pf-float-prev')],
    nextButtons: [document.getElementById('pf-btn-next'), document.getElementById('pf-float-next')],
    isReducedMotion,
    allowPointerTilt: allowPointerParallax,
    screenshotMode,
    autoAdvanceMs: 5200,
    getItemLabel: (item) => item.title,
    renderSlideHTML: (item, idx, total) => {
      const pointsHtml = item.points.map((pt) => `<li><strong>${pt.k}</strong> · ${pt.v}</li>`).join('');
      const numStr = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

      return `
        <div class="stage-card">
          <a class="stage-thumb-link is-cover" href="${item.url}" target="_blank" rel="noopener noreferrer" draggable="false" aria-label="${item.title} 전체 시안 보기">
            <img src="${item.thumb}" alt="${item.title} 상세페이지 포트폴리오 대표 썸네일" draggable="false" loading="${(idx <= 2 || idx >= total - 2) ? 'eager' : 'lazy'}">
            <span class="stage-open-pill">전체 시안 열기 -></span>
          </a>
          <div class="stage-detail">
            <div class="stage-meta">
              <span class="stage-cat-tag">${item.label}</span>
              <span class="stage-num-tag">${numStr}</span>
            </div>
            <h3 class="stage-title">${item.title}</h3>
            <p class="stage-sub">${item.sub}</p>
            <p class="stage-desc">${item.desc}</p>
            <ul class="stage-points">${pointsHtml}</ul>
            <div class="stage-actions">
              <a class="btn-cta-gold" href="${item.url}" target="_blank" rel="noopener noreferrer">전체 시안 보기 -></a>
              <button type="button" class="btn-cta-dark" data-pf-inquire="${item.title}">비슷한 상세페이지 문의</button>
            </div>
          </div>
        </div>
      `;
    },
    renderFilmstripHTML: (item, idx) => `
      <span class="filmstrip-mini"><img src="${item.thumb}" alt="" loading="lazy"></span>
      <span class="filmstrip-txt">
        <span class="filmstrip-num">${String(idx + 1).padStart(2, '0')}</span>
        <span class="filmstrip-name">${item.title}</span>
      </span>
    `,
  });

  function renderPortfolioCat(catKey) {
    const list = catKey === 'all' ? PORTFOLIOS : PORTFOLIOS.filter((p) => p.cat === catKey);
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.pfCat === catKey ? 'true' : 'false'));
    pfCarousel.setItems(list);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pf-inquire]');
    if (!btn) return;
    if (scopeInput) scopeInput.value = `${btn.getAttribute('data-pf-inquire')} 스타일 상세페이지`;
    inquirySec?.scrollIntoView({ behavior: behavior() });
    setTimeout(() => document.getElementById('f-company')?.focus({ preventScroll: true }), isReducedMotion() ? 40 : 400);
  });

  filterBtns.forEach((b) => b.addEventListener('click', () => renderPortfolioCat(b.dataset.pfCat || 'all')));
  renderPortfolioCat('all');
}

// =========================================================================
// 2. LIVING 2.5D HERO AMBIENT MOTION & SCROLL HAIRLINE
// =========================================================================
const heroFar = document.getElementById('hero-far');
const heroMid = document.getElementById('hero-mid');
const heroNear = document.getElementById('hero-near');
const hairline = document.getElementById('sub-hairline-fill');

let tPtrX = 0;
let tPtrY = 0;
let ptrX = 0;
let ptrY = 0;
let tAmb = 0;
let lastTs = 0;

window.addEventListener('pointermove', (e) => {
  if (!allowPointerParallax()) return;
  tPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
  tPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

window.addEventListener('pointerleave', () => { tPtrX = 0; tPtrY = 0; });

function syncHairline() {
  if (!hairline) return;
  const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  hairline.style.transform = `scaleX(${Math.max(0, Math.min(1, window.scrollY / maxY)).toFixed(4)})`;
}
window.addEventListener('scroll', syncHairline, { passive: true });

function tick(ts) {
  const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
  lastTs = ts;
  tAmb += dt;
  if (!isReducedMotion() && !screenshotMode) {
    const a = 1 - Math.exp(-9.5 * dt);
    ptrX += (tPtrX - ptrX) * a;
    ptrY += (tPtrY - ptrY) * a;
    const dx = Math.sin(tAmb * 0.44) * 0.24 + Math.sin(tAmb * 0.19) * 0.08;
    const dy = Math.cos(tAmb * 0.34) * 0.18;
    const px = (allowPointerParallax() ? ptrX * 1.15 : 0) + dx;
    const py = (allowPointerParallax() ? ptrY * 1.15 : 0) + dy;
    const br = Math.sin(tAmb * 0.5) * 0.01;
    const sr = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    if (heroFar) heroFar.style.transform = `translate3d(${(-px * 8).toFixed(2)}px, ${(sr * 24 - py * 5).toFixed(2)}px, 0) scale(${(1.06 + br).toFixed(4)})`;
    if (heroMid) heroMid.style.transform = `translate3d(${(px * 15).toFixed(2)}px, ${(sr * 48 + py * 9).toFixed(2)}px, 0) scale(${(1.04 + sr * 0.04).toFixed(4)})`;
    if (heroNear) heroNear.style.transform = `translate3d(${(px * 24).toFixed(2)}px, ${(sr * 74 + py * 12).toFixed(2)}px, 0) scale(${(1.05 + sr * 0.06).toFixed(4)})`;
  }
  requestAnimationFrame(tick);
}

// =========================================================================
// 3. INQUIRY FORM & SPLIT-CURTAIN LOADER
// =========================================================================
const form = document.getElementById('sub-inquiry-form');
const feedback = document.getElementById('sub-form-feedback');
if (form && feedback) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const company = String(fd.get('company') || '').trim();
    const name = String(fd.get('name') || '').trim();
    const detail = String(fd.get('detail') || form.dataset.defaultType || '문의').trim();
    feedback.textContent = `${company} (${name}님)의 [${detail}] 문의가 접수 준비되었습니다. 대표 장지형 검토 후 빠르게 회신드리며, 급하신 경우 카카오톡 1:1 문의를 바로 이용해 주세요.`;
  });
}

const loader = document.getElementById('sub-loader');
const pFill = document.getElementById('sub-progress-fill');
const pText = document.getElementById('sub-percent');
const sText = document.getElementById('sub-status-text');
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function runLoader(ms) {
  return new Promise((resolve) => {
    const start = performance.now();
    function step(now) {
      const raw = Math.max(0, Math.min(1, (now - start) / ms));
      const eased = smoother(raw);
      if (pFill) pFill.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (pText) pText.textContent = `${String(Math.round(eased * 100)).padStart(2, '0')}%`;
      if (sText && eased > 0.78) sText.textContent = 'READY TO EXPLORE';
      if (raw < 1) requestAnimationFrame(step);
      else resolve();
    }
    requestAnimationFrame(step);
  });
}

async function boot() {
  syncHairline();
  if (screenshotMode || isReducedMotion()) {
    if (loader) loader.classList.add('is-opening', 'is-ready');
  } else {
    await Promise.all([
      document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
      runLoader(1350),
    ]);
    if (loader) {
      loader.classList.add('is-opening');
      setTimeout(() => loader.classList.add('is-ready'), 850);
    }
  }
  lastTs = performance.now();
  requestAnimationFrame(tick);
}

boot();
