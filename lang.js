/* Languages. English is the page itself; the others sit in lang/ and load only when chosen.
   The switch offers what settings.js lists. On Vishnu's own computer it offers every draft too, so they can be checked before anyone else sees them. */
(() => {
  const ALL = { te: ['తెలుగు', 'Noto+Sans+Telugu:wght@400;500&family=Ramabhadra'], hi: ['हिन्दी', 'Noto+Sans+Devanagari:wght@400;500&family=Khand:wght@700'] };
  const own = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname), ready = window.SETTINGS?.languages, offer = Object.keys(ALL).filter(l => own || (Array.isArray(ready) && ready.includes(l))), want = new URLSearchParams(location.search).get('lang'), now = offer.includes(want) ? want : 'en';
  window.t = (words, n) => (window.WORDS?.[words] ?? words).replace('{n}', n);
  if (offer.length) { const bar = document.querySelector('#langs'); bar.append(...['en', ...offer].map(l => { const a = document.createElement('a'); a.href = l === 'en' ? location.pathname : `?lang=${l}`; a.lang = l; a.hreflang = l; a.textContent = l === 'en' ? 'English' : ALL[l][0]; if (l === now) a.setAttribute('aria-current', 'true'); return a; })); bar.hidden = false; }
  if (now !== 'en') { const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = `https://fonts.googleapis.com/css2?family=${ALL[now][1]}&display=swap`; document.head.append(f); document.write(`<script src="lang/${now}.js"><\/script>`); window.LANG = now; }
})();
