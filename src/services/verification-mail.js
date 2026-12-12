import nodemailer from 'nodemailer';

const production = process.env.NODE_ENV === 'production';
const appUrl = new URL(process.env.APP_URL || 'http://127.0.0.1:3040');
const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
const port = Number(process.env.SMTP_PORT || 587);

if (production && (appUrl.protocol !== 'https:' || !SMTP_HOST)) {
  throw new Error('Production email verification requires an HTTPS APP_URL and SMTP_HOST.');
}
if (SMTP_HOST && (!SMTP_FROM || Boolean(SMTP_USER) !== Boolean(SMTP_PASS))) {
  throw new Error('Configure SMTP_FROM and either both SMTP_USER and SMTP_PASS or neither.');
}

const transport = SMTP_HOST
  ? nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: production && port !== 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  })
  : null;

export async function sendVerificationEmail(email, token) {
  const link = new URL('/verify-email', appUrl);
  link.searchParams.set('token', token);

  if (!transport) {
    console.log('Liên kết xác thực email (local):', link.href);
    return;
  }

  try {
    await transport.sendMail({
      from: SMTP_FROM,
      to: email,

      subject:
        process.env.MAIL_VERIFY_SUBJECT ||
        'Xác thực email tài khoản PKS',

      text: `Chào bạn,

Cảm ơn bạn đã đăng ký tài khoản tại PKS NguyenTrongDuc.

Vui lòng mở liên kết sau để xác thực email:

${link.href}

Liên kết xác thực sẽ hết hạn sau 30 phút.

Nếu bạn không thực hiện đăng ký tài khoản, vui lòng bỏ qua email này.

Trân trọng,
PKS NguyenTrongDuc`,

    });

    console.log('Đã gửi email xác thực thành công.');

  } catch (error) {
    console.error(
      'Không gửi được email xác thực.',
      error.code || 'SMTP_ERROR',
      error.message
    );

    const unavailable = new Error(
      'Chưa gửi được email. Vui lòng dùng chức năng gửi lại email xác thực.'
    );

    unavailable.status = 503;
    throw unavailable;
  }
}
