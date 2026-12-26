#!/usr/bin/env node
// Post-build step: writes a static HTML file per crawlable route with the same
// <title>/description/canonical/og tags react-helmet would set client-side, and
// regenerates sitemap.xml from the real route list. No headless browser needed.
const fs = require('fs');
const path = require('path');
const https = require('https');

const SITE = 'https://www.subwaynow.app';
const DIST = path.join(__dirname, '..', 'dist');
const API = 'https://api.subwaynow.app/routes/?detailed=1';

const DEFAULT_DESC = 'First and only realtime live map for the MTA New York City Subway. See train locations, current service patterns, planned service changes, and more accurate arrival times.';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let body = '';
      res.on('data', (c) => body += c);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Replace the head tags that react-helmet manages (marked data-react-helmet="true").
function renderPage(template, { title, description, canonical, robots }) {
  let html = template;
  const t = esc(title), d = esc(description), c = esc(canonical);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`);
  html = html.replace(/(<meta name="Description" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${d}$2`);
  html = html.replace(/(<meta property="og:description" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${d}$2`);
  html = html.replace(/(<meta name="twitter:description" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${d}$2`);
  html = html.replace(/(<meta property="og:title" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${t}$2`);
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${t}$2`);
  html = html.replace(/(<meta property="og:url" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${c}$2`);
  html = html.replace(/(<meta name="twitter:url" content=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${c}$2`);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(" data-react-helmet="true"\s*\/?>)/, `$1${c}$2`);
  if (robots) {
    html = html.replace('</head>', `<meta name="robots" content="${esc(robots)}" data-react-helmet="true"></head>`);
  }
  return html;
}

function writePage(route, html) {
  // "/trains/1" -> dist/trains/1.html (served via clean_urls); "/" -> dist/index.html
  const file = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, `${route.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function stationDisplayName(station) {
  return `${station.name.replace(/ - /g, '–')}${station.secondary_name ? ` (${station.secondary_name})` : ''}`;
}

async function main() {
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const stationData = JSON.parse(fs.readFileSync(path.join(DIST, 'station_details.json'), 'utf8'));

  let routes = {};
  try {
    routes = (await fetchJson(API)).routes || {};
  } catch (e) {
    console.warn(`prerender: could not fetch ${API} (${e.message}); train names will fall back to ids`);
  }
  const trainIds = Object.keys(routes).length
    ? Object.keys(routes)
    : ['1','2','3','4','5','6','6X','7','7X','A','B','C','D','E','F','FX','G','H','J','L','M','N','Q','R','W','Z','FS','GS','SI'];

  const pages = [
    { route: '/', title: 'Subway Now - Real-Time New York City Subway Map', description: DEFAULT_DESC, priority: '1.0' },
    { route: '/trains', title: 'Subway Now - Real-Time New York City Subway Map', description: DEFAULT_DESC, priority: '0.9' },
    { route: '/stations', title: 'Subway Now - Stations', description: 'Browse every MTA New York City Subway station and view real-time train status, live arrival times and routing.', priority: '0.8' },
    { route: '/advisories', title: 'Subway Now - Station Advisories', description: 'View in real-time which New York City subway stations are currently closed or have only one-way train service.', priority: '0.7' },
    { route: '/starred', title: 'Subway Now - Starred Stations', description: "Star your favorite New York City subway stations and view their trains' status, live arrival times and real-time routing.", robots: 'noindex', sitemap: false },
    { route: '/nearby', title: 'Subway Now - Nearby Stations', description: "Find the New York City subway stations nearest you, and view their trains' status, live arrival times and real-time routing.", robots: 'noindex', sitemap: false },
    { route: '/app', title: 'Subway Now - Mobile App', description: 'Get the Subway Now app for iOS and Android, with realtime New York City subway train times, widgets, and live train tracking.', priority: '0.7' },
    { route: '/contact', title: 'Subway Now - Contact', description: 'Get in touch with the team behind Subway Now, the real-time New York City subway map.', priority: '0.3' },
    { route: '/privacy-ios', title: 'Subway Now - App Privacy Policy', description: 'Privacy policy for the Subway Now iOS app.', priority: '0.2' },
    { route: '/privacy-android', title: 'Subway Now - App Privacy Policy', description: 'Privacy policy for the Subway Now Android app.', priority: '0.2' },
    { route: '/terms-of-use-ios', title: 'Subway Now - App Terms of Use', description: 'Terms of use for the Subway Now iOS app.', priority: '0.2' },
  ];

  for (const id of trainIds) {
    const name = (routes[id] && routes[id].name) || id;
    pages.push({
      route: `/trains/${id}`,
      title: `Subway Now - ${name} Train`,
      description: `${name} Train service status, route map, service changes, and realtime train arrival times on the MTA New York City Subway.`,
      priority: '0.6',
    });
  }

  for (const id of Object.keys(stationData)) {
    const name = stationDisplayName(stationData[id]);
    pages.push({
      route: `/stations/${id}`,
      title: `Subway Now - ${name} Station`,
      description: `Check service status, train locations, realtime train arrival times, and map for ${name} Station on MTA New York City Subway.`,
      priority: '0.5',
    });
  }

  for (const page of pages) {
    const canonical = page.route === '/' ? SITE : `${SITE}${page.route}`;
    writePage(page.route, renderPage(template, { ...page, canonical }));
  }

  const today = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.filter((p) => p.sitemap !== false).map((p) => {
      const loc = p.route === '/' ? `${SITE}/` : `${SITE}${p.route}`;
      return `  <url>\n    <loc>${esc(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`;
    }).join('\n') + '\n</urlset>\n';
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);

  console.log(`prerender: wrote ${pages.length} pages and sitemap.xml (${pages.filter((p) => p.sitemap !== false).length} urls)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
