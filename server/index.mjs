import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const PORT = Number(process.env.PORT || 80);
const SITE_URL = (process.env.SITE_URL || 'https://puttup2u.4pxl.com').replace(/\/+$/, '');
const MAIL_FROM = process.env.MAIL_FROM || 'PUTT UP 2U <hello@puttup2u.com.au>';
const ADMIN_NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || 'hello@puttup2u.com.au';
const LEADS_LOG_PATH = process.env.LEADS_LOG_PATH || '/tmp/putt-up-2u-leads.jsonl';
const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 10;

const PACKAGE_PRICING = {
  'compact-3': { name: 'Compact 3-Hole Pop-Up', price: 340, holes: 3 },
  'social-6': { name: 'Social 6-Hole Circuit', price: 650, holes: 6 },
  'showcase-9': { name: 'Showcase 9-Hole Tour', price: 1090, holes: 9 },
  'games-solo': { name: 'Backyard Games Solo', price: 0, holes: 0 },
};

const OVERNIGHT_PRICE = 95;
const SUDDEN_DEATH_PRICE = 70;
const BOND_AMOUNT = 200;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const REGION_SEO = {
  brisbane: {
    slug: 'brisbane',
    title: 'Mobile Mini Golf Hire Brisbane | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire across Greater Brisbane—New Farm, South Bank, Paddington, West End, Hamilton & CBD. Full-service setup or DIY dry-hire.',
  },
  'gold-coast': {
    slug: 'gold-coast',
    title: 'Mobile Mini Golf Hire Gold Coast | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire on the Gold Coast—Surfers Paradise, Broadbeach, Burleigh Heads, Southport, Robina & Currumbin. Indoors & out.',
  },
  'sunshine-coast': {
    slug: 'sunshine-coast',
    title: 'Mobile Mini Golf Hire Sunshine Coast | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire on the Sunshine Coast—Maroochydore, Caloundra, Mooloolaba, Noosa Heads, Buderim & Coolum. $20M insured.',
  },
  logan: {
    slug: 'logan',
    title: 'Mobile Mini Golf Hire Logan | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire in Logan—Springwood, Beenleigh, Shailer Park, Daisy Hill, Rochedale South & Browns Plains.',
  },
  ipswich: {
    slug: 'ipswich',
    title: 'Mobile Mini Golf Hire Ipswich | PUTT UP 2U',
    description:
      'Portable 3, 6 & 9 hole pop-up mini golf hire in Ipswich—Ipswich CBD, Springfield Lakes, Brookwater, Ripley, Goodna & Karalee. Full-service or DIY.',
  },
};

function getAnalyticsStatus() {
  const umami = Boolean(process.env.UMAMI_WEBSITE_ID && process.env.UMAMI_WEBSITE_ID.trim());
  const plausible = Boolean(process.env.PLAUSIBLE_DOMAIN && process.env.PLAUSIBLE_DOMAIN.trim());
  const ga4 = Boolean(process.env.GA4_MEASUREMENT_ID && process.env.GA4_MEASUREMENT_ID.trim());
  return { umami, plausible, ga4 };
}

function buildAnalyticsSnippet() {
  const tags = [];
  const umamiId = (process.env.UMAMI_WEBSITE_ID || '').trim();
  if (umamiId) {
    const src = (process.env.UMAMI_SCRIPT_URL || 'https://analytics.4pxl.com/script.js').trim();
    tags.push(
      `<script defer src="${escapeHtml(src)}" data-website-id="${escapeHtml(umamiId)}"></script>`
    );
  }
  const plausibleDomain = (process.env.PLAUSIBLE_DOMAIN || '').trim();
  if (plausibleDomain) {
    const src = (process.env.PLAUSIBLE_SCRIPT_URL || 'https://plausible.io/js/script.js').trim();
    tags.push(
      `<script defer data-domain="${escapeHtml(plausibleDomain)}" src="${escapeHtml(src)}"></script>`
    );
  }
  const ga4Id = (process.env.GA4_MEASUREMENT_ID || '').trim();
  if (ga4Id) {
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${escapeHtml(ga4Id)}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${escapeHtml(ga4Id)}');</script>`
    );
  }
  return tags.length ? `\n    ${tags.join('\n    ')}\n  ` : '';
}

