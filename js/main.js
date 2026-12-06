/**
 * Main JavaScript: Google & Meta Ads Specialist Landing Page
 * Zero external libraries, Vanilla JS.
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeaderScroll();
  initSmoothScroll();
  initHorizontalServicesScroll();
  initHorizontalCasesScroll();
  initContactModal();
  initFaqAccordion();
  initHeroParallax();
});

/**
 * Mobile Navigation Drawer Toggle
 */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!toggleBtn || !mobileMenu) return;

  function closeMenu() {
    toggleBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
    document.removeEventListener('click', handleOutsideClick);
    document.removeEventListener('keydown', handleEscapeKey);
  }

  function openMenu() {
    toggleBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.hidden = false;
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleEscapeKey);
  }

  function handleOutsideClick(e) {
    if (!mobileMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
      closeMenu();
    }
  }

  function handleEscapeKey(e) {
    if (e.key === 'Escape') {
      closeMenu();
      toggleBtn.focus();
    }
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close menu on clicking links inside
  const menuLinks = mobileMenu.querySelectorAll('a');
  menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });
}

/**
 * Header Scroll Elevation Effect
 */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 30) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  });
}

/**
 * Accessible Smooth Scroll for Anchor Links
 */
function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });

        // Set focus for keyboard navigation
        targetEl.setAttribute('tabindex', '-1');
        targetEl.focus({ preventScroll: true });
      }
    });
  });
}

/**
 * Horizontal Scrolling for 5 Projects Cases Block
 * Translates vertical window scroll into smooth horizontal card translation
 * while inside the sticky section, then returns to normal vertical scroll.
 */
function initHorizontalCasesScroll() {
  const section = document.querySelector('.horizontal-cases-section');
  const track = document.getElementById('cases-track');
  const viewport = document.querySelector('.cases-track-viewport');
  const progressFill = document.getElementById('cases-progress-fill');
  const activeCaseNum = document.getElementById('active-case-num');
  const dots = document.querySelectorAll('.slider-dots .dot-btn');

  if (!section || !track || !viewport) return;

  let ticking = false;

  function updateHorizontalScroll() {
    // Only execute sticky scroll logic on desktop/tablet viewports where section has multi-vh height
    if (window.innerWidth <= 992) {
      track.style.transform = '';
      return;
    }

    const sectionRect = section.getBoundingClientRect();
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const windowHeight = window.innerHeight;

    // Total vertical distance over which horizontal scroll occurs
    const maxScrollDistance = sectionHeight - windowHeight;
    const currentScrollDistance = window.scrollY - sectionTop;

    // Calculate normalized progress between 0 and 1
    const progress = Math.max(0, Math.min(1, currentScrollDistance / maxScrollDistance));

    // Calculate maximum horizontal travel distance needed to reveal all 5 cards
    const maxTranslate = Math.max(0, track.scrollWidth - viewport.clientWidth + 96);
    const targetTranslateX = progress * maxTranslate;

    track.style.transform = `translate3d(${-targetTranslateX}px, 0, 0)`;

    // Update progress bar
    if (progressFill) {
      const fillPercentage = Math.max(8, progress * 100);
      progressFill.style.width = `${fillPercentage}%`;
    }

    // Update active project index (1 through 5)
    const activeIndex = Math.min(4, Math.floor(progress * 5));
    if (activeCaseNum) {
      activeCaseNum.textContent = `0${activeIndex + 1}`;
    }

    // Update indicator dots
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeIndex);
    });

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHorizontalScroll);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    updateHorizontalScroll();
  }, { passive: true });

  // Click on dots to jump directly to corresponding project position
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = parseInt(dot.getAttribute('data-target'), 10);
      if (isNaN(targetIndex)) return;

      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const windowHeight = window.innerHeight;
      const maxScrollDistance = sectionHeight - windowHeight;

      const targetScrollY = sectionTop + (targetIndex / 4) * maxScrollDistance;

      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth'
      });
    });
  });

  // Keyboard accessibility: Left / Right arrows when track is focused
  track.addEventListener('keydown', (e) => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const windowHeight = window.innerHeight;
    const maxScrollDistance = sectionHeight - windowHeight;
    const step = maxScrollDistance / 8;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      window.scrollBy({ top: step, behavior: 'smooth' });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      window.scrollBy({ top: -step, behavior: 'smooth' });
    }
  });

  // Initial calculation
  updateHorizontalScroll();
}

/**
 * Contact Modal Window & Form Validation
 */
