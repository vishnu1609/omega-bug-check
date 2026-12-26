/* t() comes from lang.js; without that file the page is simply English */
window.t ??= (words, n) => words.replace('{n}', n);
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], root = document.documentElement, quiet = matchMedia('(prefers-reduced-motion: reduce)');
root.classList.add('js');

/* a chosen language: swap every phrase that lang/ knows, before anything else touches the words */
if (window.LANG && window.WORDS) {
  root.lang = window.LANG; document.title = t(document.title); const one = v => t(v.replace(/\s+/g, ' ').trim()), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => { if (n.data.trim() && !n.parentElement.closest('script, .shop, .langs')) n.data = n.data.replace(/\S[\s\S]*\S|\S/, one); }); $$('[data-fact], [aria-label], [alt]').forEach(e => ['data-fact', 'aria-label', 'alt'].forEach(a => { if (e.getAttribute(a)) e.setAttribute(a, one(e.getAttribute(a))); }));
}

/* settings.js: free checks left, and the photo. If that file is missing or wrong, the page keeps its plain words, which stay true. */
const { freeUsed, photo } = window.SETTINGS ?? {}, spare = Number.isInteger(freeUsed) && freeUsed >= 0 && freeUsed <= 3 ? 3 - freeUsed : null;
if (spare) { $('#spots').hidden = false; $('#spots').textContent = t('{n} of 3 free checks left.', spare); }
if (spare === 0) { $('#deal').textContent = t('One price for a shop'); $('#cost').textContent = t('₹4,000 a shop.'); $('#swap').hidden = true; $('#priced').dataset.shape = 'report'; $$('.go').forEach(a => { a.textContent = t('Get my shop checked'); }); $('#why').remove(); $('.go-tab span').textContent = t('Get checked'); }
if (photo) { const img = new Image(); img.alt = 'Vishnu'; img.onload = () => { $('#photo').replaceChildren(img); root.classList.add('has-photo'); $('.face').dataset.shape = 'ring'; }; img.src = photo; }

