const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PUBLIC_DIR = path.join(__dirname, 'public');
const LESSONS_DIR = path.join(PUBLIC_DIR, 'lessons');
const STATUS_FILE = path.join(PUBLIC_DIR, 'multimedia_status.json');
const META_FILE = path.join(PUBLIC_DIR, 'course_metadata.json');

// Helper to update status
function updateMultimediaStatus(lessonId, data) {
    let current = {};
    if (fs.existsSync(STATUS_FILE)) {
        current = JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8'));
    }
    current[lessonId] = { ...current[lessonId], ...data };
    fs.writeFileSync(STATUS_FILE, JSON.stringify(current, null, 2));
}

// Helper to remove ALL non-alphanumeric chars and diacritics
function robustNormalize(str) {
    const map = {
        'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z',
        'Ą': 'A', 'Ć': 'C', 'Ę': 'E', 'Ł': 'L', 'Ń': 'N', 'Ó': 'O', 'Ś': 'S', 'Ź': 'Z', 'Ż': 'Z'
    };
    const deaccented = str.replace(/[ąćęłńóśźż]/gi, matched => map[matched] || matched);
    return deaccented.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// 1. Endpoint dla Sylabusa (Research + Kurs Outline)
app.post('/api/generate', (req, res) => {
  const { topic, forceReset } = req.body;
  if (!topic || topic.trim().length < 3) return res.status(400).json({ error: 'Temat jest za krótki.' });

  const normalizedInput = robustNormalize(topic);

  // 0. Sprawdzenie czy kurs już istnieje i jest gotowy (Safety Lock + Intelligent Match)
  if (fs.existsSync(META_FILE)) {
      const existing = JSON.parse(fs.readFileSync(META_FILE, 'utf8'));
      const existingNormalized = robustNormalize(existing.topic);
      
      // Intelligent Match: Check for exact match OR significant keyword overlap (e.g. "piwo")
      const keywords = ['piwo', 'warzyc', 'skladniki', 'warzenie', 'uwayc']; // Common brewing context
      const hasOverlap = keywords.some(k => normalizedInput.includes(k) && existingNormalized.includes(k));

      if ((existingNormalized === normalizedInput || hasOverlap) && existing.ready && !forceReset) {
          console.log(`[ENGINE] ♻️ Kurs "${topic}" rozpoznany jako pasujący do "${existing.topic}". Intelligent Match Active. Pomijam reset.`);
          return res.json(existing);
      }
  }

  console.log(`[ENGINE] 🔍 Inicjacja NOWEGO kursu: "${topic}" (forceReset=${!!forceReset})`);
  
  if (!fs.existsSync(LESSONS_DIR)) fs.mkdirSync(LESSONS_DIR, { recursive: true });

  // 1. Pełne czyszczenie public/ (Tabula Rasa)
  const publicFiles = fs.readdirSync(PUBLIC_DIR);
  publicFiles.forEach(f => {
    if (f.endsWith('.m4a') || f.endsWith('.mp4')) {
      fs.unlinkSync(path.join(PUBLIC_DIR, f));
      console.log(`[ENGINE] 🗑️ Usunięto: ${f}`);
    }
  });

  // 2. Czyszczenie lessons/
  const lessonFiles = fs.readdirSync(LESSONS_DIR);
  lessonFiles.forEach(f => fs.unlinkSync(path.join(LESSONS_DIR, f)));

  // 3. Sygnał dla Agenta (Deep Research)
  console.log(`[AGENT_SIGNAL] START_RESEARCH topic="${topic}"`);

  // Resetujemy metadane
  fs.writeFileSync(META_FILE, JSON.stringify({ 
    topic, 
    ready: false, 
    status: "researching",
    logs: [],
    modules: [{ id: 'initial', title: 'Wprowadzenie', icon: 'Library' }] 
  }, null, 2));

  // Resetujemy multimedia status
  const initialStatus = { 
    "global": { "status": "researching", "progress": 5 },
    "initial": { "status": "ready", "progress": 100 } 
  };
  fs.writeFileSync(STATUS_FILE, JSON.stringify(initialStatus, null, 2));

  res.json({ success: true, topic, status: "researching" });
});

// 2. Endpoint dla Lekcji (Triggerowany przyciskiem w UI)
app.post('/api/generate-lesson', (req, res) => {
  const { topic, lessonId } = req.body;
  console.log(`[ENGINE] 🤖 Synteza Lekcji na żądanie: [${lessonId}] dla tematu [${topic}]`);
  
  // Set status to creating immediately
  updateMultimediaStatus(lessonId, { status: "creating", progress: 15 });

  // Update course_metadata.json to notify agent_orchestrator
  if (fs.existsSync(META_FILE)) {
      let meta = JSON.parse(fs.readFileSync(META_FILE, 'utf8'));
      meta.generate_lesson = lessonId;
      fs.writeFileSync(META_FILE, JSON.stringify(meta, null, 2));
  }

  res.json({ success: true, lessonId, status: "queued" });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`[SYSTEM] 🟢 On-Demand Engine API nasłuchuje na porcie ${PORT}`));
