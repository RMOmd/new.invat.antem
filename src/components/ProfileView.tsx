import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage, Language } from '../context/LanguageContext';
import { CourseData } from '../types/course';
import {
  User,
  LogOut,
  Shield,
  Award,
  GraduationCap,
  Sparkles,
  RefreshCw,
  Globe,
  Database,
  Calendar,
  CheckCircle2,
  Clock,
  Key,
  Lock,
  AlertCircle,
  Trophy,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { computeAchievements } from '../lib/achievements';

interface ProfileViewProps {
  courseData: CourseData;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ courseData }) => {
  const {
    currentUser,
    logout,
    syncAllFromDatabase,
    isSyncing,
    lastSyncedAt,
    allProgress,
    allSubmissions,
    updateUserPassword,
    resetPasswordForEmail
  } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  // Password change state
  const [showChangePass, setShowChangePass] = React.useState(false);
  const [newPasswordVal, setNewPasswordVal] = React.useState('');
  const [confirmPasswordVal, setConfirmPasswordVal] = React.useState('');
  const [passStatus, setPassStatus] = React.useState<{ ok: boolean; msg: string } | null>(null);
  const [isUpdatingPass, setIsUpdatingPass] = React.useState(false);
  const [achieveCategory, setAchieveCategory] = React.useState<'all' | 'progress' | 'skills' | 'accuracy' | 'writing' | 'special'>('all');
  const [isAchieveCollapsed, setIsAchieveCollapsed] = React.useState(false);
  const [expandedAchieveCategories, setExpandedAchieveCategories] = React.useState<Record<string, boolean>>({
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

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassStatus(null);
    if (newPasswordVal.length < 6) {
      setPassStatus({ ok: false, msg: t('auth_err_short_pass') });
      return;
    }
    if (newPasswordVal !== confirmPasswordVal) {
      setPassStatus({ ok: false, msg: t('auth_err_pass_mismatch') });
      return;
    }
    setIsUpdatingPass(true);
    try {
      const res = await updateUserPassword(newPasswordVal);
      if (res.success) {
        setPassStatus({ ok: true, msg: t('profile_pass_updated_success') });
        setNewPasswordVal('');
        setConfirmPasswordVal('');
        setTimeout(() => setShowChangePass(false), 2000);
      } else {
        setPassStatus({ ok: false, msg: res.error || 'Eroare la actualizarea parolei' });
      }
    } finally {
      setIsUpdatingPass(false);
    }
  };

  const handleSendRecoveryEmail = async () => {
    if (!currentUser?.email) return;
    setPassStatus(null);
    setIsUpdatingPass(true);
    try {
      const res = await resetPasswordForEmail(currentUser.email);
      if (res.success) {
        setPassStatus({ ok: true, msg: res.message || t('auth_recovery_sent_success') });
      } else {
        setPassStatus({ ok: false, msg: res.error || 'Eroare' });
      }
    } finally {
      setIsUpdatingPass(false);
    }
  };

  const allActivities = courseData.sections.flatMap(s => s.activities);
  const totalActivities = allActivities.length;
  const completedActivities = Object.values(allProgress).filter(p => p.completed);
  const completedCount = completedActivities.length;
  const overallPercent = totalActivities > 0 ? Math.round((completedCount / totalActivities) * 100) : 0;

  const achievements = React.useMemo(
    () => computeAchievements(courseData, allProgress, allSubmissions),
    [courseData, allProgress, allSubmissions]
  );
  const unlockedAchievementsCount = achievements.filter(a => a.unlocked).length;

  const filteredAchievements = React.useMemo(() => {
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
      className={`p-3 rounded-2xl border flex items-start gap-3 transition-all ${
        ach.unlocked
          ? 'bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 border-amber-200 shadow-2xs'
          : 'bg-slate-50/70 border-slate-200 opacity-60'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${
          ach.unlocked
            ? 'bg-amber-100 border border-amber-300'
            : 'bg-slate-200 filter grayscale'
        }`}
      >
        {ach.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1">
          <h4 className="text-xs font-bold text-slate-900 truncate">
            {t(ach.titleKey)}
          </h4>
          {ach.unlocked && (
            <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1 py-0.2 rounded shrink-0">
              ✓
            </span>
          )}
        </div>
        <p className="text-[10px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
          {t(ach.descKey)}
        </p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="flex-1 bg-slate-200/80 h-1 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                ach.unlocked ? 'bg-amber-500' : 'bg-slate-400'
              }`}
              style={{ width: `${ach.progress}%` }}
            />
          </div>
          <span className="text-[9px] font-mono font-bold text-slate-500 shrink-0">
            {ach.progressText}
          </span>
        </div>
      </div>
    </div>
  );

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'ro', name: 'Română', flag: '🇷🇴' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'en', name: 'English', flag: '🇬🇧' }
  ];

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 pb-28 space-y-5">
      {/* User Identity Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
        <div className="flex items-center gap-4 mb-5">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-md ${
            currentUser?.role === 'admin'
              ? 'bg-gradient-to-br from-rose-500 to-rose-700'
              : currentUser?.role === 'teacher'
              ? 'bg-gradient-to-br from-purple-500 to-purple-700'
              : currentUser?.role === 'demo'
              ? 'bg-gradient-to-br from-amber-500 to-amber-700'
              : 'bg-gradient-to-br from-blue-500 to-blue-700'
          }`}>
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-slate-900 truncate">
                {currentUser?.name}
              </h1>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                currentUser?.role === 'admin'
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : currentUser?.role === 'teacher'
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : currentUser?.role === 'demo'
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
              }`}>
                {currentUser?.role === 'admin'
                  ? t('role_admin')
                  : currentUser?.role === 'teacher'
                  ? t('role_teacher')
                  : currentUser?.role === 'demo'
                  ? t('role_demo')
                  : t('role_student')}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5 truncate">
              {currentUser?.email}
            </p>
          </div>
        </div>

        {/* Learning Quick Stats Bar */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 mb-5">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate">
              Progres Curs
            </span>
            <div className="flex items-baseline gap-1 sm:gap-1.5">
              <span className="text-base sm:text-lg font-black text-blue-600">{overallPercent}%</span>
              <span className="text-[10px] sm:text-xs text-slate-500 font-semibold truncate">({completedCount}/{totalActivities})</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate">
              Lecții Finalizate
            </span>
            <div className="flex items-baseline gap-1 sm:gap-1.5">
              <span className="text-base sm:text-lg font-black text-emerald-600">{completedCount}</span>
              <span className="text-[10px] sm:text-xs text-slate-500 font-semibold truncate">lecții</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5 truncate">
              {t('achievements_title')}
            </span>
            <div className="flex items-baseline gap-1 sm:gap-1.5">
              <span className="text-base sm:text-lg font-black text-amber-600">{unlockedAchievementsCount}</span>
              <span className="text-[10px] sm:text-xs text-slate-500 font-semibold truncate">/ {achievements.length}</span>
            </div>
          </div>
        </div>

        {/* Logout action */}
        <button
          type="button"
          onClick={logout}
          className="w-full py-2.5 px-4 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {t('btn_logout')}
        </button>
      </div>

      {/* Achievements / Trofee Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setIsAchieveCollapsed(!isAchieveCollapsed)}
            className="flex-1 text-left flex items-center justify-between gap-2 hover:opacity-85 transition-opacity cursor-pointer group"
          >
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                {t('achievements_title')}
                <span className="text-[11px] font-mono text-slate-400 font-semibold">
                  ({unlockedAchievementsCount}/{achievements.length})
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {t('student_card_achievements_desc')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                {Math.round((unlockedAchievementsCount / achievements.length) * 100)}%
              </span>
              <div className="p-1 rounded-lg text-slate-400 group-hover:text-slate-700 group-hover:bg-slate-100 transition-colors">
                {isAchieveCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </div>
            </div>
          </button>
        </div>

        {!isAchieveCollapsed && (
          <div className="space-y-3 pt-1">
            {/* Category Filter Pills & Expand/Collapse All */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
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
                      className={`px-2 py-1 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 shrink-0 cursor-pointer ${
                        achieveCategory === cat.id
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{t(cat.labelKey)}</span>
                      <span className={`text-[9px] px-1 py-0.2 rounded-full font-semibold ${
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
                    className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    {t('stats_expand_all')}
                  </button>
                  <button
                    type="button"
                    onClick={collapseAllAchieveCategories}
                    className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    {t('stats_collapse_all')}
                  </button>
                </div>
              )}
            </div>

            {/* Accordion when 'all' is selected */}
            {achieveCategory === 'all' ? (
              <div className="space-y-2.5">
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
                      {/* Collapsible Accordion Header */}
                      <button
                        type="button"
                        onClick={() => toggleAchieveCategory(sec.id)}
                        className="w-full text-left p-3 flex items-center justify-between gap-2.5 hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base">{sec.icon}</span>
                          <span className="text-xs font-bold text-slate-800 truncate">
                            {t(sec.labelKey)}
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                            unlockedInSec === itemsInSec.length && itemsInSec.length > 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : unlockedInSec > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {unlockedInSec}/{itemsInSec.length}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="hidden sm:flex items-center gap-1.5 w-20">
                            <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-amber-500 h-full rounded-full transition-all"
                                style={{ width: `${secPercent}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono font-bold text-slate-500">{secPercent}%</span>
                          </div>
                          <div className="p-0.5 rounded-md text-slate-400">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        </div>
                      </button>

                      {/* Expanded Category Badges */}
                      {isExpanded && (
                        <div className="p-3 bg-slate-50/50 border-t border-slate-100">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredAchievements.map(ach => renderAchievementCard(ach))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Password & Security Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Key className="w-4 h-4 text-blue-600" />
            {t('profile_security_title')}
          </h2>
          <button
            type="button"
            onClick={() => {
              setShowChangePass(!showChangePass);
              setPassStatus(null);
            }}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
          >
            {showChangePass ? t('btn_close') : t('profile_btn_change_pass')}
          </button>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          {t('profile_security_desc')}
        </p>

        {passStatus && (
          <div className={`p-3 rounded-2xl text-xs flex items-start gap-2.5 ${
            passStatus.ok
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}>
            {passStatus.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{passStatus.msg}</span>
          </div>
        )}

        {showChangePass && (
          <form onSubmit={handleUpdatePassword} className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label htmlFor="profile-new-pass" className="block text-xs font-bold text-slate-700 mb-1 cursor-pointer">
                {t('profile_new_pass_label')}
              </label>
              <input
                id="profile-new-pass"
                name="newPassword"
                type="password"
                value={newPasswordVal}
                onChange={e => setNewPasswordVal(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                required
              />
            </div>

            <div>
              <label htmlFor="profile-confirm-new-pass" className="block text-xs font-bold text-slate-700 mb-1 cursor-pointer">
                {t('profile_confirm_new_pass_label')}
              </label>
              <input
                id="profile-confirm-new-pass"
                name="confirmNewPassword"
                type="password"
                value={confirmPasswordVal}
                onChange={e => setConfirmPasswordVal(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="submit"
                disabled={isUpdatingPass}
                className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {t('profile_btn_update_pass')}
              </button>
              <button
                type="button"
                disabled={isUpdatingPass}
                onClick={handleSendRecoveryEmail}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Trimite link resetare pe e-mail
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Language Preferences */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
          <Globe className="w-4 h-4 text-slate-500" />
          Limba Interfeței (Interface Language)
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {languages.map(lang => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                language === lang.code
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cloud Sync & Database Status */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-4 h-4 text-blue-600" />
            Sincronizare Cloud (Supabase)
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Conectat
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Progresul dumneavoastră și temele sunt sincronizate automat în cloud. Pentru actualizare forțată a datelor, apăsați butonul de mai jos:
        </p>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : 'Recent sincronizat'}
          </span>

          <button
            type="button"
            onClick={() => syncAllFromDatabase()}
            disabled={isSyncing}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isSyncing
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{isSyncing ? 'Sincronizare...' : 'Sincronizează acum'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

