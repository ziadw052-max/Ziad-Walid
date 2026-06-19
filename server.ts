/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy initialization of Gemini system to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ Warning: GEMINI_API_KEY is not defined. AI components will operate in premium simulation mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Health probe
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
    aiAvailable: !!process.env.GEMINI_API_KEY
  });
});

// API: Lesson generator from AI (Premium feature)
app.post('/api/ai/generate-lesson', async (req, res) => {
  const { targetLanguage, userLevel, topic } = req.body;

  if (!targetLanguage || !userLevel || !topic) {
    return res.status(400).json({ error: 'Missing targetLanguage, userLevel, or topic in body' });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return beautiful mock generated lessons if API Key is not configured yet
      return res.json({
        id: `ai_lesson_${Date.now()}`,
        unitId: 'unit_custom',
        titleAr: `درس مخصص: ${topic}`,
        titleEn: `Custom Lesson: ${topic}`,
        descriptionAr: `درس ذكي تم توليده حول موضوع: ${topic}`,
        descriptionEn: `AI-generated vocabulary and tasks focused on: ${topic}`,
        category: 'custom-ai',
        level: userLevel,
        xpReward: 100,
        grammarGuideAr: `قواعد أساسية وتعبيرات شائعة للاستخدام في سياق ${topic}.`,
        grammarGuideEn: `Useful terminology and structural constructs when talking about ${topic}.`,
        vocabulary: [
          { word: `${topic} Expert`, translation: `خبير في ${topic}`, pronunciation: 'إكسبرت' },
          { word: 'Pragmatic approach', translation: 'منهج واقعي', pronunciation: 'برجماتك أبروتش' },
          { word: 'Effective feedback', translation: 'تغذية راجعة فعالة', pronunciation: 'إيفكتف فيدباك' }
        ],
        exercises: [
          {
            id: 'ai_ex_1',
            type: 'multiple-choice',
            promptAr: 'اختر الترجمة الصحيحة لعبارة "Effective feedback":',
            promptEn: 'Choose the correct option for "Effective feedback":',
            question: 'Effective feedback',
            options: ['تغذية راجعة فعالة', 'تجاهل تام', 'درس مكرر', 'أحاديث جانبية'],
            correctAnswer: 'تغذية راجعة فعالة'
          },
          {
            id: 'ai_ex_2',
            type: 'translate',
            promptAr: 'ترجم العبارة إلى لغتك الهدف:',
            promptEn: 'Translate the phrase:',
            question: 'Pragmatic approach',
            correctAnswer: 'منهج واقعي'
          }
        ]
      });
    }

    const ai = getGeminiClient();
    const prompt = `You are an elite linguistic expert in bilingual curriculum design. Develop a comprehensive, premium, gamified language lesson based on these constraints:
- Learning Language: ${targetLanguage}
- Student's Level: ${userLevel}
- Specific Topic/Focus: ${topic}

Design a highly precise language instruction object returning a detailed title (in both Arabic and English), a brief description (in both Arabic and English), a helpful short grammar guide (in both Arabic and English), 3-5 critical vocabulary items (with word in target language, translation, and Arabic phonetic pronunciation), and 3-4 interactive educational exercises of different types (choose from: 'multiple-choice', 'translate', 'word-order', 'listening', 'pronunciation'). Ensure it is fun, helpful, and fully structured.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleAr: { type: Type.STRING },
            titleEn: { type: Type.STRING },
            descriptionAr: { type: Type.STRING },
            descriptionEn: { type: Type.STRING },
            grammarGuideAr: { type: Type.STRING },
            grammarGuideEn: { type: Type.STRING },
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  translation: { type: Type.STRING },
                  pronunciation: { type: Type.STRING }
                },
                required: ['word', 'translation', 'pronunciation']
              }
            },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "Must be one of multiple-choice, translate, word-order, listening, or pronunciation" },
                  promptAr: { type: Type.STRING },
                  promptEn: { type: Type.STRING },
                  question: { type: Type.STRING, description: "The phrase or layout of the question to render" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Options to select from (required for 'multiple-choice', optional for others)"
                  },
                  correctAnswer: { type: Type.STRING, description: "The clean correct translation or phrase" },
                  audioText: { type: Type.STRING, description: "Required if type is 'listening', other types omit" }
                },
                required: ['type', 'promptAr', 'promptEn', 'question', 'correctAnswer']
              }
            }
          },
          required: ['titleAr', 'titleEn', 'descriptionAr', 'descriptionEn', 'vocabulary', 'exercises']
        }
      }
    });

    const outputText = response.text || '{}';
    const parsedData = JSON.parse(outputText.trim());

    // Inject generated ids and settings
    const finalLesson = {
      id: `ai_lesson_${Date.now()}`,
      unitId: 'unit_custom',
      category: 'custom-ai',
      level: userLevel,
      xpReward: 100,
      grammarGuideAr: parsedData.grammarGuideAr || '',
      grammarGuideEn: parsedData.grammarGuideEn || '',
      titleAr: parsedData.titleAr,
      titleEn: parsedData.titleEn,
      descriptionAr: parsedData.descriptionAr,
      descriptionEn: parsedData.descriptionEn,
      vocabulary: parsedData.vocabulary,
      exercises: (parsedData.exercises || []).map((ex: any, idx: number) => ({
        id: `ai_ex_${idx}_${Date.now()}`,
        ...ex
      }))
    };

    res.json(finalLesson);
  } catch (error: any) {
    console.error('Error generating AI lesson:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate custom lesson from AI' });
  }
});

// API: AI Companion Chat & Correction
app.post('/api/ai/chat', async (req, res) => {
  const { messages, targetLanguage, userLevel } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Missing or invalid messages array' });
  }

  const detectedLanguage = targetLanguage || 'English';
  const detectedLevel = userLevel || 'beginner';

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Premium Simulation Responses
      const lastUserMsg = messages[messages.length - 1]?.text || 'Hello';
      return res.json({
        reply: `This is a premium offline tutoring simulated response because GEMINI_API_KEY is not configured yet. I heard your phrase: "${lastUserMsg}". Keep practicing and set up your Secrets!`,
        translation: `هذه محاكاة لاستجابة معلم اللغات لأن مفتاح الذكاء الاصطناعي لم يتم تهيئته بعد. سمعت جملتك: "${lastUserMsg}"!`,
        correction: undefined
      });
    }

    const ai = getGeminiClient();

    // Construct history with system instruction embedded to shape conversational replies
    const systemPrompt = `You are a warm, bilingual expert language teacher chat companion named "LingoFriend".
The user is learning ${detectedLanguage} and their profile level is ${detectedLevel}.
Your tasks are:
1. Converse naturally with the user solely in ${detectedLanguage}. Keep your responses compact, encouraging, and tailored for a ${detectedLevel} level (simple vocabulary & short sentences for beginners, more complex and idiom-rich for intermediate/advanced).
2. If the user makes an error in their ${detectedLanguage} translation, vocabulary, spelling, or grammar, provide a short gentle correction in the "correction" field. Keep "correction" undefined or empty if their input was grammatically robust.
3. Provide a high-quality Arabic or English translation of your reply in the "translation" field so they can learn.

Input history is provided as a conversation array. Give your response strictly in JSON format.`;

    const chatHistoryPrompt = messages.map((m: any) => `${m.sender === 'user' ? 'Student' : 'Tutor (LingoFriend)'}: ${m.text}`).join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `${systemPrompt}\n\nConverse now based on the following conversation transcript:\n${chatHistoryPrompt}\n\nTutor:`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: "Your conversational response in target language only." },
            translation: { type: Type.STRING, description: "Translation of your reply to student's native instructions (Arabic/English)." },
            correction: { type: Type.STRING, description: "Friendly grammar/spelling correction on student's last message, or leave blank if correct." }
          },
          required: ['reply', 'translation']
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || '{}');
    res.json({
      reply: parsedData.reply || `Hey! Let's talk more about ${detectedLanguage}.`,
      translation: parsedData.translation || 'مرحباً! لنتحدث أكثر عن لغتك المفضلة.',
      correction: parsedData.correction || undefined
    });
  } catch (error: any) {
    console.error('Error in AI Chat companion:', error);
    res.status(500).json({ error: error?.message || 'Chat companion error' });
  }
});

