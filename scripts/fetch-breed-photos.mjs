#!/usr/bin/env node
/**
 * Fetches open-licensed, unwatermarked dog breed photos from Wikimedia Commons,
 * scores candidates to favour clean standing/portrait shots over action shots,
 * resizes to 640×480 WebP using sharp, and emits:
 *   - public/images/breeds/{slug}.webp
 *   - src/data/breedPhotos.ts
 *   - scratch/breed-photo-review.html (visual QA contact sheet)
 *
 * Usage:
 *   node scripts/fetch-breed-photos.mjs                     # fetch missing only
 *   node scripts/fetch-breed-photos.mjs --only=slug1,slug2  # subset
 *   node scripts/fetch-breed-photos.mjs --force             # re-fetch existing
 *   node scripts/fetch-breed-photos.mjs --limit=12          # pilot cap
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { build as esbuild } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public/images/breeds');
const MANIFEST_PATH = path.join(ROOT, 'src/data/breedPhotos.ts');
const OVERRIDES_PATH = path.join(ROOT, 'scripts/breed-photo-overrides.json');
const QA_PATH = path.join(ROOT, 'scratch/breed-photo-review.html');
const CACHE_JSON = path.join(ROOT, 'scripts/.breed-photos-manifest.json');

const TARGET_W = 640;
const TARGET_H = 480;
const API_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT =
  'GoldStandardDogTrainingBreedPhotos/1.0 (https://goldstandarddogtraining.nz; contact@goldstandarddogtraining.nz)';

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const DRY_RUN = args.includes('--dry-run');
const ONLY_ARG = args.find((a) => a.startsWith('--only='))?.slice(7);
const ONLY_SET = ONLY_ARG ? new Set(ONLY_ARG.split(',').map((s) => s.trim()).filter(Boolean)) : null;
const LIMIT_ARG = args.find((a) => a.startsWith('--limit='))?.slice(8);
const LIMIT = LIMIT_ARG ? Number(LIMIT_ARG) : Infinity;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function stripHtml(str = '') {
  return String(str).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isAllowedLicense(meta) {
  const short = stripHtml(meta?.LicenseShortName?.value || '').toLowerCase();
  const usage = stripHtml(meta?.UsageTerms?.value || '').toLowerCase();
  const combined = `${short} ${usage}`;
  if (!combined.trim()) return false;
  if (/fair use|non-commercial|nc-|nd-|no derivatives|all rights reserved|copyrighted/.test(combined)) {
    return false;
  }
  return /public domain|pd-|cc0|cc-by|cc by|creative commons|attribution|share alike|gfdl/.test(
    combined
  );
}

const BAD_WORDS = [
  'agility',
  'jumping',
  'jump',
  'running',
  'run',
  'sprint',
  'flying',
  'frisbee',
  'disc',
  'catch',
  'fetch',
  'swimming',
  'swim',
  'sleeping',
  'sleep',
  'yawn',
  'licking',
  'tongue out',
  'cartoon',
  'drawing',
  'illustration',
  'painting',
  'engraving',
  'sketch',
  'logo',
  'icon',
  'silhouette',
  'skeleton',
  'skull',
  'xray',
  'x-ray',
  'statue',
  'sculpture',
  'grave',
  'memorial',
  'plush',
  'stuffed',
  'toy ',
  'stamp',
  'coin',
  'flag',
  'coat of arms',
  'collage',
  'montage',
  'chart',
  'diagram',
  'map',
  'poster',
  'book',
  'sign ',
  'puppy',
  'puppies',
  'pup ',
  'litter',
  'neonate',
  'newborn',
  'dressed',
  'costume',
  'sweater',
  'jacket',
  'vest',
  'harness',
  'cone',
  'dysplasia',
  'gait',
  'disease',
  'syndrome',
  'injury',
  'defect',
  'arthritis',
  'cancer',
  'tumor',
  'radiograph',
  'ultrasound',
  'anatomy',
  'veterinary',
  'surgery',
  'wound',
  'bite',
  'attack',
  'fight',
  'mating',
  'poop',
  'feces',
  'blurry',
  'group of',
  'pack of',
  'dogs playing',
  'playing',
];

const GOOD_WORDS = [
  'standing',
  'stacked',
  'stack',
  'side view',
  'profile',
  'conformation',
  'portrait',
  'adult',
  'male',
  'female',
  'show',
  'ch ',
  'champion',
  'headshot',
  'full body',
  'side',
  'dog',
];

function scoreCandidate(page, breedName, isWorkingLine) {
  const info = page?.imageinfo?.[0];
  if (!info) return -9999;
  const mime = info.mime || '';
  if (mime !== 'image/jpeg' && mime !== 'image/png') return -9999;
  if (!info.url || !info.thumburl) return -9999;
  const w = info.width || 0;
  const h = info.height || 0;
  if (w < 500 || h < 360) return -9999;
  const aspect = w / h;
  if (aspect < 0.72 || aspect > 2.1) return -9999;
  if (!isAllowedLicense(info.extmetadata)) return -9999;

  const title = (page.title || '').toLowerCase();
  const desc = stripHtml(info.extmetadata?.ImageDescription?.value || '').toLowerCase();
  const text = `${title} ${desc}`;

  // Reject outright bad media types / drawings / diagrams / medical shots
  if (/\.(svg|gif|pdf|tif|tiff|webp)$/i.test(title)) return -9999;
  for (const bad of BAD_WORDS) {
    if (text.includes(bad)) {
      if (['cartoon', 'drawing', 'illustration', 'painting', 'engraving', 'sketch', 'logo', 'silhouette', 'skeleton', 'skull', 'statue', 'stamp', 'collage', 'montage', 'diagram', 'map', 'dysplasia', 'disease', 'syndrome', 'radiograph', 'ultrasound', 'anatomy', 'surgery', 'wound'].some((k) => bad.startsWith(k))) {
        return -9999;
      }
    }
  }

  let score = 0;

  // Aspect ratio strongly favours clean landscape 4:3–3:2 framing
  const distFrom43 = Math.abs(aspect - 4 / 3);
  score += Math.max(0, 28 - distFrom43 * 36);
  if (aspect >= 1.15 && aspect <= 1.65) score += 10;
  if (aspect < 1.0) score -= 8;

  // Resolution bonus (prefer sharp originals without huge wasted files)
  if (w >= 900 && h >= 650) score += 10;
  else if (w >= 700) score += 5;

  // Breed name match bonus (allow 5-char prefix match for Doberman/Dobermann etc.)
  const cleanTokens = breedName
    .toLowerCase()
    .replace(/[()/,–-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !['the', 'dog', 'type', 'show', 'field', 'working'].includes(t));
  let matchedTokens = 0;
  for (const tok of cleanTokens) {
    const stem = tok.length >= 6 ? tok.slice(0, 5) : tok;
    if (title.includes(tok) || title.includes(stem)) {
      score += 12;
      matchedTokens++;
    } else if (desc.includes(tok) || desc.includes(stem)) {
      score += 5;
      matchedTokens++;
    }
  }
  if (cleanTokens.length > 0 && matchedTokens === 0) return -9999;

  for (const good of GOOD_WORDS) {
    if (title.includes(good)) score += 6;
    else if (desc.includes(good)) score += 2;
  }

  for (const bad of BAD_WORDS) {
    if (title.includes(bad)) score -= 24;
    else if (desc.includes(bad)) score -= 12;
  }

  if (isWorkingLine && /field|working|hunt|trial/.test(text)) score += 10;
  if (!isWorkingLine && /show|conformation|standing|champion/.test(text)) score += 6;

  // Bonus for clean Wikimedia JPEG photos
  if (mime === 'image/jpeg') score += 4;
  return score;
}

async function fetchJsonWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      });
      if (res.status === 429 || res.status >= 500) {
        await sleep(1200 * (i + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await sleep(800 * (i + 1));
    }
  }
  return null;
}

async function searchCommons(query) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '25',
    gsrsearch: `${query} filetype:bitmap`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '960',
    format: 'json',
  });
  const json = await fetchJsonWithRetry(`${API_URL}?${params.toString()}`);
  const pages = json?.query?.pages ? Object.values(json.query.pages) : [];
  return pages;
}

function buildSearchQueries(breedName, overrideQuery) {
  const queries = [];
  if (overrideQuery) queries.push(overrideQuery);
  const cleaned = breedName
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s*x\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const baseNoLine = cleaned
    .replace(/\b(show|field|working|english|american|french)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  queries.push(`${cleaned} dog standing`);
  queries.push(`${cleaned} dog`);
  if (baseNoLine && baseNoLine !== cleaned) {
    queries.push(`${baseNoLine} dog standing`);
    queries.push(`${baseNoLine} dog`);
  }
  return [...new Set(queries)];
}

async function loadProfiles() {
  const tmpOut = path.join(os.tmpdir(), 'gsdt-profiles-bundle.mjs');
  await esbuild({
    entryPoints: [path.join(ROOT, 'src/data/dogIntelligence.ts')],
    outfile: tmpOut,
    bundle: true,
    platform: 'node',
    format: 'esm',
    logLevel: 'silent',
  });
  const mod = await import(`${pathToFileURL(tmpOut).href}?t=${Date.now()}`);
  return mod.dogIntelligenceProfiles;
}

function writeManifestTs(manifestObj) {
  const entries = Object.entries(manifestObj).sort(([a], [b]) => a.localeCompare(b));
  const lines = [
    '/* Auto-generated by scripts/fetch-breed-photos.mjs — do not edit by hand. */',
    '',
    'export interface BreedPhotoMeta {',
    '  src: string;',
    '  alt: string;',
    '  width: number;',
    '  height: number;',
    '  author: string;',
    '  license: string;',
    '  licenseUrl?: string;',
    '  sourceUrl: string;',
    '  title: string;',
    '}',
    '',
    'export const BREED_PHOTOS: Record<string, BreedPhotoMeta> = {',
  ];
  for (const [slug, meta] of entries) {
    lines.push(`  ${JSON.stringify(slug)}: ${JSON.stringify(meta)},`);
  }
  lines.push('};', '', 'export function getBreedPhoto(slug: string): BreedPhotoMeta | undefined {', '  return BREED_PHOTOS[slug];', '}', '');
  fs.writeFileSync(MANIFEST_PATH, lines.join('\n'), 'utf8');
}

