import { Router } from 'express';
import { detailMine, enroll, list, listMine } from '../controllers/enrollment-controller.js';
import { requireAuth } from '../middleware/auth.js';
import { CourseError } from '../utils/course-validation.js';

export const learnerCoursesRouter = Router();

learnerCoursesRouter.use(requireAuth);
learnerCoursesRouter.get('/', list);
learnerCoursesRouter.get('/mine', listMine);
learnerCoursesRouter.get('/mine/:enrollmentId', detailMine);
learnerCoursesRouter.post('/:id/enrollments', enroll);
learnerCoursesRouter.use((error, _req, res, next) => {
  if (error instanceof CourseError) return res.status(error.status).json({ message: error.message });
  if (error.code === 'ER_LOCK_DEADLOCK' || error.code === 'ER_LOCK_WAIT_TIMEOUT') {
    return res.status(503).json({ message: 'Khóa học đang có nhiều lượt đăng ký. Vui lòng thử lại.' });
  }
  return next(error);
});
