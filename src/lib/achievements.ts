import { CourseData, ActivityProgress, AssignmentSubmission } from '../types/course';

export type AchievementCategory = 'progress' | 'skills' | 'accuracy' | 'writing' | 'special';

export interface Achievement {
  id: string;
  icon: string;
  category: AchievementCategory;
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

  // Average score
  const avgScore = completedCount > 0
    ? Math.round(completedList.reduce((acc, p) => acc + (p.score || 0), 0) / completedCount)
    : 0;

  // Completed units (100% of activities completed)
  const completedUnits = courseData.sections.filter(s => {
    return s.activities.length > 0 && s.activities.every(a => progressMap[a.id]?.completed);
  }).length;

  // Units attempted (at least 1 activity completed)
  const unitsAttempted = courseData.sections.filter(s => {
    return s.activities.some(a => progressMap[a.id]?.completed);
  }).length;

  // Completed activities by skill types
  const vocabCount = completedList.filter(p => {
    const act = allActs.find(a => a.id === p.activityId);
    return act && /vocabular/i.test(act.title);
  }).length;

  const grammarCount = completedList.filter(p => {
    const act = allActs.find(a => a.id === p.activityId);
    return act && /gramatic/i.test(act.title);
  }).length;

  const dialogCount = completedList.filter(p => {
    const act = allActs.find(a => a.id === p.activityId);
    return act && /dialog/i.test(act.title);
  }).length;

  const readingCount = completedList.filter(p => {
    const act = allActs.find(a => a.id === p.activityId);
    return act && /lectur/i.test(act.title);
  }).length;

  const audioCount = completedList.filter(p => {
    const act = allActs.find(a => a.id === p.activityId);
    return (
      act &&
      ((act.audioTracks && act.audioTracks.length > 0) ||
        (act.audioFiles && act.audioFiles.length > 0) ||
        (act.media && act.media.length > 0) ||
        /audio/i.test(act.bodyHtml || ''))
    );
  }).length;

  // Submissions
  const topGradeSubs = submissions.filter(s => s.status === 'reviewed' && (s.grade || 0) >= 9);
  const aiAssistedSubs = submissions.filter(s => !!s.aiEvaluation);

  // Attempts by single day
  const attemptsByDay: Record<string, number> = {};
  completedList.forEach(p => {
    if (p.lastAttemptAt) {
      const day = p.lastAttemptAt.split('T')[0];
      attemptsByDay[day] = (attemptsByDay[day] || 0) + 1;
    }
  });
  const maxInOneDay = Object.keys(attemptsByDay).length > 0 ? Math.max(...Object.values(attemptsByDay)) : 0;
  const halfCourseTarget = Math.max(1, Math.ceil(totalActs * 0.5));

