import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, '../../..');
const resolvedPath = path.resolve(repoRoot, env.DATABASE_PATH);
fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

export const db = new DatabaseSync(resolvedPath);
db.exec('PRAGMA journal_mode = WAL;');

export const initializeDatabase = (): void => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS blocked_plates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plate TEXT NOT NULL UNIQUE,
      original_input TEXT NOT NULL,
      source TEXT NOT NULL CHECK(source IN ('manual', 'image')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
};
