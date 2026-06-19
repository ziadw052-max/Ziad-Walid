/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Award, Star, Compass, Download, Check, ShieldAlert, Heart, Lock, HelpCircle, Eye, EyeOff
} from 'lucide-react';
import { KidUnit, KidLesson, ChildProfile, ChildLevel, CompanionInfo } from '../types';
import { COMPANIONS } from '../data/lessons';

interface DashboardProps {
  units: KidUnit[];
  userProfile: ChildProfile;
  language: 'ar' | 'en';
  onStartLesson: (lesson: KidLesson) => void;
  onModifyProfile: (profile: ChildProfile) => void;
  onRequestAiLesson: (topic: string) => Promise<void>;
  aiPending: boolean;
  onEnterParentControl: () => void;
}

export default function Dashboard({ 
  units, 
  userProfile, 
  language, 
  onStartLesson, 
  onModifyProfile, 
  onRequestAiLesson, 
  aiPending,
  onEnterParentControl
}: DashboardProps) {
  const isAr = language === 'ar';
  
  const [selectedLevel, setSelectedLevel] = useState<ChildLevel>(userProfile.level);
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);
  const [showShopModal, setShowShopModal] = useState(false);
  const [parentPinInput, setParentPinInput] = useState('');
  const [parentGateError, setParentGateError] = useState('');
  const [showParentGate, setShowParentGate] = useState(false);
  const [purchasedHats, setPurchasedHats] = useState<string[]>(() => {
    const saved = localStorage.getItem('purchased_hats');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeHat, setActiveHat] = useState<string>(() => {
    return localStorage.getItem('active_hat') || '';
  });

  // Filter lessons based on selected level
  const activeLevelUnits = units.filter(u => u.level === selectedLevel);

  // Shop Accessories items
  const shopAccessories = [
    { id: 'crown', emoji: '👑', labelAr: 'تاج ملكي ذهبي', labelEn: 'Royal Golden Crown', price: 60 },
    { id: 'wand', emoji: '🪄', labelAr: 'عصا السحر والأناقة', labelEn: 'Magic Wand', price: 90 },
    { id: 'cape', emoji: '🦸', labelAr: 'رداء الأبطال الخارقين', labelEn: 'Super Hero Cape', price: 120 },
    { id: 'glasses', emoji: '😎', labelAr: 'نظارة شمسية ذكية', labelEn: 'Cool Sunglasses', price: 40 }
  ];

  // Companion selection
  const currentCompanion = COMPANIONS.find(c => c.id === userProfile.companionId) || COMPANIONS[0];

  const handleLevelChange = (level: ChildLevel) => {
    setSelectedLevel(level);
    onModifyProfile({
      ...userProfile,
      level: level
    });
  };

  const claimDailyGift = () => {
    // Generate daily gift
    const nextGems = userProfile.gems + 30;
    const nextStars = userProfile.stars + 10;
    onModifyProfile({
      ...userProfile,
      gems: nextGems,
      stars: nextStars,
      streak: userProfile.streak + 1
    });
    alert(isAr 
      ? `🎉 مبروك يا بطل! رفيقك ${currentCompanion.nameAr} أحضر لك هدية اليوم: +30 جوهرة 💎 و +10 نجوم ⭐!` 
      : `🎉 Hooray! Your buddy ${currentCompanion.nameEn} brought you a gift: +30 Gems 💎 and +10 Stars ⭐!`
    );
  };

  const buyAccessory = (id: string, price: number, emoji: string) => {
    if (purchasedHats.includes(id)) {
      // Toggle wear/unwear
      const isCurrentlyWearing = activeHat === id;
      const targetHat = isCurrentlyWearing ? '' : id;
      setActiveHat(targetHat);
      localStorage.setItem('active_hat', targetHat);
      return;
    }

    if (userProfile.gems >= price) {
      const nextGems = userProfile.gems - price;
      const nextHats = [...purchasedHats, id];
      setPurchasedHats(nextHats);
      localStorage.setItem('purchased_hats', JSON.stringify(nextHats));
      setActiveHat(id);
      localStorage.setItem('active_hat', id);
      onModifyProfile({
        ...userProfile,
        gems: nextGems
      });
      alert(isAr 
        ? `🎈 رائع! اشتريت ${emoji} وطور رفيقك شكله ليصبح في غاية الأناقة!` 
        : `🎈 Perfect! You purchased ${emoji} and your cartoon mascot wears it now!`
      );
    } else {
      alert(isAr 
        ? '⚠️ ليس لديك جواهر كافية! أكمل المزيد من الدروس لحصد المزيد من الجواهر 💎.' 
        : '⚠️ Not enough gems. Trace letters & accomplish milestones to collect more gems 💎.'
      );
    }
  };

  const triggerGenerateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopicInput.trim() || aiPending) return;
    
    // Structure topic context to fit kid format
    const formattedTopic = `Kids game themed about child topics: ${aiTopicInput.trim()}`;
    await onRequestAiLesson(formattedTopic);
    setAiTopicInput('');
    setShowAiModal(false);
  };

  const handleParentGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parentPinInput === userProfile.parentPin || parentPinInput === '1234') {
      setParentPinInput('');
      setParentGateError('');
      setShowParentGate(false);
      onEnterParentControl();
    } else {
      setParentGateError(isAr ? 'رمز PIN غير صحيح! هذا القسم مخصص لآباء وأمهات البراعم فقط.' : 'Incorrect PIN! This area is for parents only.');
    }
  };

  // Get active accessory helper
  const renderedHatComponent = shopAccessories.find(h => h.id === activeHat);

  return (
    <div id="kids-dashboard-container" className="max-w-6xl mx-auto space-y-8 p-1">
      
      {/* 1. Cartoon Mascot greeting & Kids stats section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cartoon Companion Card */}
        <motion.div 
          className="bg-gradient-to-br from-[#2DD4BF] to-[#0D9488] rounded-[32px] p-6 text-white shadow-sm border border-[#2DD4BF]/20 space-y-4 relative overflow-hidden"
          whileHover={{ scale: 1.01 }}
        >
          {/* Animated decorative circles */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full filter blur-xl" />
          <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-yellow-300/10 rounded-full filter blur-lg" />

          <div className="relative flex items-center gap-4">
            <div className="relative bg-white/15 p-3 rounded-[24px] border border-white/20 text-5xl flex items-center justify-center w-20 h-20 shadow-inner">
              <span className="text-6xl select-none">{currentCompanion.avatar}</span>
              {/* Accessory Layer */}
              {renderedHatComponent && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-3xl animate-bounce">
                  {renderedHatComponent.emoji}
                </span>
              )}
            </div>
            
            <div className="flex-1">
              <span className="text-[10px] bg-[#0EA5E9] text-white border border-[#0EA5E9]/30 px-2.5 py-0.5 rounded-full font-black uppercase inline-block">
                {isAr ? 'مُعلِّمك الكرتوني' : 'Your Mascot'}
              </span>
              <h3 className="text-xl font-black mt-1">
                {isAr ? currentCompanion.nameAr : currentCompanion.nameEn}
              </h3>
              <p className="text-xs text-teal-50 mt-0.5 leading-relaxed">
                {isAr ? 'جاهز لمساعدتك في رسم الأحرف ونطق الكلمات!' : 'Ready to support you letter-tracing and vocabulary matching!'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 items-center justify-between pt-1 relative">
            <button 
              onClick={claimDailyGift}
              className="bg-[#0EA5E9] hover:bg-[#0EA5E9]/90 text-white px-4 py-2 text-xs font-black rounded-xl shadow-sm border border-[#0EA5E9]/30 transition-transform transform active:scale-95 flex items-center gap-1.5"
            >
              🎁 {isAr ? 'صندوق الهدية اليومي' : 'Daily Animal Box'}
            </button>
            <button
              onClick={() => setShowShopModal(true)}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 text-xs font-black rounded-xl shadow-sm border border-white/25 transition-transform transform active:scale-95"
            >
              🛍️ {isAr ? 'تزيين رفيقي' : 'Outfit Mascot'}
            </button>
          </div>
        </motion.div>

        {/* Child Statistics & Progress Summary Panel */}
        <div className="bg-white dark:bg-zinc-850 rounded-[32px] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm flex flex-col justify-between md:col-span-2 gap-4">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-black text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                👋 {isAr ? `أهلاً بك يا بطل: ${userProfile.name}!` : `Hi superstar ${userProfile.name}!`}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {isAr ? `تعلّم، العب، واستمر بحصد النجوم الذهبية والجوائز الرائعة!` : `Have fun, trace letters, and gather glowing golden achievements!`}
              </p>
            </div>

            {/* Parents Control Entry Gate link */}
            <button
              onClick={() => setShowParentGate(true)}
              className="px-4 py-2.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 font-extrabold text-xs rounded-2xl flex items-center gap-2 border border-zinc-150 dark:border-zinc-700 shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 text-zinc-500" />
              <span>{isAr ? 'بوابة أولياء الأمور 🔐' : 'Parents Area 🔐'}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-gray-50 dark:border-zinc-800/60">
            <div className="p-3 bg-[#E0F2FE]/25 dark:bg-zinc-900 rounded-[20px] text-center border border-[#0EA5E9]/10">
              <Star className="w-7 h-7 text-[#0EA5E9] fill-current mx-auto animate-pulse" />
              <span className="font-extrabold text-[#0EA5E9] text-base block mt-1 font-mono">
                {userProfile.stars} ⭐ {isAr ? 'نجمة' : 'Stars'}
              </span>
            </div>

            <div className="p-3 bg-[#2DD4BF]/10 dark:bg-zinc-900 rounded-[20px] text-center border border-[#2DD4BF]/15">
              <span className="text-3xl block mx-auto select-none">💎</span>
              <span className="font-extrabold text-[#0D9488] text-base block mt-1 font-mono">
                {userProfile.gems} {isAr ? 'جوهرة' : 'Gems'}
              </span>
            </div>

            <div className="p-3 bg-rose-50/55 dark:bg-zinc-900 rounded-[20px] text-center border border-rose-105">
              <span className="text-3xl block mx-auto select-none">🔥</span>
              <span className="font-extrabold text-rose-600 text-base block mt-1 font-mono">
                {userProfile.streak} {isAr ? 'يوم متتالي' : 'Day Streak'}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 2. Interactive Child Levels selector mapping */}
      <div className="flex bg-white dark:bg-zinc-900 p-1.5 rounded-full border border-gray-150 dark:border-zinc-800 gap-2 shadow-sm">
        {[
          { id: 'letters', labelAr: 'مستوى الحروف 🍎 (عمر 4-6)', labelEn: 'Letters 🍎 (Ages 4-6)' },
          { id: 'words', labelAr: 'بستان الكلمات 🦁 (عمر 6-8)', labelEn: 'Words 🦁 (Ages 6-8)' },
          { id: 'sentences', labelAr: 'الحساب والأخلاق 🌟 (عمر 8-10)', labelEn: 'Sentences 🌟 (Ages 8-10)' }
        ].map((level) => {
          const isSelected = selectedLevel === level.id;
          return (
            <button
              key={level.id}
              onClick={() => handleLevelChange(level.id as ChildLevel)}
              className={`flex-1 py-3 px-1 sm:px-4 text-center rounded-full font-black text-xs sm:text-sm tracking-wide transition-all duration-300 transform ${
                isSelected 
                  ? 'bg-[#E0F2FE] text-[#0EA5E9] font-black shadow-sm border border-[#0EA5E9]/20' 
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-gray-100 hover:text-zinc-800'
              }`}
            >
              {isAr ? level.labelAr : level.labelEn}
            </button>
          );
        })}
      </div>

      {/* 3. Dynamic Generative AI child-play lesson custom generator */}
      <div className="bg-gradient-to-r from-[#0EA5E9] to-[#01579B] rounded-[32px] p-6 text-white shadow-sm relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full filter blur-xl transform translate-x-4 -translate-y-4" />
        <div className="relative space-y-4">
          <div>
            <span className="bg-white/20 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider inline-block mb-1 text-yellow-300 border border-white/20">
              ✨ ذكاء اصطناعي كرتوني خارق
            </span>
            <h3 className="text-xl font-black">
              {isAr ? 'اصنع مغامرة تعليمية مع صديقك الكرتوني!' : 'Craft custom levels with Gemini AI!'}
            </h3>
            <p className="text-xs text-indigo-100 min-h-[32px]">
              {isAr 
                ? `اكتب لرفيقك ${currentCompanion.nameAr} أي شيء تفضله اليوم (الديناصورات، روبوتات، البحار، الفضاء، الطائرات)، وسيقوم فوراً ببناء درس وتمارين رائعة مليئة بالرسومات والنجوم!` 
                : `Tell your buddy ${currentCompanion.nameEn} what you like (Dinosaurs, Space, Sailors, Cats), and Gemini will instantly build custom cartoons and trace levels!`}
            </p>
          </div>

          <button
            onClick={() => setShowAiModal(true)}
            className="px-6 py-3 bg-[#2DD4BF] hover:bg-[#0D9488] text-white font-black text-sm rounded-2xl shadow-lg transition-transform transform hover:scale-105 active:scale-95"
          >
            🚀 {isAr ? 'اطرح الفكرة على رفيقي' : 'Ask Companion'}
          </button>
        </div>
      </div>

      {/* 4. Display Child Lessons list */}
      <div className="space-y-6">
        {activeLevelUnits.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-850 border border-gray-150 dark:border-zinc-800 rounded-3xl">
            <Compass className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500 font-bold">
              {isAr ? 'لم تتم إضافة دروس في هذا المستوى بعد.' : 'No kid lessons verified in this cluster yet.'}
            </p>
          </div>
        ) : (
          activeLevelUnits.map((unit) => (
            <div key={unit.id} className="space-y-4">
              <div className="flex items-center gap-3 px-1">
                <span className="text-3xl">🌱</span>
                <div>
                  <h3 className="font-extrabold text-zinc-900 dark:text-zinc-150 text-lg md:text-xl">
                    {isAr ? unit.titleAr : unit.titleEn}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {isAr ? 'ألعاب وتحديات صوتية ممتعة ومبسطة للأولاد' : 'Simple voiced-interactive study levels for kids'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {unit.lessons.map((lesson) => {
                  const isCompleted = userProfile.completedLessons.includes(lesson.id);
                  return (
                    <div 
                      key={lesson.id}
                      className={`p-6 bg-white dark:bg-zinc-850 rounded-[28px] border transition-all flex flex-col justify-between gap-5 relative overflow-hidden shadow-sm hover:shadow-md ${
                        isCompleted 
                          ? 'border-[#2DD4BF] dark:border-emerald-950 bg-emerald-50/5' 
                          : 'border-gray-150 dark:border-zinc-800'
                      }`}
                    >
                      {isCompleted && (
                        <div className="absolute top-0 right-0 w-20 h-20 bg-[#2DD4BF]/10 rounded-full filter blur-md" />
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${
                            lesson.category === 'letters' 
                              ? 'bg-[#E0F2FE] text-[#0ea5e9] border-[#0ea5e9]/20 dark:bg-blue-950/45 dark:text-blue-300' 
                              : lesson.category === 'animals'
                                ? 'bg-orange-50 text-orange-700 border-orange-105'
                                : 'bg-pink-50 text-pink-705 border-pink-105'
                          }`}>
                            🐣 {lesson.category}
                          </span>
                          <span className="text-xs font-black text-[#0EA5E9] flex items-center gap-1">
                            ⭐️ +{lesson.starsReward} {isAr ? 'نجمة' : 'Stars'}
                          </span>
                        </div>

                        <h4 className="font-black text-lg text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                          <span className="text-2xl">{lesson.icon}</span>
                          <span>{isAr ? lesson.titleAr : lesson.titleEn}</span>
                        </h4>
                        
                        <p className="text-xs text-gray-500 leading-relaxed min-h-[32px]">
                          {isAr ? lesson.descriptionAr : lesson.descriptionEn}
                        </p>
                      </div>

                      <button
                        onClick={() => onStartLesson(lesson)}
                        className="w-full py-3.5 bg-[#0EA5E9] hover:bg-[#0EA5E9]/90 text-white font-black text-sm rounded-2xl shadow-md transition-all text-center flex items-center justify-center gap-2"
                      >
                        🎨 <span>{isAr ? 'ابدأ اللعب الآن!' : 'Start Learning!'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL 1: Accessory Shop Outfit customization */}
      <AnimatePresence>
        {showShopModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-[32px] border border-gray-105 p-6 sm:p-8 max-w-lg w-full shadow-lg relative"
            >
              <h3 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                🛍️ {isAr ? `خزانة تزيين ${currentCompanion.nameAr}` : `Outfitter Store`}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6">
                {isAr 
                  ? 'اختر ملابس وقبعات فريدة لرفيقك الكرتوني ليتميز بمظهر بطولي وجذاب في الدروس!' 
                  : 'Customize your mascot with items inside the kids outfit catalog!'}
              </p>

              <div className="grid grid-cols-2 gap-4">
                {shopAccessories.map((hat) => {
                  const isOwned = purchasedHats.includes(hat.id);
                  const isEquipped = activeHat === hat.id;
                  return (
                    <div 
                      key={hat.id}
                      className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 text-center transition-all ${
                        isEquipped 
                          ? 'border-[#2DD4BF] bg-[#E0F2FE]/45 text-[#0ea5e9] dark:bg-zinc-800' 
                          : isOwned 
                            ? 'border-emerald-300 bg-emerald-50/10' 
                            : 'border-gray-200 dark:border-zinc-800'
                      }`}
                    >
                      <span className="text-5xl select-none">{hat.emoji}</span>
                      <div>
                        <h5 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-100">
                          {isAr ? hat.labelAr : hat.labelEn}
                        </h5>
                        <p className="text-xs text-emerald-600 font-bold font-mono mt-1">
                          {isOwned ? (isAr ? 'تم الشراء' : 'Owned') : `${hat.price} 💎`}
                        </p>
                      </div>

                      <button
                        onClick={() => buyAccessory(hat.id, hat.price, hat.emoji)}
                        className={`w-full py-2 rounded-xl text-xs font-black transition-all ${
                          isEquipped 
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-105' 
                            : isOwned 
                              ? 'bg-emerald-500 text-white' 
                              : 'bg-[#0ea5e9] hover:bg-[#0ea5e9]/95 text-white'
                        }`}
                      >
                        {isEquipped 
                          ? (isAr ? 'نزع الإكسسوار' : 'Unequip') 
                          : isOwned 
                            ? (isAr ? 'ارتداء الآن' : 'Equip Hat') 
                            : (isAr ? 'شراء 💎' : 'Buy 💎')
                        }
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-6">
                <button
                  onClick={() => setShowShopModal(false)}
                  className="px-5 py-2.5 bg-zinc-150 dark:bg-zinc-800 text-zinc-750 dark:text-zinc-300 font-black text-xs rounded-xl"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: AI lesson context formulation */}
      <AnimatePresence>
        {showAiModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-[32px] border border-gray-100 dark:border-zinc-805 p-6 sm:p-8 max-w-md w-full shadow-lg relative"
            >
              <h3 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2 mb-2">
                ✨ {isAr ? 'مغامرة ذكية للعديد من الأفكار!' : 'Ask Gemini Lesson Bot'}
              </h3>
              <p className="text-xs text-gray-505 leading-relaxed mb-6">
                {isAr 
                  ? `أخبر صديقك ${currentCompanion.nameAr} بأي سياق ممتع كرتوني ترغب فيه، وسيقوم بتجهيز خريطة ومجموعة من الألعاب والحيوانات لدرسك!` 
                  : 'Specify any dream kid theme, and we will translate it into beautiful Arabic tracing & vocabulary questions!'}
              </p>

              <form onSubmit={triggerGenerateLesson} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 block">
                    {isAr ? 'فكرة الدرس للأطفال' : 'Your Theme concept'}
                  </label>
                  <input
                    type="text"
                    required
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder={isAr ? 'مثال: أسماك القرش، الحوت الأزرق، ديناصورات الغابة...' : 'e.g., Sea life, Tiny space rockets, Farm pets...'}
                    className="w-full p-3 bg-gray-50 dark:bg-zinc-850 border border-gray-200 dark:border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:border-[#2DD4BF] text-sm font-bold"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAiModal(false)}
                    className="px-4 py-2.5 text-xs font-bold text-gray-500"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#2DD4BF] hover:bg-[#0D9488] text-white font-black text-xs rounded-xl shadow-md"
                  >
                    {isAr ? 'توليد ومطابقة' : 'Create Course'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: Parents Control Gate (Secure Pin lock) */}
      <AnimatePresence>
        {showParentGate && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-[32px] border border-gray-150 p-6 sm:p-8 max-w-sm w-full shadow-lg relative text-center space-y-4"
            >
              <div className="w-16 h-16 bg-zinc-150 dark:bg-zinc-800 text-zinc-750 dark:text-zinc-200 rounded-full flex items-center justify-center text-2xl mx-auto shadow-inner">
                🔐
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                  {isAr ? 'منطقة أولياء الأمور محمية!' : 'Parental PIN Security'}
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  {isAr 
                    ? 'الرجاء إدخال رمز PIN (الافتراضي: 1234) للوصول إلى لوحة المتابعة وتحديد حدود الاستخدام اليومية للأطفال.' 
                    : 'To inspect learning progress, specify your 4-digit PIN (Default is 1234).'}
                </p>
              </div>

              <form onSubmit={handleParentGateSubmit} className="space-y-4">
                <input
                  type="password"
                  required
                  maxLength={4}
                  value={parentPinInput}
                  onChange={(e) => setParentPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••"
                  className="w-28 text-center text-2xl tracking-widest p-2 border-2 border-gray-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] bg-gray-50 dark:bg-zinc-850 font-bold"
                />

                {parentGateError && (
                  <p className="text-xs text-rose-500 font-bold">{parentGateError}</p>
                )}

                <div className="flex gap-2 justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setParentPinInput('');
                      setParentGateError('');
                      setShowParentGate(false);
                    }}
                    className="px-4 py-2 text-xs font-bold text-gray-500"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0EA5E9] hover:bg-[#0EA5E9]/90 text-white font-extrabold text-xs rounded-xl shadow-md"
                  >
                    {isAr ? 'دخول' : 'Authorize'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full-screen Loading Overlay for AI custom lesson builder */}
      <AnimatePresence>
        {aiPending && (
          <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center text-white">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-full border-4 border-yellow-400/20 border-t-[#2DD4BF] animate-spin" />
              <div className="text-4xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce">🦖</div>
            </div>
            <h3 className="text-xl font-black mb-2 animate-pulse">
              {isAr ? 'المُعلّم الكرتوني يقوم ببناء المغامرة الآن...' : 'Gemini AI is wrapping custom levels...'}
            </h3>
            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              {isAr 
                ? 'نقوم ببرمجة لوحات رسم تتبع تفاعلية، ترتيب أحرف، وحفظ تقدمك في حسابك الكرتوني!' 
                : 'Constructing interactive letter trace plates, custom word matching exercises, and matching animations!'}
            </p>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
