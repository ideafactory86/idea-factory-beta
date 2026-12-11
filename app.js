(() => {
  'use strict';

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const params = new URLSearchParams(window.location.search);
  const screenshotMode = params.get('screenshot') === '1';
  const reducedMotionParam = params.get('reducedMotion') === '1';
  const forcedP = params.has('p') ? Number(params.get('p')) : null;

  if (screenshotMode) {
    document.body.classList.add('is-screenshot-mode');
  }

  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerMq = window.matchMedia('(pointer: coarse)');
  const isReducedMotion = () => reducedMotionParam || reducedMotionMq.matches;
  const allowPointerParallax = () => !isReducedMotion() && !coarsePointerMq.matches && !screenshotMode;

  const loader = document.getElementById('stage-loader');
  const loaderProgressFill = document.getElementById('loader-progress-fill');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderStatusText = document.getElementById('loader-status-text');
  const header = document.getElementById('site-header');
  const brandHomeBtn = document.getElementById('brand-home-btn');
  const stageSection = document.getElementById('stage-section');
  const hairlineFill = document.getElementById('scroll-hairline-fill');
  const hudSteps = [...document.querySelectorAll('.hud-step')];
  const hudFills = hudSteps.map((btn) => btn.querySelector('.hud-step-fill'));

  const els = {
    s1: document.getElementById('scene-1'),
    s1Scene: document.getElementById('s1-scene'),
    s1Mid: document.getElementById('s1-mid'),
    s1Near: document.getElementById('s1-near'),
    coverType: document.getElementById('cover-type-layer'),

    s2: document.getElementById('scene-2'),
    s2Scene: document.getElementById('s2-scene'),
    s2Mid: document.getElementById('s2-mid'),
    s2Near: document.getElementById('s2-near'),

    wipe23: document.getElementById('wipe-s2-s3'),
    wPillar: document.getElementById('w-pillar'),

    s3: document.getElementById('scene-3'),
    s3Scene: document.getElementById('s3-scene'),
    s3Near: document.getElementById('s3-near'),

    s4: document.getElementById('scene-4'),
    s4Scene: document.getElementById('s4-scene'),
    s4Mid: document.getElementById('s4-mid'),
    s4Near: document.getElementById('s4-near'),

    wipe45: document.getElementById('wipe-s4-s5'),
    wDoorLeft: document.getElementById('w-door-left'),
    wDoorRight: document.getElementById('w-door-right'),

    s5: document.getElementById('scene-5'),
    s5Scene: document.getElementById('s5-scene'),
    s5Mid: document.getElementById('s5-mid'),
    s5Near: document.getElementById('s5-near'),

    s6: document.getElementById('scene-6'),
    s6Scene: document.getElementById('s6-scene'),
    s6Near: document.getElementById('s6-near'),

    s7: document.getElementById('scene-7'),
    s7Scene: document.getElementById('s7-scene'),
    s7Near: document.getElementById('s7-near'),

    copy1: document.getElementById('copy-1'),
    copy2: document.getElementById('copy-2'),
    copy3: document.getElementById('copy-3'),
    copy4: document.getElementById('copy-4'),
    copy5: document.getElementById('copy-5'),
    copy6: document.getElementById('copy-6'),
    copy7: document.getElementById('copy-7'),
  };

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  // 7 Full-Screen 2.5D Chapters
  const CHAPTER_WINDOWS = [
    [0.00, 0.14], // CH 01 Opening
    [0.14, 0.29], // CH 02 All-in-One
    [0.29, 0.44], // CH 03 AEO·GEO
    [0.44, 0.59], // CH 04 I.F LAB Programs
    [0.59, 0.74], // CH 05 Design & Portfolio
    [0.74, 0.89], // CH 06 Reasonable Pricing
    [0.89, 1.00], // CH 07 Finale: 이제, 당신 차례입니다.
  ];

  // Silent, unhurried organic glide (~54s across all 7 chapters; unhurried 5.2s opening savor on "!dea factory", silky transitions, auto-resumes after user idle)
  const AUTOPLAY_STOPS = [
    { t: 0.0,  p: 0.000 },
    { t: 5.2,  p: 0.042 }, // Unhurried, breathing 5.2s opening savor on "!dea factory" monolith
    { t: 9.0,  p: 0.168 }, // Silky 3.8s push-through zoom into CH 02 All-in-One
    { t: 14.8, p: 0.232 }, // Comfortable reading glide on CH 02
    { t: 17.6, p: 0.318 }, // Concrete pillar wipe into CH 03 AEO·GEO
    { t: 23.8, p: 0.382 }, // Comfortable reading glide on CH 03 AEO·GEO
    { t: 26.6, p: 0.468 }, // Smooth zoom into CH 04 I.F LAB Programs
    { t: 33.0, p: 0.532 }, // Comfortable reading glide on CH 04 Programs
    { t: 35.8, p: 0.618 }, // Acoustic door wipe into CH 05 Design
    { t: 41.8, p: 0.682 }, // Comfortable reading glide on CH 05 Design
    { t: 44.6, p: 0.768 }, // Smooth glide into CH 06 Pricing
    { t: 50.6, p: 0.832 }, // Comfortable reading glide on CH 06 Pricing
    { t: 54.2, p: 0.960 }, // Golden portal opening into CH 07 Finale "이제, 당신 차례입니다."
  ];
  const AUTOPLAY_DURATION_S = AUTOPLAY_STOPS[AUTOPLAY_STOPS.length - 1].t;
  const RESUME_IDLE_MS = 3800;

  let targetP = Number.isFinite(forcedP) ? clamp01(forcedP) : 0;
  let currentP = targetP;
  let targetPtrX = 0;
  let targetPtrY = 0;
  let ptrX = 0;
  let ptrY = 0;

  let autoPlayActive = !screenshotMode && !isReducedMotion() && !Number.isFinite(forcedP);
  let autoPlayElapsed = 0;
  let lastRafTs = 0;
  let ambientTime = 0;
  let jumpAnim = null;
  let resumeTimer = null;
  let programmaticScrollUntil = 0;
  let lastExpectedScrollY = 0;
  let lastAutoScrollSyncTs = 0;

  function autoplayTimeToProgress(sec) {
    if (sec <= 0) return 0;
    if (sec >= AUTOPLAY_DURATION_S) return AUTOPLAY_STOPS[AUTOPLAY_STOPS.length - 1].p;
    for (let i = 0; i < AUTOPLAY_STOPS.length - 1; i++) {
      const a = AUTOPLAY_STOPS[i];
      const b = AUTOPLAY_STOPS[i + 1];
      if (sec <= b.t) {
        const frac = clamp01((sec - a.t) / (b.t - a.t));
        const isTransition = (b.p - a.p) > 0.08;
        return lerp(a.p, b.p, isTransition ? smoother(frac) : frac);
      }
    }
    return 0.96;
  }

  function progressToAutoplayTime(p) {
    const clamped = clamp01(p);
    if (clamped <= 0) return 0;
    if (clamped >= 0.96) return AUTOPLAY_DURATION_S;
    let lo = 0;
    let hi = AUTOPLAY_DURATION_S;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) * 0.5;
      if (autoplayTimeToProgress(mid) < clamped) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  function hasOpenDialog() {
    return Boolean(document.querySelector('dialog[open]'));
  }

  function scheduleAutoResume() {
    clearTimeout(resumeTimer);
    if (screenshotMode || isReducedMotion() || Number.isFinite(forcedP)) return;
    resumeTimer = setTimeout(() => {
      if (jumpAnim || hasOpenDialog()) {
        scheduleAutoResume();
        return;
      }
      const pNow = getScrollProgress();
      if (pNow >= 0.945) return; // Rest gently on Finale CTA
      currentP = pNow;
      targetP = pNow;
      autoPlayElapsed = progressToAutoplayTime(pNow);
      autoPlayActive = true;
    }, RESUME_IDLE_MS);
  }

  function getStageScrollMax() {
    if (!stageSection) return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.max(1, stageSection.offsetHeight - window.innerHeight);
  }

  function syncWindowScrollToP(p) {
    const nextY = Math.round(clamp01(p) * getStageScrollMax());
    if (nextY === Math.round(window.scrollY)) return;
    lastExpectedScrollY = nextY;
    programmaticScrollUntil = performance.now() + 80;
    window.scrollTo(0, nextY);
  }

  function pauseAutoPlay(allowResume = true) {
    autoPlayActive = false;
    targetP = getScrollProgress();
    if (allowResume) scheduleAutoResume();
    else clearTimeout(resumeTimer);
  }

  function setLayerVisible(node, visible) {
    if (!node) return;
    if (visible) {
      if (!node.classList.contains('is-active')) node.classList.add('is-active');
    } else if (node.classList.contains('is-active')) {
      node.classList.remove('is-active');
      if (node.style.clipPath && node.style.clipPath !== 'none') node.style.clipPath = 'none';
      if (node.style.opacity !== '') node.style.opacity = '';
    }
  }

  function setCopyBeat(el, opacity, tyPx, isCenter = false) {
    if (!el) return;
    const active = opacity > 0.015;
    if (active) {
      el.classList.add('is-active');
      el.inert = false;
      el.style.opacity = opacity.toFixed(3);
      const scale = 0.985 + 0.015 * opacity;
      el.style.transform = isCenter
        ? `translate3d(-50%, ${tyPx.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
        : `translate3d(0, ${tyPx.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    } else {
      el.classList.remove('is-active');
      el.inert = true;
      el.style.opacity = '0';
    }
  }

  function updateHudDock(p) {
    let activeIdx = 0;
    for (let i = 0; i < CHAPTER_WINDOWS.length; i++) {
      const [start, end] = CHAPTER_WINDOWS[i];
      if (p >= start && (p < end || i === CHAPTER_WINDOWS.length - 1)) {
        activeIdx = i;
      }
      const fillRatio = p <= start ? 0 : p >= end ? 1 : clamp01((p - start) / (end - start));
      if (hudFills[i]) hudFills[i].style.transform = `scaleX(${fillRatio.toFixed(3)})`;
    }
    hudSteps.forEach((btn, idx) => {
      if (idx === activeIdx) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
  }

  function renderFrame(p) {
    const reduced = isReducedMotion();
    const live = !screenshotMode && !reduced;
    const m = reduced ? 0.15 : 1;

    // Subtle organic ambient floating (living depth parallax without any UI label)
    const driftX = live ? (Math.sin(ambientTime * 0.42) * 0.26 + Math.sin(ambientTime * 0.19) * 0.10) : 0;
    const driftY = live ? (Math.cos(ambientTime * 0.33) * 0.19 + Math.cos(ambientTime * 0.16) * 0.06) : 0;
    const px = (allowPointerParallax() ? ptrX * 1.24 : 0) + driftX;
    const py = (allowPointerParallax() ? ptrY * 1.24 : 0) + driftY;
    const breathe = live ? Math.sin(ambientTime * 0.52) * 0.011 : 0;

    hairlineFill.style.transform = `scaleX(${clamp01(p).toFixed(4)})`;
    updateHudDock(p);

    const headerVisible = p >= 0.065;
    if (headerVisible) {
      header.classList.add('is-visible');
      header.inert = false;
    } else {
      header.classList.remove('is-visible');
      header.inert = true;
    }

    // CH 01: OPENING COVER (0.00 .. 0.15)
    const s1Active = p < 0.155;
    setLayerVisible(els.s1, s1Active);
    if (s1Active) {
      const restT = seg(p, 0.0, 0.095);
      const t1 = smoother(seg(p, 0.095, 0.145));

      els.s1Scene.style.transform = `translate3d(${(-px * 7).toFixed(2)}px, ${(-py * 5).toFixed(2)}px, 0) scale(${(lerp(1.06, 1.15, restT) + t1 * 0.18 * m + breathe).toFixed(4)})`;
      els.s1.style.opacity = (1 - smoother(seg(p, 0.105, 0.145))).toFixed(3);

      const titleFade = 1 - smoother(seg(p, 0.048, 0.115));
      els.coverType.style.opacity = titleFade.toFixed(3);
      els.coverType.style.transform = `translate3d(${(px * 4).toFixed(2)}px, ${(-(restT * 6.5 + t1 * 9) * m).toFixed(2)}%, 0) scale(${(1 + restT * 0.04 * m).toFixed(4)})`;

      els.s1Mid.style.opacity = (1 - t1 * 0.65).toFixed(3);
      els.s1Mid.style.transform = `translate3d(${(px * 15).toFixed(2)}px, calc(${((restT * 4.5 + t1 * 56) * m).toFixed(2)}% + ${Math.max(0, py * 9).toFixed(2)}px), 0) scale(${(1.04 + restT * 0.06 * m + t1 * 0.16 * m).toFixed(4)})`;

      els.s1Near.style.opacity = (1 - smoother(seg(p, 0.11, 0.145))).toFixed(3);
      els.s1Near.style.transform = `translate3d(${(px * 24).toFixed(2)}px, ${(py * 11).toFixed(2)}px, 0) scale(${(1.04 + restT * 0.10 * m + t1 * 0.92 * m).toFixed(4)})`;
    }
    const c1Out = 1 - smoother(seg(p, 0.055, 0.105));
    setCopyBeat(els.copy1, c1Out, reduced ? 0 : (1 - c1Out) * 18, true);

    // CH 02: ALL-IN-ONE (0.095 .. 0.305)
    const s2Active = p >= 0.095 && p < 0.305;
    setLayerVisible(els.s2, s2Active);
    if (s2Active) {
      const enterT = smoother(seg(p, 0.095, 0.145));
      const beatT = seg(p, 0.14, 0.27);
      els.s2.style.opacity = '1';
      els.s2.style.clipPath = 'none';
      els.s2Scene.style.transform = `translate3d(calc(${(lerp(1.5, -1.8, beatT) * m).toFixed(2)}% + ${(-px * 7).toFixed(2)}px), ${(-py * 5).toFixed(2)}px, 0) scale(${(lerp(1.13, 1.07, enterT) + beatT * 0.07 * m + breathe).toFixed(4)})`;
      const midTx = Math.max(0, (lerp(10, 1.5, enterT) - beatT * 1.2 + Math.max(0, px * 1.4)) * m);
      const midTy = Math.max(0, (lerp(12, 1.5, enterT) - beatT * 1.0 + Math.max(0, py * 1.0)) * m);
      els.s2Mid.style.transform = `translate3d(${midTx.toFixed(2)}%, ${midTy.toFixed(2)}%, 0) scale(${(1.04 + beatT * 0.05 * m).toFixed(4)})`;
      els.s2Near.style.transform = `translate3d(${(lerp(-7.5, -13.5, beatT) * m + px * 2.1).toFixed(2)}%, ${Math.min(0, lerp(-8, -1.2, enterT) * m - Math.max(0, -py * 0.8)).toFixed(2)}%, 0) scale(${(1.06 + beatT * 0.07 * m).toFixed(4)})`;
    }
    const c2In = smoother(seg(p, 0.125, 0.16));
    const c2Out = 1 - smoother(seg(p, 0.24, 0.275));
    setCopyBeat(els.copy2, Math.min(c2In, c2Out), reduced ? 0 : (1 - c2In) * 18 - (1 - c2Out) * 12);

    // TRANSITION 2: CONCRETE PILLAR WIPE (0.25 .. 0.30)
    const wipe23Active = p >= 0.25 && p <= 0.30;
    setLayerVisible(els.wipe23, wipe23Active);
    let s3ClipLeftPct = 0;
    if (wipe23Active) {
      const wt = smoother(seg(p, 0.25, 0.30));
      const pillarTx = lerp(69, -69, wt);
      els.wPillar.style.transform = `translate3d(${pillarTx.toFixed(3)}%, 0, 0) scale(1.04)`;
      s3ClipLeftPct = Math.max(0, Math.min(100, 50 + pillarTx));
    }

    // CH 03: AEO · GEO (NEW 4K GEMINI 2.5D SCENE, 0.25 .. 0.455)
    const s3Active = p >= 0.25 && p < 0.455;
    setLayerVisible(els.s3, s3Active);
    if (s3Active) {
      const beatT = seg(p, 0.295, 0.42);
      const exitT = smoother(seg(p, 0.40, 0.45));
      els.s3.style.opacity = (1 - smoother(seg(p, 0.405, 0.45))).toFixed(3);
      els.s3.style.clipPath = wipe23Active ? `inset(0 0 0 ${s3ClipLeftPct.toFixed(3)}%)` : 'none';
      els.s3Scene.style.transform = `translate3d(calc(${(lerp(1.2, -1.6, beatT) * m).toFixed(2)}% + ${(-px * 7).toFixed(2)}px), ${(-py * 5).toFixed(2)}px, 0) scale(${(1.06 + beatT * 0.08 * m + exitT * 0.1 * m + breathe).toFixed(4)})`;
      const nearTx = Math.max(0, (lerp(5, 0.8, beatT) * m) + Math.max(0, px * 2.2) + exitT * 24 * m);
      const nearTy = Math.max(0, (lerp(6, 1.0, beatT) * m) + Math.max(0, py * 1.4) + exitT * 18 * m);
      els.s3Near.style.opacity = (1 - exitT * 0.72).toFixed(3);
      els.s3Near.style.transform = `translate3d(${nearTx.toFixed(2)}%, ${nearTy.toFixed(2)}%, 0) scale(${(1.05 + beatT * 0.07 * m + exitT * 0.12 * m).toFixed(4)})`;
    }
    const c3In = smoother(seg(p, 0.285, 0.318));
    const c3Out = 1 - smoother(seg(p, 0.39, 0.42));
    setCopyBeat(els.copy3, Math.min(c3In, c3Out), reduced ? 0 : (1 - c3In) * 18 - (1 - c3Out) * 12);

    // CH 04: I.F LAB PROGRAMS (0.40 .. 0.575, hidden right when acoustic doors close at 0.575!)
    const s4Active = p >= 0.40 && p < 0.575;
    setLayerVisible(els.s4, s4Active);
    if (s4Active) {
      const enterT = smoother(seg(p, 0.40, 0.45));
      const beatT = seg(p, 0.445, 0.58);
      els.s4.style.opacity = '1';
      els.s4.style.clipPath = 'none';
      els.s4Scene.style.transform = `translate3d(calc(${(lerp(-1.4, 1.8, beatT) * m).toFixed(2)}% + ${(-px * 7).toFixed(2)}px), ${(-py * 5).toFixed(2)}px, 0) scale(${(lerp(1.12, 1.07, enterT) + beatT * 0.07 * m + breathe).toFixed(4)})`;
      const midTx = Math.min(0, lerp(-5.5, -0.5, beatT) * m + Math.min(0, px * 1.4));
      const midTy = Math.max(0, lerp(5.5, 0.8, beatT) * m + Math.max(0, py * 1.0));
      els.s4Mid.style.transform = `translate3d(${midTx.toFixed(2)}%, ${midTy.toFixed(2)}%, 0) scale(${(1.04 + beatT * 0.05 * m).toFixed(4)})`;
      const nearTx = Math.min(0, lerp(-0.5, -5.8, beatT) * m - Math.max(0, -px * 2.2));
      els.s4Near.style.transform = `translate3d(${nearTx.toFixed(2)}%, ${(py * 6).toFixed(2)}px, 0) scale(${(1.05 + beatT * 0.07 * m).toFixed(4)})`;
    }
    const c4In = smoother(seg(p, 0.435, 0.468));
    const c4Out = 1 - smoother(seg(p, 0.54, 0.568));
    setCopyBeat(els.copy4, Math.min(c4In, c4Out), reduced ? 0 : (1 - c4In) * 18 - (1 - c4Out) * 12);

    // TRANSITION 4: ACOUSTIC STUDIO PARTING DOORS (0.55 .. 0.60)
    const wipe45Active = p >= 0.55 && p <= 0.60;
    setLayerVisible(els.wipe45, wipe45Active);
    if (wipe45Active) {
      const openAmt = p <= 0.575
        ? 1 - smoother(seg(p, 0.55, 0.575))
        : smoother(seg(p, 0.575, 0.60));
      const shiftPct = openAmt * 54;
      els.wDoorLeft.style.transform = `translate3d(${(-shiftPct).toFixed(3)}%, 0, 0) scaleX(1.83) scaleY(1.04)`;
      els.wDoorRight.style.transform = `translate3d(${shiftPct.toFixed(3)}%, 0, 0) scaleX(1.83) scaleY(1.04)`;
    }

    // CH 05: DESIGN & PORTFOLIO (0.575 .. 0.755)
    const s5Active = p >= 0.575 && p < 0.755;
    setLayerVisible(els.s5, s5Active);
    if (s5Active) {
      const beatT = seg(p, 0.60, 0.72);
      const exitT = smoother(seg(p, 0.70, 0.75));
      els.s5.style.opacity = (1 - smoother(seg(p, 0.705, 0.75))).toFixed(3);
      els.s5Scene.style.transform = `translate3d(calc(${(lerp(-1.2, 1.6, beatT) * m).toFixed(2)}% + ${(-px * 7).toFixed(2)}px), ${(-py * 5).toFixed(2)}px, 0) scale(${(1.07 + beatT * 0.08 * m + exitT * 0.1 * m + breathe).toFixed(4)})`;
      const midTx = Math.max(0, lerp(5, 0.6, beatT) * m + exitT * 24 * m + Math.max(0, px * 1.4));
      const midTy = Math.max(0, lerp(4, 0.6, beatT) * m + exitT * 30 * m + Math.max(0, py * 1.0));
      els.s5Mid.style.transform = `translate3d(${midTx.toFixed(2)}%, ${midTy.toFixed(2)}%, 0) scale(${(1.04 + beatT * 0.05 * m).toFixed(4)})`;
      const nearTx = Math.max(0, lerp(0.5, 4.5, beatT) * m + exitT * 42 * m + Math.max(0, px * 2.2));
      els.s5Near.style.opacity = (1 - exitT * 0.75).toFixed(3);
      els.s5Near.style.transform = `translate3d(${nearTx.toFixed(2)}%, ${(py * 6).toFixed(2)}px, 0) scale(${(1.05 + beatT * 0.06 * m + exitT * 0.14 * m).toFixed(4)})`;
    }
    const c5In = smoother(seg(p, 0.59, 0.62));
    const c5Out = 1 - smoother(seg(p, 0.69, 0.72));
    setCopyBeat(els.copy5, Math.min(c5In, c5Out), reduced ? 0 : (1 - c5In) * 18 - (1 - c5Out) * 12);

    // CH 06: REASONABLE PRICING (NEW 4K GEMINI 2.5D VAULT SCENE, 0.70 .. 0.905)
    const s6Active = p >= 0.70 && p < 0.905;
    setLayerVisible(els.s6, s6Active);
    if (s6Active) {
      const enterT = smoother(seg(p, 0.70, 0.75));
      const beatT = seg(p, 0.745, 0.87);
      const exitT = smoother(seg(p, 0.85, 0.90));
      els.s6.style.opacity = (1 - smoother(seg(p, 0.855, 0.90))).toFixed(3);
      els.s6Scene.style.transform = `translate3d(calc(${(lerp(1.4, -1.5, beatT) * m).toFixed(2)}% + ${(-px * 7).toFixed(2)}px), ${(-py * 5).toFixed(2)}px, 0) scale(${(lerp(1.12, 1.06, enterT) + beatT * 0.07 * m + exitT * 0.12 * m + breathe).toFixed(4)})`;
      const nearTx = Math.max(0, (lerp(6, 0.8, beatT) * m) + Math.max(0, px * 2.0) + exitT * 26 * m);
      const nearTy = Math.max(0, (lerp(7, 1.0, beatT) * m) + Math.max(0, py * 1.4) + exitT * 20 * m);
      els.s6Near.style.opacity = (1 - exitT * 0.72).toFixed(3);
      els.s6Near.style.transform = `translate3d(${nearTx.toFixed(2)}%, ${nearTy.toFixed(2)}%, 0) scale(${(1.05 + beatT * 0.06 * m + exitT * 0.12 * m).toFixed(4)})`;
    }
    const c6In = smoother(seg(p, 0.735, 0.768));
    const c6Out = 1 - smoother(seg(p, 0.84, 0.87));
    setCopyBeat(els.copy6, Math.min(c6In, c6Out), reduced ? 0 : (1 - c6In) * 18 - (1 - c6Out) * 12);

    // CH 07: FINALE "이제, 당신 차례입니다." (NEW 4K GEMINI 2.5D GOLDEN PORTAL, 0.85 .. 1.00)
    const s7Active = p >= 0.85;
    setLayerVisible(els.s7, s7Active);
    if (s7Active) {
      const enterT = smoother(seg(p, 0.85, 0.91));
      const beatT = seg(p, 0.90, 1.0);
      els.s7.style.opacity = '1';
      els.s7Scene.style.transform = `translate3d(${(-px * 6).toFixed(2)}px, calc(${(lerp(2.0, 0, enterT) * m - beatT * 0.8 * m).toFixed(2)}% + ${(-py * 4).toFixed(2)}px), 0) scale(${(lerp(1.12, 1.06, enterT) + beatT * 0.05 * m + breathe).toFixed(4)})`;
      // Scale 1.36+ pushes symmetrical outer pillar framing flush against left/right screen edges
      const pillarScale = lerp(1.30, 1.38, enterT) + beatT * 0.06 * m;
      els.s7Near.style.transform = `translate3d(${(px * 18).toFixed(2)}px, ${(py * 7).toFixed(2)}px, 0) scale(${pillarScale.toFixed(4)})`;
    }
    const c7In = smoother(seg(p, 0.885, 0.925));
    setCopyBeat(els.copy7, c7In, reduced ? 0 : (1 - c7In) * 20, true);
  }

  function getScrollProgress() {
    return clamp01(window.scrollY / getStageScrollMax());
  }

  function glideToProgress(destP) {
    pauseAutoPlay();
    const clamped = clamp01(destP);
    if (isReducedMotion()) {
      currentP = clamped;
      targetP = clamped;
      syncWindowScrollToP(clamped);
      renderFrame(currentP);
      return;
    }
    const dist = Math.abs(clamped - currentP);
    const duration = Math.max(0.55, Math.min(1.5, 0.55 + dist * 1.25));
    jumpAnim = { startP: currentP, endP: clamped, elapsed: 0, duration };
    targetP = clamped;
  }

  brandHomeBtn.addEventListener('click', () => glideToProgress(0));

  hudSteps.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = Number(btn.getAttribute('data-target-p'));
      if (Number.isFinite(p)) glideToProgress(p);
    });
  });

  const cancelAutoMotion = () => {
    if (jumpAnim) {
      jumpAnim = null;
      syncWindowScrollToP(currentP);
      targetP = currentP;
    }
    pauseAutoPlay(true);
  };

  window.addEventListener('wheel', cancelAutoMotion, { passive: true });
  window.addEventListener('touchstart', cancelAutoMotion, { passive: true });
  window.addEventListener('mousedown', (e) => {
    if (e.clientX >= window.innerWidth - 24) cancelAutoMotion();
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)) {
      cancelAutoMotion();
    }
  });

  window.addEventListener('scroll', () => {
    if (Number.isFinite(forcedP) && screenshotMode) return;
    if (performance.now() < programmaticScrollUntil && Math.abs(window.scrollY - lastExpectedScrollY) <= 4) return;
    if (autoPlayActive || jumpAnim) {
      cancelAutoMotion();
    }
    targetP = getScrollProgress();
    scheduleAutoResume();
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (!allowPointerParallax()) return;
    targetPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    targetPtrX = 0;
    targetPtrY = 0;
  });

  function tick(ts) {
    const dt = lastRafTs ? Math.min(0.05, Math.max(0.001, (ts - lastRafTs) / 1000)) : 0.016;
    lastRafTs = ts;
    ambientTime += dt;

    if (screenshotMode || isReducedMotion()) {
      currentP = targetP;
      ptrX = 0;
      ptrY = 0;
    } else {
      if (jumpAnim) {
        jumpAnim.elapsed += dt;
        const frac = clamp01(jumpAnim.elapsed / jumpAnim.duration);
        currentP = lerp(jumpAnim.startP, jumpAnim.endP, smoother(frac));
        targetP = currentP;
        syncWindowScrollToP(currentP);
        if (frac >= 1) {
          currentP = jumpAnim.endP;
          targetP = currentP;
          jumpAnim = null;
          syncWindowScrollToP(currentP);
          scheduleAutoResume();
        }
      } else if (autoPlayActive) {
        autoPlayElapsed += dt;
        const nextP = autoplayTimeToProgress(autoPlayElapsed);
        const followAlpha = 1 - Math.exp(-8.5 * dt);
        currentP += (nextP - currentP) * followAlpha;
        targetP = currentP;
        if (ts - lastAutoScrollSyncTs > 65) {
          syncWindowScrollToP(currentP);
          lastAutoScrollSyncTs = ts;
        }
        if (autoPlayElapsed >= AUTOPLAY_DURATION_S) {
          currentP = 0.96;
          targetP = 0.96;
          syncWindowScrollToP(0.96);
          autoPlayActive = false;
        }
      } else {
        const scrollAlpha = 1 - Math.exp(-13.5 * dt);
        currentP += (targetP - currentP) * scrollAlpha;
        if (Math.abs(targetP - currentP) < 0.00008) currentP = targetP;
      }

      const ptrAlpha = 1 - Math.exp(-10.5 * dt);
      ptrX += (targetPtrX - ptrX) * ptrAlpha;
      ptrY += (targetPtrY - ptrY) * ptrAlpha;
    }

    renderFrame(currentP);
    if (!screenshotMode) {
      requestAnimationFrame(tick);
    }
  }

  // =========================================================================
  // NATIVE <dialog> MODALS WITH FALLBACKS
  // =========================================================================
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) return false;
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
  }

  async function closeTopLayer(dialog) {
    if (!dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 1000)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }

  document.querySelectorAll('dialog.brand-dialog').forEach((dialog) => {
    dialog.addEventListener('cancel', (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeTopLayer(dialog);
      }
    });
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
                       rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
        if (!inside) closeTopLayer(dialog);
      });
    }
  });

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cancelAutoMotion();
      const target = document.getElementById(btn.getAttribute('data-open-dialog'));
      if (target && !target.open) target.showModal();
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dialog = btn.closest('dialog');
      if (dialog) closeTopLayer(dialog);
    });
  });

  document.querySelectorAll('[data-switch-dialog]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const current = btn.closest('dialog');
      const next = document.getElementById(btn.getAttribute('data-switch-dialog'));
      if (current) await closeTopLayer(current);
      if (next && !next.open) next.showModal();
    });
  });

  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(contactForm);
      const company = String(fd.get('company') || '').trim();
      const name = String(fd.get('name') || '').trim();
      const type = String(fd.get('type') || '').trim();
      formFeedback.textContent = `${company} (${name}님)의 [${type}] 문의가 접수 준비되었습니다. 대표 장지형 검토 후 빠르게 회신드리며, 급하신 경우 카카오톡 1:1 문의를 바로 이용해 주세요.`;
    });
  }

  // =========================================================================
  // BOOT READINESS & I.F ANTICIPATION LOADER
  // =========================================================================
  function waitForImage(img, timeoutMs = 12000) {
    if (!img || (img.complete && img.naturalWidth > 0)) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        img.removeEventListener('load', done);
        img.removeEventListener('error', done);
        resolve();
      };
      const timer = setTimeout(done, timeoutMs);
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function warmDecodeOffscreenLayers() {
    if (screenshotMode) return;
    const offscreenImgs = [...document.querySelectorAll('.scene:not(.is-active) img, .wipe-layer img')];
    let idx = 0;
    const decodeNext = () => {
      if (idx >= offscreenImgs.length) return;
      const img = offscreenImgs[idx++];
      const done = () => setTimeout(decodeNext, 30);
      if (typeof img.decode === 'function') {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    setTimeout(decodeNext, 120);
  }

  function runAnticipationLoader(durationMs) {
    return new Promise((resolve) => {
      const start = performance.now();
      const phases = [
        [0.00, 'INITIALIZING BRAND EXPERIENCE'],
        [0.34, 'ALIGNING DESIGN · AEO · GEO'],
        [0.68, 'LOADING I.F LAB AUTOMATION'],
        [0.92, 'READY TO EXPLORE'],
      ];
      function step(now) {
        const raw = clamp01((now - start) / durationMs);
        const eased = smoother(raw);
        if (loaderProgressFill) loaderProgressFill.style.transform = `scaleX(${eased.toFixed(4)})`;
        if (loaderPercent) loaderPercent.textContent = `${String(Math.round(eased * 100)).padStart(2, '0')}%`;
        if (loaderStatusText) {
          let label = phases[0][1];
          for (const [th, txt] of phases) if (eased >= th) label = txt;
          loaderStatusText.textContent = label;
        }
        if (raw < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  async function boot() {
    if (Number.isFinite(forcedP)) {
      window.scrollTo(0, Math.round(clamp01(forcedP) * getStageScrollMax()));
      targetP = clamp01(forcedP);
      currentP = targetP;
    } else if (!screenshotMode) {
      window.scrollTo(0, 0);
      targetP = 0;
      currentP = 0;
    }

    renderFrame(currentP);

    const visibleImgs = [...document.querySelectorAll('.scene.is-active img, .wipe-layer.is-active img')];
    const minLogoHold = (screenshotMode || isReducedMotion())
      ? Promise.resolve()
      : runAnticipationLoader(2250);

    await Promise.all([
      ...visibleImgs.map((img) => waitForImage(img)),
      document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
      minLogoHold,
    ]);

    if (screenshotMode) {
      loader.style.display = 'none';
      renderFrame(currentP);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      document.body.id = 'screenshot-ready';
    } else {
      lastRafTs = performance.now();
      requestAnimationFrame(tick);
      warmDecodeOffscreenLayers();
      loader.classList.add('is-opening');
      setTimeout(() => loader.classList.add('is-ready'), isReducedMotion() ? 180 : 940);
    }
  }

  boot();
})();
