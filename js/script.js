const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  root.dataset.theme = theme;
  try { localStorage.setItem('george-portfolio-theme', theme); } catch {}
  const dark = theme === 'dark';
  themeToggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  themeToggle.firstElementChild.textContent = dark ? '☼' : '◐';
  themeMeta?.setAttribute('content', dark ? '#1b2440' : '#fde672');
}

let savedTheme = null;
try { savedTheme = localStorage.getItem('george-portfolio-theme'); } catch {}
applyTheme(savedTheme || 'light');
themeToggle.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
function closeMenu() {
  mainNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

const progressBar = document.getElementById('progressBar');
let progressFrame = 0;
function updateScrollProgress() {
  if (progressFrame) cancelAnimationFrame(progressFrame);
  progressFrame = requestAnimationFrame(() => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0}%`;
  });
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();

const sectionLinks = [...document.querySelectorAll('.main-nav a')];
const mascotBubble = document.getElementById('mascotBubble');
const mascotFrame = document.querySelector('.mascot-frame');
const mascotSprite = document.getElementById('mascotSprite');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mascotNotes = {
  intro: 'Hello from Cairo!',
  work: 'Pick a project!',
  about: 'A little about me.',
  experience: 'Built step by step.',
  skills: 'Always learning!',
  contact: 'Say hi?'
};
const mascotPoses = {
  intro: { col: 0, row: 0 },
  work: { col: 1, row: 0 },
  about: { col: 2, row: 0 },
  experience: { col: 3, row: 0 },
  skills: { col: 2, row: 2 },
  contact: { col: 6, row: 3 },
  walking: { col: 1, row: 3 }
};
let sectionPose = mascotPoses.intro;
let isScrolling = false;
let scrollIdleTimer = 0;
function showMascotPose(pose) {
  if (!pose) return;
  mascotSprite.style.backgroundPosition = `${pose.col * (100 / 6)}% ${pose.row * (100 / 3)}%`;
  mascotFrame.classList.add('has-reaction');
}
window.addEventListener('scroll', () => {
  if (reduceMotion.matches) return;
  isScrolling = true;
  showMascotPose(mascotPoses.walking);
  clearTimeout(scrollIdleTimer);
  scrollIdleTimer = setTimeout(() => {
    isScrolling = false;
    showMascotPose(sectionPose);
  }, 180);
}, { passive: true });
const activeSectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    sectionLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    mascotBubble.textContent = mascotNotes[entry.target.id] || 'Hi, I’m George!';
    sectionPose = mascotPoses[entry.target.id] || sectionPose;
    if (!isScrolling) showMascotPose(sectionPose);
  });
}, { rootMargin: '-30% 0px -60% 0px' });
document.querySelectorAll('main section[id]').forEach(section => activeSectionObserver.observe(section));

if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !reduceMotion.matches) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero-eyebrow', { y: 16, autoAlpha: 0, duration: 0.55 })
    .from('.hero-title', { y: 60, rotateX: -8, autoAlpha: 0, duration: 1, transformOrigin: 'left bottom' }, '-=0.15')
    .from('.hero-intro, .hero-actions', { y: 22, autoAlpha: 0, duration: 0.65, stagger: 0.12 }, '-=0.35')
    .from('.scroll-mascot', { x: 80, y: -35, rotate: 9, scale: 0.82, autoAlpha: 0, duration: 0.9 }, '-=0.65');

  const mascot = document.getElementById('scrollMascot');
  const mascotPath = gsap.timeline({
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.1,
      invalidateOnRefresh: true
    }
  });
  const mascotY = fraction => () => window.innerWidth <= 540 ? (fraction - 0.15) * 80 : window.innerHeight * fraction;
  mascotPath.to(mascot, { y: mascotY(0.13), x: () => -Math.min(24, window.innerWidth * 0.02), rotation: 5, ease: 'none' }, 0.12)
    .to(mascot, { y: mascotY(0.3), x: () => -Math.min(12, window.innerWidth * 0.01), rotation: -5, ease: 'none' }, 0.38)
    .to(mascot, { y: mascotY(0.08), x: 0, rotation: 4, ease: 'none' }, 0.64)
    .to(mascot, { y: mascotY(0.25), x: () => -Math.min(20, window.innerWidth * 0.017), rotation: -3, ease: 'none' }, 0.86)
    .to(mascot, { y: mascotY(0.14), x: 0, rotation: 0, ease: 'none' }, 1);

  gsap.utils.toArray('.reveal').forEach((element, index) => {
    gsap.fromTo(element, { y: 36, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: 0.72, delay: (index % 3) * 0.06, ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true }
    });
  });

  gsap.utils.toArray('.work-art').forEach(art => {
    gsap.fromTo(art, { clipPath: 'inset(8% 4% 8% 4%)', scale: 0.96 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.85, ease: 'power2.out',
      scrollTrigger: { trigger: art, start: 'top 88%', once: true }
    });
  });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        gsap.to(card, { rotateY: x * 3, rotateX: y * -3, transformPerspective: 900, transformOrigin: 'center', duration: 0.4, ease: 'power2.out' });
      });
      card.addEventListener('pointerleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.55, ease: 'elastic.out(1, 0.55)' }));
    });
  }
} else {
  document.querySelectorAll('.reveal').forEach(element => {
    element.style.opacity = '1';
    element.style.transform = 'none';
  });
  const mascot = document.getElementById('scrollMascot');
  const moveMascot = () => {
    if (reduceMotion.matches) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    const y = window.innerWidth <= 540 ? Math.sin(progress * Math.PI * 8) * 5 : window.innerHeight * (0.12 + Math.sin(progress * Math.PI * 5) * 0.1);
    const x = window.innerWidth <= 540 ? Math.sin(progress * Math.PI * 4) * 5 : -Math.sin(progress * Math.PI * 4) * Math.min(18, window.innerWidth * 0.015);
    mascot.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.sin(progress * Math.PI * 4) * 4}deg)`;
  };
  window.addEventListener('scroll', moveMascot, { passive: true });
  window.addEventListener('resize', moveMascot, { passive: true });
  moveMascot();
}

reduceMotion.addEventListener?.('change', event => {
  if (!event.matches || typeof gsap === 'undefined') return;
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  gsap.globalTimeline.clear();
  gsap.set('.reveal', { clearProps: 'all', autoAlpha: 1 });
  gsap.set('#scrollMascot', { clearProps: 'transform' });
});
