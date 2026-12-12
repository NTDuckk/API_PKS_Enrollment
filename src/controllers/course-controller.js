import * as courses from '../models/course.js';
import { CourseError, readCourse, readCourseId, readCourseSearch } from '../utils/course-validation.js';

const courseId = (req) => readCourseId(req.params.id, 'Mã khóa học');

export async function list(req, res) {
  const search = readCourseSearch(req.query.q ?? '');
  const subjectId = req.query.subjectId == null ? null : readCourseId(req.query.subjectId, 'Môn học');
  res.json({ courses: await courses.listCourses({ search, subjectId }) });
}

export async function options(_req, res) {
  res.json(await courses.listCourseOptions());
}

export async function create(req, res) {
  const id = await courses.createCourse(readCourse(req.body));
  res.status(201).json({ id });
}

export async function update(req, res) {
  await courses.updateCourse(courseId(req), readCourse(req.body));
  res.status(204).end();
}

export async function updateVisibility(req, res) {
  const { hidden } = req.body ?? {};
  if (typeof hidden !== 'boolean') throw new CourseError(400, 'Trạng thái hiển thị không hợp lệ.');
  await courses.setCourseVisibility(courseId(req), hidden);
  res.status(204).end();
}

export async function remove(req, res) {
  await courses.deleteCourse(courseId(req));
  res.status(204).end();
}

export async function enrollments(req, res) {
  res.json(await courses.listCourseEnrollments(courseId(req)));
}
