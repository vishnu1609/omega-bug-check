/* the address that enquiries go to; it is public once the page is live */
const CONTACT = 'tvteja016@gmail.com';
/* WhatsApp number, 10 digits. Empty keeps the button hidden. It is public once the page is live. */
const WHATSAPP = '9398107672';

const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], root = document.documentElement, quiet = matchMedia('(prefers-reduced-motion: reduce)');

/* headings rise letter by letter; a screen reader still gets the whole sentence */
$$('h1, h2').forEach(h => {
  const text = h.textContent.replace(/\s+/g, ' ').trim(); let i = 0;
  const cut = (host, words) => host.replaceChildren(...words.split(' ').flatMap((w, n) => { const s = document.createElement('span'); s.className = 'word'; s.append(...[...w].map(ch => { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; return c; })); return n ? [' ', s] : [s]; }));
  const lines = [...h.querySelectorAll('.w')], wrap = document.createElement('span'); wrap.setAttribute('aria-hidden', 'true');
  if (lines.length) lines.forEach(l => cut(l, l.textContent)); else cut(wrap, text);
  if (lines.length) wrap.append(...lines); const said = document.createElement('span'); said.className = 'said'; said.textContent = text; h.replaceChildren(said, wrap);
});
$$('section').forEach(s => s.querySelectorAll('.up').forEach((el, k) => el.style.setProperty('--k', k % 5)));
const seenOnce = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seenOnce.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('h1, h2, .up').forEach(el => seenOnce.observe(el));

/* solid edges for the phones, pointer tilt, reading progress and the current tab */
$$('.device').forEach(d => { for (let n = 9; n > 0; n--) { const e = document.createElement('i'); e.className = 'edge'; e.style.transform = `translateZ(${-n * 2.4}px)`; d.prepend(e); } });
addEventListener('pointermove', e => { if (quiet.matches) return; root.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3)); root.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }, { passive: true });
const tabs = $$('.rail a:not(.logo)'), spots = tabs.map(a => $(a.hash));
const read = () => { const max = root.scrollHeight - innerHeight; root.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0); const at = spots.findIndex(s => { const b = s.getBoundingClientRect(); return b.top < innerHeight * .5 && b.bottom >= innerHeight * .5; }); tabs.forEach((t, i) => { t.classList.toggle('on', i === at); if (i === at) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); };
addEventListener('scroll', read, { passive: true }); read();

/* the beetle: drag to turn, tap to smash */
const bug = $('#bug'); let from = null, moved = 0, smashed = 0;
bug.addEventListener('pointerdown', e => { from = e.clientX; moved = 0; });
addEventListener('pointermove', e => { if (from === null) return; const d = e.clientX - from; from = e.clientX; moved += Math.abs(d); window.SHARDS?.spin(d * .008); });
addEventListener('pointerup', () => { from = null; }); addEventListener('pointercancel', () => { from = null; });
bug.addEventListener('click', () => { if (moved > 8) return; window.SHARDS?.burst(); smashed++; $('#hint').textContent = smashed === 1 ? 'Smashed. Bugs come back, so keep testing.' : `Smashed ${smashed} times.`; });

