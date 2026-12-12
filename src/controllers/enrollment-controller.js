import { findMyEnrollment, listAvailableCourses, listMyEnrollments } from '../models/course.js';
import { enrollInCourse } from '../models/enrollment.js';
import { readCourseId } from '../utils/course-validation.js';

export async function list(req, res) {
  res.json({ courses: await listAvailableCourses(req.authSession.uid) });
}

export async function listMine(req, res) {
  res.json({ enrollments: await listMyEnrollments(req.authSession.uid) });
}

export async function detailMine(req, res) {
  const { enrollmentId } = req.params;
  const enrollment = enrollmentId.trim() && Array.from(enrollmentId).length <= 50
    ? await findMyEnrollment(req.authSession.uid, enrollmentId)
    : null;
  if (!enrollment) return res.status(404).json({ message: 'Không tìm thấy lượt ghi danh.' });
  res.json(enrollment);
}

export async function enroll(req, res) {
  const courseId = readCourseId(req.params.id, 'Mã khóa học');
  const enrollment = await enrollInCourse(courseId, req.authSession.uid);
  res.status(201).json(enrollment);
}
