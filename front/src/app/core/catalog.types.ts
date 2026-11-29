/** Tipos do acervo/ensino consumidos pelas telas do Compendium. */

export interface CourseStats {
  total: number;
  completed: number;
  percent: number;
  minutesTotal: number;
  minutesDone: number;
}

export interface CourseCard extends CourseStats {
  id: string;
  label: string;
  emoji: string;
  tagline?: string;
  description?: string;
}

export interface CategoryView extends CourseStats {
  id: string;
  label: string;
  emoji: string;
  description?: string;
  courses: CourseCard[];
}

export interface ContinueRef {
  lessonId: string;
  title: string;
  emoji: string;
  categoryId: string;
  categoryLabel: string;
  courseId: string;
  courseLabel: string;
}

export interface HomeResponse {
  totals: CourseStats;
  streak: number;
  continue: ContinueRef | null;
  categories: CategoryView[];
}

export interface CategoriesResponse {
  totals: CourseStats;
  categories: CategoryView[];
}

export interface LessonSummary {
  id: string;
  emoji: string;
  title: string;
  summary: string;
  level: string;
  minutes: number;
  order: number;
  attempts: number;
  correct: boolean;
  completed: boolean;
  completedAt: string | null;
}

export interface SearchResult extends LessonSummary {
  categoryId: string;
  categoryLabel: string;
  courseId: string;
  courseLabel: string;
  snippet: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
}

export interface CourseResponse {
  category: { id: string; label: string; emoji: string };
  course: {
    id: string;
    label: string;
    emoji: string;
    tagline: string;
    description: string;
    goals: string[];
  };
  stats: CourseStats;
  lessons: LessonSummary[];
}

export interface Exercise {
  type: string;
  question: string;
  hint?: string;
  choices?: string[];
  answer?: string;
  explanation?: string;
}

export interface LessonNav {
  id: string;
  title: string;
  emoji: string;
}

export interface LessonResponse {
  id: string;
  emoji: string;
  title: string;
  summary: string;
  level: string;
  minutes: number;
  objectives: string[];
  takeaways: string[];
  sources: string[];
  exercise: Exercise | null;
  body: string;
  graded: boolean;
  categoryId: string;
  categoryLabel: string;
  courseId: string;
  courseLabel: string;
  position: { index: number; total: number } | null;
  prevLesson: LessonNav | null;
  nextLesson: LessonNav | null;
  progress: { attempts: number; correct: boolean; completedAt: string | null };
}

export interface Goal {
  id: string;
  title: string;
  kind: 'lessons' | 'minutes' | 'course' | 'streak' | string;
  target: number;
  courseId: string | null;
  scopeLabel: string;
  deadline: string | null;
  current: number;
  percent: number;
  done: boolean;
  overdue: boolean;
  daysLeft: number | null;
  createdAt: string;
}

export interface MetricsResponse {
  generatedAt: string;
  totals: CourseStats;
  streak: number;
  recent: Array<{ date: string; count: number }>;
  byCategory: Array<CourseStats & { id: string; label: string; emoji: string; courses: Array<CourseStats & { id: string; label: string; emoji: string }> }>;
  byCourse: Array<CourseStats & { categoryId: string; categoryLabel: string; courseId: string; courseLabel: string; emoji: string }>;
  goals: Goal[];
}

export interface AnswerResponse {
  correct: boolean;
  graded: boolean;
  expected: string;
  explanation: string;
  attempts?: number;
  done?: boolean;
}

export interface TreeLesson {
  id: string;
  title: string;
  emoji: string;
  level: string;
  minutes: number;
  order: number;
  completed: boolean;
}

export interface TreeCourse extends CourseStats {
  id: string;
  label: string;
  emoji: string;
  tagline: string;
  order: number;
  lessons: TreeLesson[];
}

export interface TreeCategory extends CourseStats {
  id: string;
  label: string;
  emoji: string;
  description: string;
  order: number;
  courses: TreeCourse[];
}

export interface TreeResponse {
  totals: CourseStats;
  categories: TreeCategory[];
}
