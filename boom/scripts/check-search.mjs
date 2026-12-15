import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../.next/server/app/' + path, import.meta.url), 'utf8');
const host = 'https://www.iplauction.fun';
const urls = [...read('sitemap.xml.body').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap entries');
for (const path of ['', '/ipl-auction-with-friends', '/ipl-auction-rules', '/ipl-team-builder', '/ipl-auction-purse-calculator', '/auction-insights', '/faq', '/about']) {
  assert.ok(urls.includes(host + path), 'Missing page ' + path);
}
for (const url of urls) {
  const { origin, pathname, search } = new URL(url);
  assert.equal(origin, host);
  assert.equal(search, '');
  assert.doesNotMatch(pathname, /^\/(room|join|lobby|auction|auction-room|results)(\/|$)/);
  const html = read((pathname === '/' ? 'index' : pathname.slice(1)) + '.html');
  assert.ok(html.includes(`rel="canonical" href="${url}"`), url);
  assert.match(html, /name="robots" content="index, follow"/, url);
}
console.log(`Checked ${urls.length} unique, indexable canonical URLs.`);
