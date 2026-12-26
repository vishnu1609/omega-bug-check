/* Counts visits and presses on the enquiry buttons with GoatCounter, without cookies. Off until settings.js has a code.
   It sends the page's own address, the site the visitor came from and the button's name. Never what anyone types. */
(() => {
  const code = window.SETTINGS?.counter; if (!/^[a-z0-9-]+$/.test(code ?? '') || !navigator.sendBeacon) return;
  const send = (p, event) => navigator.sendBeacon(`https://${code}.goatcounter.com/count?${new URLSearchParams({ p, t: event ? p : document.title, r: event ? '' : document.referrer.split(/[?#]/)[0], ...event && { e: 'true' }, rnd: Math.random().toString(36).slice(2) })}`);
  send(location.pathname);
  const names = { wa: 'ask-on-whatsapp', mail: 'ask-by-email', copy: 'copy-message' };
  document.addEventListener('click', e => { const b = e.target.closest?.('#wa,#mail,#copy'); if (b && !e.defaultPrevented) send(names[b.id], true); });
})();
