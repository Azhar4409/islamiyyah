"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, Brain, Sparkles, Send, CheckCircle2, XCircle, Info } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

// IMPORT DATA DARI DATABASE 40 SOAL
import { TAJWID_DB, type TajwidQuestion } from "@/data/tajwid";

interface FeedbackState {
  type: "perfect" | "partial" | "wrong";
  msg: string;
  points: number;
}

const TOTAL_SOAL = 10;

// DAFTAR KEYWORD UNTUK HINT
const TAJWID_KEYWORDS = [
  "Ikhfa", "Izhar Halqi", "Iqlab", "Idgham Bigunnah", "Idgham Bilagunnah", 
  "Izhar Syafawi", "Ikhfa Syafawi", "Idgham Mimi", "Ghunnah", "Qalqalah", 
  "Mad Thabi'i", "Mad Wajib Muttasil", "Mad Jaiz Munfasil", "Mad Arid Lissukun",
  "Alif Lam Syamsiyah", "Alif Lam Qomariyah", "Lafdzul Jalalah"
];

export default function TebakTajwid() {
  const [mounted, setMounted] = useState(false);
  const [quizData, setQuizData] = useState<TajwidQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [gameState, setGameState] = useState<"playing" | "result">("playing");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  
  const sfxRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const generateQuiz = useCallback(() => {
    // Shuffle & Ambil 10 soal unik dari 40 soal
    const shuffled = [...TAJWID_DB].sort(() => Math.random() - 0.5);
    setQuizData(shuffled.slice(0, TOTAL_SOAL));
    setCurrentIdx(0);
    setTotalScore(0);
    setGameState("playing");
    setFeedback(null);
    setUserInput("");
  }, []);

  useEffect(() => {
    const trigger = requestAnimationFrame(() => {
      setMounted(true);
      generateQuiz();
    });
    if (typeof window !== "undefined") {
      AOS.init({ duration: 800 });
    }
    return () => cancelAnimationFrame(trigger);
  }, [generateQuiz]);

  const handleCheck = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (feedback || !userInput.trim() || quizData.length === 0) return;

    const currentQ = quizData[currentIdx];
    
    // 1. Normalisasi Input User & Kunci Jawaban
    const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
    const userWords = userInput.split(/[,/.]+/).map(w => normalize(w)).filter(Boolean);
    const correctAnswers = currentQ.answers.map(a => normalize(a));

    // 2. Pencocokan & Skor Desimal (Nilai Setengah/Proporsional)
    const matches = userWords.filter(word => 
      correctAnswers.some(ans => ans.includes(word) || word.includes(ans))
    );
    
    const uniqueMatches = Array.from(new Set(matches)).length;
    const totalNeeded = correctAnswers.length;

    let pointsGained = 0;
    let status: "perfect" | "partial" | "wrong" = "wrong";
    let message = "Belum tepat, teliti lagi!";

    if (uniqueMatches === totalNeeded) {
      pointsGained = 10;
      status = "perfect";
      message = "MUMTAZ! Semua tajwid terdeteksi.";
    } else if (uniqueMatches > 0) {
      // Nilai proporsional (Misal 9.3 atau 9.5)
      pointsGained = (uniqueMatches / totalNeeded) * 10;
      status = "partial";
      message = `Bagus! Ketemu ${uniqueMatches} dari ${totalNeeded} tajwid.`;
    }

    setFeedback({ type: status, msg: message, points: pointsGained });
    setTotalScore(prev => prev + pointsGained);

    if (sfxRef.current) {
      sfxRef.current.src = pointsGained > 0
        ? "https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" 
        : "https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3";
      sfxRef.current.play().catch(() => {});
    }

    setTimeout(() => {
      setFeedback(null);
      setUserInput("");
      if (currentIdx < quizData.length - 1) {
        setCurrentIdx(prev => prev + 1);
        inputRef.current?.focus();
      } else {
        setGameState("result");
      }
    }, 2800);
  };

  // Fungsi Tambahan Klik Hint
  const addHintToInput = (hint: string) => {
    if (feedback) return;
    setUserInput(prev => {
      const words = prev.split(/[, ]+/).filter(Boolean);
      if (words.includes(hint)) return prev;
      return prev ? `${prev}, ${hint}` : hint;
    });
    inputRef.current?.focus();
  };

  if (!mounted || quizData.length === 0) return <div className="min-h-screen bg-slate-950" />;
  const currentQ = quizData[currentIdx];

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 font-sans italic overflow-x-hidden selection:bg-emerald-500/30">
      <div className="max-w-2xl mx-auto py-12 lg:py-20">
        
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 transition-all mb-12 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Back to Lobby</span>
        </Link>

        {gameState === "playing" ? (
          <div key={currentIdx} className="bg-slate-900/40 border border-white/5 p-10 md:p-16 rounded-[4rem] backdrop-blur-3xl shadow-2xl relative" data-aos="zoom-in">
            
            {/* HUD HEADER - Simetris Style Veritas */}
            <div className="flex justify-between items-center mb-12 font-black italic">
              <div className="text-left">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Analyzer</p>
                <span className="text-3xl text-white tracking-tighter">
                  {currentIdx + 1}<span className="text-slate-600 text-sm">/{TOTAL_SOAL}</span>
                </span>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Total Score</p>
                <span className="text-3xl text-emerald-400 tracking-tighter">
                  {totalScore.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="space-y-8">
              <div className="flex items-center gap-4 text-emerald-400 mb-2 animate-pulse">
                <Brain size={24} />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Tajwid Analyzer v4.0</span>
              </div>
              
              {/* Question Area */}
              <div className="text-center py-6 bg-white/5 rounded-3xl border border-white/5 p-8 shadow-inner">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6 italic">{currentQ.surah}</p>
                <h1 className="text-3xl md:text-5xl font-arabic mb-8 text-white leading-loose text-center tracking-wide">
                  {currentQ.ayat}
                </h1>
                <div className="flex items-center justify-center gap-2 bg-emerald-500/5 py-3 px-6 rounded-2xl border border-emerald-500/10">
                  <Info size={14} className="text-emerald-500" />
                  <p className="text-slate-400 font-black italic text-[9px] uppercase tracking-widest leading-relaxed">
                    Identifikasi semua hukum tajwid di atas
                  </p>
                </div>
              </div>

              {/* Input & Clickable Hint Area */}
              <div className="space-y-6">
                <form onSubmit={handleCheck} className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    disabled={feedback !== null}
                    placeholder="Ghunnah, Ikhfa, Madd..."
                    className={`w-full bg-slate-950/60 border-2 p-6 rounded-3xl font-black italic uppercase tracking-widest text-xs outline-none transition-all placeholder:text-slate-800 ${
                      feedback?.type === "perfect" ? "border-emerald-500 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.2)]" :
                      feedback?.type === "partial" ? "border-yellow-500 text-yellow-400" :
                      feedback?.type === "wrong" ? "border-red-500 text-red-500 animate-shake" :
                      "border-white/5 focus:border-emerald-500/30"
                    }`}
                    autoFocus
                  />
                  <button type="submit" disabled={feedback !== null || !userInput.trim()} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-emerald-500 hover:scale-110 disabled:opacity-0 transition-all">
                    <Send size={20} />
                  </button>
                </form>

                {/* KEYWORD LIBRARY / HINT */}
                {!feedback && (
                  <div className="space-y-3" data-aos="fade-up">
                    <div className="flex items-center gap-2 opacity-40">
                      <Sparkles size={12} className="text-emerald-400" />
                      <p className="text-[8px] font-black uppercase tracking-[0.3em] text-white italic">Available Keywords (Click to add):</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TAJWID_KEYWORDS.map((hint) => (
                        <span 
                          key={hint} 
                          onClick={() => addHintToInput(hint)}
                          className="text-[7px] md:text-[8px] font-black uppercase tracking-widest bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-slate-500 hover:border-emerald-500/50 hover:text-emerald-400 cursor-pointer transition-all active:scale-90"
                        >
                          {hint}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Feedback Area */}
              <div className="h-24 flex flex-col items-center justify-center text-center gap-2">
                {feedback && (
                  <>
                    <div className={`flex items-center gap-2 font-black italic text-[11px] uppercase tracking-widest ${
                      feedback.type === "perfect" ? "text-emerald-400" : 
                      feedback.type === "partial" ? "text-yellow-400" : "text-red-500"
                    }`}>
                      {feedback.type === "perfect" ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      {feedback.msg} (+{feedback.points.toFixed(1)})
                    </div>
                    {feedback.type !== "perfect" && (
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest italic opacity-80 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                        Kunci: {quizData[currentIdx].answers.join(", ")}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-white/5 p-12 md:p-20 rounded-[4rem] backdrop-blur-3xl text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4 text-white italic text-center leading-none">Scan Complete</h2>
            <div className="mb-12 text-center">
                <p className="text-slate-500 text-[10px] uppercase tracking-widest mb-4 font-black italic">Total Analisis Score</p>
                <p className="text-emerald-400 text-8xl font-black tracking-tighter italic leading-none">{totalScore.toFixed(1)}</p>
            </div>
            
            <div className="flex flex-col gap-4 max-w-sm mx-auto">
              <button onClick={generateQuiz} className="bg-emerald-500 text-slate-950 py-6 px-12 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all">
                Mulai Sesi Baru <RotateCcw size={20} />
              </button>
              <Link href="/minigames" className="bg-white/5 border border-white/10 text-white py-6 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 hover:bg-white/10 transition-all">
                Cari Game Lain <Sparkles size={18} />
              </Link>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-20 text-center opacity-30">
        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-white italic">Veritas Creative Studio • Tajwid Engine v4.0</p>
      </div>
      <audio ref={sfxRef} preload="auto" />
    </main>
  );
}