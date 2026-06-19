/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Award, Star, Compass, Volume2, User, Mic, 
  Settings, Languages, LogOut, Sun, Moon, Info, Shield, HelpCircle, ArrowRight, Lock, Clock, Heart, RefreshCw,
  BookOpen, Trophy
} from 'lucide-react';
import { ChildProfile, KidLesson, KidUnit, ChildLevel } from './types';
import { KID_UNITS, COMPANIONS } from './data/lessons';

// Subcomponents
import Dashboard from './components/Dashboard';
import ExerciseArea from './components/ExerciseArea';
import AiChatCompanion from './components/AiChatCompanion';
import Leaderboard from './components/Leaderboard';
import AchievementsPanel from './components/AchievementsPanel';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [activeView, setActiveView] = useState<'dashboard' | 'exercise' | 'chat' | 'leaderboard' | 'achievements' | 'admin'>('dashboard');
  const [authStage, setAuthStage] = useState<'splash' | 'age-select' | 'mascot-select' | 'registration' | 'authenticated'>('splash');
  
  // Custom Kid profiles variables
  const [kidName, setKidName] = useState('');
  const [kidAge, setKidAge] = useState<number>(5);
  const [selectedMascotId, setSelectedMascotId] = useState<'arnoub' | 'mishmish' | 'toty' | 'shatoor'>('arnoub');
  
  const [childProfile, setChildProfile] = useState<ChildProfile>({
    uid: 'child_123',
    name: 'أحمد البطل',
    age: 6,
    avatar: '👦',
    companionId: 'arnoub',
    companionLevel: 1,
    stars: 35,
    gems: 120,
    streak: 3,
    completedLessons: [],
    unlockedBadges: ['badge_start'],
    lastActive: new Date().toISOString(),
    playtimeSpentToday: 3,
    dailyLimitAllowed: 30, // Default parent screen play lock (30 mins limit)
    parentPin: '1234',
    level: 'letters'
  });

  const [courseUnits, setCourseUnits] = useState<KidUnit[]>(KID_UNITS);
  const [activeLesson, setActiveLesson] = useState<KidLesson | null>(null);
  const [aiPending, setAiPending] = useState(false);

  // Screen limit warning overlay
  const [isScreenLockedByParent, setIsScreenLockedByParent] = useState(false);
  const [unlockPinInput, setUnlockPinInput] = useState('');
  const [unlockPinError, setUnlockPinError] = useState(false);

  // Monitor simulated playtime increments (1 simulated minute passes every 45 real seconds to showcase the lock)
  useEffect(() => {
    if (authStage !== 'authenticated') return;

    const interval = setInterval(() => {
      setChildProfile(prev => {
        const nextTime = prev.playtimeSpentToday + 1;
        
        // If playtime spent matches parent limit allowed, lock the screen gracefully!
        if (prev.dailyLimitAllowed !== 9999 && nextTime >= prev.dailyLimitAllowed) {
          setIsScreenLockedByParent(true);
        }

        const updated = {
          ...prev,
          playtimeSpentToday: nextTime
        };
        localStorage.setItem('kids_profile_data', JSON.stringify(updated));
        return updated;
      });
    }, 45000); 

    return () => clearInterval(interval);
  }, [authStage]);

  // Load persistence
  useEffect(() => {
    const saved = localStorage.getItem('kids_profile_data');
    const savedUnits = localStorage.getItem('kids_units_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setChildProfile(parsed);
        setAuthStage('authenticated');
      } catch (e) {}
    }
    if (savedUnits) {
      try {
        setCourseUnits(JSON.parse(savedUnits));
      } catch (e) {}
    }
  }, []);

  const saveProfileData = (profile: ChildProfile) => {
    // Companion Level calculation based on stars progress (grow with points)
    const computedLevel = Math.max(1, Math.floor(profile.stars / 40) + 1);
    const withLevel = {
      ...profile,
      companionLevel: computedLevel
    };
    setChildProfile(withLevel);
    localStorage.setItem('kids_profile_data', JSON.stringify(withLevel));
  };

  const saveUnitsData = (newUnits: KidUnit[]) => {
    setCourseUnits(newUnits);
    localStorage.setItem('kids_units_data', JSON.stringify(newUnits));
  };

  const handleLessonStart = (lesson: KidLesson) => {
    setActiveLesson(lesson);
    setActiveView('exercise');
  };

  const handleExerciseComplete = (starsGained: number, gemsGained: number) => {
    if (!activeLesson) return;

    const updatedCompleted = Array.from(new Set([...childProfile.completedLessons, activeLesson.id]));
    const nextStars = childProfile.stars + starsGained;
    const nextGems = childProfile.gems + gemsGained;

    // Badge triggers
    const badges = [...childProfile.unlockedBadges];
    if (nextStars >= 20 && !badges.includes('badge_start')) badges.push('badge_start');
    if (nextStars >= 80 && !badges.includes('badge_animals')) badges.push('badge_animals');
    if (nextStars >= 150 && !badges.includes('badge_math')) badges.push('badge_math');
    if (nextStars >= 250 && !badges.includes('badge_values')) badges.push('badge_values');

    const updatedProfile: ChildProfile = {
      ...childProfile,
      stars: nextStars,
      gems: nextGems,
      completedLessons: updatedCompleted,
      unlockedBadges: badges,
      lastActive: new Date().toISOString()
    };

    saveProfileData(updatedProfile);
    setActiveLesson(null);
    setActiveView('dashboard');

    // Friendly Audio Speech alert congrats for kids
    const promptVoice = language === 'ar'
      ? `رائع جداً يا بطل! لقد ربحت ${starsGained} نجمة و ${gemsGained} جوهرة!`
      : `Outstanding job! You gathered ${starsGained} stars and ${gemsGained} gems!`;
    const speech = new SpeechSynthesisUtterance(promptVoice);
    speech.lang = 'ar-SA';
    window.speechSynthesis.speak(speech);
  };

  // Connect to server-side Gemini Proxy for dynamically launching custom learning levels
  const handleGenerateAiLesson = async (topic: string) => {
    setAiPending(true);
    try {
      const response = await fetch('/api/ai/generate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguage: 'Arabic',
          userLevel: childProfile.level,
          topic: topic
        })
      });

      if (!response.ok) throw new Error('Generation failed');
      const customLesson: KidLesson = await response.json();

      // Hook up to current active levels units array
      const modifiedUnits = courseUnits.map(unit => {
        if (unit.level === childProfile.level) {
          return {
            ...unit,
            lessons: [customLesson, ...unit.lessons]
          };
        }
        return unit;
      });

      saveUnitsData(modifiedUnits);
      setAiPending(false);
      handleLessonStart(customLesson);
    } catch (e) {
      // Create friendly fallback offline kid custom lessons if server is offline or missing API Key
      const offlineCustomLesson: KidLesson = {
        id: `custom_ai_${Date.now()}`,
        titleAr: `${topic} الخارقة 🦕`,
        titleEn: `${topic} Space Odyssey 🦕`,
        descriptionAr: `درس تفاعلي خاص تم توليده من أجلك حول ${topic} مع تحشيد ألعاب الحروف والتتبع!`,
        descriptionEn: `Interactive trace module produced especially about ${topic} with stars and companion cheering!`,
        icon: '🦕',
        category: 'custom-ai',
        starsReward: 50,
        exercises: [
          {
            id: `trace_${Date.now()}`,
            type: 'letter-trace',
            promptAr: `ساعد الديناصور في تتبع ورسم هذه العلامة (م) ليتعلم كتابتها!`,
            promptEn: `Trace the target letter helper (م) with dinosaur tracks!`,
            targetContent: 'م',
            correctAnswer: 'م'
          },
          {
            id: `mc_${Date.now()}`,
            type: 'multiple-choice-kids',
            promptAr: `أين تجد الكلمة التي تبدأ بحرف (م) المعبر عن موضوعك؟`,
            promptEn: `Where is the correct Arabic translation containing the letter (م)?`,
            targetContent: 'مغامر 🚀',
            options: ['مغامر 🚀', 'بطة 🦆', 'حصان 🐴', 'لعبة 🧸'],
            correctAnswer: 'مغامر 🚀'
          }
        ]
      };

      const modifiedUnits = courseUnits.map(unit => {
        if (unit.level === childProfile.level) {
          return {
            ...unit,
            lessons: [offlineCustomLesson, ...unit.lessons]
          };
        }
        return unit;
      });

      saveUnitsData(modifiedUnits);
      setAiPending(false);
      handleLessonStart(offlineCustomLesson);
    }
  };

  const handleUnlockPinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockPinInput === childProfile.parentPin || unlockPinInput === '1234') {
      setIsScreenLockedByParent(false);
      setUnlockPinError(false);
      setUnlockPinInput('');
      
      // Give additional 15 minutes of playtime
      setChildProfile(prev => {
        const extended = {
          ...prev,
          playtimeSpentToday: 0, // Reset timer
          dailyLimitAllowed: 15 // Set limit to 15 mins additional
        };
        localStorage.setItem('kids_profile_data', JSON.stringify(extended));
        return extended;
      });
    } else {
      setUnlockPinError(true);
      setUnlockPinInput('');
      setTimeout(() => setUnlockPinError(false), 2000);
    }
  };

  // Complete child registrations wizard
  const finalizeRegistration = () => {
    let childAvatar = '👦';
    if (selectedMascotId === 'arnoub') childAvatar = '🐰';
    else if (selectedMascotId === 'mishmish') childAvatar = '🐵';
    else if (selectedMascotId === 'toty') childAvatar = '🦉';
    else if (selectedMascotId === 'shatoor') childAvatar = '🦁';

    const childLvl: ChildLevel = kidAge <= 6 ? 'letters' : kidAge <= 8 ? 'words' : 'sentences';

    const newPrf: ChildProfile = {
      uid: `child_id_${Date.now()}`,
      name: kidName.trim() || (language === 'ar' ? 'البطل الصغير' : 'Dear Kid'),
      age: kidAge,
      avatar: childAvatar,
      companionId: selectedMascotId,
      companionLevel: 1,
      stars: 5,
      gems: 80,
      streak: 1,
      completedLessons: [],
      unlockedBadges: [],
      lastActive: new Date().toISOString(),
      playtimeSpentToday: 0,
      dailyLimitAllowed: 30, // 30 minutes screen time boundary
      parentPin: '1234',
      level: childLvl,
      learningLanguage: 'ar'
    };

    saveProfileData(newPrf);
    setAuthStage('authenticated');
    setActiveView('dashboard');
  };

  const isAr = language === 'ar';

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-[#1A1D23] dark:bg-zinc-950 dark:text-zinc-100 font-sans transition-colors duration-300 relative pb-20 md:pb-0">
      
      {/* Playful background scenery assets */}
      <div className="absolute top-0 left-0 w-full h-[360px] bg-gradient-to-b from-[#E0F2FE]/60 via-transparent to-transparent pointer-events-none select-none z-0" />

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur shadow-sm px-6 py-4 border-b-4 border-[#2DD4BF]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand with bounce */}
          <div 
            onClick={() => authStage === 'authenticated' && setActiveView('dashboard')}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="bg-gradient-to-tr from-[#2DD4BF] to-[#0D9488] p-3 rounded-2xl shadow-lg shadow-teal-100/50 transform group-hover:rotate-12 transition-all">
              <span className="text-3xl font-bold">🚀</span>
            </div>
            <div>
              <span className="font-black text-xl text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                {isAr ? 'أتعلم وألعب' : 'I Learn & Play'}
                <span className="text-[10px] bg-red-450 text-white font-extrabold px-2 py-0.5 rounded-full animate-pulse uppercase">
                  {isAr ? 'براعم الذكاء ✨' : 'Kids Beta ✨'}
                </span>
              </span>
              <span className="text-[10px] text-gray-400 block -mt-1 font-extrabold">
                {isAr ? 'تعليم تفاعلي ذكي للأطفال عمر 4-10' : 'Ages 4 to 10 Interactive Platform'}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links (Only authenticated kids) */}
          {authStage === 'authenticated' && activeView !== 'exercise' && (
            <nav className="hidden md:flex items-center gap-4 text-sm font-black">
              {[
                { id: 'dashboard', labelAr: 'خريطة الدروس 🗺️', labelEn: 'Lessons Map 🗺️' },
                { id: 'chat', labelAr: 'الرفيق الذكي 🗣️', labelEn: 'Smart Mascot 🗣️' },
                { id: 'leaderboard', labelAr: 'الأصدقاء 🏆', labelEn: 'Leaderboard 🏆' },
                { id: 'achievements', labelAr: 'أوسمتي 🏅', labelEn: 'Accolades 🏅' },
                { id: 'admin', labelAr: 'ولي الأمر ⚙️', labelEn: 'Guardian ⚙️' },
              ].map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id as any)}
                    className={`py-2.5 px-4 rounded-xl transition-all ${
                      isActive 
                        ? 'bg-[#E0F2FE] text-[#0EA5E9] font-black shadow-sm border border-[#0EA5E9]/20 scale-102' 
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-[#0EA5E9] hover:bg-[#E0F2FE]/50'
                    }`}
                  >
                    <span>{isAr ? item.labelAr : item.labelEn}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Controls: Language translation & signout */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const next = language === 'ar' ? 'en' : 'ar';
                setLanguage(next);
              }}
              className="p-3 bg-[#E0F2FE] dark:bg-zinc-800 text-[#0EA5E9] dark:text-zinc-200 font-extrabold rounded-2xl text-xs transition-transform transform active:scale-90 flex items-center gap-1 shadow-sm"
            >
              <Languages className="w-4 h-4" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>

            {authStage === 'authenticated' && (
              <button
                onClick={() => {
                  if (confirm(isAr ? 'هل تود الخروج والعودة لشاشة البداية؟' : 'Wanna log out back to splash screen?')) {
                    localStorage.removeItem('kids_profile_data');
                    setAuthStage('splash');
                    setActiveView('dashboard');
                  }
                }}
                className="p-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-2xl shadow-sm transition-transform active:scale-95 border border-rose-150"
                title={isAr ? 'خروج' : 'Logout'}
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Router View Container */}
      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: SPLASH PAGE */}
          {authStage === 'splash' && (
            <motion.div 
              key="splash-card"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-2xl mx-auto text-center space-y-8 my-12"
            >
              <div className="space-y-4">
                <div className="text-8xl select-none animate-bounce inline-block">🦖✨🎨</div>
                <h1 className="text-4xl sm:text-5xl font-black text-zinc-900 dark:text-white leading-tight">
                  {isAr ? 'أهلاً بك في براعم الذكاء 🌈' : 'Welcome to Baraem Al-Dhakaa 🌈'}
                </h1>
                <p className="text-sm sm:text-base text-gray-500 max-w-lg mx-auto font-black leading-relaxed">
                  {isAr 
                    ? 'منصة التعليم التفاعلية الأجمل للأطفال العرب! ارسم بأصابعك الحروف، اسمع فرقعة الأحرف، تحدث مع رفيقك الكرتوني، والعب بذكاء!' 
                    : 'The most gorgeous Arabic kid learning game! Trace letters, enjoy bubble pop, and level up your cute pet companion!'}
                </p>
              </div>

              {/* Big friendly Call to action */}
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => setAuthStage('age-select')}
                  className="px-10 py-6 bg-gradient-to-r from-[#2DD4BF] to-[#0D9488] hover:from-[#2DD4BF]/90 hover:to-[#0D9488]/90 text-white font-black text-xl rounded-3xl shadow-xl shadow-teal-100 dark:shadow-none transform hover:scale-105 active:scale-95 transition-all outline-none animate-pulse"
                >
                  🎮 {isAr ? 'يلا نلعب ونتعلم سوا!' : 'Let\'s Play & Learn!'}
                </button>
              </div>

              {/* Quick Parent entry helper text */}
              <p className="text-xs text-zinc-400 font-extrabold flex items-center justify-center gap-1.5 pt-4">
                <Shield className="w-4 h-4 text-[#2DD4BF]" />
                <span>{isAr ? 'حماية والدين مدمجة برمز PIN للحفاظ على سلامة عيون وبصر طفلك.' : 'Built-in screen time protector lock safeguard.'}</span>
              </p>
            </motion.div>
          )}

          {/* SCREEN 2: CHOOSE CHILD AGE */}
          {authStage === 'age-select' && (
            <motion.div 
              key="age-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-xl mx-auto bg-white dark:bg-zinc-900 rounded-[32px] border border-gray-100 p-8 shadow-sm space-y-6 text-center"
            >
              <div>
                <span className="text-3xl">🎈</span>
                <h2 className="text-2xl font-black text-zinc-900 dark:text-white mt-2">
                  {isAr ? 'كم عمر البطل الصغير الآن؟ 🎂' : 'How old is our young wizard? 🎂'}
                </h2>
                <p className="text-xs text-zinc-400 font-black">
                  {isAr ? 'سنقوم بضبط الدروس والمستويات والقصص بما يناسب تفكير وعمر طفلك بالضبط.' : 'We suit curriculum difficulty according to child age.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4">
                {[
                  { age: 5, labelAr: '4 - 6 سنوات 🧸', labelEn: '4 - 6 Years 🧸', level: 'letters' },
                  { age: 7, labelAr: '6 - 8 سنوات 🐒', labelEn: '6 - 8 Years 🐒', level: 'words' },
                  { age: 9, labelAr: '8 - 10 سنوات 🦄', labelEn: '8 - 10 Years 🦄', level: 'sentences' },
                ].map((item) => (
                  <button
                    key={item.age}
                    type="button"
                    onClick={() => {
                      setKidAge(item.age);
                      setAuthStage('mascot-select');
                    }}
                    className="p-5 border border-gray-150 dark:border-zinc-805 bg-white hover:border-[#2DD4BF]/60 hover:bg-[#E0F2FE]/45 dark:bg-zinc-855 rounded-2xl flex flex-col items-center justify-center gap-2 transform hover:scale-105 transition-all text-sm font-black text-zinc-800 dark:text-zinc-200 shadow-sm"
                  >
                    <span className="text-lg">{isAr ? item.labelAr : item.labelEn}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* SCREEN 3: CHOOSE MASCOT COMPANION */}
          {authStage === 'mascot-select' && (
            <motion.div 
              key="mascot-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto bg-white dark:bg-zinc-900 rounded-[32px] border border-gray-100 p-8 shadow-sm space-y-6"
            >
              <div className="text-center space-y-1">
                <span className="text-4xl">🐰🐵🦉🦁</span>
                <h2 className="text-2xl font-black text-zinc-900 dark:text-white">
                  {isAr ? 'اختر صديقك الكرتوني المفضل! 🌟' : 'Choose your companion buddy! 🌟'}
                </h2>
                <p className="text-xs text-gray-400">
                  {isAr ? 'سيمشي هذا البطل المرح معك في كل الدروس، يصحح نطقك بالذكاء الاصطناعي، ويتطور شكله كلما حصدت النجوم!' : 'They walk you through questions, voice play, and morph features!'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
                {COMPANIONS.map((mascot) => {
                  const isSelect = selectedMascotId === mascot.id;
                  return (
                    <button
                      type="button"
                      key={mascot.id}
                      onClick={() => {
                        setSelectedMascotId(mascot.id as any);
                        setAuthStage('registration');
                      }}
                      className={`p-5 rounded-2xl border-2 text-right transition-all flex items-center gap-4 ${
                        isSelect 
                          ? 'border-[#2DD4BF] bg-[#E0F2FE]/45 text-[#0EA5E9] dark:bg-zinc-800' 
                          : 'border-gray-200 hover:border-[#2DD4BF]/50 dark:border-zinc-800'
                      }`}
                    >
                      <span className="text-5xl select-none">{mascot.avatar}</span>
                      <div className="flex-1">
                        <h4 className="font-black text-sm text-zinc-900 dark:text-white">
                          {isAr ? mascot.nameAr : mascot.nameEn}
                        </h4>
                        <p className="text-xs text-gray-400 leading-normal font-medium mt-0.5">
                          {isAr ? mascot.descriptionAr : mascot.descriptionEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* SCREEN 4: SIGNUP WIZARD FORM */}
          {authStage === 'registration' && (
            <motion.div 
              key="reg-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto bg-white dark:bg-zinc-900 rounded-[32px] border border-gray-100 p-8 shadow-sm space-y-6"
            >
              <div className="text-center space-y-1">
                <span className="text-4xl">✍️✨</span>
                <h2 className="text-2xl font-black text-zinc-900 dark:text-white">
                  {isAr ? 'ما هو اسم البطل المبتكر؟' : 'What is your Champion\'s name?'}
                </h2>
                <p className="text-xs text-zinc-400 font-bold">
                  {isAr ? 'أدخل اسم طفلك لنقوم بالنداء عليه وتحفيز تحصيله بصفة شخصية ممتعة!' : 'We will voice address the child to grow confidence!'}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-zinc-650 block"> اسم الولد / البنت اللطيفة 🌟</label>
                  <input
                    type="text"
                    required
                    value={kidName}
                    onChange={(e) => setKidName(e.target.value)}
                    placeholder={isAr ? 'البطل ناصر / البطلة فرح...' : 'e.g., Sarah / Nasser...'}
                    className="w-full p-3.5 border-2 border-gray-200 dark:border-zinc-800 rounded-2xl bg-gray-50 focus:outline-none focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#2DD4BF]/20 font-black text-base"
                  />
                </div>

                <button
                  type="button"
                  onClick={finalizeRegistration}
                  className="w-full py-4 bg-gradient-to-r from-[#2DD4BF] to-[#0D9488] hover:from-[#2DD4BF]/90 hover:to-[#0D9488]/90 text-white font-black text-lg rounded-2xl shadow-lg transition-transform transform active:scale-95 flex items-center justify-center gap-1"
                >
                  <span>{isAr ? 'افتح اللعبة والدروس مجاناً! 🍭' : 'Unlock Playground! 🍭'}</span>
                  <ArrowRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 5: AUTHENTICATED WORKSPACE CORE ROUTING */}
          {authStage === 'authenticated' && (
            <motion.div 
              key="validated-core"
              className="space-y-4"
            >
              {activeView === 'exercise' && activeLesson ? (
                <ExerciseArea
                  lesson={activeLesson}
                  userProfile={childProfile}
                  language={language}
                  onComplete={handleExerciseComplete}
                  onExit={() => {
                    setActiveLesson(null);
                    setActiveView('dashboard');
                  }}
                />
              ) : activeView === 'chat' ? (
                <AiChatCompanion
                  childProfile={childProfile}
                  language={language}
                  onBack={() => setActiveView('dashboard')}
                />
              ) : activeView === 'leaderboard' ? (
                <Leaderboard
                  childProfile={childProfile}
                  language={language}
                />
              ) : activeView === 'achievements' ? (
                <AchievementsPanel
                  childProfile={childProfile}
                  language={language}
                />
              ) : activeView === 'admin' ? (
                <AdminPanel
                  units={courseUnits}
                  childProfile={childProfile}
                  language={language}
                  onModifyChildProfile={saveProfileData}
                />
              ) : (
                <Dashboard
                  units={courseUnits}
                  userProfile={childProfile}
                  language={language}
                  onStartLesson={handleLessonStart}
                  onModifyProfile={saveProfileData}
                  onRequestAiLesson={handleGenerateAiLesson}
                  aiPending={aiPending}
                  onEnterParentControl={() => setActiveView('admin')}
                />
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Persistent safety screen-lock overlay */}
      <AnimatePresence>
        {isScreenLockedByParent && (
          <div className="fixed inset-0 bg-zinc-950/95 backdrop-blur-xl z-50 flex items-center justify-center p-6 text-center text-white">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-md bg-white dark:bg-zinc-900 border-4 border-red-500 rounded-3xl p-8 text-gray-800 dark:text-zinc-100 shadow-2xl space-y-6"
            >
              <div className="w-20 h-20 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center text-4xl mx-auto animate-bounce">
                🙋‍♂️⏳
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-zinc-900 dark:text-white">
                  {isAr ? 'حان وقت الراحة والرياضة! ⏱️' : 'Time to Rest Your Eyes! ⏱️'}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed font-black">
                  {isAr 
                    ? `مرحباً يا بطل! لقد لعبت وتعلّمت لـ ${childProfile.dailyLimitAllowed} دقيقة اليوم. عيناك الجميلتان تحتاجان للراحة!` 
                    : `Superstar, you have successfully practiced for ${childProfile.dailyLimitAllowed} mins today.`}
                </p>
                
                {/* Visual friendly tasks for kids during timeout */}
                <div className="p-4 bg-orange-50 dark:bg-zinc-800 rounded-2xl text-xs font-black text-orange-800 dark:text-orange-300 space-y-1">
                  <span>💡 تحدي رياضي سريع للبراعم:</span>
                  <p>قف، قُم بمد يديك للأعلى ٥ مرات، ثم ساعد ماما وبابا بنظافة الغرفة قبل العودة! 🧸🏡</p>
                </div>
              </div>

              {/* Secret Area for parents to override playtime */}
              <div className="pt-4 border-t border-dashed border-gray-100 dark:border-zinc-800 space-y-3">
                <label className="text-xs font-bold text-gray-400 block uppercase">
                  {isAr ? 'قسم الكبار - تمديد الوقت برمز PIN:' : 'Supervisor Pin Override:'}
                </label>
                
                <form onSubmit={handleUnlockPinCheck} className="flex gap-2 max-w-xs mx-auto">
                  <input
                    type="password"
                    maxLength={4}
                    required
                    value={unlockPinInput}
                    onChange={(e) => setUnlockPinInput(e.target.value)}
                    placeholder="••••"
                    className="w-24 text-center tracking-widest p-2 border-2 border-red-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-zinc-950 dark:text-white font-extrabold rounded-xl"
                  />
                  <button
                    type="submit"
                    className="flex-grow py-2 px-4 bg-red-500 hover:bg-red-600 text-white font-black text-xs rounded-xl"
                  >
                    {isAr ? 'تمديد اللعب +١٥ د' : 'Grant +15 Min'}
                  </button>
                </form>

                {unlockPinError && (
                  <p className="text-[10px] text-red-500 font-extrabold">
                    {isAr ? 'الرقم السري خاطئ!' : 'Invalid authorization PIN code!'}
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Screen-Adaptive Floating footer navigation for smaller devices */}
      {authStage === 'authenticated' && activeView !== 'exercise' && (
        <footer className="md:hidden fixed bottom-1 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t-3 border-amber-305 px-4 py-3 flex items-center justify-around text-[10px] font-black text-zinc-650">
          {[
            { id: 'dashboard', labelAr: 'المنهج 🗺️', labelEn: 'Study', icon: BookOpen },
            { id: 'chat', labelAr: 'الرفيق 🤖', labelEn: 'Mascot', icon: Sparkles },
            { id: 'leaderboard', labelAr: 'الأصدقاء 🏆', labelEn: 'Friends', icon: Trophy },
            { id: 'achievements', labelAr: 'أوسمتي 🏅', labelEn: 'Medals', icon: Award },
            { id: 'admin', labelAr: 'الأبوين 🔑', labelEn: 'Parents', icon: Settings },
          ].map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as any)}
                className={`flex flex-col items-center gap-1 transition-all ${
                  isActive ? 'text-amber-500 scale-102 font-black' : 'opacity-70'
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{isAr ? item.labelAr.split(' ')[0] : item.labelEn.split(' ')[0]}</span>
              </button>
            );
          })}
        </footer>
      )}

    </div>
  );
}
