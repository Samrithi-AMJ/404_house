import http from 'node:http';

const BASE_URL = (process.argv[2] || 'http://localhost:8788').replace(/\/+$/, '');
let FAILED = false;

function fetchUrl(urlPath) {
  return new Promise((resolve) => {
    const fullUrl = new URL(urlPath, BASE_URL);
    http.get(fullUrl, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
      });
    }).on('error', (err) => {
      resolve({ statusCode: 0, headers: {}, body: '', error: err.message });
    });
  });
}

async function run() {
  console.log('=============================================');
  console.log('The Bolt House - 404 & Health Check (Node)');
  console.log(`Target Base URL: ${BASE_URL}`);
  console.log('=============================================\n');

  console.log('1. Checking Route HTTP Status Codes...');
  const routes = [
    { path: '/', expected: 200 },
    { path: '/about/', expected: 200 },
    { path: '/ghost', expected: 404 },
    { path: '/deep/lost/page', expected: 404 },
    { path: '/a/b/c/d/e', expected: 404 },
    { path: '/weird%20path', expected: 404 },
    { path: '/ghost/', expected: 404 }
  ];

  for (const r of routes) {
    const res = await fetchUrl(r.path);
    if (res.statusCode === r.expected) {
      console.log(`  [PASS] ${r.path} returned HTTP ${res.statusCode} (expected ${r.expected})`);
    } else {
      console.log(`  [FAIL] ${r.path} returned HTTP ${res.statusCode} (expected ${r.expected})`);
      FAILED = true;
    }
  }

  console.log('\n2. Checking 404 Page Content & Escape Link...');
  const res404 = await fetchUrl('/ghost');
  if (res404.body.includes('href="/"')) {
    console.log('  [PASS] 404 page contains valid Home escape link href="/"');
  } else {
    console.log('  [FAIL] 404 page missing Home escape link href="/"');
    FAILED = true;
  }

  if (res404.body.includes('404')) {
    console.log('  [PASS] 404 page contains visible \'404\' indicator');
  } else {
    console.log('  [FAIL] 404 page missing \'404\' indicator');
    FAILED = true;
  }

  console.log('\n3. Checking Linked Assets on 404.html...');
  const assetRegex = /(?:href|src)="(\/[^"]+\.(?:css|js))"/g;
  const assets = new Set();
  let match;
  while ((match = assetRegex.exec(res404.body)) !== null) {
    assets.add(match[1]);
  }

  if (assets.size === 0) {
    console.log('  [WARN] No external .css or .js links detected on 404 page.');
  } else {
    for (const asset of assets) {
      const assetRes = await fetchUrl(asset);
      if (assetRes.statusCode === 200) {
        console.log(`  [PASS] Asset ${asset} returned HTTP 200`);
      } else {
        console.log(`  [FAIL] Asset ${asset} returned HTTP ${assetRes.statusCode} (expected 200)`);
        FAILED = true;
      }
    }
  }

  console.log('\n4. Checking Attribution & Title Constraints...');
  const resIndex = await fetchUrl('/');

  if (res404.body.includes('haX.baby')) {
    console.log('  [PASS] 404.html contains haX.baby event credit');
  } else {
    console.log('  [FAIL] 404.html missing haX.baby event credit');
    FAILED = true;
  }

  if (resIndex.body.includes('haX.baby')) {
    console.log('  [PASS] index.html contains haX.baby event credit');
  } else {
    console.log('  [FAIL] index.html missing haX.baby event credit');
    FAILED = true;
  }

  const title404Match = res404.body.match(/<title>([^<]*)<\/title>/i);
  const titleIndexMatch = resIndex.body.match(/<title>([^<]*)<\/title>/i);

  const title404 = title404Match ? title404Match[1] : '';
  const titleIndex = titleIndexMatch ? titleIndexMatch[1] : '';

  if (/hax\.baby/i.test(title404)) {
    console.log(`  [FAIL] 404.html <title> must NOT contain 'haX.baby' (found: "${title404}")`);
    FAILED = true;
  } else {
    console.log(`  [PASS] 404.html <title> ("${title404}") does not contain 'haX.baby'`);
  }

  if (/hax\.baby/i.test(titleIndex)) {
    console.log(`  [FAIL] index.html <title> must NOT contain 'haX.baby' (found: "${titleIndex}")`);
    FAILED = true;
  } else {
    console.log(`  [PASS] index.html <title> ("${titleIndex}") does not contain 'haX.baby'`);
  }

  const externalImgRegex = /<img[^>]+src=["']https?:\/\/[^"']+["']/i;
  if (externalImgRegex.test(resIndex.body) || externalImgRegex.test(res404.body)) {
    console.log('  [FAIL] External <img> tag found');
    FAILED = true;
  } else {
    console.log('  [PASS] Zero external <img> tags found');
  }

  console.log('=============================================');
  if (!FAILED) {
    console.log('ALL GATES PASSED! Entry satisfies 404 verification.');
    process.exit(0);
  } else {
    console.log('VERIFICATION FAILED! Please inspect errors above.');
    process.exit(1);
  }
}

run();
