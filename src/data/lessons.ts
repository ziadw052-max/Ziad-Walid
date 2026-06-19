/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { KidUnit, CompanionInfo, Badge } from '../types';

export const COMPANIONS: CompanionInfo[] = [
  {
    id: 'arnoub',
    nameAr: 'أرنوب السريع 🐰',
    nameEn: 'Arnoub Rabbit 🐰',
    avatar: '🐰',
    descriptionAr: 'الأرنب الذكي المحب للجزر والمغامرات اللغوية الرائعة!',
    descriptionEn: 'The quick bunny who loves carrots and smart word adventures!',
    evolutionStages: ['🐰', '🐇', '👑🐰'],
  },
  {
    id: 'mishmish',
    nameAr: 'مشمش المفكر 🐵',
    nameEn: 'Mishmish Monkey 🐵',
    avatar: '🐵',
    descriptionAr: 'قرد ظريف ومفكر يحب تسلق أشجار الحروف والكلمات الملونة!',
    descriptionEn: 'A silly thoughtful monkey who loves climbing letter trees!',
    evolutionStages: ['🐵', '🐒', '🎓🐵'],
  },
  {
    id: 'toty',
    nameAr: 'توتي الحكيمة 🦉',
    nameEn: 'Toty Owl 🦉',
    avatar: '🦉',
    descriptionAr: 'بومة صغيرة حكيمة ترشدك دائمًا لقراءة القصص الممتعة بالصوت والصورة!',
    descriptionEn: 'A wise little owl who guides you to read interactive audio stories!',
    evolutionStages: ['🦉', '🦉✨', '🔮🦉'],
  },
  {
    id: 'shatoor',
    nameAr: 'شطور الشجاع 🦁',
    nameEn: 'Shatoor Lion 🦁',
    avatar: '🦁',
    descriptionAr: 'شبل شجاع وبطل يعلمك الأرقام والحساب والقيم الصالحة بكل حماس!',
    descriptionEn: 'A brave young cub who teaches math, counting, and sweet values!',
    evolutionStages: ['🦁', '🦁⚡', '🦁👑'],
  },
];

export const KID_BADGES: Badge[] = [
  {
    id: 'badge_start',
    titleAr: 'صديق الحروف الفضي',
    titleEn: 'Silver Letter Friend',
    descriptionAr: 'أكملت بنجاح أول درس لك في كتابة ونطق الحروف!',
    descriptionEn: 'Successfully completed your first letter writing & pronunciation task!',
    icon: '✨',
    starsRequired: 20,
  },
  {
    id: 'badge_animals',
    titleAr: 'مستكشف الغابة الملونة',
    titleEn: 'Kingdom Explorer',
    descriptionAr: 'تعرفت على جميع الحيوانات والطيور ونطقتها بنجاح!',
    descriptionEn: 'Identified all cartoon animals & birds correctly!',
    icon: '🐾',
    starsRequired: 80,
  },
  {
    id: 'badge_math',
    titleAr: 'عبقري الأرقام الصغير',
    titleEn: 'Junior Math Genius',
    descriptionAr: 'أتقنت العد والحساب الأساسي مع بطل الأرقام شطور!',
    descriptionEn: 'Mastered basic counting and simple additions!',
    icon: '🔢',
    starsRequired: 150,
  },
  {
    id: 'badge_values',
    titleAr: 'الطفل الخلوق المهذب',
    titleEn: 'Good Manners Champion',
    descriptionAr: 'تعلمت الأخلاق والقيم الصالحة ومساعدة الآخرين.',
    descriptionEn: 'Learned helper skills, cleaning habits, and sweet respect!',
    icon: '🌸',
    starsRequired: 250,
  },
];

