"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, LayoutGrid, Move, CheckCircle2, XCircle } from "lucide-react";
import { 
  DndContext, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors, 
  DragEndEvent,
  TouchSensor,
} from "@dnd-kit/core";
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  horizontalListSortingStrategy, 
  useSortable 
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import AOS from "aos";
import "aos/dist/aos.css";

// IMPORT DATA
import { SUSUN_AYAT_DB } from "@/data/susun-ayat";

// KOMPONEN ITEM (SORTABLE)
function SortableItem({ id }: { id: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    // Akal-akalan biar smooth pas drop: transisi 350ms dengan cubic-bezier
    transition: transition || 'transform 350ms cubic-bezier(0.18, 0.67, 0.6, 1.22)',
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`px-6 py-4 bg-slate-900/80 border-2 ${
        isDragging 
          ? "border-emerald-500 shadow-[0_20px_50px_rgba(16,185,129,0.4)] scale-110" 
          : "border-white/10 hover:border-white/20"
      } rounded-[2rem] cursor-grab active:cursor-grabbing text-2xl md:text-3xl font-arabic text-white backdrop-blur-md touch-none select-none`}
    >
      {id}
    </div>
  );
}

export default function SusunAyat() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [gameState, setGameState] = useState<"playing" | "result">("playing");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<string[]>(() => SUSUN_AYAT_DB[0].scrambledOrder);

  const sfxRef = useRef<HTMLAudioElement | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.indexOf(active.id as string);
        const newIndex = prev.indexOf(over.id as string);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const checkAnswer = () => {
    if (feedback) return;
    
    const currentSoal = SUSUN_AYAT_DB[currentIdx];
    const isCorrect = JSON.stringify(items) === JSON.stringify(currentSoal.correctOrder);

    if (isCorrect) {
      setScore(prev => prev + 10);
      setFeedback("correct");
      playSFX("correct");
    } else {
      setFeedback("wrong");
      playSFX("wrong");
    }

    setTimeout(() => {
      setFeedback(null);
      const nextIdx = currentIdx + 1;
      if (nextIdx < SUSUN_AYAT_DB.length) {
        setCurrentIdx(nextIdx);
        setItems(SUSUN_AYAT_DB[nextIdx].scrambledOrder);
      } else {
        setGameState("result");
      }
    }, 1500);
  };

  const resetGame = () => {
    setScore(0);
    setCurrentIdx(0);
    setGameState("playing");
    setFeedback(null);
    setItems(SUSUN_AYAT_DB[0].scrambledOrder);
  };

  const currentSoal = SUSUN_AYAT_DB[currentIdx];

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 overflow-x-hidden selection:bg-emerald-500/30">
      <div className="max-w-4xl mx-auto py-12 lg:py-20">
        
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 transition-all mb-12 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest italic text-white">Lobby</span>
        </Link>

        {gameState === "playing" ? (
          <div key={currentIdx} className="bg-slate-900/40 border border-white/5 p-10 md:p-16 rounded-[4rem] backdrop-blur-3xl shadow-2xl text-center relative" data-aos="zoom-in">
            <div className="flex justify-between items-center mb-16 font-black italic">
              <div className="text-left">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Soal</p>
                <span className="text-3xl text-white tracking-tighter">
                  {currentIdx + 1}<span className="text-slate-600 text-sm">/{SUSUN_AYAT_DB.length}</span>
                </span>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Score</p>
                <span className="text-3xl text-emerald-400 tracking-tighter">{score}</span>
              </div>
            </div>

            <div className="mb-12 space-y-4">
              <div className="flex items-center justify-center gap-3 text-emerald-400 font-black italic text-xs uppercase tracking-[0.4em]">
                <Move size={20} className="animate-pulse" />
                <span>Susun Ayatnya</span>
              </div>
              <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white">
                {currentSoal.surah} : {currentSoal.ayat}
              </h3>
            </div>

            <div className="mb-16 p-8 bg-slate-950/40 rounded-[3rem] border border-white/5 min-h-[180px] flex items-center justify-center">
              <DndContext 
                sensors={sensors} 
                collisionDetection={closestCorners} 
                onDragEnd={handleDragEnd}
              >
                <div className="flex flex-wrap flex-row-reverse justify-center gap-6">
                  <SortableContext items={items} strategy={horizontalListSortingStrategy}>
                    {items.map((word) => (
                      <SortableItem key={word} id={word} />
                    ))}
                  </SortableContext>
                </div>
              </DndContext>
            </div>

            <button
              onClick={checkAnswer}
              disabled={!!feedback}
              className={`w-full py-7 rounded-[2.5rem] font-black uppercase tracking-[0.2em] italic text-sm transition-all active:scale-95 ${
                feedback === "correct" ? "bg-emerald-500 text-slate-950" : 
                feedback === "wrong" ? "bg-red-500 text-white" : 
                "bg-emerald-500 text-slate-950 hover:shadow-[0_20px_50px_rgba(16,185,129,0.3)]"
              }`}
            >
              {feedback === "correct" ? "MENYALA KING!" : feedback === "wrong" ? "SALAH! SKIP..." : "Verifikasi"}
            </button>

            {feedback && (
              <div className={`mt-8 font-black italic text-[10px] uppercase tracking-[0.3em] animate-bounce flex items-center justify-center gap-2 ${feedback === 'correct' ? 'text-emerald-400' : 'text-red-400'}`}>
                {feedback === 'correct' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {feedback === 'correct' ? 'MUMTAZ!' : 'SKIP KE SOAL BERIKUTNYA'}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-white/5 p-12 md:p-20 rounded-[4rem] backdrop-blur-3xl text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-2 italic">MUMTAZ!</h2>
            <div className="mb-12 font-black italic">
                <p className="text-slate-500 text-[10px] uppercase mb-2 tracking-widest">Skor Akhir Lo</p>
                <p className="text-emerald-400 text-8xl tracking-tighter">{score}</p>
            </div>
            <div className="flex flex-col gap-4">
              <button onClick={resetGame} className="bg-emerald-500 text-slate-950 py-6 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 active:scale-95 transition-all">
                Main Lagi <RotateCcw size={20} />
              </button>
              <Link href="/minigames" className="bg-white/5 border border-white/10 text-white py-6 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3">
                Back to Lobby <LayoutGrid size={20} />
              </Link>
            </div>
          </div>
        )}
        <audio ref={sfxRef} preload="auto" />
      </div>
    </main>
  );
}