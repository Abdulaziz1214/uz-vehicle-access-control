import type { BlockedPlate } from '../../../../shared/src/index.js';
import { db } from '../../db/database.js';

type BlockedPlateRow = {
  id: number;
  plate: string;
  original_input: string;
  source: 'manual' | 'image';
  created_at: string;
};

const mapRow = (row: BlockedPlateRow): BlockedPlate => ({
  id: row.id,
  plate: row.plate,
  originalInput: row.original_input,
  source: row.source,
  createdAt: row.created_at
});

export const blockedPlateRepository = {
  findAll(search?: string): BlockedPlate[] {
    const query = search
      ? db
          .prepare(
            'SELECT * FROM blocked_plates WHERE plate LIKE ? ORDER BY datetime(created_at) DESC, id DESC'
          )
          .all(`%${search}%`)
      : db.prepare('SELECT * FROM blocked_plates ORDER BY datetime(created_at) DESC, id DESC').all();

    return (query as BlockedPlateRow[]).map(mapRow);
  },

  findByPlate(plate: string): BlockedPlate | null {
    const row = db.prepare('SELECT * FROM blocked_plates WHERE plate = ?').get(plate) as
      | BlockedPlateRow
      | undefined;

    return row ? mapRow(row) : null;
  },

  insert(input: { plate: string; originalInput: string; source: 'manual' | 'image' }): BlockedPlate {
    const result = db
      .prepare(
        `
        INSERT INTO blocked_plates (plate, original_input, source)
        VALUES (@plate, @original_input, @source)
      `
      )
      .run({
        plate: input.plate,
        original_input: input.originalInput,
        source: input.source
      });

    const created = db
      .prepare('SELECT * FROM blocked_plates WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as BlockedPlateRow;
    return mapRow(created);
  },

  deleteById(id: number): boolean {
    const result = db.prepare('DELETE FROM blocked_plates WHERE id = ?').run(id);
    return result.changes > 0;
  }
};
