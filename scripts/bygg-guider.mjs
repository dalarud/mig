// Bygger svarssidorna (public/guider/ och public/en/guides/) och sitemap.xml
// från innehållet i scripts/guider/sv.mjs och en.mjs.
//   node scripts/bygg-guider.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as SV from './guider/sv.mjs';
import * as EN from './guider/en.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
export const BASE = 'https://vidare-vagledning.netlify.app';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const T = {
  sv: {
    hub: '/guider/', hubName: 'Svar på vanliga frågor', home: '/', apply: '/ansok/', other: '/en/guides/',
    hubTitle: 'Svar på vanliga frågor om avslag, överklagande och väntetider | Vidare',
    hubDesc: 'Raka svar om avslag från Migrationsverket, överklaganden, visumavslag, lång handläggningstid och de nya reglerna för medborgarskap. Skrivna av en tidigare beslutsfattare.',
    hubH1: 'Raka svar.', hubLead: 'Frågorna jag oftast fick som beslutsfattare, besvarade så som jag hade velat att någon förklarade dem. Allmän vägledning, gratis att läsa.',
    nav: [['/verktyg/', 'Verktyg'], ['/guider/', 'Frågor och svar'], ['/#avgifter', 'Avgifter'], ['/en/', 'English']],
    cta: 'Ansök om bedömning', ctaH: 'Vill du att någon läser just ditt beslut?',
    ctaP: 'Bedömningen är gratis. Du får ett personligt besked inom tre arbetsdagar, och om behovet är stort och marginalerna små kan hela hjälpen vara det.',
    reviewed: 'Granskad', sources: 'Källor', related: 'Läs också', read: 'Läs svaret →',
    note: 'Allmän vägledning, inte en bedömning av ditt ärende. Kontrollera alltid uppgifterna i ditt beslut och hos myndigheten.',
    foot: 'Vägledning i migrations-, visum- och medborgarskapsärenden, av en tidigare beslutsfattare.',
    legal: 'Vidare är en fristående rådgivningsverksamhet, inte en advokatbyrå eller en myndighet, och har ingen koppling till Migrationsverket, utlandsmyndigheterna eller domstolarna. © 2026 Vidare.',
    footCols: [['Sidor', [['/', 'Startsida'], ['/verktyg/', 'Verktyg'], ['/guider/', 'Frågor och svar'], ['/#avgifter', 'Avgifter']]], ['Kontakt', [['/ansok/', 'Ansök om bedömning'], ['/integritet.html', 'Integritetspolicy'], ['/en/', 'In English']]]],
    skip: 'Hoppa till innehållet', menu: 'Meny', homeLabel: 'Vidare, startsida', sub: 'Migrationsvägledning', locale: 'sv_SE',
    date: d => new Date(d).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' }),
  },
  en: {
    hub: '/en/guides/', hubName: 'Guides', home: '/en/', apply: '/en/apply/', other: '/guider/',
    hubTitle: 'Guides: refusals, appeals and waiting times in Swedish migration cases | Vidare',
    hubDesc: 'Straight answers about refusals from the Swedish Migration Agency, appeals, Schengen visa refusals, long processing times and the new Swedish citizenship rules. Written by a former decision-maker.',
    hubH1: 'Straight answers.', hubLead: 'The questions I was asked most often as a decision-maker, answered the way I would have wanted someone to explain them. General guidance, free to read.',
    nav: [['/en/guides/', 'Guides'], ['/en/#fees', 'Fees'], ['/en/#about', 'About'], ['/', 'Svenska']],
    cta: 'Apply for an assessment', ctaH: 'Want someone to read your decision?',
    ctaP: 'The assessment is free. You get a personal reply within three working days, and if the need is great and your means are small, all the help can be free.',
    reviewed: 'Reviewed', sources: 'Sources', related: 'Read also', read: 'Read the answer →',
    note: 'General guidance, not an assessment of your case. Always check the details in your decision and with the authority.',
    foot: 'Guidance in migration, visa and citizenship cases in Sweden, from a former decision-maker.',
    legal: 'Vidare is an independent advisory service, not a law firm or a government agency, and has no connection to the Swedish Migration Agency, the embassies or the courts. © 2026 Vidare.',
    footCols: [['Pages', [['/en/', 'Home'], ['/en/guides/', 'Guides'], ['/en/#fees', 'Fees']]], ['Contact', [['/en/apply/', 'Apply for an assessment'], ['/integritet.html', 'Privacy policy (Swedish)'], ['/', 'På svenska']]]],
    skip: 'Skip to content', menu: 'Menu', homeLabel: 'Vidare, home', sub: 'Migration guidance', locale: 'en_GB',
    date: d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  },
};

