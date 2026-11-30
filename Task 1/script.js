/**
 * AuraNav - Interactive Navigation Menu Logic
 * Features:
 *  - Fixed position scroll listener (updates background, borders, font colors, padding)
 *  - Dynamic JavaScript hover interactivity (custom accent color and glow per menu item)
 *  - Scroll progress bar percentage computation
 *  - IntersectionObserver Scrollspy for active section tracking
 *  - Mobile responsive hamburger menu drawer with keyboard & ARIA accessibility
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Element References ---
  const navbar = document.getElementById('mainNavbar');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const servicesDropdownBtn = document.getElementById('servicesDropdownBtn');
  const sections = document.querySelectorAll('section[id]');

  // Scroll threshold (in pixels) to trigger the scrolled styling
  const SCROLL_THRESHOLD = 50;

  // =========================================================================
  // 1. Scroll Interactivity: Navbar Style & Background Color Alteration
  // =========================================================================
  let isTicking = false;

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    // Toggle .scrolled class based on scroll position
    if (scrollY > SCROLL_THRESHOLD) {
      if (!navbar.classList.contains('scrolled')) {
        navbar.classList.add('scrolled');
      }
    } else {
      if (navbar.classList.contains('scrolled')) {
        navbar.classList.remove('scrolled');
      }
    }

    // Update Scroll Progress Bar percentage
    if (scrollProgressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progressPercent = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      scrollProgressBar.style.width = `${Math.min(100, Math.max(0, progressPercent))}%`;
    }

    isTicking = false;
  }

  // Optimized scroll listener with requestAnimationFrame
  window.addEventListener('scroll', () => {
    if (!isTicking) {
      window.requestAnimationFrame(handleScroll);
      isTicking = true;
    }
  }, { passive: true });

  // Initial trigger on load
  handleScroll();

  // =========================================================================
  // 2. Hover Interactivity via JavaScript
  //    Changes background color, text color, and glow when hovering over items
  // =========================================================================
  navLinks.forEach((link) => {
    // Extract custom color defined in data-color attribute or fallback to default
    const customColor = link.getAttribute('data-color') || '#6366f1';

    // Store original inline styling properties if any
    let originalColor = '';

    link.addEventListener('mouseenter', (e) => {
      // Dynamic JS hover effect: update text color and subtle glow
      link.classList.add('custom-hover-active');
      link.style.setProperty('--item-glow-color', `${customColor}40`);
      
      // If the link is not currently active, tint the text with the custom accent color
      if (!link.classList.contains('active')) {
        originalColor = link.style.color;
        link.style.color = customColor;
        link.style.backgroundColor = `${customColor}18`; // 10% opacity tint
        link.style.borderColor = `${customColor}44`;
      }
    });

    link.addEventListener('mouseleave', (e) => {
      link.classList.remove('custom-hover-active');
      
      // Reset custom hover styles if not active
      if (!link.classList.contains('active')) {
        link.style.color = originalColor;
        link.style.backgroundColor = '';
        link.style.borderColor = '';
      }
    });

    // Handle in-page smooth click and mobile drawer closing
    link.addEventListener('click', (e) => {
      const targetHref = link.getAttribute('href');
      
      // If it's an in-page hash anchor (e.g. #features)
      if (targetHref && targetHref.startsWith('#')) {
        const targetElement = document.querySelector(targetHref);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      }

      // Close mobile menu if open
      if (navMenu && navMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  });

  // =========================================================================
  // 3. Scrollspy: Automatically Highlight Menu Item of Visible Section
  // =========================================================================
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -65% 0px', // Activate when section enters middle viewport
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.getAttribute('id');
          setActiveNavLink(`#${sectionId}`);
        }
      });
    }, observerOptions);

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  function setActiveNavLink(hash) {
    navLinks.forEach((link) => {
      const linkHref = link.getAttribute('href');
      
      // Match anchor href with active section
      if (linkHref === hash || (hash === '#home' && linkHref === 'index.html')) {
        link.classList.add('active');
        link.style.color = '#ffffff';
        link.style.backgroundColor = '';
        link.style.borderColor = '';
      } else if (!link.classList.contains('external-link')) {
        link.classList.remove('active');
        link.style.color = '';
        link.style.backgroundColor = '';
        link.style.borderColor = '';
      }
    });
  }

  // =========================================================================
  // 4. Mobile Menu Drawer & Hamburger Toggle Interactivity
  // =========================================================================
  function toggleMobileMenu() {
    const isOpen = navMenu.classList.toggle('is-open');
    hamburgerBtn.classList.toggle('is-active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function closeMobileMenu() {
    if (navMenu.classList.contains('is-open')) {
      navMenu.classList.remove('is-open');
      hamburgerBtn.classList.remove('is-active');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
    }
  }

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });

    // Close when clicking outside of the navbar
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });

    // Close on Escape key press for accessibility
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileMenu();
      }
    });
  }

  // =========================================================================
  // 5. Dropdown Menu Toggle (For mobile or touch devices)
  // =========================================================================
  if (servicesDropdownBtn) {
    const parentItem = servicesDropdownBtn.closest('.has-dropdown');
    
    // Toggle dropdown on click for touch screens / mobile
    servicesDropdownBtn.addEventListener('click', (e) => {
      if (window.innerWidth <= 868) {
        e.preventDefault();
        const isOpen = parentItem.classList.toggle('dropdown-open');
        servicesDropdownBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
    });
  }
});
