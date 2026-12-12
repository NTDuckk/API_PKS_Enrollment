import { createSubject, listSubjects } from '../models/subject.js';
import { readCatalogName } from '../utils/catalog-validation.js';

export async function list(_req, res) {
  res.json({ subjects: await listSubjects() });
}

export async function create(req, res) {
  const id = await createSubject(readCatalogName(req.body?.name, 'tên môn học'));
  res.status(201).json({ id });
}