/* headings rise letter by letter; a screen reader still gets the whole sentence */
$$('h1, h2').forEach(h => {
  const text = h.textContent.replace(/\s+/g, ' ').trim(); let i = 0;
  const cut = (host, words) => host.replaceChildren(...words.split(' ').flatMap((w, n) => { const s = document.createElement('span'); s.className = 'word'; s.append(...(window.LANG ? [w] : [...w]).map(ch => { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; return c; })); return n ? [' ', s] : [s]; }));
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
const read = () => { const max = root.scrollHeight - innerHeight; root.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0); const at = spots.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .5); tabs.forEach((t, i) => { t.classList.toggle('on', i === at); if (i === at) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); };
addEventListener('scroll', read, { passive: true }); read();

/* no 3D: a still beetle stands in, and nothing invites a tap that would do nothing */
const flat = () => { root.classList.remove('soon'); root.classList.add('flat'); $('#bug').disabled = true; $('#bug').setAttribute('aria-hidden', 'true'); };
/* the 3D is the heaviest part, so it loads last, after the page can be read and used; the still beetle holds its place. People saving data keep the still one. */
root.classList.add('soon'); addEventListener('shards-lost', flat); addEventListener('shards-ready', () => root.classList.remove('soon'));
const add3D = () => { const s = document.createElement('script'); s.src = 'shards.js'; s.onerror = flat; document.body.append(s); };
if (navigator.connection?.saveData) flat(); else { const later = () => (window.requestIdleCallback ?? (f => setTimeout(f, 200)))(add3D, { timeout: 2000 }); if (document.readyState === 'complete') later(); else addEventListener('load', later); }

/* the beetle: drag to turn, tap to smash */
const bug = $('#bug'); let from = null, moved = 0, smashed = 0;
bug.addEventListener('pointerdown', e => { from = e.clientX; moved = 0; });
addEventListener('pointermove', e => { if (from === null) return; const d = e.clientX - from; from = e.clientX; moved += Math.abs(d); window.SHARDS?.spin(d * .008); });
addEventListener('pointerup', () => { from = null; }); addEventListener('pointercancel', () => { from = null; });
bug.addEventListener('click', () => { if (moved > 8) return; window.SHARDS?.burst(); smashed++; $('#hint').textContent = smashed === 1 ? t('Smashed. Bugs come back, so keep testing.') : t('Smashed {n} times.', smashed); });

/* the broken shop: tap a bug to fix it */
const FIXES = { cart: 'The cart now keeps what shoppers add.', image: 'The kurta has its picture back.', price: 'The price shows again.', sizes: 'All four sizes now fit on the screen.', link: 'The size guide opens again.' };
const play = $('.play'), say = $('.say'), all = $('.all'), left = $('#left'), fixed = new Set(), TOTAL = Object.keys(FIXES).length;
const count = n => { left.textContent = n; left.classList.remove('hit'); void left.offsetWidth; left.classList.add('hit'); };
function fix(name) {
  if (fixed.has(name)) return; fixed.add(name); $$(`[data-bug="${name}"]`).forEach(el => el.classList.add('done')); if (name === 'cart') $('.count span').textContent = '1';
  const n = TOTAL - fixed.size; count(n); play.classList.toggle('won', !n); all.textContent = t(n ? 'Fix them all' : 'Break it again'); say.textContent = t(n ? FIXES[name] : 'bugs left. Now let me look at yours.'); window.SHARDS?.burst(n ? 1.1 : 2.6);
}
function reset() { fixed.clear(); $$('.done').forEach(el => el.classList.remove('done')); $('.count span').textContent = '0'; play.classList.remove('won'); all.textContent = t('Fix them all'); say.textContent = t('bugs left to fix.'); count(TOTAL); }
$$('[data-bug]').forEach(el => el.addEventListener('click', () => fix(el.dataset.bug)));
all.addEventListener('click', () => { if (fixed.size === TOTAL) reset(); else Object.keys(FIXES).forEach(fix); });

/* the evidence wheel: names, pictures and swipes all turn it */
const wheel = $('#wheel'), cards = $$('#wheel figure'), names = $$('.names button'); let now = 0, start = null;
function turn(i) { now = (i + cards.length) % cards.length; cards.forEach((c, k) => { let d = k - now; if (d > 2) d -= 4; if (d < -1) d += 4; c.style.setProperty('--d', d); c.style.setProperty('--far', Math.abs(d)); c.classList.toggle('now', !d); }); names.forEach((b, k) => b.setAttribute('aria-pressed', String(k === now))); $('#fact').textContent = names[now].dataset.fact; }
names.forEach((b, i) => b.addEventListener('click', () => turn(i))); cards.forEach((c, i) => c.addEventListener('click', () => turn(i))); turn(0);
wheel.addEventListener('pointerdown', e => { start = e.clientX; }); wheel.addEventListener('pointerup', e => { if (start !== null && Math.abs(e.clientX - start) > 40) { const to = now + (e.clientX < start ? 1 : -1); setTimeout(() => turn(to)); } start = null; });

/* the cart film plays only while it is on screen, and never by itself for people who asked for less motion */
const film = $('.film video'), toggle = $('.toggle'); let wanted = !quiet.matches, visible = false;
const label = () => { toggle.textContent = t(wanted ? 'Pause the film' : 'Play the film'); }, run = () => { if (wanted && visible) film.play().catch(() => {}); else film.pause(); }; toggle.hidden = false; label();
new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(film); toggle.addEventListener('click', () => { wanted = !wanted; label(); run(); });

/* ── the enquiry: WhatsApp first, email second, copy when no app opens. The page itself stores and sends nothing. ── */
const shop = $('#shop'), mine = $('#mine'), chat = $('#wa'), mail = $('#mail'), after = $('#after'), message = $('#message'), CHAT = chat.href, MAIL = mail.getAttribute('href');

/* returns { ok: 'yourshop.in' } or { bad: 'what to do about it' } */
function readShop(typed) {
  const t = typed.trim(), odd = { bad: 'That does not look like a shop address. Type it like this: yourshop.in' };
  if (!t) return { bad: 'Type your shop\'s address first, like yourshop.in' };
  if (/^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(t)) return { bad: 'That is an email address. I need your shop\'s address, like yourshop.in' };
  if (/\s/.test(t)) return { bad: 'A shop address has no spaces. Type it like this: yourshop.in' };
  if (/^[a-z][a-z\d+.-]*:/i.test(t) && !/^https?:\/\/[^/]/i.test(t) && !/^[^/:]+\.[^/:]+:\d+/.test(t)) return odd;
  const u = URL.parse ? URL.parse(/^https?:/i.test(t) ? t : `https://${t}`) : (() => { try { return new URL(/^https?:/i.test(t) ? t : `https://${t}`); } catch { return null; } })();
  if (!u || u.username || u.password) return odd;
  const host = u.hostname.replace(/\.$/, ''), parts = host.split('.');
  if (parts.length < 2 || host.length > 253 || !parts.every(p => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/.test(p)) || !/^(?:[a-z]{2,}|xn--[a-z\d-]+)$/.test(parts.at(-1)) || (parts.length === 2 && parts[0] === 'www') || /^(?:localhost|local|test|example|invalid|internal)$/.test(parts.at(-1))) return odd;
  if (/(?:^|\.)(?:instagram|facebook|wa|whatsapp|youtube|amazon|flipkart|meesho|etsy)\.(?:com|in|me|co\.in)$/.test(host)) return { bad: 'I only test a shop\'s own website, not a page on Instagram, WhatsApp or a marketplace.' };
  return { ok: host + (u.port ? `:${u.port}` : '') + u.pathname.replace(/\/$/, '') };
}
const words = s => `${t('Hi, please check my shop: {n}', s)}\n\n${t('I own this shop, or its owner has said yes to this check.')}`;
const mark = (field, said) => { const p = $(`#${field.id}-bad`), text = said && t(said); if (p.textContent !== text) p.textContent = text; if (text) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid'); };
/* checks both answers, shows every problem, and puts the visitor at the first one */
function ready() {
  const r = readShop(shop.value), said = mine.checked; mark(shop, r.bad ?? ''); mark(mine, said ? '' : 'Please tick this. I only test a shop when its owner agrees.');
  if (r.bad || !said) { (r.bad ? shop : mine).focus(); return null; } return words(r.ok);
}
const tell = text => { const p = document.createElement('p'); p.textContent = t(text); after.replaceChildren(p); };
shop.addEventListener('input', () => { if (shop.hasAttribute('aria-invalid') && readShop(shop.value).ok) mark(shop, ''); }); mine.addEventListener('change', () => { if (mine.checked) mark(mine, ''); });
/* real links, so the phone itself opens the app; the message is added just before the tap goes through */
chat.addEventListener('click', e => { const m = ready(); if (!m) return e.preventDefault(); chat.href = `${CHAT}?text=${encodeURIComponent(m)}`; tell('WhatsApp should be open. Press send there to finish. If it did not open, copy the message and send it to me yourself.'); });
mail.addEventListener('click', e => { const m = ready(); if (!m) return e.preventDefault(); mail.href = `${MAIL}?subject=${encodeURIComponent(t(spare === 0 ? 'Shop check' : 'Free shop check'))}&body=${encodeURIComponent(m.replace(/\n/g, '\r\n'))}`; tell('Your email app should be open. Press send there to finish. If it did not open, copy the message and send it to me yourself.'); });
/* the box at the top: a good address moves down to the full form, ready for the tick */
/* Browsers drop a smooth scroll if the page changes under it on a slow phone, and the visitor is left half way. If it stalls, finish the trip, unless they scroll themselves. */
let trip = 0; for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { trip++; }, { passive: true, capture: true });
const arrive = to => { const mine = ++trip; let y = -1, still = 0; const look = () => { if (mine !== trip || Math.abs(to.getBoundingClientRect().top) < 4 || scrollY + innerHeight >= root.scrollHeight - 2) return; still = scrollY === y ? still + 1 : 0; y = scrollY; if (still > 2) return to.scrollIntoView({ behavior: 'instant' }); setTimeout(look, 100); }; setTimeout(look, 150); };
document.addEventListener('click', e => { const to = e.target.closest?.('a[href^="#"]')?.hash; if (to?.length > 1 && $(to)) arrive($(to)); });
const first = $('#shop0');
$('#first').addEventListener('submit', e => { e.preventDefault(); const r = readShop(first.value); mark(first, r.bad ?? ''); if (r.bad) return first.focus(); shop.value = first.value.trim(); mark(shop, ''); $('#book').scrollIntoView({ behavior: quiet.matches ? 'instant' : 'smooth' }); arrive($('#book')); mine.focus({ preventScroll: true }); });
first.addEventListener('input', () => { if (first.hasAttribute('aria-invalid') && readShop(first.value).ok) mark(first, ''); });
$('#ask').addEventListener('submit', e => { e.preventDefault(); chat.click(); });
$('#copy').addEventListener('click', async () => {
  const m = ready(); if (!m) return; let done = false; message.value = m;
  try { await navigator.clipboard.writeText(m); done = true; } catch { message.hidden = false; message.select(); try { done = document.execCommand('copy'); } catch { /* shown for copying by hand */ } }
  message.hidden = done; tell(done ? 'Copied. Paste it into WhatsApp or an email to me, using the details below.' : 'Your phone did not let me copy. Press and hold the message below to copy it.');
});
window.READY = true; window.EARLY?.requestSubmit();
