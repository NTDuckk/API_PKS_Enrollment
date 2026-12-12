import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, loginAdmin, logout, logoutAdmin, me, register, resendVerificationEmail, verifyEmail } from '../controllers/auth-controller.js';
import { readAdminAuthSession, readAuthSession, requireAdmin, requireAuth, validateAuthRequest } from '../middleware/auth.js';
import { adminCatalogRouter } from './admin-catalog.js';
import { adminCoursesRouter } from './admin-courses.js';
import { learnerCoursesRouter } from './learner-courses.js';

export const authRouter = express.Router();
const adminRouter = express.Router();
const authJson = express.json({ limit: '8kb' });

const attemptLimit = rateLimit({
  windowMs: 60_000,
  limit: 20,
  message: { message: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau một phút.' },
});
const resendLimit = rateLimit({
  windowMs: 60_000,
  limit: 5,
  message: { message: 'Bạn đã yêu cầu gửi lại quá nhiều lần. Vui lòng thử lại sau một phút.' },
});

authRouter.use(validateAuthRequest);
adminRouter.use(readAdminAuthSession);
adminRouter.post('/login', authJson, attemptLimit, loginAdmin);
adminRouter.use(requireAdmin);
adminRouter.get('/me', me);
adminRouter.post('/logout', authJson, logoutAdmin);
adminRouter.use('/courses', adminCoursesRouter);
adminRouter.use(adminCatalogRouter);
authRouter.use('/admin', adminRouter);
authRouter.use(authJson);
authRouter.post('/register', attemptLimit, register);
authRouter.post('/verify-email/resend', resendLimit, resendVerificationEmail);
authRouter.post('/verify-email', attemptLimit, verifyEmail);
authRouter.post('/login', attemptLimit, readAuthSession, login);
authRouter.get('/me', requireAuth, me);
authRouter.post('/logout', readAuthSession, logout);
authRouter.use('/courses', learnerCoursesRouter);
authRouter.use((_req, res) => res.status(404).json({ message: 'Không tìm thấy đường dẫn.' }));
