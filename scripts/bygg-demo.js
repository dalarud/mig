// Bygger en fristående demoversion av sidan i dist-demo/ (relativa sökvägar,
// API i webbläsaren) för publicering som artefakt. Kör: node scripts/bygg-demo.js
'use strict';
const fs = require('node:fs'), path = require('node:path');
const SRC = path.join(__dirname, '..', 'public'), OUT = path.join(__dirname, '..', 'dist-demo');
fs.rmSync(OUT, { recursive: true, force: true });
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : files.push(path.relative(SRC, p)); } })(SRC);

const pre = depth => '../'.repeat(depth);
// "/x/y/" -> "<pre>x/y/index.html", "/" -> "<pre>index.html", behåller ?query och #hash
function rel(url, depth) {
  const m = url.match(/^\/([^?#]*)([?#].*)?$/);
  if (!m) return url;
  let p = m[1], rest = m[2] || '';
  if (p === '' || p.endsWith('/')) p += 'index.html';
  else if (!path.extname(p)) p += '/index.html';
  return pre(depth) + p + rest;
}
const SEARCH = 'Vidare är en webbplats för vägledning i migrations-, visum- och medborgarskapsärenden, med ansökan om kostnadsfri bedömning, en baksida för ärendehantering och gratisverktyg som Beslutsröntgen, Fristkollen, väntetidskoll och förklaring av visumavslag. Redaktionell design med vitt papper, svart text, röd marginalpenna och gul överstrykning.';

for (const f of files) {
  const src = path.join(SRC, f), dst = path.join(OUT, f);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const ext = path.extname(f), depth = f.split(path.sep).length - 1;
  if (ext === '.html') {
    let s = fs.readFileSync(src, 'utf8');
    s = s.replace(/(href|src)="(\/[^"]*)"/g, (_, a, u) => `${a}="${rel(u, depth)}"`);
    if (!s.includes('claude:search')) s = s.replace(/(<\/title>)/, `$1\n<meta name="claude:search" content="${SEARCH}">`);
    if (/<script src="[^"]*(ansok\.js|admin\.js)"/.test(s) || true) {
      const demo = `<script src="${pre(depth)}demo-api.js"></script>`;
      s = s.replace('</head>', `<link rel="stylesheet" href="${pre(depth)}demo.css">\n${demo}\n</head>`);
    }
    fs.writeFileSync(dst, s);
  } else if (ext === '.css') {
    let s = fs.readFileSync(src, 'utf8').replace(/url\('\/([^']+)'\)/g, (_, u) => `url('${pre(depth)}${u}')`);
    fs.writeFileSync(dst, s);
  } else if (ext === '.js') {
    // Länkar som byggs i skript: alla verktygsskript används av sidor på djup 2
    let s = fs.readFileSync(src, 'utf8');
    const pd = f.startsWith('verktyg' + path.sep) && depth >= 2 ? 2 : depth;
    s = s.replace(/(['"`])\/(ansok|verktyg)\/([^'"`?]*)(\?)?/g, (all, q, a, b, qm) => q + rel(`/${a}/${b}`, pd) + (qm || ''));
    fs.writeFileSync(dst, s);
  } else fs.copyFileSync(src, dst);
}
fs.writeFileSync(path.join(OUT, 'demo-api.js'), fs.readFileSync(path.join(__dirname, 'demo-api.js'), 'utf8'));
fs.writeFileSync(path.join(OUT, 'demo.css'), `.demo-bar{background:#FFE34D;color:#111214;font:500 14px/1.4 'Instrument Sans',system-ui,sans-serif;padding:8px max(5vw,16px);text-align:center}.demo-bar a{color:#111214;font-weight:700}`);
// Banner-länken till baksidan per sida
for (const f of files.filter(f => f.endsWith('.html'))) {
  const p = path.join(OUT, f), depth = f.split(path.sep).length - 1;
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('demo-api.js"></script>', `demo-api.js" data-admin="${pre(depth)}admin/index.html"></script>`));
}
let api = fs.readFileSync(path.join(OUT, 'demo-api.js'), 'utf8');
api = api.replace("'Demoversion. Ansökningar sparas bara i din webbläsare. <a href=\"DEMO_ADMIN\">", "'Demoversion. Ansökningar sparas bara i din webbläsare. <a href=\"' + (document.currentScript ? '' : '') + ADMIN + '\">");
api = api.replace("(function () {\n  'use strict';", "(function () {\n  'use strict';\n  const ADMIN = (document.currentScript && document.currentScript.dataset.admin) || 'admin/index.html';");
fs.writeFileSync(path.join(OUT, 'demo-api.js'), api);
console.log('Byggt', files.length + 2, 'filer i', OUT);
