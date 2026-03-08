// ============================================
// Menu Mobile Toggle
// ============================================

const initMobileMenu = () => {
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  
  if (!menuToggle || !menu) return;
  
  const openMenu = () => {
    menu.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  
  const closeMenu = () => {
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  
  const toggleMenu = () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };
  
  // Toggle menu ao clicar no botão
  menuToggle.addEventListener('click', toggleMenu);
  
  // Fecha menu ao clicar em um link
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Fecha menu ao pressionar ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Garante que o scroll da pagina volte ao normal ao sair do breakpoint mobile.
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 769) {
      closeMenu();
    }
  });
};

// ============================================
// Smooth Scroll para âncoras internas
// ============================================

const initSmoothScroll = () => {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      // Permite navegação para home com #
      if (href === '#') return;
      
      e.preventDefault();
      const targetElement = document.querySelector(href);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
};

// ============================================
// Utilitario — Intervalo ligado a visibilidade
// ============================================

const runIntervalWhenVisible = (element, callback, delay) => {
  let intervalId = null;

  const start = () => {
    if (intervalId !== null || document.hidden) return;
    intervalId = window.setInterval(callback, delay);
  };

  const stop = () => {
    if (intervalId === null) return;
    window.clearInterval(intervalId);
    intervalId = null;
  };

  const isInViewport = () => {
    const rect = element.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      return;
    }

    if (isInViewport()) {
      start();
    }
  });

  if (!('IntersectionObserver' in window)) {
    if (isInViewport()) {
      start();
    }
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible) {
        start();
      } else {
        stop();
      }
    },
    { threshold: 0.12 }
  );

  observer.observe(element);
};

// ============================================
// Hero The Kings Bacon — Layout estatico
// ============================================

const initKingsBaconHero = () => {
  const section = document.querySelector('[data-kings-hero]');
  if (!section) return;

  const items = Array.from(section.querySelectorAll('[data-kings-card]'));
  if (items.length !== 3) return;

  const stateClassNames = ['hero-kings-bacon__item--left', 'hero-kings-bacon__item--center', 'hero-kings-bacon__item--right'];

  items.forEach((item, index) => {
    const stateClass = stateClassNames[index] || stateClassNames[0];
    item.classList.remove(...stateClassNames);
    item.classList.add(stateClass);
  });
};

// ============================================
// Secao Ingredientes Premium — Reveal de cards
// ============================================

const initIngredientesPremium = () => {
  const section = document.querySelector('[data-ingredients-section]');
  if (!section) return;

  const cards = Array.from(section.querySelectorAll('[data-ingredient-card] .ingredientes-premium__card'));

  if (!cards.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setVisible = (card) => {
    const parent = card.closest('[data-ingredient-card]');
    const index = Number(parent?.dataset.ingredientIndex || '1');
    card.style.setProperty('--ingredient-index', String(index));
    card.style.transitionDelay = `${(index - 1) * 70}ms`;
    card.classList.add('is-visible');
  };

  if (!('IntersectionObserver' in window)) {
    cards.forEach(setVisible);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        setVisible(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -26px 0px' }
  );

  cards.forEach((card) => observer.observe(card));

  if (prefersReducedMotion) return;

  let activeWaveIndex = 0;

  const setWaveState = (index) => {
    cards.forEach((card, cardIndex) => {
      card.classList.toggle('is-wave-active', cardIndex === index);
    });
  };

  setWaveState(activeWaveIndex);

  window.setInterval(() => {
    if (document.hidden) return;

    activeWaveIndex = (activeWaveIndex + 1) % cards.length;
    setWaveState(activeWaveIndex);
  }, 1400);
};

// ============================================
// Kids Menu — Transformacao de personagens
// ============================================

const initKidsMenuTransformation = () => {
  const section = document.querySelector('[data-kids-menu]');
  if (!section) return;

  const characters = Array.from(section.querySelectorAll('[data-kids-character]'));
  if (characters.length < 2) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = characters.findIndex((image) => image.classList.contains('is-active'));
  if (activeIndex < 0) activeIndex = 0;

  const syncVisibilityState = (nextIndex) => {
    characters.forEach((image, index) => {
      const isCurrent = index === nextIndex;
      image.classList.toggle('is-active', isCurrent);
      image.classList.remove('is-exiting');
      image.setAttribute('aria-hidden', String(!isCurrent));
    });
  };

  syncVisibilityState(activeIndex);

  if (prefersReducedMotion) {
    return;
  }

  const toggleCharacters = () => {
    const currentImage = characters[activeIndex];
    const nextIndex = (activeIndex + 1) % characters.length;
    const nextImage = characters[nextIndex];

    currentImage.classList.add('is-exiting');
    nextImage.classList.remove('is-exiting');
    nextImage.classList.add('is-active');
    nextImage.setAttribute('aria-hidden', 'false');

    window.setTimeout(() => {
      currentImage.classList.remove('is-active');
      currentImage.classList.remove('is-exiting');
      currentImage.setAttribute('aria-hidden', 'true');
    }, 920);

    activeIndex = nextIndex;
  };

  runIntervalWhenVisible(section, toggleCharacters, 3800);
};

// ============================================
// Nosso Menu — Filtros e flip dos cards
// ============================================

const initNossoMenu = () => {
  const section = document.querySelector('[data-menu-section]');
  if (!section) return;

  const filters = Array.from(section.querySelectorAll('[data-menu-filter]'));
  const items = Array.from(section.querySelectorAll('.nosso-menu__item'));

  const applyFilter = (category) => {
    items.forEach((item) => {
      const matches = category === 'todos' || item.dataset.category === category;
      item.classList.toggle('is-hidden', !matches);
    });

    filters.forEach((filterButton) => {
      const isActive = filterButton.dataset.menuFilter === category;
      filterButton.classList.toggle('is-active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });
  };

  filters.forEach((filterButton) => {
    filterButton.addEventListener('click', () => {
      applyFilter(filterButton.dataset.menuFilter || 'todos');
    });
  });
};

// ============================================
// Baixe nosso App — Animacao de entrada unica
// ============================================

const initAppDownloadSection = () => {
  const section = document.querySelector('[data-app-download]');
  if (!section) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    section.classList.add('is-visible');
    return;
  }

  if (!('IntersectionObserver' in window)) {
    section.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          return;
        }

        entry.target.classList.remove('is-visible');
      });
    },
    { threshold: 0.35, rootMargin: '0px 0px -28px 0px' }
  );

  observer.observe(section);
};

// ============================================
// Inicialização — DOMContentLoaded
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSmoothScroll();
  initKingsBaconHero();
  initIngredientesPremium();
  initKidsMenuTransformation();
  initNossoMenu();
  initAppDownloadSection();
});
