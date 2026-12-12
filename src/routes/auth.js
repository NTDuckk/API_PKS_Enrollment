import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, loginAdmin, logout, logoutAdmin, me, register, resendVerificationEmail, verifyEmail } from '../controllers/auth-controller.js';
import { readAdminAuthSession, readAuthSession, requireAdmin, requireAuth, validateAuthRequest } from '../middleware/auth.js';

export const authRouter = express.Router();
const adminRouter = express.Router();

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
authRouter.use(express.json({ limit: '8kb' }));
authRouter.post('/register', attemptLimit, register);
authRouter.post('/verify-email/resend', resendLimit, resendVerificationEmail);
authRouter.post('/verify-email', attemptLimit, verifyEmail);
authRouter.post('/login', attemptLimit, readAuthSession, login);
authRouter.get('/me', requireAuth, me);
authRouter.post('/logout', readAuthSession, logout);
adminRouter.use(readAdminAuthSession);
adminRouter.post('/login', attemptLimit, loginAdmin);
adminRouter.use(requireAdmin);
adminRouter.get('/me', me);
adminRouter.post('/logout', logoutAdmin);
authRouter.use('/admin', adminRouter);
authRouter.use((_req, res) => res.status(404).json({ message: 'Không tìm thấy đường dẫn.' }));
