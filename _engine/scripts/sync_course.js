import fs from 'fs';
import path from 'path';

/**
 * BRIDGE SCRIPT: Obsidian -> Web App
 * This script demonstrates how we automate the "Learning Engine".
 * It reads Markdown files from the course folder and prepares them for the UI.
 */

const COURSE_DIR = './02_Course';
const APP_CONTENT_DIR = './_engine/web-app/src/content';

async function sync() {
  console.log('🔄 Syncing Course Content...');
  
  if (!fs.existsSync(APP_CONTENT_DIR)) {
    fs.mkdirSync(APP_CONTENT_DIR, { recursive: true });
  }

  const files = fs.readdirSync(COURSE_DIR).filter(f => f.endsWith('.md'));
  
  const manifest = files.map(file => {
    const content = fs.readFileSync(path.join(COURSE_DIR, file), 'utf-8');
    const id = file.replace('.md', '');
    
    // Save as individual JSON for the app
    fs.writeFileSync(path.join(APP_CONTENT_DIR, `${id}.json`), JSON.stringify({
      id,
      title: id.replace(/_/g, ' '),
      content
    }));

    return { id, title: id.replace(/_/g, ' ') };
  });

  // Save manifest
  fs.writeFileSync(path.join(APP_CONTENT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('✅ Sync Complete. Manifest updated.');
}

sync().catch(console.error);
