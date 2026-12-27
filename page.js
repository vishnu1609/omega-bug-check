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

/* section headings rise letter by letter; the first headline is simply there, complete, from the first paint. a screen reader still gets the whole sentence */
$$('h2').forEach(h => {
  const text = h.textContent.replace(/\s+/g, ' ').trim(); let i = 0;
  const cut = (host, words) => host.replaceChildren(...words.split(' ').flatMap((w, n) => { const s = document.createElement('span'); s.className = 'word'; s.append(...(window.LANG ? [w] : [...w]).map(ch => { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; return c; })); return n ? [' ', s] : [s]; }));
  const wrap = document.createElement('span'); wrap.setAttribute('aria-hidden', 'true');
  cut(wrap, text); const said = document.createElement('span'); said.className = 'said'; said.textContent = text; h.replaceChildren(said, wrap);
});
$$('section').forEach(s => s.querySelectorAll('.up').forEach((el, k) => el.style.setProperty('--k', k % 5)));
const seenOnce = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seenOnce.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('h2, .up').forEach(el => seenOnce.observe(el));

/* solid edges for the phones, pointer tilt, reading progress and the current tab */
$$('.device').forEach(d => { for (let n = 9; n > 0; n--) { const e = document.createElement('i'); e.className = 'edge'; e.style.transform = `translateZ(${-n * 2.4}px)`; d.prepend(e); } });
/* these values go only on the parts that use them: set on the whole page, they made the browser restyle everything at each scroll step */
const leaning = $$('.tilt, .page'), bar = $('.track i'); addEventListener('pointermove', e => { if (quiet.matches) return; const x = (e.clientX / innerWidth * 2 - 1).toFixed(3), y = (e.clientY / innerHeight * 2 - 1).toFixed(3); for (const el of leaning) { el.style.setProperty('--px', x); el.style.setProperty('--py', y); } }, { passive: true });
const tabs = $$('.rail a:not(.logo)'), spots = tabs.map(a => $(a.hash));
const read = () => { const max = root.scrollHeight - innerHeight; bar.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0); const at = spots.findLastIndex(s => s.getBoundingClientRect().top < innerHeight * .5); if (at === read.at) return; read.at = at; tabs.forEach((t, i) => { t.classList.toggle('on', i === at); if (i === at) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); };
addEventListener('scroll', read, { passive: true }); read();

/* the 3D is the heaviest part and only decorates the sections below, so it loads last. Without a graphics chip, or for people saving data, it stays off. */
const flat = () => { root.classList.remove('soon'); root.classList.add('flat'); };
root.classList.add('soon'); addEventListener('shards-lost', flat); addEventListener('shards-ready', () => root.classList.remove('soon'));
const load3D = () => { const s = document.createElement('script'); s.src = 'shards.js'; s.onerror = flat; document.body.append(s); };
/* first ask, in the background, whether there is a graphics chip: on a computer without one, even asking can freeze the page for seconds */
const add3D = () => { let done = false; const go = chip => { if (done) return; done = true; if (chip === 'no') flat(); else load3D(); }; if (window.KEEP3D || !window.Worker || !window.OffscreenCanvas || location.protocol === 'file:') return go('unsure'); try { const w = new Worker('probe.js'); w.onmessage = e => { go(e.data); w.terminate(); }; w.onerror = () => go('unsure'); setTimeout(() => go('no'), 8000); } catch { go('unsure'); } };
if (navigator.connection?.saveData) flat(); else { const later = () => (window.requestIdleCallback ?? (f => setTimeout(f, 200)))(add3D, { timeout: 2000 }); if (document.readyState === 'complete') later(); else addEventListener('load', later); }

