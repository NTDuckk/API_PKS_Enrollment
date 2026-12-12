import sanitizeHtml from 'sanitize-html';

const courseContentOptions = {
  allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li'],
  allowedAttributes: { li: ['data-list-item-id'] },
};
const maxInt = 2_147_483_647;
const maxFloat = 3.4028234663852886e38;

export class CourseError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function readCourseId(value, label) {
  if (typeof value !== 'string' || !value.trim() || Array.from(value).length > 10) {
    throw new CourseError(400, `${label} không hợp lệ.`);
  }
  return value;
}

export function readCourseSearch(value) {
  if (typeof value !== 'string' || Array.from(value.trim()).length > 255) {
    throw new CourseError(400, 'Tên tìm kiếm tối đa 255 ký tự.');
  }
  return value.trim();
}

function readText(value, label) {
  if (value == null) return null;
  if (typeof value !== 'string' || Buffer.byteLength(value, 'utf8') > 65_535) {
    throw new CourseError(400, `${label} vượt quá độ dài cho phép hoặc không hợp lệ.`);
  }
  return value.trim() || null;
}

export function formatCourseContent(content) {
  if (!content) return null;
  if (/<(?:p|br|strong|b|em|i|ul|ol|li)(?:[\s/>])/i.test(content)) {
    return sanitizeHtml(content, courseContentOptions) || null;
  }
  const escaped = content.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<p>${escaped.replace(/\r\n?|\n/g, '<br>')}</p>`;
}

function readDate(value, label) {
  if (typeof value === 'string' && /^[1-9]\d{3}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?(?:\+07:00)?$/.test(value)) {
    const localTime = value.replace(/\+07:00$/, '');
    const normalized = localTime.length === 16 ? `${localTime}:00` : localTime;
    const parsed = new Date(`${normalized}Z`);
    if (Number.isFinite(parsed.getTime()) && parsed.toISOString() === `${normalized}.000Z`) {
      return normalized.replace('T', ' ');
    }
  }
  throw new CourseError(400, `${label} không hợp lệ.`);
}

export function readCourse(body) {
  const { name, price, capacity, startDate, closeDate, startEnrollDate, closeEnrollDate, description, content, subjectId, teacherId } = body ?? {};
  const courseName = typeof name === 'string' ? name.trim() : '';

  if (!courseName || Array.from(courseName).length > 255) {
    throw new CourseError(400, 'Nhập tên khóa học tối đa 255 ký tự.');
  }
  if (!Number.isFinite(price) || price < 0 || price > maxFloat) {
    throw new CourseError(400, 'Học phí phải là số không âm trong phạm vi cho phép.');
  }
  if (!Number.isInteger(capacity) || capacity < 0 || capacity > maxInt) {
    throw new CourseError(400, 'Sĩ số tối đa phải là số nguyên không âm trong phạm vi cho phép.');
  }
  const start = readDate(startDate, 'Ngày bắt đầu khóa học');
  const close = readDate(closeDate, 'Ngày kết thúc khóa học');
  const startEnroll = readDate(startEnrollDate, 'Ngày mở đăng ký');
  const closeEnroll = readDate(closeEnrollDate, 'Ngày đóng đăng ký');
  if (close < start) throw new CourseError(400, 'Ngày kết thúc khóa học phải bằng hoặc sau ngày bắt đầu.');
  if (closeEnroll < startEnroll) throw new CourseError(400, 'Ngày đóng đăng ký phải bằng hoặc sau ngày mở đăng ký.');

  return {
    name: courseName,
    price,
    capacity,
    startDate: start,
    closeDate: close,
    startEnrollDate: startEnroll,
    closeEnrollDate: closeEnroll,
    description: readText(description, 'Mô tả'),
    content: readText(formatCourseContent(readText(content, 'Nội dung khóa học')), 'Nội dung khóa học'),
    subjectId: readCourseId(subjectId, 'Môn học'),
    teacherId: readCourseId(teacherId, 'Giảng viên'),
  };
}
