/* the address that enquiries go to; it is public once the page is live */
const CONTACT = 'tvteja016@gmail.com';
/* WhatsApp number, 10 digits. Empty keeps the button hidden. It is public once the page is live. */
const WHATSAPP = '9398107672';

/* the broken shop: tap a bug to fix it */
const FIXES = {
  cart: 'The cart now keeps what shoppers add.', image: 'The kurta has its picture back.', price: 'The price shows again.',
  sizes: 'All four sizes now fit on the screen.', link: 'The size guide opens again.',
};
const panel = document.querySelector('.panel'), say = document.querySelector('.say'), all = document.querySelector('.all'), fixed = new Set();
const tell = (bold, rest) => { const b = document.createElement('b'); b.textContent = bold; say.replaceChildren(b, ` ${rest}`); };
function fix(bug) {
  fixed.add(bug);
  for (const el of document.querySelectorAll(`[data-bug="${bug}"]`)) el.classList.add('done');
  if (bug === 'cart') document.querySelector('.count span').textContent = '1';
  const left = Object.keys(FIXES).length - fixed.size;
  panel.classList.toggle('fixed', !left); all.textContent = left ? 'Fix them all' : 'Break it again';
  if (left) tell(FIXES[bug], `${left} left.`); else tell('All five fixed.', 'Now let me look at yours.');
}
function reset() {
  fixed.clear(); document.querySelectorAll('.done').forEach(el => el.classList.remove('done')); document.querySelector('.count span').textContent = '0';
  panel.classList.remove('fixed'); all.textContent = 'Fix them all'; tell('This shop has five bugs.', 'Tap one to fix it.');
}
document.querySelectorAll('[data-bug]').forEach(el => el.addEventListener('click', () => { if (!fixed.has(el.dataset.bug)) fix(el.dataset.bug); }));
all.addEventListener('click', () => fixed.size === Object.keys(FIXES).length ? reset() : Object.keys(FIXES).forEach(fix));

/* the report: choose a problem, see its picture */
const evidence = document.querySelector('#evidence'), disc = document.querySelector('.disc'), names = [...document.querySelectorAll('.names button')];
names.forEach(b => { new Image().src = `img/${b.dataset.img}.jpg`; b.addEventListener('click', () => {
  names.forEach(n => n.setAttribute('aria-pressed', String(n === b))); document.querySelector('#fact').textContent = b.dataset.fact; disc.classList.add('swap');
  setTimeout(() => { evidence.src = `img/${b.dataset.img}.jpg`; evidence.alt = b.dataset.alt; disc.classList.remove('swap'); }, 200);
}); });

/* the cart film plays only while it is on screen, and never by itself for people who asked for less motion */
const film = document.querySelector('.film video'), toggle = document.querySelector('.toggle'); let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const label = () => { toggle.textContent = wanted ? 'Pause the film' : 'Play the film'; }; toggle.hidden = false; label();
let seen = false; const run = () => { if (wanted && seen) film.play().catch(() => {}); else film.pause(); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(film);
toggle.addEventListener('click', () => { wanted = !wanted; label(); run(); });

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
