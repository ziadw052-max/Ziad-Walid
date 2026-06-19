/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { 
  ShieldCheck, ShieldAlert, Clock, BarChart3, Settings, Sparkles, LogIn, Lock, CheckCircle2, UserCheck, Trash2
} from 'lucide-react';
import { ChildProfile, KidUnit } from '../types';

interface ParentPanelProps {
  units: KidUnit[];
  childProfile: ChildProfile;
  language: 'ar' | 'en';
  onModifyChildProfile: (updatedProfile: ChildProfile) => void;
}

export default function AdminPanel({ units, childProfile, language, onModifyChildProfile }: ParentPanelProps) {
  const isAr = language === 'ar';
  
  // Parental Lock States
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'limits' | 'profile'>('stats');
  
  // PIN change states
  const [tempPin, setTempPin] = useState('');
  // Success toast state
  const [successToast, setSuccessToast] = useState('');

  // Daily limit states
  const [tempDailyLimit, setTempDailyLimit] = useState(childProfile.dailyLimitAllowed);

  // Validate Parents PIN (Default is "1234" from App initial state or saved)
  const handleUnlockCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === childProfile.parentPin) {
      setIsUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
      setPinInput('');
      setTimeout(() => setPinError(false), 2500);
    }
  };

  const handleSaveDailyLimit = (minutes: number) => {
    setTempDailyLimit(minutes);
    const updated = {
      ...childProfile,
      dailyLimitAllowed: minutes
    };
    onModifyChildProfile(updated);
    triggerSuccessToast(isAr ? 'تم حفظ الحد الزمني اليومي الجديد بنجاح!' : 'New daily playtime screen limit updated successfully!');
  };

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempPin.length !== 4 || isNaN(Number(tempPin))) {
      alert(isAr ? 'الرجاء إدخال رمز PIN مكون من 4 أرقام فقط!' : 'Please enter exactly a 4-digit PIN code!');
      return;
    }
    const updated = {
      ...childProfile,
      parentPin: tempPin
    };
    onModifyChildProfile(updated);
    setTempPin('');
    triggerSuccessToast(isAr ? 'تم تغيير رمز الأمان PIN بنجاح!' : 'Parental security PIN code changed successfully!');
  };

  const triggerSuccessToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 3000);
  };

  // Safe area lock view if parents PIN is not verified
  if (!isUnlocked) {
    return (
      <div id="parental-gate-container" className="max-w-md mx-auto my-12 p-8 bg-white dark:bg-zinc-850 rounded-3xl border-4 border-red-300 dark:border-zinc-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-gray-850 dark:text-zinc-100">
            {isAr ? 'منطقة الكبار فقط 🔒' : 'Parents Area Only 🔒'}
          </h2>
          <p className="text-xs text-gray-400">
            {isAr 
              ? 'الرجاء كتابة الرمز السري المكون من 4 أرقام للدخول والتحكم بأوقات طفلك.' 
              : 'Please enter your 4-digit parental authorization code to manage playtime.'}
          </p>
          <p className="text-[11px] font-black text-amber-600 uppercase bg-amber-50 dark:bg-zinc-800 py-1 px-3 rounded inline-block">
            {isAr ? 'الرمز الافتراضي للدخول هو: 1234' : 'Default Pin is: 1234'}
          </p>
        </div>

        <form onSubmit={handleUnlockCheck} className="space-y-4">
          <div className="space-y-2">
            <input
              type="password"
              maxLength={4}
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full tracking-widest text-center text-3xl p-3 border-3 border-red-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 rounded-2xl focus:outline-none focus:ring-3 focus:ring-red-300"
            />
            {pinError && (
              <p className="text-xs text-red-500 font-bold text-center animate-wiggle">
                {isAr ? 'رمز PIN خاطئ! حاول مجدداً.' : 'Incorrect secure PIN! Try again.'}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-black rounded-2xl shadow-md transition-all text-sm flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>{isAr ? 'تأكيد الدخول الآمن' : 'Confirm & Unlock Parents Panel'}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div id="parent-admin-panel" className="max-w-5xl mx-auto space-y-6 p-1 sm:p-4">
      
      {/* Toast Success notify */}
      {successToast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-500 text-white font-black p-4 rounded-2xl shadow-2xl border border-white flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-sm">{successToast}</span>
        </div>
      )}

      {/* Parental Gate Header */}
      <div className="p-6 bg-gradient-to-r from-red-500 to-rose-600 rounded-3xl border border-red-400 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-[10px] uppercase font-black bg-white/20 border border-white/30 text-white px-2.5 py-1 rounded-full">
            🔒 Parental Guardian Supervisor
          </span>
          <h2 className="text-2xl font-black mt-2 flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-white animate-pulse" />
            {isAr ? 'لوحة تحكم أولياء الأمور الذكية' : 'Guardian Intelligence & Control Board'}
          </h2>
          <p className="text-xs text-red-100 mt-1 leading-normal">
            {isAr 
              ? 'تتبع تقدم طفلك التعليمي ومستوى تحصيله اللغوي، وحدد أوقات اللعب اليومية المناسبة.' 
              : 'Monitor kids progress, identify core strength vectors, and design friendly screen time limits.'}
          </p>
        </div>

        <div className="flex bg-white/10 p-1 rounded-2xl border border-white/20 text-xs font-black gap-1 self-stretch md:self-auto">
          {[
            { id: 'stats', labelAr: 'تقدم الطفل 📈', labelEn: 'Child Metrics 📈' },
            { id: 'limits', labelAr: 'وقت الشاشة ⏱️', labelEn: 'Screen Limits ⏱️' },
            { id: 'profile', labelAr: 'الأمان والـ PIN 🔑', labelEn: 'Safety & PIN 🔑' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-rose-600 shadow-md font-black scale-102' 
                  : 'text-white hover:bg-white/20'
              }`}
            >
              {isAr ? tab.labelAr : tab.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Parent Content viewports */}
      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main activity summary */}
          <div className="p-6 bg-white dark:bg-zinc-850 rounded-3xl border-3 border-amber-250 dark:border-zinc-800 shadow-lg md:col-span-2 space-y-6">
            <h3 className="font-extrabold text-gray-800 dark:text-zinc-100 text-lg flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-indigo-500" />
              {isAr ? 'تحليل تقدم الطفل اللغوي' : 'Language Performance Distribution'}
            </h3>

            {/* Custom playful statistics graph mapping strengths */}
            <div className="space-y-4">
              {[
                { skill: isAr ? 'الحروف العربية والنطق 🗣️' : 'Arabic Alphabetic Voice 🗣️', percent: 85, color: 'bg-emerald-500', noteAr: 'ممتاز جداً! ينطق حرف الألف وصوت الحيوانات بدقة.', noteEn: 'Excellent! Pronounces Alif correctly.' },
                { skill: isAr ? 'الكتابة وتتبع الحروف بالإصبع ✍️' : 'Finger Tracing Canvas ✍️', percent: 60, color: 'bg-amber-500', noteAr: 'جيد. يحتاج للمزيد من التركيز بالمرور على المنحنيات.', noteEn: 'Fair trace speed. Needs small curve trials.' },
                { skill: isAr ? 'الأرقام والحساب البسيط 🔢' : 'Numbers & Playful Addition 🔢', percent: 75, color: 'bg-sky-500', noteAr: 'رائع. يستجيب جيداً لعد الأشكال الملونة.', noteEn: 'Great response on counting simple shapes.' },
                { skill: isAr ? 'القيم الإيجابية ومساعدة العائلة 🏡' : 'Helpers Values & manners 🏡', percent: 90, color: 'bg-purple-500', noteAr: 'بطل خلوق! يحب مساعدة ماما في جمع الألعاب.', noteEn: 'Stellar! Remembers helper cleanup values.' },
              ].map((item, idx) => (
                <div key={idx} className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-gray-150 relative space-y-2">
                  <div className="flex justify-between font-black text-sm text-gray-800 dark:text-zinc-200">
                    <span>{item.skill}</span>
                    <span className="text-indigo-600">{item.percent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percent}%` }} />
                  </div>
                  <p className="text-xs text-gray-400 italic font-medium">
                    {isAr ? item.noteAr : item.noteEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Daily play limit meter for parent overview */}
          <div className="p-6 bg-white dark:bg-zinc-850 rounded-3xl border-3 border-amber-250 dark:border-zinc-800 shadow-lg space-y-6 text-center">
            <h3 className="font-extrabold text-gray-850 dark:text-zinc-100 text-lg border-b pb-2">
              {isAr ? 'عداد وقت اللعب اليومي' : 'Usage Limit Clock'}
            </h3>

            <div className="relative w-36 h-36 mx-auto flex items-center justify-center rounded-full border-8 border-indigo-100 dark:border-zinc-850">
              <Clock className="w-8 h-8 text-indigo-500 absolute top-5 animate-pulse" />
              <div>
                <span className="text-3xl font-black text-indigo-600 block">
                  {childProfile.playtimeSpentToday}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase block -mt-1">
                  {isAr ? 'دقيقة لعبت' : 'Min Practiced'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-indigo-50 dark:bg-zinc-900/60 rounded-2xl space-y-1 text-xs">
              <span className="font-bold text-gray-500 block">
                {isAr ? 'الحد الزمني الأقصى اليومي:' : 'Parents Configured limit:'}
              </span>
              <span className="font-black text-gray-800 dark:text-zinc-100 text-base block">
                {childProfile.dailyLimitAllowed === 9999 ? (isAr ? 'مفتوح بلا حدود' : 'Unlimited Play') : `${childProfile.dailyLimitAllowed} دقيقة / Min`}
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'limits' && (
        <div className="p-6 bg-white dark:bg-zinc-850 rounded-3xl border-3 border-amber-250 dark:border-zinc-800 shadow-lg space-y-6">
          <div>
            <h3 className="text-lg font-black text-gray-805 dark:text-zinc-100">
              {isAr ? 'تحديد مدة الاستخدام اليومية ⏱️' : 'Configure Daily Screen Time Limits ⏱️'}
            </h3>
            <p className="text-xs text-gray-505 dark:text-zinc-400">
              {isAr 
                ? 'تحكّم في الوقت اليومي للطفل. بمجرد انتهاء الوقت المخصص، ستظهر شاشة تشجيعية تطلب منه الراحة واللعب الحركي في العالم الحقيقي!' 
                : 'Safeguard your child eyes! When playtime depletes, our program gently advises rest exercises.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {[
              { val: 15, labelAr: '15 دقيقة ⚡', labelEn: '15 Min ⚡' },
              { val: 30, labelAr: '30 دقيقة 🌟', labelEn: '30 Min 🌟' },
              { val: 45, labelAr: '45 دقيقة 🚀', labelEn: '45 Min 🚀' },
              { val: 9999, labelAr: 'بلا حدود 🎉', labelEn: 'Unlimited 🎉' },
            ].map((limit) => {
              const matches = childProfile.dailyLimitAllowed === limit.val;
              return (
                <button
                  type="button"
                  key={limit.val}
                  onClick={() => handleSaveDailyLimit(limit.val)}
                  className={`p-5 rounded-2xl border-3 text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                    matches 
                      ? 'bg-red-50 border-red-500 text-red-600 scale-102 font-black' 
                      : 'bg-gray-50 hover:bg-gray-100 border-gray-150 text-gray-600 font-bold dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-205'
                  }`}
                >
                  <Clock className={`w-6 h-6 ${matches ? 'text-red-500' : 'text-gray-400'}`} />
                  <span className="text-sm">{isAr ? limit.labelAr : limit.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="p-6 bg-white dark:bg-zinc-850 rounded-3xl border-3 border-amber-250 dark:border-zinc-800 shadow-lg space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x-2 divide-dashed divide-gray-150 dark:divide-zinc-800">
            
            {/* PIN changer form */}
            <div className="space-y-4 pr-0 md:pr-6 pb-6 md:pb-0">
              <h4 className="font-extrabold text-gray-850 dark:text-zinc-100 text-base">
                {isAr ? 'تغيير رمز PIN للآباء 🔑' : 'Change Parental Gate PIN 🔑'}
              </h4>
              <p className="text-xs text-gray-400">
                {isAr 
                  ? 'قم بتعيين رمز مرور PIN مخصص لحماية منطقة إدارة الوالدين ومستويات الاستخدام.' 
                  : 'Update your unique parental password indicator.'}
              </p>

              <form onSubmit={handleUpdatePin} className="space-y-3">
                <input
                  type="password"
                  maxLength={4}
                  required
                  value={tempPin}
                  onChange={(e) => setTempPin(e.target.value)}
                  placeholder={isAr ? 'أدخل الرمز الجديد المكون من 4 أرقام' : 'Enter new 4-digit code'}
                  className="w-full text-center text-lg p-3 border-2 border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 rounded-xl"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white font-extrabold rounded-xl transition-all shadow-sm text-xs"
                >
                  {isAr ? 'تأكيد وحفظ الرمز الجديد' : 'Save Secure Password'}
                </button>
              </form>
            </div>

            {/* Simulated reset state option */}
            <div className="space-y-4 pl-0 md:pl-8 pt-6 md:pt-0">
              <h4 className="font-extrabold text-red-500 text-base">
                {isAr ? 'إعادة ضبط التقدم بالتعلم' : 'Reset Child Learning Profile'}
              </h4>
              <p className="text-xs text-gray-400">
                {isAr 
                  ? 'سيؤدي هذا الخيار إلى حذف كافة النجوم والمستويات لتقدم طفلك والبدء من جديد.' 
                  : 'Use this cautiously to wipe everything clean for a fresh start.'}
              </p>

              <button
                type="button"
                onClick={() => {
                  if (confirm(isAr ? 'هل أنت متأكد من مسح جميع التقدم بالمنهج والنجوم للأطفال؟' : 'Are you completely sure you want to reset stars progress & settings?')) {
                    const fresh = {
                      ...childProfile,
                      stars: 0,
                      gems: 100,
                      streak: 1,
                      completedLessons: []
                    };
                    onModifyChildProfile(fresh);
                    triggerSuccessToast(isAr ? 'تمت إعادة تعيين تقدم طفلك بنجاح!' : 'Child learning profile reset finished successfully!');
                  }
                }}
                className="w-full py-3 bg-red-100 dark:bg-red-950/20 hover:bg-red-200 text-red-650 font-extrabold text-xs rounded-xl transition-all"
              >
                🗑️ {isAr ? 'إعادة تهيئة لوحة الطفل بالكامل' : 'Wipe Study Progress Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
