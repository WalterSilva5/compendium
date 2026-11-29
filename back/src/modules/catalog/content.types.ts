export interface Exercise {
  type: string;
  question: string;
  hint?: string;
  choices?: string[];
  answer?: string;
  explanation?: string;
}

export interface LessonEntry {
  id: string;
  category: string;
  course: string;
  emoji: string;
  title: string;
  summary: string;
  level: string;
  minutes: number;
  order: number;
  symbol: string;
  objectives: string[];
  takeaways: string[];
  sources: string[];
  exercise: Exercise | null;
  body: string;
  text: string;
  file: string;
}

export interface CourseEntry {
  id: string;
  label: string;
  emoji: string;
  tagline: string;
  description: string;
  goals: string[];
  order: number;
  total: number;
  minutesTotal: number;
  lessons: LessonEntry[];
}

export interface CategoryEntry {
  id: string;
  label: string;
  emoji: string;
  description: string;
  order: number;
  total: number;
  minutesTotal: number;
  courses: CourseEntry[];
}

/** Formato de `content/index.json` gerado por `scripts/build-content.mjs`. */
export interface ContentIndex {
  version: number;
  generatedAt: string;
  totals: { categories: number; courses: number; lessons: number; minutes: number };
  categories: Array<{
    id: string;
    label: string;
    emoji: string;
    description: string;
    order: number;
    total: number;
    minutesTotal: number;
    courses: Array<{
      id: string;
      label: string;
      emoji: string;
      tagline: string;
      description: string;
      goals: string[];
      order: number;
      total: number;
      minutesTotal: number;
      lessonIds: string[];
    }>;
  }>;
  lessons: Record<string, LessonEntry>;
}
