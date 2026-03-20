/* Slides Navigation + Contenteditable System */
(function() {
  const SLIDES = [
    'slide-mar-00-introducao.html',
    'slide-mar-01-capa.html',
    'slide-mar-02-resumo-executivo.html',
    'slide-mar-03-geografia-estados.html',
    'slide-mar-04-demografia.html',
    'slide-mar-05-dispositivos-ritmo.html',
    'slide-mar-06-cidades-janelas.html',
    'slide-mar-07-intencao-busca.html',
    'slide-mar-08-landing-pages.html',
    'slide-mar-09-qualificacao-leads.html',
    'slide-mar-10-proximos-passos.html',
    'slide-mar-11-campanha-intermodal.html',
    'slide-mar-11-campanha-manaus.html'
  ];

  const current = location.pathname.split('/').pop();
  const idx = SLIDES.indexOf(current);
  const STORAGE_KEY = 'slide-editor:v2:' + current;
  const DOCK_COLLAPSED_KEY = 'slide-editor:global:dock-collapsed';
  const EDITABLE_SELECTOR = '.slide [contenteditable="true"]';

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

  function makeEditable() {
    const tags = ['h1', 'h2', 'h3', 'h4', 'h5', 'p', 'span', 'li', 'td', 'th', 'div'];
    const selectors = tags.map(function(tag) {
      return '.slide ' + tag + ':not(.slide-nav-btn):not(.slide-nav-counter):not(.slide-nav):not(.editor-dock):not(.editor-dock *)';
    }).join(', ');

    document.querySelectorAll(selectors).forEach(function(el) {
      if (el.children.length <= 2) {
        el.setAttribute('contenteditable', 'true');
      }
    });
  }

  function getEditableElements() {
    return Array.from(document.querySelectorAll(EDITABLE_SELECTOR));
  }

  function saveSlideState() {
    const state = getEditableElements().map(function(el) {
      return {
        html: el.innerHTML,
        style: el.getAttribute('style') || ''
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function loadSlideState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const state = JSON.parse(raw);
      const elements = getEditableElements();
      const total = Math.min(state.length, elements.length);
      for (let i = 0; i < total; i += 1) {
        if (typeof state[i].html === 'string') {
          elements[i].innerHTML = state[i].html;
        }
        if (typeof state[i].style === 'string') {
          if (state[i].style) {
            elements[i].setAttribute('style', state[i].style);
          } else {
            elements[i].removeAttribute('style');
          }
        }
      }
    } catch (e) {
      console.warn('Falha ao carregar estado salvo do slide.', e);
    }
  }

  function getValidSelection() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;

    const range = sel.getRangeAt(0);
    const startEl = range.startContainer.nodeType === Node.TEXT_NODE ? range.startContainer.parentElement : range.startContainer;
    const endEl = range.endContainer.nodeType === Node.TEXT_NODE ? range.endContainer.parentElement : range.endContainer;
    if (!startEl || !endEl) return null;
    if (!startEl.closest('[contenteditable="true"]') || !endEl.closest('[contenteditable="true"]')) return null;

    return { sel: sel, range: range };
  }

  function wrapSelectionWithStyle(styleProp, value) {
    const valid = getValidSelection();
    if (!valid) return;

    const sel = valid.sel;
    const range = valid.range;
    const span = document.createElement('span');
    span.style[styleProp] = value;

    try {
      const fragment = range.extractContents();
      span.appendChild(fragment);
      range.insertNode(span);
      sel.removeAllRanges();
      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      sel.addRange(newRange);
    } catch (err) {
      document.execCommand('styleWithCSS', false, true);
      if (styleProp === 'color') {
        document.execCommand('foreColor', false, value);
      } else if (styleProp === 'fontSize') {
        document.execCommand('fontSize', false, '4');
      }
    }
  }

  function showSavedFeedback(btn) {
    const original = btn.textContent;
    btn.textContent = 'Saved';
    btn.classList.add('saved');
    setTimeout(function() {
      btn.textContent = original;
      btn.classList.remove('saved');
    }, 1200);
  }

  function createEditorDock() {
    const dock = document.createElement('div');
    dock.className = 'editor-dock';
    dock.innerHTML = [
      '<button type="button" id="editorToggle" class="editor-toggle" title="Abrir/fechar editor">☰</button>',
      '<div class="editor-tools">',
      '<span class="editor-label">Editor</span>',
      '<select id="editorFontFamily" title="Fonte">',
      '<option value="Inter, sans-serif">Inter</option>',
      '<option value="Arial, sans-serif">Arial</option>',
      '<option value="Georgia, serif">Georgia</option>',
      '<option value="Tahoma, sans-serif">Tahoma</option>',
      '</select>',
      '<select id="editorFontSize" title="Tamanho">',
      '<option value="14px">14</option>',
      '<option value="16px">16</option>',
      '<option value="18px" selected>18</option>',
      '<option value="20px">20</option>',
      '<option value="24px">24</option>',
      '<option value="28px">28</option>',
      '<option value="32px">32</option>',
      '<option value="40px">40</option>',
      '</select>',
      '<input id="editorColor" type="color" value="#1e293b" title="Cor" />',
      '<button type="button" id="editorBold" title="Negrito"><strong>B</strong></button>',
      '<button type="button" id="editorItalic" title="Itálico"><em>I</em></button>',
      '<button type="button" id="editorSave" class="save-btn" title="Salvar alterações">Save</button>',
      '</div>'
    ].join('');

    document.body.appendChild(dock);

    const toggle = dock.querySelector('#editorToggle');
    const fontFamily = dock.querySelector('#editorFontFamily');
    const fontSize = dock.querySelector('#editorFontSize');
    const color = dock.querySelector('#editorColor');
    const bold = dock.querySelector('#editorBold');
    const italic = dock.querySelector('#editorItalic');
    const save = dock.querySelector('#editorSave');

    function setDockCollapsed(collapsed) {
      dock.classList.toggle('collapsed', collapsed);
      localStorage.setItem(DOCK_COLLAPSED_KEY, collapsed ? '1' : '0');
    }

    setDockCollapsed(localStorage.getItem(DOCK_COLLAPSED_KEY) === '1');

    toggle.addEventListener('click', function() {
      setDockCollapsed(!dock.classList.contains('collapsed'));
    });

    fontFamily.addEventListener('change', function() {
      wrapSelectionWithStyle('fontFamily', this.value);
    });

    fontSize.addEventListener('change', function() {
      wrapSelectionWithStyle('fontSize', this.value);
    });

    color.addEventListener('input', function() {
      wrapSelectionWithStyle('color', this.value);
    });

    bold.addEventListener('click', function() {
      document.execCommand('bold', false, null);
    });

    italic.addEventListener('click', function() {
      document.execCommand('italic', false, null);
    });

    save.addEventListener('click', function() {
      saveSlideState();
      showSavedFeedback(save);
    });

    document.addEventListener('keydown', function(e) {
      const isSave = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's';
      if (isSave) {
        e.preventDefault();
        saveSlideState();
        showSavedFeedback(save);
      }
    });
  }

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
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(255,255,255,0.12);
        color: white;
        text-decoration: none;
        font-size: 20px;
        transition: background 0.2s, transform 0.2s;
      }
      .slide-nav-btn:hover {
        background: rgba(255,255,255,0.2);
        transform: scale(1.05);
      }
      .slide-nav-counter {
        color: white;
        font-weight: 600;
        font-size: 14px;
        min-width: 64px;
        text-align: center;
      }
      .editor-dock {
        position: fixed;
        top: 24px;
        right: 24px;
        display: flex;
        align-items: center;
        gap: 14px;
        background: rgba(255,255,255,0.96);
        border: 1px solid #dbe3ec;
        border-radius: 16px;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.15);
        padding: 10px 14px;
        z-index: 9999;
      }
      .editor-dock.collapsed .editor-tools {
        display: none;
      }
      .editor-toggle,
      .editor-dock button,
      .editor-dock select,
      .editor-dock input {
        font: inherit;
      }
      .editor-toggle,
      .editor-dock button {
        border: 1px solid #dbe3ec;
        background: #fff;
        border-radius: 10px;
        padding: 8px 10px;
        cursor: pointer;
      }
      .editor-tools {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .editor-label {
        font-size: 13px;
        color: var(--text-light);
        font-weight: 600;
      }
      .editor-dock select,
      .editor-dock input[type="color"] {
        border: 1px solid #dbe3ec;
        border-radius: 10px;
        height: 38px;
        padding: 0 10px;
        background: #fff;
      }
      .save-btn.saved {
        background: #10b981;
        color: white;
        border-color: #10b981;
      }
    `;
    document.head.appendChild(style);
  }

  document.addEventListener('DOMContentLoaded', function() {
    injectStyles();
    createNav();
    makeEditable();
    loadSlideState();
    createEditorDock();
  });
})();