/* the bug: it blinks, watches the pointer, breaks the shop page it stands on, and can be smashed. A second one stands by the score. */
const bug = $('#bug'), ground = $('.ground'), mate = document.createElement('span'); mate.className = 'mate'; mate.setAttribute('aria-hidden', 'true'); mate.append($('.bug').cloneNode(true)); mate.querySelector('defs').remove(); $('.score').append(mate); const faces = $$('.bug');
const act = (el, name, ms) => { el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); clearTimeout(el[name]); el[name] = setTimeout(() => el.classList.remove(name), ms); };
const watched = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('away', !e.isIntersecting))); faces.forEach(f => watched.observe(f));
const gaze = (x, y) => faces.forEach(f => { if (f.classList.contains('away')) return; const b = f.getBoundingClientRect(), dx = x - b.left - b.width * .27, dy = y - b.top - b.height * .5, far = Math.max(140, Math.hypot(dx, dy)); f.style.setProperty('--lx', (dx / far).toFixed(2)); f.style.setProperty('--ly', (dy / far).toFixed(2)); });
let looking = 0; addEventListener('pointermove', e => { if (looking || quiet.matches) return; looking = requestAnimationFrame(() => { looking = 0; gaze(e.clientX, e.clientY); }); }, { passive: true });
const blink = () => { if (!quiet.matches) faces.forEach(f => act(f, 'blink', 150)); setTimeout(blink, 3000 + Math.random() * 2000); }; setTimeout(blink, 2200);
/* one hop for each part it breaks: the picture, the price, the button */
let bites = []; const mend = () => { bites.forEach(clearTimeout); ground.classList.remove('b0', 'b1', 'b2'); };
const gnaw = wait => { bites = [0, 1, 2].flatMap(i => [setTimeout(() => act(bug, 'hop', 560), wait + i * 1300), setTimeout(() => ground.classList.add(`b${i}`), wait + i * 1300 + 420)]); };
if (quiet.matches) ground.classList.add('b0', 'b1', 'b2'); else gnaw(1500);
let smashed = 0; bug.addEventListener('click', () => { mend(); smashed++; if (!quiet.matches) { bug.classList.remove('hop'); act(bug, 'squashed', 1500); gnaw(4500); } $('#hint').textContent = smashed === 1 ? t('Smashed. Bugs come back, so keep testing.') : t('Smashed {n} times.', smashed); });

