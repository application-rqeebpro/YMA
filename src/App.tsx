import React, { useState, useEffect } from 'react';
import { StudentProfile, Subject, Lesson, ExplainLessonResult } from './types';
import { INITIAL_SUBJECTS, INITIAL_LESSONS } from './data/initialData';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { WelcomeView } from './components/WelcomeView';
import { RegistrationView } from './components/RegistrationView';
import { SubscriptionView } from './components/SubscriptionView';
import { PaymentInstructionsView } from './components/PaymentInstructionsView';
import { ActivationCodeView } from './components/ActivationCodeView';
import { SubjectsView } from './components/SubjectsView';
import { LessonDetailView } from './components/LessonDetailView';
import { ExplainLessonView } from './components/ExplainLessonView';
import { FormulaAnalyzerView } from './components/FormulaAnalyzerView';
import { UnitConverterView } from './components/UnitConverterView';
import { CircuitsHelperView } from './components/CircuitsHelperView';
import { MathHelperView } from './components/MathHelperView';
import { AssignmentGeneratorView } from './components/AssignmentGeneratorView';
import { ArduinoSimulatorView } from './components/ArduinoSimulatorView';
import { ProjectLabView } from './components/ProjectLabView';
import { InteractivePhysicsLabView } from './components/InteractivePhysicsLabView';
import { ScientificCalculatorView } from './components/ScientificCalculatorView';
import { AiAssistantModal } from './components/AiAssistantModal';
import { AdminPanelView } from './components/AdminPanelView';
import { LoginModal } from './components/LoginModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { ExamModal } from './components/ExamModal';
import { PersonalizedLearningPathView } from './components/PersonalizedLearningPathView';
import { ReferencesLibraryView } from './components/ReferencesLibraryView';
import { ExplanationVideosView } from './components/ExplanationVideosView';
import { EducationalVideoLibraryView } from './components/EducationalVideoLibraryView';
import { SmartDoctorView } from './components/SmartDoctorView';
import { SmartDoctorProView } from './components/SmartDoctorProView';
import { DailyChallengeView } from './components/DailyChallengeView';
import { PlatformGuideModal } from './components/PlatformGuideModal';
import { Loader2 } from 'lucide-react';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('mct_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });

  // Student State - Verified by backend, never blindly trusted from local storage
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [isVerifyingSession, setIsVerifyingSession] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('mct_auth_token'));
  });

  // Onboarding / Active flow step: 'welcome' | 'registration' | 'plans' | 'payment' | 'code' | 'dashboard'
  const [onboardingStep, setOnboardingStep] = useState<string>('welcome');

  // Platform User Guide Modal State
  const [isPlatformGuideOpen, setIsPlatformGuideOpen] = useState(false);

  // Inline Trial / Subscription Notice Banner (replaces window.alert)
  const [trialPromptBanner, setTrialPromptBanner] = useState<{
    type: 'info' | 'warning';
    message: string;
  } | null>(null);

  // Temporary staging data for registration
  const [regData, setRegData] = useState<{
    name: string;
    phone: string;
    university: string;
    studyLevel: any;
    major: string;
    email?: string;
  }>({
    name: '',
    phone: '',
    university: 'الجامعة الإماراتية الدولية – صنعاء',
    studyLevel: 'السنة الأولى',
    major: 'هندسة الميكاترونكس',
  });

  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');

  // Navigation tab for logged-in student
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // Curriculum content state
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedExplainedLesson, setSelectedExplainedLesson] = useState<ExplainLessonResult | null>(null);
  const [smartDoctorMode, setSmartDoctorMode] = useState<'explain' | 'solve-exam' | 'test-me'>('explain');

  // Modals state
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiInitialTopic, setAiInitialTopic] = useState('');
  const [examModalConfig, setExamModalConfig] = useState<{
    isOpen: boolean;
    subject: Subject;
    lesson?: Lesson | null;
    customLessonTitle?: string;
    customLessonContent?: any;
  } | null>(null);

  const handleOpenExamModal = (
    subject?: Subject,
    lesson?: Lesson | null,
    customLessonTitle?: string,
    customLessonContent?: any
  ) => {
    const targetSubject = subject || (lesson ? subjects.find((s) => s.id === lesson.subjectId) : null) || subjects[0];
    setExamModalConfig({
      isOpen: true,
      subject: targetSubject,
      lesson: lesson || null,
      customLessonTitle,
      customLessonContent,
    });
  };

  // Settings
  const [whatsappNumber, setWhatsappNumber] = useState('785500075');
  const [monthlyPriceUSD, setMonthlyPriceUSD] = useState(20);
  const [yearlyPriceUSD, setYearlyPriceUSD] = useState(200);

  // Sync dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('mct_dark_mode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Persist student profile changes
  useEffect(() => {
    if (student) {
      localStorage.setItem('mct_student', JSON.stringify(student));
    } else {
      localStorage.removeItem('mct_student');
    }
  }, [student]);

  // Check URL hash for admin entry point (#admin or /admin)
  useEffect(() => {
    const checkAdminHash = () => {
      if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
        setIsAdminOpen(true);
      }
    };
    checkAdminHash();
    window.addEventListener('hashchange', checkAdminHash);
    return () => window.removeEventListener('hashchange', checkAdminHash);
  }, []);

  // Validate authenticated session on mount (Backend is the authoritative source of truth)
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('mct_auth_token');
      if (!token) {
        setIsVerifyingSession(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          if (data.student) {
            setStudent(data.student);
            setOnboardingStep('dashboard');
          } else {
            setStudent(null);
            setOnboardingStep('welcome');
          }
        } else {
          // Token expired, invalid, or unauthorized
          localStorage.removeItem('mct_auth_token');
          localStorage.removeItem('mct_student');
          setStudent(null);
          setOnboardingStep('welcome');
        }
      } catch (e) {
        console.warn('Auth check skipped (offline or network error)', e);
      } finally {
        setIsVerifyingSession(false);
      }
    };

    checkAuth();
  }, []);

  // Fetch settings & subjects from backend
  const fetchSettingsAndSubjects = async () => {
    try {
      const sRes = await fetch('/api/settings');
      if (sRes.ok) {
        const sData = await sRes.json();
        if (sData.whatsappNumber) setWhatsappNumber(sData.whatsappNumber);
        if (sData.monthlyPriceUSD) setMonthlyPriceUSD(sData.monthlyPriceUSD);
        if (sData.yearlyPriceUSD) setYearlyPriceUSD(sData.yearlyPriceUSD);
      }

      const subjRes = await fetch('/api/subjects');
      if (subjRes.ok) {
        const subjData = await subjRes.json();
        if (subjData.subjects && subjData.subjects.length > 0) {
          setSubjects(subjData.subjects);
        }
      }
    } catch (e) {
      console.warn('Backend server offline, using local data', e);
    }
  };

  useEffect(() => {
    fetchSettingsAndSubjects();
  }, []);

  // Handlers
  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleStartRegistration = () => {
    setOnboardingStep('registration');
  };

  const handleOpenLogin = () => {
    setIsLoginModalOpen(true);
  };

  const handleLoginSuccess = (loggedInStudent: StudentProfile, token: string) => {
    setStudent(loggedInStudent);
    localStorage.setItem('mct_auth_token', token);
    localStorage.setItem('mct_student', JSON.stringify(loggedInStudent));
    setIsLoginModalOpen(false);
    setOnboardingStep('dashboard');
    setActiveTab('dashboard');
  };

  const handleRegistrationProceed = (data: {
    name: string;
    phone: string;
    university: string;
    studyLevel: any;
    major: string;
    email?: string;
  }) => {
    setRegData(data);
    setOnboardingStep('plans');
  };

  const handleSelectPlan = (plan: 'monthly' | 'yearly') => {
    setSelectedPlan(plan);
    setOnboardingStep('payment');
  };

  const handleActivationSuccess = (activatedStudent: StudentProfile) => {
    setStudent(activatedStudent);
    localStorage.setItem('mct_student', JSON.stringify(activatedStudent));
    setTrialPromptBanner({
      type: 'info',
      message: 'تم تفعيل اشتراكك بنجاح! استمتع بجميع خدمات أكاديمية الميكاترونكس اليمنية-YMA.',
    });
    setOnboardingStep('dashboard');
    setActiveTab('dashboard');
  };

  const getGuestTrialState = () => {
    const raw = localStorage.getItem('mct_guest_trial_started_at');
    if (!raw) {
      return { started: false, expired: false, hoursLeft: 24, startedAt: 0 };
    }
    const startedAt = Number(raw);
    if (!startedAt || Number.isNaN(startedAt)) {
      return { started: false, expired: false, hoursLeft: 24, startedAt: 0 };
    }
    const expiresAt = startedAt + 24 * 60 * 60 * 1000;
    const diffMs = expiresAt - Date.now();
    const expired = diffMs <= 0;
    const hoursLeft = expired ? 0 : Math.max(1, Math.ceil(diffMs / (60 * 60 * 1000)));
    return { started: true, expired, hoursLeft, startedAt };
  };

  const buildGuestProfile = (activateNow: boolean): { profile: StudentProfile; expired: boolean; justStarted: boolean } => {
    let state = getGuestTrialState();
    let justStarted = false;

    if (state.started && state.expired) {
      return {
        expired: true,
        justStarted: false,
        profile: {
          id: 'guest-trial',
          name: 'طالب زائر',
          phone: '770000000',
          university: 'الجامعة الإماراتية الدولية – صنعاء',
          studyLevel: 'السنة الأولى',
          major: 'هندسة الميكاترونكس',
          role: 'student',
          isActivated: false,
          isExpired: true,
          isTrial: true,
          subscriptionStatus: 'expired',
          remainingDays: 0,
          remainingHours: 0,
          completedLessons: [],
          quizScores: {},
        },
      };
    }

    if (activateNow && !state.started) {
      const now = Date.now();
      localStorage.setItem('mct_guest_trial_started_at', String(now));
      state = { started: true, expired: false, hoursLeft: 24, startedAt: now };
      justStarted = true;
    }

    const isActive = state.started && !state.expired;
    return {
      expired: false,
      justStarted,
      profile: {
        id: 'guest-trial',
        name: 'طالب زائر (تجربة مجانية)',
        phone: '770000000',
        university: 'الجامعة الإماراتية الدولية – صنعاء',
        studyLevel: 'السنة الأولى',
        major: 'هندسة الميكاترونكس',
        role: 'student',
        isActivated: isActive,
        isExpired: false,
        isTrial: true,
        subscriptionStatus: isActive ? 'active' : 'pending',
        trialStartedAt: state.started ? new Date(state.startedAt).toISOString() : undefined,
        trialExpiresAt: state.started ? new Date(state.startedAt + 24 * 3600 * 1000).toISOString() : undefined,
        remainingDays: isActive ? 1 : 0,
        remainingHours: state.hoursLeft,
        completedLessons: [],
        quizScores: {},
      },
    };
  };

  // Start or verify the 24-hour free trial ONLY when a service is actually used
  const ensureServiceAccess = async (onAllowed: () => void) => {
    // 1. Visitor (no student loaded yet) -> Guest trial flow
    if (!student || student.id.startsWith('guest-')) {
      const { profile, expired, justStarted } = buildGuestTrialStateUpdate();
      setStudent(profile);
      if (expired) {
        setTrialPromptBanner({
          type: 'warning',
          message: 'انتهت فترة التجربة المجانية (24 ساعة). يرجى اختيار خطة الاشتراك أو إدخال كود التفعيل للمتابعة.',
        });
        setOnboardingStep('plans');
        return;
      }
      if (justStarted) {
        setTrialPromptBanner({
          type: 'info',
          message: '🎁 تم بدء تجربتك المجانية لمدة 24 ساعة الآن! يمكنك استخدام جميع خدمات الأكاديمية.',
        });
      }
      setOnboardingStep('dashboard');
      onAllowed();
      return;
    }

    // Helper defined inline above won't hoist if const; let's use buildGuestProfile(true) directly below
    // 2. Registered Student
    const isAdmin = student.role === 'admin';
    if (isAdmin) {
      onAllowed();
      return;
    }

    const endMs = student.subscriptionEndDate
      ? new Date(student.subscriptionEndDate).getTime()
      : student.trialExpiresAt
      ? new Date(student.trialExpiresAt).getTime()
      : null;
    const locallyExpired = Boolean(
      student.isExpired ||
        student.subscriptionStatus === 'expired' ||
        (endMs !== null && endMs <= Date.now())
    );

    if (student.isActivated && !locallyExpired) {
      onAllowed();
      return;
    }

    const token = localStorage.getItem('mct_auth_token');
    if (!token) {
      setTrialPromptBanner({
        type: 'warning',
        message: 'يرجى تسجيل الدخول أو اختيار باقة الاشتراك للمتابعة.',
      });
      setOnboardingStep('plans');
      return;
    }

    try {
      const res = await fetch('/api/student/start-trial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (res.ok && data.student) {
        setStudent(data.student);
        localStorage.setItem('mct_student', JSON.stringify(data.student));
        if (data.trialActivated) {
          setTrialPromptBanner({
            type: 'info',
            message: data.message || '🎁 تم تفعيل تجربتك المجانية لمدة 24 ساعة الآن عند أول استخدام للخدمات!',
          });
        }
        setOnboardingStep('dashboard');
        onAllowed();
      } else {
        setStudent((prev) =>
          prev
            ? {
                ...prev,
                isActivated: false,
                isExpired: true,
                subscriptionStatus: 'expired',
                remainingDays: 0,
                remainingHours: 0,
              }
            : prev
        );
        setTrialPromptBanner({
          type: 'warning',
          message:
            data.error ||
            'انتهت فترة التجربة المجانية (24 ساعة). يرجى الاشتراك أو إدخال كود التفعيل للمتابعة.',
        });
        setOnboardingStep('plans');
      }
    } catch {
      setTrialPromptBanner({
        type: 'warning',
        message: 'تعذر التحقق من حالة التجربة المجانية من الخادم. يرجى المحاولة مرة أخرى.',
      });
    }
  };

  function buildGuestTrialStateUpdate() {
    return buildGuestProfile(true);
  }

  const handleExploreAsGuest = (targetTab?: TabType) => {
    const activateNow = Boolean(targetTab && targetTab !== 'dashboard');
    const { profile, expired, justStarted } = buildGuestProfile(activateNow);
    setStudent(profile);
    if (expired) {
      setTrialPromptBanner({
        type: 'warning',
        message: 'انتهت فترة التجربة المجانية (24 ساعة). يرجى اختيار خطة الاشتراك أو إدخال كود التفعيل للمتابعة.',
      });
      setOnboardingStep('plans');
      return;
    }
    if (justStarted) {
      setTrialPromptBanner({
        type: 'info',
        message: '🎁 تم بدء تجربتك المجانية لمدة 24 ساعة الآن! استمتع بجميع خدمات الأكاديمية.',
      });
    }
    setOnboardingStep('dashboard');
    setActiveTab(targetTab || 'dashboard');
  };

  const handleLogout = () => {
    if (confirm('هل تريد بالتأكيد تسجيل الخروج من حسابك؟')) {
      setStudent(null);
      localStorage.removeItem('mct_auth_token');
      localStorage.removeItem('mct_student');
      setTrialPromptBanner(null);
      setOnboardingStep('welcome');
      setSelectedSubjectId(null);
      setSelectedLessonId(null);
      setSelectedExplainedLesson(null);
    }
  };

  const handleOpenAiWithTopic = (topic: string) => {
    ensureServiceAccess(() => {
      setAiInitialTopic(topic);
      setIsAiModalOpen(true);
    });
  };

  const handleMarkLessonComplete = async (lessonId: string, quizScore?: number) => {
    if (!student) return;

    const updatedCompleted = student.completedLessons?.includes(lessonId)
      ? student.completedLessons
      : [...(student.completedLessons || []), lessonId];

    const updatedQuizScores = { ...student.quizScores };
    if (quizScore !== undefined) {
      updatedQuizScores[lessonId] = quizScore;
    }

    const updatedStudent: StudentProfile = {
      ...student,
      completedLessons: updatedCompleted,
      quizScores: updatedQuizScores,
    };

    setStudent(updatedStudent);

    // Sync with backend API
    try {
      const token = localStorage.getItem('mct_auth_token');
      await fetch('/api/student/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          studentId: student.id,
          completedLessonId: lessonId,
          quizScore: quizScore !== undefined ? { lessonId, percentage: quizScore } : undefined,
        }),
      });
    } catch (e) {
      console.warn('Sync failed', e);
    }
  };

  // Find currently active lesson object
  const activeLesson = lessons.find((l) => l.id === selectedLessonId);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-blue-600 selection:text-white">
      
      {/* Top Header */}
      <Header
        student={student}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenAiModal={() => handleOpenAiWithTopic('')}
        onOpenExplainLesson={() =>
          ensureServiceAccess(() => {
            setSmartDoctorMode('explain');
            setActiveTab('explain');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenAssignments={() =>
          ensureServiceAccess(() => {
            setActiveTab('assignments');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenArduino={() =>
          ensureServiceAccess(() => {
            setActiveTab('arduino');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenLab={() =>
          ensureServiceAccess(() => {
            setActiveTab('physics-lab');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenCalculator={() =>
          ensureServiceAccess(() => {
            setActiveTab('calculator');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenLearningPath={() =>
          ensureServiceAccess(() => {
            setActiveTab('learning-path');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenReferences={() =>
          ensureServiceAccess(() => {
            setActiveTab('references');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenVideos={() =>
          ensureServiceAccess(() => {
            setActiveTab('videos');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenSmartDoctor={() =>
          ensureServiceAccess(() => {
            setSmartDoctorMode('explain');
            setActiveTab('smart-doctor');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenDailyChallenge={() =>
          ensureServiceAccess(() => {
            setActiveTab('daily-challenge');
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          })
        }
        onOpenLogin={handleOpenLogin}
        onOpenRegister={handleStartRegistration}
        onOpenActivation={() => setOnboardingStep('code')}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenGuide={() => setIsPlatformGuideOpen(true)}
        onLogout={handleLogout}
        onNavigateHome={() => {
          if (student) {
            setOnboardingStep('dashboard');
            setActiveTab('dashboard');
            setSelectedSubjectId(null);
            setSelectedLessonId(null);
            setSelectedExplainedLesson(null);
          } else {
            setOnboardingStep('welcome');
          }
        }}
      />

      {/* Main Container Area */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 ${student ? 'pb-24 md:pb-8' : 'pb-8'}`}>

        {/* Inline Free Trial / Subscription Notice Banner */}
        {trialPromptBanner && (
          <div
            className={`mb-5 rounded-2xl px-4 py-3 border flex items-center justify-between gap-3 text-xs sm:text-sm font-bold animate-fade-in ${
              trialPromptBanner.type === 'warning'
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                : 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
            }`}
            dir="rtl"
          >
            <span>{trialPromptBanner.message}</span>
            <div className="flex items-center gap-2 shrink-0">
              {trialPromptBanner.type === 'warning' && (
                <button
                  type="button"
                  onClick={() => setOnboardingStep('code')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
                >
                  إدخال كود التفعيل 🔑
                </button>
              )}
              <button
                type="button"
                onClick={() => setTrialPromptBanner(null)}
                className="px-2 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}
        
        {/* Session Verification Loader */}
        {isVerifyingSession ? (
          <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4 text-center">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-sm font-bold text-slate-600 dark:text-slate-400">
              جاري التحقق من الحساب والاشتراك من الخادم...
            </p>
          </div>
        ) : !student ? (
          <div>
            {onboardingStep === 'welcome' && (
              <WelcomeView
                onRegister={handleStartRegistration}
                onLogin={handleOpenLogin}
                onOpenActivation={() => setOnboardingStep('code')}
                onOpenAdmin={() => setIsAdminOpen(true)}
                onOpenVideos={() => ensureServiceAccess(() => setActiveTab('videos'))}
                onOpenSmartDoctor={() =>
                  ensureServiceAccess(() => {
                    setSmartDoctorMode('explain');
                    setActiveTab('smart-doctor');
                  })
                }
                onExploreAsGuest={() => handleExploreAsGuest()}
                onOpenGuide={() => setIsPlatformGuideOpen(true)}
                onOpenExplainLesson={() =>
                  ensureServiceAccess(() => {
                    setSmartDoctorMode('explain');
                    setActiveTab('explain');
                  })
                }
                onOpenCalculator={() => ensureServiceAccess(() => setActiveTab('calculator'))}
                onOpenArduino={() => ensureServiceAccess(() => setActiveTab('arduino'))}
                onOpenLab={() => ensureServiceAccess(() => setActiveTab('physics-lab'))}
                onOpenPhysicsLab={() => ensureServiceAccess(() => setActiveTab('physics-lab'))}
                onOpenReferences={() => ensureServiceAccess(() => setActiveTab('references'))}
                onOpenSubjects={() => ensureServiceAccess(() => setActiveTab('subjects'))}
                onOpenDailyChallenge={() =>
                  ensureServiceAccess(() => {
                    setSmartDoctorMode('solve-exam');
                    setActiveTab('smart-doctor');
                  })
                }
                onOpenProgress={() => ensureServiceAccess(() => setActiveTab('learning-path'))}
                onOpenAiModal={() => handleOpenAiWithTopic('')}
                subjects={subjects}
                monthlyPriceUSD={monthlyPriceUSD}
                yearlyPriceUSD={yearlyPriceUSD}
              />
            )}
            {onboardingStep === 'videos' && (
              <ExplanationVideosView
                onBack={() => setOnboardingStep('welcome')}
                onOpenAiWithTopic={(topic) => handleOpenAiWithTopic(topic)}
                onOpenSerwayReference={() => ensureServiceAccess(() => setActiveTab('references'))}
              />
            )}
            {onboardingStep === 'smart-doctor' && (
              <SmartDoctorProView
                student={null}
                initialMode={smartDoctorMode}
                onBackToDashboard={() => setOnboardingStep('welcome')}
              />
            )}

            {onboardingStep === 'physics-lab' && (
              <InteractivePhysicsLabView
                student={null}
                onBackToDashboard={() => setOnboardingStep('welcome')}
                onAskDoctorAboutTopic={() =>
                  ensureServiceAccess(() => {
                    setSmartDoctorMode('explain');
                    setActiveTab('smart-doctor');
                  })
                }
              />
            )}

            {onboardingStep === 'daily-challenge' && (
              <DailyChallengeView
                student={null}
                onBackToDashboard={() => setOnboardingStep('welcome')}
              />
            )}

            {onboardingStep === 'registration' && (
              <RegistrationView
                onProceedToPlans={handleRegistrationProceed}
                onBack={() => setOnboardingStep('welcome')}
                onOpenLogin={handleOpenLogin}
                onOpenGuide={() => setIsPlatformGuideOpen(true)}
                onRegistrationSuccess={handleActivationSuccess}
              />
            )}

            {onboardingStep === 'plans' && (
              <SubscriptionView
                monthlyPriceUSD={monthlyPriceUSD}
                yearlyPriceUSD={yearlyPriceUSD}
                onSelectPlan={handleSelectPlan}
                onOpenCode={() => setOnboardingStep('code')}
                backLabel="العودة للرئيسية"
                onBack={() => setOnboardingStep('welcome')}
              />
            )}

            {onboardingStep === 'payment' && (
              <PaymentInstructionsView
                studentData={regData}
                selectedPlan={selectedPlan}
                whatsappNumber={whatsappNumber}
                onProceedToCodeEntry={() => setOnboardingStep('code')}
                onBack={() => setOnboardingStep('plans')}
              />
            )}

            {onboardingStep === 'code' && (
              <ActivationCodeView
                onActivationSuccess={handleActivationSuccess}
                onBack={() => setOnboardingStep('welcome')}
                onOpenRegister={handleStartRegistration}
                whatsappNumber={whatsappNumber}
              />
            )}
          </div>
        ) : student ? (
          <div>
            {/* Direct Subscription Plans / Payment / Activation Code Screens (for trial-expired or activating students) */}
            {onboardingStep === 'plans' ? (
              <SubscriptionView
                monthlyPriceUSD={monthlyPriceUSD}
                yearlyPriceUSD={yearlyPriceUSD}
                onSelectPlan={handleSelectPlan}
                onOpenCode={() => setOnboardingStep('code')}
                backLabel="العودة إلى الرئيسية"
                onBack={() => setOnboardingStep('dashboard')}
              />
            ) : onboardingStep === 'payment' ? (
              <PaymentInstructionsView
                studentData={
                  regData.name
                    ? regData
                    : {
                        name: student.name,
                        phone: student.phone,
                        university: student.university,
                        studyLevel: student.studyLevel,
                        major: student.major,
                        email: student.email,
                      }
                }
                selectedPlan={selectedPlan}
                whatsappNumber={whatsappNumber}
                onProceedToCodeEntry={() => setOnboardingStep('code')}
                onBack={() => setOnboardingStep('plans')}
              />
            ) : onboardingStep === 'code' ? (
              <ActivationCodeView
                onActivationSuccess={handleActivationSuccess}
                onBack={() => setOnboardingStep('dashboard')}
                whatsappNumber={whatsappNumber}
              />
            ) : selectedLessonId && activeLesson ? (
              /* If a lesson is specifically opened, show LessonDetailView */
              <LessonDetailView
                lesson={activeLesson}
                onBack={() => setSelectedLessonId(null)}
                onOpenAiForLesson={(lessonTitle) => handleOpenAiWithTopic(`اشرح لي درس "${lessonTitle}" والمسائل المتعلقة به`)}
                onMarkComplete={handleMarkLessonComplete}
                isCompleted={student.completedLessons?.includes(activeLesson.id) || false}
                savedQuizScore={student.quizScores?.[activeLesson.id]}
                onOpenExam={(lesson) => handleOpenExamModal(undefined, lesson)}
              />
            ) : selectedLessonId && !activeLesson ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center space-y-4 border border-slate-200 dark:border-slate-800 shadow-sm">
                <p className="text-slate-700 dark:text-slate-300 font-bold">الدرس المطلوب غير متوفر حاليًا أو قيد التحديث.</p>
                <button
                  onClick={() => setSelectedLessonId(null)}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer transition-all"
                >
                  العودة للدروس
                </button>
              </div>
            ) : (
              /* Main Student Navigation Tabs */
              <div>
                
                {/* 1. Dashboard Tab - Exactly matching the screenshot design */}
                {activeTab === 'dashboard' && (
                  <WelcomeView
                    student={student}
                    onRegister={handleStartRegistration}
                    onLogin={handleOpenLogin}
                    onLogout={handleLogout}
                    onOpenProfile={() => setIsProfileModalOpen(true)}
                    onOpenActivation={() => setOnboardingStep('code')}
                    onOpenAdmin={() => setIsAdminOpen(true)}
                    onOpenVideos={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('videos');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenSmartDoctor={() =>
                      ensureServiceAccess(() => {
                        setSmartDoctorMode('explain');
                        setActiveTab('smart-doctor');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onExploreAsGuest={() => handleExploreAsGuest()}
                    onOpenGuide={() => setIsPlatformGuideOpen(true)}
                    onOpenExplainLesson={() =>
                      ensureServiceAccess(() => {
                        setSmartDoctorMode('explain');
                        setActiveTab('explain');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenCalculator={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('calculator');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenArduino={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('arduino');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenLab={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('physics-lab');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenPhysicsLab={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('physics-lab');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenReferences={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('references');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenSubjects={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('subjects');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenDailyChallenge={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('daily-challenge');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenProgress={() =>
                      ensureServiceAccess(() => {
                        setActiveTab('learning-path');
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      })
                    }
                    onOpenAiModal={() => handleOpenAiWithTopic('')}
                    subjects={subjects}
                    monthlyPriceUSD={monthlyPriceUSD}
                    yearlyPriceUSD={yearlyPriceUSD}
                  />
                )}

                {/* Sub-view Universal Return Bar (Guarantees Student Never Gets Lost) */}
                {activeTab !== 'dashboard' && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 mb-6 shadow-xs flex items-center justify-between gap-3 animate-fade-in" dir="rtl">
                    <button
                      onClick={() => {
                        setActiveTab('dashboard');
                        setSelectedSubjectId(null);
                        setSelectedLessonId(null);
                        setSelectedExplainedLesson(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm cursor-pointer transition-all shadow-xs active:scale-95"
                    >
                      <span>←</span>
                      <span>العودة للرئيسية (خدمات الأكاديمية)</span>
                    </button>
                    <span className="font-extrabold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">
                      {activeTab === 'physics-lab' && '🔬 المختبر الفيزيائي التفاعلي (ميكانيكا وحركة 3D)'}
                      {activeTab === 'explain' && '💡 اشرح لي درس اليوم (نص، صورة أو فيديو)'}
                      {activeTab === 'smart-doctor' && '🏛️ القاعة الدراسية — الدكتور والسبورة الذكية'}
                      {activeTab === 'subjects' && '📚 المقررات الهندسية'}
                      {activeTab === 'calculator' && '📐 الحاسبة الهندسية المتطورة'}
                      {activeTab === 'arduino' && '🕹️ المحاكاة الهندسية (Arduino والدوائر)'}
                      {activeTab === 'lab' && '🔬 مختبر المشاريع الهندسية الافتراضي'}
                      {activeTab === 'references' && '📖 المكتبة الرقمية ومرجع Serway'}
                      {activeTab === 'daily-challenge' && '📝 بنك الأسئلة وتحدي اليوم الهندسي'}
                      {activeTab === 'learning-path' && '📊 تقدمك الدراسي ومسار التعلم'}
                      {activeTab === 'videos' && '🎬 مكتبة فيديوهات الشرح'}
                      {activeTab === 'assignments' && '🎓 منشئ التكليفات الهندسية'}
                    </span>
                  </div>
                )}

                {/* 1.4 Educational Video Library Tab */}
                {activeTab === 'videos' && (
                  <EducationalVideoLibraryView
                    student={student}
                    onNavigateToTab={(tab) => {
                      if (['lab', 'circuits', 'arduino', 'dashboard', 'subjects'].includes(tab)) {
                        setActiveTab(tab as any);
                      }
                    }}
                  />
                )}

                {/* 1.45 Smart Doctor Pro Tab */}
                {activeTab === 'smart-doctor' && (
                  <SmartDoctorProView
                    student={student}
                    initialMode={smartDoctorMode}
                    onBackToDashboard={() => setActiveTab('dashboard')}
                  />
                )}

                {/* 1.48 Daily Mechatronics Challenge Tab */}
                {activeTab === 'daily-challenge' && (
                  <DailyChallengeView
                    student={student}
                    onBackToDashboard={() => setActiveTab('dashboard')}
                  />
                )}

                {/* 1.5 Personalized Learning Path Tab */}
                {activeTab === 'learning-path' && (
                  <PersonalizedLearningPathView
                    student={student}
                    subjects={subjects}
                    lessons={lessons}
                    onSelectLesson={(lessonId) => {
                      setSelectedLessonId(lessonId);
                    }}
                    onSelectSubject={(subjectId) => {
                      setSelectedSubjectId(subjectId);
                      setActiveTab('subjects');
                    }}
                    onNavigateToTool={(toolId) => {
                      if (['circuits', 'formulas', 'units', 'math', 'assignments', 'arduino', 'lab', 'calculator'].includes(toolId)) {
                        setActiveTab(toolId as any);
                      } else {
                        setActiveTab('formulas');
                      }
                    }}
                    onBackToDashboard={() => setActiveTab('dashboard')}
                  />
                )}

                {/* 2. Explain Lesson Tab ("اشرح لي درس اليوم") */}
                {activeTab === 'explain' && (
                  <SmartDoctorProView
                    student={student}
                    initialMode="explain"
                    onBackToDashboard={() => setActiveTab('dashboard')}
                  />
                )}

                {/* 2.5 Engineering Assignment Generator Tab ("منشئ التكليفات الهندسية") */}
                {activeTab === 'assignments' && (
                  <AssignmentGeneratorView
                    student={student}
                    onNavigateToTab={(tab) => {
                      setActiveTab(tab as any);
                      setSelectedLessonId(null);
                    }}
                  />
                )}

                {/* 2.6 Arduino & Electronic Circuit Simulator Tab ("محاكي Arduino والدوائر الإلكترونية") */}
                {activeTab === 'arduino' && (
                  <ArduinoSimulatorView />
                )}

                {/* 2.7 Smart Engineering Lab Tab ("مختبر المشاريع الهندسية الذكي") */}
                {activeTab === 'lab' && (
                  <ProjectLabView
                    student={student}
                    onNavigateHome={() => {
                      setActiveTab('dashboard');
                      setSelectedLessonId(null);
                      setSelectedExplainedLesson(null);
                    }}
                    onNavigateToTab={(tab) => {
                      setActiveTab(tab as any);
                      setSelectedLessonId(null);
                      if (tab !== 'explain') {
                        setSelectedExplainedLesson(null);
                      }
                    }}
                  />
                )}

                {/* 2.75 Interactive 3D Physics Lab Tab ("المختبر الفيزيائي التفاعلي") */}
                {activeTab === 'physics-lab' && (
                  <InteractivePhysicsLabView
                    student={student}
                    onBackToDashboard={() => {
                      setActiveTab('dashboard');
                      setSelectedLessonId(null);
                      setSelectedExplainedLesson(null);
                    }}
                    onAskDoctorAboutTopic={(topic) => {
                      setSmartDoctorMode('explain');
                      setActiveTab('smart-doctor');
                      setSelectedLessonId(null);
                      setSelectedExplainedLesson(null);
                    }}
                  />
                )}

                {/* 2.8 Scientific Calculator Tab ("الحاسبة العلمية") */}
                {activeTab === 'calculator' && (
                  <ScientificCalculatorView
                    onBackToDashboard={() => {
                      setActiveTab('dashboard');
                      setSelectedLessonId(null);
                    }}
                    onAskAiWithTopic={(topic) => handleOpenAiWithTopic(topic)}
                  />
                )}

                {/* 3. Subjects Tab */}
                {activeTab === 'subjects' && (
                  <SubjectsView
                    subjects={subjects}
                    lessons={lessons}
                    selectedSubjectId={selectedSubjectId}
                    onSelectSubject={(subjId) => setSelectedSubjectId(subjId)}
                    onSelectLesson={(lessonId) => {
                      setSelectedLessonId(lessonId);
                    }}
                    completedLessons={student.completedLessons || []}
                    onOpenExam={(subject, lesson) => handleOpenExamModal(subject, lesson)}
                  />
                )}

                {/* 4. Formula Analyzer Tab */}
                {activeTab === 'formulas' && (
                  <FormulaAnalyzerView
                    onAskAi={(formulaName) => handleOpenAiWithTopic(formulaName)}
                  />
                )}

                {/* 5. Unit Converter Tab */}
                {activeTab === 'units' && <UnitConverterView />}

                {/* 6. Circuits Lab Tab */}
                {activeTab === 'circuits' && <CircuitsHelperView />}

                {/* 7. Math Helper Tab */}
                {activeTab === 'math' && <MathHelperView />}

                {/* 8. References Library Tab ("مكتبة الكتب والمراجع — Serway") */}
                {activeTab === 'references' && (
                  <ReferencesLibraryView
                    student={student}
                    onExplainTopic={(topic) => {
                      setSelectedExplainedLesson(null);
                      setSelectedLessonId(null);
                      setActiveTab('explain');
                      window.dispatchEvent(new CustomEvent('mct_explain_topic', { detail: { topic } }));
                    }}
                    onOpenTool={(toolId) => {
                      if (['videos', 'circuits', 'formulas', 'units', 'math', 'assignments', 'arduino', 'lab', 'calculator'].includes(toolId)) {
                        setActiveTab(toolId as any);
                      } else {
                        setActiveTab('formulas');
                      }
                    }}
                    onBackToDashboard={() => setActiveTab('dashboard')}
                  />
                )}

              </div>
            )}

          </div>
        ) : null}

      </main>

      {/* Mobile Bottom Navigation Bar (Visible only inside sub-tools for quick access) */}
      {student && onboardingStep === 'dashboard' && activeTab !== 'dashboard' && (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab === 'ai') {
              handleOpenAiWithTopic('');
            } else if (tab === 'dashboard') {
              setActiveTab('dashboard');
              setSelectedLessonId(null);
              setSelectedExplainedLesson(null);
            } else {
              ensureServiceAccess(() => {
                setActiveTab(tab);
                setSelectedLessonId(null);
                if (tab !== 'explain') {
                  setSelectedExplainedLesson(null);
                }
              });
            }
          }}
        />
      )}

      {/* Student Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onOpenRegister={() => {
          setIsLoginModalOpen(false);
          setOnboardingStep('registration');
        }}
        onOpenActivation={() => {
          setIsLoginModalOpen(false);
          setOnboardingStep('code');
        }}
        whatsappNumber={whatsappNumber}
      />

      {/* AI Assistant Modal */}
      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        initialTopic={aiInitialTopic}
        currentLessonTitle={activeLesson?.title}
        currentSubjectName={subjects.find((s) => s.id === activeLesson?.subjectId)?.name}
      />

      {/* Student Profile & Settings Modal */}
      {student && (
        <StudentProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          student={student}
          onUpdateStudent={(updated) => {
            setStudent(updated);
            localStorage.setItem('mct_student', JSON.stringify(updated));
          }}
          onOpenActivation={() => {
            setIsProfileModalOpen(false);
            setOnboardingStep('code');
          }}
          onLogout={handleLogout}
        />
      )}

      {/* Admin Panel Modal */}
      <AdminPanelView
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onSubjectsUpdated={() => fetchSettingsAndSubjects()}
      />

      {/* Expected Exam Paper Modal (PDF & Image Export) */}
      {examModalConfig?.isOpen && (
        <ExamModal
          isOpen={examModalConfig.isOpen}
          onClose={() => setExamModalConfig(null)}
          subject={examModalConfig.subject}
          lesson={examModalConfig.lesson}
          customLessonTitle={examModalConfig.customLessonTitle}
          customLessonContent={examModalConfig.customLessonContent}
          student={student || undefined}
        />
      )}

      {/* Platform Detailed Usage Guide Modal */}
      <PlatformGuideModal
        isOpen={isPlatformGuideOpen}
        onClose={() => setIsPlatformGuideOpen(false)}
        onOpenRegister={handleStartRegistration}
      />

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-bold text-slate-700 dark:text-slate-300">
            أكاديمية الميكاترونكس اليمنية © {new Date().getFullYear()} – "افهم الميكاترونكس بطريقة سهلة"
          </p>
          <p>
            مخصصة لطلاب الميكاترونكس في الجامعات اليمنيه للتفعيل والتواصل عبر واتساب 785500075
          </p>
          <div className="pt-1 flex items-center justify-center gap-4 text-[11px]">
            <button
              onClick={handleOpenLogin}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:underline cursor-pointer"
            >
              دخول الطلاب
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
