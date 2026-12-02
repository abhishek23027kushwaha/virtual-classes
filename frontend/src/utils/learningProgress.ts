import type { Course } from "../types";

const STORAGE_PREFIX = "vc_learning_progress_v1";
const DEFAULT_DAILY_GOAL_MINUTES = 360; // 6 hours

export interface CourseProgressEntry {
  lastLectureId?: string;
  lastLectureIndex: number;
  completedLectureIds: string[];
  updatedAt: string;
}

export interface StoredLearningProgress {
  dailyGoalMinutes: number;
  studiedSecondsByDate: Record<string, number>;
  completedLecturesByDate: Record<string, string[]>;
  courseProgress: Record<string, CourseProgressEntry>;
  lastCourseId?: string;
}

export interface DailyGoalSnapshot {
  studiedMinutes: number;
  goalMinutes: number;
  lessonsToday: number;
  remainingMinutes: number;
  percentComplete: number;
}

export interface ContinueLearningItem {
  course: Course;
  lessonNumber: number;
  totalLessons: number;
  percent: number;
  isEnrolled: boolean;
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getStorageKey(userId?: string): string {
  return `${STORAGE_PREFIX}:${userId || "guest"}`;
}

export function readLearningProgress(userId?: string): StoredLearningProgress {
  const fallback: StoredLearningProgress = {
    dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    studiedSecondsByDate: {},
    completedLecturesByDate: {},
    courseProgress: {},
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredLearningProgress>;
    return {
      dailyGoalMinutes:
        typeof parsed.dailyGoalMinutes === "number" && parsed.dailyGoalMinutes > 0
          ? parsed.dailyGoalMinutes
          : DEFAULT_DAILY_GOAL_MINUTES,
      studiedSecondsByDate: parsed.studiedSecondsByDate ?? {},
      completedLecturesByDate: parsed.completedLecturesByDate ?? {},
      courseProgress: parsed.courseProgress ?? {},
      lastCourseId: parsed.lastCourseId,
    };
  } catch {
    return fallback;
  }
}

function writeLearningProgress(
  userId: string | undefined,
  data: StoredLearningProgress
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getDailyGoalSnapshot(userId?: string): DailyGoalSnapshot {
  const progress = readLearningProgress(userId);
  const today = getTodayKey();
  const studiedSeconds = progress.studiedSecondsByDate[today] ?? 0;
  const studiedMinutes = Math.floor(studiedSeconds / 60);
  const goalMinutes = progress.dailyGoalMinutes || DEFAULT_DAILY_GOAL_MINUTES;
  const remainingMinutes = Math.max(0, goalMinutes - studiedMinutes);
  const percentComplete = Math.min(
    100,
    Math.round((studiedMinutes / goalMinutes) * 100)
  );
  const lessonsToday = (progress.completedLecturesByDate[today] ?? []).length;

  return {
    studiedMinutes,
    goalMinutes,
    lessonsToday,
    remainingMinutes,
    percentComplete,
  };
}

export function recordLectureVisit(
  userId: string | undefined,
  courseId: string,
  lectureId: string,
  lectureIndex: number
): void {
  const progress = readLearningProgress(userId);
  const today = getTodayKey();

  const existingCourse = progress.courseProgress[courseId] ?? {
    lastLectureIndex: 0,
    completedLectureIds: [],
    updatedAt: new Date().toISOString(),
  };

  const completedSet = new Set(existingCourse.completedLectureIds);
  completedSet.add(lectureId);

  progress.courseProgress[courseId] = {
    lastLectureId: lectureId,
    lastLectureIndex: Math.max(0, lectureIndex),
    completedLectureIds: Array.from(completedSet),
    updatedAt: new Date().toISOString(),
  };

  const todayLectures = new Set(progress.completedLecturesByDate[today] ?? []);
  todayLectures.add(lectureId);
  progress.completedLecturesByDate[today] = Array.from(todayLectures);
  progress.lastCourseId = courseId;

  writeLearningProgress(userId, progress);
}

export function addStudySeconds(
  userId: string | undefined,
  seconds: number
): void {
  if (seconds <= 0) return;
  const progress = readLearningProgress(userId);
  const today = getTodayKey();
  progress.studiedSecondsByDate[today] =
    (progress.studiedSecondsByDate[today] ?? 0) + seconds;
  writeLearningProgress(userId, progress);
}

export function updateDailyGoalHours(
  userId: string | undefined,
  hours: number
): DailyGoalSnapshot {
  const safeHours = Math.max(1, Math.min(16, Math.round(hours)));
  const progress = readLearningProgress(userId);
  progress.dailyGoalMinutes = safeHours * 60;
  writeLearningProgress(userId, progress);
  return getDailyGoalSnapshot(userId);
}

export function getContinueLearningItem(
  enrolledRaw: (string | Course)[] | undefined,
  allCourses: Course[],
  userId?: string
): ContinueLearningItem | null {
  const progress = readLearningProgress(userId);

  const enrolledCourses: Course[] = (enrolledRaw ?? [])
    .map((entry) =>
      typeof entry === "string"
        ? allCourses.find((c) => c._id === entry)
        : entry
    )
    .filter((c): c is Course => Boolean(c));

  const pool = enrolledCourses.length > 0 ? enrolledCourses : allCourses;
  if (pool.length === 0) return null;

  const preferred =
    (progress.lastCourseId &&
      pool.find((c) => c._id === progress.lastCourseId)) ||
    pool[0];

  const enriched =
    allCourses.find((c) => c._id === preferred._id) ?? preferred;

  const totalLessons = Math.max(enriched.lectures?.length ?? 0, 1);
  const entry = progress.courseProgress[enriched._id];
  const completedCount = entry?.completedLectureIds.length ?? 0;
  const lessonNumber = entry
    ? Math.min(totalLessons, entry.lastLectureIndex + 1)
    : 1;
  const rawPercent =
    completedCount > 0 ? (completedCount / totalLessons) * 100 : 0;

  return {
    course: enriched,
    lessonNumber,
    totalLessons,
    percent: Number(Math.min(100, rawPercent).toFixed(2)),
    isEnrolled: enrolledCourses.some((c) => c._id === enriched._id),
  };
}
