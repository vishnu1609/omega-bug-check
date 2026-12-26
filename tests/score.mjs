/* Lighthouse on the phone page, three times, middle score. Run: npm run score. Fails under 90 for speed or 100 for accessibility.
   Draws the 3D if this computer has a graphics chip. npm run score -- --no-chip pretends it has none, so the still beetle shows. */
import { chromium } from '@playwright/test'; import { launch } from 'chrome-launcher'; import lighthouse from 'lighthouse'; import { mkdirSync, writeFileSync } from 'node:fs';
const args = process.argv.slice(2), chip = !args.includes('--no-chip'), url = args.find(a => a.startsWith('http')) ?? 'http://127.0.0.1:4810/omega-bug-check/'; if (!args.some(a => a.startsWith('http'))) await import('./serve.mjs');
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox', ...chip ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']] }), runs = [];
for (let i = 0; i < 3; i++) runs.push(await lighthouse(url, { port: chrome.port, output: 'html', logLevel: 'error' })); await chrome.kill();
runs.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score); const { lhr, report } = runs[1], score = Object.fromEntries(Object.values(lhr.categories).map(c => [c.title, Math.round(c.score * 100)]));
mkdirSync('playwright-report', { recursive: true }); writeFileSync(`playwright-report/lighthouse${chip ? '' : '-no-chip'}.html`, report);
console.log(chip ? 'this computer' : 'no graphics chip', JSON.stringify(score), 'speed in each run:', runs.map(r => Math.round(r.lhr.categories.performance.score * 100)).join(' '));
for (const k of ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'total-byte-weight']) console.log(' ', lhr.audits[k].title, lhr.audits[k].displayValue);
for (const c of Object.values(lhr.categories)) for (const a of c.auditRefs) { const x = lhr.audits[a.id]; if (a.weight && x.score !== null && x.score < .9) console.log('  fault:', c.title, x.title); }
process.exit(score.Performance >= 90 && score.Accessibility === 100 ? 0 : 1);
