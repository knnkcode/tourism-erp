import * as fs from 'fs';
import * as path from 'path';

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'db.json');

function ensureDir(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function loadFromFile<T>(key: string, fallback: T[]): T[] {
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data[key])) {
        console.log(`📂 ${key} db.json'dan yüklendi (${data[key].length} kayıt)`);
        return data[key] as T[];
      }
    } catch (err) {
      console.error(`⚠️ ${key} yüklenemedi:`, err);
    }
  }
  return fallback;
}

export function saveToFile(key: string, data: unknown[]): void {
  ensureDir();
  let allData: Record<string, unknown[]> = {};
  try {
    if (fs.existsSync(DB_PATH)) {
      allData = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    }
  } catch { }
  allData[key] = data;
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(allData, null, 2), 'utf-8');
  } catch (err) {
    console.error('❌ db.json yazılamadı:', err);
  }
}
