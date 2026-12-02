import { mkdir, writeFile } from 'node:fs/promises';
const url = 'https://petrowwwy-dev.github.io/landing-nothing/';
const folder = 'docs/verification';
await mkdir(folder, { recursive: true });
const results = {};
async function check(name, endpoint) {
  try {
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(150000),
      headers: { 'User-Agent': 'Nothing-Lab-Verification/1.0' },
    });
    const raw = await response.text();
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      body = { error: raw.slice(0, 1000) };
    }
    await writeFile(
      folder + '/' + name + '.json',
      JSON.stringify(body, null, 2) + '\n',
    );
    results[name] = {
      status: response.status,
      ...(name === 'w3c'
        ? {
            errors: body.messages?.filter((m) => m.type === 'error').length,
            warnings: body.messages?.filter((m) => m.type === 'info').length,
          }
        : {
            scores: Object.fromEntries(
              Object.entries(body.lighthouseResult?.categories || {}).map(
                ([k, v]) => [k, Math.round(v.score * 100)],
              ),
            ),
            error: body.error?.message || body.error,
          }),
    };
  } catch (e) {
    results[name] = { error: String(e) };
  }
}
await Promise.all([
  check(
    'w3c',
    'https://validator.w3.org/nu/?out=json&doc=' + encodeURIComponent(url),
  ),
  ...['mobile', 'desktop'].map((strategy) =>
    check(
      'psi-' + strategy,
      'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=' +
        encodeURIComponent(url) +
        '&strategy=' +
        strategy +
        '&category=performance&category=accessibility&category=best-practices&category=seo',
    ),
  ),
]);
await writeFile(
  folder + '/online-summary.json',
  JSON.stringify({ url, results }, null, 2) + '\n',
);
console.log('ONLINE_AUDIT', JSON.stringify(results));
