import { loginAccount, logoutAccount, registerAccount, resendVerification, verifyAccountEmail } from '../services/auth-service.js';
import { getSessionCookie, sessionDuration } from '../utils/jwt-session.js';
import { maxBcryptPasswordBytes } from '../utils/password.js';

const invalidCredentials = { message: 'Email hoặc mật khẩu không đúng.' };

function getCredentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  return { email, password };
}

function isValidEmail(email) {
  return email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
}

export async function register(req, res) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const { email, password } = getCredentials(req.body);
  if (!name || name.length > 255 || !isValidEmail(email)) {
    return res.status(400).json({ message: 'Nhập họ tên tối đa 255 ký tự và email hợp lệ.' });
  }
  if (Buffer.byteLength(password, 'utf8') > maxBcryptPasswordBytes) {
    return res.status(400).json({ message: 'Mật khẩu đăng ký tối đa 72 byte UTF-8. Vui lòng nhập mật khẩu ngắn hơn.' });
  }
  if ([...password].length < 8 ||
    !/\p{Lu}/u.test(password) || !/\p{Nd}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
    return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 8 ký tự, gồm một chữ in hoa, một chữ số và một ký tự đặc biệt (ví dụ !, @ hoặc #).' });
  }
  const registered = await registerAccount({ name, email, password });
  if (!registered) return res.status(409).json({ message: 'Email này đã được đăng ký.' });
  res.status(201).json({ message: 'Hãy kiểm tra email để xác thực tài khoản.' });
}

export async function resendVerificationEmail(req, res) {
  const { email } = getCredentials(req.body);
  if (!isValidEmail(email)) return res.status(400).json({ message: 'Nhập email hợp lệ.' });
  await resendVerification(email);
  res.status(202).json({ message: 'Nếu tài khoản đang chờ xác thực, hệ thống sẽ gửi một liên kết mới.' });
}

export async function verifyEmail(req, res) {
  const { token } = req.body ?? {};
  if (typeof token !== 'string' || token.length > 1024 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) {
    return res.status(400).json({ message: 'Liên kết xác thực không hợp lệ.' });
  }
  if (!(await verifyAccountEmail(token))) {
    return res.status(400).json({ message: 'Liên kết đã hết hạn hoặc đã được sử dụng. Bạn có thể yêu cầu gửi lại.' });
  }
  res.status(204).end();
}

async function respondToLogin(req, res, admin) {
  const { email, password } = getCredentials(req.body);
  if (!email || email.length > 254 || !password || password.length > 128) {
    return res.status(401).json(invalidCredentials);
  }

  const result = await loginAccount({ email, password }, req.authSession, { admin });
  if (result.error === 'invalid-credentials') return res.status(401).json(invalidCredentials);
  if (result.error === 'admin-required') {
    return res.status(403).json({ message: 'Tài khoản này không có quyền quản trị.' });
  }
  if (result.error === 'email-not-verified') {
    return res.status(403).json({ message: 'Bạn cần xác thực email trước khi đăng nhập.' });
  }

  const { name, options } = getSessionCookie(admin);
  res.cookie(name, result.token, { ...options, maxAge: sessionDuration });
  res.json({ user: result.user });
}

export const login = (req, res) => respondToLogin(req, res, false);
export const loginAdmin = (req, res) => respondToLogin(req, res, true);

export function me(req, res) {
  res.json({ user: req.authUser });
}

async function respondToLogout(req, res, admin) {
  await logoutAccount(req.authSession);
  const { name, options } = getSessionCookie(admin);
  res.clearCookie(name, options).status(204).end();
}

export const logout = (req, res) => respondToLogout(req, res, false);
export const logoutAdmin = (req, res) => respondToLogout(req, res, true);