function page({ lang, title, desc, url, alt, body, ld }) {
  const t = T[lang];
  const otherLang = lang === 'sv' ? 'en' : 'sv';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${url}">
${alt ? `<link rel="alternate" hreflang="${lang}" href="${BASE}${url}">\n<link rel="alternate" hreflang="${otherLang}" href="${BASE}${alt}">\n` : ''}<meta property="og:type" content="article">
<meta property="og:site_name" content="Vidare">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${BASE}${url}">
<meta property="og:image" content="${BASE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="site-header">
  <div class="wrap nav">
    <a href="${t.home}" class="logo" aria-label="${t.homeLabel}"><span class="logo-word">Vidare<i>.</i></span><span class="logo-sub">${t.sub}</span></a>
    <nav class="nav-links" id="nav">
      ${t.nav.map(([h, n]) => `<a href="${h}"${h === '/' || h === '/en/' ? ` hreflang="${h === '/' ? 'sv' : 'en'}"` : ''}>${n}</a>`).join('\n      ')}
      <a href="${t.apply}" class="btn btn-primary">${t.cta}</a>
    </nav>
    <button class="menu-btn" aria-label="${t.menu}" aria-controls="nav" aria-expanded="false">${t.menu}</button>
  </div>
</header>
<main id="main">
${body}
  <section class="appendix">
    <div class="wrap grid">
      <div><h2>${t.ctaH}</h2><a href="${t.apply}" class="btn btn-pen">${t.cta} <span class="arrow">→</span></a></div>
      <p style="margin:0;font-size:1.1rem">${t.ctaP}</p>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <div class="foot">
      <div><span class="logo-word">Vidare.</span><p style="margin-top:14px;max-width:26em">${t.foot}</p></div>
      ${t.footCols.map(([h, links]) => `<div><h4>${h}</h4>${links.map(([u, n]) => `<a href="${u}">${n}</a>`).join('')}</div>`).join('\n      ')}
    </div>
    <p class="legal">${t.legal}</p>
  </div>
</footer>
<script src="/modell.js"></script>
<script src="/site.js"></script>
</body>
</html>
`;
}

function write(rel, html) {
  const p = path.join(PUB, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

const crumbsLd = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + url })) });
const urls = [];

for (const [lang, mod, otherKey] of [['sv', SV, 'en'], ['en', EN, 'sv']]) {
  const t = T[lang];
  const bySlug = Object.fromEntries(mod.guider.map(g => [g.slug, g]));
  const otherHub = T[lang === 'sv' ? 'en' : 'sv'].hub;
  for (const g of mod.guider) {
    const url = t.hub + g.slug + '/';
    const alt = g[otherKey] ? otherHub + g[otherKey] + '/' : null;
    const body = `
  <article class="wrap article">
    <div class="crumbs"><a href="${t.home}">Vidare</a> / <a href="${t.hub}">${t.hubName}</a> / ${esc(g.kort)}</div>
    <header class="article-head">
      <h1>${esc(g.title)}</h1>
      <p class="lead">${esc(g.lead)}</p>
      <p class="meta">${t.reviewed} ${t.date(mod.granskad)}${alt ? ` · <a href="${alt}" hreflang="${otherKey}">${lang === 'sv' ? 'Read in English' : 'Läs på svenska'}</a>` : ''}</p>
    </header>
    <div class="article-body">${g.body}
      <p class="fine">${t.note}</p>
      ${g.kallor && g.kallor.length ? `<div class="sources"><b>${t.sources}</b><ul>${g.kallor.map(([n, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${esc(n)}</a></li>`).join('')}</ul></div>` : ''}
    </div>
    <aside class="related"><b>${t.related}</b>${g.relaterat.filter(s => bySlug[s]).map(s => `<a href="${t.hub}${s}/"><span>${esc(bySlug[s].title)}</span><i>→</i></a>`).join('')}</aside>
  </article>`;
    const ld = [
      { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, inLanguage: lang, dateModified: mod.granskad,
        mainEntityOfPage: BASE + url, image: BASE + '/og.png', author: { '@type': 'Organization', name: 'Vidare', url: BASE + t.home }, publisher: { '@type': 'Organization', name: 'Vidare', url: BASE + t.home } },
      { '@context': 'https://schema.org', ...crumbsLd([['Vidare', t.home], [t.hubName, t.hub], [g.kort, url]]) },
    ];
    write(url.slice(1) + 'index.html', page({ lang, title: `${g.title} | Vidare`, desc: g.desc, url, alt, body, ld }));
    urls.push([url, alt, lang, '0.8']);
  }
  // Översiktssida
  const body = `
  <div class="wrap">
    <div class="crumbs"><a href="${t.home}">Vidare</a> / ${t.hubName}</div>
    <div class="tool-head"><h1>${t.hubH1}</h1><p>${t.hubLead}</p></div>
    <div class="guide-list">${mod.guider.map(g => `
      <a class="guide-card" href="${t.hub}${g.slug}/"><h2>${esc(g.title)}</h2><p>${esc(g.desc)}</p><span class="go">${t.read}</span></a>`).join('')}
    </div>
  </div>`;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: t.hubName, description: t.hubDesc, url: BASE + t.hub, inLanguage: lang,
    hasPart: mod.guider.map(g => ({ '@type': 'Article', headline: g.title, url: BASE + t.hub + g.slug + '/' })) };
  write(t.hub.slice(1) + 'index.html', page({ lang, title: t.hubTitle, desc: t.hubDesc, url: t.hub, alt: t.other, body, ld }));
  urls.push([t.hub, t.other, lang, '0.8']);
}

