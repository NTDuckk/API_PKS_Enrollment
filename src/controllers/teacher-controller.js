import { createTeacher, listTeachers } from '../models/teacher.js';
import { readCatalogName } from '../utils/catalog-validation.js';

export async function list(_req, res) {
  res.json({ teachers: await listTeachers() });
}

export async function create(req, res) {
  const id = await createTeacher(readCatalogName(req.body?.name, 'tên giảng viên'));
  res.status(201).json({ id });
}