// API: AI grammar correction or answer grading
app.post('/api/ai/correct', async (req, res) => {
  const { question, userAnswer, correctAnswer } = req.body;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Standard local correction engine is used if Gemini is not set up
      const isExactlyCorrect = userAnswer?.toLowerCase().trim() === correctAnswer?.toLowerCase().trim();
      return res.json({
        correct: isExactlyCorrect,
        explanation: isExactlyCorrect 
          ? 'Excellent! Your result perfectly matches.' 
          : `Not quite! The correct answer is: "${correctAnswer}". Keep practicing!`
      });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            correct: { type: Type.BOOLEAN },
            explanation: { type: Type.STRING, description: "A friendly, ultra-short bilingual explanation of the grammar rule, error, or phrasing." }
          },
          required: ['correct', 'explanation']
        }
      },
      contents: `Evaluate a language-learning student's answer.
Question context: "${question}"
Expected system ideal answer: "${correctAnswer}"
Student's actual answer: "${userAnswer}"

Determine if their answer is semantically correct (even if spelling is off slightly or punctuation is different). Provide a supportive, ultra-short bilingual (Arabic/English) correction or motivational praise.`
    });

    const parsedData = JSON.parse(response.text?.trim() || '{}');
    res.json({
      correct: parsedData.correct !== false,
      explanation: parsedData.explanation || 'Reviewed successfully!'
    });
  } catch (error: any) {
    // Fallback if call fails
    const isExactlyCorrect = userAnswer?.toLowerCase().trim() === correctAnswer?.toLowerCase().trim();
    res.json({
      correct: isExactlyCorrect,
      explanation: `Verified (fallback mode): ${isExactlyCorrect ? 'Correct!' : 'Expected: ' + correctAnswer}`
    });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 BabelForge custom server is running on http://localhost:${PORT}`);
  });
}

startServer();
