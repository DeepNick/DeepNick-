(() => {
  const theme = $('#themeToggle');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let savedTheme;
  try { savedTheme = localStorage.getItem('deepnick-theme'); } catch {}

  function applyTheme(dark) {
    document.body.classList.toggle('dark', dark);

    theme.setAttribute('aria-pressed', String(dark));
    theme.setAttribute('aria-label', dark ? '切换浅色模式' : '切换深色模式');
  }

  applyTheme(savedTheme ? savedTheme === 'dark' : systemTheme.matches);
  theme.onclick = () => {
    const dark = !document.body.classList.contains('dark');
    savedTheme = dark ? 'dark' : 'light';
    try { localStorage.setItem('deepnick-theme', savedTheme); } catch {}
    applyTheme(dark);
  };
  systemTheme.addEventListener('change', event => { if (!savedTheme) applyTheme(event.matches); });

  const header = $('.global-header');
  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const toggle = $('#menuToggle');
  const sidebar = $('#sidebarContent');
  function setSidebar(expanded) {
    sidebar.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', expanded ? '折叠侧边栏' : '展开侧边栏');
  }
  const narrowScreen = matchMedia('(max-width: 740px)');
  setSidebar(!narrowScreen.matches);
  toggle.onclick = () => setSidebar(sidebar.hidden);
  narrowScreen.addEventListener('change', event => setSidebar(!event.matches));

  const navigation = [...document.querySelectorAll('.nav-links a')];
  function updateNavigation() {
    const hash = location.hash.startsWith('#solution/') ? '#solutions' : location.hash || '#home';
    for (const link of navigation) {
      const active = link.hash === hash;
      link.classList.toggle('current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', updateNavigation);
  document.addEventListener('click', () => queueMicrotask(updateNavigation));
  updateNavigation();

  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey
        && !event.target.closest('input, textarea, select, [contenteditable], [role="dialog"]')) {
      event.preventDefault();
      $('#navSearch').focus();
    }
  });

  const copyTimers = new WeakMap();
  document.addEventListener('click', async event => {
    const copy = event.target.closest('.copy-solution');
    if (!copy) return;
    const block = copy.closest('.contest-code');
    const preview = block.querySelector('pre');
    const code = copy.sourceCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      copy.textContent = '已复制';
    } catch {
      const field = document.createElement('textarea');
      field.value = code;
      field.readOnly = true;
      field.className = 'manual-code-copy';
      field.setAttribute('aria-label', '可复制的题解代码');
      preview.after(field);
      field.select();
      if (document.execCommand('copy')) {
        field.remove();
        copy.focus();
        copy.textContent = '已复制';
      } else {
        field.onblur = () => field.remove();
        copy.textContent = '已选中，按 Ctrl+C';
      }
    }
    clearTimeout(copyTimers.get(copy));
    copyTimers.set(copy, setTimeout(() => { copy.textContent = '复制代码'; }, 1800));
  });

})();
