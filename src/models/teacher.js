import { randomBytes } from 'node:crypto';
import { db } from '../config/database.js';

export async function listTeachers() {
  const [rows] = await db.execute(
    'SELECT teacher_id AS id, teacher_name AS name FROM teacher WHERE deleted_at IS NULL ORDER BY teacher_name, teacher_id',
  );
  return rows;
}

export async function createTeacher(name) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = randomBytes(5).toString('hex').toUpperCase();
    try {
      await db.execute('INSERT INTO teacher (teacher_id, teacher_name) VALUES (?, ?)', [id, name]);
      return id;
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) throw error;
    }
  }
}
