import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  PenTool,
  CheckCircle2,
  Zap,
  Scale,
  Lightbulb,
} from 'lucide-react';
import { playDoctorVoice, stopDoctorVoice, VoiceEngineMode } from '../utils/speechPlayer';

export interface AnimatedWhiteboardScene {
  id: string;
  stepNumber: number;
  title: string;
  badge: string;
  markerColor: 'blue' | 'emerald' | 'rose' | 'amber';
  lines: string[];
  formula?: string;
  highlightBox?: string;
  diagramType?: 'circuit' | 'torque' | 'newton' | 'projectile' | 'arduino' | 'generic';
  spokenScript: string;
}

interface AnimatedWhiteboardPlayerProps {
  explainResult?: {
    title: string;
    coreIdea: string;
    structuredExplanation?: {
      givenData?: string[];
      required?: string[];
      laws?: string[];
      symbolsExplanation?: { symbol: string; meaning: string; unit: string }[];
      substitution?: string[];
      stepByStepCalculation?: string[];
      finalResult?: string;
      unit?: string;
      engineeringInterpretation?: string;
      practicalApplication?: string;
      summary?: string;
    };
    voiceScript?: string;
    audioBase64?: string;
  };
  customScenes?: AnimatedWhiteboardScene[];
  autoPlay?: boolean;
  onAudioStateChange?: (playing: boolean) => void;
}

/**
 * Draws an animated SVG engineering diagram stroke-by-stroke on the white grid canvas.
 */
