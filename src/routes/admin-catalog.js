import { Router, json } from 'express';
import * as subjects from '../controllers/subject-controller.js';
import * as teachers from '../controllers/teacher-controller.js';
import { CatalogError } from '../utils/catalog-validation.js';

export const adminCatalogRouter = Router();
const catalogJson = json({ limit: '8kb' });

adminCatalogRouter.get('/subjects', subjects.list);
adminCatalogRouter.post('/subjects', catalogJson, subjects.create);
adminCatalogRouter.get('/teachers', teachers.list);
adminCatalogRouter.post('/teachers', catalogJson, teachers.create);
adminCatalogRouter.use((error, _req, res, next) => {
  if (!(error instanceof CatalogError)) return next(error);
  res.status(error.status).json({ message: error.message });
});
