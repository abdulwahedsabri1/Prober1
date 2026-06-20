/* ==========================================================================
   PROBER — Wedding Music by Abdul Wahed
   Site interactivity
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '918555953926';

  /* ---------------- Loader ---------------- */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => loader && loader.classList.add('hidden'), 500);
  });
  // Safety net in case 'load' is delayed by slow assets
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 3500);

  /* ---------------- Nav scroll state ---------------- */
  const nav = document.querySelector('.site-nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- Mobile menu ---------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileClose = document.querySelector('.mobile-menu-close');
  const openMenu = () => { mobileMenu.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeMenu = () => { mobileMenu.classList.remove('open'); document.body.style.overflow = ''; };
  navToggle && navToggle.addEventListener('click', openMenu);
  mobileClose && mobileClose.addEventListener('click', closeMenu);
  mobileMenu && mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---------------- Hero particles ---------------- */
  const particleField = document.querySelector('.particles');
  if (particleField) {
    const count = window.innerWidth < 600 ? 16 : 32;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.bottom = '-10px';
      p.style.animationDuration = (10 + Math.random() * 14) + 's';
      p.style.animationDelay = (Math.random() * 14) + 's';
      p.style.opacity = (0.3 + Math.random() * 0.5).toFixed(2);
      particleField.appendChild(p);
    }
  }

  /* ---------------- Generate waveform bar markup ---------------- */
  document.querySelectorAll('.waveform-bars').forEach(el => {
    const n = 64;
    let html = '';
    for (let i = 0; i < n; i++) {
      const h = 8 + Math.round(Math.sin(i * 0.6) * 10 + Math.random() * 14);
      const dur = (1.4 + Math.random() * 1.6).toFixed(2);
      const delay = (Math.random() * 2).toFixed(2);
      html += `<i style="height:${h}px;animation-duration:${dur}s;animation-delay:-${delay}s"></i>`;
    }
    el.innerHTML = html;
  });

  /* ---------------- Scroll reveal ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------- Animated stat counters ---------------- */
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterObserver.observe(el));

  /* ---------------- Audio preview players ---------------- */
  // Each .track-card with a real <audio> manages its own play/pause + progress bar.
  // Coming-soon cards have no <audio> and are inert.
  let activeAudio = null;
  let activeCard = null;

  function formatTime(sec) {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  document.querySelectorAll('.track-card[data-audio]').forEach(card => {
    const audio = card.querySelector('audio');
    const toggle = card.querySelector('.play-toggle');
    const fill = card.querySelector('.progress-bar .fill');
    const knob = card.querySelector('.progress-bar .knob');
    const bar = card.querySelector('.progress-bar');
    const curTime = card.querySelector('.cur-time');
    const totTime = card.querySelector('.tot-time');

    if (!audio) return;

    const pauseOthers = () => {
      if (activeAudio && activeAudio !== audio) {
        activeAudio.pause();
        activeCard && activeCard.classList.remove('playing');
      }
    };

    toggle.addEventListener('click', () => {
      if (audio.paused) {
        pauseOthers();
        audio.play().catch(() => {});
        card.classList.add('playing');
        activeAudio = audio;
        activeCard = card;
      } else {
        audio.pause();
        card.classList.remove('playing');
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      totTime.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
      const pct = (audio.currentTime / audio.duration) * 100 || 0;
      fill.style.width = pct + '%';
      knob.style.left = pct + '%';
      curTime.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
      card.classList.remove('playing');
      fill.style.width = '0%';
      knob.style.left = '0%';
      curTime.textContent = '0:00';
    });

    bar.addEventListener('click', (e) => {
      const rect = bar.getBoundingClientRect();
      const pct = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      audio.currentTime = pct * audio.duration;
    });
  });

  /* ---------------- WhatsApp ordering ---------------- */
  function openWhatsAppOrder(packageName) {
    const lines = [
      'Hello Prober,',
      '',
      'I would like to order your wedding music package.',
      '',
      `Package: ${packageName}`,
      'My Name: ',
      'Requirements: '
    ];
    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
  }

  document.querySelectorAll('[data-whatsapp-order]').forEach(btn => {
    btn.addEventListener('click', () => openWhatsAppOrder(btn.dataset.whatsappOrder));
  });

  document.querySelectorAll('[data-whatsapp-notify]').forEach(btn => {
    btn.addEventListener('click', () => {
      const track = btn.dataset.whatsappNotify;
      const text = encodeURIComponent(
        `Hello Prober,\n\nPlease notify me when "${track}" is released. I'd like to license it for a wedding project.`
      );
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
    });
  });

  /* ---------------- Contact form -> WhatsApp ---------------- */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.querySelector('#cf-name').value.trim();
      const email = contactForm.querySelector('#cf-email').value.trim();
      const projectType = contactForm.querySelector('#cf-type').value;
      const message = contactForm.querySelector('#cf-message').value.trim();

      const lines = [
        'Hello Prober,',
        '',
        `My Name: ${name}`,
        email ? `Email: ${email}` : null,
        `Project Type: ${projectType}`,
        `Requirements: ${message}`
      ].filter(Boolean);

      const text = encodeURIComponent(lines.join('\n'));
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
    });
  }

  /* ---------------- Footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- 3D Tilt Effect for Cards ---------------- */
  if (window.matchMedia("(any-hover: hover)").matches) {
    document.querySelectorAll('.track-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const deltaX = (x - centerX) / centerX;
        const deltaY = (y - centerY) / centerY;
        
        const rotateX = deltaY * -10; // Max rotation 10deg
        const rotateY = deltaX * 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      });
    });
  }

})();
