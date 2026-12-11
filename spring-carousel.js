/**
 * Cinematic 2.5D Damped-Spring Coverflow Carousel Engine
 * - Silky underdamped spring overshoot & settle (natural bounce feel)
 * - Peeking 3D neighbor cards with inner thumbnail parallax + desktop pointer tilt
 * - 1:1 finger/mouse drag with momentum flick & rubber-band elasticity
 * - Full keyboard, ARIA status, category filter rebuild, and reduced-motion support
 */
export function createSpringCarousel({
  stageOuter,
  stageEl,
  filmstripEl,
  counterEl,
  statusEl,
  prevButtons = [],
  nextButtons = [],
  renderSlideHTML,
  renderFilmstripHTML,
  getItemLabel,
  isReducedMotion,
  allowPointerTilt,
  screenshotMode = false,
  autoAdvanceMs = 0,
}) {
  // Underdamped harmonic spring tuned for luxury smooth bounce (~4% delicate overshoot)
  const STIFFNESS = 185;
  const DAMPING = 19.2;

  let items = [];
  let slideEls = [];
  let thumbImgs = [];
  let filmBtns = [];

  let pos = 0;
  let vel = 0;
  let target = 0;
  let activeIdx = 0;
  let total = 0;
  let hasInteracted = false;

  // Drag / Swipe state
  let dragging = false;
  let dragLocked = false;
  let dragCancelled = false;
  let startX = 0;
  let startY = 0;
  let startPos = 0;
  let lastX = 0;
  let lastMoveTime = 0;
  let dragVelocity = 0;
  let suppressClickUntil = 0;

  // Ambient + pointer micro-tilt
  let ambientT = 0;
  let ptrX = 0;
  let ptrY = 0;
  let targetPtrX = 0;
  let targetPtrY = 0;
  let lastRaf = 0;
  let wheelCooldown = 0;
  let isHovering = false;
  let isInView = true;
  let lastInteractTs = performance.now();

  const markUserActivity = () => {
    lastInteractTs = performance.now();
  };

  stageOuter.addEventListener('pointerenter', () => { isHovering = true; });
  stageOuter.addEventListener('pointerleave', () => { isHovering = false; markUserActivity(); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) isInView = entry.isIntersecting;
    }, { threshold: 0.3 });
    io.observe(stageOuter);
  }

  const canLoop = () => total >= 3;

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function shortestDelta(from, to) {
    let d = to - from;
    if (canLoop()) {
      const half = total / 2;
      while (d > half) d -= total;
      while (d < -half) d += total;
    }
    return d;
  }

  function updateStageHeight() {
    if (!slideEls.length) return;
    const currentSlide = slideEls[activeIdx] || slideEls[0];
    if (!currentSlide) return;
    const h = currentSlide.offsetHeight;
    if (h > 200) {
      stageEl.style.height = `${Math.ceil(h + 8)}px`;
    }
  }

  function syncActiveUI(newIdx, scrollFilmstrip = false) {
    if (total === 0) return;
    const norm = canLoop() ? mod(newIdx, total) : Math.max(0, Math.min(total - 1, newIdx));
    const changed = norm !== activeIdx;
    activeIdx = norm;

    if (counterEl) {
      counterEl.textContent = `${String(norm + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }

    filmBtns.forEach((btn, i) => {
      if (i === norm) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });

    if (scrollFilmstrip && filmBtns[norm] && filmstripEl.scrollWidth > filmstripEl.clientWidth) {
      const btn = filmBtns[norm];
      const targetLeft = Math.max(0, btn.offsetLeft - (filmstripEl.clientWidth - btn.offsetWidth) / 2);
      filmstripEl.scrollTo({ left: targetLeft, behavior: isReducedMotion() ? 'auto' : 'smooth' });
    }

    if (changed && hasInteracted && statusEl && items[norm]) {
      statusEl.textContent = `${total}개 중 ${norm + 1}번째: ${getItemLabel(items[norm])}`;
    }

    updateStageHeight();
  }

  function goTo(index, instant = false) {
    if (total === 0) return;
    if (!instant) markUserActivity();
    hasInteracted = !instant;
    let nextTarget;
    if (canLoop()) {
      const currMod = mod(Math.round(target), total);
      const delta = shortestDelta(currMod, mod(index, total));
      nextTarget = Math.round(target) + delta;
    } else {
      nextTarget = Math.max(0, Math.min(total - 1, index));
    }

    target = nextTarget;
    if (instant || isReducedMotion() || screenshotMode) {
      pos = target;
      vel = 0;
    }
    syncActiveUI(canLoop() ? mod(Math.round(target), total) : Math.round(target), !instant);
    layoutSlides();
  }

  function step(dir, fromAuto = false) {
    if (total < 2) return;
    if (!fromAuto) {
      hasInteracted = true;
      markUserActivity();
    }
    if (canLoop()) {
      target = Math.round(target) + dir;
      // Add subtle directional impulse so rapid clicks feel responsive & lively
      vel += dir * 2.2;
    } else {
      target = mod(Math.round(target) + dir, total);
    }
    if (isReducedMotion() || screenshotMode) {
      pos = target;
      vel = 0;
    }
    syncActiveUI(canLoop() ? mod(Math.round(target), total) : Math.round(target), true);
    layoutSlides();
  }

  function layoutSlides() {
    if (!slideEls.length) return;
    const reduced = isReducedMotion() || screenshotMode;
    const stageW = stageEl.clientWidth || window.innerWidth;
    const cardW = slideEls[0].offsetWidth || Math.min(1160, stageW * 0.78);
    const gap = stageW < 760 ? 14 : Math.min(44, Math.max(22, stageW * 0.022));
    const stepPx = cardW * (stageW < 760 ? 0.96 : 0.92) + gap;

    const liveFloatX = reduced ? 0 : Math.sin(ambientT * 0.45) * 4.5;
    const liveFloatY = reduced ? 0 : Math.cos(ambientT * 0.36) * 3.5;
    const tiltX = reduced ? 0 : ptrX * 2.2;
    const tiltY = reduced ? 0 : ptrY * -1.8;

    const currentCenterMod = canLoop() ? mod(Math.round(pos), total) : Math.max(0, Math.min(total - 1, Math.round(pos)));

    for (let i = 0; i < total; i++) {
      const slide = slideEls[i];
      let d;
      if (canLoop()) {
        d = shortestDelta(mod(pos, total), i);
      } else {
        d = i - pos;
      }

      const absD = Math.abs(d);
      const visible = absD <= 2.15;
      slide.classList.toggle('is-visible', visible);
      const isCenter = i === currentCenterMod && absD < 0.45;
      slide.classList.toggle('is-center', isCenter);

      if (!visible) continue;

      const tx = d * stepPx;
      const clampedAbs = Math.min(1.4, absD);
      const scale = 1 - Math.min(1, absD) * (stageW < 760 ? 0.09 : 0.13);
      const opacity = 1 - Math.min(1, absD) * 0.56;
      const rotY = reduced ? 0 : Math.max(-15, Math.min(15, -d * 10.5)) + (isCenter ? tiltX : 0);
      const rotX = isCenter && !reduced ? tiltY : 0;
      const tz = -clampedAbs * 95;
      const zIdx = Math.round(20 - absD * 6);

      slide.style.zIndex = String(zIdx);
      slide.style.opacity = opacity.toFixed(3);
      slide.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}px), ${(isCenter ? liveFloatY * 0.4 : 0).toFixed(2)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

      // Inner artwork parallax counter-shift while gliding + subtle living breath on center
      const img = thumbImgs[i];
      if (img) {
        const imgShiftX = reduced ? 0 : (-d * 28 + (isCenter ? liveFloatX : 0));
        const imgShiftY = reduced ? 0 : (isCenter ? liveFloatY * 0.5 : 0);
        const imgScale = reduced ? 1 : (isCenter ? 1.01 + Math.sin(ambientT * 0.5) * 0.008 : 1);
        img.style.transform = `translate3d(${imgShiftX.toFixed(2)}px, ${imgShiftY.toFixed(2)}px, 0) scale(${imgScale.toFixed(4)})`;
      }
    }
  }

  function tick(ts) {
    const dt = lastRaf ? Math.min(0.045, Math.max(0.001, (ts - lastRaf) / 1000)) : 0.016;
    lastRaf = ts;
    ambientT += dt;

    if (!isReducedMotion() && !screenshotMode) {
      if (autoAdvanceMs > 0 && total >= 2 && isInView && !isHovering && !dragging && !stageOuter.matches(':focus-within')) {
        if (ts - lastInteractTs >= autoAdvanceMs) {
          lastInteractTs = ts;
          step(1, true);
        }
      }

      const pAlpha = 1 - Math.exp(-9 * dt);
      ptrX += (targetPtrX - ptrX) * pAlpha;
      ptrY += (targetPtrY - ptrY) * pAlpha;

      if (!dragging) {
        const force = (target - pos) * STIFFNESS;
        const damp = -vel * DAMPING;
        vel += (force + damp) * dt;
        pos += vel * dt;

        if (Math.abs(target - pos) < 0.0005 && Math.abs(vel) < 0.001) {
          pos = target;
          vel = 0;
        }
      }
      layoutSlides();
    }

    if (!screenshotMode) {
      requestAnimationFrame(tick);
    }
  }

  // Prevent native link/image ghost-drag so grabbing directly on thumbnails swipes smoothly
  stageOuter.addEventListener('dragstart', (e) => e.preventDefault());

  // Pointer drag / touch swipe with vertical scroll preservation
  stageOuter.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('button, .stage-float-arrow')) return;
    dragging = true;
    dragLocked = false;
    dragCancelled = false;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    startPos = pos;
    lastMoveTime = performance.now();
    dragVelocity = 0;
  });

  window.addEventListener('pointermove', (e) => {
    // Update subtle desktop pointer tilt & spotlight sheen on center card
    if (allowPointerTilt()) {
      const rect = stageOuter.getBoundingClientRect();
      if (e.clientY >= rect.top - 80 && e.clientY <= rect.bottom + 80) {
        targetPtrX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetPtrY = (e.clientY / window.innerHeight - 0.5) * 2;
        const activeCard = slideEls[activeIdx]?.querySelector('.stage-card');
        if (activeCard) {
          const cr = activeCard.getBoundingClientRect();
          activeCard.style.setProperty('--mx', `${(((e.clientX - cr.left) / Math.max(1, cr.width)) * 100).toFixed(1)}%`);
          activeCard.style.setProperty('--my', `${(((e.clientY - cr.top) / Math.max(1, cr.height)) * 100).toFixed(1)}%`);
        }
      }
    }

    if (!dragging || dragCancelled) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!dragLocked) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        // User is vertically scrolling page -> release drag immediately
        dragCancelled = true;
        dragging = false;
        return;
      }
      if (Math.abs(dx) > 8) {
        dragLocked = true;
        hasInteracted = true;
        markUserActivity();
        stageOuter.classList.add('is-dragging');
      } else {
        return;
      }
    }

    const cardW = slideEls[0]?.offsetWidth || window.innerWidth * 0.85;
    let nextPos = startPos - dx / (cardW * 0.92);

    // Elastic rubber-band resistance at ends when not looping (< 3 slides)
    if (!canLoop()) {
      if (nextPos < 0) nextPos *= 0.35;
      else if (nextPos > total - 1) nextPos = (total - 1) + (nextPos - (total - 1)) * 0.35;
    }

    const now = performance.now();
    const dtMs = Math.max(8, now - lastMoveTime);
    const stepDelta = (lastX - e.clientX) / (cardW * 0.92);
    dragVelocity = dragVelocity * 0.55 + (stepDelta / (dtMs / 1000)) * 0.45;
    lastX = e.clientX;
    lastMoveTime = now;

    pos = nextPos;
    vel = 0;
    layoutSlides();
  }, { passive: true });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    stageOuter.classList.remove('is-dragging');

    if (dragLocked) {
      suppressClickUntil = performance.now() + 260;
      // Project finger velocity into silky spring destination!
      let projected = Math.round(pos + Math.max(-1.1, Math.min(1.1, dragVelocity * 0.22)));
      if (!canLoop()) {
        projected = Math.max(0, Math.min(total - 1, projected));
      }
      target = projected;
      vel = dragVelocity * 0.72;
      if (isReducedMotion() || screenshotMode) {
        pos = target;
        vel = 0;
      }
      syncActiveUI(canLoop() ? mod(projected, total) : projected, true);
      layoutSlides();
    }
    dragLocked = false;
  }

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // Prevent accidental <a> navigation right after a horizontal swipe drag
  stageEl.addEventListener('click', (e) => {
    if (performance.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // Clicking a peeking side slide smoothly springs into it!
    const clickedSlide = e.target.closest('.spring-slide');
    if (clickedSlide && !clickedSlide.classList.contains('is-center')) {
      e.preventDefault();
      goTo(Number(clickedSlide.dataset.index), false);
    }
  }, true);

  // Horizontal trackpad wheel support (vertical scroll untouched!)
  stageOuter.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22) {
      e.preventDefault();
      const now = performance.now();
      if (now > wheelCooldown) {
        wheelCooldown = now + 320;
        step(e.deltaX > 0 ? 1 : -1);
      }
    }
  }, { passive: false });

  // Keyboard arrows when focused on stage
  stageEl.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  });

  // Wire Prev / Next buttons
  prevButtons.forEach((b) => b && b.addEventListener('click', () => step(-1)));
  nextButtons.forEach((b) => b && b.addEventListener('click', () => step(1)));

  // Resize observer keeps stage height & card offsets exact across breakpoints
  const onResize = () => {
    updateStageHeight();
    layoutSlides();
  };
  window.addEventListener('resize', onResize, { passive: true });

  // Roving tabindex fallback for focusgroup="toolbar wrap"
  if (filmstripEl && !('focusGroup' in HTMLElement.prototype)) {
    filmstripEl.setAttribute('role', 'toolbar');
    const syncTab = () => {
      if (!filmBtns.length) return;
      let cur = filmBtns.indexOf(document.activeElement);
      if (cur < 0) cur = Math.max(0, filmBtns.findIndex((b) => b.getAttribute('aria-current') === 'true'));
      filmBtns.forEach((b, i) => { b.tabIndex = i === cur ? 0 : -1; });
    };
    filmstripEl.addEventListener('focusin', syncTab);
    filmstripEl.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const cur = filmBtns.indexOf(document.activeElement);
      if (cur < 0) return;
      const nxt = (cur + (e.key === 'ArrowLeft' ? -1 : 1) + filmBtns.length) % filmBtns.length;
      e.preventDefault();
      filmBtns.forEach((b, i) => { b.tabIndex = i === nxt ? 0 : -1; });
      filmBtns[nxt].focus({ preventScroll: true });
    }, true);
  }

  function setItems(nextItems) {
    items = nextItems;
    total = items.length;
    stageEl.innerHTML = '';
    filmstripEl.innerHTML = '';
    slideEls = [];
    thumbImgs = [];
    filmBtns = [];

    pos = 0;
    vel = 0;
    target = 0;
    activeIdx = 0;

    items.forEach((item, idx) => {
      const slide = document.createElement('article');
      slide.className = 'spring-slide';
      slide.dataset.index = String(idx);
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${total}개 중 ${idx + 1}번째 — ${getItemLabel(item)}`);
      slide.innerHTML = renderSlideHTML(item, idx, total);
      stageEl.appendChild(slide);
      slideEls.push(slide);
      thumbImgs.push(slide.querySelector('.stage-thumb-link img'));

      const fBtn = document.createElement('button');
      fBtn.type = 'button';
      fBtn.className = 'filmstrip-btn';
      fBtn.dataset.index = String(idx);
      fBtn.setAttribute('aria-label', `${idx + 1}번째 ${getItemLabel(item)} 보기`);
      fBtn.innerHTML = renderFilmstripHTML(item, idx);
      fBtn.addEventListener('click', () => goTo(idx, false));
      filmstripEl.appendChild(fBtn);
      filmBtns.push(fBtn);
    });

    filmstripEl.scrollLeft = 0;
    lastInteractTs = performance.now();
    syncActiveUI(0, false);
    layoutSlides();
    requestAnimationFrame(() => {
      updateStageHeight();
      layoutSlides();
    });
  }

  lastRaf = performance.now();
  if (!screenshotMode) {
    requestAnimationFrame(tick);
  }

  return { setItems, goTo, step, getActiveIndex: () => activeIdx };
}