const DEFAULT_SITE_ORIGIN = 'https://puttup2u.4pxl.com';
const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.svg',
  '.json',
  '.xml',
  '.txt',
]);

function pickEncoding(req) {
  const accept = String(req.headers['accept-encoding'] || '');
  if (/\bbr\b/i.test(accept)) return 'br';
  if (/\bgzip\b/i.test(accept)) return 'gzip';
  return null;
}

function sendCompressedBuffer(req, res, statusCode, headers, rawText) {
  const buf = Buffer.isBuffer(rawText) ? rawText : Buffer.from(rawText, 'utf8');
  const encoding = pickEncoding(req);
  const outHeaders = { ...headers, Vary: 'Accept-Encoding' };
  let payload = buf;

  if (encoding === 'br' && buf.length >= 256) {
    payload = zlib.brotliCompressSync(buf, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
    });
    outHeaders['Content-Encoding'] = 'br';
  } else if (encoding === 'gzip' && buf.length >= 256) {
    payload = zlib.gzipSync(buf, { level: 6 });
    outHeaders['Content-Encoding'] = 'gzip';
  }

  outHeaders['Content-Length'] = String(payload.length);
  res.writeHead(statusCode, outHeaders);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(payload);
}

function getSeoStatus() {
  const prerendered = fs.existsSync(path.join(DIST_DIR, 'brisbane', 'index.html'));
  return {
    compression: true,
    prerendered,
    noindexStaging: process.env.NOINDEX_STAGING === 'true',
    googleVerified: Boolean((process.env.GOOGLE_SITE_VERIFICATION || '').trim()),
    bingVerified: Boolean((process.env.BING_SITE_VERIFICATION || '').trim()),
  };
}

function buildVerificationTags() {
  const tags = [];
  const gToken = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  if (gToken) {
    tags.push(`<meta name="google-site-verification" content="${escapeHtml(gToken)}" />`);
  }
  const bToken = (process.env.BING_SITE_VERIFICATION || '').trim();
  if (bToken) {
    tags.push(`<meta name="msvalidate.01" content="${escapeHtml(bToken)}" />`);
  }
  if (process.env.NOINDEX_STAGING === 'true') {
    tags.push('<meta name="robots" content="noindex, nofollow" />');
  }
  return tags.length ? `\n    ${tags.join('\n    ')}\n  ` : '';
}

function renderHtmlForRoute(pathname) {
  const slug = pathname.replace(/\/+$/, '').replace(/^\/+/, '').toLowerCase();
  const region = Object.hasOwn(REGION_SEO, slug) ? REGION_SEO[slug] : null;

  const regionPrerendered = region
    ? path.join(DIST_DIR, region.slug, 'index.html')
    : path.join(DIST_DIR, 'index.html');
  const indexPath = fs.existsSync(regionPrerendered)
    ? regionPrerendered
    : path.join(DIST_DIR, 'index.html');

  let html = fs.readFileSync(indexPath, 'utf8');
  const canonicalUrl = region ? `${SITE_URL}/${region.slug}` : `${SITE_URL}/`;

  // Rewrite ALL default origin references (canonical, og:url, og:image, twitter:image, JSON-LD)
  if (SITE_URL !== DEFAULT_SITE_ORIGIN) {
    html = html.replaceAll(DEFAULT_SITE_ORIGIN, SITE_URL);
  }

  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );

  if (region) {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(region.title)}</title>`);
    html = html.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(region.description)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(region.title)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(region.description)}" />`
    );
    html = html.replace(
      /<meta name="twitter:title" content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtml(region.title)}" />`
    );
    html = html.replace(
      /<meta name="twitter:description" content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtml(region.description)}" />`
    );
  }

  const headInject = buildVerificationTags() + buildAnalyticsSnippet();
  if (headInject) {
    html = html.replace('</head>', `${headInject}</head>`);
  }
  return html;
}

