// Ready-made sample captions. No AI is used here.
// {topic} is replaced with what the user typed.
//
// To change a caption, edit the text between the quotes and keep {topic}.

// Caption language -> tone -> three captions
export const SAMPLES = {
  // Egyptian Arabic
  arz: {
    professional: [
      'بنقدّملكم {topic}.\nاهتمام بالتفاصيل وجودة تقدروا تعتمدوا عليها.',
      'لو بتدوّروا على {topic}، إحنا هنا نساعدكم تختاروا صح.',
      '{topic}: معلومات واضحة وخدمة محترمة من أول سؤال.',
    ],
    friendly: [
      'أهلًا بيكم 👋 النهارده حابين نكلمكم عن {topic}.',
      'جرّبتوا {topic} قبل كده؟ احكولنا رأيكم 😊',
      'حاجة حلوة حبينا نشاركها معاكم: {topic} ✨',
    ],
    persuasive: [
      'ليه التأجيل؟ اعرفوا أكتر عن {topic} النهارده.',
      'خطوة واحدة تفرق: اسألوا عن {topic} وشوفوا بنفسكم.',
      'لو بتفكروا في {topic}، ده وقت مناسب تبدأوا. ابعتولنا رسالة.',
    ],
    luxury: [
      '{topic}…\nتفاصيل راقية لناس بتقدّر الفرق.',
      'الفخامة في الهدوء والتفاصيل. اكتشفوا {topic}.',
      'تجربة مختلفة بتبدأ مع {topic} ✨',
    ],
  },

  // Modern Standard Arabic
  msa: {
    professional: [
      'نقدّم لكم {topic}.\nعناية بالتفاصيل وجودة يمكنكم الاعتماد عليها.',
      'هل تبحثون عن {topic}؟ يسعدنا أن نساعدكم على اتخاذ القرار المناسب.',
      '{topic}: معلومات واضحة وخدمة تحترم وقتكم.',
    ],
    friendly: [
      'أهلًا بكم 👋 يسرّنا أن نحدّثكم اليوم عن {topic}.',
      'هل جرّبتم {topic} من قبل؟ شاركونا تجربتكم 😊',
      'أحببنا أن نشارككم شيئًا جميلًا: {topic} ✨',
    ],
    persuasive: [
      'لماذا الانتظار؟ تعرّفوا على {topic} اليوم.',
      'خطوة واحدة تصنع الفرق: اسألوا عن {topic} واحكموا بأنفسكم.',
      'إذا كنتم تفكرون في {topic}، فقد يكون الآن وقتًا مناسبًا للبدء. راسلونا.',
    ],
    luxury: [
      '{topic}…\nتفاصيل راقية لمن يقدّرون التميّز.',
      'الفخامة تكمن في التفاصيل. اكتشفوا {topic}.',
      'تجربة استثنائية تبدأ مع {topic} ✨',
    ],
  },

  // English
  en: {
    professional: [
      'Introducing {topic}.\nCareful attention to detail and quality you can rely on.',
      'Looking for {topic}? We are here to help you make the right choice.',
      '{topic}: clear information and service that respects your time.',
    ],
    friendly: [
      'Hi there! 👋 Today we would love to tell you about {topic}.',
      'Have you tried {topic} yet? Tell us what you think 😊',
      'Something nice we wanted to share with you: {topic} ✨',
    ],
    persuasive: [
      'Why wait? Find out more about {topic} today.',
      'One step makes the difference: ask about {topic} and see for yourself.',
      'Thinking about {topic}? Now could be a good time to start. Send us a message.',
    ],
    luxury: [
      '{topic}.\nRefined details for those who notice the difference.',
      'True luxury is in the details. Discover {topic}.',
      'An elevated experience begins with {topic} ✨',
    ],
  },
};

// The ending that suits each platform.
const ENDINGS = {
  arz: {
    facebook: 'إيه رأيكم؟ اكتبولنا في الكومنتات 👇',
    instagram: '#جديد #اكتشفوا',
    linkedin: 'يهمنا نسمع رأيكم.',
  },
  msa: {
    facebook: 'ما رأيكم؟ شاركونا في التعليقات 👇',
    instagram: '#جديد #اكتشف',
    linkedin: 'يسعدنا أن نعرف آراءكم.',
  },
  en: {
    facebook: 'What do you think? Tell us in the comments 👇',
    instagram: '#new #discover',
    linkedin: 'We would welcome your thoughts.',
  },
};

// "Arabic coffee!" -> "#Arabic_coffee" (empty if there are no letters or numbers)
function hashtag(topic) {
  const words = topic
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '');
  return words ? `#${words}` : '';
}

// Returns three captions for the chosen options.
export function makeCaptions({ topic, platform, tone, captionLanguage }) {
  let ending = ENDINGS[captionLanguage][platform];
  // Instagram and LinkedIn posts also get a hashtag made from the topic.
  if (platform === 'instagram') ending = `${hashtag(topic)} ${ending}`.trim();
  if (platform === 'linkedin') ending = `${ending}\n${hashtag(topic)}`.trim();

  return SAMPLES[captionLanguage][tone].map(
    // A function is used so that "$" in a topic is kept as typed.
    (sample) => `${sample.replaceAll('{topic}', () => topic)}\n\n${ending}`,
  );
}
