/**
 * Checks the finished site in dist/: every internal link, anchor and asset resolves,
 * every image has alternative text, and nothing private or stray would be deployed.
 *
 *   npm run validate:build
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { site } from '../src/config/site';
import { listFiles } from './images/library';

const DIST = path.resolve(import.meta.dirname, '../dist');
const PUBLISHABLE = new Set(
  ['html', 'css', 'js', 'xml', 'txt', 'webp', 'jpg', 'png', 'svg', 'ico', 'woff2', 'mp4'].map(
    (extension) => `.${extension}`,
  ),
);
const REQUIRED = ['CNAME', 'robots.txt', 'sitemap-index.xml', '404.html', 'index.html'];

const problems: string[] = [];
const files = (await listFiles(DIST)).map((file) => path.relative(DIST, file));
const published = new Set(files);

for (const file of REQUIRED) if (!published.has(file)) problems.push(`missing ${file}`);
for (const file of files) {
  if (file !== 'CNAME' && !PUBLISHABLE.has(path.extname(file))) problems.push(`unexpected ${file}`);
}
const domain = (await readFile(path.join(DIST, 'CNAME'), 'utf8')).trim();
if (domain !== new URL(site.url).hostname) problems.push(`CNAME is "${domain}"`);

const pages = new Map<string, string>();
for (const file of files.filter((name) => name.endsWith('.html'))) {
  pages.set(file, await readFile(path.join(DIST, file), 'utf8'));
}

/** `/about/` -> `about/index.html` */
const fileFor = (pathname: string) => {
  const relative = decodeURIComponent(pathname).slice(1);
  return relative === '' || relative.endsWith('/') ? `${relative}index.html` : relative;
};

let checked = 0;
function checkReference(page: string, reference: string) {
  const base = new URL(page.replace(/index\.html$/, ''), `${site.url}/`);
  const url = new URL(reference, base);
  if (url.origin !== site.url) return;
  checked += 1;
  const target = fileFor(url.pathname);
  if (!published.has(target)) problems.push(`${page}: broken reference ${reference}`);
  const html = pages.get(target);
  const name = url.hash.slice(1);
  // A hash names an element, or a filter to open with (src/scripts/filter.ts).
  const isFilter = () =>
    html!.includes('data-filter-target') &&
    new RegExp(`<button[^>]* value="${name}"`, 'i').test(html!);
  if (name && html && !html.includes(`id="${name}"`) && !isFilter()) {
    problems.push(`${page}: no element for ${reference}`);
  }
}

const decode = (value: string) => value.replaceAll('&amp;', '&').replaceAll('&#38;', '&');
for (const [page, html] of pages) {
  for (const [, value] of html.matchAll(
    /\s(?:(?:href|src)="(?=[/#])|(?:href|src|content)="(?=https:))([^"]*)"/g,
  )) {
    checkReference(page, decode(value!));
  }
  for (const [, value] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const candidate of value!.split(','))
      checkReference(page, candidate.trim().split(' ')[0]!);
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt(=|\s|>)/.test(tag))
      problems.push(`${page}: image without alt: ${tag.slice(0, 90)}`);
  }
}
for (const file of files.filter((name) => name.endsWith('.css'))) {
  const css = await readFile(path.join(DIST, file), 'utf8');
  for (const [, , value] of css.matchAll(/url\((["']?)([^"')]+)\1\)/g)) {
    if (!value!.startsWith('data:')) checkReference(file, value!);
  }
}

if (problems.length > 0) {
  console.error(`${problems.length} build problem(s):\n${[...new Set(problems)].join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`${pages.size} pages, ${files.length} files and ${checked} references are valid.`);
}
