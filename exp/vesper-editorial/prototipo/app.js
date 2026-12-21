/* ============================================================================
   Vesper Editorial — Progressive Enhancement
   - ES/EN toggle persisted in localStorage across routes
   - Copy-to-clipboard with Invoker Commands + click fallback + live region
   - Toast helper for vCard UX (iOS vs Android guidance) and CV preview note
   - Wachi video play/pause toggle (WCAG 2.2.2)
   ========================================================================== */

(() => {
  const LANG_KEY = 've-lang';
  const html = document.documentElement;

  const getLang = () => (html.getAttribute('data-lang') === 'en' ? 'en' : 'es');

  const applyLang = (lang) => {
    const clean = lang === 'en' ? 'en' : 'es';
    html.setAttribute('data-lang', clean);
    html.setAttribute('lang', clean);
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-lang') === clean));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const val = el.getAttribute(clean === 'en' ? 'data-aria-en' : 'data-aria-es');
      if (val) el.setAttribute('aria-label', val);
    });
    try {
      localStorage.setItem(LANG_KEY, clean);
    } catch {
      /* ignore storage restrictions */
    }
  };

  // Initial sync
  let saved = null;
  try {
    saved = localStorage.getItem(LANG_KEY);
  } catch {
    saved = null;
  }
  applyLang(saved === 'en' ? 'en' : 'es');

  document.addEventListener('click', (event) => {
    const langBtn = event.target.closest('[data-set-lang]');
    if (langBtn) {
      applyLang(langBtn.getAttribute('data-set-lang'));
      return;
    }

    const cvBtn = event.target.closest('[data-cv-demo]');
    if (cvBtn) {
      const lang = getLang();
      showToast(
        lang === 'en'
          ? 'In production this serves /CV.en.pdf (source: Rody_Vilchez_CV_EN_v11.tex).'
          : 'En producción sirve /CV.es.pdf según el idioma activo (fuente: Rody_Vilchez_CV_ES_v11.tex).'
      );
      return;
    }

    const vcfBtn = event.target.closest('a[href$="rody.vcf"]');
    if (vcfBtn) {
      const lang = getLang();
      const isAndroid = /Android/i.test(navigator.userAgent);
      showToast(
        isAndroid
          ? lang === 'en'
            ? 'Downloading Rody-Vilchez.vcf — tap "Open" in Chrome’s download banner to save.'
            : 'Descargando Rody-Vilchez.vcf — pulsa "Abrir" en el aviso de descarga para guardarlo.'
          : lang === 'en'
            ? 'Saving Rody-Vilchez.vcf (vCard 3.0 UTF-8). On iOS it opens Contacts directly.'
            : 'Guardando Rody-Vilchez.vcf (vCard 3.0 UTF-8). En iOS abre Contactos directamente.'
      );
    }
  });

  /* ---------------------------------------------------------------- toast */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('ve-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 've-toast';
      el.className = 've-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-open');
    }, 3600);
  }

  /* ---------------------------------------------------------- copy button */
  const copyTimers = new WeakMap();
  let lastMsg = '';

  function legacyCopy(text) {
    const prev = document.activeElement;
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(ta);
    ta.select();
    try {
      return document.execCommand('copy');
    } finally {
      ta.remove();
      prev?.focus?.({ preventScroll: true });
    }
  }

  function reportCopy(button, ok) {
    const lang = getLang();
    const tip = button.nextElementSibling;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    let msg = ok
      ? lang === 'en' ? 'Copied' : 'Copiado'
      : lang === 'en' ? 'Copy failed' : 'No se pudo copiar';
    if (msg === lastMsg) msg += '\u00A0';
    lastMsg = msg;
    if (tip) tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    if (tip) {
      requestAnimationFrame(() => { tip.textContent = msg; });
    } else {
      showToast(msg);
    }
    copyTimers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        if (tip) tip.textContent = '';
      }, 2000)
    );
  }

  async function runCopy(button, target) {
    const raw = button.getAttribute('data-copy-text') || (target ? target.innerText.trim() : '');
    if (!raw) return;
    try {
      await navigator.clipboard.writeText(raw);
      reportCopy(button, true);
    } catch {
      reportCopy(button, legacyCopy(raw));
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') {
          runCopy(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const btn = event.target.closest('button[command="--copy"]');
      if (!btn) return;
      const targetId = btn.getAttribute('commandfor');
      runCopy(btn, targetId ? document.getElementById(targetId) : null);
    });
  }

  /* ------------------------------------------------- direct mobile email */
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-copy-text]:not([command])');
    if (!btn) return;
    runCopy(btn, null);
  });

  /* ------------------------------------------------ Wachi video play/pause */
  const video = document.querySelector('[data-wachi-video]');
  const vToggle = document.querySelector('[data-video-toggle]');
  if (video && vToggle) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const syncBtn = () => {
      const paused = video.paused;
      vToggle.setAttribute('aria-pressed', String(paused));
      vToggle.setAttribute(
        'aria-label',
        paused ? 'Reproducir video de Wachi v1' : 'Pausar video de Wachi v1'
      );
      vToggle.textContent = paused ? '▶' : '❚❚';
    };
    if (!prefersReduced) {
      video.play().catch(() => {});
    }
    syncBtn();
    vToggle.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
      syncBtn();
    });
  }
})();