function initContactModal() {
  const modal = document.getElementById('contact-modal');
  const openButtons = document.querySelectorAll('.btn-open-modal');
  const closeButton = modal ? modal.querySelector('.modal-close-btn') : null;
  const form = document.getElementById('project-contact-form');
  const successBox = modal ? modal.querySelector('.form-feedback-success') : null;

  if (!modal) return;

  let lastActiveElement = null;

  function openModal() {
    lastActiveElement = document.activeElement;
    modal.hidden = false;
    // Small timeout to allow CSS display before opacity transition
    setTimeout(() => {
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
      const firstInput = modal.querySelector('input:not([type="hidden"]), textarea');
      if (firstInput) firstInput.focus();
    }, 10);

    document.addEventListener('keydown', handleModalKeydown);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
      if (successBox) successBox.hidden = true;
      if (form) {
        form.reset();
        clearErrors();
        form.style.display = '';
      }
      if (lastActiveElement) lastActiveElement.focus();
    }, 250);

    document.removeEventListener('keydown', handleModalKeydown);
  }

  function handleModalKeydown(e) {
    if (e.key === 'Escape') {
      closeModal();
      return;
    }

    // Accessible Tab Trap
    if (e.key === 'Tab') {
      const focusableEls = modal.querySelectorAll('a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])');
      const firstEl = focusableEls[0];
      const lastEl = focusableEls[focusableEls.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        }
      } else {
        if (document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    }
  }

  // Open triggers
  openButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  // Close triggers
  if (closeButton) {
    closeButton.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    // If clicked on backdrop (outside dialog wrapper)
    if (e.target === modal) {
      closeModal();
    }
  });

  // Form Validation & AJAX Submission via send.php
  if (form) {
    setupFormSubmission(form, successBox, modal);
  }

  // Also handle inline form on case-study page if present
  const inlineForm = document.querySelector('.inline-contact-form');
  if (inlineForm) {
    const inlineSuccess = inlineForm.querySelector('.form-feedback-success');
    setupFormSubmission(inlineForm, inlineSuccess, inlineForm);
  }
}

/**
 * Universal Form Handler sending AJAX to send.php (Laragon / PHP backend)
 */
