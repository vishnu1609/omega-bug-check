/* Runs before the page is drawn. If the page's own script fails or is very slow, fall back to the plain page instead of hiding text. */
document.documentElement.classList.add('js');
window.plain = () => document.documentElement.classList.remove('js');
addEventListener('error', e => { if (e.target.tagName === 'SCRIPT' && /\/page\.js/.test(e.target.src)) window.plain(); }, true);
/* On slow internet the button can be pressed before the page's script arrives. Remember the press; page.js finishes it. */
addEventListener('submit', e => { if (!window.READY) { e.preventDefault(); window.EARLY = e.target; } }, true);
setTimeout(() => { if (!window.READY) window.plain(); }, 8000);