function writeQaHtml(profiles, manifestObj) {
  fs.mkdirSync(path.dirname(QA_PATH), { recursive: true });
  const cards = profiles
    .map((p) => {
      const m = manifestObj[p.slug];
      if (!m) {
        return `<div class="card missing"><strong>${p.breed}</strong><small>${p.slug}</small><div class="miss">NO PHOTO</div></div>`;
      }
      return `<div class="card">
        <img src="../public${m.src}" alt="${m.alt}" loading="lazy" />
        <div class="meta">
          <strong>${p.breed}</strong>
          <small>${p.slug}</small>
          <small class="lic">${m.license} · ${m.author}</small>
          <a href="${m.sourceUrl}" target="_blank" rel="noreferrer">Commons source ↗</a>
        </div>
      </div>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Breed Photo QA Contact Sheet (${Object.keys(manifestObj).length}/${profiles.length})</title>
<style>
  body { font-family: system-ui, sans-serif; background: #f6f4ee; color: #1c241c; margin: 18px; }
  h1 { color: #2d4a2d; margin: 0 0 12px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
  .card { background: #fff; border: 1px solid #d7d2c6; border-radius: 10px; overflow: hidden; }
  .card.missing { border-color: #b91c1c; padding: 12px; background: #fef2f2; }
  .card img { width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; background: #ebe7dc; }
  .meta { padding: 8px 10px; display: flex; flex-direction: column; gap: 3px; font-size: 12px; }
  .meta strong { color: #2d4a2d; }
  .meta small { color: #5b6258; word-break: break-word; }
  .meta a { color: #2d4a2d; font-weight: 600; text-decoration: none; margin-top: 2px; }
  .miss { margin-top: 8px; color: #b91c1c; font-weight: 700; }
</style>
</head>
<body>
  <h1>Breed Photo QA — ${Object.keys(manifestObj).length} / ${profiles.length} matched</h1>
  <div class="grid">${cards}</div>
</body>
</html>`;
  fs.writeFileSync(QA_PATH, html, 'utf8');
}

async function downloadAndSaveWebp(imageUrl, destPath) {
  const res = await fetch(imageUrl, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Image download HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf)
    .rotate()
    .resize(TARGET_W, TARGET_H, { fit: 'cover', position: 'attention' })
    .webp({ quality: 78, effort: 4 })
    .toFile(destPath);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const profiles = await loadProfiles();
  const overrides = fs.existsSync(OVERRIDES_PATH)
    ? JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'))
    : {};
  const manifestObj = fs.existsSync(CACHE_JSON)
    ? JSON.parse(fs.readFileSync(CACHE_JSON, 'utf8'))
    : {};

  const targets = profiles.filter((p) => (ONLY_SET ? ONLY_SET.has(p.slug) : true));
  let processed = 0;
  let fetched = 0;
  let skipped = 0;
  let failed = 0;

  console.log(`Loaded ${profiles.length} breeds; targeting ${targets.length} (limit=${LIMIT}, force=${FORCE})`);

  const usedTitles = new Set(
    Object.values(manifestObj)
      .map((m) => m?.title)
      .filter(Boolean)
  );

  for (const p of targets) {
    if (processed >= LIMIT) break;
    const destPath = path.join(OUT_DIR, `${p.slug}.webp`);
    if (!FORCE && fs.existsSync(destPath) && manifestObj[p.slug]) {
      skipped++;
      continue;
    }
    processed++;

    const ov = overrides[p.slug] || {};
    const isWorkingLine = /\b(field|working)\b/i.test(p.breed);
    const queries = buildSearchQueries(p.breed, ov.query);
    let winner = null;
    let bestScore = -9999;
    const usedUrls = new Set();

    for (const q of queries) {
      try {
        const pages = await searchCommons(q);
        await sleep(140);
        for (const page of pages) {
          const info = page?.imageinfo?.[0];
          const urlKey = info?.thumburl || info?.url;
          if (!urlKey || usedUrls.has(urlKey)) continue;
          let sc = scoreCandidate(page, p.breed, isWorkingLine);
          if (sc > -9000 && usedTitles.has(page.title)) sc -= 35;
          if (sc > bestScore) {
            bestScore = sc;
            winner = page;
          }
        }
        // Good enough standing/portrait shot found on primary query
        if (bestScore >= 46) break;
      } catch (err) {
        console.warn(`  [warn] query "${q}" failed for ${p.slug}: ${err.message}`);
      }
    }

    if (!winner || bestScore < 0) {
      console.log(`[MISS] ${p.slug} (${p.breed}) — bestScore=${bestScore}`);
      failed++;
      continue;
    }

    const info = winner.imageinfo[0];
    const dlUrl = info.thumburl || info.url;
    const meta = info.extmetadata || {};
    const author = stripHtml(meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons').slice(0, 80);
    const license = stripHtml(meta.LicenseShortName?.value || 'CC');
    const licenseUrl = stripHtml(meta.LicenseUrl?.value || '') || undefined;
    const sourceUrl = info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(winner.title)}`;

    if (DRY_RUN) {
      console.log(`[DRY]  ${p.slug} => ${winner.title} (score=${bestScore.toFixed(1)}, ${license})`);
      fetched++;
      continue;
    }

    try {
      await downloadAndSaveWebp(dlUrl, destPath);
      manifestObj[p.slug] = {
        src: `/images/breeds/${p.slug}.webp`,
        alt: `${p.breed} standing portrait`,
        width: TARGET_W,
        height: TARGET_H,
        author,
        license,
        ...(licenseUrl ? { licenseUrl } : {}),
        sourceUrl,
        title: winner.title,
      };
      usedTitles.add(winner.title);
      fetched++;
      console.log(`[OK ${fetched}] ${p.slug} => ${winner.title} (score=${bestScore.toFixed(1)}, ${license})`);
      // Persist periodically so interruptions are safe
      if (fetched % 10 === 0) {
        fs.writeFileSync(CACHE_JSON, JSON.stringify(manifestObj, null, 2), 'utf8');
        writeManifestTs(manifestObj);
      }
    } catch (err) {
      console.warn(`[ERR]  ${p.slug}: ${err.message}`);
      failed++;
    }
  }

  fs.writeFileSync(CACHE_JSON, JSON.stringify(manifestObj, null, 2), 'utf8');
  writeManifestTs(manifestObj);
  writeQaHtml(profiles, manifestObj);

  console.log(`\nDone! fetched=${fetched}, skipped=${skipped}, failed=${failed}, totalManifest=${Object.keys(manifestObj).length}/${profiles.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
