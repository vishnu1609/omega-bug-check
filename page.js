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

/* section headings settle letter by letter; the first headline is simply there, complete, from the first paint. A screen reader gets the whole sentence. */
const dress = (h, text) => { let i = 0; const said = document.createElement('span'), wrap = document.createElement('span'); said.className = 'said'; said.textContent = text; wrap.setAttribute('aria-hidden', 'true');
  wrap.append(...text.split(' ').flatMap((w, n) => { const s = document.createElement('span'); s.className = 'word'; s.append(...(window.LANG ? [w] : [...w]).map(ch => { const c = document.createElement('span'); c.className = 'c'; c.style.setProperty('--i', i++); c.textContent = ch; return c; })); return n ? [' ', s] : [s]; })); h.replaceChildren(said, wrap); };
$$('h2').forEach(h => dress(h, h.textContent.replace(/\s+/g, ' ').trim()));
$$('section').forEach(s => s.querySelectorAll('.up').forEach((el, k) => el.style.setProperty('--k', k % 5)));
const seenOnce = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seenOnce.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('h2, .up').forEach(el => seenOnce.observe(el));

/* solid edges for the phones, pointer tilt, reading progress and the current tab */
$$('.device').forEach(d => { for (let n = 9; n > 0; n--) { const e = document.createElement('i'); e.className = 'edge'; e.style.transform = `translateZ(${-n * 2.4}px)`; d.prepend(e); } });
/* these values go only on the parts that use them: set on the whole page, they made the browser restyle everything at each scroll step */
const leaning = $$('.tilt, .page'), bar = $('.track i'); addEventListener('pointermove', e => { if (quiet.matches) return; const x = (e.clientX / innerWidth * 2 - 1).toFixed(3), y = (e.clientY / innerHeight * 2 - 1).toFixed(3); for (const el of leaning) { el.style.setProperty('--px', x); el.style.setProperty('--py', y); } }, { passive: true });
/* the menu marks only the part on screen. The cart film belongs to the report; parts without a tab mark nothing. Free check is a button, so it never looks marked. */
const tabs = $$('.rail a:not(.logo)'), parts = $$('main > section'), home = { cart: 'report' };
const read = () => { const max = root.scrollHeight - innerHeight; bar.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0); const part = parts.findLast(s => s.getBoundingClientRect().top < innerHeight * .5)?.id, at = home[part] ?? part; if (at === read.at) return; read.at = at; tabs.forEach(a => { const on = a.hash === `#${at}`; a.classList.toggle('on', on && !a.classList.contains('main')); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
addEventListener('scroll', read, { passive: true }); read();

/* the 3D is the heaviest part and only decorates the sections below, so it loads last. Without a graphics chip, or for people saving data or asking for less motion, it stays off. */
const flat = () => { root.classList.remove('soon'); root.classList.add('flat'); };
root.classList.add('soon'); addEventListener('shards-lost', flat); addEventListener('shards-ready', () => root.classList.remove('soon'));
const load3D = () => { const s = document.createElement('script'); s.src = 'shards.js'; s.onerror = flat; document.body.append(s); };
/* first ask, in the background, whether there is a graphics chip: on a computer without one, even asking can freeze the page for seconds */
const add3D = () => { let done = false; const go = chip => { if (done) return; done = true; if (chip === 'no') flat(); else load3D(); }; if (window.KEEP3D || !window.Worker || !window.OffscreenCanvas || location.protocol === 'file:') return go('unsure'); try { const w = new Worker('probe.js'); w.onmessage = e => { go(e.data); w.terminate(); }; w.onerror = () => go('unsure'); setTimeout(() => go('no'), 8000); } catch { go('unsure'); } };
if (navigator.connection?.saveData || quiet.matches) flat(); else { const later = () => (window.requestIdleCallback ?? (f => setTimeout(f, 200)))(add3D, { timeout: 2000 }); if (document.readyState === 'complete') later(); else addEventListener('load', later); }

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
/* the big heading tells the truth too: broken, then working */
const title = $('.play h2'), BROKEN = title.querySelector('.said').textContent, retitle = text => { if (title.querySelector('.said').textContent === text) return; dress(title, text); act(title, 'fresh', 400); };
/* the shards make a tick beside the phone. On a small screen there is no room beside it, and a tick over the shop would hide what was mended. */
const shape = name => window.SHARDS?.swap($('.orbit'), innerWidth > 900 ? name : 'ring');
const says = () => say.classList.toggle('ok', fixed.size > 0);
function fix(name) {
  if (fixed.has(name)) return; fixed.add(name); $$(`[data-bug="${name}"]`).forEach(el => { el.classList.remove('broke'); el.classList.add('done'); }); if (name === 'cart') $('.count span').textContent = '1';
  const n = TOTAL - fixed.size; count(n); play.classList.toggle('won', !n); all.textContent = t(n ? 'Fix them all' : 'Break it again'); say.textContent = t(n ? FIXES[name] : 'bugs left. Now let me look at yours.'); says();
  mate.classList.toggle('beaten', !n); if (n) { act(mate, 'hop', 560); act(mate.firstChild, 'wince', 520); } else { retitle(t('This shop works now')); shape('badge'); }
}
/* each part breaks in turn, so the eye can follow it */
function reset() { fixed.clear(); $$('.done').forEach((el, i) => { el.style.setProperty('--n', i); el.classList.remove('done'); act(el, 'broke', 900); }); $('.count span').textContent = '0'; play.classList.remove('won'); mate.classList.remove('beaten'); act(mate, 'hop', 560); all.textContent = t('Fix them all'); say.textContent = t('bugs left to fix.'); says(); count(TOTAL); retitle(BROKEN); shape('ring'); }
$$('[data-bug]').forEach(el => el.addEventListener('click', () => fix(el.dataset.bug)));
/* the buttons change places when the last bug is fixed, so the second half of a double tap must do nothing */
let settled = -1e9; const early = e => { if (performance.now() - settled > 600) return false; e.preventDefault(); e.stopPropagation(); return true; };
all.addEventListener('click', e => { if (early(e)) return; settled = performance.now(); if (fixed.size === TOTAL) reset(); else [...Object.keys(FIXES)].filter(n => !fixed.has(n)).forEach(fix); });
$('.next').addEventListener('click', e => { if (!early(e)) window.SHARDS?.lead(); });

/* the sample report: names, taps and swipes change the page; scrolling never does. The old page is gone before the new one shows, so words never lie on words. */
const wheel = $('#wheel'), cards = $$('#wheel figure'), names = $$('.names button'), fact = $('#fact'); let now = 0, start = null;
function turn(i) { const to = (i + cards.length) % cards.length; wheel.style.setProperty('--way', to < now ? -1 : 1); now = to; cards.forEach((c, k) => { c.classList.toggle('now', k === now); c.setAttribute('aria-hidden', String(k !== now)); }); names.forEach((b, k) => b.setAttribute('aria-pressed', String(k === now))); fact.textContent = names[now].dataset.fact; }
names.forEach((b, i) => b.addEventListener('click', () => turn(i))); cards.forEach(c => c.addEventListener('click', () => turn(now + 1))); turn(0);
wheel.addEventListener('pointerdown', e => { start = e.clientX; }); wheel.addEventListener('pointerup', e => { if (start !== null && Math.abs(e.clientX - start) > 40) { const to = now + (e.clientX < start ? 1 : -1); setTimeout(() => turn(to)); } start = null; });

/* the cart film plays only while it is on screen, and never by itself for people who asked for less motion */
const film = $('.film video'), toggle = $('.toggle'); let wanted = !quiet.matches, visible = false;
const label = () => { toggle.lastChild.textContent = t(wanted ? 'Pause the film' : 'Play the film'); toggle.classList.toggle('paused', !wanted); }, run = () => { if (wanted && visible) film.play().catch(() => {}); else film.pause(); }; toggle.hidden = false; label();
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
