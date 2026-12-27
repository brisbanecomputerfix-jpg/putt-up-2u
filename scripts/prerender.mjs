import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_ENTRY = path.join(ROOT_DIR, 'dist-ssr', 'entry-server.js');
const DEFAULT_SITE_URL = 'https://puttup2u.4pxl.com';

const ROUTES = [
  {
    path: '/',
    outFile: 'index.html',
    title: 'PUTT UP 2U — Mobile Mini Golf Hire | Brisbane, Gold Coast & Sunshine Coast',
    description:
      'PUTT UP 2U brings a pop-up mini golf course directly to your driveway, boardroom, lawn, or function hall. Servicing Greater Brisbane, Logan, Ipswich, the Gold Coast & Sunshine Coast.',
    canonical: `${DEFAULT_SITE_URL}/`,
  },
  {
    path: '/brisbane',
    outFile: path.join('brisbane', 'index.html'),
    title: 'Mobile Mini Golf Hire Brisbane | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire across Greater Brisbane—New Farm, South Bank, Paddington, West End, Hamilton & CBD. Full-service setup or DIY dry-hire.',
    canonical: `${DEFAULT_SITE_URL}/brisbane`,
  },
  {
    path: '/gold-coast',
    outFile: path.join('gold-coast', 'index.html'),
    title: 'Mobile Mini Golf Hire Gold Coast | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire on the Gold Coast—Surfers Paradise, Broadbeach, Burleigh Heads, Southport, Robina & Currumbin. Indoors & out.',
    canonical: `${DEFAULT_SITE_URL}/gold-coast`,
  },
  {
    path: '/sunshine-coast',
    outFile: path.join('sunshine-coast', 'index.html'),
    title: 'Mobile Mini Golf Hire Sunshine Coast | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire on the Sunshine Coast—Maroochydore, Caloundra, Mooloolaba, Noosa Heads, Buderim & Coolum. $20M insured.',
    canonical: `${DEFAULT_SITE_URL}/sunshine-coast`,
  },
  {
    path: '/logan',
    outFile: path.join('logan', 'index.html'),
    title: 'Mobile Mini Golf Hire Logan | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire in Logan—Springwood, Beenleigh, Shailer Park, Daisy Hill, Rochedale South & Browns Plains.',
    canonical: `${DEFAULT_SITE_URL}/logan`,
  },
  {
    path: '/ipswich',
    outFile: path.join('ipswich', 'index.html'),
    title: 'Mobile Mini Golf Hire Ipswich | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire in Ipswich—Ipswich CBD, Springfield Lakes, Brookwater, Ripley, Goodna & Karalee. Full-service or DIY.',
    canonical: `${DEFAULT_SITE_URL}/ipswich`,
  },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const template = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
const { render } = await import(pathToFileURL(SSR_ENTRY).href);

for (const route of ROUTES) {
  const appHtml = render(route.path);
  let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(route.canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(route.canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
  );

  const outPath = path.join(DIST_DIR, route.outFile);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Pre-rendered ${route.path} -> ${path.relative(ROOT_DIR, outPath)} (${Math.round(html.length / 1024)} KB, hasH1=${/<h1/i.test(appHtml)})`);
}
