/* Slides Navigation + Contenteditable System */
(function() {
  const SLIDES = [
    'slide-fev-01-capa.html',
    'slide-fev-02-comparativo.html',
    'slide-fev-03-significado.html',
    'slide-fev-04-eficiencia.html',
    'slide-fev-05-motivos.html',
    'slide-fev-06-escala.html',
    'slide-fev-07-estrategia.html',
    'slide-fev-08-salesforce.html',
    'slide-fev-09-conclusao.html'
  ];

  const current = location.pathname.split('/').pop();
  const idx = SLIDES.indexOf(current);

  // --- Navigation Arrows ---
  function createNav() {
    const nav = document.createElement('div');
    nav.className = 'slide-nav';

    if (idx > 0) {
      const prev = document.createElement('a');
      prev.href = SLIDES[idx - 1];
      prev.className = 'slide-nav-btn prev';
      prev.innerHTML = '&#8592;';
      prev.title = 'Slide anterior';
      nav.appendChild(prev);
    }

    // Counter
    const counter = document.createElement('span');
    counter.className = 'slide-nav-counter';
    counter.textContent = (idx + 1) + ' / ' + SLIDES.length;
    nav.appendChild(counter);

    if (idx < SLIDES.length - 1) {
      const next = document.createElement('a');
      next.href = SLIDES[idx + 1];
      next.className = 'slide-nav-btn next';
      next.innerHTML = '&#8594;';
      next.title = 'Próximo slide';
      nav.appendChild(next);
    }

    document.body.appendChild(nav);
  }

  // Keyboard nav
  document.addEventListener('keydown', function(e) {
    if (e.target.isContentEditable) return;
    if (e.key === 'ArrowRight' && idx < SLIDES.length - 1) {
      location.href = SLIDES[idx + 1];
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      location.href = SLIDES[idx - 1];
    }
  });

  // --- Make all text editable ---
  function makeEditable() {
    const tags = ['h1','h2','h3','h4','h5','p','span','li','td','th','div'];
    const editableSelectors = tags.map(t => 
      '.slide ' + t + ':not(.slide-nav-btn):not(.slide-nav-counter):not(.slide-nav)'
    ).join(', ');
    
    document.querySelectorAll(editableSelectors).forEach(el => {
      // Only make leaf text nodes editable (skip containers with many children)
      if (el.children.length <= 2) {
        el.setAttribute('contenteditable', 'true');
      }
    });
  }

  // --- Inject nav styles ---
  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .slide-nav {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 16px;
        background: rgba(30, 58, 95, 0.92);
        backdrop-filter: blur(12px);
        padding: 12px 24px;
        border-radius: 40px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        z-index: 9999;
      }
      .slide-nav-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(255,255,255,0.15);
        color: white;
        text-decoration: none;
        font-size: 22px;
        transition: background 0.2s, transform 0.15s;
      }
      .slide-nav-btn:hover {
        background: rgba(255,255,255,0.3);
        transform: scale(1.1);
      }
      .slide-nav-counter {
        color: rgba(255,255,255,0.8);
        font-size: 15px;
        font-weight: 500;
        min-width: 60px;
        text-align: center;
        font-family: 'Inter', sans-serif;
      }
      @media (max-width: 640px) {
        .slide-nav { padding: 10px 18px; gap: 10px; }
        .slide-nav-btn { width: 38px; height: 38px; font-size: 18px; }
      }
    `;
    document.head.appendChild(style);
  }

  // Init
  if (idx !== -1) {
    injectStyles();
    createNav();
  }
  
  // Run editable after DOM is fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', makeEditable);
  } else {
    makeEditable();
  }
})();