const AnimatedBoardSvgDiagram: React.FC<{
  type: NonNullable<AnimatedWhiteboardScene['diagramType']>;
  stepKey: string;
}> = ({ type, stepKey }) => {
  return (
    <div
      key={`${type}-${stepKey}`}
      className="rounded-2xl bg-white border-2 border-slate-200 p-3 shadow-xs space-y-2"
    >
      <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 border-b border-slate-100 pb-1.5">
        <span className="flex items-center gap-1.5 text-blue-700">
          <PenTool className="w-3.5 h-3.5" />
          <span>الرسم التوضيحي المتحرك على السبورة</span>
        </span>
        <span className="text-[10px] font-mono text-slate-400">SVG Stroke Animation</span>
      </div>

      {type === 'circuit' && (
        <svg viewBox="0 0 340 175" className="w-full h-40">
          {/* Animated DC Loop */}
          <path
            d="M 55 70 L 55 30 L 275 30 L 275 62"
            fill="none"
            stroke="#0284c7"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ strokeDasharray: 380, animation: 'draw-stroke 1.1s ease-out forwards' }}
          />
          <path
            d="M 55 110 L 55 148 L 275 148 L 275 118"
            fill="none"
            stroke="#0284c7"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ strokeDasharray: 380, animation: 'draw-stroke 1.1s 0.2s ease-out forwards' }}
          />
          {/* Battery */}
          <circle cx="55" cy="90" r="21" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.5" />
          <text x="55" y="86" fill="#1d4ed8" fontSize="13" fontWeight="bold" textAnchor="middle">+</text>
          <text x="55" y="102" fill="#dc2626" fontSize="14" fontWeight="bold" textAnchor="middle">−</text>
          <text x="20" y="94" fill="#1e293b" fontSize="11" fontWeight="bold" textAnchor="middle">V</text>

          {/* Resistor ZigZag drawn stroke-by-stroke */}
          <path
            d="M 275 62 L 263 70 L 287 79 L 263 88 L 287 97 L 263 106 L 275 118"
            fill="none"
            stroke="#dc2626"
            strokeWidth="3.2"
            strokeLinejoin="round"
            style={{ strokeDasharray: 220, animation: 'draw-stroke 1.0s 0.35s ease-out forwards' }}
          />
          <text x="308" y="94" fill="#b91c1c" fontSize="12" fontWeight="bold" textAnchor="middle">R (Ω)</text>

          {/* Animated Current Flow Dots */}
          <circle cx="140" cy="30" r="4.5" fill="#16a34a" className="animate-pulse" />
          <polygon points="168,26 178,30 168,34" fill="#16a34a" />
          <text x="168" y="18" fill="#15803d" fontSize="11" fontWeight="bold" textAnchor="middle">التيار I (A)</text>

          {/* Ohm Law Highlight Box */}
          <rect x="112" y="72" width="110" height="36" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="167" y="94" fill="#92400e" fontSize="13" fontWeight="bold" textAnchor="middle">V = I × R</text>
        </svg>
      )}

      {type === 'torque' && (
        <svg viewBox="0 0 340 175" className="w-full h-40">
          {/* Pivot Hinge */}
          <circle cx="70" cy="115" r="14" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.5" />
          <circle cx="70" cy="115" r="4" fill="#1d4ed8" />
          <text x="70" y="146" fill="#334155" fontSize="10" fontWeight="bold" textAnchor="middle">محور الدوران</text>

          {/* Lever Arm drawn smoothly */}
          <line
            x1="82"
            y1="115"
            x2="260"
            y2="115"
            stroke="#0f172a"
            strokeWidth="6"
            strokeLinecap="round"
            style={{ strokeDasharray: 200, animation: 'draw-stroke 0.9s ease-out forwards' }}
          />
          <text x="170" y="105" fill="#0369a1" fontSize="11" fontWeight="bold" textAnchor="middle">طول الذراع (r)</text>

          {/* Force Vector Upwards */}
          <line
            x1="260"
            y1="112"
            x2="260"
            y2="34"
            stroke="#dc2626"
            strokeWidth="3.5"
            style={{ strokeDasharray: 100, animation: 'draw-stroke 0.8s 0.3s ease-out forwards' }}
          />
          <polygon points="260,26 254,38 266,38" fill="#dc2626" />
          <text x="292" y="65" fill="#dc2626" fontSize="12" fontWeight="bold" textAnchor="middle">القوة F</text>

          {/* Curved Torque Arrow */}
          <path
            d="M 55 82 A 34 34 0 0 1 95 82"
            fill="none"
            stroke="#16a34a"
            strokeWidth="2.5"
            style={{ strokeDasharray: 120, animation: 'draw-stroke 1s 0.45s ease-out forwards' }}
          />
          <polygon points="98,85 96,74 88,81" fill="#16a34a" />
          <text x="75" y="66" fill="#15803d" fontSize="12" fontWeight="bold" textAnchor="middle">τ = r·F·sinθ</text>
        </svg>
      )}

      {(type === 'newton' || type === 'projectile') && (
        <svg viewBox="0 0 340 175" className="w-full h-40">
          {/* Ground */}
          <line x1="20" y1="138" x2="320" y2="138" stroke="#64748b" strokeWidth="2.5" />
          {type === 'newton' ? (
            <>
              <rect x="125" y="83" width="76" height="55" rx="6" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.5" />
              <text x="163" y="114" fill="#1e3a8a" fontSize="13" fontWeight="bold" textAnchor="middle">الكتلة m</text>
              {/* Force Arrow */}
              <line
                x1="201"
                y1="110"
                x2="282"
                y2="110"
                stroke="#dc2626"
                strokeWidth="3.5"
                style={{ strokeDasharray: 100, animation: 'draw-stroke 0.9s 0.2s ease-out forwards' }}
              />
              <polygon points="290,110 278,104 278,116" fill="#dc2626" />
              <text x="246" y="98" fill="#dc2626" fontSize="12" fontWeight="bold" textAnchor="middle">ΣF = m·a</text>
              {/* Gravity W */}
              <line x1="163" y1="138" x2="163" y2="166" stroke="#d97706" strokeWidth="2.5" />
              <polygon points="163,172 158,163 168,163" fill="#d97706" />
              <text x="195" y="164" fill="#b45309" fontSize="10" fontWeight="bold">W = m·g</text>
            </>
          ) : (
            <>
              {/* Parabolic Trajectory */}
              <path
                d="M 40 138 Q 170 10 300 138"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                strokeDasharray="6 4"
                style={{ strokeDasharray: 400, animation: 'draw-stroke 1.3s ease-out forwards' }}
              />
              <circle cx="170" cy="74" r="6" fill="#dc2626" />
              <text x="170" y="55" fill="#1e293b" fontSize="11" fontWeight="bold" textAnchor="middle">أقصى ارتفاع H</text>
              <line x1="40" y1="154" x2="300" y2="154" stroke="#16a34a" strokeWidth="2" />
              <text x="170" y="168" fill="#15803d" fontSize="11" fontWeight="bold" textAnchor="middle">المدى الأفقي R = v₀² sin(2θ) / g</text>
            </>
          )}
        </svg>
      )}

      {(type === 'arduino' || type === 'generic') && (
        <svg viewBox="0 0 340 175" className="w-full h-40">
          {/* Block Diagram: Input -> Controller -> Actuator */}
          <rect x="20" y="60" width="76" height="50" rx="10" fill="#ecfeff" stroke="#0891b2" strokeWidth="2" />
          <text x="58" y="83" fill="#0e7490" fontSize="11" fontWeight="bold" textAnchor="middle">الحساس / الدخل</text>
          <text x="58" y="99" fill="#475569" fontSize="9" textAnchor="middle">Sensor / ADC</text>

          <path
            d="M 96 85 L 126 85"
            stroke="#0284c7"
            strokeWidth="2.5"
            style={{ strokeDasharray: 40, animation: 'draw-stroke 0.6s ease-out forwards' }}
          />
          <polygon points="132,85 123,80 123,90" fill="#0284c7" />

          <rect x="132" y="52" width="84" height="66" rx="12" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.5" />
          <text x="174" y="82" fill="#1e3a8a" fontSize="11" fontWeight="bold" textAnchor="middle">المعالج الذكي</text>
          <text x="174" y="99" fill="#2563eb" fontSize="9" fontWeight="bold" textAnchor="middle">MCU / PID</text>

          <path
            d="M 216 85 L 246 85"
            stroke="#16a34a"
            strokeWidth="2.5"
            style={{ strokeDasharray: 40, animation: 'draw-stroke 0.6s 0.3s ease-out forwards' }}
          />
          <polygon points="252,85 243,80 243,90" fill="#16a34a" />

          <rect x="252" y="60" width="70" height="50" rx="10" fill="#f0fdf4" stroke="#16a34a" strokeWidth="2" />
          <text x="287" y="83" fill="#15803d" fontSize="11" fontWeight="bold" textAnchor="middle">المُشغّل</text>
          <text x="287" y="99" fill="#475569" fontSize="9" textAnchor="middle">PWM / Motor</text>

          {/* Feedback loop */}
          <path
            d="M 287 110 L 287 146 L 58 146 L 58 115"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="5 3"
            style={{ strokeDasharray: 400, animation: 'draw-stroke 1.1s 0.4s ease-out forwards' }}
          />
          <polygon points="58,110 53,119 63,119" fill="#f59e0b" />
          <text x="172" y="162" fill="#b45309" fontSize="10" fontWeight="bold" textAnchor="middle">حلقة التغذية الراجعة (Feedback Control)</text>
        </svg>
      )}
    </div>
  );
};

