import React, { useState, useEffect, useMemo } from 'react';
import { CourseData, ActivityProgress, AssignmentSubmission } from '../types/course';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { computeAchievements, Achievement } from '../lib/achievements';
import {
  User,
  X,
  GraduationCap,
  Award,
  CheckCircle2,
  Clock,
  BookOpen,
  Send,
  AlertCircle,
  Search,
  Calendar,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Info,
  Trophy,
  Layers,
  Sparkles
} from 'lucide-react';

export interface StudentCardTarget {
  id: string;
  name: string;
  email: string;
  role?: string;
  createdAt?: string;
}

interface StudentCardModalProps {
  student: StudentCardTarget;
  courseData: CourseData;
  onClose: () => void;
  onSelectActivity?: (activityId: string) => void;
}

export const StudentCardModal: React.FC<StudentCardModalProps> = ({
  student,
  courseData,
  onClose,
  onSelectActivity
}) => {
  const { getStudentProgress, allSubmissions } = useAuth();
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [progressMap, setProgressMap] = useState<Record<string, ActivityProgress>>({});
  const [activeTab, setActiveTab] = useState<'exercises' | 'achievements' | 'submissions' | 'weak'>('exercises');
  const [searchFilter, setSearchFilter] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [achieveCategory, setAchieveCategory] = useState<'all' | 'progress' | 'skills' | 'accuracy' | 'writing' | 'special'>('all');
  const [expandedAchieveCategories, setExpandedAchieveCategories] = useState<Record<string, boolean>>({
    progress: true,
    skills: true,
    accuracy: true,
    writing: true,
    special: true
  });

  const toggleAchieveCategory = (catId: string) => {
    setExpandedAchieveCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const expandAllAchieveCategories = () => {
    setExpandedAchieveCategories({
      progress: true,
      skills: true,
      accuracy: true,
      writing: true,
      special: true
    });
  };

  const collapseAllAchieveCategories = () => {
    setExpandedAchieveCategories({});
  };

  // Fetch student progress on mount
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getStudentProgress(student.id)
      .then(map => {
        if (isMounted) {
          setProgressMap(map || {});
          setLoading(false);
        }
      })
      .catch(err => {
        console.warn('Student progress fetch error:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [student.id, getStudentProgress]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Map of all course activities
  const flatActivities = useMemo(() => {
    const list: { sectionId: string; sectionTitle: string; activity: any }[] = [];
    courseData.sections.forEach(s => {
      s.activities.forEach(a => {
        list.push({
          sectionId: s.sectionId,
          sectionTitle: s.title,
          activity: a
        });
      });
    });
    return list;
  }, [courseData]);

  const totalCourseActivities = flatActivities.length;

  // Completed activities
  const completedEntries = Object.values(progressMap).filter(p => p?.completed);
  const completedCount = completedEntries.length;
  const overallPercent = totalCourseActivities > 0
    ? Math.round((completedCount / totalCourseActivities) * 100)
    : 0;

  // Average score on interactive exercises
  const averageScore = completedEntries.length > 0
    ? Math.round(completedEntries.reduce((acc, p) => acc + (p.score || 0), 0) / completedEntries.length)
    : 0;

  // Total correct items in gaps / quizzes
  const totalCorrectAnswers = completedEntries.reduce((acc, p) => acc + (p.correctCount || 0), 0);

  // Submissions sent by this student
  const studentEmailClean = student.email.trim().toLowerCase();
  const studentSubmissions: AssignmentSubmission[] = allSubmissions.filter(
    s => s.userId === student.id || (s.userEmail && s.userEmail.trim().toLowerCase() === studentEmailClean)
  );

  // Reviewed submissions with grades
  const reviewedSubmissions = studentSubmissions.filter(s => s.status === 'reviewed' && s.grade !== undefined);
  const averageGrade = reviewedSubmissions.length > 0
    ? (reviewedSubmissions.reduce((acc, s) => acc + (s.grade || 0), 0) / reviewedSubmissions.length).toFixed(1)
    : null;

  // Weak activities (score < 80%)
  const weakEntries = completedEntries.filter(p => (p.score || 0) < 80);

  // Achievements calculation
  const achievements = useMemo(
    () => computeAchievements(courseData, progressMap, studentSubmissions),
    [courseData, progressMap, studentSubmissions]
  );
  const unlockedAchievementsCount = achievements.filter(a => a.unlocked).length;

  const filteredAchievements = useMemo(() => {
    if (achieveCategory === 'all') return achievements;
    return achievements.filter(a => a.category === achieveCategory);
  }, [achievements, achieveCategory]);

  const categories: { id: 'all' | 'progress' | 'skills' | 'accuracy' | 'writing' | 'special'; labelKey: string }[] = [
    { id: 'all', labelKey: 'achieve_cat_all' },
    { id: 'progress', labelKey: 'achieve_cat_progress' },
    { id: 'skills', labelKey: 'achieve_cat_skills' },
    { id: 'accuracy', labelKey: 'achieve_cat_accuracy' },
    { id: 'writing', labelKey: 'achieve_cat_writing' },
    { id: 'special', labelKey: 'achieve_cat_special' }
  ];

  const achieveAccordionSections: { id: 'progress' | 'skills' | 'accuracy' | 'writing' | 'special'; icon: string; labelKey: string }[] = [
    { id: 'progress', icon: '📈', labelKey: 'achieve_cat_progress' },
    { id: 'skills', icon: '🎯', labelKey: 'achieve_cat_skills' },
    { id: 'accuracy', icon: '🏹', labelKey: 'achieve_cat_accuracy' },
    { id: 'writing', icon: '✍️', labelKey: 'achieve_cat_writing' },
    { id: 'special', icon: '🌟', labelKey: 'achieve_cat_special' }
  ];

  const renderAchievementCard = (ach: any) => (
    <div
      key={ach.id}
      className={`p-3 rounded-2xl border transition-all flex items-start gap-3 shadow-2xs ${
        ach.unlocked
          ? 'bg-gradient-to-br from-amber-50/70 via-white to-orange-50/50 border-amber-200'
          : 'bg-slate-50/70 border-slate-200 opacity-60'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${
          ach.unlocked
            ? 'bg-amber-100 border border-amber-300 shadow-xs'
            : 'bg-slate-200 filter grayscale'
        }`}
      >
        {ach.icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <h4 className="text-xs font-bold text-slate-900 truncate">
            {t(ach.titleKey)}
          </h4>
          {ach.unlocked && (
            <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded shrink-0">
              ✓ Открыто
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
          {t(ach.descKey)}
        </p>

        {/* Progress bar */}
        <div className="mt-1.5 flex items-center gap-2">
          <div className="flex-1 bg-slate-200/80 h-1 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                ach.unlocked ? 'bg-amber-500' : 'bg-slate-400'
              }`}
              style={{ width: `${ach.progress}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-slate-400 font-bold shrink-0">
            {ach.progressText}
          </span>
        </div>
      </div>
    </div>
  );

  // Grouped by section for the requested "folded completed topics"
  // e.g. Tema 1 (12/12), Tema 2 (5/15) with toggle to view exercises
  const sectionSummary = useMemo(() => {
    return courseData.sections.map((sec, secIdx) => {
      const allActs = sec.activities;
      const totalInSec = allActs.length;
      const completedInSec = allActs.filter(a => progressMap[a.id]?.completed);
      const completedCountInSec = completedInSec.length;
      const percentInSec = totalInSec > 0 ? Math.round((completedCountInSec / totalInSec) * 100) : 0;
      const avgScoreInSec = completedCountInSec > 0
        ? Math.round(completedInSec.reduce((acc, a) => acc + (progressMap[a.id]?.score || 0), 0) / completedCountInSec)
        : 0;

      return {
        sectionId: sec.sectionId,
        secIdx,
        title: sec.title,
        total: totalInSec,
        completed: completedCountInSec,
        percent: percentInSec,
        avgScore: avgScoreInSec,
        activities: allActs.map(a => ({
          activity: a,
          progress: progressMap[a.id]
        }))
      };
    });
  }, [courseData.sections, progressMap]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const expandAllSections = () => {
    const all: Record<string, boolean> = {};
    courseData.sections.forEach(s => {
      all[s.sectionId] = true;
    });
    setExpandedSections(all);
  };

  const collapseAllSections = () => {
    setExpandedSections({});
  };

  // Filter sections by search
  const filteredSections = useMemo(() => {
    if (!searchFilter.trim()) return sectionSummary;
    const q = searchFilter.toLowerCase().trim();
    return sectionSummary.filter(sec => {
      const matchSec = sec.title.toLowerCase().includes(q) || sec.sectionId.toLowerCase().includes(q);
      const matchAct = sec.activities.some(item =>
        item.activity.title.toLowerCase().includes(q) || item.activity.id.toLowerCase().includes(q)
      );
      return matchSec || matchAct;
    });
  }, [sectionSummary, searchFilter]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 animate-fadeIn overflow-hidden">
        {/* Header with Student Identity */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white relative shrink-0">
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={t('btn_close')}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-lg sm:text-2xl font-black shadow-lg border border-white/20 shrink-0">
              {student.name ? student.name.charAt(0).toUpperCase() : 'U'}
            </div>

            <div className="min-w-0 flex-1 pr-6">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight truncate text-white">
                  {student.name}
                </h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  student.role === 'admin'
                    ? 'bg-rose-500/30 text-rose-300 border border-rose-500/50'
                    : student.role === 'teacher'
                    ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                    : student.role === 'demo'
                    ? 'bg-amber-500/30 text-amber-300 border border-amber-500/50'
                    : 'bg-blue-500/30 text-blue-300 border border-blue-500/50'
                }`}>
                  {student.role === 'admin'
                    ? t('role_admin')
                    : student.role === 'teacher'
                    ? t('role_teacher')
                    : student.role === 'demo'
                    ? t('role_demo')
                    : t('role_student')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-blue-200/90 font-mono">
                <span className="truncate">{student.email}</span>
                {student.createdAt && (
                  <span className="flex items-center gap-1 text-[11px] text-slate-300 font-sans">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{t('registered_at')} {new Date(student.createdAt).toLocaleDateString()}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Subtitle */}
          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] sm:text-xs text-blue-200">
            <span className="truncate mr-2">{t('student_card_subtitle')}</span>
            <span className="font-semibold text-amber-300 shrink-0">Nivel A1+ • ANTEM</span>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="p-3 sm:p-5 bg-slate-50 border-b border-slate-200/80 shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {/* KPI 1: Course Progress */}
            <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate">
                {t('student_card_kpi_progress')}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg sm:text-2xl font-black text-blue-600">{overallPercent}%</span>
                <span className="text-[11px] sm:text-xs text-slate-500 font-semibold truncate">({completedCount}/{totalCourseActivities})</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-1.5 rounded-full transition-all"
                  style={{ width: `${Math.min(100, overallPercent)}%` }}
                />
              </div>
            </div>

            {/* KPI 2: Average Score */}
            <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate">
                {t('student_card_kpi_avg_score')}
              </span>
              <div className="flex items-baseline gap-1">
                <span className={`text-lg sm:text-2xl font-black ${
                  averageScore >= 80 ? 'text-emerald-600' : averageScore >= 60 ? 'text-amber-600' : 'text-slate-700'
                }`}>
                  {completedCount > 0 ? `${averageScore}%` : '—'}
                </span>
                <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">{t('stats_kpi_accuracy')}</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block truncate">
                {t('student_card_lessons_evaluated', { count: completedCount })}
              </span>
            </div>

            {/* KPI 3: Average Grade on Essays */}
            <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate">
                {t('student_card_kpi_avg_grade')}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg sm:text-2xl font-black text-purple-600">
                  {averageGrade ? `${averageGrade}/10` : '—'}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block truncate">
                {t('student_card_submissions_noted', { reviewed: reviewedSubmissions.length, total: studentSubmissions.length })}
              </span>
            </div>

            {/* KPI 4: Achievements Trophy */}
            <div
              onClick={() => setActiveTab('achievements')}
              className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200 shadow-2xs cursor-pointer hover:border-amber-300 transition-colors group"
            >
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate flex items-center justify-between">
                <span>{t('achievements_title')}</span>
                <Trophy className="w-3 h-3 text-amber-500" />
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg sm:text-2xl font-black text-amber-600">
                  {unlockedAchievementsCount}
                </span>
                <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">/ {achievements.length}</span>
              </div>
              <span className="text-[10px] text-amber-600 font-semibold mt-1 block truncate group-hover:underline">
                {t('student_card_tab_achievements')} →
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation (Responsive, horizontally scrollable on mobile) */}
        <div className="px-3 sm:px-5 pt-2 border-b border-slate-200 flex gap-2 sm:gap-4 shrink-0 bg-white overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('exercises')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'exercises'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">{t('student_card_tab_exercises')}</span>
            <span className="sm:hidden">{t('student_card_tab_exercises_short')}</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {completedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('achievements')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'achievements'
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span className="hidden sm:inline">{t('student_card_tab_achievements')}</span>
            <span className="sm:hidden">{t('student_card_tab_achievements_short')}</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-700 font-semibold">
              {unlockedAchievementsCount}/{achievements.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('submissions')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'submissions'
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t('student_card_tab_submissions')}</span>
            <span className="sm:hidden">{t('student_card_tab_submissions_short')}</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-700 font-semibold">
              {studentSubmissions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('weak')}
            className={`pb-2.5 px-2 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'weak'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span className="hidden sm:inline">{t('student_card_tab_weak')}</span>
            <span className="sm:hidden">{t('student_card_tab_weak_short')}</span>
            <span className="text-xs px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 font-semibold">
              {weakEntries.length}
            </span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
              <span className="text-xs font-semibold">{t('student_card_loading')}</span>
            </div>
          ) : (
            <>
              {/* TAB 1: COMPLETED TOPICS (FOLDED ACCORDIONS: Tema 1 (12/12), Tema 2 (5/15)) */}
              {activeTab === 'exercises' && (
                <div className="space-y-3">
                  {/* Top toolbar with search and expand/collapse */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mb-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="student-card-search"
                        name="studentCardSearch"
                        type="text"
                        value={searchFilter}
                        onChange={e => setSearchFilter(e.target.value)}
                        placeholder={t('student_card_search_ph')}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                      />
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={expandAllSections}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        {t('stats_expand_all')}
                      </button>
                      <button
                        type="button"
                        onClick={collapseAllSections}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        {t('stats_collapse_all')}
                      </button>
                    </div>
                  </div>

                  {filteredSections.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                      {searchFilter ? t('student_card_no_search_results') : t('student_card_no_exercises')}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredSections.map(sec => {
                        const isExpanded = !!expandedSections[sec.sectionId] || !!searchFilter.trim();
                        const is100Percent = sec.completed === sec.total && sec.total > 0;
                        const hasProgress = sec.completed > 0;

                        return (
                          <div
                            key={sec.sectionId}
                            className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs hover:border-slate-300 transition-all"
                          >
                            {/* Folded Section Header: e.g. Tema 1 (12/12) */}
                            <button
                              type="button"
                              onClick={() => toggleSection(sec.sectionId)}
                              className="w-full text-left p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors cursor-pointer"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 uppercase tracking-wider">
                                    {sec.title.includes(':')
                                      ? sec.title.split(':')[0]
                                      : `Tema ${sec.secIdx}`}
                                  </span>
                                  {/* Requested (completed/total) format: e.g. (12/12) or (5/15) */}
                                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                    is100Percent
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : hasProgress
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}>
                                    {sec.completed} / {sec.total}
                                  </span>
                                  {hasProgress && (
                                    <span className="text-[11px] text-slate-500 hidden sm:inline">
                                      • Ср. балл: <b>{sec.avgScore}%</b>
                                    </span>
                                  )}
                                </div>

                                <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                  {sec.title}
                                </h3>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <div className="text-right hidden sm:block">
                                  <span className="text-xs font-black text-slate-700">{sec.percent}%</span>
                                </div>
                                <div className={`p-1.5 rounded-full bg-slate-100 text-slate-500 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180 bg-blue-50 text-blue-600' : ''
                                }`}>
                                  <ChevronDown className="w-4 h-4" />
                                </div>
                              </div>
                            </button>

                            {/* Section Progress Bar */}
                            <div className="w-full h-1 bg-slate-100">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  is100Percent ? 'bg-emerald-500' : 'bg-blue-600'
                                }`}
                                style={{ width: `${sec.percent}%` }}
                              />
                            </div>

                            {/* Expanded Lessons inside this Topic */}
                            {isExpanded && (
                              <div className="p-2 sm:p-3 bg-slate-50/70 border-t border-slate-100 space-y-1.5">
                                {sec.activities.map(({ activity, progress }) => {
                                  const isDone = !!progress?.completed;
                                  const score = progress?.score || 0;

                                  return (
                                    <div
                                      key={activity.id}
                                      onClick={() => {
                                        if (onSelectActivity) {
                                          onSelectActivity(activity.id);
                                          onClose();
                                        }
                                      }}
                                      className={`p-2.5 sm:p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                                        isDone
                                          ? 'bg-white border-slate-200 hover:border-blue-400 cursor-pointer shadow-2xs'
                                          : 'bg-white/60 border-dashed border-slate-200 text-slate-400 cursor-pointer hover:bg-white'
                                      }`}
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5 mb-0.5">
                                          <span className="text-[10px] font-mono text-slate-400">
                                            #{activity.id}
                                          </span>
                                          <span className="text-[10px] uppercase font-bold text-slate-500 px-1 py-0.2 bg-slate-100 rounded">
                                            {activity.type}
                                          </span>
                                          {isDone && (
                                            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                                              <CheckCircle2 className="w-3 h-3" />
                                            </span>
                                          )}
                                        </div>
                                        <h4 className={`text-xs sm:text-sm font-semibold truncate ${
                                          isDone ? 'text-slate-900' : 'text-slate-600'
                                        }`}>
                                          {activity.title}
                                        </h4>
                                      </div>

                                      <div className="flex items-center gap-2 shrink-0">
                                        {isDone ? (
                                          <span className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                                            score >= 90
                                              ? 'bg-emerald-100 text-emerald-800'
                                              : score >= 70
                                              ? 'bg-blue-100 text-blue-800'
                                              : score >= 50
                                              ? 'bg-amber-100 text-amber-800'
                                              : 'bg-rose-100 text-rose-800'
                                          }`}>
                                            {score}%
                                          </span>
                                        ) : (
                                          <span className="text-[11px] text-slate-400 italic">
                                            Не пройден
                                          </span>
                                        )}
                                        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ACHIEVEMENTS & TROPHIES */}
              {activeTab === 'achievements' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        <span>{t('achievements_title')}</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {t('achievements_unlocked_count', {
                          unlocked: unlockedAchievementsCount,
                          total: achievements.length
                        })}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                        {Math.round((unlockedAchievementsCount / achievements.length) * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Category Filter Pills & Expand/Collapse All */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {categories.map(cat => {
                        const count = cat.id === 'all'
                          ? achievements.length
                          : achievements.filter(a => a.category === cat.id).length;
                        const unlockedInCat = cat.id === 'all'
                          ? unlockedAchievementsCount
                          : achievements.filter(a => a.category === cat.id && a.unlocked).length;

                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setAchieveCategory(cat.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                              achieveCategory === cat.id
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                          >
                            <span>{t(cat.labelKey)}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                              achieveCategory === cat.id ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-500'
                            }`}>
                              {unlockedInCat}/{count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {achieveCategory === 'all' && (
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={expandAllAchieveCategories}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors cursor-pointer"
                        >
                          {t('stats_expand_all')}
                        </button>
                        <button
                          type="button"
                          onClick={collapseAllAchieveCategories}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors cursor-pointer"
                        >
                          {t('stats_collapse_all')}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Accordion view when 'all' is active */}
                  {achieveCategory === 'all' ? (
                    <div className="space-y-3">
                      {achieveAccordionSections.map(sec => {
                        const itemsInSec = achievements.filter(a => a.category === sec.id);
                        const unlockedInSec = itemsInSec.filter(a => a.unlocked).length;
                        const isExpanded = !!expandedAchieveCategories[sec.id];
                        const secPercent = itemsInSec.length > 0 ? Math.round((unlockedInSec / itemsInSec.length) * 100) : 0;

                        return (
                          <div
                            key={sec.id}
                            className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs hover:border-slate-300 transition-all"
                          >
                            {/* Accordion header: e.g. 📈 Progres (2/8) */}
                            <button
                              type="button"
                              onClick={() => toggleAchieveCategory(sec.id)}
                              className="w-full text-left p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-lg">{sec.icon}</span>
                                <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                                  {t(sec.labelKey)}
                                </span>
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  unlockedInSec === itemsInSec.length && itemsInSec.length > 0
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : unlockedInSec > 0
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-100 text-slate-500'
                                }`}>
                                  {unlockedInSec} / {itemsInSec.length}
                                </span>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <div className="hidden sm:flex items-center gap-2 w-28">
                                  <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div
                                      className="bg-amber-500 h-full rounded-full transition-all"
                                      style={{ width: `${secPercent}%` }}
                                    />
                                  </div>
                                  <span className="text-[10px] font-mono font-bold text-slate-500">{secPercent}%</span>
                                </div>
                                <div className="p-1 rounded-md text-slate-400">
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </div>
                              </div>
                            </button>

                            {/* Accordion content */}
                            {isExpanded && (
                              <div className="p-3.5 bg-slate-50/50 border-t border-slate-100">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {itemsInSec.map(ach => renderAchievementCard(ach))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Specific category selected */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredAchievements.map(ach => renderAchievementCard(ach))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: WRITTEN ASSIGNMENTS TO TEACHER */}
              {activeTab === 'submissions' && (
                <div className="space-y-3">
                  {studentSubmissions.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs">
                      {t('student_card_no_submissions')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {studentSubmissions.map(sub => {
                        const isReviewed = sub.status === 'reviewed';
                        return (
                          <div
                            key={sub.id}
                            className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 font-mono">
                                  #{sub.activityId}
                                </span>
                                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                                  {sub.activityTitle}
                                </h4>
                              </div>
                              <div className="flex items-center gap-2">
                                {isReviewed ? (
                                  <span className="px-2.5 py-1 bg-purple-100 text-purple-800 font-black text-xs rounded-xl flex items-center gap-1">
                                    <Award className="w-3.5 h-3.5" />
                                    {sub.grade !== undefined ? `${sub.grade} / 10` : 'Notat'}
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-semibold text-xs rounded-xl flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {t('sub_status_pending')}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Submitted text preview */}
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed font-sans max-h-36 overflow-y-auto whitespace-pre-wrap">
                              {sub.submissionText}
                            </div>

                            {/* Teacher feedback if reviewed */}
                            {isReviewed && sub.teacherFeedback && (
                              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                                  {t('sub_feedback_title')}:
                                </span>
                                <p className="text-xs text-emerald-950 whitespace-pre-wrap leading-relaxed">
                                  {sub.teacherFeedback}
                                </p>
                              </div>
                            )}

                            <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                              <span>
                                {t('student_card_submitted_at')} {new Date(sub.createdAt).toLocaleString()}
                              </span>
                              {onSelectActivity && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectActivity(sub.activityId);
                                    onClose();
                                  }}
                                  className="text-blue-600 hover:underline font-semibold cursor-pointer"
                                >
                                  {t('student_card_open_act')} →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: WEAK AREAS (<80%) */}
              {activeTab === 'weak' && (
                <div className="space-y-3">
                  {completedEntries.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs space-y-1">
                      <Info className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                      <span className="font-bold block text-sm">
                        {t('student_card_not_started_title')}
                      </span>
                      <p className="text-slate-500 max-w-sm mx-auto leading-relaxed">
                        {t('student_card_not_started_desc')}
                      </p>
                    </div>
                  ) : weakEntries.length === 0 ? (
                    /* Completed lessons exist and all >= 80% */
                    <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 text-xs space-y-1">
                      <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
                      <span className="font-bold block text-sm">{t('student_card_no_weak_title')}</span>
                      <span>{t('student_card_no_weak')}</span>
                    </div>
                  ) : (
                    /* Weak activities list */
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500 mb-2">
                        {t('student_card_weak_desc')}
                      </p>
                      {weakEntries.map(p => {
                        const actInfo = flatActivities.find(item => item.activity.id === p.activityId);
                        return (
                          <div
                            key={p.activityId}
                            className="p-3 bg-rose-50/60 border border-rose-200 rounded-2xl flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[10px] font-bold text-rose-500 font-mono">
                                  #{p.activityId}
                                </span>
                                {actInfo && (
                                  <span className="text-[10px] font-semibold text-rose-800 truncate">
                                    {actInfo.sectionTitle}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                {actInfo?.activity.title || `Activitatea ${p.activityId}`}
                              </h4>
                              {p.lastAttemptAt && (
                                <span className="text-[10px] text-slate-400 block">
                                  {t('student_card_last_attempt')} {new Date(p.lastAttemptAt).toLocaleString()}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-rose-100 text-rose-800 border border-rose-200">
                                {p.score || 0}%
                              </span>

                              {onSelectActivity && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectActivity(p.activityId);
                                    onClose();
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white transition-colors cursor-pointer"
                                  title={t('student_card_open_act')}
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
            {t('student_card_footer_mode')}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shrink-0"
          >
            {t('btn_close')}
          </button>
        </div>
      </div>
    </div>
  );
};
