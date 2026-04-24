
/*   1. HAMBURGER / MOBILE MENU
   ================================================================ */
function toggleMenu() {
  const nav  = document.getElementById('mobileNav');
  const ham  = document.getElementById('hamburger');
  const isOpen = nav.classList.toggle('open');

  // Animate hamburger → X
  const spans = ham.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
}

function closeMenu() {
  const nav = document.getElementById('mobileNav');
  nav.classList.remove('open');
  document.getElementById('hamburger')
    .querySelectorAll('span')
    .forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
}

// Close menu when clicking outside
document.addEventListener('click', function (e) {
  const nav = document.getElementById('mobileNav');
  const ham = document.getElementById('hamburger');
  if (nav.classList.contains('open') && !nav.contains(e.target) && !ham.contains(e.target)) {
    closeMenu();
  }
});

/* ================================================================
   2. SCROLL REVEAL (Intersection Observer)
   ================================================================ */
const revealObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Stagger children if the element has multiple child cards
      const children = entry.target.querySelectorAll(
        '.program-card, .team-card, .gallery-item, .hero-card'
      );
      children.forEach(function (child, i) {
        child.style.transitionDelay = (i * 80) + 'ms';
      });
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(function (el) {
  revealObserver.observe(el);
});

/* ================================================================
   3. COUNTER ANIMATION
   ================================================================ */
function animateCounter(el) {
  const target   = parseInt(el.dataset.count, 10);
  const duration = 2000;
  const start    = performance.now();

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = Math.floor(eased * target);

    // Suffix logic
    let suffix = '+';
    if (target === 15) suffix = '';   // "15 Years" — no plus

    el.textContent = value.toLocaleString('en-IN') + suffix;

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.hero-stats').forEach(function (el) {
  counterObserver.observe(el);
});

/* ================================================================
   4. TESTIMONIAL SLIDER
   ================================================================ */
(function () {
  let currentSlide = 0;
  const track      = document.getElementById('testimTrack');
  const cards      = track ? track.querySelectorAll('.testimonial-card') : [];
  const totalCards = cards.length;
  const dotsEl     = document.getElementById('sliderDots');

  if (!track || totalCards === 0) return;

  function getVisible() {
  return 1;
}

  function maxSlide() {
    return Math.max(0, Math.ceil(totalCards / getVisible()) - 1);
  }
  function buildDots() {
    const count = maxSlide() + 1;
    dotsEl.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'sdot' + (i === currentSlide ? ' active' : '');
      dot.addEventListener('click', function () { goToSlide(i); });
      dotsEl.appendChild(dot);
    }
  }

  function goToSlide(n) {
    currentSlide = Math.max(0, Math.min(n, maxSlide()));
    const vis    = getVisible();
    const cardW  = cards[0].offsetWidth + 24; // 24 = gap
    track.style.transform = 'translateX(-' + (currentSlide * cardW * vis) + 'px)';

    document.querySelectorAll('.sdot').forEach(function (d, i) {
      d.classList.toggle('active', i === currentSlide);
    });
  }

  // Touch / swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', function (e) {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', function (e) {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) moveSlider(diff > 0 ? 1 : -1);
  });

  // Expose globally for onclick in HTML
  window.moveSlider = function (dir) { goToSlide(currentSlide + dir); };

  // Auto-slide every 5 seconds
  let autoTimer = setInterval(function () {
    goToSlide(currentSlide + 1 > maxSlide() ? 0 : currentSlide + 1);
  }, 5000);

  track.addEventListener('mouseenter', function () { clearInterval(autoTimer); });
  track.addEventListener('mouseleave', function () {
    autoTimer = setInterval(function () {
      goToSlide(currentSlide + 1 > maxSlide() ? 0 : currentSlide + 1);
    }, 5000);
  });

  buildDots();

  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      buildDots();
      goToSlide(0);
    }, 200);
  });
})();


function showError(msg) {
  alert(msg);
}