function setupFormSubmission(form, successBox, scopeElement) {
  if (!form) return;

  function showError(inputEl, msg) {
    inputEl.classList.add('is-invalid');
    const fieldGroup = inputEl.closest('.form-field-group');
    if (fieldGroup) {
      const errEl = fieldGroup.querySelector('.field-error-msg');
      if (errEl) errEl.textContent = msg;
    }
  }

  function clearErrors(rootEl) {
    rootEl.querySelectorAll('.form-input').forEach((input) => {
      input.classList.remove('is-invalid');
    });
    rootEl.querySelectorAll('.field-error-msg').forEach((err) => {
      err.textContent = '';
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors(scopeElement || form);

    let isValid = true;
    const nameInput = form.querySelector('input[name="name"]');
    const emailInput = form.querySelector('input[name="email"]');
    const privacyCheck = form.querySelector('input[name="privacy"]');
    const privacyErr = (scopeElement || form).querySelector('.privacy-error');

    if (!nameInput || !nameInput.value.trim()) {
      if (nameInput) showError(nameInput, 'Пожалуйста, укажите ваше имя');
      isValid = false;
    }

    if (!emailInput || !emailInput.value.trim() || !isValidEmail(emailInput.value.trim())) {
      if (emailInput) showError(emailInput, 'Пожалуйста, введите корректный e-mail адрес');
      isValid = false;
    }

    if (!privacyCheck || !privacyCheck.checked) {
      if (privacyErr) {
        privacyErr.textContent = 'Необходимо подтвердить согласие с политикой конфиденциальности';
      }
      isValid = false;
    }

    if (!isValid) return;

    const submitBtn = form.querySelector('.btn-submit-form');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Отправка...</span>';
    }

    try {
      const formData = new FormData(form);
      const isFileProtocol = window.location.protocol === 'file:';
      const isExternalOrigin = window.location.hostname !== 'localhost' && window.location.hostname !== 'googleads.test' && window.location.hostname !== '127.0.0.1';
      const sendEndpoint = (isFileProtocol || isExternalOrigin || (window.location.port !== '' && window.location.port !== '80'))
        ? 'http://localhost/googleads/send.php'
        : 'send.php';

      const response = await fetch(sendEndpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result && result.success) {
        if (successBox) {
          const successP = successBox.querySelector('p');
          if (successP && result.message) {
            successP.textContent = result.message;
          }
          successBox.hidden = false;
        }
        form.reset();
      } else {
        const errorMsg = (result && result.error) ? result.error : 'Ошибка отправки. Пожалуйста, проверьте поля.';
        if (privacyErr) {
          privacyErr.textContent = errorMsg;
        } else {
          alert(errorMsg);
        }
      }
    } catch (err) {
      console.error('Submission error:', err);
      if (privacyErr) {
        privacyErr.textContent = 'Ошибка соединения. Убедитесь, что сервер Laragon запущен (http://localhost/googleads/).';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    }
  });
}

/**
 * FAQ Accordion Interaction
 * Toggles question items open and closed with smooth CSS Grid animation
 * and accessible aria attributes.
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // If clicked item is already open, close it
      if (isOpen) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        // Automatically collapse all other items so only one remains open
        faqItems.forEach((otherItem) => {
          if (otherItem !== item) {
            otherItem.classList.remove('is-open');
            const otherBtn = otherItem.querySelector('.faq-question-btn');
            if (otherBtn) {
              otherBtn.setAttribute('aria-expanded', 'false');
            }
          }
        });

        // Expand the clicked item
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/**
 * Smooth Hero Media Parallax Effect
 * Moves the hero banner image in the opposite direction of scrolling
 * within the boundaries of .hero-media-frame, while the center badge stays fixed.
 * Pure Vanilla JS, lerp-smoothed 60fps/120fps with zero external dependencies.
 */
function initHeroParallax() {
  const frames = document.querySelectorAll('.hero-media-frame, .case-hero-banner');
  if (!frames.length) return;

  // Ensure muted autoplay for video backgrounds
  frames.forEach((frame) => {
    const video = frame.querySelector('video');
    if (video) {
      video.muted = true;
      video.play().catch(() => {});
    }
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const items = Array.from(frames).map((frame) => {
    const media = frame.querySelector('.hero-media-img, .hero-media-video, .case-hero-banner-img');
    if (!media) return null;

    return {
      frame,
      img: media,
      currentY: 0,
      targetY: 0,
      inView: true,
      maxShift: Math.min(80, Math.round(frame.offsetHeight * 0.14)),
    };
  }).filter(Boolean);

  if (!items.length) return;

  let isRunning = false;
  const speed = 0.22;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const item = items.find((i) => i.frame === entry.target);
        if (item) {
          item.inView = entry.isIntersecting;
          if (item.inView && !isRunning) {
            updateTargets();
          }
        }
      });
    }, { rootMargin: '50px 0px 50px 0px' });

    items.forEach((item) => observer.observe(item.frame));
  }

  function updateTargets() {
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    items.forEach((item) => {
      if (!item.inView) return;
      const rawShift = scrollY * speed;
      item.targetY = Math.min(item.maxShift, Math.max(-item.maxShift, rawShift));
    });

    if (!isRunning) {
      isRunning = true;
      requestAnimationFrame(renderLoop);
    }
  }

  function renderLoop() {
    let keepRunning = false;

    items.forEach((item) => {
      if (!item.inView) return;

      const diff = item.targetY - item.currentY;
      if (Math.abs(diff) > 0.05) {
        item.currentY += diff * 0.12;
        keepRunning = true;
      } else {
        item.currentY = item.targetY;
      }

      item.img.style.transform = `translate3d(0, ${item.currentY.toFixed(2)}px, 0)`;
    });

    if (keepRunning) {
      requestAnimationFrame(renderLoop);
    } else {
      isRunning = false;
    }
  }

  window.addEventListener('resize', () => {
    items.forEach((item) => {
      item.maxShift = Math.min(80, Math.round(item.frame.offsetHeight * 0.14));
    });
    updateTargets();
  }, { passive: true });

  window.addEventListener('scroll', updateTargets, { passive: true });

  const initialScrollY = window.scrollY || document.documentElement.scrollTop;
  items.forEach((item) => {
    const rawShift = initialScrollY * speed;
    item.targetY = Math.min(item.maxShift, Math.max(-item.maxShift, rawShift));
    item.currentY = item.targetY;
    item.img.style.transform = `translate3d(0, ${item.currentY.toFixed(2)}px, 0)`;
  });
}


/**
 * Horizontal Sticky Scroll & Interactive Filter for Services Section
 */
