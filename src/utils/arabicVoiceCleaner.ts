/**
 * Utility to convert raw technical scripts into clean, unbroken, natural Classical Arabic text
 * suitable for Neural TTS and Web Speech Synthesis in a clear male professor voice.
 */

let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices() || [];
    } catch {
      cachedVoices = [];
    }
  };
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

/**
 * Normalizes mathematical formulas, decimal numbers, English technical terms, and units
 * into smooth, clear Classical Arabic phrases without broken syllables or garbled symbols.
 */
export function cleanArabicSpokenScript(inputScript: string): string {
  if (!inputScript) return '';

  let text = inputScript;

  // 1. Strip emojis, decorative icons, and Markdown formatting that sound broken or get read literally
  text = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, ' ')
    .replace(/[✓✗✔✖⚠️⚡🎓💡📝🧠💬🔬🎛️🕹️📘📖🔊🔇⏯️🎬🤖🚀✨⏳👤📊📐]/g, ' ')
    .replace(/[*_#`~[\](){}«»"']/g, ' ');

  // 2. Normalize Full Equations BEFORE individual term/symbol replacements
  text = text.replace(/\bV\s*=\s*I\s*[*×·x]?\s*R\b/gi, 'الجهد يساوي حاصل ضرب التيار في المقاومة');
  text = text.replace(/\bI\s*=\s*V\s*[/÷]\s*R(?:_eq)?\b/gi, 'التيار يساوي الجهد مقسوماً على المقاومة');
  text = text.replace(/\bR\s*=\s*V\s*[/÷]\s*I\b/gi, 'المقاومة تساوي الجهد مقسوماً على التيار');
  text = text.replace(/\bP\s*=\s*V\s*[*×·]\s*I\b/gi, 'القدرة تساوي الجهد مضروباً في التيار');
  text = text.replace(/\bF\s*=\s*m\s*[*×·]\s*a\b/gi, 'القوة تساوي الكتلة مضروبة في التسارع');
  text = text.replace(/Σ\s*F\s*=\s*m\s*[*×·]\s*a/gi, 'محصلة القوى تساوي الكتلة مضروبة في التسارع');
  text = text.replace(/Σ\s*V\s*=\s*0/gi, 'مجموع فروق الجهد حول الحلقة المغلقة يساوي صفراً');
  text = text.replace(/Σ\s*I_in\s*=\s*Σ\s*I_out/gi, 'مجموع التيارات الداخلة للعقدة يساوي مجموع التيارات الخارجة');
  text = text.replace(/Σ\s*M\s*=\s*0/gi, 'مجموع العزوم يساوي صفراً');
  text = text.replace(/τ\s*=\s*r\s*[*×·]\s*F\s*[*×·]?\s*sin\(θ\)/gi, 'العزم يساوي نصف القطر مضروباً في القوة في جيب الزاوية');

  // 3. Technical Acronyms & Engineering Terms
  const termReplacements: [RegExp, string][] = [
    [/\bSerway\b/gi, 'سيرواي'],
    [/\bArduino\b/gi, 'أردوينو'],
    [/\bMicrocontroller\b/gi, 'متحكم دقيق'],
    [/\bMicrocontrollers\b/gi, 'متحكمات دقيقة'],
    [/\bMechatronics\b/gi, 'الميكاترونكس'],
    [/\bSensor\b/gi, 'حساس'],
    [/\bSensors\b/gi, 'حساسات'],
    [/\bEncoder\b/gi, 'إنكودر'],
    [/\bEncoders\b/gi, 'إنكودرات'],
    [/\bStepper\b/gi, 'ستيبر'],
    [/\bServo\b/gi, 'سيرفو'],
    [/\bMotor\b/gi, 'محرك'],
    [/\bMotors\b/gi, 'محركات'],
    [/\bTorque\b/gi, 'العزم الدوراني'],
    [/\bVoltage\b/gi, 'الجهد الكهربائي'],
    [/\bCurrent\b/gi, 'شدة التيار'],
    [/\bResistance\b/gi, 'المقاومة'],
    [/\bPower\b/gi, 'القدرة الكهربائية'],
    [/\bClosed Loop Control\b/gi, 'نظام التحكم مغلق الحلقة'],
    [/\bForward Bias\b/gi, 'الانحياز الأمامي'],
    [/\bReverse Bias\b/gi, 'الانحياز العكسي'],
    [/\bDiode\b/gi, 'الدايود'],
    [/\bPID\b/gi, 'بي آي دي'],
    [/\bPLC\b/gi, 'بي إل سي'],
    [/\bKCL\b/gi, 'قانون كيرشوف للتيار'],
    [/\bKVL\b/gi, 'قانون كيرشوف للجهد'],
    [/\bPWM\b/gi, 'تعديل عرض النبضة بي دبليو إم'],
    [/\bADC\b/gi, 'المحول التناظري الرقمي'],
    [/\bDAC\b/gi, 'المحول الرقمي التناظري'],
    [/\bLEDs?\b/gi, 'ليد'],
    [/\bC\+\+/gi, 'سي بلس بلس'],
    [/\bPython\b/gi, 'بايثون'],
    [/\bI2C\b/gi, 'آي تو سي'],
    [/\bSPI\b/gi, 'إس بي آي'],
    [/\bUART\b/gi, 'يو أرت'],
    [/\bCNC\b/gi, 'سي إن سي'],
    [/\bDC\b/gi, 'تيار مستمر'],
    [/\bAC\b/gi, 'تيار متردد'],
    [/\bIMU\b/gi, 'وحدة القياس بالقصور الذاتي'],
    [/\b2-?DOF\b/gi, 'ثنائي درجات الحرية'],
    [/\b2D\b/gi, 'ثنائي الأبعاد'],
    [/\b3D\b/gi, 'ثلاثي الأبعاد'],
    [/\bYMA\b/g, 'واي إم إيه'],
    [/\bSI\b/g, 'النظام الدولي للوحدات'],
  ];

  for (const [regex, replacement] of termReplacements) {
    text = text.replace(regex, replacement);
  }

  // 4. Units Attached to Numbers (supports decimals like 9.8 m/s^2 or 0.4 m)
  text = text.replace(/(\d+(?:\.\d+)?)\s*k\s*(?:Ω|Ohm|أوم)/gi, '$1 كيلو أوم');
  text = text.replace(/(\d+(?:\.\d+)?)\s*M\s*(?:Ω|Ohm|أوم)/gi, '$1 ميجا أوم');
  text = text.replace(/(\d+(?:\.\d+)?)\s*(?:Ω|Ohm)/gi, '$1 أوم');
  text = text.replace(/(\d+(?:\.\d+)?)\s*mV\b/gi, '$1 ملي فولت');
  text = text.replace(/(\d+(?:\.\d+)?)\s*kV\b/gi, '$1 كيلو فولت');
  text = text.replace(/(\d+(?:\.\d+)?)\s*V(?:olts?)?\b/gi, '$1 فولت');
  text = text.replace(/(\d+(?:\.\d+)?)\s*mA\b/gi, '$1 ملي أمبير');
  text = text.replace(/(\d+(?:\.\d+)?)\s*A(?:mpere)?\b/gi, '$1 أمبير');
  text = text.replace(/(\d+(?:\.\d+)?)\s*kW\b/gi, '$1 كيلو واط');
  text = text.replace(/(\d+(?:\.\d+)?)\s*W(?:att)?\b/gi, '$1 واط');
  text = text.replace(/(\d+(?:\.\d+)?)\s*GHz\b/gi, '$1 جيجا هيرتز');
  text = text.replace(/(\d+(?:\.\d+)?)\s*MHz\b/gi, '$1 ميجا هيرتز');
  text = text.replace(/(\d+(?:\.\d+)?)\s*kHz\b/gi, '$1 كيلو هيرتز');
  text = text.replace(/(\d+(?:\.\d+)?)\s*Hz\b/gi, '$1 هيرتز');
  text = text.replace(/(\d+(?:\.\d+)?)\s*m\/s(?:\^2|²)/gi, '$1 متر لكل ثانية مربعة');
  text = text.replace(/(\d+(?:\.\d+)?)\s*m\/s\b/gi, '$1 متر لكل ثانية');
  text = text.replace(/(\d+(?:\.\d+)?)\s*cm\b/gi, '$1 سنتيمتر');
  text = text.replace(/(\d+(?:\.\d+)?)\s*mm\b/gi, '$1 مليمتر');
  text = text.replace(/(\d+(?:\.\d+)?)\s*km\b/gi, '$1 كيلومتر');
  text = text.replace(/(\d+(?:\.\d+)?)\s*m\b/g, '$1 متر');
  text = text.replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 كيلوجرام');
  text = text.replace(/(\d+(?:\.\d+)?)\s*g\b/g, '$1 جرام');
  text = text.replace(/(\d+(?:\.\d+)?)\s*N\s*[·.]?\s*m\b/gi, '$1 نيوتن متر');
  text = text.replace(/(\d+(?:\.\d+)?)\s*N\b/g, '$1 نيوتن');
  text = text.replace(/(\d+(?:\.\d+)?)\s*J(?:oule)?\b/gi, '$1 جول');
  text = text.replace(/(\d+(?:\.\d+)?)\s*°/g, '$1 درجة');
  text = text.replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 بالمئة');

  // 5. Common variable subscript phrases (R1, R_eq, V_in, V_out, θ1)
  text = text
    .replace(/\bR_eq\b/gi, 'المقاومة المكافئة')
    .replace(/\bV_in\b/gi, 'جهد الدخل')
    .replace(/\bV_out\b/gi, 'جهد الخرج')
    .replace(/\bV_total\b/gi, 'الجهد الكلي')
    .replace(/\bR1\b/gi, 'المقاومة الأولى')
    .replace(/\bR2\b/gi, 'المقاومة الثانية')
    .replace(/\bR3\b/gi, 'المقاومة الثالثة')
    .replace(/\bθ\b/g, 'الزاوية ثيتا')
    .replace(/\bτ\b/g, 'العزم تاو')
    .replace(/\bΩ\b/g, 'أوم');

  // 6. Convert Decimal Point in Numbers (e.g., 9.8 -> 9 فاصلة 8) so Arabic TTS doesn't read "dot" or skip
  text = text.replace(/(\d+)\.(\d+)/g, '$1 فاصلة $2');

  // 7. Convert standalone math operators into clean Arabic conjunctions
  text = text
    .replace(/\s*=\s*/g, ' يساوي ')
    .replace(/\s*\+\s*/g, ' زائد ')
    .replace(/\s*×\s*/g, ' ضرب ')
    .replace(/\s*÷\s*/g, ' تقسيم ')
    .replace(/•/g, '، ');

  // 8. Smooth punctuation & whitespace (add slight comma pauses around hyphens/colons)
  text = text
    .replace(/\s*[-–—]{2,}\s*/g, '، ')
    .replace(/\s+-\s+/g, '، ')
    .replace(/:/g, '، ')
    .replace(/\s+/g, ' ')
    .replace(/،\s*،+/g, '، ')
    .trim();

  return text;
}

/**
 * Splits a long Arabic spoken script into natural phrase chunks (<= maxLen characters)
 * along sentence boundaries (., !, ?, ؟, ،, \n) so Web SpeechSynthesis NEVER truncates
 * or breaks audio after ~15 seconds in Chrome/Android/Desktop.
 */
export function splitArabicSpeechChunks(rawText: string, maxLen = 130): string[] {
  const cleaned = cleanArabicSpokenScript(rawText);
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned
    .split(/(?<=[.!؟?\n؛])\s+|(?<=،)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (buffer) {
        chunks.push(buffer.trim());
        buffer = '';
      }
      // Split overly long sentence on word boundaries
      const words = sentence.split(/\s+/);
      let line = '';
      for (const word of words) {
        if ((line + ' ' + word).trim().length > maxLen) {
          if (line) chunks.push(line.trim());
          line = word;
        } else {
          line = line ? `${line} ${word}` : word;
        }
      }
      if (line) chunks.push(line.trim());
      continue;
    }

    const candidate = buffer ? `${buffer} ${sentence}` : sentence;
    if (candidate.length <= maxLen) {
      buffer = candidate;
    } else {
      if (buffer) chunks.push(buffer.trim());
      buffer = sentence;
    }
  }

  if (buffer) chunks.push(buffer.trim());
  return chunks.filter(Boolean);
}

