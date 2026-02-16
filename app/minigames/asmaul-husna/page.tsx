"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, Sparkles, CheckCircle2, XCircle, Fingerprint } from "lucide-react";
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
  const [isClient, setIsClient] = useState(false);
  const [currentQuizData, setCurrentQuizData] = useState<AsmaulHusna[]>([]);
  const [arabicOptions, setArabicOptions] = useState<AsmaulHusna[]>([]);
  const [meanOptions, setMeanOptions] = useState<AsmaulHusna[]>([]);
  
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
  
  const correctSfxRef = useRef<HTMLAudioElement | null>(null);
  const winSfxRef = useRef<HTMLAudioElement | null>(null);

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

  useEffect(() => {
    const triggerClient = requestAnimationFrame(() => {
      setIsClient(true);
      initializeGame();
    });
    AOS.init({ duration: 800 });
    return () => cancelAnimationFrame(triggerClient);
  }, [initializeGame]);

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
    // Cek apakah sudah pernah dijawab dengan benar
    if (matchedPairs.some(p => p.arabicId === arabicId && p.isCorrect)) return;

    const isCorrect = arabicId === meanId;
    const start = getElementCenter(arabicRefs.current[arabicId]);
    const end = getElementCenter(meanRefs.current[meanId]);

    if (start && end) {
      const uniqueId = `line-${arabicId}-${meanId}-${Date.now()}`;
      const newLine = { id: uniqueId, x1: start.x, y1: start.y, x2: end.x, y2: end.y, isCorrect };

      setLines(prev => [...prev, newLine]);
      setMatchedPairs(prev => [...prev, { arabicId, meanId, isCorrect }]);
      setLastFeedback({ id: meanId, type: isCorrect ? "correct" : "wrong" });

      if (isCorrect && correctSfxRef.current) {
        correctSfxRef.current.currentTime = 0;
        correctSfxRef.current.play().catch(() => {});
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

  // LOGIC DRAG UNTUK ANDROID (TOUCH)
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !selectedArabic || !gameAreaRef.current) return;
    const touch = e.touches[0];
    const gameRect = gameAreaRef.current.getBoundingClientRect();
    const startPos = getElementCenter(arabicRefs.current[selectedArabic]);

    if (startPos) {
      setTempLine({
        x1: startPos.x, y1: startPos.y,
        x2: touch.clientX - gameRect.left, y2: touch.clientY - gameRect.top,
      });
    }
  };

  const handleDragEnd = (clientX: number, clientY: number) => {
    if (!isDragging || !selectedArabic) return;
    
    // Cari elemen di bawah jari/mouse saat dilepas
    const element = document.elementFromPoint(clientX, clientY);
    const meanId = element?.getAttribute("data-mean-id");

    if (meanId) {
      handleMatch(selectedArabic, parseInt(meanId));
    }

    setIsDragging(false);
    setSelectedArabic(null);
    setTempLine(null);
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
    <main 
      className="min-h-screen bg-[#050a0f] text-white p-4 md:p-6 select-none italic overflow-x-hidden"
      onMouseMove={(e) => {
        if (!isDragging || !selectedArabic || !gameAreaRef.current) return;
        const gameRect = gameAreaRef.current.getBoundingClientRect();
        const startPos = getElementCenter(arabicRefs.current[selectedArabic]);
        if (startPos) {
          setTempLine({
            x1: startPos.x, y1: startPos.y,
            x2: e.clientX - gameRect.left, y2: e.clientY - gameRect.top,
          });
        }
      }}
      onMouseUp={(e) => handleDragEnd(e.clientX, e.clientY)}
      onTouchMove={handleTouchMove}
      onTouchEnd={(e) => {
        const touch = e.changedTouches[0];
        handleDragEnd(touch.clientX, touch.clientY);
      }}
    >
      <audio ref={correctSfxRef} src="https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" preload="auto" />
      <audio ref={winSfxRef} src="https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3" preload="auto" />

      <div className="max-w-6xl mx-auto py-8 md:py-12">
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-[#10b981] mb-8 transition-all group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Back to Lobby</span>
        </Link>

        {gameState === "playing" ? (
          <div className="bg-[#0f110f] border border-white/5 p-6 md:p-12 rounded-[2.5rem] md:rounded-[3.5rem] relative shadow-2xl overflow-hidden" ref={gameAreaRef} data-aos="zoom-in">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3 text-[#10b981]">
                <Fingerprint size={20} className="animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Asmaul Husna Connect</span>
              </div>
              <div className="bg-white/5 px-4 py-2 rounded-full text-[10px] font-black uppercase text-[#10b981] tracking-widest italic border border-[#10b981]/20">
                {matchedPairs.filter(p => p.isCorrect).length} / {NUM_QUESTIONS}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 md:gap-20 relative z-10 touch-none">
              <div className="space-y-4">
                {arabicOptions.map((item) => (
                  <div key={`ar-${item.id}`} ref={el => { arabicRefs.current[item.id] = el; }}
                    onMouseDown={() => { if (!matchedPairs.some(p => p.arabicId === item.id && p.isCorrect)) { setSelectedArabic(item.id); setIsDragging(true); } }}
                    onTouchStart={() => { if (!matchedPairs.some(p => p.arabicId === item.id && p.isCorrect)) { setSelectedArabic(item.id); setIsDragging(true); } }}
                    className={`p-4 md:p-8 rounded-2xl border transition-all cursor-grab font-arabic text-3xl md:text-5xl text-center flex items-center justify-center min-h-[80px] md:min-h-[120px] ${
                      matchedPairs.some(p => p.arabicId === item.id && p.isCorrect) 
                      ? "bg-[#10b981]/10 border-[#10b981]/50 text-[#10b981]" 
                      : selectedArabic === item.id ? "bg-[#10b981] text-black scale-105 shadow-xl border-[#10b981]" : "bg-white/5 border-white/5 hover:border-white/10"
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
                    <div 
                      key={`me-${item.id}`} 
                      ref={el => { meanRefs.current[item.id] = el; }}
                      data-mean-id={item.id}
                      className={`p-4 md:p-8 rounded-2xl border transition-all text-xs md:text-lg font-black flex items-center justify-between min-h-[80px] md:min-h-[120px] uppercase tracking-widest italic ${
                        isCorrected 
                        ? "bg-[#10b981]/10 border-[#10b981]/50 text-[#10b981]" 
                        : isFeedback && lastFeedback?.type === "wrong"
                          ? "bg-red-500/20 border-red-500/50 text-red-500 animate-shake"
                          : isFeedback && lastFeedback?.type === "correct"
                            ? "bg-[#10b981]/20 border-[#10b981]/50 text-[#10b981]"
                            : "bg-white/5 border-white/5 text-slate-500"
                      }`}
                    >
                      <span className="pointer-events-none">{item.mean}</span>
                      {isCorrected && <CheckCircle2 size={18} className="text-[#10b981] shrink-0" />}
                      {isFeedback && lastFeedback?.type === "wrong" && <XCircle size={18} className="text-red-500 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SVG Layer */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {lines.map((line) => (
                <line key={line.id} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} 
                  stroke={line.isCorrect ? "#10b981" : "#ef4444"} strokeWidth="4" strokeLinecap="round" opacity={line.isCorrect ? 1 : 0.5} />
              ))}
              {tempLine && <line {...tempLine} stroke="#10b981" strokeWidth="3" strokeDasharray="8,8" strokeLinecap="round" className="animate-pulse" />}
            </svg>
          </div>
        ) : (
          <div className="bg-[#0f110f] border border-white/5 p-16 md:p-24 rounded-[3rem] md:rounded-[5rem] text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={100} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-4xl md:text-6xl font-black italic uppercase mb-12 text-white tracking-tighter">Mumtaz!</h2>
            <button onClick={initializeGame} className="bg-[#10b981] text-black px-12 py-6 rounded-3xl font-black uppercase tracking-[0.2em] flex items-center gap-3 mx-auto shadow-lg hover:scale-105 transition-all active:scale-95 italic">
              Main Lagi <RotateCcw size={22} />
            </button>
          </div>
        )}
      </div>
      
      <div className="text-center opacity-20 mt-10">
        <p className="text-[8px] font-black uppercase tracking-[0.5em]">Veritas Creative Studio • Asmaul Husna Engine v2.0</p>
      </div>
    </main>
  );
}