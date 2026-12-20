// Shared header, footer and service-worker registration.
(function () {
  const pages = [['index.html', 'Home'], ['scanner.html', 'Scanner'], ['history.html', 'History'], ['about.html', 'About'], ['privacy.html', 'Privacy'], ['login.html', 'Sign in']];
  const here = location.pathname.split('/').pop() || 'index.html';
  const links = pages.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin',
    `<header class="site"><div class="wrap"><a class="brand" href="index.html"><img src="assets/icon.svg" alt="">VeritasAI</a><nav aria-label="Main">${links}</nav></div></header>`);
  document.body.insertAdjacentHTML('beforeend',
    `<footer><div class="wrap">VeritasAI is a decision-support tool. Its results are not proof that an image is real or fake.</div></footer>`);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