const rateHits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateHits.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateHits.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function getProviderStatus() {
  const resend = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim());
  const smtp = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  const webhook = Boolean(
    process.env.QUOTE_WEBHOOK_URL && process.env.QUOTE_WEBHOOK_URL.trim()
  );
  return { resend, smtp, webhook };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeText(value, maxLen = 400) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function generateReferenceId() {
  const now = new Date();
  const yyyy = String(now.getUTCFullYear());
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `PU2U-${yyyy}${mm}${dd}-${rand}`;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function wrapEmailLayout(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en-AU">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background:#F7F4EC;font-family:Arial,Helvetica,sans-serif;color:#14221C;">
  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5DFD2;border-radius:16px;overflow:hidden;">
    <div style="background:#0E3B2C;padding:24px 28px;border-bottom:4px solid #E8A838;">
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E8A838;font-weight:bold;">
        PUTT UP 2U • Mobile Mini Golf Hire
      </div>
      <h1 style="margin:8px 0 0 0;font-size:22px;color:#F7F4EC;">
        ${escapeHtml(title)}
      </h1>
    </div>
    <div style="padding:28px;font-size:14px;line-height:1.6;">
      ${bodyHtml}
    </div>
    <div style="background:#F7F4EC;padding:18px 28px;border-top:1px solid #E5DFD2;font-size:12px;color:#4A5D54;">
      PUTT UP 2U • Brisbane • Logan • Ipswich • Gold Coast • Sunshine Coast<br />
      <a href="mailto:hello@puttup2u.com.au" style="color:#0E3B2C;font-weight:bold;text-decoration:none;">hello@puttup2u.com.au</a> ·
      <a href="tel:0430790730" style="color:#0E3B2C;font-weight:bold;text-decoration:none;">0430 790 730</a> ·
      <a href="${escapeHtml(SITE_URL)}" style="color:#1F6E4A;text-decoration:none;">${escapeHtml(SITE_URL)}</a>
    </div>
  </div>
</body>
</html>`;
}

function buildEmails(record) {
  const rows = [
    ['Reference ID', record.referenceId],
    ['Name', record.name],
    ['Email', record.email],
    ['Phone', record.phone || 'Not supplied'],
    ['Event Date', record.eventDate],
    ['Suburb / Postcode', record.suburb],
    ['Estimated Guests', record.guests || 'TBC'],
    ['Event Type', record.eventType],
    ['Package', `${record.packageName}${record.basePrice > 0 ? ` (From $${record.basePrice.toLocaleString()})` : ' (Custom Quote)'}`],
    ['Service Level', record.serviceLevelLabel],
    ['Surface', record.surfaces.length ? record.surfaces.join(', ') : 'TBC'],
    ['Add-Ons & Options', record.extras.length ? record.extras.join(', ') : 'None'],
    ['Estimated Hire From', `$${record.estimatedSubtotal.toLocaleString()}${record.hasCustomItems ? ' + custom quoted items' : ''} (+ refundable $${BOND_AMOUNT} bond)`],
  ];
  if (record.notes) rows.push(['Notes', record.notes]);

  const rowsHtml = rows
    .map(
      ([label, val]) => `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #EFEAE0;font-weight:bold;color:#0E3B2C;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #EFEAE0;color:#14221C;vertical-align:top;">${escapeHtml(val)}</td>
      </tr>`
    )
    .join('');

  const tableHtml = `<table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #E5DFD2;border-radius:10px;overflow:hidden;margin:16px 0;">${rowsHtml}</table>`;
  const plainSummary = rows.map(([k, v]) => `• ${k}: ${v}`).join('\n');

  const adminSubject = `New Quote Request: ${record.eventDate} — ${record.suburb} (${record.referenceId})`;
  const adminHtml = wrapEmailLayout(
    `New Event Quote (${record.referenceId})`,
    `<p style="margin:0 0 12px 0;">A new quote request was submitted via <strong>${escapeHtml(SITE_URL)}</strong>.</p>
     ${tableHtml}
     <p style="margin:16px 0 0 0;font-size:12px;color:#4A5D54;">Reply directly to this email to respond to ${escapeHtml(record.name)} (${escapeHtml(record.email)}).</p>`
  );
  const adminText = `New PUTT UP 2U Quote Request (${record.referenceId})\n\n${plainSummary}`;

  const customerSubject = `We’ve received your PUTT UP 2U enquiry (${record.referenceId})`;
  const customerHtml = wrapEmailLayout(
    `Thanks, ${record.name.split(' ')[0]}!`,
    `<p style="margin:0 0 12px 0;">We’ve received your event brief for <strong>${escapeHtml(record.eventDate)}</strong> in <strong>${escapeHtml(record.suburb)}</strong>. Our team will check availability and reply with a clear, upfront quote shortly.</p>
     <p style="margin:0 0 8px 0;font-weight:bold;color:#1F6E4A;">Reference ID: ${escapeHtml(record.referenceId)}</p>
     ${tableHtml}
     <p style="margin:14px 0 0 0;font-size:12px;color:#4A5D54;">Note: Guide estimate excludes any custom-quoted items or out-of-zone travel. A refundable $${BOND_AMOUNT} security bond applies to every booking.</p>
     <p style="margin:14px 0 0 0;">Need to chat urgently? Call us on <strong>0430 790 730</strong> or reply to this email.</p>`
  );
  const customerText = `Hi ${record.name},\n\nThanks for your PUTT UP 2U enquiry! We'll check availability for ${record.eventDate} and send through a clear quote shortly.\n\nReference ID: ${record.referenceId}\n\n${plainSummary}\n\nNote: A refundable $${BOND_AMOUNT} security bond applies to every booking.\n\nCheers,\nPUTT UP 2U\nhello@puttup2u.com.au | 0430 790 730`;

  return { adminSubject, adminHtml, adminText, customerSubject, customerHtml, customerText };
}

async function sendViaResend({ to, subject, html, text, replyTo }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Resend HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
}

async function sendViaSmtp({ to, subject, html, text, replyTo }) {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  await transporter.sendMail({
    from: MAIL_FROM,
    to: Array.isArray(to) ? to.join(', ') : to,
    subject,
    html,
    text,
    ...(replyTo ? { replyTo } : {}),
  });
}

async function deliverLead(record) {
  const providers = getProviderStatus();
  const emails = buildEmails(record);
  let delivered = false;
  let deliveryMode = 'log-only';

  if (providers.resend) {
    try {
      await sendViaResend({
        to: ADMIN_NOTIFY_EMAIL,
        subject: emails.adminSubject,
        html: emails.adminHtml,
        text: emails.adminText,
        replyTo: record.email,
      });
      await sendViaResend({
        to: record.email,
        subject: emails.customerSubject,
        html: emails.customerHtml,
        text: emails.customerText,
        replyTo: ADMIN_NOTIFY_EMAIL,
      }).catch((err) => console.error('[PUTT UP 2U] Customer auto-reply failed (Resend):', err.message));
      delivered = true;
      deliveryMode = 'resend';
    } catch (err) {
      console.error('[PUTT UP 2U] Resend delivery failed:', err.message);
    }
  } else if (providers.smtp) {
    try {
      await sendViaSmtp({
        to: ADMIN_NOTIFY_EMAIL,
        subject: emails.adminSubject,
        html: emails.adminHtml,
        text: emails.adminText,
        replyTo: record.email,
      });
      await sendViaSmtp({
        to: record.email,
        subject: emails.customerSubject,
        html: emails.customerHtml,
        text: emails.customerText,
        replyTo: ADMIN_NOTIFY_EMAIL,
      }).catch((err) => console.error('[PUTT UP 2U] Customer auto-reply failed (SMTP):', err.message));
      delivered = true;
      deliveryMode = 'smtp';
    } catch (err) {
      console.error('[PUTT UP 2U] SMTP delivery failed:', err.message);
    }
  }

  if (providers.webhook) {
    try {
      const whRes = await fetch(process.env.QUOTE_WEBHOOK_URL.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (whRes.ok && !delivered) {
        delivered = true;
        deliveryMode = 'webhook';
      } else if (whRes.ok && delivered) {
        deliveryMode = `${deliveryMode}+webhook`;
      }
    } catch (err) {
      console.error('[PUTT UP 2U] Webhook delivery failed:', err.message);
    }
  }

  return { delivered, deliveryMode };
}

function appendLeadLog(record) {
  try {
    fs.appendFileSync(LEADS_LOG_PATH, JSON.stringify(record) + '\n', 'utf8');
  } catch (err) {
    console.error('[PUTT UP 2U] Lead log append skipped:', err.message);
  }
}

async function handleQuotePost(req, res) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return sendJson(res, 429, {
      ok: false,
      error: 'Too many quote requests from this connection. Please wait a few minutes or call 0430 790 730.',
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, error: 'Request payload too large.' });
    }
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
  }

  // Honeypot silent drop
  if (sanitizeText(body._website, 100)) {
    return sendJson(res, 200, {
      ok: true,
      referenceId: 'PU2U-SPAM',
      delivered: true,
      deliveryMode: 'filtered',
      estimatedSubtotal: 0,
    });
  }

  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 160);
  const phone = sanitizeText(body.phone, 40);
  const eventDate = sanitizeText(body.eventDate, 30);
  const suburb = sanitizeText(body.suburb, 120);
  const guests = sanitizeText(String(body.guests ?? ''), 20);
  const eventType = sanitizeText(body.eventType, 80) || 'Other Gathering';
  const notes = sanitizeText(body.notes, 1500);

  const fieldErrors = {};
  if (!name) fieldErrors.name = 'Please enter your name.';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }
  if (!eventDate) fieldErrors.eventDate = 'Please pick your preferred event date.';
  if (!suburb) fieldErrors.suburb = 'Please add your suburb or postcode.';

  if (Object.keys(fieldErrors).length > 0) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Please check the highlighted fields and try again.',
      fieldErrors,
    });
  }

  const packageId = Object.hasOwn(PACKAGE_PRICING, body.packageId)
    ? body.packageId
    : 'social-6';
  const pkg = PACKAGE_PRICING[packageId];

  const serviceLevel = body.serviceLevel === 'dry-hire' ? 'dry-hire' : 'full-service';
  const serviceLevelLabel =
    serviceLevel === 'dry-hire'
      ? 'DIY Dry-Hire Pickup'
      : 'Full-Service Crew (delivery, setup & pack-up)';

  const allowedSurfaces = new Set([
    'Grass',
    'Concrete / Pavers',
    'Timber Deck',
    'Low-Pile Carpet / Indoor',
  ]);
  const surfaces = Array.isArray(body.surfaces)
    ? body.surfaces.filter((s) => typeof s === 'string' && allowedSurfaces.has(s))
    : [];

  const overnight = Boolean(body.overnight);
  const suddenDeath = Boolean(body.suddenDeath);
  const indoorFoam = Boolean(body.indoorFoam);
  const backyardGames = Boolean(body.backyardGames);
  const brandedPlay = Boolean(body.brandedPlay);
  const multiDay = Boolean(body.multiDay);

  const estimatedSubtotal =
    pkg.price + (overnight ? OVERNIGHT_PRICE : 0) + (suddenDeath ? SUDDEN_DEATH_PRICE : 0);

  const extras = [];
  if (overnight) extras.push(`Keep It Overnight (+$${OVERNIGHT_PRICE})`);
  if (suddenDeath) extras.push(`Sudden-Death Finale Hole (+$${SUDDEN_DEATH_PRICE})`);
  if (indoorFoam) extras.push('Indoor Foam Balls (No Charge)');
  if (backyardGames && packageId !== 'games-solo') extras.push('Backyard Game Add-Ons');
  if (brandedPlay) extras.push('Branded Play (logo / hashtag / crest)');
  if (multiDay) extras.push('Extended / Multi-Day Rate');

  const hasCustomItems =
    packageId === 'games-solo' ||
    backyardGames ||
    brandedPlay ||
    multiDay ||
    serviceLevel === 'dry-hire';

  const referenceId = generateReferenceId();
  const record = {
    referenceId,
    submittedAt: new Date().toISOString(),
    name,
    email,
    phone,
    eventDate,
    suburb,
    guests,
    eventType,
    packageId,
    packageName: pkg.name,
    basePrice: pkg.price,
    serviceLevel,
    serviceLevelLabel,
    surfaces,
    extras,
    estimatedSubtotal,
    hasCustomItems,
    bondAmount: BOND_AMOUNT,
    notes,
  };

  appendLeadLog(record);
  console.log(`[PUTT UP 2U] Quote recorded: ${referenceId} (${eventDate}, ${suburb})`);

  const { delivered, deliveryMode } = await deliverLead(record);

  return sendJson(res, 200, {
    ok: true,
    referenceId,
    delivered,
    deliveryMode,
    estimatedSubtotal,
  });
}

