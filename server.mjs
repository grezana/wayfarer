import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 8080;
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function getRuntimeFirebaseOverrides() {
  const explicitDbId = process.env.FIREBASE_FIRESTORE_DATABASE_ID;
  const viteDbId =
    process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID &&
    process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID.trim() !== '(default)'
      ? process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID
      : undefined;

  const mapping = {
    projectId: process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID,
    appId: process.env.FIREBASE_APP_ID || process.env.VITE_FIREBASE_APP_ID,
    apiKey: process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || process.env.VITE_FIREBASE_AUTH_DOMAIN,
    firestoreDatabaseId: explicitDbId || viteDbId,
    storageBucket:
      process.env.FIREBASE_STORAGE_BUCKET || process.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId:
      process.env.FIREBASE_MESSAGING_SENDER_ID ||
      process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    measurementId:
      process.env.FIREBASE_MEASUREMENT_ID || process.env.VITE_FIREBASE_MEASUREMENT_ID,
  };

  const result = {};
  for (const [key, value] of Object.entries(mapping)) {
    if (typeof value === 'string' && value.trim().length > 0) {
      const trimmed = value.trim();
      if (key === 'measurementId' && trimmed === '(default)') continue;
      result[key] = trimmed;
    }
  }
  return Object.keys(result).length > 0 ? result : null;
}

function readCleanEnvValue(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  if (!trimmed || trimmed === '(default)') return null;
  return trimmed;
}

function getRuntimeMapsApiKey() {
  return (
    readCleanEnvValue(process.env.GOOGLE_MAPS_API_KEY) ||
    readCleanEnvValue(process.env.VITE_GOOGLE_MAPS_API_KEY) ||
    readCleanEnvValue(process.env.MAPS_API_KEY) ||
    null
  );
}

function loadIndexHtml() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  const overrides = getRuntimeFirebaseOverrides();
  const mapsApiKey = getRuntimeMapsApiKey();
  const scripts = [];
  if (overrides) {
    const serialized = JSON.stringify(overrides).replace(/</g, '\\u003c');
    scripts.push(`<script>window.__WAYFARER_FIREBASE_CONFIG__=${serialized};</script>`);
  }
  if (mapsApiKey) {
    const serializedKey = JSON.stringify(mapsApiKey).replace(/</g, '\\u003c');
    scripts.push(`<script>window.__WAYFARER_MAPS_API_KEY__=${serializedKey};</script>`);
  }
  if (scripts.length > 0) {
    html = html.replace('</head>', `  ${scripts.join('\n  ')}\n  </head>`);
  }
  return Buffer.from(html, 'utf8');
}

let cachedIndexHtml = null;

function getIndexHtmlBuffer() {
  if (!cachedIndexHtml) {
    cachedIndexHtml = loadIndexHtml();
  }
  return cachedIndexHtml;
}

function getCacheControl(relPath) {
  if (relPath.startsWith('assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (
    relPath === 'index.html' ||
    relPath === 'sw.js' ||
    relPath === 'registerSW.js' ||
    relPath === 'manifest.webmanifest'
  ) {
    return 'no-cache';
  }
  if (relPath === '.well-known/assetlinks.json') {
    // Keep Digital Asset Links fresh when updating signing fingerprints
    return 'public, max-age=300';
  }
  return 'public, max-age=3600';
}

const server = http.createServer((req, res) => {
  if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  let pathname = '/';
  try {
    // Prevent protocol-relative paths like //?source=pwa from failing new URL() with 400 Bad Request
    const normalizedUrl = req.url.replace(/^\/+/, '/');
    pathname = decodeURIComponent(new URL(normalizedUrl, 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end('{"ok":true}');
    }
    return;
  }

  if (pathname === '/runtime-config.json') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(
        JSON.stringify({
          firebaseConfig: getRuntimeFirebaseOverrides(),
          mapsApiKey: getRuntimeMapsApiKey(),
        })
      );
    }
    return;
  }

  const trimmed = pathname.replace(/^\/+/, '');
  const candidate = trimmed === '' ? 'index.html' : trimmed;
  const resolved = path.resolve(DIST_DIR, candidate);

  if (!resolved.startsWith(DIST_DIR + path.sep) && resolved !== DIST_DIR) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  if (
    candidate !== 'index.html' &&
    fs.existsSync(resolved) &&
    fs.statSync(resolved).isFile()
  ) {
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const relPath = path.relative(DIST_DIR, resolved).replace(/\\/g, '/');

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': getCacheControl(relPath),
      'X-Content-Type-Options': 'nosniff',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    fs.createReadStream(resolved).pipe(res);
    return;
  }

  // If the request explicitly looks like a missing static asset with an extension, return 404
  if (path.extname(candidate) && candidate !== 'index.html') {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  try {
    const htmlBuffer = getIndexHtmlBuffer();
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      'X-Content-Type-Options': 'nosniff',
    });

    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(htmlBuffer);
    }
  } catch (err) {
    console.error('Failed to serve dist/index.html:', err);
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Application build missing. Run npm run build first.');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Wayfarer production server listening on http://${HOST}:${PORT}`);
});