// Sitemap med alla publika sidor och språkversioner
const fasta = [
  ['/', '/en/', 'sv', '1.0'], ['/en/', '/', 'en', '0.9'],
  ['/ansok/', '/en/apply/', 'sv', '0.7'], ['/en/apply/', '/ansok/', 'en', '0.7'],
  ['/verktyg/', null, 'sv', '0.8'], ['/verktyg/frist/', null, 'sv', '0.8'], ['/verktyg/vantetid/', null, 'sv', '0.8'],
  ['/verktyg/beslutsrontgen/', null, 'sv', '0.8'], ['/verktyg/visumavslag/', null, 'sv', '0.8'], ['/integritet.html', null, 'sv', '0.3'],
];
const idag = new Date().toISOString().slice(0, 10);
const finns = u => fs.existsSync(path.join(PUB, u.endsWith('/') ? u + 'index.html' : u));
const all = [...fasta, ...urls].filter(([u]) => finns(u));
const alt = (u, a, l) => a && finns(a) ? `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${BASE}${u}"/>\n    <xhtml:link rel="alternate" hreflang="${l === 'sv' ? 'en' : 'sv'}" href="${BASE}${a}"/>` : '';
fs.writeFileSync(path.join(PUB, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${all.map(([u, a, l, p]) => `  <url>\n    <loc>${BASE}${u}</loc>${alt(u, a, l)}\n    <lastmod>${idag}</lastmod>\n    <priority>${p}</priority>\n  </url>`).join('\n')}
</urlset>
`);
console.log(`Byggde ${urls.length} sidor och sitemap med ${all.length} adresser.`);
