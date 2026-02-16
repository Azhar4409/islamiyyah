"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, XCircle, Volume2, Sparkles, Loader2, Trophy, LayoutGrid, CheckCircle2 } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

interface Surah {
  id: number;
  name: string;
  audioAyahId: number;
}

const JUZ_30_LIST: Surah[] = [
  { id: 78, name: "An-Naba", audioAyahId: 5673 }, { id: 79, name: "An-Nazi'at", audioAyahId: 5713 },
  { id: 80, name: "Abasa", audioAyahId: 5759 }, { id: 87, name: "Al-A'la", audioAyahId: 5949 },
  { id: 91, name: "Ash-Shams", audioAyahId: 6044 }, { id: 93, name: "Ad-Duha", audioAyahId: 6080 },
  { id: 94, name: "Al-Inshirah", audioAyahId: 6091 }, { id: 95, name: "At-Tin", audioAyahId: 6099 },
  { id: 101, name: "Al-Qari'ah", audioAyahId: 6158 }, { id: 102, name: "At-Takathur", audioAyahId: 6169 },
  { id: 103, name: "Al-Asr", audioAyahId: 6177 }, { id: 104, name: "Al-Humazah", audioAyahId: 6180 },
  { id: 105, name: "Al-Fil", audioAyahId: 6189 }, { id: 106, name: "Quraish", audioAyahId: 6194 },
  { id: 107, name: "Al-Ma'un", audioAyahId: 6198 }, { id: 108, name: "Al-Kautsar", audioAyahId: 6205 },
  { id: 112, name: "Al-Ikhlas", audioAyahId: 6222 }, { id: 113, name: "Al-Falaq", audioAyahId: 6226 },
  { id: 114, name: "An-Nas", audioAyahId: 6231 }
];

export default function TebakSurah() {
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [gameState, setGameState] = useState<"playing" | "result">("playing");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [quizData, setQuizData] = useState<{ correct: Surah; options: Surah[]; qId: number } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sfxRef = useRef<HTMLAudioElement | null>(null);
  const TOTAL_QUESTIONS = 10;

  const generateQuestion = useCallback(() => {
    setIsLoading(true);
    const correct = JUZ_30_LIST[Math.floor(Math.random() * JUZ_30_LIST.length)];
    const filtered = JUZ_30_LIST.filter(s => s.id !== correct.id);
    const wrong = [...filtered].sort(() => Math.random() - 0.5).slice(0, 3);
    const shuffledOptions = [...wrong, correct].sort(() => Math.random() - 0.5);

    setQuizData({ correct, options: shuffledOptions, qId: Date.now() });
    setMessage("");
    setTimeout(() => setIsLoading(false), 600);
  }, []);

  useEffect(() => {
    AOS.init({ duration: 800 });
    generateQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playSFX = (type: "correct" | "wrong") => {
    if (sfxRef.current) {
      sfxRef.current.src = type === "correct" 
        ? "https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" // Ting!
        : "https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3"; // Tetot!
      sfxRef.current.load();
      sfxRef.current.play().catch(() => {});
    }
  };

  const handleAnswer = (id: number) => {
    if (!quizData || isLoading) return;

    if (id === quizData.correct.id) {
      setScore(prev => prev + 10);
      setMessage("MENYALA KING! 🔥");
      playSFX("correct");
    } else {
      setMessage(`SALAH! ITU TADI ${quizData.correct.name.toUpperCase()}`);
      playSFX("wrong");
    }

    setTimeout(() => {
      if (currentQuestion < TOTAL_QUESTIONS) {
        setCurrentQuestion(prev => prev + 1);
        generateQuestion();
      } else {
        setGameState("result");
      }
    }, 1200);
  };

  const resetGame = () => {
    setScore(0);
    setCurrentQuestion(1);
    setGameState("playing");
    generateQuestion();
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans p-6 overflow-x-hidden selection:bg-emerald-500/30">
      <div className="max-w-2xl mx-auto py-12 lg:py-20">
        
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 transition-all mb-12 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest italic">Lobby</span>
        </Link>

        {gameState === "playing" && quizData ? (
          <div key={quizData.qId} className="bg-slate-900/40 border border-white/5 p-10 md:p-16 rounded-[4rem] backdrop-blur-3xl text-center shadow-2xl relative" data-aos="zoom-in">
            <div className="flex justify-between items-center mb-16">
              <div className="text-left font-black italic">
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Soal</p>
                  <span className="text-3xl text-white tracking-tighter">{currentQuestion}<span className="text-slate-600 text-sm">/{TOTAL_QUESTIONS}</span></span>
              </div>
              <div className="text-right font-black italic">
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Score</p>
                  <span className="text-3xl text-emerald-400 tracking-tighter">{score}</span>
              </div>
            </div>

            <div className="space-y-12">
              <button 
                disabled={isLoading}
                onClick={() => audioRef.current?.play()}
                className="w-32 h-32 bg-emerald-500 rounded-[3rem] flex items-center justify-center mx-auto shadow-[0_20px_50px_rgba(16,185,129,0.3)] hover:scale-110 active:scale-95 transition-all group disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={56} className="animate-spin text-slate-950" /> : <Volume2 size={56} className="text-slate-950 group-hover:animate-pulse" />}
              </button>
              
              <div className="space-y-3">
                <h2 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter text-white">Tebak Surahnya</h2>
                <p className="text-slate-500 text-[10px] italic tracking-widest uppercase opacity-60">Dengarkan Audio Ayatnya</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quizData.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleAnswer(opt.id)}
                    className="bg-slate-950/60 border border-white/5 py-6 rounded-[2rem] font-black italic uppercase tracking-widest text-[11px] text-white hover:bg-emerald-500 hover:text-slate-950 transition-all duration-500 active:scale-95"
                  >
                    {opt.name}
                  </button>
                ))}
              </div>
            </div>

            {message && (
              <div className={`mt-10 font-black italic uppercase text-[10px] tracking-[0.4em] animate-pulse ${message.includes('SALAH') ? 'text-red-400' : 'text-emerald-400'}`}>
                {message}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-white/5 p-12 md:p-20 rounded-[4rem] backdrop-blur-3xl text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2">Game Selesai!</h2>
            <div className="mb-12">
                <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest mb-2">Skor Akhir Lo</p>
                <p className="text-emerald-400 text-8xl font-black italic tracking-tighter">{score}</p>
            </div>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={resetGame}
                className="bg-emerald-500 text-slate-950 py-6 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 hover:shadow-[0_20px_40px_rgba(16,185,129,0.3)] transition-all active:scale-95"
              >
                Main Lagi <RotateCcw size={20} />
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

        {/* --- ENGINE AUDIO & SFX --- */}
        <audio ref={sfxRef} preload="auto" />
        {quizData && gameState === "playing" && (
          <audio 
            key={`audio-fixed-${quizData.qId}`} 
            ref={audioRef} 
            src={`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${quizData.correct.audioAyahId}.mp3`} 
            preload="auto"
          />
        )}
      </div>
    </main>
  );
}