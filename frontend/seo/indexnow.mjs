// Tells Bing, Yandex, Seznam and Naver which pages exist (https://www.indexnow.org).
// Google does not take part. Run after a deploy that changed pages:
//   npm run indexnow
// The key is public by design: it only proves that we can put a file on the site.
const HOST = 'breatheonline.app';
const KEY = '0fc49b0942802100fc1a2b127c151bde';
const keyLocation = `https://${HOST}/${KEY}.txt`;

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.text();
};

// A wrong key file means the deploy is not live yet, or the rewrite served HTML.
if ((await get(keyLocation)).trim() !== KEY) {
  throw new Error(`${keyLocation} does not hold the key, is the deploy live?`);
}

const urlList = [...(await get(`https://${HOST}/sitemap.xml`)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('The sitemap has no addresses');

let failed = false;
for (const engine of ['api.indexnow.org', 'www.bing.com', 'yandex.com']) {
  const res = await fetch(`https://${engine}/indexnow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList }),
  });
  console.log(`${engine}: ${res.status} for ${urlList.length} pages ${(await res.text()).slice(0, 200)}`);
  failed ||= !res.ok;
}
if (failed) process.exitCode = 1;
