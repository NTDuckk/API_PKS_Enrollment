import { listAvailableCourses } from '../models/course.js';
import { enrollInCourse } from '../models/enrollment.js';
import { readCourseId } from '../utils/course-validation.js';

export async function list(req, res) {
  res.json({ courses: await listAvailableCourses(req.authSession.uid) });
}

export async function enroll(req, res) {
  const courseId = readCourseId(req.params.id, 'Mã khóa học');
  const enrollment = await enrollInCourse(courseId, req.authSession.uid);
  res.status(201).json(enrollment);
}
