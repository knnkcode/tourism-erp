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
  let allData: Record<string, unknown> = {};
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

let idCounters: Record<string, number> = {};

export function initCounters(): void {
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const data = JSON.parse(raw);
      if (data._counters && typeof data._counters === 'object') {
        idCounters = { ...data._counters };
      }
    } catch {}
  }
}

export function getNextId(counterKey: string): number {
  if (!(counterKey in idCounters)) {
    idCounters[counterKey] = 0;
  }
  idCounters[counterKey]++;
  persistCounters();
  return idCounters[counterKey];
}

function persistCounters(): void {
  try {
    if (!fs.existsSync(DB_PATH)) return;
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const data = JSON.parse(raw);
    data._counters = { ...idCounters };
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch {}
}

export function reseedCounter(counterKey: string, min: number): void {
  if (!(counterKey in idCounters) || idCounters[counterKey] < min) {
    idCounters[counterKey] = min;
    persistCounters();
  }
}

export function getCounterValues(): Record<string, number> {
  return { ...idCounters };
}
