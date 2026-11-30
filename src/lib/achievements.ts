import { CourseData, ActivityProgress, AssignmentSubmission } from '../types/course';

export interface Achievement {
  id: string;
  icon: string;
  titleKey: string;
  descKey: string;
  unlocked: boolean;
  progress: number; // 0 to 100
  progressText: string;
}

export function computeAchievements(
  courseData: CourseData,
  progressMap: Record<string, ActivityProgress>,
  submissions: AssignmentSubmission[]
): Achievement[] {
  const allActs = courseData.sections.flatMap(s => s.activities);
  const totalActs = allActs.length;
  const completedList = Object.values(progressMap).filter(p => p?.completed);
  const completedCount = completedList.length;

  const perfectCount = completedList.filter(p => (p.score || 0) === 100).length;
  const totalCorrectGaps = completedList.reduce((acc, p) => acc + (p.correctCount || 0), 0);

  // Units 100% completed
  const completedUnits = courseData.sections.filter(s => {
    return s.activities.length > 0 && s.activities.every(a => progressMap[a.id]?.completed);
  }).length;

  const reviewedSubs = submissions.filter(s => s.status === 'reviewed');
  const topGradeSubs = submissions.filter(s => s.status === 'reviewed' && (s.grade || 0) >= 9);

  return [
    {
      id: 'first_step',
      icon: '🚀',
      titleKey: 'achieve_first_step_title',
      descKey: 'achieve_first_step_desc',
      unlocked: completedCount >= 1,
      progress: Math.min(100, (completedCount / 1) * 100),
      progressText: `${Math.min(1, completedCount)} / 1`
    },
    {
      id: 'ten_lessons',
      icon: '📚',
      titleKey: 'achieve_ten_lessons_title',
      descKey: 'achieve_ten_lessons_desc',
      unlocked: completedCount >= 10,
      progress: Math.min(100, Math.round((completedCount / 10) * 100)),
      progressText: `${Math.min(10, completedCount)} / 10`
    },
    {
      id: 'fifty_lessons',
      icon: '⚡',
      titleKey: 'achieve_fifty_lessons_title',
      descKey: 'achieve_fifty_lessons_desc',
      unlocked: completedCount >= 50,
      progress: Math.min(100, Math.round((completedCount / 50) * 100)),
      progressText: `${Math.min(50, completedCount)} / 50`
    },
    {
      id: 'unit_master',
      icon: '🏆',
      titleKey: 'achieve_unit_master_title',
      descKey: 'achieve_unit_master_desc',
      unlocked: completedUnits >= 1,
      progress: Math.min(100, Math.round((completedUnits / 1) * 100)),
      progressText: `${Math.min(1, completedUnits)} / 1`
    },
    {
      id: 'three_units',
      icon: '🌟',
      titleKey: 'achieve_three_units_title',
      descKey: 'achieve_three_units_desc',
      unlocked: completedUnits >= 3,
      progress: Math.min(100, Math.round((completedUnits / 3) * 100)),
      progressText: `${Math.min(3, completedUnits)} / 3`
    },
    {
      id: 'perfect_ten',
      icon: '🎯',
      titleKey: 'achieve_perfect_ten_title',
      descKey: 'achieve_perfect_ten_desc',
      unlocked: perfectCount >= 10,
      progress: Math.min(100, Math.round((perfectCount / 10) * 100)),
      progressText: `${Math.min(10, perfectCount)} / 10`
    },
    {
      id: 'hundred_answers',
      icon: '🧠',
      titleKey: 'achieve_hundred_answers_title',
      descKey: 'achieve_hundred_answers_desc',
      unlocked: totalCorrectGaps >= 100,
      progress: Math.min(100, Math.round((totalCorrectGaps / 100) * 100)),
      progressText: `${Math.min(100, totalCorrectGaps)} / 100`
    },
    {
      id: 'first_essay',
      icon: '✍️',
      titleKey: 'achieve_first_essay_title',
      descKey: 'achieve_first_essay_desc',
      unlocked: submissions.length >= 1,
      progress: Math.min(100, submissions.length >= 1 ? 100 : 0),
      progressText: `${Math.min(1, submissions.length)} / 1`
    },
    {
      id: 'essay_expert',
      icon: '💎',
      titleKey: 'achieve_essay_expert_title',
      descKey: 'achieve_essay_expert_desc',
      unlocked: topGradeSubs.length >= 1,
      progress: Math.min(100, topGradeSubs.length >= 1 ? 100 : 0),
      progressText: `${Math.min(1, topGradeSubs.length)} / 1`
    }
  ];
}
