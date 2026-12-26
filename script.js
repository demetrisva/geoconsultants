/* Standalone interactions for the original static hosting. No framework required. */
(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.header-actions button:not(.mobile-toggle)');
  function applyTheme(dark) {
    root.classList.toggle('dark', dark);
    theme?.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    theme?.setAttribute('aria-pressed', String(dark));
  }
  try { applyTheme(localStorage.getItem('gc-theme') === 'dark'); } catch { applyTheme(false); }
  theme?.addEventListener('click', () => {
    const dark = !root.classList.contains('dark');
    applyTheme(dark);
    try { localStorage.setItem('gc-theme', dark ? 'dark' : 'light'); } catch { /* Storage can be unavailable. */ }
  });
  const toggle = document.querySelector('.mobile-toggle');
  const navigation = document.querySelector('.navigation');
  function closeMenu() {
    navigation?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Open navigation');
  }
  toggle?.addEventListener('click', () => {
    const open = navigation?.classList.toggle('is-open') ?? false;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  const widget = document.querySelector('.cf-turnstile');
  if (widget && ['geoconsultants.eu','www.geoconsultants.eu'].includes(location.hostname)) {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    document.head.append(script);
  }
  const form = document.querySelector('.contact-form');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');
    const values = new FormData(form);
    const token = String(values.get('cf-turnstile-response') ?? '');
    if (!token) {
      status.textContent = 'Please complete the security check. If it is unavailable, email or call us directly.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({name:values.get('name'),email:values.get('email'),subject:values.get('subject'),message:values.get('message'),token})
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) throw new Error('Delivery not confirmed');
      status.textContent = 'Thank you. Your message has been sent to Geonique Consultants.';
      form.reset();
    } catch {
      status.textContent = 'We could not confirm delivery. Please try again, or email info@geoconsultants.eu directly.';
    } finally {
      button.disabled = false;
      try { window.turnstile?.reset(); } catch { /* Widget may be unavailable. */ }
    }
  });
})();