/* ================================================================
   7. STICKY NAVBAR — Enhanced shadow on scroll
   ================================================================ */
(function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      navbar.style.boxShadow = '0 4px 24px rgba(26,107,60,0.15)';
      navbar.style.background = 'rgba(255,255,255,0.98)';
    } else {
      navbar.style.boxShadow = '0 2px 20px rgba(26,107,60,0.08)';
      navbar.style.background = 'rgba(255,255,255,0.96)';
    }
  }, { passive: true });
})();

/* ================================================================
   8. ACTIVE NAV LINK — Highlights current section on scroll
   ================================================================ */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  if (!sections.length || !links.length) return;

  window.addEventListener('scroll', function () {
    let current = '';
    sections.forEach(function (section) {
      const top = section.offsetTop - 100;
      if (window.scrollY >= top) current = section.getAttribute('id');
    });

    links.forEach(function (link) {
      link.style.color = '';
      if (link.getAttribute('href') === '#' + current) {
        link.style.color = 'var(--green-dark)';
      }
    });
  }, { passive: true });
})();

/* ================================================================
   9. GALLERY — Lightbox on click (real image viewer)
   ================================================================ */
document.querySelectorAll('.gallery-item').forEach(function (item) {
  item.addEventListener('click', function () {
    var imgEl   = item.querySelector('.gallery-inner img');
    var caption = item.dataset.caption || '';
    var src     = imgEl ? imgEl.src : '';

    var overlay = document.createElement('div');
    overlay.style.cssText = [
      'position:fixed', 'inset:0',
      'background:rgba(0,0,0,0.92)',
      'z-index:9999',
      'display:flex',
      'flex-direction:column',
      'align-items:center',
      'justify-content:center',
      'cursor:zoom-out',
      'padding:20px',
      'box-sizing:border-box'
    ].join(';');

    overlay.innerHTML =
      '<img src="' + src + '" style="max-width:90vw;max-height:80vh;object-fit:contain;' +
        'border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.6);display:block;" />' +
      '<p style="margin-top:16px;font-family:Nunito,sans-serif;font-size:0.95rem;' +
        'color:rgba(255,255,255,0.85);text-align:center;max-width:600px;line-height:1.5;">' +
        caption + '</p>' +
      '<p style="margin-top:10px;font-family:Nunito,sans-serif;font-size:0.78rem;' +
        'color:rgba(255,255,255,0.4);letter-spacing:0.5px;">Click anywhere or press Esc to close</p>';

    overlay.addEventListener('click', function () {
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.25s';
      setTimeout(function () { overlay.remove(); }, 250);
    });

    document.body.appendChild(overlay);

    function escClose(e) {
      if (e.key === 'Escape') { overlay.click(); document.removeEventListener('keydown', escClose); }
    }
    document.addEventListener('keydown', escClose);
  });
});

/* ================================================================
   10. BACK-TO-TOP BUTTON (added dynamically)
   ================================================================ */
(function () {
  const btn = document.createElement('button');
  btn.id = 'backToTop';
  btn.textContent = '↑';
  btn.title = 'Back to top';
  btn.style.cssText = [
    'position:fixed', 'bottom:28px', 'right:28px', 'z-index:900',
    'width:46px', 'height:46px', 'border-radius:50%',
    'background:var(--green-dark)', 'color:#fff', 'border:none',
    'font-size:1.2rem', 'cursor:pointer',
    'box-shadow:0 4px 16px rgba(26,107,60,0.4)',
    'opacity:0', 'transform:translateY(20px)',
    'transition:opacity 0.3s, transform 0.3s',
    'font-family:Nunito,sans-serif', 'font-weight:700'
  ].join(';');

  document.body.appendChild(btn);

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) {
      btn.style.opacity = '1';
      btn.style.transform = 'translateY(0)';
    } else {
      btn.style.opacity = '0';
      btn.style.transform = 'translateY(20px)';
    }
  }, { passive: true });
})();