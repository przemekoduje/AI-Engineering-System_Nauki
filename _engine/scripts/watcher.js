const fs = require('fs');
const path = require('path');

// Configuration
const DOWNLOADS_DIR = path.join(process.env.HOME, 'Downloads');
const APP_PUBLIC_DIR = path.join(__dirname, '../web-app/public');
const STATUS_FILE = path.join(APP_PUBLIC_DIR, 'multimedia_status.json');

// Precise mapping for the 'Marketing Automation with AI' autonomous course
const MAPPING = [
  { match: (s) => s.includes('fundamenty'), id: 'lesson-1', ext: '.m4a', dest: 'lesson1_audio.m4a' },
  { match: (s) => s.includes('architektura'), id: 'lesson-2', ext: '.m4a', dest: 'lesson2_audio.m4a' },
  { match: (s) => s.includes('analityka') || s.includes('seo'), id: 'lesson-3', ext: '.m4a', dest: 'lesson3_audio.m4a' },
  { match: (s) => s.includes('agentic') || s.includes('workflow'), id: 'lesson-4', ext: '.m4a', dest: 'lesson4_audio.m4a' },
  { match: (s) => s.includes('martech'), id: 'lesson-5', ext: '.m4a', dest: 'lesson5_audio.m4a' },
  { match: (s) => s.includes('skalowani') || s.includes('roi'), id: 'lesson-6', ext: '.m4a', dest: 'lesson6_audio.m4a' }
];

function updateStatus(lessonId, status, progress) {
  if (!fs.existsSync(STATUS_FILE)) return;
  try {
    const current = JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8'));
    current[lessonId] = { 
      status, 
      progress, 
      lastUpdated: new Date().toISOString(),
      hasVideo: fs.existsSync(path.join(APP_PUBLIC_DIR, `${lessonId.replace('-', '')}_video.mp4`))
    };
    fs.writeFileSync(STATUS_FILE, JSON.stringify(current, null, 2));
    console.log(`[WATCHER] Updated ${lessonId}: ${status}`);
  } catch (err) {
    console.error(`[WATCHER] Status Error: ${err.message}`);
  }
}

function processFile(filename) {
  // Normalize to NFC and lowercase for comparison
  const normalized = filename.normalize('NFC').toLowerCase();
  const ext = path.extname(filename).toLowerCase();

  const rule = MAPPING.find(m => m.match(normalized) && ext === m.ext);

  if (rule) {
    const source = path.join(DOWNLOADS_DIR, filename);
    const destination = path.join(APP_PUBLIC_DIR, rule.dest);

    try {
      const stats = fs.statSync(source);
      if (stats.size < 50000) return; // Skip small helper files

      fs.copyFileSync(source, destination);
      console.log(`[WATCHER] Deployed: ${filename} -> ${rule.dest}`);
      updateStatus(rule.id, 'ready', 100);
    } catch (err) {
      console.error(`[WATCHER] File Error: ${err.message}`);
    }
  }
}

console.log(`[WATCHER] Monitoring v2.2 (Robust Mapping)`);
console.log(`[WATCHER] Path: ${DOWNLOADS_DIR}`);

// Initial Scan
if (fs.existsSync(DOWNLOADS_DIR)) {
  fs.readdirSync(DOWNLOADS_DIR).forEach(processFile);
}

// Watcher Loop
fs.watch(DOWNLOADS_DIR, (eventType, filename) => {
  if (eventType === 'rename' && filename) {
    setTimeout(() => {
      if (fs.existsSync(path.join(DOWNLOADS_DIR, filename))) {
        processFile(filename);
      }
    }, 2000);
  }
});