/* the broken shop: tap a bug to fix it */
const FIXES = { cart: 'The cart now keeps what shoppers add.', image: 'The kurta has its picture back.', price: 'The price shows again.', sizes: 'All four sizes now fit on the screen.', link: 'The size guide opens again.' };
const play = $('.play'), say = $('.say'), all = $('.all'), left = $('#left'), fixed = new Set(), TOTAL = Object.keys(FIXES).length;
const count = n => { left.textContent = n; left.classList.remove('hit'); void left.offsetWidth; left.classList.add('hit'); };
function fix(name) {
  if (fixed.has(name)) return; fixed.add(name); $$(`[data-bug="${name}"]`).forEach(el => el.classList.add('done')); if (name === 'cart') $('.count span').textContent = '1';
  const n = TOTAL - fixed.size; count(n); play.classList.toggle('won', !n); all.textContent = n ? 'Fix them all' : 'Break it again'; say.textContent = n ? FIXES[name] : 'bugs left. Now let me look at yours.'; window.SHARDS?.burst(n ? 1.1 : 2.6);
}
function reset() { fixed.clear(); $$('.done').forEach(el => el.classList.remove('done')); $('.count span').textContent = '0'; play.classList.remove('won'); all.textContent = 'Fix them all'; say.textContent = 'bugs left to fix.'; count(TOTAL); }
$$('[data-bug]').forEach(el => el.addEventListener('click', () => fix(el.dataset.bug)));
all.addEventListener('click', () => { if (fixed.size === TOTAL) reset(); else Object.keys(FIXES).forEach(fix); });

/* the evidence wheel: names, pictures and swipes all turn it */
const wheel = $('#wheel'), cards = $$('#wheel figure'), names = $$('.names button'); let now = 0, start = null;
function turn(i) { now = (i + cards.length) % cards.length; cards.forEach((c, k) => { let d = k - now; if (d > 2) d -= 4; if (d < -1) d += 4; c.style.setProperty('--d', d); c.style.setProperty('--far', Math.abs(d)); c.classList.toggle('now', !d); }); names.forEach((b, k) => b.setAttribute('aria-pressed', String(k === now))); $('#fact').textContent = names[now].dataset.fact; }
names.forEach((b, i) => b.addEventListener('click', () => turn(i))); cards.forEach((c, i) => c.addEventListener('click', () => turn(i))); turn(0);
wheel.addEventListener('pointerdown', e => { start = e.clientX; }); wheel.addEventListener('pointerup', e => { if (start !== null && Math.abs(e.clientX - start) > 40) { const to = now + (e.clientX < start ? 1 : -1); setTimeout(() => turn(to)); } start = null; });

/* the cart film plays only while it is on screen, and never by itself for people who asked for less motion */
const film = $('.film video'), toggle = $('.toggle'); let wanted = !quiet.matches, visible = false;
const label = () => { toggle.textContent = wanted ? 'Pause the film' : 'Play the film'; }, run = () => { if (wanted && visible) film.play().catch(() => {}); else film.pause(); }; toggle.hidden = false; label();
new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(film); toggle.addEventListener('click', () => { wanted = !wanted; label(); run(); });

/* the enquiry is an ordinary email, so the page stores nothing */
document.querySelector('#ask').addEventListener('submit', e => {
  e.preventDefault(); const after = document.querySelector('#after'), shop = new FormData(e.target).get('shop').trim();
  if (CONTACT.endsWith('@example.com')) { after.textContent = 'This page is not live yet: its owner still has to add a contact address.'; return; }
  location.href = `mailto:${CONTACT}?subject=${encodeURIComponent(`Free check: ${shop}`)}&body=${encodeURIComponent(`Hi,\n\nPlease check my shop: ${shop}\n\nI own this shop, or its owner has agreed to the check: (yes / no)\nAnything that worries you about it:\n`)}`;
  after.textContent = `Your email app should be open. Press send there to finish. If it did not open, write to ${CONTACT}.`;
});

/* the same enquiry as a WhatsApp chat; the button only appears when a full Indian number is set */
const wa = document.querySelector('#wa'), number = WHATSAPP.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
if (/^[6-9]\d{9}$/.test(number)) {
  wa.hidden = false; document.querySelector('#after').textContent = 'Both buttons open a message to me with your shop\'s address filled in. Nothing is sent until you press send.';
  wa.addEventListener('click', () => {
    const form = document.querySelector('#ask'); if (!form.reportValidity()) return;
    location.href = `https://wa.me/91${number}?text=${encodeURIComponent(`Hi, please check my shop: ${new FormData(form).get('shop').trim()}. I own it, or its owner has agreed.`)}`;
  });
}
