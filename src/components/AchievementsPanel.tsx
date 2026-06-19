/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Lock, Sparkles, Award, Star, Compass, Flame, Gift
} from 'lucide-react';
import { ChildProfile } from '../types';
import { KID_BADGES } from '../data/lessons';

interface AchievementsPanelProps {
  childProfile: ChildProfile;
  language: 'ar' | 'en';
}

export default function AchievementsPanel({ childProfile, language }: AchievementsPanelProps) {
  const isAr = language === 'ar';

  return (
    <div id="achievements-panel" className="max-w-4xl mx-auto space-y-8 p-1 sm:p-4">
      {/* Playful statistics widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { labelAr: 'النجوم الذهبية ⭐', labelEn: 'Gold Stars ⭐', val: `${childProfile.stars} نجوم`, bg: 'bg-amber-100 dark:bg-amber-950/20 text-yellow-600', icon: Star },
          { labelAr: 'الماسات اللامعة 💎', labelEn: 'Shiny Gems 💎', val: `${childProfile.gems} جوهرة`, bg: 'bg-cyan-150 dark:bg-cyan-950/20 text-cyan-600', icon: Sparkles },
          { labelAr: 'النشاط المتتالي 🔥', labelEn: 'Super Streak 🔥', val: `${childProfile.streak} أيام`, bg: 'bg-red-100 dark:bg-red-950/20 text-red-600', icon: Flame },
          { labelAr: 'الأوسمة المفتوحة 🏆', labelEn: 'Medals Won 🏆', val: `${childProfile.unlockedBadges.length} / ${KID_BADGES.length}`, bg: 'bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600', icon: Award },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={idx} 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="p-5 bg-white dark:bg-zinc-850 rounded-2xl border border-gray-150 dark:border-zinc-800 flex items-center gap-4 shadow-sm"
            >
              <div className={`p-3 rounded-2xl ${stat.bg.split(' ')[0]} ${stat.bg.split(' ')[1]}`}>
                <Icon className="w-8 h-8 shrink-0" />
              </div>
              <div>
                <span className="block text-xs text-gray-400 font-extrabold font-sans">
                  {isAr ? stat.labelAr : stat.labelEn}
                </span>
                <span className="font-extrabold text-lg text-gray-800 dark:text-zinc-100 block font-mono">
                  {stat.val}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Accolades checklist block */}
      <div className="p-6 bg-white dark:bg-zinc-850 rounded-[32px] border border-gray-100 dark:border-zinc-800 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 pb-2 border-b border-dashed border-gray-100 dark:border-zinc-850">
          <Award className="w-8 h-8 text-[#0EA5E9] animate-bounce" />
          <div>
            <h3 className="text-xl font-black text-gray-800 dark:text-zinc-100">
              {isAr ? 'أوسمة الأطفال وبطاقات الشرف 🏅' : 'Accolades & Merit Badges 🏅'}
            </h3>
            <p className="text-xs text-gray-400">
              {isAr ? 'اجمع النجوم بالتعلم واللعب لفتح الأوسمة وبطاقات الهدايا اللطيفة!' : 'Gather stars to unlock these super cool child rewards!'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {KID_BADGES.map((badge, idx) => {
            const isUnlocked = childProfile.unlockedBadges.includes(badge.id) || childProfile.stars >= badge.starsRequired;
            const progressPercent = Math.min(100, Math.round((childProfile.stars / badge.starsRequired) * 100));

            return (
              <motion.div 
                key={badge.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-5 rounded-[24px] border transition-all flex gap-4 relative overflow-hidden ${
                  isUnlocked 
                    ? 'bg-gradient-to-tr from-[#E0F2FE]/10 to-white dark:from-zinc-900/40 dark:to-zinc-850 border-[#2DD4BF]/40 shadow-sm shadow-[#2DD4BF]/5' 
                    : 'bg-gray-50/50 dark:bg-zinc-900 border-gray-200 dark:border-zinc-800/80 opacity-80'
                }`}
              >
                {/* Decorative background sparkle */}
                {isUnlocked && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-[#2DD4BF]/10 rounded-full filter blur-xl transform translate-x-4 -translate-y-4" />
                )}

                {/* Big Kid Stamp Box */}
                <div className={`w-18 h-18 rounded-3xl shrink-0 flex items-center justify-center text-4xl relative ${
                  isUnlocked 
                    ? 'bg-[#E0F2FE]/60 dark:bg-emerald-950/20 border border-[#0EA5E9]/20 text-[#0EA5E9] scale-102' 
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 border border-gray-300/40'
                }`}>
                  <span>{isUnlocked ? badge.icon : '🔒'}</span>
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-gray-800 dark:text-zinc-100 text-base">
                      {isAr ? badge.titleAr : badge.titleEn}
                    </h4>
                    {isUnlocked && (
                      <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-[#2DD4BF] px-2 py-1 rounded-full font-black animate-pulse">
                        {isAr ? 'مفتوح 🎉' : 'Opened 🎉'}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-xs text-gray-400 dark:text-zinc-400 leading-relaxed">
                    {isAr ? badge.descriptionAr : badge.descriptionEn}
                  </p>

                  {/* Junior goal tracker */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-[10px] text-gray-400 font-extrabold mb-1">
                      <span>{childProfile.stars} / {badge.starsRequired} ⭐</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-700 rounded-full ${isUnlocked ? 'bg-[#0EA5E9]' : 'bg-[#2DD4BF]'}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
