/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Sparkles, Volume2, Mic, MicOff, ArrowLeft, RotateCcw, AlertCircle, PlayCircle
} from 'lucide-react';
import { KidChatMessage, ChildProfile } from '../types';
import { COMPANIONS } from '../data/lessons';

interface KidChatCompanionProps {
  childProfile: ChildProfile;
  language: 'ar' | 'en';
  onBack: () => void;
}

export default function AiChatCompanion({ childProfile, language, onBack }: KidChatCompanionProps) {
  const isAr = language === 'ar';
  
  // Find current companion information
  const companion = COMPANIONS.find(c => c.id === childProfile.companionId) || COMPANIONS[0];
  
  // Mascot avatar based on companion level (evolution stages)
  const getMascotAvatar = () => {
    const stageIdx = Math.min(companion.evolutionStages.length - 1, Math.floor(childProfile.companionLevel / 2));
    return companion.evolutionStages[stageIdx] || companion.avatar;
  };

  const getWelcomePhrase = () => {
    if (isAr) {
      return `مرحباً يا بطل! أنا صديقك الذكي ${companion.nameAr}. أنا متحمس جداً للتعلم واللعب معك وتحسين نطق الكلمات اليوم! كيف حالك؟ 🌟`;
    } else {
      return `Hello Champ! I am your smart buddy ${companion.nameEn}. I'm super excited to play, learn, and practice talking with you today! How are you doing? 🌻`;
    }
  };

  const [messages, setMessages] = useState<KidChatMessage[]>([
    {
      id: 'welcome_kid',
      sender: 'companion',
      text: getWelcomePhrase(),
      companionEmotion: 'excited',
      timestamp: new Date().toISOString()
    }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Speech Recognition API
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recObj = new SpeechRecognition();
      recObj.continuous = false;
      recObj.interimResults = false;
      recObj.lang = 'ar-SA'; // Tailored for Arabic Kids

      recObj.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputVal(transcript);
        setIsListening(false);
      };

      recObj.onerror = () => setIsListening(false);
      recObj.onend = () => setIsListening(false);
      setRecognition(recObj);
    }
  }, []);

  const toggleListening = () => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      setIsListening(true);
      recognition.start();
    }
  };

  const handleSpeak = (text: string) => {
    // Strip emojis for better pronunciation
    const cleanText = text.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF]/g, "");
    
    const speech = new SpeechSynthesisUtterance(cleanText);
    speech.lang = 'ar-SA';
    
    // Choose beautiful voice if available
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith('ar'));
    if (voice) speech.voice = voice;
    window.speechSynthesis.speak(speech);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || isLoading) return;

    const kidMsg: KidChatMessage = {
      id: `kid_msg_${Date.now()}`,
      sender: 'child',
      text: inputVal.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, kidMsg]);
    setInputVal('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, kidMsg].map(m => ({
            sender: m.sender === 'child' ? 'user' : 'ai',
            text: m.text
          })),
          childName: childProfile.name,
          childAge: childProfile.age,
          companionName: companion.nameAr,
          promptMode: 'kids-learning-interactive'
        })
      });

      if (!response.ok) throw new Error('API failed');
      const data = await response.json();

      const companionReply: KidChatMessage = {
        id: `com_msg_${Date.now()}`,
        sender: 'companion',
        text: data.reply || (isAr ? `أنت رائع ومبدع جداً! 🎉 بارك الله فيك، استمر في حديثك الممتع معي!` : 'Wow, you are so awesome! 🎉 I love learning Arabic with you! Speak more!'),
        companionEmotion: data.emotion || 'cheering',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, companionReply]);
      
      // Auto say aloud for kids!
      if (companionReply.text) {
        handleSpeak(companionReply.text);
      }
    } catch (err) {
      console.error(err);
      const friendlyBackup: KidChatMessage = {
        id: `com_err_${Date.now()}`,
        sender: 'companion',
        text: isAr 
          ? `يا سلام يا بطل! نطقك رائع وذكي جداً. لنستمر في اللعب وتجربة حروف أخرى مفيدة! 🌟` 
          : `That sounds completely perfect. Let's practice writing more words together! ✨`,
        companionEmotion: 'happy',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, friendlyBackup]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome_kid',
        sender: 'companion',
        text: getWelcomePhrase(),
        companionEmotion: 'happy',
        timestamp: new Date().toISOString()
      }
    ]);
  };

  return (
    <div id="kid-ai-chat-companion" className="flex flex-col h-[650px] max-w-4xl mx-auto bg-gradient-to-b from-sky-50 to-indigo-50 dark:from-zinc-900 dark:to-zinc-950 rounded-3xl border-4 border-amber-300 dark:border-zinc-850 shadow-2xl overflow-hidden relative">
      
      {/* Visual Cute Sky Background Clouds */}
      <div className="absolute top-4 left-6 opacity-10 pointer-events-none select-none text-4xl">☁️</div>
      <div className="absolute top-12 right-12 opacity-10 pointer-events-none select-none text-5xl">☁️</div>
      <div className="absolute bottom-20 left-10 opacity-10 pointer-events-none select-none text-4xl">🌻</div>
      <div className="absolute bottom-32 right-8 opacity-10 pointer-events-none select-none text-4xl font-bold text-amber-400">⭐</div>

      {/* Header with Mascot status & Level badges */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 border-b-4 border-amber-300 dark:border-zinc-800 shadow-md">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-amber-100 hover:bg-amber-200 text-amber-700 dark:bg-zinc-800 dark:text-zinc-300 rounded-2xl transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          {/* Mascot Large Avatar Bubble */}
          <div className="w-14 h-14 bg-gradient-to-tr from-yellow-300 to-amber-400 rounded-2xl flex items-center justify-center text-4xl border-2 border-white shadow-md relative group">
            <span className="group-hover:scale-125 transition-transform">{getMascotAvatar()}</span>
            <div className="absolute -bottom-1 -right-1 bg-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
              {childProfile.companionLevel}
            </div>
          </div>

          <div>
            <h3 className="font-black text-gray-850 dark:text-zinc-100 text-lg flex items-center gap-2">
              {isAr ? companion.nameAr : companion.nameEn}
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 font-extrabold px-2.5 py-0.5 rounded-full">
              {isAr ? 'مساعد نطق الحروف الذكي 🤖 • متصل للعب' : 'Speech Assistant • Ready to Voice Play'}
            </span>
          </div>
        </div>

        <button
          onClick={resetChat}
          className="p-3 bg-red-100 dark:bg-red-950/20 text-red-600 hover:scale-105 rounded-xl text-xs font-black transition-all flex items-center gap-1.5"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="hidden sm:inline">{isAr ? 'مسح المحادثة للبدء مجدداً' : 'Restart Chat'}</span>
        </button>
      </div>

      {/* Message Stream */}
      <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isCompanion = msg.sender === 'companion';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex gap-3 max-w-[85%] ${!isCompanion ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Visual Avatar indicator */}
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-3xl shadow-md border-2 shrink-0 ${
                  !isCompanion 
                    ? 'bg-sky-400 border-sky-300 text-white font-bold' 
                    : 'bg-yellow-300 border-yellow-250'
                }`}>
                  {!isCompanion ? childProfile.avatar : getMascotAvatar()}
                </div>

                <div className="space-y-1">
                  <div className={`p-5 rounded-3xl relative shadow-lg ${
                    !isCompanion 
                      ? 'bg-sky-500 text-white rounded-tr-none border-l-4 border-sky-600' 
                      : 'bg-white dark:bg-zinc-800 text-gray-800 dark:text-zinc-100 rounded-tl-none border-3 border-amber-250 dark:border-zinc-750'
                  }`}>
                    <p className="text-sm sm:text-base font-bold leading-normal whitespace-pre-wrap">
                      {msg.text}
                    </p>

                    {/* Cute interactive audio play buttons for kids to listen instantly */}
                    {isCompanion && (
                      <div className="mt-3 pt-2.5 border-t border-dashed border-amber-200 dark:border-zinc-700 flex justify-end gap-2 text-xs font-bold text-amber-700">
                        <button
                          type="button"
                          onClick={() => handleSpeak(msg.text)}
                          className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 hover:bg-amber-200 dark:bg-zinc-700 dark:text-zinc-200 rounded-full transition-all"
                        >
                          <Volume2 className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>{isAr ? 'اسمعني أتحدث!' : 'Listen and Repeat!'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 max-w-[80%] mr-auto"
            >
              <div className="w-12 h-12 rounded-2xl bg-yellow-300 flex items-center justify-center text-3xl">
                🤔
              </div>
              <div className="p-5 bg-white dark:bg-zinc-800 rounded-3xl rounded-tl-none border-3 border-amber-250 shadow-md">
                <span className="text-xs text-amber-600 dark:text-amber-400 font-bold animate-pulse block">
                  {isAr ? `${companion.nameAr.split(' ')[0]} يركز بشدة ليكلمك الآن...` : `${companion.nameEn.split(' ')[0]} is thinking and preparing words...`}
                </span>
                <div className="flex gap-1.5 items-center justify-center h-4 py-2 mt-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-bounce" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Mic Speak / Write Panel Bar */}
      <div className="relative z-10 p-5 bg-white/95 dark:bg-zinc-900 border-t-4 border-amber-300 dark:border-zinc-800">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-3 items-center">
          
          {speechSupported && (
            <button
              type="button"
              onClick={toggleListening}
              className={`p-4 rounded-2xl transition-all shadow-md shrink-0 flex items-center justify-center ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-amber-100 hover:bg-amber-200 dark:bg-zinc-800 dark:text-zinc-300 text-amber-900'
              }`}
              title={isListening ? 'إيقاف الميكروفون' : 'انقر للتحدث بالصوت!'}
            >
              {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
            </button>
          )}

          <div className="flex-1 relative flex items-center">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={isLoading}
              placeholder={
                isListening
                  ? (isAr ? 'أرنوب يستمع لصوتك الجميل الآن...' : 'Mascot is listening to your cute voice...')
                  : (isAr ? 'اكتب كلمة أو اضغط على زر المايك للتحدث بالصوت...' : 'Speak or type any cool word to your mascot buddy...')
              }
              className="w-full pl-6 pr-14 py-4 rounded-3xl border-3 border-amber-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-sm sm:text-base font-bold focus:outline-none focus:ring-3 focus:ring-amber-300 text-gray-800 dark:text-zinc-100"
            />

            <button
              type="submit"
              disabled={!inputVal.trim() || isLoading}
              className="absolute right-2 p-3 bg-sky-500 hover:bg-sky-600 disabled:bg-gray-200 disabled:text-gray-400 dark:disabled:bg-zinc-800 text-white rounded-2xl font-bold shadow-sm transition-all text-base shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