/**
 * Finds the best male Arabic SpeechSynthesisVoice available in the user's browser.
 * Excludes female voices and prioritizes high-clarity Arabic male voices.
 */
export function getBestMaleArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  const liveVoices = window.speechSynthesis.getVoices();
  const voices = liveVoices && liveVoices.length > 0 ? liveVoices : cachedVoices;
  if (!voices || voices.length === 0) return null;

  const arabicVoices = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith('ar') ||
      v.lang.toLowerCase().includes('arabic') ||
      v.name.toLowerCase().includes('arabic') ||
      v.name.includes('عربي')
  );

  if (arabicVoices.length === 0) return null;

  const femaleKeywords = [
    'female', 'laila', 'zariyah', 'salma', 'fatima', 'mariam', 'noura',
    'farah', 'zeina', 'amira', 'rana', 'yasmin', 'hoda', 'huda', 'muna',
    'mona', 'sara', 'sarah', 'reem', 'dalia', 'layla', 'woman', 'girl',
    'nour', 'sana', 'yara', 'aya', 'hala', 'amina', 'samira'
  ];

  const maleKeywords = [
    'naayf', 'shakir', 'hamed', 'tarik', 'taim', 'maged', 'majed',
    'ali', 'hamdan', 'ismael', 'bassel', 'fahed', 'rami', 'jamal',
    'abdullah', 'moammar', 'laith', 'hedi', 'male', 'omar', 'zayd',
    'amir', 'salman', 'basel', 'faisal', 'moustafa', 'ziad', 'youssef',
    'mhined', 'mhamed', 'saeed', 'hasan', 'man', 'natural', 'google'
  ];

  const nonFemaleVoices = arabicVoices.filter(
    (v) => !femaleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
  );

  const candidateList = nonFemaleVoices.length > 0 ? nonFemaleVoices : arabicVoices;

  // Prefer Microsoft Natural / Online or explicit male Arabic voice first
  const maleVoice =
    candidateList.find(
      (v) =>
        v.name.toLowerCase().includes('natural') &&
        maleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
    ) ||
    candidateList.find((v) =>
      maleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
    );

  return maleVoice || candidateList[0] || arabicVoices[0];
}

