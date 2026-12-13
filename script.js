/* ==========================================================================
   AKSHIT THADODA — PORTFOLIO ANIMATION & INTERACTION ENGINE (VANILLA JS)
   Pure Vanilla JavaScript · Lightweight · Zero External Dependencies
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. DYNAMIC CANONICAL & OPEN GRAPH URL RESOLUTION
     ------------------------------------------------------------------------ */
  function syncCanonicalUrls() {
    if (!window.location || !window.location.origin || window.location.protocol === 'file:') {
      return;
    }
    var currentUrl = window.location.origin + window.location.pathname;
    var canonical = document.getElementById('canonical-url');
    var ogUrl = document.getElementById('og-url');
    if (canonical) canonical.setAttribute('href', currentUrl);
    if (ogUrl) ogUrl.setAttribute('content', currentUrl);
  }

  /* ------------------------------------------------------------------------
     2. HERO LINE REVEAL TIMING & PRELOADER
     ------------------------------------------------------------------------ */
  function initHeroRevealDelays() {
    if (prefersReducedMotion) return;
    document.querySelectorAll('.hero-line[data-reveal-delay]').forEach(function (el) {
      var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
      el.style.transitionDelay = delay + 'ms';
    });
  }

  function initPreloader() {
    var preloader = document.getElementById('preloader');
    var bar = document.getElementById('preloader-bar');
    var pct = document.getElementById('preloader-percent');

    if (prefersReducedMotion || !preloader) {
      if (preloader) preloader.classList.add('is-done');
      document.body.classList.add('is-loaded');
      return;
    }

    var progress = 0;
    var stepTimer = window.setInterval(function () {
      progress = Math.min(progress + 19, 88);
      if (bar) bar.style.width = progress + '%';
      if (pct) pct.textContent = (progress < 10 ? '0' : '') + progress + '%';
      if (progress >= 88) {
        window.clearInterval(stepTimer);
      }
    }, 50);

    window.setTimeout(function () {
      window.clearInterval(stepTimer);
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100%';

      window.setTimeout(function () {
        preloader.classList.add('is-leaving');
        document.body.classList.add('is-loaded');

        window.setTimeout(function () {
          preloader.classList.add('is-done');
        }, 620);
      }, 150);
    }, 420);
  }

  /* ------------------------------------------------------------------------
     3. SCROLL-TRIGGERED SECTION & CARD ENTRANCE (INTERSECTION OBSERVER)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var targets = document.querySelectorAll('.scroll-reveal');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     4. ACTIVE NAVIGATION SCROLL SPY & SMOOTH ANCHOR SCROLLING
     ------------------------------------------------------------------------ */
  function initNavigationSpy() {
    var navLinks = document.querySelectorAll('[data-nav-link]');
    var sections = [];

    navLinks.forEach(function (link) {
      var id = link.getAttribute('data-nav-link');
      var section = id ? document.getElementById(id) : null;
      if (section) sections.push({ id: id, el: section });
    });

    function setActiveLink(activeId) {
      navLinks.forEach(function (link) {
        if (link.getAttribute('data-nav-link') === activeId) {
          link.classList.add('is-active');
        } else {
          link.classList.remove('is-active');
        }
      });
    }

    if ('IntersectionObserver' in window && sections.length) {
      var spyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
      );

      sections.forEach(function (item) {
        spyObserver.observe(item.el);
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        var target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        var headerOffset = 74;
        var topPos = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: Math.max(0, topPos),
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SUBTLE SCROLL PARALLAX (HERO & PROJECT MOCKUPS, DESKTOP ONLY)
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReducedMotion || !hasFinePointer) return;

    var heroParallaxEls = document.querySelectorAll('[data-parallax]');
    var mediaParallaxEls = document.querySelectorAll('[data-parallax-media]');
    if (!heroParallaxEls.length && !mediaParallaxEls.length) return;

    var ticking = false;

    function updateParallax() {
      var y = window.scrollY;
      var vh = window.innerHeight || 800;

      heroParallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.05;
        var offset = Math.min(y * speed, 64);
        el.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      });

      mediaParallaxEls.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        var centerDelta = (rect.top + rect.height / 2 - vh / 2) / vh;
        var shift = Math.max(-14, Math.min(14, centerDelta * 18));
        el.style.transform = 'translate3d(0, ' + shift.toFixed(1) + 'px, 0)';
      });

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. MAGNETIC BUTTON INTERACTION (DESKTOP FINE POINTER)
     ------------------------------------------------------------------------ */
  function initMagneticButtons() {
    if (prefersReducedMotion || !hasFinePointer) return;

    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var relX = e.clientX - (rect.left + rect.width / 2);
        var relY = e.clientY - (rect.top + rect.height / 2);
        var moveX = Math.max(-6, Math.min(6, relX * 0.16));
        var moveY = Math.max(-5, Math.min(5, relY * 0.16));
        btn.style.transform = 'translate3d(' + moveX.toFixed(1) + 'px, ' + moveY.toFixed(1) + 'px, 0)';
      });

      btn.addEventListener('mouseleave', function () {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. CUSTOM DESKTOP CURSOR
     ------------------------------------------------------------------------ */
  function initCustomCursor() {
    var dot = document.getElementById('cursor-dot');
    var ring = document.getElementById('cursor-ring');

    if (!dot || !ring || !hasFinePointer || prefersReducedMotion) return;

    var mouseX = -100;
    var mouseY = -100;
    var ringX = -100;
    var ringY = -100;
    var active = false;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!active) {
        active = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        ringX = mouseX;
        ringY = mouseY;
      }
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    });

    document.addEventListener('mouseleave', function () {
      active = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = ringX.toFixed(1) + 'px';
      ring.style.top = ringY.toFixed(1) + 'px';
      window.requestAnimationFrame(animateRing);
    }
    window.requestAnimationFrame(animateRing);

    document.addEventListener('mouseover', function (e) {
      if (e.target && e.target.closest('[data-cursor-hover], a, button')) {
        ring.classList.add('is-hovering');
      }
    });

    document.addEventListener('mouseout', function (e) {
      if (e.target && e.target.closest('[data-cursor-hover], a, button')) {
        ring.classList.remove('is-hovering');
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. RESPONSIVE MOBILE NAVIGATION
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var menuOpenBtn = document.getElementById('mobile-menu-open');
    var menuCloseBtn = document.getElementById('mobile-menu-close');
    var mobileMenu = document.getElementById('mobile-menu');
    var mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (!mobileMenu) return;

    function openMenu() {
      mobileMenu.hidden = false;
      document.body.classList.add('modal-open');
      if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');
      if (menuCloseBtn) menuCloseBtn.focus();
    }

    function closeMenu() {
      mobileMenu.hidden = true;
      document.body.classList.remove('modal-open');
      if (menuOpenBtn) {
        menuOpenBtn.setAttribute('aria-expanded', 'false');
        menuOpenBtn.focus();
      }
    }

    if (menuOpenBtn) menuOpenBtn.addEventListener('click', openMenu);
    if (menuCloseBtn) menuCloseBtn.addEventListener('click', closeMenu);
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.hidden = true;
        document.body.classList.remove('modal-open');
        if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. IMAGE FALLBACK PROTECTION
     ------------------------------------------------------------------------ */
  function attachImageFallbacks(scope) {
    var root = scope || document;
    root.querySelectorAll('img.project-image').forEach(function (img) {
      function showFallback() {
        img.hidden = true;
        var wrap = img.parentElement;
        if (!wrap) return;
        var fallback = wrap.querySelector('.project-media-fallback');
        if (fallback) fallback.hidden = false;
      }

      img.addEventListener('error', showFallback);
      if (img.complete && img.naturalWidth === 0) {
        showFallback();
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. VALIDATED CONTACT FORMS (INLINE & MODAL) WITH MAILTO FALLBACK
         To connect a real backend service (e.g. Formspree or EmailJS),
         replace the mailto handler below with a fetch() POST to your endpoint.
     ------------------------------------------------------------------------ */
  function wireValidatedContactForm(config) {
    var form = document.getElementById(config.formId);
    if (!form) return;

    var nameInput = document.getElementById(config.nameId);
    var emailInput = document.getElementById(config.emailId);
    var subjectInput = document.getElementById(config.subjectId);
    var messageInput = document.getElementById(config.messageId);
    var nameError = document.getElementById(config.nameErrorId);
    var emailError = document.getElementById(config.emailErrorId);
    var messageError = document.getElementById(config.messageErrorId);
    var statusBox = document.getElementById(config.statusId);

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(input, errorEl, msg) {
      if (errorEl) errorEl.textContent = msg;
      if (input) {
        input.classList.toggle('is-invalid', Boolean(msg));
        input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      }
    }

    function clearStatus() {
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.classList.remove('is-error');
        statusBox.textContent = '';
      }
    }

    [
      { input: nameInput, errorEl: nameError },
      { input: emailInput, errorEl: emailError },
      { input: messageInput, errorEl: messageError }
    ].forEach(function (pair) {
      if (!pair.input) return;
      pair.input.addEventListener('input', function () {
        setFieldError(pair.input, pair.errorEl, '');
        clearStatus();
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearStatus();

      var nameVal = nameInput ? nameInput.value.trim() : '';
      var emailVal = emailInput ? emailInput.value.trim() : '';
      var subjectVal = subjectInput && subjectInput.value.trim() ? subjectInput.value.trim() : 'Portfolio Inquiry';
      var messageVal = messageInput ? messageInput.value.trim() : '';

      var hasError = false;

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
        hasError = true;
      } else {
        setFieldError(nameInput, nameError, '');
      }

      if (!emailPattern.test(emailVal)) {
        setFieldError(emailInput, emailError, 'Please enter a valid email address.');
        hasError = true;
      } else {
        setFieldError(emailInput, emailError, '');
      }

      if (messageVal.length < 10) {
        setFieldError(messageInput, messageError, 'Please write a short message (at least 10 characters).');
        hasError = true;
      } else {
        setFieldError(messageInput, messageError, '');
      }

      if (hasError) {
        if (statusBox) {
          statusBox.textContent = 'Please fix the highlighted fields before sending.';
          statusBox.classList.add('is-error');
          statusBox.hidden = false;
        }
        return;
      }

      var mailSubject = encodeURIComponent(subjectVal + ' — from ' + nameVal);
      var mailBody = encodeURIComponent(
        'Name: ' + nameVal + '\n' +
        'Email: ' + emailVal + '\n\n' +
        'Message:\n' + messageVal
      );
      var mailtoUrl = 'mailto:akshitthadoda88@gmail.com?subject=' + mailSubject + '&body=' + mailBody;

      if (statusBox) {
        statusBox.textContent = '';
        var msgPrefix = document.createTextNode('Message prepared. Opening your email app for ');
        var mailLink = document.createElement('a');
        mailLink.href = mailtoUrl;
        mailLink.className = 'underline-animate';
        mailLink.textContent = 'akshitthadoda88@gmail.com';
        statusBox.appendChild(msgPrefix);
        statusBox.appendChild(mailLink);
        statusBox.hidden = false;
      }

      window.location.href = mailtoUrl;
    });
  }

  function initContactActions() {
    var copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var email = 'akshitthadoda88@gmail.com';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(email)
            .then(function () {
              copyBtn.textContent = 'Copied';
              window.setTimeout(function () {
                copyBtn.textContent = 'Copy';
              }, 1800);
            })
            .catch(function () {
              copyBtn.textContent = email;
            });
        }
      });
    }

    // Inline Contact Form
    wireValidatedContactForm({
      formId: 'inline-contact-form',
      nameId: 'inline-name',
      emailId: 'inline-email',
      subjectId: 'inline-subject',
      messageId: 'inline-message',
      nameErrorId: 'inline-name-error',
      emailErrorId: 'inline-email-error',
      messageErrorId: 'inline-message-error',
      statusId: 'inline-form-status'
    });

    // Quick Contact Modal Form
    wireValidatedContactForm({
      formId: 'contact-mail-form',
      nameId: 'contact-name',
      emailId: 'contact-email',
      subjectId: 'contact-subject',
      messageId: 'contact-message',
      nameErrorId: 'contact-name-error',
      emailErrorId: 'contact-email-error',
      messageErrorId: 'contact-message-error',
      statusId: 'contact-form-status'
    });

    var contactModal = document.getElementById('contact-modal');
    var contactModalClose = document.getElementById('contact-modal-close');
    var openContactBtns = document.querySelectorAll('[data-open-contact-modal]');

    if (!contactModal) return;

    function openContactModal() {
      contactModal.hidden = false;
      document.body.classList.add('modal-open');
      var nameInput = document.getElementById('contact-name');
      if (nameInput) nameInput.focus();
    }

    function closeContactModal() {
      contactModal.hidden = true;
      document.body.classList.remove('modal-open');
    }

    openContactBtns.forEach(function (btn) {
      btn.addEventListener('click', openContactModal);
    });

    if (contactModalClose) {
      contactModalClose.addEventListener('click', closeContactModal);
    }

    contactModal.addEventListener('click', function (e) {
      if (e.target === contactModal) {
        closeContactModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !contactModal.hidden) {
        closeContactModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. INTERACTIVE CASE STUDY OVERLAY (PRT GLOBAL SUPPLY & NOTESPHERE)
     ------------------------------------------------------------------------ */
  function initCaseStudyOverlay() {
    var csOverlay = document.getElementById('case-study-overlay');
    if (!csOverlay) return;

    var caseStudyData = {
      prt: {
        index: '01 / 02',
        category: '01 · Full-Stack Web Development',
        title: 'PRT GLOBAL SUPPLY',
        summary:
          'A modern responsive business website for a company specializing in paper and chemical supply solutions—built with structured JSON content management and Python backend functionality.',
        image: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_11.22.26_07e9b5cb.jpeg',
        liveUrl: 'https://p-r-t-global-supply-luv6.vercel.app/',
        meta: [
          { label: 'Role', value: 'Full-Stack Web Developer' },
          { label: 'Platform', value: 'Responsive Web' },
          { label: 'Content', value: 'JSON Dynamic Store' },
          {
            label: 'Live URL',
            value: 'Visit Deployment',
            href: 'https://p-r-t-global-supply-luv6.vercel.app/'
          }
        ],
        metrics: [
          { num: '5', desc: 'Core web & backend technologies' },
          { num: '100%', desc: 'Responsive across mobile & desktop' },
          { num: 'JSON', desc: 'Dynamic content management' },
          { num: 'PY', desc: 'Python backend functionality' }
        ],
        workflowHeading: 'Project Workflow',
        flows: [
          {
            title: 'Discovery & Navigation',
            desc: 'B2B buyers land on a clean overview of industrial paper and chemical supply capabilities with direct navigation to product categories.',
            steps: [
              'Home Hero',
              'Products & Industries Info',
              'User-Friendly Navigation',
              'Company & Contact Section'
            ]
          },
          {
            title: 'Dynamic Content & Python Backend',
            desc: 'Product catalogs and industry details are driven by structured JSON files, paired with Python backend logic for reliable processing.',
            steps: [
              'JSON Content Store',
              'JavaScript Rendering',
              'Python Backend',
              'Live Production Site'
            ]
          }
        ],
        tech: ['HTML5', 'CSS3', 'JavaScript', 'JSON', 'Python'],
        otherKey: 'notesphere',
        otherLabel: 'Next Project',
        otherTitle: 'NoteSphere',
        otherSub: 'Study & Notes App for College Students',
        otherImg:
          '/assets/aistudio/NoteSphere_Study_App_Showcase__1__f86869a7.png'
      },
      notesphere: {
        index: '02 / 02',
        category: '02 · Study & Notes App for College Students',
        title: 'NOTESPHERE',
        summary:
          "NoteSphere gives college students one place to find semester notes, syllabus and study resources. Content is organised the way a university organises it, and a student's profile, study goal and reading preferences make the app feel personal rather than like a file dump.",
        image:
          '/assets/aistudio/NoteSphere_Study_App_Showcase__1__f86869a7.png',
        liveUrl: null,
        meta: [
          { label: 'Role', value: 'Design & Development' },
          { label: 'Platform', value: 'Android (Flutter)' },
          { label: 'Content', value: 'Managed in Firestore' },
          { label: 'Sign-in', value: 'Email or Google' }
        ],
        metrics: [
          { num: '4', desc: 'Levels from course to note' },
          { num: '8', desc: 'Semesters supported' },
          { num: '5', desc: 'Notification types' },
          { num: '2', desc: 'Sign-in methods' }
        ],
        workflowHeading: 'App Workflow',
        flows: [
          {
            title: 'New student',
            desc: 'Three onboarding slides set the tone, then the student registers with email or Google and completes a short academic profile before seeing any content.',
            steps: [
              'Onboarding (3 slides)',
              'Register or Login',
              'Email + password or Google',
              'Complete profile',
              'Home'
            ]
          },
          {
            title: 'Find a note',
            desc: 'The core journey. Each level is a list loaded from Firestore, with clear empty and error states, and the last step opens the PDF link.',
            steps: ['Home: courses', 'Semesters', 'Subjects', 'Notes list', 'PDF opens']
          },
          {
            title: 'Set up reading',
            desc: 'Reading preferences are remembered, so a student sets them once: keep the screen awake, continuous or page-by-page reading, and resume from the last page.',
            steps: [
              'Settings',
              'Reading preferences',
              'Choose reading mode',
              'Keep screen awake, resume page'
            ]
          },
          {
            title: 'Stay on track',
            desc: 'Students pick their semester, set a study goal and a daily study reminder, and choose which updates they want to be notified about.',
            steps: [
              'Settings',
              'My Semester and Study Goal',
              'Study Reminder time',
              'Notification center'
            ]
          }
        ],
        tech: [
          'Flutter',
          'Dart',
          'GetX',
          'Firebase Auth',
          'Cloud Firestore',
          'Firebase Storage',
          'Local Notifications',
          'Local Auth (Biometrics)',
          'Secure Storage'
        ],
        otherKey: 'prt',
        otherLabel: 'Previous Project',
        otherTitle: 'PRT Global Supply',
        otherSub: 'Full-Stack Web Development',
        otherImg: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_11.22.26_07e9b5cb.jpeg'
      }
    };

    var arrowBackSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>';
    var arrowForwardSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    var arrowOutwardSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>';

    function closeCaseStudy() {
      csOverlay.hidden = true;
      document.body.classList.remove('modal-open');
    }

    function renderCaseStudy(key) {
      var d = caseStudyData[key];
      if (!d) return;

      var metaHtml = d.meta
        .map(function (m) {
          var val = m.href
            ? '<a href="' +
              m.href +
              '" target="_blank" rel="noopener noreferrer" class="underline-animate body-md">' +
              m.value +
              '</a>'
            : '<p class="body-md">' + m.value + '</p>';
          return (
            '<div><span class="label-mono meta-label">' +
            m.label +
            '</span>' +
            val +
            '</div>'
          );
        })
        .join('');

      var metricsHtml = d.metrics
        .map(function (m) {
          return (
            '<div class="cs-metric-card"><div class="cs-metric-num tabular-nums">' +
            m.num +
            '</div><p class="body-sm text-muted-light">' +
            m.desc +
            '</p></div>'
          );
        })
        .join('');

      var flowsHtml = d.flows
        .map(function (f) {
          var nodes = f.steps
            .map(function (s, idx) {
              var cls =
                idx === 0 || idx === f.steps.length - 1
                  ? 'cs-step-node is-endpoint'
                  : 'cs-step-node';
              return '<span class="' + cls + '">' + s + '</span>';
            })
            .join(arrowForwardSvg);
          return (
            '<article class="cs-flow-card"><h3 class="cs-flow-title">' +
            f.title +
            '</h3><p class="body-md cs-flow-desc">' +
            f.desc +
            '</p><div class="cs-flow-steps">' +
            nodes +
            '</div></article>'
          );
        })
        .join('');

      var techHtml = d.tech
        .map(function (t, idx) {
          var sep = idx < d.tech.length - 1 ? '<span aria-hidden="true">/</span>' : '';
          return '<span>' + t + '</span>' + sep;
        })
        .join('');

      var deployCardHtml = d.liveUrl
        ? '<a href="' +
          d.liveUrl +
          '" target="_blank" rel="noopener noreferrer" class="cs-deploy-card" data-cursor-hover>' +
          '<div><span class="label-mono meta-label-dark">Deployment</span><span class="body-md" style="font-weight:600;">View Live Project</span></div>' +
          arrowOutwardSvg +
          '</a>'
        : '';

      csOverlay.innerHTML =
        '<header class="cs-header">' +
          '<div class="container-narrow cs-header-inner">' +
            '<button type="button" data-close-cs class="btn btn-dark" style="padding:8px 16px; min-height:38px;" data-cursor-hover>' +
              arrowBackSvg +
              '<span>All work</span>' +
            '</button>' +
            '<span class="label-mono" style="letter-spacing:0.12em;">' +
              d.title +
            '</span>' +
            '<span class="label-mono text-muted-light tabular-nums">' +
              d.index +
            '</span>' +
          '</div>' +
        '</header>' +
        '<div class="container-narrow cs-body">' +
          '<span class="label-mono text-muted-light">' +
            d.category +
          '</span>' +
          '<h1 class="cs-hero-title">' +
            d.title +
          '</h1>' +
          '<p class="cs-summary">' +
            d.summary +
          '</p>' +
          '<div class="cs-hero-media">' +
            '<img src="' +
              d.image +
              '" alt="' +
              d.title +
              ' showcase" class="project-image" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="height:auto;" />' +
            '<div class="project-media-fallback" hidden style="min-height:320px;">' +
              '<span class="label-mono">' +
                d.category +
              '</span>' +
              '<strong class="fallback-title">' +
                d.title +
              '</strong>' +
            '</div>' +
          '</div>' +
          '<div class="cs-meta-strip">' +
            metaHtml +
          '</div>' +
          '<div class="cs-metrics-grid">' +
            metricsHtml +
          '</div>' +
          '<section class="cs-section">' +
            '<h2 class="cs-section-heading">' +
              d.workflowHeading +
            '</h2>' +
            '<div class="cs-flows-list">' +
              flowsHtml +
            '</div>' +
          '</section>' +
          '<section class="cs-section">' +
            '<h2 class="cs-section-heading">Technology Stack</h2>' +
            '<div class="project-tech-inline label-mono">' +
              techHtml +
            '</div>' +
          '</section>' +
          '<section class="cs-section" style="margin-bottom:0;">' +
            '<div class="section-header" style="border-bottom:none; padding-bottom:0; margin-bottom:24px;">' +
              '<h2 class="cs-section-heading" style="margin-bottom:0;">More Work</h2>' +
              '<span class="label-mono text-muted-light">Keep Exploring</span>' +
            '</div>' +
            '<div class="cs-more-grid">' +
              '<button type="button" data-switch-cs="' +
                d.otherKey +
                '" class="cs-switch-card" data-cursor-hover>' +
                '<div style="display:flex; align-items:center; gap:16px;">' +
                  '<img src="' +
                    d.otherImg +
                    '" alt="' +
                    d.otherTitle +
                    '" class="cs-switch-thumb" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
                  '<div>' +
                    '<span class="label-mono text-muted-light" style="display:block;">' +
                      d.otherLabel +
                    '</span>' +
                    '<span class="body-md" style="font-weight:600; display:block;">' +
                      d.otherTitle +
                    '</span>' +
                    '<span class="body-sm text-muted-light">' +
                      d.otherSub +
                    '</span>' +
                  '</div>' +
                '</div>' +
                arrowForwardSvg +
              '</button>' +
              deployCardHtml +
            '</div>' +
            '<button type="button" data-close-cs class="btn btn-dark" data-cursor-hover>' +
              arrowBackSvg +
              '<span>Back to all work</span>' +
            '</button>' +
          '</section>' +
        '</div>';

      csOverlay.hidden = false;
      csOverlay.scrollTop = 0;
      document.body.classList.add('modal-open');

      attachImageFallbacks(csOverlay);

      csOverlay.querySelectorAll('[data-close-cs]').forEach(function (btn) {
        btn.addEventListener('click', closeCaseStudy);
      });

      csOverlay.querySelectorAll('[data-switch-cs]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          renderCaseStudy(btn.getAttribute('data-switch-cs'));
        });
      });
    }

    document.querySelectorAll('[data-open-case-study]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        renderCaseStudy(trigger.getAttribute('data-open-case-study'));
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !csOverlay.hidden) {
        closeCaseStudy();
      }
    });
  }

  /* ------------------------------------------------------------------------
     INITIALIZE ON DOM READY
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    syncCanonicalUrls();
    initHeroRevealDelays();
    initPreloader();
    initScrollReveal();
    initNavigationSpy();
    initParallax();
    initMagneticButtons();
    initCustomCursor();
    initMobileMenu();
    attachImageFallbacks(document);
    initContactActions();
    initCaseStudyOverlay();
  });
})();
