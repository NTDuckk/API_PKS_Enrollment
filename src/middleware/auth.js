import { getSessionUser } from '../services/auth-service.js';
import { getSessionCookie, readSession } from '../utils/jwt-session.js';

export function validateAuthRequest(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && !req.is('application/json')) {
    return res.status(415).json({ message: 'Yêu cầu phải được gửi dưới dạng JSON.' });
  }
  next();
}

export function readAuthSession(req, _res, next) {
  req.authSession = readSession(req);
  next();
}

export function readAdminAuthSession(req, _res, next) {
  req.authSession = readSession(req, { admin: true });
  next();
}

export async function requireAuth(req, res, next) {
  const session = readSession(req);
  const user = await getSessionUser(session);
  if (!user) return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục.' });
  req.authSession = session;
  req.authUser = user;
  next();
}

export async function requireAdmin(req, res, next) {
  const user = await getSessionUser(req.authSession, { admin: true });
  if (!user) {
    const { name, options } = getSessionCookie(true);
    return res.clearCookie(name, options).status(401).json({ message: 'Vui lòng đăng nhập bằng tài khoản quản trị.' });
  }
  req.authUser = user;
  next();
}

export function handleAuthError(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error.status === 413) return res.status(413).json({ message: 'Dữ liệu gửi lên quá lớn.' });
  if (error.status === 400) return res.status(400).json({ message: 'Dữ liệu JSON không hợp lệ.' });
  if (error.status === 503) return res.status(503).json({ message: error.message });
  console.error(error);
  res.status(500).json({ message: 'Có lỗi máy chủ. Vui lòng thử lại.' });
}
