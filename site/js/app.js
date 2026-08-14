// ═══════════════════════════════════════════════════
// FEEL FREE STREAMING PLATFORM — Shared JavaScript
// ═══════════════════════════════════════════════════

// ── Navigation Scroll Effect ──
const nav = document.querySelector('.nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ── Toggle Switches ──
document.querySelectorAll('.toggle').forEach(toggle => {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
  });
});

// ── Card Hover Effects ──
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', () => {
    const link = card.dataset.href;
    if (link) window.location.href = link;
  });
});

// ── Smooth Horizontal Scroll (Drag to Scroll) ──
document.querySelectorAll('.content-row').forEach(row => {
  let isDown = false;
  let startX;
  let scrollLeft;

  row.addEventListener('mousedown', (e) => {
    isDown = true;
    row.style.cursor = 'grabbing';
    startX = e.pageX - row.offsetLeft;
    scrollLeft = row.scrollLeft;
  });

  row.addEventListener('mouseleave', () => {
    isDown = false;
    row.style.cursor = 'grab';
  });

  row.addEventListener('mouseup', () => {
    isDown = false;
    row.style.cursor = 'grab';
  });

  row.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - row.offsetLeft;
    const walk = (x - startX) * 2;
    row.scrollLeft = scrollLeft - walk;
  });

  row.style.cursor = 'grab';
});

// ── Search Bar Functionality ──
const searchInput = document.querySelector('.search-bar__input');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('.content-grid .card').forEach(card => {
      const title = card.querySelector('.card__title')?.textContent.toLowerCase() || '';
      card.style.display = title.includes(query) || !query ? '' : 'none';
    });
  });
}

// ── Genre Tag Filter ──
document.querySelectorAll('.genre-tag').forEach(tag => {
  tag.addEventListener('click', () => {
    document.querySelectorAll('.genre-tag').forEach(t => t.classList.remove('active'));
    tag.classList.toggle('active');
  });
});

// ── Mobile Navigation ──
const mobileToggle = document.querySelector('.nav__mobile-toggle');
const navLinks = document.querySelector('.nav__links');
if (mobileToggle && navLinks) {
  mobileToggle.addEventListener('click', () => {
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    navLinks.style.position = 'absolute';
    navLinks.style.top = 'var(--nav-height)';
    navLinks.style.left = '0';
    navLinks.style.right = '0';
    navLinks.style.flexDirection = 'column';
    navLinks.style.background = 'var(--color-bg-secondary)';
    navLinks.style.padding = 'var(--space-xl)';
    navLinks.style.borderBottom = 'var(--border-subtle)';
  });
}

// ── Intersection Observer for Scroll Animations ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-fadeInUp');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.content-section').forEach(section => {
  observer.observe(section);
});

// ── Notification Helper ──
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    padding: 16px 24px;
    border-radius: 12px;
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    font-weight: 500;
    color: white;
    background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#7C3AED'};
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    animation: fadeInUp 0.3s ease-out;
    cursor: pointer;
  `;
  notification.textContent = message;
  notification.addEventListener('click', () => notification.remove());
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.style.animation = 'fadeIn 0.3s ease-out reverse';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}
