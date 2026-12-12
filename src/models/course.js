import { randomBytes } from 'node:crypto';
import { db, transaction } from '../config/database.js';
import { countsTowardCapacity, enrollmentClock, enrollmentStatus } from '../utils/course-enrollment.js';
import { CourseError, formatCourseContent } from '../utils/course-validation.js';
import { listSubjects } from './subject.js';
import { listTeachers } from './teacher.js';

const courseName = "COALESCE(NULLIF(courses.course_name, ''), courses.course_id)";
const courseFields = [
  'course_name', 'course_price', 'max_quantity', 'start_date', 'close_date',
  'start_enroll_date', 'close_enroll_date', 'description', 'course_content', 'subject_id', 'teacher_id',
];
const courseListFields = `
  courses.course_id AS id, ${courseName} AS name, courses.course_price AS price,
  courses.max_quantity AS capacity,
  ${enrollmentStatus('courses.start_enroll_date', 'courses.close_enroll_date')} AS status,
  DATE_FORMAT(courses.start_date, '%Y-%m-%dT%H:%i:%s+07:00') AS startDate,
  DATE_FORMAT(courses.close_date, '%Y-%m-%dT%H:%i:%s+07:00') AS closeDate,
  DATE_FORMAT(courses.start_enroll_date, '%Y-%m-%dT%H:%i:%s+07:00') AS startEnrollDate,
  DATE_FORMAT(courses.close_enroll_date, '%Y-%m-%dT%H:%i:%s+07:00') AS closeEnrollDate,
  courses.description, courses.course_content AS content,
  courses.subject_id AS subjectId, subject.subject_name AS subjectName,
  courses.teacher_id AS teacherId, teacher.teacher_name AS teacherName,
  (SELECT COUNT(DISTINCT uid) FROM enrollments
   WHERE course_id = courses.course_id AND ${countsTowardCapacity}) AS registeredCount
`;
const courseCatalog = `
  FROM courses
  JOIN subject ON subject.subject_id = courses.subject_id
  JOIN teacher ON teacher.teacher_id = courses.teacher_id
`;
const enrollmentFields = `
  enrollments.enrollment_id AS enrollmentId, ${courseName} AS courseName,
  DATE_FORMAT(enrollments.enroll_date, '%Y-%m-%dT%H:%i:%s+07:00') AS enrolledAt,
  enrollments.status AS enrollmentStatus
`;

function writeValues(course) {
  return [
    course.name, course.price, course.capacity, course.startDate, course.closeDate,
    course.startEnrollDate, course.closeEnrollDate, course.description, course.content, course.subjectId, course.teacherId,
  ];
}

export async function listCourses({ search, subjectId }) {
  const conditions = ['courses.deleted_at IS NULL'];
  const params = [];
  if (search) {
    conditions.push(`LOCATE(?, ${courseName}) > 0`);
    params.push(search);
  }
  if (subjectId) {
    conditions.push('courses.subject_id = ?');
    params.push(subjectId);
  }

  const [rows] = await db.execute(`
    SELECT ${courseListFields}, courses.is_hidden AS hidden
    ${courseCatalog}
    WHERE ${conditions.join(' AND ')}
    ORDER BY courses.created_at DESC, courses.id DESC
  `, params);
  return rows.map((course) => ({ ...course, hidden: Boolean(course.hidden), content: formatCourseContent(course.content) }));
}

export async function listAvailableCourses(uid) {
  const [rows] = await db.execute(`
    SELECT ${courseListFields}
    ${courseCatalog}
    WHERE courses.deleted_at IS NULL AND courses.is_hidden = 0
      AND courses.close_enroll_date >= ${enrollmentClock}
      AND courses.start_enroll_date <= ${enrollmentClock} + INTERVAL 3 DAY
      AND NOT EXISTS (
        SELECT 1 FROM enrollments
        WHERE course_id = courses.course_id AND uid = ? AND ${countsTowardCapacity}
      )
    ORDER BY courses.start_enroll_date, courses.course_id
  `, [uid]);
  return rows.map((course) => ({
    ...course,
    isRegistered: false,
    content: formatCourseContent(course.content),
  }));
}

export async function listMyEnrollments(uid) {
  const [rows] = await db.execute(`
    SELECT ${enrollmentFields}
    FROM enrollments
    JOIN courses ON courses.course_id = enrollments.course_id
    WHERE enrollments.uid = ? AND enrollments.deleted_at IS NULL
    ORDER BY enrollments.enroll_date DESC, enrollments.id DESC
  `, [uid]);
  return rows;
}

