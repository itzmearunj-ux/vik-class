export type Subject =
  | 'Maths'
  | 'English'
  | 'Science'
  | 'CS'
  | 'SST'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Accountancy'
  | 'Economics'
  | 'Business Studies'
  | 'Computer Science';

export interface LiveSlot {
  id: string;
  time: string;
  topic: string;
  teacher: string;
}

export interface Course {
  id: string;
  classLevel: number;
  title: string;
  badge?: 'Free' | 'Hot';
  originalPrice?: number;
  price: number;
  subjects: Subject[];
  startDate: string;
  endDate: string;
  mode: string;
  students: number;
  rating: number;
  teacher: string;
  description: string;
  curriculum: string[];
  nextLive?: LiveSlot;
}

export interface LiveSession extends LiveSlot {
  courseId: string;
  courseTitle: string;
  classLevel: number;
  subject: Subject;
}

const TEACHERS = [
  'Ms. Ananya Sharma',
  'Mr. Rahul Verma',
  'Ms. Priya Nair',
  'Mr. Arjun Mehta',
  'Ms. Kavya Iyer',
  'Mr. Dev Patel',
];

const SUBJECTS_JUNIOR: Subject[][] = [
  ['Maths', 'English', 'Science', 'CS', 'SST'],
  ['Maths', 'English', 'Science'],
  ['Maths', 'English'],
];

const SUBJECTS_SENIOR: Subject[][] = [
  ['Maths', 'Physics', 'Chemistry'],
  ['Physics', 'Chemistry', 'Maths'],
  ['Chemistry', 'Maths', 'Physics'],
];

function subjectsFor(cls: number): Subject[] {
  const pool = cls <= 8 ? SUBJECTS_JUNIOR : SUBJECTS_SENIOR;
  return pool[(cls + 1) % pool.length];
}

