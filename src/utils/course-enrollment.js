export const countsTowardCapacity = "deleted_at IS NULL AND status IN ('pending', 'confirmed')";
export const enrollmentClock = '(UTC_TIMESTAMP() + INTERVAL 7 HOUR)';

export function enrollmentStatus(start, close) {
  return `CASE
    WHEN ${enrollmentClock} < ${start} THEN 'upcoming'
    WHEN ${enrollmentClock} > ${close} THEN 'closed'
    ELSE 'open'
  END`;
}