export async function findMyEnrollment(uid, enrollmentId) {
  const [[row]] = await db.execute(`
    SELECT ${enrollmentFields}, ${courseListFields}
    ${courseCatalog}
    JOIN enrollments ON enrollments.course_id = courses.course_id
    WHERE enrollments.uid = ? AND enrollments.enrollment_id = ? AND enrollments.deleted_at IS NULL
  `, [uid, enrollmentId]);
  if (!row) return null;

  const { enrollmentId: id, courseName: name, enrolledAt, enrollmentStatus, ...course } = row;
  return {
    enrollmentId: id,
    courseName: name,
    enrolledAt,
    enrollmentStatus,
    course: { ...course, content: formatCourseContent(course.content) },
  };
}

export async function listCourseOptions() {
  const [subjects, teachers] = await Promise.all([listSubjects(), listTeachers()]);
  return { subjects, teachers };
}

async function checkCourseReferences(connection, { subjectId, teacherId }) {
  const [[subject]] = await connection.execute(
    'SELECT subject_id FROM subject WHERE subject_id = ? AND deleted_at IS NULL FOR SHARE',
    [subjectId],
  );
  if (!subject) throw new CourseError(400, 'Môn học đã chọn không tồn tại hoặc đã bị xóa.');

  const [[teacher]] = await connection.execute(
    'SELECT teacher_id FROM teacher WHERE teacher_id = ? AND deleted_at IS NULL FOR SHARE',
    [teacherId],
  );
  if (!teacher) throw new CourseError(400, 'Giảng viên đã chọn không tồn tại hoặc đã bị xóa.');
}

export function createCourse(course) {
  return transaction(async (connection) => {
    await checkCourseReferences(connection, course);
    for (let attempt = 0; attempt < 3; attempt++) {
      const id = randomBytes(5).toString('hex').toUpperCase();
      try {
        await connection.execute(
          `INSERT INTO courses (course_id, ${courseFields.join(', ')}, status)
           VALUES (?, ${courseFields.map(() => '?').join(', ')}, ${enrollmentStatus('?', '?')})`,
          [id, ...writeValues(course), course.startEnrollDate, course.closeEnrollDate],
        );
        return id;
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY' || attempt === 2) throw error;
      }
    }
  });
}

export function updateCourse(id, course) {
  return transaction(async (connection) => {
    const [[existing]] = await connection.execute(
      'SELECT course_id FROM courses WHERE course_id = ? AND deleted_at IS NULL FOR UPDATE',
      [id],
    );
    if (!existing) throw new CourseError(404, 'Không tìm thấy khóa học.');

    const [[{ registeredCount }]] = await connection.execute(`
      SELECT COUNT(DISTINCT uid) AS registeredCount FROM enrollments
      WHERE course_id = ? AND ${countsTowardCapacity} FOR UPDATE
    `, [id]);
    if (course.capacity < registeredCount) {
      throw new CourseError(409, `Sĩ số tối đa phải từ ${registeredCount} trở lên vì khóa học đã có học viên ghi danh.`);
    }

    await checkCourseReferences(connection, course);
    await connection.execute(
      `UPDATE courses SET ${courseFields.map((field) => `${field} = ?`).join(', ')},
         status = ${enrollmentStatus('?', '?')} WHERE course_id = ?`,
      [...writeValues(course), course.startEnrollDate, course.closeEnrollDate, id],
    );
  });
}

export async function setCourseVisibility(id, hidden) {
  const [result] = await db.execute(
    'UPDATE courses SET is_hidden = ? WHERE course_id = ? AND deleted_at IS NULL',
    [Number(hidden), id],
  );
  if (!result.affectedRows) throw new CourseError(404, 'Không tìm thấy khóa học.');
}

export async function deleteCourse(id) {
  const [result] = await db.execute(
    'UPDATE courses SET deleted_at = CURRENT_TIMESTAMP WHERE course_id = ? AND deleted_at IS NULL',
    [id],
  );
  if (!result.affectedRows) throw new CourseError(404, 'Không tìm thấy khóa học.');
}

export async function listCourseEnrollments(id) {
  const [rows] = await db.execute(`
    SELECT ${courseName} AS courseName, enrollments.enrollment_id AS id,
           info.ho_ten AS name, users.email,
           DATE_FORMAT(enrollments.enroll_date, '%Y-%m-%dT%H:%i:%s+07:00') AS enrolledAt,
           enrollments.status
    FROM courses
    LEFT JOIN enrollments ON enrollments.course_id = courses.course_id AND enrollments.deleted_at IS NULL
    LEFT JOIN users ON users.uid = enrollments.uid
    LEFT JOIN info ON info.uid = users.uid
    WHERE courses.course_id = ? AND courses.deleted_at IS NULL
    ORDER BY enrollments.enroll_date DESC, enrollments.id DESC
  `, [id]);
  if (!rows.length) throw new CourseError(404, 'Không tìm thấy khóa học.');
  return { courseName: rows[0].courseName, enrollments: rows.filter((row) => row.id !== null) };
}