  return [
    // --- Progress & Milestones ---
    {
      id: 'first_step',
      icon: '🚀',
      category: 'progress',
      titleKey: 'achieve_first_step_title',
      descKey: 'achieve_first_step_desc',
      unlocked: completedCount >= 1,
      progress: Math.min(100, Math.round((completedCount / 1) * 100)),
      progressText: `${Math.min(1, completedCount)} / 1`
    },
    {
      id: 'ten_lessons',
      icon: '📚',
      category: 'progress',
      titleKey: 'achieve_ten_lessons_title',
      descKey: 'achieve_ten_lessons_desc',
      unlocked: completedCount >= 10,
      progress: Math.min(100, Math.round((completedCount / 10) * 100)),
      progressText: `${Math.min(10, completedCount)} / 10`
    },
    {
      id: 'twenty_five_lessons',
      icon: '🥉',
      category: 'progress',
      titleKey: 'achieve_twenty_five_lessons_title',
      descKey: 'achieve_twenty_five_lessons_desc',
      unlocked: completedCount >= 25,
      progress: Math.min(100, Math.round((completedCount / 25) * 100)),
      progressText: `${Math.min(25, completedCount)} / 25`
    },
    {
      id: 'fifty_lessons',
      icon: '⚡',
      category: 'progress',
      titleKey: 'achieve_fifty_lessons_title',
      descKey: 'achieve_fifty_lessons_desc',
      unlocked: completedCount >= 50,
      progress: Math.min(100, Math.round((completedCount / 50) * 100)),
      progressText: `${Math.min(50, completedCount)} / 50`
    },
    {
      id: 'hundred_lessons',
      icon: '🥈',
      category: 'progress',
      titleKey: 'achieve_hundred_lessons_title',
      descKey: 'achieve_hundred_lessons_desc',
      unlocked: completedCount >= 100,
      progress: Math.min(100, Math.round((completedCount / 100) * 100)),
      progressText: `${Math.min(100, completedCount)} / 100`
    },
    {
      id: 'course_half',
      icon: '🏔️',
      category: 'progress',
      titleKey: 'achieve_course_half_title',
      descKey: 'achieve_course_half_desc',
      unlocked: completedCount >= halfCourseTarget,
      progress: Math.min(100, Math.round((completedCount / halfCourseTarget) * 100)),
      progressText: `${Math.min(halfCourseTarget, completedCount)} / ${halfCourseTarget}`
    },
    {
      id: 'unit_master',
      icon: '🏆',
      category: 'progress',
      titleKey: 'achieve_unit_master_title',
      descKey: 'achieve_unit_master_desc',
      unlocked: completedUnits >= 1,
      progress: Math.min(100, Math.round((completedUnits / 1) * 100)),
      progressText: `${Math.min(1, completedUnits)} / 1`
    },
    {
      id: 'three_units',
      icon: '🌟',
      category: 'progress',
      titleKey: 'achieve_three_units_title',
      descKey: 'achieve_three_units_desc',
      unlocked: completedUnits >= 3,
      progress: Math.min(100, Math.round((completedUnits / 3) * 100)),
      progressText: `${Math.min(3, completedUnits)} / 3`
    },

    // --- Skills ---
    {
      id: 'vocab_master',
      icon: '🗂️',
      category: 'skills',
      titleKey: 'achieve_vocab_master_title',
      descKey: 'achieve_vocab_master_desc',
      unlocked: vocabCount >= 15,
      progress: Math.min(100, Math.round((vocabCount / 15) * 100)),
      progressText: `${Math.min(15, vocabCount)} / 15`
    },
    {
      id: 'grammar_guru',
      icon: '📐',
      category: 'skills',
      titleKey: 'achieve_grammar_guru_title',
      descKey: 'achieve_grammar_guru_desc',
      unlocked: grammarCount >= 15,
      progress: Math.min(100, Math.round((grammarCount / 15) * 100)),
      progressText: `${Math.min(15, grammarCount)} / 15`
    },
    {
      id: 'dialogue_pro',
      icon: '💬',
      category: 'skills',
      titleKey: 'achieve_dialogue_pro_title',
      descKey: 'achieve_dialogue_pro_desc',
      unlocked: dialogCount >= 15,
      progress: Math.min(100, Math.round((dialogCount / 15) * 100)),
      progressText: `${Math.min(15, dialogCount)} / 15`
    },
    {
      id: 'reading_star',
      icon: '👓',
      category: 'skills',
      titleKey: 'achieve_reading_star_title',
      descKey: 'achieve_reading_star_desc',
      unlocked: readingCount >= 10,
      progress: Math.min(100, Math.round((readingCount / 10) * 100)),
      progressText: `${Math.min(10, readingCount)} / 10`
    },
    {
      id: 'audio_listener',
      icon: '🎧',
      category: 'skills',
      titleKey: 'achieve_audio_listener_title',
      descKey: 'achieve_audio_listener_desc',
      unlocked: audioCount >= 15,
      progress: Math.min(100, Math.round((audioCount / 15) * 100)),
      progressText: `${Math.min(15, audioCount)} / 15`
    },

    // --- Accuracy & Mastery ---
    {
      id: 'perfect_ten',
      icon: '🎯',
      category: 'accuracy',
      titleKey: 'achieve_perfect_ten_title',
      descKey: 'achieve_perfect_ten_desc',
      unlocked: perfectCount >= 10,
      progress: Math.min(100, Math.round((perfectCount / 10) * 100)),
      progressText: `${Math.min(10, perfectCount)} / 10`
    },
    {
      id: 'perfect_twenty_five',
      icon: '🏹',
      category: 'accuracy',
      titleKey: 'achieve_perfect_twenty_five_title',
      descKey: 'achieve_perfect_twenty_five_desc',
      unlocked: perfectCount >= 25,
      progress: Math.min(100, Math.round((perfectCount / 25) * 100)),
      progressText: `${Math.min(25, perfectCount)} / 25`
    },
    {
      id: 'high_accuracy',
      icon: '🏅',
      category: 'accuracy',
      titleKey: 'achieve_high_accuracy_title',
      descKey: 'achieve_high_accuracy_desc',
      unlocked: completedCount >= 20 && avgScore >= 90,
      progress: completedCount >= 20
        ? Math.min(100, Math.round((avgScore / 90) * 100))
        : Math.min(100, Math.round((completedCount / 20) * 50)),
      progressText: completedCount >= 20 ? `${avgScore}% (min 90%)` : `${completedCount}/20 lecții`
    },
    {
      id: 'hundred_answers',
      icon: '🧠',
      category: 'accuracy',
      titleKey: 'achieve_hundred_answers_title',
      descKey: 'achieve_hundred_answers_desc',
      unlocked: totalCorrectGaps >= 100,
      progress: Math.min(100, Math.round((totalCorrectGaps / 100) * 100)),
      progressText: `${Math.min(100, totalCorrectGaps)} / 100`
    },
    {
      id: 'three_hundred_answers',
      icon: '💡',
      category: 'accuracy',
      titleKey: 'achieve_three_hundred_answers_title',
      descKey: 'achieve_three_hundred_answers_desc',
      unlocked: totalCorrectGaps >= 300,
      progress: Math.min(100, Math.round((totalCorrectGaps / 300) * 100)),
      progressText: `${Math.min(300, totalCorrectGaps)} / 300`
    },
    {
      id: 'five_hundred_answers',
      icon: '📖',
      category: 'accuracy',
      titleKey: 'achieve_five_hundred_answers_title',
      descKey: 'achieve_five_hundred_answers_desc',
      unlocked: totalCorrectGaps >= 500,
      progress: Math.min(100, Math.round((totalCorrectGaps / 500) * 100)),
      progressText: `${Math.min(500, totalCorrectGaps)} / 500`
    },

    // --- Writing & Essays ---
    {
      id: 'first_essay',
      icon: '✍️',
      category: 'writing',
      titleKey: 'achieve_first_essay_title',
      descKey: 'achieve_first_essay_desc',
      unlocked: submissions.length >= 1,
      progress: Math.min(100, submissions.length >= 1 ? 100 : 0),
      progressText: `${Math.min(1, submissions.length)} / 1`
    },
    {
      id: 'three_essays',
      icon: '📝',
      category: 'writing',
      titleKey: 'achieve_three_essays_title',
      descKey: 'achieve_three_essays_desc',
      unlocked: submissions.length >= 3,
      progress: Math.min(100, Math.round((submissions.length / 3) * 100)),
      progressText: `${Math.min(3, submissions.length)} / 3`
    },
    {
      id: 'essay_expert',
      icon: '💎',
      category: 'writing',
      titleKey: 'achieve_essay_expert_title',
      descKey: 'achieve_essay_expert_desc',
      unlocked: topGradeSubs.length >= 1,
      progress: Math.min(100, topGradeSubs.length >= 1 ? 100 : 0),
      progressText: `${Math.min(1, topGradeSubs.length)} / 1`
    },
    {
      id: 'ai_collaborator',
      icon: '🤖',
      category: 'writing',
      titleKey: 'achieve_ai_collaborator_title',
      descKey: 'achieve_ai_collaborator_desc',
      unlocked: aiAssistedSubs.length >= 1,
      progress: Math.min(100, aiAssistedSubs.length >= 1 ? 100 : 0),
      progressText: `${Math.min(1, aiAssistedSubs.length)} / 1`
    },

    // --- Special & Exploration ---
    {
      id: 'explorer',
      icon: '🧭',
      category: 'special',
      titleKey: 'achieve_explorer_title',
      descKey: 'achieve_explorer_desc',
      unlocked: unitsAttempted >= 5,
      progress: Math.min(100, Math.round((unitsAttempted / 5) * 100)),
      progressText: `${Math.min(5, unitsAttempted)} / 5`
    },
    {
      id: 'five_units',
      icon: '🎖️',
      category: 'special',
      titleKey: 'achieve_five_units_title',
      descKey: 'achieve_five_units_desc',
      unlocked: completedUnits >= 5,
      progress: Math.min(100, Math.round((completedUnits / 5) * 100)),
      progressText: `${Math.min(5, completedUnits)} / 5`
    },
    {
      id: 'unstoppable',
      icon: '🔥',
      category: 'special',
      titleKey: 'achieve_unstoppable_title',
      descKey: 'achieve_unstoppable_desc',
      unlocked: maxInOneDay >= 5,
      progress: Math.min(100, Math.round((maxInOneDay / 5) * 100)),
      progressText: `${Math.min(5, maxInOneDay)} / 5 într-o zi`
    }
  ];
}
