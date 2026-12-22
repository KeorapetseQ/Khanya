"use client";

import { describeGap, evaluateCourse } from "@/lib/eligibility";
import { useStudentProfile } from "@/lib/storage";
import type { Course } from "@/lib/types";

/** Shows "You qualify" / "Almost" for one course, based on the saved results. */
export function CourseStatus({ course }: { course: Course }) {
  const profile = useStudentProfile();
  if (!profile || profile.results.length === 0) return null;
  const e = evaluateCourse(profile.results, course);
  if (e.status === "unknown") {
    return <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">Requirements not published</span>;
  }
  if (e.status === "eligible") {
    return <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800 dark:bg-leaf-500/15 dark:text-leaf-400">✓ You qualify</span>;
  }
  if (e.status === "almost") {
    return (
      <span
        className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-400/15 dark:text-amber-200"
        title={e.gaps.map(describeGap).join("; ")}
      >
        Almost — {e.gaps.map(describeGap).join("; ")}
      </span>
    );
  }
  return <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">Not yet</span>;
}
