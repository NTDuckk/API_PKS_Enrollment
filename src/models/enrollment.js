import { randomUUID } from 'node:crypto';
import { transaction } from '../config/database.js';
import { countsTowardCapacity, enrollmentClock } from '../utils/course-enrollment.js';
import { CourseError } from '../utils/course-validation.js';

export function enrollInCourse(courseId, uid) {
  return transaction(async (connection) => {
    // Admin capacity changes take the same course lock.
    const [[course]] = await connection.execute(`
      SELECT max_quantity AS capacity
      FROM courses
      WHERE course_id = ? AND deleted_at IS NULL AND is_hidden = 0
      FOR UPDATE
    `, [courseId]);
    if (!course) throw new CourseError(404, 'Khóa học không còn hiển thị.');

    const [[{ registeredCount, isRegistered }]] = await connection.execute(`
      SELECT COUNT(DISTINCT uid) AS registeredCount, MAX(uid = ?) AS isRegistered
      FROM enrollments
      WHERE course_id = ? AND ${countsTowardCapacity}
      FOR UPDATE
    `, [uid, courseId]);
    if (isRegistered) throw new CourseError(409, 'Bạn đã đăng ký khóa học này.');
    if (registeredCount >= course.capacity) {
      throw new CourseError(409, 'Khóa học đã hết chỗ. Lượt đăng ký của bạn chưa được ghi nhận.');
    }

    const enrollmentId = randomUUID();
    const enrollmentStatus = 'pending';
    const [result] = await connection.execute(`
      INSERT INTO enrollments (enrollment_id, enroll_date, status, course_id, uid)
      SELECT ?, ${enrollmentClock}, ?, course_id, ?
      FROM courses
      WHERE course_id = ? AND ${enrollmentClock} BETWEEN start_enroll_date AND close_enroll_date
    `, [enrollmentId, enrollmentStatus, uid, courseId]);
    if (result.affectedRows === 0) {
      throw new CourseError(409, 'Khóa học hiện ngoài thời gian đăng ký.');
    }

    const nextCount = Number(registeredCount) + 1;
    await connection.execute('UPDATE courses SET quantity = ? WHERE course_id = ?', [nextCount, courseId]);
    return { enrollmentId, enrollmentStatus, registeredCount: nextCount };
  });
}