function serveStatic(req, res, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  const normalized = path.normalize(decodedPath).replace(/^(\.\.(\/|\\|$))+/, '');
  let targetPath = path.join(DIST_DIR, normalized);

  if (!targetPath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(targetPath, 'index.html');
  }

  if (!fs.existsSync(targetPath)) {
    if (decodedPath.startsWith('/api/')) {
      return sendJson(res, 404, { ok: false, error: 'Not found' });
    }
    targetPath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const isImmutable =
    decodedPath.startsWith('/assets/') || decodedPath.startsWith('/images/');

  const headers = {
    'Content-Type': contentType,
    'Cache-Control': isImmutable
      ? 'public, max-age=2592000, immutable'
      : ext === '.html'
        ? 'no-cache'
        : 'public, max-age=3600',
  };

  if (ext === '.html') {
    const html = renderHtmlForRoute(decodedPath);
    return sendCompressedBuffer(
      req,
      res,
      200,
      {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
      html
    );
  }

  if (COMPRESSIBLE_EXTS.has(ext) && req.method !== 'HEAD') {
    const encoding = pickEncoding(req);
    const stream = fs.createReadStream(targetPath);
    if (encoding === 'br') {
      res.writeHead(200, { ...headers, 'Content-Encoding': 'br', Vary: 'Accept-Encoding' });
      stream.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } })).pipe(res);
      return;
    }
    if (encoding === 'gzip') {
      res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
      stream.pipe(zlib.createGzip({ level: 6 })).pipe(res);
      return;
    }
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(targetPath).pipe(res);
}

