/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, CheckCircle, Volume2, Mic, AlertCircle, Sparkles, Star, Flame, RefreshCw, Award
} from 'lucide-react';
import { KidLesson, KidExercise, ChildProfile } from '../types';

interface ExerciseAreaProps {
  lesson: KidLesson;
  userProfile: ChildProfile;
  language: 'ar' | 'en';
  onComplete: (starsGained: number, gemsGained: number) => void;
  onExit: () => void;
}

export default function ExerciseArea({ lesson, userProfile, language, onComplete, onExit }: ExerciseAreaProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  
  // Tracing Canvas states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasTraced, setHasTraced] = useState(false);

  // Bubble pop states
  const [bubbleOrder, setBubbleOrder] = useState<string[]>([]);
  const [poppedBubbles, setPoppedBubbles] = useState<string[]>([]);

  // Simulation controls
  const [status, setStatus] = useState<'idle' | 'checking' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState('');
  const [playHearts, setPlayHearts] = useState(5);
  const [acquiredStars, setAcquiredStars] = useState(0);
  const [isListeningMic, setIsListeningMic] = useState(false);

  const currentExercise: KidExercise = lesson.exercises[currentIndex];
  const isAr = language === 'ar';

  useEffect(() => {
    // Reset state when exercise changes
    setSelectedOption(null);
    setHasTraced(false);
    setBubbleOrder([]);
    setPoppedBubbles([]);
    setStatus('idle');
    setFeedback('');

    // If tracing canvas type, initialize
    if (currentExercise?.type === 'letter-trace') {
      setTimeout(() => initTraceCanvas(), 100);
    }

    // If bubble pop, prepare items
    if (currentExercise?.type === 'bubble-pop') {
      const letters = ['أ', 'ب', 'ت', 'ج', 'د'].sort(() => Math.random() - 0.5);
      setBubbleOrder(letters);
    }

    // Play welcome speech text for kids
    speakWelcomeText();
  }, [currentIndex, currentExercise]);

  const speakWelcomeText = () => {
    if (!currentExercise) return;
    const isArabicTarget = true;
    const speakText = isAr ? currentExercise.promptAr : currentExercise.promptEn;
    const utterance = new SpeechSynthesisUtterance(speakText);
    utterance.lang = isArabicTarget ? 'ar-SA' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const playVoiceResult = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    window.speechSynthesis.speak(utterance);
  };

  // Canvas drawing log
  const initTraceCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear and draw background silhouette guide
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background grid helper
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    // Draw reference letter silhouette
    ctx.setLineDash([]);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 150px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(currentExercise.targetContent, canvas.width / 2, canvas.height / 2);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#f59e0b'; // Colorful golden drawing
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const coords = getEventCoords(e);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
    setHasTraced(true);
  };

  const drawOnCanvas = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getEventCoords(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getEventCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const clearCanvas = () => {
    initTraceCanvas();
    setHasTraced(false);
  };

  const handleBubbleClick = (letter: string) => {
    if (poppedBubbles.includes(letter)) return;

    if (letter === currentExercise.targetContent) {
      setPoppedBubbles([...poppedBubbles, letter]);
      // Play pop
      playVoiceResult(isAr ? 'فرقعة أحسنت!' : 'Pop, amazing!');
      setStatus('correct');
      setFeedback(isAr ? 'فرقعت الحرف الصحيح! رائع جداً يا ذكي!' : 'You popped the perfect missing letter bubble!');
      setAcquiredStars(prev => prev + 5);
    } else {
      playVoiceResult(isAr ? 'حاول مجدداً!' : 'Retry');
      alert(isAr ? 'أوه! هذه البالونة ليست الحرف المطلوب. ركز وابحث عن الحرف!' : 'Oh! Not this bubble letter, look closer!');
    }
  };

  const handleMicSimulate = () => {
    setIsListeningMic(true);
    playVoiceResult(currentExercise.correctAnswer);
    
    setTimeout(() => {
      setIsListeningMic(false);
      setStatus('correct');
      setFeedback(isAr 
        ? `نطق ممتاز وبصوت واضح! لقد قلت: "${currentExercise.correctAnswer}"! يستحق الـ ⭐.`
        : `Outstanding pronunciations! You said: "${currentExercise.correctAnswer}"!`
      );
      setAcquiredStars(prev => prev + 8);
    }, 1200);
  };

  const handleVerifyAnswer = async () => {
    setStatus('checking');

    let correct = false;
    let fallbackText = '';

    if (currentExercise.type === 'letter-trace') {
      correct = hasTraced;
      fallbackText = isAr 
        ? 'خطك جميل ورسمك غاية في الدقة والبداعة يا بطل!' 
        : 'Stunning line tracing! Excellent handwriting practice.';
    } else if (currentExercise.type === 'match-images' || currentExercise.type === 'multiple-choice-kids') {
      correct = selectedOption === currentExercise.correctAnswer;
      fallbackText = correct 
        ? (isAr ? 'إجابة عبقرية! صديقك الكرتوني يسير خلفك بسعادة 🌈' : 'Outstanding choice!') 
        : (isAr ? `خطأ بسيط! الإجابة الملائمة هي: ${currentExercise.correctAnswer}` : `The correct option is: ${currentExercise.correctAnswer}`);
    }

    // Optional sever comparison wrapper for kid answers
    try {
      const response = await fetch('/api/ai/correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentExercise.promptAr,
          userAnswer: selectedOption || 'Kid trace drawing',
          correctAnswer: currentExercise.correctAnswer
        })
      });

      if (!response.ok) throw new Error();
      const grading = await response.json();

      if (grading.correct || correct) {
        setStatus('correct');
        setFeedback(grading.explanation || fallbackText);
        setAcquiredStars(prev => prev + 10);
      } else {
        setStatus('incorrect');
        setFeedback(grading.explanation || fallbackText);
        setPlayHearts(h => Math.max(0, h - 1));
      }
    } catch {
      if (correct) {
        setStatus('correct');
        setFeedback(fallbackText);
        setAcquiredStars(prev => prev + 10);
      } else {
        setStatus('incorrect');
        setFeedback(fallbackText);
        setPlayHearts(h => Math.max(0, h - 1));
      }
    }
  };

  const handleProceedNext = () => {
    if (currentIndex < lesson.exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Completed full track
      const starsReward = acquiredStars + lesson.starsReward;
      const gemsReward = 15;
      onComplete(starsReward, gemsReward);
    }
  };

  const currentPercentComp = ((currentIndex) / lesson.exercises.length) * 100;

  return (
    <div id="exercise-kids-viewport" className="max-w-2xl mx-auto bg-gradient-to-b from-sky-50 to-white dark:from-zinc-900 dark:to-zinc-900 rounded-3xl border-4 border-yellow-300 shadow-2xl overflow-hidden my-4 relative">
      
      {/* Dynamic Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-sky-200 dark:bg-zinc-950 border-b-4 border-white/45 flex-wrap gap-2">
        <button 
          onClick={onExit}
          className="p-2 rounded-xl bg-white/70 hover:bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-sm transition-transform active:scale-90"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Bubbly Level Progress tracker */}
        <div className="flex-1 mx-4 bg-white/50 dark:bg-zinc-800 h-4 rounded-full overflow-hidden border-2 border-white/60">
          <div 
            className="bg-yellow-400 h-full transition-all duration-500 rounded-full" 
            style={{ width: `${currentPercentComp}%` }}
          />
        </div>

        {/* Stars and Hearts */}
        <div className="flex items-center gap-3 text-xs font-black">
          <span className="flex items-center gap-1 text-yellow-600 bg-yellow-100 rounded-full px-2.5 py-1">
            ⭐️ {acquiredStars}
          </span>
          <span className="flex items-center gap-1 text-rose-600 bg-rose-100 rounded-full px-2.5 py-1 select-none">
            ❤️ {playHearts}
          </span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        
        {/* Playful Instruction title */}
        <div className="text-center space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white flex items-center justify-center gap-2">
            <span>✨</span>
            <span>{isAr ? currentExercise.promptAr : currentExercise.promptEn}</span>
          </h2>
          <button 
            onClick={speakWelcomeText}
            className="p-1.5 px-3 bg-white hover:bg-zinc-50 dark:bg-zinc-800 rounded-full text-xs font-bold text-sky-600 dark:text-sky-300 shadow-sm inline-flex items-center gap-1"
          >
            <Volume2 className="w-4 h-4" />
            <span>{isAr ? 'استمع للمطلوب 🔊' : 'Listen Again 🔊'}</span>
          </button>
        </div>

        {/* Dynamic game layout switcher */}
        <div className="min-h-[260px] flex items-center justify-center">

          {/* GAME 1: Writing Trace Canvas */}
          {currentExercise.type === 'letter-trace' && (
            <div className="flex flex-col items-center gap-4">
              <div className="relative bg-white dark:bg-zinc-800 p-2 rounded-3xl border-4 border-yellow-250 shadow-inner">
                <canvas
                  ref={canvasRef}
                  width={260}
                  height={260}
                  onMouseDown={startDrawing}
                  onMouseMove={drawOnCanvas}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={drawOnCanvas}
                  onTouchEnd={stopDrawing}
                  className="bg-sky-50/20 rounded-2xl cursor-pencil touch-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="px-4 py-2 bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-650 rounded-xl font-black text-xs flex items-center gap-1.5 border"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مسح اللوحة 🧹' : 'Clear Board 🧹'}</span>
                </button>
              </div>
            </div>
          )}

          {/* GAME 2: Match friendly illustration targets */}
          {currentExercise.type === 'match-images' && (
            <div className="flex flex-col items-center gap-5 w-full">
              {currentExercise.hintImage && (
                <img 
                  src={currentExercise.hintImage} 
                  alt="illustration" 
                  className="w-52 h-36 rounded-3xl object-cover border-4 border-white shadow-md transform hover:rotate-1 transition-transform"
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                {currentExercise.options?.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedOption(option)}
                      disabled={status !== 'idle'}
                      className={`p-4 rounded-3xl border-4 font-black transition-all text-sm flex flex-col items-center gap-2 ${
                        isSelected 
                          ? 'border-yellow-400 bg-yellow-100 text-zinc-950 scale-102' 
                          : 'border-white dark:border-zinc-800 bg-white hover:bg-sky-50 dark:bg-zinc-850 text-zinc-800 dark:text-zinc-200 shadow-sm'
                      }`}
                    >
                      <span className="text-2xl">{option.split(' ')[0]}</span>
                      <span>{option.split(' ').slice(1).join(' ')}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* GAME 3: Bubble Pop spelling ordering task */}
          {currentExercise.type === 'bubble-pop' && (
            <div className="flex flex-col items-center gap-6 w-full">
              <span className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-black">
                💡 {isAr ? `الحرف المفقود هو: ${currentExercise.targetContent}` : `Find letter: ${currentExercise.targetContent}`}
              </span>

              {/* Bouncy Floating Bubbles container */}
              <div className="flex flex-wrap gap-4 justify-center items-center py-6 min-h-[120px]">
                {bubbleOrder.map((letter, idx) => {
                  const isPopped = poppedBubbles.includes(letter);
                  return (
                    <motion.button
                      key={idx}
                      onClick={() => handleBubbleClick(letter)}
                      disabled={isPopped || status !== 'idle'}
                      className={`w-14 h-14 rounded-full font-black text-xl flex items-center justify-center transition-all border-4 text-white hover:scale-110 shadow-lg ${
                        isPopped 
                          ? 'bg-zinc-200 dark:bg-zinc-800 border-transparent text-zinc-400 line-through opacity-40 scale-90' 
                          : idx % 3 === 0 
                            ? 'bg-rose-450 border-rose-300' 
                            : idx % 3 === 1 
                              ? 'bg-sky-450 border-sky-300' 
                              : 'bg-emerald-450 border-emerald-300'
                      }`}
                    >
                      {letter}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* GAME 4: Multiple Choice kids cards layout */}
          {currentExercise.type === 'multiple-choice-kids' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {currentExercise.options?.map((option, idx) => {
                const isSelected = selectedOption === option;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedOption(option)}
                    disabled={status !== 'idle'}
                    className={`p-5 rounded-3xl border-4 font-black transition-all text-base text-center shadow-sm flex items-center justify-center gap-3 ${
                      isSelected 
                        ? 'border-yellow-450 bg-yellow-100 text-zinc-950 scale-102' 
                        : 'border-white dark:border-zinc-800 bg-white hover:bg-sky-50 dark:bg-zinc-850 text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    <span className="text-lg">{option}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* GAME 5: Speech animal pronouncer */}
          {currentExercise.type === 'voice-pronounce' && (
            <div className="flex flex-col items-center gap-6 text-center w-full">
              <div className="p-4 bg-white dark:bg-zinc-800 font-black text-2xl text-emerald-600 rounded-3xl border-4 border-emerald-250 animate-bounce">
                💬 {currentExercise.targetContent}
              </div>

              <div className="space-y-4">
                <button
                  onClick={handleMicSimulate}
                  disabled={status !== 'idle'}
                  className={`p-7 rounded-full text-white transition-all shadow-xl hover:scale-105 inline-block ${
                    isListeningMic 
                      ? 'bg-red-500 animate-ping' 
                      : 'bg-emerald-500 hover:bg-emerald-600 border-4 border-white'
                  }`}
                >
                  <Mic className="w-10 h-10" />
                </button>
                <p className="text-xs text-zinc-500 font-extrabold block">
                  {isListeningMic ? (isAr ? '🎙️ يستمع رفيقك... قل الكلمة' : '🎙️ Companion listening...') : (isAr ? 'اضغط الميكروفون وانطق الكلمة!' : 'Press Mic to say the word!')}
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Action Controls panel */}
        <AnimatePresence mode="wait">
          {status === 'idle' ? (
            <motion.div 
              className="flex justify-end pt-4 border-t-2 border-gray-100 dark:border-zinc-800/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {currentExercise.type !== 'bubble-pop' && currentExercise.type !== 'voice-pronounce' && (
                <button
                  onClick={handleVerifyAnswer}
                  disabled={
                    (currentExercise.type === 'letter-trace' && !hasTraced) ||
                    ((currentExercise.type === 'match-images' || currentExercise.type === 'multiple-choice-kids') && !selectedOption)
                  }
                  className="px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black rounded-2xl shadow-lg transition-all transform hover:scale-102 active:scale-95 disabled:opacity-50"
                >
                  🚀 {isAr ? 'التحقق من حل البطل ⭐️' : 'Verify Answer ⭐️'}
                </button>
              )}
            </motion.div>
          ) : status === 'checking' ? (
            <div className="flex justify-center pt-4 text-sky-600 font-extrabold text-sm gap-2">
              <Sparkles className="w-5 h-5 animate-spin" />
              <span>{isAr ? 'الرفيق الكرتوني يفحص الحل...' : 'Companion is reviewing...'}</span>
            </div>
          ) : (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`p-5 rounded-3xl mt-4 border-4 flex flex-col sm:flex-row items-center justify-between gap-4 ${
                status === 'correct' 
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-zinc-800 dark:text-emerald-300' 
                  : 'bg-rose-50 border-rose-300 text-rose-950 dark:bg-zinc-800 dark:text-rose-300'
              }`}
            >
              <div className="flex items-center gap-3 text-center sm:text-left">
                <span className="text-3xl select-none">
                  {status === 'correct' ? '🎉' : '💔'}
                </span>
                <div>
                  <h4 className="font-extrabold text-base">
                    {status === 'correct' ? (isAr ? 'عمل رائع وذكي للغاية!' : 'Fantastic job!') : (isAr ? 'معليش يا بطل، حاول مجدداً!' : 'Keep practicing!')}
                  </h4>
                  <p className="text-xs leading-relaxed opacity-85 mt-0.5">{feedback}</p>
                </div>
              </div>

              <button
                onClick={handleProceedNext}
                className="px-6 py-3 bg-yellow-400 text-zinc-950 font-black rounded-xl shadow-md transform hover:scale-105 active:scale-95 text-xs self-stretch sm:self-auto text-center"
              >
                🌈 {isAr ? 'التالي يا بطل' : 'Next level'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