function teacherFor(cls: number, i: number): string {
  return TEACHERS[(cls * 3 + i * 2) % TEACHERS.length];
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function buildCourses(): Course[] {
  const courses: Course[] = [];
  for (let cls = 1; cls <= 12; cls++) {
    const subs = subjectsFor(cls);
    const label = `Class ${cls}`;
    const roman = ROMAN[cls - 1];

    courses.push({
      id: `c${cls}-bootcamp`,
      classLevel: cls,
      title: `Master Core Concepts With Star Teachers in 2 Days`,
      badge: 'Free',
      price: 0,
      subjects: subs,
      startDate: '14 Dec',
      endDate: '16 Dec',
      mode: 'Live Interactive',
      students: 12000 + cls * 800,
      rating: 4.6 + (cls % 3) * 0.1,
      teacher: teacherFor(cls, 0),
      description:
        'A free 2-day live bootcamp covering the most important concepts of the term. Perfect for a quick revision before exams.',
      curriculum: subs.map((s) => `${s}: Foundation revision & key formulas`),
      nextLive: {
        id: `s-${cls}-1`,
        time: 'Today, 4:00 PM',
        topic: 'Core concepts recap',
        teacher: teacherFor(cls, 0),
      },
    });

    courses.push({
      id: `c${cls}-thinking`,
      classLevel: cls,
      title: 'Thinking Power Camp: Activate Potential',
      badge: 'Hot',
      originalPrice: 999,
      price: 149,
      subjects: subs.slice(0, 3),
      startDate: '21 Dec',
      endDate: '26 Dec',
      mode: 'Live Interactive',
      students: 5000 + cls * 400,
      rating: 4.7,
      teacher: teacherFor(cls, 1),
      description:
        'A 6-day intensive camp to sharpen logical reasoning, problem-solving and exam temperament through daily live challenges.',
      curriculum: [
        'Day 1: Logical reasoning warm-up',
        'Day 2-3: Problem-solving drills',
        'Day 4-5: Timed mock challenges',
        'Day 6: Performance review & roadmap',
      ],
      nextLive: {
        id: `s-${cls}-2`,
        time: 'Tomorrow, 10:00 AM',
        topic: 'Logical reasoning masterclass',
        teacher: teacherFor(cls, 1),
      },
    });

    courses.push({
      id: `c${cls}-full`,
      classLevel: cls,
      title: `LIVE Interactive Full Syllabus Course for ${label} (2027-28)`,
      price: 29999 + cls * 700,
      subjects: subs,
      startDate: '29 Mar, 2027',
      endDate: '4 Mar, 2028',
      mode: 'Live Interactive',
      students: 800 + cls * 60,
      rating: 4.8,
      teacher: teacherFor(cls, 2),
      description:
        'The complete school-year course with daily live classes, recorded backups, weekly tests and personal doubt support from star faculty.',
      curriculum: [
        'Full NCERT syllabus coverage',
        'Daily 1-hour live classes',
        'Weekly assessments & report cards',
        '24x7 doubt support',
      ],
      nextLive: {
        id: `s-${cls}-3`,
        time: 'Sat, 11:00 AM',
        topic: 'Chapter 1: Fundamentals',
        teacher: teacherFor(cls, 2),
      },
    });

    courses.push({
      id: `c${cls}-headstart`,
      classLevel: cls,
      title: `Headstart Course of ${label}`,
      price: 7999 + cls * 200,
      subjects: subs.slice(0, 3),
      startDate: '29 Mar, 2027',
      endDate: '29 Mar, 2027',
      mode: 'Live Interactive',
      students: 300 + cls * 30,
      rating: 4.5,
      teacher: teacherFor(cls, 3),
      description:
        'A single-day orientation live class to get ahead of the academic year — meet teachers, understand the course structure and set goals.',
      curriculum: ['Orientation to new syllabus', 'Goal-setting session', 'Meet the faculty'],
    });

    courses.push({
      id: `c${cls}-crash`,
      classLevel: cls,
      title: `${subs[0]} Crash Course for ${label} ${roman}: ${cls % 2 === 0 ? 'Even' : 'Odd'} Semester`,
      originalPrice: 1499,
      price: 499 + cls * 25,
      subjects: [subs[0]],
      startDate: '5 Jan',
      endDate: '12 Jan',
      mode: 'Live Interactive',
      students: 2000 + cls * 150,
      rating: 4.4,
      teacher: teacherFor(cls, 4),
      description:
        'An 8-day crash course covering the entire semester syllabus with daily practice problems and a final mock test.',
      curriculum: [
        'Complete semester syllabus',
        'Daily practice worksheets',
        'Doubt-clearing sessions',
        'Final mock test with analysis',
      ],
      nextLive: {
        id: `s-${cls}-4`,
        time: 'Sun, 5:30 PM',
        topic: 'Important derivations',
        teacher: teacherFor(cls, 4),
      },
    });

    courses.push({
      id: `c${cls}-doubt`,
      classLevel: cls,
      title: `Weekend Doubt-Clearance Batch — ${label}`,
      badge: 'Hot',
      price: 299,
      subjects: subs,
      startDate: 'Every Sat-Sun',
      endDate: 'Ongoing',
      mode: 'Live Interactive',
      students: 3500 + cls * 200,
      rating: 4.3,
      teacher: teacherFor(cls, 5),
      description:
        'Join live weekend batches to clear doubts across all subjects with teachers and toppers.',
      curriculum: ['Saturday: Maths & Science doubts', 'Sunday: English & SST doubts'],
      nextLive: {
        id: `s-${cls}-5`,
        time: 'Sun, 9:00 AM',
        topic: 'Open doubt session',
        teacher: teacherFor(cls, 5),
      },
    });
  }
  return courses;
}

export const COURSES: Course[] = buildCourses();

export const CLASS_LEVELS = Array.from({ length: 12 }, (_, i) => i + 1);

export function getCourse(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id);
}

export function coursesForClass(cls: number): Course[] {
  return COURSES.filter((c) => c.classLevel === cls);
}

export function liveSessionsFor(courses: Course[]): LiveSession[] {
  return courses
    .filter((c): c is Course & { nextLive: LiveSlot } => !!c.nextLive)
    .map((c) => ({
      ...c.nextLive,
      courseId: c.id,
      courseTitle: c.title,
      classLevel: c.classLevel,
      subject: c.subjects[0],
    }));
}

export function allLiveSessions(): LiveSession[] {
  return liveSessionsFor(COURSES);
}
