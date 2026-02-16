"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, Sparkles, CheckCircle2, XCircle } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";
import { ASMAUL_HUSNA_DB, type AsmaulHusna } from "@/data/asmaul-husna";

interface MatchedPair {
  arabicId: number;
  meanId: number;
  isCorrect: boolean;
}

interface LineCoords {
  id: string; 
  x1: number; y1: number; x2: number; y2: number;
  isCorrect: boolean;
}

const NUM_QUESTIONS = 5;

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

export default function AsmaulHusnaGame() {
  const [initialData] = useState(() => {
    const shuffled = shuffleArray([...ASMAUL_HUSNA_DB]);
    const selected = shuffled.slice(0, NUM_QUESTIONS);
    return {
      quiz: selected,
      arabic: shuffleArray([...selected]),
      mean: shuffleArray([...selected])
    };
  });

  const [isClient, setIsClient] = useState(false);
  const [currentQuizData, setCurrentQuizData] = useState<AsmaulHusna[]>(initialData.quiz);
  const [arabicOptions, setArabicOptions] = useState<AsmaulHusna[]>(initialData.arabic);
  const [meanOptions, setMeanOptions] = useState<AsmaulHusna[]>(initialData.mean);
  
  const [gameState, setGameState] = useState<"playing" | "result">("playing");
  const [selectedArabic, setSelectedArabic] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<MatchedPair[]>([]);
  const [lines, setLines] = useState<LineCoords[]>([]);
  const [tempLine, setTempLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<{ id: number; type: "correct" | "wrong" } | null>(null);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const arabicRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const meanRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  
  // Audio Refs
  const correctSfxRef = useRef<HTMLAudioElement | null>(null);
  const winSfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const triggerClient = requestAnimationFrame(() => setIsClient(true));
    AOS.init({ duration: 800 });
    return () => cancelAnimationFrame(triggerClient);
  }, []);

  const initializeGame = useCallback(() => {
    const shuffled = shuffleArray([...ASMAUL_HUSNA_DB]);
    const selected = shuffled.slice(0, NUM_QUESTIONS);
    setCurrentQuizData(selected);
    setArabicOptions(shuffleArray([...selected]));
    setMeanOptions(shuffleArray([...selected]));
    setMatchedPairs([]);
    setLines([]);
    setGameState("playing");
    setLastFeedback(null);
  }, []);

  const getElementCenter = useCallback((element: HTMLDivElement | null) => {
    if (!element || !gameAreaRef.current) return null;
    const rect = element.getBoundingClientRect();
    const gameRect = gameAreaRef.current.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - gameRect.left,
      y: rect.top + rect.height / 2 - gameRect.top,
    };
  }, []);

  const handleMatch = (arabicId: number, meanId: number) => {
    const isCorrect = arabicId === meanId;
    const start = getElementCenter(arabicRefs.current[arabicId]);
    const end = getElementCenter(meanRefs.current[meanId]);

    if (start && end) {
      const uniqueId = `line-${arabicId}-${meanId}-${lines.length}`;
      const newLine = { id: uniqueId, x1: start.x, y1: start.y, x2: end.x, y2: end.y, isCorrect };

      setLines(prev => [...prev, newLine]);
      setMatchedPairs(prev => [...prev, { arabicId, meanId, isCorrect }]);
      setLastFeedback({ id: meanId, type: isCorrect ? "correct" : "wrong" });

      // Logic SFX: Kalau Bener bunyi, kalau Salah skip
      if (isCorrect) {
        if (correctSfxRef.current) {
          correctSfxRef.current.currentTime = 0;
          correctSfxRef.current.play().catch(() => {});
        }
      }

      if (!isCorrect) {
        setTimeout(() => {
          setLines(prev => prev.filter(l => l.id !== uniqueId));
          setMatchedPairs(prev => prev.filter(p => !(p.arabicId === arabicId && p.meanId === meanId)));
          setLastFeedback(null);
        }, 1000);
      } else {
        setTimeout(() => setLastFeedback(null), 1000);
      }
    }
  };

  useEffect(() => {
    const correctCount = matchedPairs.filter(p => p.isCorrect).length;
    if (correctCount === NUM_QUESTIONS && isClient) {
      setTimeout(() => {
        setGameState("result");
        if (winSfxRef.current) winSfxRef.current.play().catch(() => {});
      }, 1200);
    }
  }, [matchedPairs, isClient]);

  if (!isClient) return <div className="min-h-screen bg-[#050a0f]" />;

  return (
    <main className="min-h-screen bg-[#050a0f] text-white p-6 select-none italic"
      onMouseMove={(e) => {
        if (!isDragging || !selectedArabic) return;
        const startPos = getElementCenter(arabicRefs.current[selectedArabic]);
        if (!startPos || !gameAreaRef.current) return;
        const gameRect = gameAreaRef.current.getBoundingClientRect();
        setTempLine({
          x1: startPos.x, y1: startPos.y,
          x2: e.clientX - gameRect.left, y2: e.clientY - gameRect.top,
        });
      }}
      onMouseUp={() => { setIsDragging(false); setSelectedArabic(null); setTempLine(null); }}
    >
      {/* Hidden Audio Assets */}
      <audio ref={correctSfxRef} src="https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" preload="auto" />
      <audio ref={winSfxRef} src="https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3" preload="auto" />

      <div className="max-w-6xl mx-auto py-12">
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-[#10b981] mb-10 transition-all">
          <ArrowLeft size={18} />
          <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Back</span>
        </Link>

        {gameState === "playing" ? (
          <div className="bg-[#0f110f] border border-white/5 p-10 rounded-[3.5rem] relative shadow-2xl" ref={gameAreaRef} data-aos="zoom-in">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3 text-[#10b981]">
                <Sparkles size={20} className="animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Asmaul Husna Match</span>
              </div>
              <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest italic">
                {matchedPairs.filter(p => p.isCorrect).length} / {NUM_QUESTIONS} Done
              </div>
            </div>

            <div className="grid grid-cols-2 gap-16 relative z-10">
              <div className="space-y-4">
                {arabicOptions.map((item) => (
                  <div key={`ar-${item.id}`} ref={el => { arabicRefs.current[item.id] = el; }}
                    onMouseDown={() => {
                      if (matchedPairs.some(p => p.arabicId === item.id && p.isCorrect)) return;
                      setSelectedArabic(item.id); setIsDragging(true);
                    }}
                    className={`p-6 rounded-2xl border transition-all cursor-grab font-arabic text-4xl text-right ${
                      matchedPairs.some(p => p.arabicId === item.id && p.isCorrect) 
                      ? "bg-[#10b981]/10 border-[#10b981]/50 text-[#10b981]" 
                      : selectedArabic === item.id ? "bg-[#10b981] text-black scale-105 shadow-xl" : "bg-white/5 border-white/5 hover:border-white/10"
                    }`}
                  >
                    {item.arabic}
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                {meanOptions.map((item) => {
                  const isCorrected = matchedPairs.some(p => p.meanId === item.id && p.isCorrect);
                  const isFeedback = lastFeedback?.id === item.id;
                  
                  return (
                    <div key={`me-${item.id}`} ref={el => { meanRefs.current[item.id] = el; }}
                      onMouseUp={() => isDragging && selectedArabic && handleMatch(selectedArabic, item.id)}
                      className={`p-6 rounded-2xl border transition-all cursor-pointer text-lg font-bold flex items-center justify-between ${
                        isCorrected 
                        ? "bg-[#10b981]/10 border-[#10b981]/50 text-[#10b981]" 
                        : isFeedback && lastFeedback?.type === "wrong"
                          ? "bg-red-500/20 border-red-500/50 text-red-500"
                          : isFeedback && lastFeedback?.type === "correct"
                            ? "bg-[#10b981]/20 border-[#10b981]/50 text-[#10b981]"
                            : "bg-white/5 border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      {item.mean}
                      {isCorrected && <CheckCircle2 size={18} className="text-[#10b981]" />}
                      {isFeedback && lastFeedback?.type === "wrong" && <XCircle size={18} className="text-red-500" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {lines.map((line) => (
                <line key={line.id} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} 
                  stroke={line.isCorrect ? "#10b981" : "#ef4444"} strokeWidth="3" />
              ))}
              {tempLine && <line {...tempLine} stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />}
            </svg>
          </div>
        ) : (
          <div className="bg-[#0f110f] border border-white/5 p-20 rounded-[4rem] text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-5xl font-black italic uppercase mb-12 text-white">Mumtaz!</h2>
            <button onClick={initializeGame} className="bg-[#10b981] text-black px-12 py-5 rounded-3xl font-black uppercase tracking-widest flex items-center gap-3 mx-auto shadow-lg hover:bg-[#0da673] transition-all">
              Main Lagi <RotateCcw size={20} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}