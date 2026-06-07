const fs = require('fs');
const path = require('path');
const https = require('https');

// Configuration
const STATUS_PATH = path.join(__dirname, '../web-app/public/multimedia_status.json');
const PUBLIC_PATH = path.join(__dirname, '../web-app/public/');

// Cookies from the browser session
const COOKIES = `__Secure-BUCKET=CAg; SID=g.a0007wh8_2ojsoog1Wey4kY1Xuzg5zOT6M99C9VWDS9CEJ7Ms0dYLSCVIYfJmMUTbkHLVleHUQACgYKAeESARASFQHGX2MinNXVR-VySw3VSlV6_LZaRBoVAUF8yKonw0qAizw32VWlJYlYYKaP0076; __Secure-1PSID=g.a0007wh8_2ojsoog1Wey4kY1Xuzg5zOT6M99C9VWDS9CEJ7Ms0dYa_hcoY2x9FZH_T72xJEGdAACgYKAe0SARASFQHGX2MiAOkLGJi04rYRf6ucUhFcjhoVAUF8yKpjv_n9drnNs3baTFj-pFlw0076; __Secure-3PSID=g.a0007wh8_2ojsoog1Wey4kY1Xuzg5zOT6M99C9VWDS9CEJ7Ms0dYo9MVTZDyNkJfrcWpjUyM9QACgYKAdYSARASFQHGX2MiltPumWipTjN-q0uCgCIt5BoVAUF8yKp9QIp0qL_vyI3c4IZ9snw_0076; HSID=A58rP5nRN0EDAU--f; SSID=AJr7Yne9R5bjdm858; APISID=ddjzf8306rfqbmkW/AgKgR78PS9U-34F5u; SAPISID=UA5L6Rfn_UYU7wfI/ApApvyBx1YQVEv8M9; __Secure-1PAPISID=UA5L6Rfn_UYU7wfI/ApApvyBx1YQVEv8M9; __Secure-3PAPISID=UA5L6Rfn_UYU7wfI/ApApvyBx1YQVEv8M9; OSID=g.a0007wh8_0fzqd5LMD7LXtcNQAntaqW4OusK-DpeN2RDQPaINjFEBb_5xEufuAUOVBw1nqURBwACgYKAUwSARASFQHGX2Mi1T5DyeLumfa3q1BAuV7oiBoVAUF8yKraGc8ZFkohJ7xLZ__4cMsp0076; __Secure-OSID=g.a0007wh8_0fzqd5LMD7LXtcNQAntaqW4OusK-DpeN2RDQPaINjFEqtIdidgfFHdVRlIFD_NWGQACgYKATwSARASFQHGX2Mi8cz75gPm7N_x1xKJgLDxHhoVAUF8yKq1N26IZYGVukaxhk7uCe8e0076; _gcl_au=1.1.793288924.1773584873; _ga=GA1.1.1942924937.1773584873; SEARCH_SAMESITE=CgQIsaAB; AEC=AaJma5uG6Ni4ZrmkCwqrzVNYrAFnqWmmVXoXsRqNU56Rk9AhgujVXjaszgs; NID=530=e-9ANqqthRQNumTsZIOOcjM3Soss3Jqc7-LKcWyX4H7GqjPDdA1uLFxFUOxR8eYugUFZFkgnXm5rcqZlMc0RA0hpT4SQ0E3SSbTLqgmQ3xswhIG0pMGEfcxWgm7_TtqNS3OP1l1m2BCttgDlIg1uM9UpoaB7XqXHDcyNxDkbJvDeut5I0OozOjTdQXBOrKKyj0_vTD1H089mnoR-vGDEEjxLLuGZ06DAD_PbEJ_Ld1klIh-uY01k4ro8PIy5-vjB9JREqOE68G9_Al1BthdxDlb61z36; __Secure-ENID=32.SE=IMHZEoP1Nnq5ES570r0IDIKZI-PAAMjfbHPQIZkJaUPzQ1e9H9_XojJKEWHKveD9fA76zZ-BAdyoz-LfiSBaToPtCKmNf_ov9mtStt5AXpobEpN9IrS3XRJ0tNycHcq9KAmfkVuZhTVzTCEMKNNTZf_loG_hxDwcu3KVdoxamMSZJx-Lt9fBlplMihQr8h27gb9Dp2Iy-_4pJTKEYT3QRrBN70OuiFfwJe_nD2tz5UJ3VO5KgSBEizopjtwly7mUyKWBZbhfdICSbZ__EP018U8HsqhoiL__peBQBWcIKigN5kwijGsBWZ1-6it2kZ1IJp7i0hUNBZzhLg4NNA6eEx9UwlEFebgTJwn9W5GOQd1nCAaaO3ZMMkWsXig-cxX61SzK1wx_1UBcsBnsIfnpqCITET7HAQ; __Secure-1PSIDTS=sidts-CjEBWhotCcixLTg0lgcNRYZ6V1K6tov7BZ3aM-wk6aI3QfDKD9ytTTYazfpK5JF7BVSKEAA; __Secure-3PSIDTS=sidts-CjEBWhotCcixLTg0lgcNRYZ6V1K6tov7BZ3aM-wk6aI3QfDKD9ytTTYazfpK5JF7BVSKEAA; SIDCC=AKEyXzX7oEhGeoZ5SFvtKNmIFmF50VTHcrlEEKNv1-bYH0PovS5liJ6Q2kBl8ltBvoCLXOBqeL-4; __Secure-1PSIDCC=AKEyXzXznJBGfGZeXtI9RtQQrr1dlj00D90n9k17X0HF7EcVBRyORPcBVI2DZevZKTiOqj1ZVJY; __Secure-3PSIDCC=AKEyXzU61uuag_qAMjhcSlyLJcWv6FhKROqTPNMaxbb4wrEdLTWdiAaXVMVBtnQZwCJ9GCR0-00S; _ga_W0LDH41ZCB=GS2.1.s1775886039$o8$g1$t1775886493$j60$l0$h0`;

async function updateStatus(lessonId, status, progress) {
  let current = {};
  if (fs.existsSync(STATUS_PATH)) {
    current = JSON.parse(fs.readFileSync(STATUS_PATH, 'utf8'));
  }
  current[lessonId] = { status, progress, lastUpdated: new Date().toISOString() };
  fs.writeFileSync(STATUS_PATH, JSON.stringify(current, null, 2));
  console.log(`[Status] ${lessonId}: ${status} (${progress}%)`);
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, {
      headers: {
        'Cookie': COOKIES,
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    }, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download: ${response.statusCode}`));
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function syncLesson(lessonId, audioUrl) {
  try {
    await updateStatus(lessonId, 'downloading', 10);
    
    // Simulating download progress for UX while actual download happens
    const dest = path.join(PUBLIC_PATH, `${lessonId === 'lesson-1' ? 'essence_audio' : 'lesson2_audio'}.m4a`);
    
    console.log(`Downloading ${lessonId} from ${audioUrl}...`);
    await updateStatus(lessonId, 'downloading', 45);
    
    await downloadFile(audioUrl, dest);
    
    await updateStatus(lessonId, 'ready', 100);
    console.log(`Success: ${lessonId} is ready.`);
  } catch (err) {
    console.error(`Error syncing ${lessonId}:`, err);
    await updateStatus(lessonId, 'error', 0);
  }
}

// Main Execution (CLI)
const args = process.argv.slice(2);
const taskId = args[0]; // e.g. lesson-2
const url = args[1];

if (taskId && url) {
  syncLesson(taskId, url);
} else {
  console.log("Usage: node sync_multimedia.js <lessonId> <audioUrl>");
}