function detectDiagramType(title = '', laws: string[] = []): NonNullable<AnimatedWhiteboardScene['diagramType']> {
  const joined = `${title} ${laws.join(' ')}`.toLowerCase();
  if (joined.includes('أوم') || joined.includes('دائرة') || joined.includes('مقاوم') || joined.includes('v = i') || joined.includes('kvl') || joined.includes('kcl')) {
    return 'circuit';
  }
  if (joined.includes('عزم') || joined.includes('torque') || joined.includes('τ')) {
    return 'torque';
  }
  if (joined.includes('مقذوف') || joined.includes('projectile')) {
    return 'projectile';
  }
  if (joined.includes('نيوتن') || joined.includes('قوة') || joined.includes('m·a') || joined.includes('f =')) {
    return 'newton';
  }
  return 'arduino';
}

export const AnimatedWhiteboardPlayer: React.FC<AnimatedWhiteboardPlayerProps> = ({
  explainResult,
  customScenes,
  autoPlay = false,
  onAudioStateChange,
}) => {
  // Build animated scenes automatically from DoctorExplainResponse
  const scenes: AnimatedWhiteboardScene[] = useMemo(() => {
    if (customScenes && customScenes.length > 0) return customScenes;
    if (!explainResult) return [];

    const s = explainResult.structuredExplanation || {};
    const diagType = detectDiagramType(explainResult.title, s.laws || []);

    const built: AnimatedWhiteboardScene[] = [
      {
        id: 'step-1',
        stepNumber: 1,
        title: explainResult.title || 'موضوع الدرس',
        badge: '1. الفكرة الأساسية',
        markerColor: 'blue',
        lines: [
          explainResult.coreIdea || 'تحليل المسألة وفق قواعد هندسة الميكاترونكس.',
          ...(s.givenData?.slice(0, 3) || []),
        ],
        highlightBox: s.required?.[0] ? `المطلوب: ${s.required[0]}` : undefined,
        spokenScript: `الخطوة الأولى: ${explainResult.title}. ${explainResult.coreIdea}. ${(s.givenData || []).join('، ')}.`,
      },
      {
        id: 'step-2',
        stepNumber: 2,
        title: 'القوانين والمخطط الهندسي',
        badge: '2. الرسم والقانون',
        markerColor: 'emerald',
        lines: (s.symbolsExplanation || []).slice(0, 4).map((sym) => `${sym.symbol}: ${sym.meaning} (${sym.unit})`),
        formula: (s.laws || [])[0] || 'القانون الهندسي المعتمد',
        diagramType: diagType,
        spokenScript: `الخطوة الثانية: القوانين المستخدمة والرسم التوضيحي على السبورة. ${(s.laws || []).join('، ')}.`,
      },
      {
        id: 'step-3',
        stepNumber: 3,
        title: 'التعويض والحساب خطوة بخطوة',
        badge: '3. خطوات الحل',
        markerColor: 'amber',
        lines: [
          ...(s.substitution || []),
          ...(s.stepByStepCalculation || []),
        ],
        spokenScript: `الخطوة الثالثة: التعويض والحساب خطوة بخطوة. ${(s.substitution || []).join('، ')}. ${(s.stepByStepCalculation || []).join('، ')}.`,
      },
      {
        id: 'step-4',
        stepNumber: 4,
        title: 'النتيجة النهائية والتفسير الهندسي',
        badge: '4. الخلاصة والتطبيق',
        markerColor: 'rose',
        lines: [
          s.engineeringInterpretation || '',
          s.practicalApplication ? `التطبيق العملي: ${s.practicalApplication}` : '',
          s.summary ? `الخلاصة: ${s.summary}` : '',
        ].filter(Boolean),
        highlightBox: s.finalResult ? `النتيجة: ${s.finalResult} ${s.unit || ''}` : undefined,
        spokenScript: `النتيجة النهائية هي ${s.finalResult || ''} ${s.unit || ''}. ${s.engineeringInterpretation || ''} ${s.summary || ''}`,
      },
    ];

    return built;
  }, [explainResult, customScenes]);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [visibleLines, setVisibleLines] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [voiceMode, setVoiceMode] = useState<VoiceEngineMode>('browser');

  const currentScene = scenes[sceneIdx];

  // Reset when explainResult updates
  useEffect(() => {
    setSceneIdx(0);
    setVisibleLines(1);
    setIsPlaying(autoPlay);
    return () => {
      stopDoctorVoice();
    };
  }, [explainResult?.title]);

  // Progressive line-by-line handwriting animation on whiteboard
  useEffect(() => {
    if (!currentScene) return;
    setVisibleLines(1);
    const totalLines = currentScene.lines.length + (currentScene.formula ? 1 : 0) + (currentScene.highlightBox ? 1 : 0);

    const timer = window.setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= Math.max(totalLines, 1)) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, Math.round(900 / speed));

    return () => window.clearInterval(timer);
  }, [sceneIdx, currentScene?.id, speed]);

  // Notify parent of whiteboard audio state
  useEffect(() => {
    onAudioStateChange?.(isPlaying && !isMuted);
  }, [isPlaying, isMuted, onAudioStateChange]);

  // Synchronized Doctor Voice when playing scene
  useEffect(() => {
    if (!isPlaying || !currentScene) {
      stopDoctorVoice();
      return;
    }

    if (isMuted) {
      stopDoctorVoice();
      const autoNext = setTimeout(() => {
        if (sceneIdx < scenes.length - 1) {
          setSceneIdx((p) => p + 1);
        } else {
          setIsPlaying(false);
        }
      }, 4500 / speed);
      return () => clearTimeout(autoNext);
    }

    playDoctorVoice(currentScene.spokenScript, {
      speedMultiplier: speed,
      onStart: (mode) => setVoiceMode(mode),
      onEnd: () => {
        if (sceneIdx < scenes.length - 1) {
          setTimeout(() => {
            setSceneIdx((p) => p + 1);
          }, 700);
        } else {
          setIsPlaying(false);
        }
      },
    });

    return () => {
      stopDoctorVoice();
    };
  }, [isPlaying, sceneIdx, isMuted, speed]);

  if (!currentScene) return null;

  const markerStyles = {
    blue: 'border-blue-600 text-blue-900 bg-blue-50/70',
    emerald: 'border-emerald-600 text-emerald-900 bg-emerald-50/70',
    amber: 'border-amber-600 text-amber-950 bg-amber-50/70',
    rose: 'border-rose-600 text-rose-950 bg-rose-50/70',
  }[currentScene.markerColor];

  return (
    <div className="rounded-3xl border-4 border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 p-2 sm:p-3.5 shadow-xl space-y-2.5" dir="rtl">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-900 text-white text-xs">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-black">
            <PenTool className="w-4 h-4 text-amber-300" />
          </span>
          <div>
            <span className="font-black text-white block">السبورة البيضاء التفاعلية المتحركة</span>
            <span className="text-[10px] text-slate-300">
              {voiceMode === 'neural' ? 'صوت أستاذ استوديو عصبي' : 'صوت عربي مُحسّن بدون تقطيع'} • الخطوة {sceneIdx + 1} من {scenes.length}
            </span>
          </div>
        </div>

        {/* Timeline Step Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {scenes.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSceneIdx(i)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                i === sceneIdx
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : i < sceneIdx
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {sc.stepNumber}. {sc.badge.replace(/^\d+\.\s*/, '')}
            </button>
          ))}
        </div>
      </div>

      {/* Main White Marker Canvas */}
      <div className="whiteboard-grid-bg rounded-2xl border-2 border-slate-300 p-4 sm:p-6 min-h-[340px] flex flex-col justify-between gap-4 text-slate-900 shadow-inner">
        <div className="space-y-4">
          {/* Animated Writing Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-black">
                {currentScene.badge}
              </span>
              <h4 className="text-lg sm:text-xl font-black text-slate-900">
                {currentScene.title}
              </h4>
            </div>

            {isPlaying && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                <PenTool className="w-3.5 h-3.5 animate-bounce" />
                <span>يكتب الدكتور الآن...</span>
              </span>
            )}
          </div>

          <div className={`grid grid-cols-1 ${currentScene.diagramType ? 'lg:grid-cols-12' : ''} gap-4 items-start`}>
            {/* Written Notes Area */}
            <div className={`${currentScene.diagramType ? 'lg:col-span-7' : ''} space-y-2.5`}>
              {currentScene.lines.map((line, idx) => {
                const isShown = idx < visibleLines;
                if (!isShown) return null;
                return (
                  <div
                    key={`${currentScene.id}-line-${idx}`}
                    className={`p-3 rounded-xl border-r-4 text-xs sm:text-sm font-bold leading-relaxed animate-fade-in shadow-2xs ${markerStyles}`}
                  >
                    <span className="inline-block ml-1.5 font-mono text-blue-700">({idx + 1})</span>
                    {line}
                  </div>
                );
              })}

              {/* Animated Boxed Formula */}
              {currentScene.formula && visibleLines >= 2 && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-400 text-center space-y-1 animate-fade-in shadow-xs">
                  <span className="text-[11px] font-black text-amber-800 flex items-center justify-center gap-1">
                    <Scale className="w-3.5 h-3.5" />
                    <span>القانون الرياضي:</span>
                  </span>
                  <div className="font-mono text-lg sm:text-2xl font-black text-slate-900" dir="ltr">
                    {currentScene.formula}
                  </div>
                </div>
              )}

              {/* Final Boxed Highlight */}
              {currentScene.highlightBox && visibleLines >= Math.max(1, currentScene.lines.length) && (
                <div className="p-4 rounded-2xl bg-emerald-600 text-white font-black text-sm sm:text-base shadow-md flex items-center gap-2.5 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
                  <span>{currentScene.highlightBox}</span>
                </div>
              )}
            </div>

            {/* Synchronized Stroke-Drawn Diagram */}
            {currentScene.diagramType && (
              <div className="lg:col-span-5 animate-fade-in">
                <AnimatedBoardSvgDiagram type={currentScene.diagramType} stepKey={currentScene.id} />
              </div>
            )}
          </div>
        </div>

        {/* Whiteboard Marker Tray */}
        <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-bold">
          <div className="flex items-center gap-2">
            <span className="w-6 h-1.5 rounded-full bg-blue-600 inline-block" title="قلم أزرق" />
            <span className="w-6 h-1.5 rounded-full bg-rose-600 inline-block" title="قلم أحمر" />
            <span className="w-6 h-1.5 rounded-full bg-emerald-600 inline-block" title="قلم أخضر" />
            <span className="text-slate-600">سبورة أكاديمية الميكاترونكس اليمنية</span>
          </div>
          <span className="font-mono text-slate-500">YMA Interactive Board</span>
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-900 text-white text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSceneIdx((p) => Math.max(0, p - 1))}
            disabled={sceneIdx === 0}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 cursor-pointer"
            title="الخطوة السابقة"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 font-black flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{isPlaying ? 'إيقاف الشرح' : 'تشغيل السبورة بالصوت'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSceneIdx((p) => Math.min(scenes.length - 1, p + 1))}
            disabled={sceneIdx === scenes.length - 1}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-35 cursor-pointer"
            title="الخطوة التالية"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setVisibleLines(1);
              setIsPlaying(true);
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            title="إعادة كتابة المشهد"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer"
            title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>

        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
          {[0.85, 1, 1.25].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setSpeed(spd)}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                speed === spd ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