/* the broken shop: tap a bug to fix it */
const FIXES = { cart: 'The cart now keeps what shoppers add.', image: 'The kurta has its picture back.', price: 'The price shows again.', sizes: 'All four sizes now fit on the screen.', link: 'The size guide opens again.' };
const play = $('.play'), say = $('.say'), all = $('.all'), left = $('#left'), fixed = new Set(), TOTAL = Object.keys(FIXES).length;
const count = n => { left.textContent = n; left.classList.remove('hit'); void left.offsetWidth; left.classList.add('hit'); };
/* a small bug is pulled out of the mended part, then shatters. Its own light canvas, above the phone, gone when the last piece has fallen. */
const pops = []; let sky = null;
const bits = () => { const o = [], add = (x, y, c, s = 1) => { const a = Math.random() * 6.3, v = 90 + Math.random() * 260; o.push({ x, y, c, s: s * (2 + Math.random() * 2.6), a: Math.random() * 6.3, w: (Math.random() - .5) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130 }); }, inside = (cx, cy, rx, ry, n, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()); add(cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry, c()); } }; inside(0, 6, 15, 20, 74, () => Math.random() < .24 ? '#5cb8eb' : Math.random() < .3 ? '#8d929e' : '#f2f4ff'); inside(0, -17, 9, 6, 20, () => '#aeb3bf'); for (const k of [-1, 1]) { add(k * 6, -23, '#f24d94', 1.2); for (const [y, d] of [[-10, -13], [3, 1], [15, 15]]) for (let i = 1; i <= 5; i++) add(k * (13 + i * 3.4), y + d * i / 5 - Math.sin(i * .63) * 5, '#c9cdd8', .7); } return o; };
function pop(el, wait = 0) { const r = el.getBoundingClientRect(); if (quiet.matches || r.bottom < 0 || r.top > innerHeight) return; if (!sky) { sky = document.createElement('canvas'); sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true'); const k = Math.min(devicePixelRatio || 1, 2); sky.width = innerWidth * k; sky.height = innerHeight * k; const pen = sky.getContext('2d'); if (!pen) { sky = null; return; } pen.scale(k, k); document.body.append(sky); let last = performance.now(); const go = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; drawPops(dt); if (pops.length) requestAnimationFrame(go); else { sky.remove(); sky = null; } }; requestAnimationFrame(go); } pops.push({ x: r.left + Math.min(r.width, 300) / 2, y: r.top + r.height / 2, t: -wait, bits: bits(), size: innerWidth < 700 ? 1.15 : 1.5 }); }
function drawPops(dt) {
  const x = sky.getContext('2d'); x.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = pops.length; i--;) { const p = pops[i]; p.t += dt; if (p.t < 0) continue; if (p.t > 1.5) { pops.splice(i, 1); continue; }
    const k = Math.min(1, p.t / .42), out = 1 - (1 - k) ** 3, late = Math.max(0, p.t - .62), wild = late ? 0 : Math.sin(p.t * 42) * .16, size = p.size * (.3 + .7 * out), up = p.y - out * 62; x.globalAlpha = Math.max(0, 1 - late / .85);
    for (const b of p.bits) { const c = Math.cos(wild), s = Math.sin(wild), X = p.x + (b.x * c - b.y * s) * size + b.vx * late, Y = up + (b.x * s + b.y * c) * size + b.vy * late + 420 * late * late, a = b.a + b.w * late, q = b.s * size * .8, u = Math.cos(a) * q, v = Math.sin(a) * q, thin = late ? Math.abs(Math.cos(a * 1.7)) : 1; x.fillStyle = b.c; x.beginPath(); x.moveTo(X + u, Y + v * thin); x.lineTo(X - v, Y + u * thin); x.lineTo(X - u * .8, Y - v * thin); x.lineTo(X + v * .9, Y - u * thin); x.fill(); } } }
function fix(name, wait = 0) {
  if (fixed.has(name)) return; fixed.add(name); $$(`[data-bug="${name}"]`).forEach(el => el.classList.add('done')); if (name === 'cart') $('.count span').textContent = '1';
  const n = TOTAL - fixed.size; count(n); play.classList.toggle('won', !n); all.textContent = t(n ? 'Fix them all' : 'Break it again'); say.textContent = t(n ? FIXES[name] : 'bugs left. Now let me look at yours.'); pop($(name === 'cart' ? '.add' : `[data-bug="${name}"]`), wait);
  mate.classList.toggle('beaten', !n); if (n) { act(mate, 'hop', 560); act(mate.firstChild, 'wince', 520); }
  if (!n) window.SHARDS?.swap($('.orbit'), 'badge'); else if (!wait) window.SHARDS?.burst(.8);
}
function reset() { fixed.clear(); $$('.done').forEach(el => el.classList.remove('done')); $('.count span').textContent = '0'; play.classList.remove('won'); mate.classList.remove('beaten'); all.textContent = t('Fix them all'); say.textContent = t('bugs left to fix.'); count(TOTAL); window.SHARDS?.swap($('.orbit'), 'ring'); }
$$('[data-bug]').forEach(el => el.addEventListener('click', () => fix(el.dataset.bug)));
/* the buttons change places when the last bug is fixed, so the second half of a double tap must do nothing */
let settled = -1e9; const early = e => { if (performance.now() - settled > 600) return false; e.preventDefault(); e.stopPropagation(); return true; };
all.addEventListener('click', e => { if (early(e)) return; settled = performance.now(); if (fixed.size === TOTAL) reset(); else [...Object.keys(FIXES)].filter(n => !fixed.has(n)).forEach((n, i) => fix(n, i * .13)); });
$('.next').addEventListener('click', e => { if (!early(e)) window.SHARDS?.lead(); });

/* the sample report: its pages turn as you scroll past, and names, taps and swipes turn them too */
const wheel = $('#wheel'), cards = $$('#wheel figure'), names = $$('.names button'), fact = $('#fact'); let now = 0, start = null, picked = false;
function turn(i, byScroll = false) { now = (i + cards.length) % cards.length; picked = !byScroll; fact.setAttribute('aria-live', byScroll ? 'off' : 'polite'); cards.forEach((c, k) => { const d = k - now; c.style.setProperty('--d', Math.max(0, d)); c.classList.toggle('gone', d < 0); c.classList.toggle('now', !d); }); names.forEach((b, k) => b.setAttribute('aria-pressed', String(k === now))); fact.textContent = names[now].dataset.fact; }
names.forEach((b, i) => b.addEventListener('click', () => turn(i))); cards.forEach(c => c.addEventListener('click', () => turn(now + 1))); turn(0, true);
const leaf = () => { const b = wheel.getBoundingClientRect(), k = (innerHeight * .80 - (b.top + b.height / 2)) / (innerHeight * .52); if (b.bottom < 0 || b.top > innerHeight) { picked = false; return; } const to = Math.max(0, Math.min(cards.length - 1, Math.floor(k * cards.length))); if (!picked && to !== now) turn(to, true); }; if (!quiet.matches) addEventListener('scroll', leaf, { passive: true });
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
