import { db } from './database.js';
import { env } from '../config/env.js';

const seedPlates = [
  { plate: '10B456DA', original_input: '10B456DA', source: 'manual' },
  { plate: '80G777AA', original_input: '80G777AA', source: 'image' }
] as const;

export const seedDatabase = (): void => {
  if (!env.SEED_BLOCKED_PLATES) {
    return;
  }

  const count = db.prepare('SELECT COUNT(*) as count FROM blocked_plates').get() as { count: number };

  if (count.count > 0) {
    return;
  }

  const insert = db.prepare(`
    INSERT INTO blocked_plates (plate, original_input, source)
    VALUES (@plate, @original_input, @source)
  `);
  db.exec('BEGIN');

  try {
    seedPlates.forEach((plate) => insert.run(plate));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
};
