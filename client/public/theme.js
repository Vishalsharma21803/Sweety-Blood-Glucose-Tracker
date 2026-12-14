// Runs before the page is drawn, so a dark theme never flashes white first.
(function () {
  let theme = null;
  try {
    theme = localStorage.getItem('sweety-theme');
  } catch {
    // Storage can be blocked. Fall back to the system setting.
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
