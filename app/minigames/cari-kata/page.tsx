"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, Search, Fingerprint } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

// IMPORT DATA SURAH
import { SEMUA_SURAH } from "@/data/cari-kata";

interface Coordinate { r: number; c: number; }

export default function CariKata() {
  const [mounted, setMounted] = useState(false);
  const [grid, setGrid] = useState<string[][]>([]);
  const [targetWords, setTargetWords] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundCells, setFoundCells] = useState<Coordinate[]>([]);
  const [startCell, setStartCell] = useState<Coordinate | null>(null);
  const [currentCell, setCurrentCell] = useState<Coordinate | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [gameState, setGameState] = useState<"playing" | "result">("playing");

  const sfxRef = useRef<HTMLAudioElement | null>(null);
  const GRID_SIZE = 12;

  const generateNewGame = useCallback(() => {
    const selectedWords = [...SEMUA_SURAH]
      .sort(() => Math.random() - 0.5)
      .slice(0, 8)
      .map(w => w.toUpperCase());

    const newGrid: string[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(""));
    const directions = [
      { r: 0, c: 1 }, { r: 1, c: 0 }, { r: 1, c: 1 }, 
      { r: 0, c: -1 }, { r: -1, c: 0 }
    ];

    selectedWords.forEach(word => {
      let placed = false;
      let attempts = 0;
      while (!placed && attempts < 150) {
        const dir = directions[Math.floor(Math.random() * directions.length)];
        const r = Math.floor(Math.random() * GRID_SIZE);
        const c = Math.floor(Math.random() * GRID_SIZE);
        const endR = r + dir.r * (word.length - 1);
        const endC = c + dir.c * (word.length - 1);

        if (endR >= 0 && endR < GRID_SIZE && endC >= 0 && endC < GRID_SIZE) {
          let canPlace = true;
          for (let i = 0; i < word.length; i++) {
            const char = newGrid[r + dir.r * i][c + dir.c * i];
            if (char !== "" && char !== word[i]) { canPlace = false; break; }
          }
          if (canPlace) {
            for (let i = 0; i < word.length; i++) {
              newGrid[r + dir.r * i][c + dir.c * i] = word[i];
            }
            placed = true;
          }
        }
        attempts++;
      }
    });

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (newGrid[r][c] === "") {
          newGrid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
        }
      }
    }
    setGrid(newGrid);
    setTargetWords(selectedWords);
    setFoundWords([]);
    setFoundCells([]);
    setGameState("playing");
  }, []);

  useEffect(() => {
    const triggerClient = requestAnimationFrame(() => {
      setMounted(true);
      generateNewGame();
    });
    AOS.init({ duration: 800 });
    return () => cancelAnimationFrame(triggerClient);
  }, [generateNewGame]);

  const getLineCells = (start: Coordinate | null, end: Coordinate | null): Coordinate[] => {
    if (!start || !end) return [];
    const dr = end.r - start.r;
    const dc = end.c - start.c;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    if (steps === 0) return [start];
    const rStep = dr / steps;
    const cStep = dc / steps;
    if (Math.abs(rStep) > 1 || Math.abs(cStep) > 1 || (rStep !== 0 && cStep !== 0 && Math.abs(rStep) !== Math.abs(cStep))) {
      return [start];
    }
    const cells: Coordinate[] = [];
    for (let i = 0; i <= steps; i++) {
      cells.push({ r: Math.round(start.r + i * rStep), c: Math.round(start.c + i * cStep) });
    }
    return cells;
  };

  // TOUCH LOGIC: Android Support
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    const cellData = element?.getAttribute("data-cell");
    if (cellData) {
      const [r, c] = cellData.split("-").map(Number);
      setCurrentCell({ r, c });
    }
  };

  const handleEndAction = () => {
    if (!startCell || !currentCell) { setIsDragging(false); return; }
    const selectedCells = getLineCells(startCell, currentCell);
    const word = selectedCells.map(cell => grid[cell.r][cell.c]).join("");
    const revWord = [...word].reverse().join("");
    const match = targetWords.find(w => w === word || w === revWord);

    if (match && !foundWords.includes(match)) {
      setFoundWords(prev => [...prev, match]);
      setFoundCells(prev => [...prev, ...selectedCells]);
      if (sfxRef.current) sfxRef.current.play().catch(() => {});
      if (foundWords.length + 1 === targetWords.length) {
        setTimeout(() => setGameState("result"), 800);
      }
    }
    setIsDragging(false); setStartCell(null); setCurrentCell(null);
  };

  const currentSelection = getLineCells(startCell, currentCell);

  if (!mounted || grid.length === 0) return <div className="min-h-screen bg-slate-950" />;

  return (
    <main 
      className="min-h-screen bg-slate-950 text-white p-4 md:p-6 select-none italic overflow-x-hidden" 
      onMouseUp={handleEndAction}
      onTouchEnd={handleEndAction}
    >
      <div className="max-w-6xl mx-auto py-8 lg:py-20">
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 mb-10 group transition-all">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Back to Lobby</span>
        </Link>

        {gameState === "playing" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-slate-900/40 border border-white/5 p-4 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] backdrop-blur-3xl shadow-2xl relative" data-aos="fade-right">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3 text-emerald-400">
                  <Fingerprint size={20} className="animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em]">Surah Scanner v1.0</span>
                </div>
                <div className="text-slate-500 italic text-[8px] uppercase font-black tracking-widest">
                   Drag Grid to Scan
                </div>
              </div>

              {/* GRID AREA: Touch Action None cuma di sini biar bisa scroll di luar */}
              <div 
                className="grid gap-1 md:gap-2 relative touch-none"
                style={{ 
                    gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
                    touchAction: 'none' 
                }}
                onTouchMove={handleTouchMove}
              >
                {grid.map((row, r) =>
                  row.map((char, c) => {
                    const isSelected = currentSelection.some(s => s.r === r && s.c === c);
                    const isAlreadyFound = foundCells.some(s => s.r === r && s.c === c);
                    return (
                      <div
                        key={`${r}-${c}`}
                        data-cell={`${r}-${c}`}
                        onMouseDown={() => { setIsDragging(true); setStartCell({ r, c }); setCurrentCell({ r, c }); }}
                        onMouseEnter={() => { if (isDragging) setCurrentCell({ r, c }); }}
                        onTouchStart={() => { setIsDragging(true); setStartCell({ r, c }); setCurrentCell({ r, c }); }}
                        className={`aspect-square flex items-center justify-center rounded-lg md:rounded-xl text-[10px] md:text-lg font-black transition-all cursor-pointer transform ${
                          isSelected ? "bg-emerald-500 text-slate-950 scale-90 shadow-lg" : 
                          isAlreadyFound ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/5 text-slate-600"
                        }`}
                      >
                        {char}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4" data-aos="fade-left">
              <div className="bg-slate-900/40 border border-white/5 p-6 rounded-[2.5rem] backdrop-blur-3xl">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 italic text-center">Target Surah</h3>
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                  {targetWords.map((word) => (
                    <div key={word} className={`px-4 py-3 rounded-2xl border transition-all text-center ${foundWords.includes(word) ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/5 text-slate-600"}`}>
                      <span className={`font-black text-[9px] tracking-widest italic ${foundWords.includes(word) ? "line-through opacity-40" : ""}`}>{word}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-[2rem] text-center italic shadow-inner">
                  <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500/50 mb-1">Ditemukan</p>
                  <p className="text-3xl font-black text-emerald-400 tracking-tighter">{foundWords.length} / {targetWords.length}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-white/5 p-16 rounded-[4rem] text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-4xl font-black italic uppercase mb-12">Mata Elang!</h2>
            <button onClick={() => window.location.reload()} className="bg-emerald-500 text-slate-950 px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest italic flex items-center justify-center gap-3 mx-auto transition-all active:scale-95 shadow-lg shadow-emerald-500/20">
              Main Lagi <RotateCcw size={20} />
            </button>
          </div>
        )}
      </div>
      <audio ref={sfxRef} src="https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" preload="auto" />
    </main>
  );
}