export const KID_UNITS: KidUnit[] = [
  // Letters unit
  {
    id: 'unit_letters',
    titleAr: 'حديقة الحروف السحرية',
    titleEn: 'Magical Alphabet Garden',
    level: 'letters',
    lessons: [
      {
        id: 'lesson_letters_1',
        titleAr: 'حرف الألف البطل 🍍',
        titleEn: 'The Mighty Letter "Alif" (أ) 🍍',
        descriptionAr: 'تعلّم كتابة ونطق ورسم أول الحروف العربية مع أصدقائك!',
        descriptionEn: 'Learn how to trace, pronounce, and find the letter Alif!',
        icon: '🍍',
        category: 'letters',
        starsReward: 30,
        exercises: [
          {
            id: 'ex_trace_alif',
            type: 'letter-trace',
            promptAr: 'مرر إصبعك ببطء من الأعلى إلى الأسفل لرسم حرف الألف (أ)!',
            promptEn: 'Drag your finger or mouse from top to bottom to trace Alif (أ)!',
            targetContent: 'أ',
            correctAnswer: 'أ',
          },
          {
            id: 'ex_match_alif',
            type: 'match-images',
            promptAr: 'اختر الصورة الكرتونية الكيوت التي تبدأ بحرف الألف (أ):',
            promptEn: 'Choose the cute cartoon that begins with Alif (أ):',
            targetContent: 'أرنب 🐰',
            options: ['بطة 🦆', 'أرنب 🐰', 'كلب 🐶', 'تفاحة 🍎'],
            correctAnswer: 'أرنب 🐰',
          },
          {
            id: 'ex_bubble_alif',
            type: 'bubble-pop',
            promptAr: 'فرقع فقاعات الصابون التي تحمل حرف الألف (أ) بذكاء!',
            promptEn: 'Pop all hot bubbles displaying the letter Alif (أ)!',
            targetContent: 'أ',
            options: ['ب', 'أ', 'ج', 'أ', 'ت', 'أ'],
            correctAnswer: 'أ',
          },
          {
            id: 'ex_voice_alif',
            type: 'voice-pronounce',
            promptAr: 'انقر الميكروفون ورتل بصوتك العذب: "أرنب أليف"!',
            promptEn: 'Click the mic and shout clearly: "Arnab Aleef"!',
            targetContent: 'أرنب أليف',
            correctAnswer: 'أرنب أليف',
          },
        ],
      },
      {
        id: 'lesson_letters_2',
        titleAr: 'الأشكال والألوان المبهجة 🎨',
        titleEn: 'Delightful Shapes & Colors 🎨',
        descriptionAr: 'دعنا نستكشف الدوائر والمثلثات والألوان الزاهية في غرفتنا!',
        descriptionEn: 'Let\'s explore circles, triangles, and bright colors in our play room!',
        icon: '🎨',
        category: 'colors',
        starsReward: 40,
        exercises: [
          {
            id: 'ex_mc_shapes',
            type: 'multiple-choice-kids',
            promptAr: 'ما هو هذا الشكل الملون الجميل؟ 🔴',
            promptEn: 'What is this beautiful colored shape? 🔴',
            targetContent: 'دائرة حمراء',
            options: ['مثلث أزرق 📐', 'مربع أخضر 🟩', 'دائرة حمراء 🔴', 'نجمة صفراء ⭐'],
            correctAnswer: 'دائرة حمراء 🔴',
          },
          {
            id: 'ex_match_color',
            type: 'match-images',
            promptAr: 'الموزة اللذيذة والمفيدة طعمها لذيذ! ما هو لون الموز؟ 🍌',
            promptEn: 'Help finding the color of the sweet banana! 🍌',
            targetContent: 'أصفر 💛',
            options: ['أحمر ❤️', 'أزرق 💙', 'أصفر 💛', 'أخضر 💚'],
            correctAnswer: 'أصفر 💛',
          },
        ],
      },
    ],
  },
  // Words and animals
  {
    id: 'unit_words',
    titleAr: 'عالم الكلمات والحيوانات الكيوت',
    titleEn: 'Words & Cute Animals Explorer',
    level: 'words',
    lessons: [
      {
        id: 'lesson_animals_1',
        titleAr: 'أصدقاؤنا الحيوانات والطيور 🐕',
        titleEn: 'Our Friends: Animals and Birds 🐕',
        descriptionAr: 'مرحباً بك في الغابة! لنتعلم أسماء الحيوانات وأصواتها الممتعة.',
        descriptionEn: 'Welcome to the forest! Learn animal sounds and cute names.',
        icon: '🦁',
        category: 'animals',
        starsReward: 50,
        exercises: [
          {
            id: 'ex_match_lion',
            type: 'multiple-choice-kids',
            promptAr: 'من هو ملك الغابة الشجاع والجميل؟ 🦁',
            promptEn: 'Who is the brave and handsome king of the jungle? 🦁',
            targetContent: 'الأسد ملك الغابة',
            options: ['الفيل الطيب 🐘', 'الأسد الشجاع 🦁', 'السلحفاة السريعة 🐢', 'العصفور المغرد 🐦'],
            correctAnswer: 'الأسد الشجاع 🦁',
          },
          {
            id: 'ex_voice_cat',
            type: 'voice-pronounce',
            promptAr: 'انقر الميكروفون وقلد صوت القطة الجميلة: "مواء مواء قِطة"!',
            promptEn: 'Click the mic and say: "Meow Meow Cat"!',
            targetContent: 'قطة',
            correctAnswer: 'قطة',
          },
        ],
      },
    ],
  },
  // Sentences and positive moral values
  {
    id: 'unit_sentences',
    titleAr: 'قصص القيم الطيبة ومساعدة ماما',
    titleEn: 'Helping Mama & Sweet Moral Stories',
    level: 'sentences',
    lessons: [
      {
        id: 'lesson_values_1',
        titleAr: 'مساعدة العائلة وتنسيق الألعاب 🧸',
        titleEn: 'Helping Family & Tidying Toys 🧸',
        descriptionAr: 'قراءة قصص ملونة وصوتية رائعة تعلمنا كيف نساعد ماما وبابا بنظافة غرفتنا وتنسيق الألعاب.',
        descriptionEn: 'Learn how to help Mama and Papa by cleaning our playroom!',
        icon: '🏡',
        category: 'values',
        starsReward: 60,
        exercises: [
          {
            id: 'ex_vc_values',
            type: 'multiple-choice-kids',
            promptAr: 'عندما ننتهي من اللعب بمكعباتنا وألعابنا اللطيفة، ماذا نفعل؟ 🧸',
            promptEn: 'When we finish playing with our toys, what should we do? 🧸',
            targetContent: 'تنظيف الغرفة والترتيب',
            options: ['نتركها مبعثرة على الأرض ❌', 'نجمعها بنظام وحب في صندوق الألعاب 📦', 'نرميها من النافذة 🛑'],
            correctAnswer: 'نجمعها بنظام وحب في صندوق الألعاب 📦',
          },
          {
            id: 'ex_voice_shukran',
            type: 'voice-pronounce',
            promptAr: 'انقر وتدرب على الكلمة الجميلة لماما وبابا: "شكرًا جزيلاً يا أمي"!',
            promptEn: 'Click and say to Mum: "Thank you so much Mama"!',
            targetContent: 'شكرا جزيلا يا أمي',
            correctAnswer: 'شكرا جزيلا يا أمي',
          },
        ],
      },
    ],
  },
];
