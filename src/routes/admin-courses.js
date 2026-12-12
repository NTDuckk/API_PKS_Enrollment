import { Router, json } from 'express';
import * as courses from '../controllers/course-controller.js';
import { CourseError } from '../utils/course-validation.js';

export const adminCoursesRouter = Router();

adminCoursesRouter.use(json({ limit: '1mb' }));
adminCoursesRouter.get('/', courses.list);
adminCoursesRouter.get('/options', courses.options);
adminCoursesRouter.get('/:id/enrollments', courses.enrollments);
adminCoursesRouter.post('/', courses.create);
adminCoursesRouter.put('/:id', courses.update);
adminCoursesRouter.patch('/:id/visibility', courses.updateVisibility);
adminCoursesRouter.delete('/:id', courses.remove);
adminCoursesRouter.use((error, _req, res, next) => {
  if (!(error instanceof CourseError)) return next(error);
  res.status(error.status).json({ message: error.message });
});
