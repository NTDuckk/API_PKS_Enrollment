import { randomBytes } from 'node:crypto';
import { db } from '../config/database.js';
import { CatalogError } from '../utils/catalog-validation.js';

export async function listSubjects() {
  const [rows] = await db.execute(
    'SELECT subject_id AS id, subject_name AS name FROM subject WHERE deleted_at IS NULL ORDER BY subject_name',
  );
  return rows;
}

export async function createSubject(name) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = randomBytes(5).toString('hex').toUpperCase();
    try {
      await db.execute('INSERT INTO subject (subject_id, subject_name) VALUES (?, ?)', [id, name]);
      return id;
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') throw error;
      const [[existing]] = await db.execute('SELECT subject_id FROM subject WHERE subject_name = ?', [name]);
      if (existing) throw new CatalogError(409, 'Tên môn học này đã tồn tại.');
      if (attempt === 2) throw error;
    }
  }
}
