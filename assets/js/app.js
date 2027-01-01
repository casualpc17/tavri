(() => {
  'use strict';

  /* =============================================
     МЕНЮ
  ============================================= */
  const menuButton = document.querySelector('.menu');
  const mobileNav  = document.getElementById('mobile-nav');

  if (menuButton && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Открыть меню');
      menuButton.textContent = 'МЕНЮ';
    };

    menuButton.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
      menuButton.textContent = isOpen ? '×' : 'МЕНЮ';
    });

    mobileNav.querySelectorAll('a').forEach(link =>
      link.addEventListener('click', closeMenu)
    );

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
        closeMenu();
        menuButton.focus();
      }
    });

    document.addEventListener('click', event => {
      if (
        mobileNav.classList.contains('open') &&
        !mobileNav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) closeMenu();
    });
  }

  /* =============================================
     СЛАЙДЕР МАРКЕТПЛЕЙСОВ (6 кадров, 3 товара)
  ============================================= */
  const mpSlide   = document.getElementById('mp-slide');
  const mpCounter = document.getElementById('mp-counter');
  const mpTitle   = document.getElementById('mp-title');
  const mpIntro   = document.getElementById('mp-intro');
  const mpCaption = document.getElementById('mp-caption');
  const mpTabs    = Array.from(document.querySelectorAll('.mp-tab'));
  const mpPrev    = document.querySelector('.mp-nav--prev');
  const mpNext    = document.querySelector('.mp-nav--next');
  const mpStage   = document.querySelector('.mp-stage');

  const mpSlides = [
    { src: 'assets/images/concept-serum.webp',    alt: 'Radiant Skin Serum — главный кадр серии',          title: 'Radiant Skin Serum.',  intro: 'Контраст тёмного стекла, бордовых лепестков и приглушённого фона.',          caption: 'Главный кадр. Тёмное стекло, бордовые акценты.',      tab: 0 },
    { src: 'assets/images/concept-serum2.webp',   alt: 'Radiant Skin Serum — второй ракурс и инфографика', title: 'Radiant Skin Serum.',  intro: 'Второй ракурс: детали флакона, пипетка, стеклянный корпус.',                caption: 'Инфографика и детали упаковки.',                       tab: 0 },
    { src: 'assets/images/concept-audio.webp',    alt: 'TAVRI Sound Pro — наушники, главный кадр',         title: 'Аудиотехника.',        intro: 'Графитовый корпус на оливковом фоне. Боковой свет подчёркивает силуэт.',    caption: 'Главный кадр. Графит, оливковый, свет и форма.',       tab: 1 },
    { src: 'assets/images/concept-audio2.webp',   alt: 'TAVRI Sound Pro — детали корпуса и фактура',       title: 'Аудиотехника.',        intro: 'Детали корпуса крупным планом: элементы управления и фактура поверхности.', caption: 'Детали и фактура поверхности.',                        tab: 1 },
    { src: 'assets/images/concept-backpack.webp', alt: 'Городской рюкзак — силуэт и форма',                title: 'Городской рюкзак.',    intro: 'Студийный кадр: чистый силуэт, направленный свет, контрастный фон.',        caption: 'Обложка. Силуэт товара, направленный свет.',           tab: 2 },
    { src: 'assets/images/concept-backpack2.webp',alt: 'Городской рюкзак — детали и фурнитура',            title: 'Городской рюкзак.',    intro: 'Второй ракурс: передний карман, фурнитура и фактура материала крупно.',     caption: 'Детали и форма. Карман, фурнитура, фактура.',          tab: 2 },
  ];

  if (mpSlide && mpSlides.length) {
    let mpCurrent = 0;

    const mpGoTo = (idx, animate = true) => {
      mpCurrent = (idx + mpSlides.length) % mpSlides.length;
      const s = mpSlides[mpCurrent];
      const num = String(mpCurrent + 1).padStart(2, '0');

      if (animate && mpStage) mpStage.classList.add('switching');
      setTimeout(() => {
        mpSlide.src = s.src;
        mpSlide.alt = s.alt;
        if (mpCounter) mpCounter.textContent = num + ' / ' + String(mpSlides.length).padStart(2, '0');
        if (mpTitle)   mpTitle.textContent   = s.title;
        if (mpIntro)   mpIntro.textContent   = s.intro;
        if (mpCaption) mpCaption.textContent = s.caption;
        if (animate && mpStage) mpStage.classList.remove('switching');
      }, animate ? 180 : 0);

      mpTabs.forEach((t, i) => {
        const active = i === s.tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
    };

    mpPrev?.addEventListener('click', () => mpGoTo(mpCurrent - 1));
    mpNext?.addEventListener('click', () => mpGoTo(mpCurrent + 1));

    mpTabs.forEach(tab => tab.addEventListener('click', () => {
      const start = parseInt(tab.dataset.start, 10);
      mpGoTo(start);
    }));

    /* Свайп */
    let mpTouchX = 0;
    mpStage?.addEventListener('touchstart', e => { mpTouchX = e.touches[0].clientX; }, { passive: true });
    mpStage?.addEventListener('touchend',   e => {
      const dx = e.changedTouches[0].clientX - mpTouchX;
      if (Math.abs(dx) > 40) mpGoTo(dx < 0 ? mpCurrent + 1 : mpCurrent - 1);
    }, { passive: true });

    mpGoTo(0, false);
  }

  /* =============================================
     СЛАЙДЕР АЙДЕНТИКИ
  ============================================= */
  const slide    = document.getElementById('identity-slide');
  const counter  = document.getElementById('identity-counter');
  const caption  = document.getElementById('identity-caption');
  const tabs     = Array.from(document.querySelectorAll('.identity-tab'));
  const prevBtn  = document.querySelector('.identity-nav--prev');
  const nextBtn  = document.querySelector('.identity-nav--next');
  const stage    = document.querySelector('.identity-stage');

  if (slide && tabs.length) {
    let current = 0;

    const switchTo = (idx, animate = true) => {
      const tab = tabs[idx];
      if (!tab) return;
      current = idx;

      const img  = tab.dataset.img;
      const alt  = tab.dataset.alt;
      const text = tab.dataset.text;
      const num  = String(idx + 1).padStart(2, '0');

      if (animate && stage) stage.classList.add('switching');

      setTimeout(() => {
        slide.src = img;
        slide.alt = alt;
        if (counter) counter.textContent = num + ' / ' + String(tabs.length).padStart(2, '0');
        if (caption) caption.textContent = text;
        if (animate && stage) stage.classList.remove('switching');
      }, animate ? 180 : 0);

      tabs.forEach((t, i) => {
        t.classList.toggle('is-active', i === idx);
        t.setAttribute('aria-selected', String(i === idx));
      });
    };

    tabs.forEach((tab, i) => tab.addEventListener('click', () => switchTo(i)));
    prevBtn?.addEventListener('click', () => switchTo((current - 1 + tabs.length) % tabs.length));
    nextBtn?.addEventListener('click', () => switchTo((current + 1) % tabs.length));

    /* Свайп на тач */
    let touchX = 0;
    stage?.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    stage?.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) switchTo(dx < 0 ? (current + 1) % tabs.length : (current - 1 + tabs.length) % tabs.length);
    }, { passive: true });

    switchTo(0, false);
  }

  /* =============================================
     STICKY-CTA — показывается после скролла портфолио
  ============================================= */
  const stickyCta = document.querySelector('.sticky-cta');
  const portfolio  = document.getElementById('work');

  if (stickyCta && portfolio) {
    const contactSection = document.getElementById('contact');
    let ticking = false;

    const update = () => {
      ticking = false;
      const pastPortfolio = portfolio.getBoundingClientRect().bottom < 0;
      const inContact = contactSection
        && contactSection.getBoundingClientRect().top < window.innerHeight;
      stickyCta.hidden = !(pastPortfolio && !inContact);
    };

    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  }

  /* =============================================
     ФОРМА
  ============================================= */
  const briefForm   = document.getElementById('brief-form');
  const submitBtn   = document.getElementById('brief-submit');
  const copyBtn     = document.getElementById('brief-copy');
  const fallbackArea = document.getElementById('brief-fallback');
  const statusEl    = document.getElementById('form-status');
  const briefArea   = document.getElementById('contact-brief');
  const counterEl   = document.getElementById('brief-counter');

  /* Счётчик символов */
  if (briefArea && counterEl) {
    const updateCounter = () => {
      const len = briefArea.value.length;
      const max = Number(briefArea.getAttribute('maxlength')) || 3000;
      counterEl.textContent = len + ' / ' + max;
      counterEl.classList.toggle('form-counter--warn', len > max * 0.9);
    };
    briefArea.addEventListener('input', updateCounter);
    updateCounter();
  }

  if (!briefForm || !submitBtn) return;

  /* Вспомогательные функции */
  const setStatus = (text, isError) => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = 'form-status' + (isError ? ' form-status--error' : ' form-status--ok');
  };

  const clearStatus = () => {
    if (!statusEl) return;
    statusEl.textContent = '';
    statusEl.className = 'form-status';
  };

  /* Построить текст сообщения */
  const buildMessage = (name, service, link, deadline, brief) => {
    const parts = ['Здравствуйте! Хочу обсудить проект с TAVRI.'];
    if (name)     parts.push('Имя: ' + name);
    if (service)  parts.push('Направление: ' + service);
    if (link)     parts.push('Ссылка: ' + link);
    if (deadline) parts.push('Срок: ' + deadline);
    parts.push('Описание: ' + (brief || 'Уточню в переписке.'));
    return parts.join('\n');
  };

  /* Скопировать текст в буфер */
  const revealManualCopy = text => {
    if (!fallbackArea) {
      setStatus('Автоматическое копирование недоступно. Откройте Telegram и заполните сообщение вручную.', true);
      return;
    }
    fallbackArea.value = text;
    fallbackArea.hidden = false;
    fallbackArea.focus();
    fallbackArea.select();
    setStatus('Автоматическое копирование недоступно. Текст выделен — скопируйте его вручную.', true);
  };

  const copyToClipboard = (text, onSuccess, onFailure) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(() => legacyCopy(text, onSuccess, onFailure));
    } else {
      legacyCopy(text, onSuccess, onFailure);
    }
  };

  const legacyCopy = (text, onSuccess, onFailure) => {
    let ta;
    try {
      ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const copied = document.execCommand('copy');
      ta.remove();
      if (copied) onSuccess();
      else if (onFailure) onFailure();
      else setStatus('Не удалось скопировать автоматически.', true);
    } catch (e) {
      ta?.remove();
      if (onFailure) onFailure();
      else setStatus('Не удалось скопировать автоматически.', true);
    }
  };

  /* Кнопка ручного копирования */
  let lastMessage = '';

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (!lastMessage) return;
      copyToClipboard(lastMessage, () => {
        copyBtn.textContent = 'Скопировано ✓';
        if (fallbackArea) fallbackArea.hidden = true;
        setTimeout(() => { copyBtn.textContent = 'Скопировать текст заявки'; }, 2500);
      }, () => revealManualCopy(lastMessage));
    });
  }

  /* Отправка формы */
  briefForm.addEventListener('submit', event => {
    event.preventDefault();
    clearStatus();
    if (fallbackArea) fallbackArea.hidden = true;

    /* Honeypot: silently ignore automated submissions. */
    const hpField = briefForm.querySelector('input[name="website"]');
    if (hpField && hpField.value) return;

    /* Native constraints still work with novalidate when checked explicitly. */
    if (!briefForm.checkValidity()) {
      briefForm.reportValidity();
      return;
    }

    const formData = new FormData(briefForm);
    const name     = String(formData.get('name')     || '').trim();
    const service  = String(formData.get('service')  || '').trim();
    const link     = String(formData.get('link')     || '').trim();
    const deadline = String(formData.get('deadline') || '').trim();
    const brief    = String(formData.get('brief')    || '').trim();

    lastMessage = buildMessage(name, service, link, deadline, brief);
    const telegramUrl = 'https://t.me/sadnelegal69?text=' + encodeURIComponent(lastMessage);

    /*
     * Open Telegram synchronously inside the submit gesture.
     * Waiting for Clipboard API first can lose transient user activation
     * and cause popup blockers to reject window.open().
     */
    const telegramWindow = window.open(telegramUrl, '_blank');
    if (telegramWindow) telegramWindow.opener = null;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Готовлю заявку…';

    copyToClipboard(lastMessage, () => {
      if (telegramWindow) {
        setStatus('Текст заявки скопирован. Telegram открыт — вставьте сообщение и отправьте его.', false);
      } else {
        setStatus('Текст заявки скопирован. Браузер заблокировал открытие Telegram — перейдите в @sadnelegal69 и вставьте сообщение.', false);
      }
      if (copyBtn) copyBtn.hidden = false;
    }, () => {
      if (copyBtn) copyBtn.hidden = false;
      revealManualCopy(lastMessage);
    });

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Открыть Telegram и подготовить сообщение';
      briefForm.reset();
      if (briefArea && counterEl) {
        counterEl.textContent = '0 / 3000';
        counterEl.classList.remove('form-counter--warn');
      }
      if (copyBtn) copyBtn.hidden = true;
      lastMessage = '';
    }, 7000);
  });

})();
