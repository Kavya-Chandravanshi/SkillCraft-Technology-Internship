/**
 * KAVYA CHANDRAVANSHI — PORTFOLIO JAVASCRIPT
 * Features: Typing headline, dark/light theme toggle, mobile navigation,
 * project modals, skill filtering, contact validation, toast alerts, copy clipboard.
 */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // 1. DYNAMIC TYPING EFFECT (Hero Headline)
  // =========================================================================
  const typedTextEl = document.getElementById('typed-text');
  const phrases = [
    'Full-Stack Web Architect',
    'React 19 & Next.js 15 Specialist',
    'Node.js & Cloud Systems Engineer',
    'UI/UX & Accessibility (A11y) Advocate',
    'High-Performance Web Craftsman'
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 80;

  function typeEffect() {
    if (!typedTextEl) return;
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      typedTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40;
    } else {
      typedTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 90;
    }

    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      typeSpeed = 1800; // Pause at end of phrase
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typeSpeed = 400; // Pause before typing new phrase
    }

    setTimeout(typeEffect, typeSpeed);
  }
  typeEffect();

  // =========================================================================
  // 2. THEME SWITCHER (Dark & Light Mode)
  // =========================================================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleDarkIcon = document.getElementById('theme-toggle-dark-icon');
  const themeToggleLightIcon = document.getElementById('theme-toggle-light-icon');

  function updateThemeUI(isDark) {
    if (isDark) {
      document.documentElement.classList.add('dark');
      themeToggleDarkIcon?.classList.add('hidden');
      themeToggleLightIcon?.classList.remove('hidden');
    } else {
      document.documentElement.classList.remove('dark');
      themeToggleDarkIcon?.classList.remove('hidden');
      themeToggleLightIcon?.classList.add('hidden');
    }
  }

  // Check saved theme or system preference
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialIsDark = savedTheme ? savedTheme === 'dark' : true; // default dark
  updateThemeUI(initialIsDark);

  themeToggleBtn?.addEventListener('click', () => {
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    const newIsDark = !isCurrentlyDark;
    updateThemeUI(newIsDark);
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
  });

  // =========================================================================
  // 3. HEADER SCROLL EFFECT & SCROLL SPY
  // =========================================================================
  const mainHeader = document.getElementById('main-header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    // Header shrink / background blur enhancement
    if (scrollY > 50) {
      mainHeader?.classList.add('scrolled');
    } else {
      mainHeader?.classList.remove('scrolled');
    }

    // Back to top button visibility
    if (scrollY > 400) {
      backToTopBtn?.classList.remove('opacity-0', 'pointer-events-none');
    } else {
      backToTopBtn?.classList.add('opacity-0', 'pointer-events-none');
    }

    // Scroll Spy active navigation state
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 140;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active-link');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active-link');
      }
    });
  });

  // Back to top click handler
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // =========================================================================
  // 4. MOBILE MENU DRAWER
  // =========================================================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const hamburgerIcon = document.getElementById('hamburger-icon');
  const closeIcon = document.getElementById('close-icon');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function toggleMobileMenu() {
    const isHidden = mobileMenu?.classList.contains('hidden');
    if (isHidden) {
      mobileMenu?.classList.remove('hidden');
      hamburgerIcon?.classList.add('hidden');
      closeIcon?.classList.remove('hidden');
    } else {
      mobileMenu?.classList.add('hidden');
      hamburgerIcon?.classList.remove('hidden');
      closeIcon?.classList.add('hidden');
    }
  }

  mobileMenuBtn?.addEventListener('click', toggleMobileMenu);

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (!mobileMenu?.classList.contains('hidden')) {
        toggleMobileMenu();
      }
    });
  });

  // =========================================================================
  // 5. SKILL FILTERING BY DISCIPLINE
  // =========================================================================
  const skillTabBtns = document.querySelectorAll('.skill-tab-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  skillTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      skillTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const selectedCategory = btn.getAttribute('data-category');

      skillCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (selectedCategory === 'all' || cardCategory === selectedCategory) {
          card.style.display = 'block';
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.transition = 'opacity 0.3s ease';
            card.style.opacity = '1';
          }, 10);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // =========================================================================
  // 6. PROJECT FILTERING BY CATEGORY
  // =========================================================================
  const projectTabBtns = document.querySelectorAll('.project-tab-btn');
  const projectCards = document.querySelectorAll('.project-card');

  projectTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      projectTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (filterValue === 'all' || cardCategory === filterValue) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.transition = 'opacity 0.3s ease';
            card.style.opacity = '1';
          }, 10);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // =========================================================================
  // 7. PROJECT DETAILS MODAL DATA & HANDLERS
  // =========================================================================
  const projectsData = {
    p1: {
      title: 'Nexus Cloud Analytics Platform',
      category: 'B2B SaaS • Enterprise Architecture',
      img: 'assets/project-1.svg',
      problem: 'Enterprise clients were struggling with sluggish reporting tools that took over 12 seconds to generate complex multi-tenant billing and usage summaries across distributed clouds.',
      solution: 'Engineered a real-time analytics portal utilizing Next.js 15 App Router with React Server Components, server-side caching via Redis, and TimescaleDB hyper-tables for fast continuous aggregations.',
      metrics: [
        'Reduced report query generation time from 12.4s down to 340ms (97% reduction).',
        'Maintained sub-50ms p99 response times under 40,000 concurrent active telemetry streams.',
        'Adopted by 18 enterprise accounts with over $1.8M ARR in year-one subscriptions.'
      ],
      tags: ['Next.js 15', 'TypeScript', 'TimescaleDB', 'Redis', 'Tailwind CSS', 'Docker', 'AWS ECS'],
      repo: 'https://github.com'
    },
    p2: {
      title: 'AuraCommerce Headless Platform',
      category: 'E-Commerce • Headless Architecture',
      img: 'assets/project-2.svg',
      problem: 'A legacy monolithic Magento store suffered from a 68% mobile abandonment rate, high server costs, and poor lighthouse mobile scores averaging below 35/100.',
      solution: 'Re-architected the frontend into a headless React single-page storefront connected via GraphQL to Shopify and custom Stripe Payment Elements with client-side persistent cart synchronization.',
      metrics: [
        'Boosted mobile conversion rate by 34% within the first 60 days of relaunch.',
        'Achieved 99/100 Mobile Lighthouse Performance score with sub-second LCP.',
        'Processed over $4.2M in error-free transactional volume with zero downtime during Black Friday.'
      ],
      tags: ['React 19', 'GraphQL', 'Stripe API', 'Edge Middleware', 'Tailwind CSS', 'Vitest'],
      repo: 'https://github.com'
    },
    p3: {
      title: 'SynthCode AI IDE & Copilot',
      category: 'Developer Tools • Real-Time AI',
      img: 'assets/project-3.svg',
      problem: 'Remote developer teams lacked an integrated browser-based IDE that offered both low-latency collaborative editing and context-aware AI refactoring suggestions.',
      solution: 'Constructed a web-based code workspace integrating Microsoft Monaco Editor, WebSockets for multi-user keystroke streaming, and streaming LLM token completion with inline git-style diffs.',
      metrics: [
        'Over 14,000 developers signed up during open beta release.',
        'Achieved sub-20ms multi-cursor synchronization latency across continental zones.',
        'Featured in Product Hunt top 5 Developer Tools of the week.'
      ],
      tags: ['Monaco Editor', 'WebSockets', 'OpenAI API', 'Node.js', 'Express', 'Docker Sandbox'],
      repo: 'https://github.com'
    },
    p4: {
      title: 'PulseFlow Health & Activity Tracker',
      category: 'PWA • Biometric Data Visualization',
      img: 'assets/project-4.svg',
      problem: 'Users wanted a responsive, privacy-first wellness application that worked seamlessly without mandatory cloud tracking or requiring an active cellular connection.',
      solution: 'Developed a zero-telemetry Progressive Web App (PWA) with client-side encrypted IndexedDB storage, hardware-accelerated SVG circular progress rings, and Service Worker offline caching.',
      metrics: [
        '100% offline functionality verified across iOS, Android, and Desktop Chrome.',
        'Installed by 25,000+ health enthusiasts with a 4.9/5 star satisfaction rating.',
        'Smooth 60fps animations on low-power mobile hardware.'
      ],
      tags: ['PWA', 'SVG Animations', 'IndexedDB', 'Service Workers', 'CSS Houdini', 'TypeScript'],
      repo: 'https://github.com'
    },
    p5: {
      title: 'CollabBoard Shared Virtual Canvas',
      category: 'Real-Time Systems • CRDTs',
      img: 'assets/project-5.svg',
      problem: 'Collaborative drawing and diagramming tools often suffer from merge conflicts, high server licensing costs, and noticeable jitter when multiple team members sketch simultaneously.',
      solution: 'Built an infinite HTML5 Canvas whiteboard powered by conflict-free replicated data types (Yjs CRDTs), WebRTC peer-to-peer data channels, and low-latency vector smoothing algorithms.',
      metrics: [
        'Handles 50+ simultaneous artists on one canvas with zero split-brain state conflicts.',
        'Cut central server bandwidth requirements by 80% via direct WebRTC mesh routing.',
        'Recognized with 1,200+ GitHub stars as an open-source collaboration reference.'
      ],
      tags: ['HTML5 Canvas', 'Yjs CRDTs', 'WebRTC', 'WebSockets', 'TypeScript', 'Tailwind CSS'],
      repo: 'https://github.com'
    },
    p6: {
      title: 'CloudPulse Edge Monitoring Platform',
      category: 'DevOps • Distributed Telemetry',
      img: 'assets/project-6.svg',
      problem: 'Distributed microservices spread across multiple cloud providers experienced intermittent regional latency spikes that went undetected by single-point monitoring probes.',
      solution: 'Created an edge probe platform deploying lightweight Go daemon workers across 14 global regions, streaming ping, TLS handshake, and DNS resolution metrics into a central React dashboard.',
      metrics: [
        'Reduced Mean Time To Detection (MTTD) of regional outages from 14 minutes to 8 seconds.',
        'Ingests over 1.4 Billion synthetic probe pings monthly with automated PagerDuty webhooks.',
        'Successfully prevented 9 severe SLA breaches across production clusters.'
      ],
      tags: ['Go Microservices', 'React 19', 'Prometheus', 'TimescaleDB', 'Docker', 'Webhooks'],
      repo: 'https://github.com'
    }
  };

  const projectModal = document.getElementById('project-modal');
  const closeProjectBtn = document.getElementById('close-project-btn');
  const closeProjectBottomBtn = document.getElementById('close-project-bottom-btn');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalImg = document.getElementById('modal-img');
  const modalProblem = document.getElementById('modal-problem');
  const modalSolution = document.getElementById('modal-solution');
  const modalMetrics = document.getElementById('modal-metrics');
  const modalTags = document.getElementById('modal-tags');
  const modalRepoLink = document.getElementById('modal-repo-link');

  function openProjectModal(projectId) {
    const data = projectsData[projectId];
    if (!data || !projectModal) return;

    modalTitle.textContent = data.title;
    modalCategory.textContent = data.category;
    modalImg.src = data.img;
    modalImg.alt = data.title;
    modalProblem.textContent = data.problem;
    modalSolution.textContent = data.solution;
    modalRepoLink.href = data.repo;

    // Render metrics
    modalMetrics.innerHTML = '';
    data.metrics.forEach(metric => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2 text-slate-300';
      li.innerHTML = `<span class="text-brand-400 font-bold">✓</span> <span>${metric}</span>`;
      modalMetrics.appendChild(li);
    });

    // Render tags
    modalTags.innerHTML = '';
    data.tags.forEach(tag => {
      const span = document.createElement('span');
      span.className = 'mini-tag';
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    projectModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    projectModal?.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Bind trigger buttons
  document.querySelectorAll('.view-details-btn, .view-details-link').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pid = btn.getAttribute('data-project');
      if (pid) openProjectModal(pid);
    });
  });

  closeProjectBtn?.addEventListener('click', closeProjectModal);
  closeProjectBottomBtn?.addEventListener('click', closeProjectModal);

  projectModal?.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  // =========================================================================
  // 8. RESUME PREVIEW MODAL & PRINTING
  // =========================================================================
  const resumeModal = document.getElementById('resume-modal');
  const openResumeBtn = document.getElementById('open-resume-btn');
  const openResumeMobileBtn = document.getElementById('open-resume-mobile-btn');
  const closeResumeBtn = document.getElementById('close-resume-btn');
  const closeResumeBottomBtn = document.getElementById('close-resume-bottom-btn');
  const printResumeBtn = document.getElementById('print-resume-btn');

  function openResume() {
    resumeModal?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (!mobileMenu?.classList.contains('hidden')) {
      toggleMobileMenu();
    }
  }

  function closeResume() {
    resumeModal?.classList.add('hidden');
    document.body.style.overflow = '';
  }

  openResumeBtn?.addEventListener('click', openResume);
  openResumeMobileBtn?.addEventListener('click', openResume);
  closeResumeBtn?.addEventListener('click', closeResume);
  closeResumeBottomBtn?.addEventListener('click', closeResume);

  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) closeResume();
  });

  printResumeBtn?.addEventListener('click', () => {
    window.print();
  });

  // Escape key listener for all modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!projectModal?.classList.contains('hidden')) closeProjectModal();
      if (!resumeModal?.classList.contains('hidden')) closeResume();
    }
  });

  // =========================================================================
  // 9. TOAST NOTIFICATION UTILITY
  // =========================================================================
  const toast = document.getElementById('toast');
  const toastTitle = document.getElementById('toast-title');
  const toastMessage = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(title, message) {
    if (!toast) return;
    if (toastTitle) toastTitle.textContent = title;
    if (toastMessage) toastMessage.textContent = message;

    toast.classList.remove('hidden');
    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 4500);
  }

  // =========================================================================
  // 10. COPY EMAIL TO CLIPBOARD
  // =========================================================================
  const emailToCopy = 'kavya.chandravanshi@example.com';
  const copyHeroBtn = document.getElementById('copy-email-hero');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailText = document.getElementById('copy-email-text');

  function triggerCopyEmail(buttonEl, labelEl) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(emailToCopy).then(() => {
        showToast('Copied to Clipboard!', `Email address copied: ${emailToCopy}`);
        if (labelEl) {
          const originalText = labelEl.textContent;
          labelEl.textContent = 'Copied to Clipboard! ✓';
          setTimeout(() => {
            labelEl.textContent = originalText;
          }, 2500);
        }
      }).catch(() => {
        showToast('Copy Failed', 'Please manually select and copy the email address.');
      });
    } else {
      showToast('Clipboard Notice', `Email: ${emailToCopy}`);
    }
  }

  copyHeroBtn?.addEventListener('click', () => triggerCopyEmail(copyHeroBtn));
  copyEmailBtn?.addEventListener('click', () => triggerCopyEmail(copyEmailBtn, copyEmailText));

  // =========================================================================
  // 11. INTERACTIVE CONTACT FORM VALIDATION & SUBMISSION
  // =========================================================================
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const subjectInput = document.getElementById('contact-subject');
  const messageInput = document.getElementById('contact-message');
  const submitBtn = document.getElementById('submit-btn');
  const submitText = document.getElementById('submit-text');
  const submitSpinner = document.getElementById('submit-spinner');

  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const subjectError = document.getElementById('subject-error');
  const messageError = document.getElementById('message-error');

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Reset error states
    [nameError, emailError, subjectError, messageError].forEach(el => el?.classList.remove('visible'));
    [nameInput, emailInput, subjectInput, messageInput].forEach(el => el?.classList.remove('border-rose-500'));

    // Validate Name
    if (!nameInput.value.trim()) {
      nameError?.classList.add('visible');
      nameInput.classList.add('border-rose-500');
      isValid = false;
    }

    // Validate Email
    if (!validateEmail(emailInput.value.trim())) {
      emailError?.classList.add('visible');
      emailInput.classList.add('border-rose-500');
      isValid = false;
    }

    // Validate Subject
    if (!subjectInput.value.trim()) {
      subjectError?.classList.add('visible');
      subjectInput.classList.add('border-rose-500');
      isValid = false;
    }

    // Validate Message (at least 15 chars)
    if (messageInput.value.trim().length < 15) {
      messageError?.classList.add('visible');
      messageInput.classList.add('border-rose-500');
      isValid = false;
    }

    if (!isValid) return;

    // Simulate submission with button state
    submitBtn.disabled = true;
    submitSpinner?.classList.remove('hidden');
    submitText.textContent = 'Sending Message...';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitSpinner?.classList.add('hidden');
      submitText.textContent = 'Send Message 🚀';

      const senderName = nameInput.value.trim();
      contactForm.reset();

      showToast(
        `Thank You, ${senderName}!`,
        'Your message has been received. I will reply to you within 24 business hours.'
      );
    }, 1200);
  });

  // Real-time error clearance on input
  [nameInput, emailInput, subjectInput, messageInput].forEach(input => {
    input?.addEventListener('input', () => {
      input.classList.remove('border-rose-500');
      const err = document.getElementById(`${input.id.replace('contact-', '')}-error`);
      err?.classList.remove('visible');
    });
  });

  // =========================================================================
  // 12. DYNAMIC FOOTER YEAR
  // =========================================================================
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

});
