"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, LayoutGrid, HelpCircle } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

// 1. IMPORT DATABASE SOAL
import { SIRAH_DATABASE, Question } from "@/data/sirah";

export default function KuisSirah() {
  const [score, setScore] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [gameState, setGameState] = useState<"playing" | "result">("playing");
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  // 2. LOGIKA AMBIL 10 ACAK DARI 50
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>(() => 
    [...SIRAH_DATABASE]
      .sort(() => Math.random() - 0.5)
      .slice(0, 10)
  );

  const sfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    AOS.init({ duration: 800 });
  }, []);

  const playSFX = (type: "correct" | "wrong") => {
    if (sfxRef.current) {
      sfxRef.current.src = type === "correct" 
        ? "https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" 
        : "https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3";
      sfxRef.current.load();
      sfxRef.current.play().catch(() => {});
    }
  };

  const handleAnswer = (option: string) => {
    if (selectedAnswer || gameState === "result") return;

    setSelectedAnswer(option);
    const correct = option === shuffledQuestions[currentIdx].answer;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 10); // 10 soal x 10 poin = 100
      playSFX("correct");
    } else {
      playSFX("wrong");
    }

    setTimeout(() => {
      if (currentIdx < shuffledQuestions.length - 1) {
        setCurrentIdx(prev => prev + 1);
        setSelectedAnswer(null);
        setIsCorrect(null);
      } else {
        setGameState("result");
      }
    }, 1500);
  };

  const resetGame = () => {
    setScore(0);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setGameState("playing");
    // Shuffle ulang dan ambil 10 baru pas reset
    setShuffledQuestions([...SIRAH_DATABASE].sort(() => Math.random() - 0.5).slice(0, 10));
  };

  if (shuffledQuestions.length === 0) return null;

  const currentQ = shuffledQuestions[currentIdx];

  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans p-6 overflow-x-hidden selection:bg-emerald-500/30">
      <div className="max-w-2xl mx-auto py-12 lg:py-20">
        
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 transition-all mb-12 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest italic text-white">Back to Lobby</span>
        </Link>

        {gameState === "playing" ? (
          <div key={currentIdx} className="bg-slate-900/40 border border-white/5 p-10 md:p-16 rounded-[4rem] backdrop-blur-3xl shadow-2xl relative" data-aos="zoom-in">
            <div className="flex justify-between items-center mb-12 font-black italic">
              <div className="text-left">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Soal</p>
                <span className="text-3xl text-white tracking-tighter">{currentIdx + 1}<span className="text-slate-600 text-sm">/{shuffledQuestions.length}</span></span>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Skor</p>
                <span className="text-3xl text-emerald-400 tracking-tighter">{score}</span>
              </div>
            </div>

            <div className="space-y-10">
              <div className="flex items-center gap-4 text-emerald-400 mb-4 animate-pulse">
                <HelpCircle size={24} />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sirah Engine v3.0</span>
              </div>
              
              <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-white leading-tight">
                {currentQ.question}
              </h2>

              <div className="grid grid-cols-1 gap-4 pt-6">
                {currentQ.options.map((option, idx) => {
                  const isThisSelected = selectedAnswer === option;
                  const isThisCorrect = option === currentQ.answer;
                  
                  let btnStyle = "bg-slate-950/60 border-white/5 text-white hover:border-emerald-500/30";
                  if (selectedAnswer) {
                    if (isThisCorrect) btnStyle = "bg-emerald-500 text-slate-950 border-emerald-500";
                    else if (isThisSelected) btnStyle = "bg-red-500 text-white border-red-500";
                    else btnStyle = "bg-slate-950/20 border-white/5 opacity-50";
                  }

                  return (
                    <button
                      key={idx}
                      disabled={!!selectedAnswer}
                      onClick={() => handleAnswer(option)}
                      className={`group relative overflow-hidden text-left px-8 py-6 rounded-[2rem] border font-black italic uppercase tracking-widest text-[11px] transition-all duration-300 ${btnStyle} ${!selectedAnswer && 'active:scale-95 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)]'}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-white/5 p-12 md:p-20 rounded-[4rem] backdrop-blur-3xl text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2 italic">Sirah Nabawiyah</h2>
            <div className="mb-12 font-black italic">
                <p className="text-slate-500 text-[10px] uppercase tracking-widest mb-2">Total Skor Lo</p>
                <p className="text-emerald-400 text-8xl tracking-tighter">{score}</p>
            </div>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={resetGame}
                className="bg-emerald-500 text-slate-950 py-6 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 hover:shadow-[0_20px_40px_rgba(16,185,129,0.3)] transition-all active:scale-95"
              >
                Ulangi Kuis <RotateCcw size={20} />
              </button>
              <Link 
                href="/minigames"
                className="bg-white/5 border border-white/10 text-white py-6 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 hover:bg-white/10 transition-all"
              >
                Cari Game Lain <LayoutGrid size={20} />
              </Link>
            </div>
          </div>
        )}

        <audio ref={sfxRef} preload="auto" />
      </div>

      <div className="mt-20 text-center opacity-30">
          <p className="text-[9px] font-black uppercase tracking-[0.5em] italic text-white italic">Veritas Creative Studio • Sirah Quiz Engine</p>
      </div>
    </main>
  );
}