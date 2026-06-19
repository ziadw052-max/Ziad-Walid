/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Award, Star, Flame, Sparkles, Heart } from 'lucide-react';
import { ChildProfile } from '../types';

interface LeaderboardUser {
  uid: string;
  name: string;
  avatar: string;
  stars: number;
  streak: number;
  companion: string;
  isCurrentUser?: boolean;
}

interface LeaderboardProps {
  childProfile: ChildProfile;
  language: 'ar' | 'en';
}

export default function Leaderboard({ childProfile, language }: LeaderboardProps) {
  const isAr = language === 'ar';

  const mockKids: LeaderboardUser[] = [
    { uid: 'k1', name: isAr ? 'الغزال الطائر 🦌' : 'Flying Gazelle 🦌', avatar: '🦌', stars: 220, streak: 9, companion: 'أرنوب السريع' },
    { uid: 'k2', name: isAr ? 'الباندا العبقري 🐼' : 'Genius Panda 🐼', avatar: '🐼', stars: 180, streak: 5, companion: 'مشمش المفكر' },
    { uid: 'current_user', name: childProfile.name + ' ✨', avatar: childProfile.avatar, stars: childProfile.stars, streak: childProfile.streak, companion: 'أرنوب السريع', isCurrentUser: true },
    { uid: 'k3', name: isAr ? 'الكتكوت السعيد 🐥' : 'Happy Chick 🐥', avatar: '🐥', stars: 150, streak: 5, companion: 'توتي الكتكوت' },
    { uid: 'k4', name: isAr ? 'النمر الصغير 🐯' : 'Little Tiger 🐯', avatar: '🐯', stars: 110, streak: 3, companion: 'شطور البطل' },
    { uid: 'k5', name: isAr ? 'السنجاب المفكر 🐿️' : 'Smart Squirrel 🐿️', avatar: '🐿️', stars: 80, streak: 2, companion: 'توتي الكتكوت' },
  ];

  // Sort by highest stars
  const sortedKids = [...mockKids].sort((a, b) => b.stars - a.stars);

  return (
    <div id="kids-leaderboard" className="max-w-4xl mx-auto space-y-8 p-1 sm:p-4">
      
      {/* Whimsical podium for kids */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6 items-end pt-8 max-w-xl mx-auto text-center h-72">
        {/* Second Place Kid */}
        {sortedKids[1] && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <span className="text-5xl select-none block p-3 bg-white dark:bg-zinc-800 rounded-2xl border-4 border-gray-300 shadow-md transform hover:rotate-2">{sortedKids[1].avatar}</span>
              <div className="absolute -bottom-1 -right-1 bg-gray-300 text-gray-800 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black">2</div>
            </div>
            <span className="text-xs font-black text-gray-800 dark:text-zinc-200 mt-2 truncate w-full">{sortedKids[1].name.split(' ')[0]}</span>
            <span className="text-xs text-yellow-600 dark:text-yellow-400 font-extrabold font-mono">{sortedKids[1].stars} ⭐</span>
            <div className="w-full bg-gradient-to-t from-gray-100 to-gray-50 dark:from-zinc-800/10 dark:to-zinc-850 h-20 rounded-t-2xl mt-3 flex items-center justify-center border-t-3 border-gray-300">
              <Award className="w-6 h-6 text-gray-400" />
            </div>
          </motion.div>
        )}

        {/* First Place Kid (Golden Star) */}
        {sortedKids[0] && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1.12, opacity: 1 }}
            className="flex flex-col items-center z-10"
          >
            <div className="relative mb-1">
              <Star className="w-6 h-6 text-[#0EA5E9] fill-[#0EA5E9] absolute -top-5 left-1/2 -translate-x-1/2 animate-bounce" />
              <span className="text-6xl select-none block p-3.5 bg-white dark:bg-zinc-800 rounded-3xl border-4 border-[#0EA5E9] shadow-xl transform rotate-[-2deg]">{sortedKids[0].avatar}</span>
              <div className="absolute -bottom-1 -right-1 bg-[#0EA5E9] text-white w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 border-white">1</div>
            </div>
            <span className="text-xs font-black text-gray-950 dark:text-white truncate w-full">{sortedKids[0].name.split(' ')[0]}</span>
            <span className="text-xs text-[#0EA5E9] dark:text-[#0EA5E9]/90 font-extrabold font-mono">{sortedKids[0].stars} ⭐</span>
            <div className="w-full bg-gradient-to-t from-[#E0F2FE] to-white/5 dark:from-zinc-800/20 dark:to-zinc-850 h-24 rounded-t-2xl mt-2 flex items-center justify-center border-t border-[#0EA5E9]">
              <Trophy className="w-7 h-7 text-[#0EA5E9]" />
            </div>
          </motion.div>
        )}

        {/* Third Place Kid */}
        {sortedKids[2] && (
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <span className="text-5xl select-none block p-3 bg-white dark:bg-zinc-800 rounded-2xl border-4 border-amber-600 shadow-md transform hover:rotate-[-2deg]">{sortedKids[2].avatar}</span>
              <div className="absolute -bottom-1 -right-1 bg-amber-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-black">3</div>
            </div>
            <span className="text-xs font-black text-gray-800 dark:text-zinc-200 mt-2 truncate w-full">{sortedKids[2].name.split(' ')[0]}</span>
            <span className="text-xs text-yellow-600 dark:text-yellow-400 font-extrabold font-mono">{sortedKids[2].stars} ⭐</span>
            <div className="w-full bg-gradient-to-t from-orange-100 to-orange-50 dark:from-zinc-800/10 dark:to-zinc-850 h-16 rounded-t-2xl mt-3 flex items-center justify-center border-t-3 border-amber-600">
              <Award className="w-6 h-6 text-amber-700" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Little Adventurers List */}
      <div className="bg-white dark:bg-zinc-850 rounded-[32px] border border-gray-100 shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-gray-50/50 dark:bg-zinc-900 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0EA5E9]" />
            <h3 className="font-extrabold text-zinc-800 dark:text-zinc-100 text-sm sm:text-base">
              {isAr ? 'مجلس براعم الذكاء والمرح' : 'Sp sprouts Intelligent Board'}
            </h3>
          </div>
          <span className="text-xs text-zinc-500 font-bold">
            {isAr ? 'تعلَّم والمطابقة لتتصدر مجلس اليوم!' : 'Collect gold stars to lead today!'}
          </span>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-zinc-800/60 font-sans">
          {sortedKids.map((kid, idx) => {
            const rank = idx + 1;
            return (
              <div 
                key={kid.uid}
                className={`px-6 py-4 flex items-center justify-between transition-colors ${
                  kid.isCurrentUser 
                    ? 'bg-blue-50/40 dark:bg-zinc-800/50 border-l-4 border-[#0EA5E9]' 
                    : 'hover:bg-gray-50/60 dark:hover:bg-zinc-805/40'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank Badge */}
                  <span className={`w-8 text-center font-black text-sm ${
                    rank === 1 ? 'text-[#0EA5E9]' : rank === 2 ? 'text-gray-400' : rank === 3 ? 'text-amber-600' : 'text-zinc-400'
                  }`}>
                    #{rank}
                  </span>

                  {/* Animal Icon */}
                  <div className="w-12 h-12 bg-gray-55 dark:bg-zinc-900 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-gray-150">
                    {kid.avatar}
                  </div>

                  {/* Name Description */}
                  <div>
                    <span className="font-black text-gray-850 dark:text-zinc-100 flex items-center gap-2 text-sm sm:text-base">
                      {kid.name}
                      {kid.isCurrentUser && (
                        <span className="text-[10px] bg-[#0EA5E9] text-white px-2.5 py-0.5 rounded-full font-black uppercase inline-block">
                          {isAr ? 'أنت البطل' : 'You the Champ'}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] text-gray-400 font-bold block mt-0.5">
                      {isAr ? `الرفيق المفضل: ${kid.companion}` : `Companion mascot: ${kid.companion}`}
                    </span>
                  </div>
                </div>

                {/* Stars earned count */}
                <div className="text-right">
                  <span className="font-black text-[#0EA5E9] dark:text-[#0EA5E9]/90 text-base flex items-center gap-1 font-mono">
                    {kid.stars} ⭐
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 block uppercase font-mono">
                    {isAr ? 'نجوم مجمعة' : 'Stars Gained'}
                  </span>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