/**
 * Creates a natural SpeechSynthesisUtterance tuned to avoid pitch distortion/breaking.
 */
export function configureMaleArabicUtterance(
  rawText: string,
  speedMultiplier: number = 1.0
): SpeechSynthesisUtterance {
  const cleaned = cleanArabicSpokenScript(rawText);
  const utterance = new SpeechSynthesisUtterance(cleaned);

  const maleVoice = getBestMaleArabicVoice();
  utterance.lang = maleVoice?.lang || 'ar-SA';
  utterance.rate = Math.max(0.75, Math.min(1.25, 0.92 * speedMultiplier));
  utterance.pitch = 0.88; // Warm, clear male professor register without mobile crackling
  utterance.volume = 1.0;

  if (maleVoice) {
    utterance.voice = maleVoice;
  }

  return utterance;
}

export const OFFICIAL_ARABIC_MALE_PROFILES = [
  { id: 'ar-male-academic-1', name: 'د. نايف المقطري (صوت أكاديمي فصيح - رزين)', pitch: 0.88, rate: 0.92, description: 'صوت عربي فصيح بعمق أكاديمي يناسب الشرح الجامعي والنظريات' },
  { id: 'ar-male-engineer-2', name: 'م. طارق المهندس (صوت تطبيقي - واضح)', pitch: 0.90, rate: 0.95, description: 'صوت مهندس ميكاترونكس ناطق بوضوح للشرح والتطبيقات العملية' },
  { id: 'ar-male-news-3', name: 'د. حامد الجامعي (صوت جهوري فصيح)', pitch: 0.85, rate: 0.90, description: 'نبرة صوت رجالية واضحة مع سلاسة في نطق المصطلحات' },
];
