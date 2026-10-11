export interface Translations {
  appName: string;
  tagline: string;
  navStudentDashboard: string;
  navMissions: string;
  navMyProgress: string;
  navTeacherDashboard: string;
  navPrePostTest: string;
  navSettings: string;
  welcomeBack: string;
  masteryScore: string;
  missionsCompleted: string;
  conceptsMastered: string;
  needsPractice: string;
  continueLearning: string;
  startDiagnostic: string;
  diagnosticDesc: string;
  missionAvailable: string;
  missionLocked: string;
  missionMastered: string;
  retakeMission: string;
  startMission: string;
  question: string;
  submitAnswer: string;
  nextQuestion: string;
  requestHint: string;
  hintUsed: string;
  explanation: string;
  misconceptionAlert: string;
  congratulations: string;
  retryQuestion: string;
  teacherOverview: string;
  classAccuracy: string;
  studentsNeedingSupport: string;
  reteachingRecommendations: string;
  languageToggle: string;
  demoModeNotice: string;
}

export const TRANSLATIONS: Record<'en' | 'te', Translations> = {
  en: {
    appName: 'LearnQuest AI',
    tagline: 'Adaptive Mastery Learning for Class 6 Mathematics',
    navStudentDashboard: 'Student Dashboard',
    navMissions: 'Learning Missions',
    navMyProgress: 'My Progress',
    navTeacherDashboard: 'Teacher Dashboard',
    navPrePostTest: 'Pre & Post Test',
    navSettings: 'Settings & Demo',
    welcomeBack: 'Welcome back,',
    masteryScore: 'Mastery Accuracy',
    missionsCompleted: 'Missions Mastered',
    conceptsMastered: 'Concepts Mastered',
    needsPractice: 'Needs Practice',
    continueLearning: 'Continue Learning Quest',
    startDiagnostic: 'Take Diagnostic Assessment',
    diagnosticDesc: '5 quick questions to tailor your personalized fraction learning path.',
    missionAvailable: 'Ready to Play',
    missionLocked: 'Locked',
    missionMastered: 'Mastered',
    retakeMission: 'Practice Again',
    startMission: 'Start Mission',
    question: 'Question',
    submitAnswer: 'Check Answer',
    nextQuestion: 'Next Question',
    requestHint: 'Need a Hint?',
    hintUsed: 'Targeted Hint Provided',
    explanation: 'Why this works:',
    misconceptionAlert: 'Targeted Misconception Insight:',
    congratulations: 'Mission Complete!',
    retryQuestion: 'Try Similar Question',
    teacherOverview: 'Class 6 Math Analytics',
    classAccuracy: 'Class Accuracy',
    studentsNeedingSupport: 'Students Needing Support',
    reteachingRecommendations: 'Concepts for Targeted Reteaching',
    languageToggle: 'Language / భాష',
    demoModeNotice: 'Demo Mode (Offline Local Storage & Supabase Sync Enabled)',
  },
  te: {
    appName: 'లెర్న్‌క్వెస్ట్ AI (LearnQuest)',
    tagline: '6వ తరగతి గణితం - భిన్నాల అడాప్టివ్ నైపుణ్య సాధన',
    navStudentDashboard: 'విద్యార్థి డ్యాష్‌బోర్డ్',
    navMissions: 'లెర్నింగ్ మిషన్లు',
    navMyProgress: 'నా పురోగతి',
    navTeacherDashboard: 'ఉపాధ్యాయుల డ్యాష్‌బోర్డ్',
    navPrePostTest: 'ప్రీ & పోస్ట్ టెస్ట్',
    navSettings: 'సెట్టింగ్‌లు & డెమో',
    welcomeBack: 'స్వాగతం,',
    masteryScore: 'నైపుణ్య ఖచ్చితత్వం',
    missionsCompleted: 'పూర్తయిన మిషన్లు',
    conceptsMastered: 'సాధించిన అంశాలు',
    needsPractice: 'సాధన అవసరమైనవి',
    continueLearning: 'లెర్నింగ్ కొనసాగించండి',
    startDiagnostic: 'డయాగ్నస్టిక్ అసెస్‌మెంట్ రాయండి',
    diagnosticDesc: 'మీ అభ్యాస స్థాయిని అంచనా వేయడానికి 5 ముఖ్యమైన ప్రశ్నలు.',
    missionAvailable: 'ప్రారంభించండి',
    missionLocked: 'లాక్ చేయబడింది',
    missionMastered: 'సాధించబడింది',
    retakeMission: 'మళ్లీ ప్రాక్టీస్ చేయండి',
    startMission: 'మిషన్ ప్రారంభించండి',
    question: 'ప్రశ్న',
    submitAnswer: 'సమాధానం సరిచూడండి',
    nextQuestion: 'తదుపరి ప్రశ్న',
    requestHint: 'సహాయం (హింట్) కావాలా?',
    hintUsed: 'అడాప్టివ్ హింట్ ఇవ్వబడింది',
    explanation: 'ఎందుకు సరైనది:',
    misconceptionAlert: 'అపోహపై విశ్లేషణ:',
    congratulations: 'మిషన్ పూర్తయింది!',
    retryQuestion: 'మరోసారి ప్రయత్నించండి',
    teacherOverview: 'తరగతి గణిత విశ్లేషణ',
    classAccuracy: 'తరగతి సగటు మార్కులు',
    studentsNeedingSupport: 'సహాయం అవసరమైన విద్యార్థులు',
    reteachingRecommendations: 'తిరిగి బోధించాల్సిన అంశాలు',
    languageToggle: 'భాష / Language',
    demoModeNotice: 'డెమో మోడ్ (ఆఫ్‌లైన్ నిల్వ & సుపాబేస్ అనుసంధానం)',
  },
};