const server = http.createServer((req, res) => {
  // Permanent 301 redirect from www.* -> canonical non-www SITE_URL
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (rawHost.startsWith('www.') && !SITE_URL.includes('://www.')) {
    res.writeHead(301, { Location: `${SITE_URL}${req.url || '/'}` });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/robots.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
    const txt = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
    return sendCompressedBuffer(
      req,
      res,
      200,
      { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      txt
    );
  }

  if (url.pathname === '/sitemap.xml' && (req.method === 'GET' || req.method === 'HEAD')) {
    const urls = [
      { loc: `${SITE_URL}/`, priority: '1.0' },
      ...Object.keys(REGION_SEO).map((slug) => ({ loc: `${SITE_URL}/${slug}`, priority: slug === 'logan' || slug === 'ipswich' ? '0.8' : '0.9' })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>\n`;
    return sendCompressedBuffer(
      req,
      res,
      200,
      { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      xml
    );
  }

  if (url.pathname === '/api/health' && (req.method === 'GET' || req.method === 'HEAD')) {
    const providers = getProviderStatus();
    const analytics = getAnalyticsStatus();
    const seo = getSeoStatus();
    const mailConfigured = providers.resend || providers.smtp || providers.webhook;
    return sendJson(res, 200, { ok: true, mailConfigured, providers, analytics, seo });
  }

  if (url.pathname === '/api/quote' && req.method === 'POST') {
    handleQuotePost(req, res).catch((err) => {
      console.error('[PUTT UP 2U] Unhandled quote error:', err);
      sendJson(res, 500, {
        ok: false,
        error: 'Something went wrong while saving your brief. Please try again or call 0430 790 730.',
      });
    });
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    return sendJson(res, 404, { ok: false, error: 'Endpoint not found' });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    res.end('Method Not Allowed');
    return;
  }

  serveStatic(req, res, url.pathname);
});

server.listen(PORT, '0.0.0.0', () => {
  const providers = getProviderStatus();
  console.log(
    `[PUTT UP 2U] Server listening on http://0.0.0.0:${PORT} (resend=${providers.resend}, smtp=${providers.smtp}, webhook=${providers.webhook})`
  );
});
