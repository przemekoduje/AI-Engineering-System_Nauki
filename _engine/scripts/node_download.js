const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function downloadAudio(url, dest) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  
  // Minimal set of mission-critical cookies
  const cookies = [
    { name: 'SID', value: 'g.a0007wh8_2ojsoog1Wey4kY1Xuzg5zOT6M99C9VWDS9CEJ7Ms0dYLSCVIYfJmMUTbkHLVleHUQACgYKAeESARASFQHGX2MinNXVR-VySw3VSlV6_LZaRBoVAUF8yKonw0qAizw32VWlJYlYYKaP0076', domain: '.google.com', path: '/', secure: true, httpOnly: false, sameSite: 'Lax' },
    { name: '__Secure-1PSID', value: 'g.a0007wh8_2ojsoog1Wey4kY1Xuzg5zOT6M99C9VWDS9CEJ7Ms0dYa_hcoY2x9FZH_T72xJEGdAACgYKAe0SARASFQHGX2MiAOkLGJi04rYRf6ucUhFcjhoVAUF8yKpjv_n9drnNs3baTFj-pFlw0076', domain: '.google.com', path: '/', secure: true, httpOnly: true, sameSite: 'Lax' }
  ];

  await context.addCookies(cookies);
  const page = await context.newPage();

  console.log(`[SYNC ENGINE] Handshaking with Google CDN...`);

  try {
    const downloadPromise = page.waitForEvent('download', { timeout: 30000 });
    await page.goto(url, { waitUntil: 'commit' });
    const download = await downloadPromise;
    await download.saveAs(dest);
    console.log(`[SYNC ENGINE] SUCCESS: File saved to ${dest}`);
  } catch (err) {
    console.error(`[SYNC ENGINE] FATAL: ${err.message}`);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

const args = process.argv.slice(2);
downloadAudio(args[0], args[1]);