function initHorizontalServicesScroll() {
  const section = document.querySelector('.horizontal-services-section');
  const track = document.getElementById('services-track');
  const viewport = document.querySelector('.services-track-viewport');
  const progressFill = document.getElementById('services-progress-fill');
  const activeNumEl = document.getElementById('active-service-num');
  const totalNumEl = document.getElementById('total-service-num');
  const dotsContainer = document.getElementById('services-dots');
  const filterBtns = document.querySelectorAll('.service-filter-btn');
  const prevBtn = document.getElementById('services-prev-btn');
  const nextBtn = document.getElementById('services-next-btn');

  if (!section || !track || !viewport) return;

  const allCards = Array.from(track.querySelectorAll('.service-slide-card'));
  let visibleCards = allCards;
  let currentIndex = 0;
  let ticking = false;

  function pad2(num) {
    return num < 10 ? `0${num}` : `${num}`;
  }

  function renderDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    visibleCards.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === currentIndex ? 'dot-btn active' : 'dot-btn';
      btn.setAttribute('data-target', String(idx));
      btn.setAttribute('aria-label', `Услуга ${idx + 1}`);
      btn.addEventListener('click', () => scrollToServiceIndex(idx));
      dotsContainer.appendChild(btn);
    });
  }

  function scrollToServiceIndex(targetIndex) {
    const count = visibleCards.length;
    if (count === 0) return;
    const clamped = Math.max(0, Math.min(count - 1, targetIndex));

    if (window.innerWidth <= 992) {
      const targetCard = visibleCards[clamped];
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
      currentIndex = clamped;
      updateIndicators(clamped, count > 1 ? clamped / (count - 1) : 1);
      return;
    }

    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const windowHeight = window.innerHeight;
    const maxScrollDistance = Math.max(1, sectionHeight - windowHeight);
    const ratio = count > 1 ? clamped / (count - 1) : 0;

    window.scrollTo({
      top: sectionTop + ratio * maxScrollDistance,
      behavior: 'smooth'
    });
  }

  function updateIndicators(activeIdx, progress) {
    const count = visibleCards.length;
    if (totalNumEl) totalNumEl.textContent = pad2(count);
    if (activeNumEl) activeNumEl.textContent = pad2(Math.min(count, activeIdx + 1));

    if (progressFill) {
      const fillPercentage = count <= 1 ? 100 : Math.max(10, progress * 100);
      progressFill.style.width = `${fillPercentage}%`;
    }

    if (dotsContainer) {
      const dotBtns = dotsContainer.querySelectorAll('.dot-btn');
      dotBtns.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIdx);
      });
    }
  }

  function updateServicesScroll() {
    const count = visibleCards.length;
    if (window.innerWidth <= 992) {
      track.style.transform = '';
      updateIndicators(currentIndex, count > 1 ? currentIndex / (count - 1) : 1);
      ticking = false;
      return;
    }

    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const windowHeight = window.innerHeight;

    const maxScrollDistance = Math.max(1, sectionHeight - windowHeight);
    const currentScrollDistance = window.scrollY - sectionTop;
    const progress = Math.max(0, Math.min(1, currentScrollDistance / maxScrollDistance));

    const maxTranslate = Math.max(0, track.scrollWidth - viewport.clientWidth + 96);
    const targetTranslateX = progress * maxTranslate;

    track.style.transform = `translate3d(${-targetTranslateX}px, 0, 0)`;

    const activeIdx = count <= 1 ? 0 : Math.min(count - 1, Math.floor(progress * count));
    currentIndex = activeIdx;
    updateIndicators(activeIdx, progress);

    ticking = false;
  }

  // Filter buttons
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      visibleCards = allCards.filter((card) => {
        const matches = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !matches);
        return matches;
      });

      currentIndex = 0;
      renderDots();

      if (window.innerWidth > 992) {
        const sectionTop = section.offsetTop;
        if (window.scrollY > sectionTop && window.scrollY < sectionTop + section.offsetHeight) {
          window.scrollTo({ top: sectionTop, behavior: 'smooth' });
        }
      } else {
        viewport.scrollTo({ left: 0, behavior: 'smooth' });
      }

      updateServicesScroll();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => scrollToServiceIndex(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => scrollToServiceIndex(currentIndex + 1));
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateServicesScroll);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    updateServicesScroll();
  }, { passive: true });

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      scrollToServiceIndex(currentIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      scrollToServiceIndex(currentIndex - 1);
    }
  });

  renderDots();
  updateServicesScroll();
}
