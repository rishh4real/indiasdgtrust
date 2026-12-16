const menuButton = document.querySelector('[data-menu-button]');
const navigation = document.querySelector('[data-navigation]');
const siteHeader = document.querySelector('[data-header]');
const dropdownTriggers = [...document.querySelectorAll('[data-dropdown-trigger]')];
const dropdowns = [...document.querySelectorAll('[data-dropdown]')];

function closeDropdowns(except = null) {
  dropdownTriggers.forEach((trigger) => {
    const keepOpen = trigger === except;
    trigger.setAttribute('aria-expanded', String(keepOpen));
  });
  dropdowns.forEach((dropdown) => {
    dropdown.hidden = dropdown.id !== except?.getAttribute('aria-controls');
  });
}

function closeNavigation() {
  closeDropdowns();
  navigation?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
}

menuButton?.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  if (!isOpen) closeDropdowns();
});

dropdownTriggers.forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    closeDropdowns(isOpen ? null : trigger);
  });
});

dropdowns.forEach((dropdown) => {
  dropdown.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNavigation);
  });
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeNavigation);
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.revamp-header')) closeDropdowns();
});

window.addEventListener('hashchange', closeNavigation);

function updateHeaderState() {
  siteHeader?.classList.toggle('is-scrolled', window.scrollY > 24);
}

window.addEventListener('scroll', updateHeaderState, { passive: true });
updateHeaderState();

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeNavigation();
  }
});

const hero = document.querySelector('.revamp-hero');
const heroImage = document.querySelector('[data-hero-image]');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateHeroParallax() {
  if (!hero || !heroImage || prefersReducedMotion) return;
  const heroBounds = hero.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, -heroBounds.top / heroBounds.height));
  heroImage.style.setProperty('--hero-parallax', `${Math.round(progress * 12)}px`);
}

let heroParallaxFrame = 0;
function queueHeroParallax() {
  if (heroParallaxFrame) return;
  heroParallaxFrame = requestAnimationFrame(() => {
    updateHeroParallax();
    heroParallaxFrame = 0;
  });
}

if (!prefersReducedMotion) {
  window.addEventListener('scroll', queueHeroParallax, { passive: true });
  updateHeroParallax();
}

const impactSection = document.querySelector('[data-impact-section]');
const impactCounts = [...document.querySelectorAll('[data-count-value]')];

function formatImpactValue(value, suffix = '') {
  return `${Math.round(value).toLocaleString('en-IN')}${suffix}`;
}

function animateImpactCounts() {
  impactCounts.forEach((count) => {
    const target = Number(count.dataset.countValue);
    const suffix = count.dataset.countSuffix || '';
    if (prefersReducedMotion) {
      count.textContent = formatImpactValue(target, suffix);
      return;
    }
    const startedAt = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      count.textContent = formatImpactValue(target * (1 - Math.pow(1 - progress, 3)), suffix);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

if (impactSection) {
  const revealImpact = () => {
    impactSection.classList.add('is-visible');
    animateImpactCounts();
  };
  if ('IntersectionObserver' in window) {
    const impactObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        revealImpact();
        observer.disconnect();
      }
    }, { threshold: .25 });
    impactObserver.observe(impactSection);
  } else {
    revealImpact();
  }
}

const revealTargets = [
  ...document.querySelectorAll('.ctsi-about > *, .ctsi-principles article, .ctsi-numbers > .section-label, .ctsi-numbers > h2, .impact-stat, .impact-caption, .revamp-work > *, .main-projects > *, .revamp-differentiators > *')
];

revealTargets.forEach((target, index) => {
  target.classList.add('scroll-reveal');
  target.style.setProperty('--reveal-delay', `${(index % 6) * 65}ms`);
});

function revealTarget(target) {
  target.classList.add('is-revealed');
}

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealTargets.forEach(revealTarget);
} else {
  const scrollRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      revealTarget(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: .16, rootMargin: '0px 0px -5% 0px' });
  revealTargets.forEach((target) => scrollRevealObserver.observe(target));
}

const workTabs = [...document.querySelectorAll('[data-work-tabs] .work-pillar')];
const workFeature = document.querySelector('[data-work-feature]');

if (workTabs.length && workFeature) {
  const featureTitle = workFeature.querySelector('[data-work-feature-title]');
  const featureDescription = workFeature.querySelector('[data-work-feature-description]');
  const featureIndex = workFeature.querySelector('[data-work-feature-index]');
  const featureImage = workFeature.querySelector('[data-work-feature-image]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeWorkIndex = 0;
  let rotationTimer;

  const activateWork = (index) => {
    activeWorkIndex = index;
    const tab = workTabs[index];
    workTabs.forEach((item) => {
      item.classList.toggle('is-active', item === tab);
      item.setAttribute('aria-pressed', String(item === tab));
    });
    featureTitle.textContent = tab.dataset.workTitle;
    featureDescription.textContent = tab.dataset.workDescription;
    featureIndex.textContent = `${tab.dataset.workIndex} · Focus Area`;
    featureImage.src = tab.dataset.workImage;
    if (!reducedMotion) {
      workFeature.animate([
        { opacity: .35, transform: 'translateY(7px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 280, easing: 'cubic-bezier(.22,.8,.2,1)' });
    }
  };

  const startWorkRotation = () => {
    if (reducedMotion || rotationTimer) return;
    rotationTimer = window.setInterval(() => activateWork((activeWorkIndex + 1) % workTabs.length), 4000);
  };

  const stopWorkRotation = () => {
    window.clearInterval(rotationTimer);
    rotationTimer = undefined;
  };

  workTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateWork(index));
  });

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const workRotationObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) startWorkRotation();
      else stopWorkRotation();
    }, { threshold: .25 });
    workRotationObserver.observe(workFeature);
  } else if (!reducedMotion) {
    startWorkRotation();
  }
}
