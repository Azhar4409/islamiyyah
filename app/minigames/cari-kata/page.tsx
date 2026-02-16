"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Trophy, CheckCircle2, Search, MousePointer2 } from "lucide-react";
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
  const gameAreaRef = useRef<HTMLDivElement>(null);

  const GRID_SIZE = 12; // Ukuran grid lebih besar biar muat surah panjang

  // LOGIC: Auto-Generate Grid dari 114 Surah
  const generateNewGame = useCallback(() => {
    // 1. Pilih 8 surah acak dari database
    const selectedWords = [...SEMUA_SURAH]
      .sort(() => Math.random() - 0.5)
      .slice(0, 8)
      .map(w => w.toUpperCase());

    const newGrid: string[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(""));
    const directions = [
      { r: 0, c: 1 },   // Horizontal
      { r: 1, c: 0 },   // Vertikal
      { r: 1, c: 1 },   // Diagonal
      { r: 0, c: -1 },  // Horizontal Balik
      { r: -1, c: 0 },  // Vertikal Balik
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
            if (char !== "" && char !== word[i]) {
              canPlace = false;
              break;
            }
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

    // 2. Isi sisanya dengan huruf acak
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

  // Fix Hydration & Cascading Render
  useEffect(() => {
    const triggerClient = requestAnimationFrame(() => {
      setMounted(true);
      generateNewGame();
    });
    AOS.init({ duration: 800 });
    return () => cancelAnimationFrame(triggerClient);
  }, [generateNewGame]);

  const playSFX = () => {
    if (sfxRef.current) {
      sfxRef.current.currentTime = 0;
      sfxRef.current.play().catch(() => {});
    }
  };

  const getLineCells = (start: Coordinate | null, end: Coordinate | null): Coordinate[] => {
    if (!start || !end) return [];
    const dr = end.r - start.r;
    const dc = end.c - start.c;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    if (steps === 0) return [start];

    const rStep = dr / steps;
    const cStep = dc / steps;

    // Validasi arah (H/V/D)
    if (Math.abs(rStep) > 1 || Math.abs(cStep) > 1 || (rStep !== 0 && cStep !== 0 && Math.abs(rStep) !== Math.abs(cStep))) {
      return [start];
    }

    const cells: Coordinate[] = [];
    for (let i = 0; i <= steps; i++) {
      cells.push({ r: Math.round(start.r + i * rStep), c: Math.round(start.c + i * cStep) });
    }
    return cells;
  };

  const handleMouseUp = () => {
    if (!startCell || !currentCell) { setIsDragging(false); return; }
    const selectedCells = getLineCells(startCell, currentCell);
    const word = selectedCells.map(cell => grid[cell.r][cell.c]).join("");
    const revWord = [...word].reverse().join("");

    const match = targetWords.find(w => w === word || w === revWord);

    if (match && !foundWords.includes(match)) {
      setFoundWords(prev => [...prev, match]);
      setFoundCells(prev => [...prev, ...selectedCells]);
      playSFX();
      if (foundWords.length + 1 === targetWords.length) {
        setTimeout(() => setGameState("result"), 800);
      }
    }
    setIsDragging(false); setStartCell(null); setCurrentCell(null);
  };

  const currentSelection = getLineCells(startCell, currentCell);

  if (!mounted || grid.length === 0) return <div className="min-h-screen bg-slate-950" />;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 select-none italic" onMouseUp={handleMouseUp} style={{ touchAction: 'none' }}>
      <div className="max-w-6xl mx-auto py-12 lg:py-20">
        
        <Link href="/minigames" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 mb-10 group transition-all">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Back to Lobby</span>
        </Link>

        {gameState === "playing" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <div className="lg:col-span-8 bg-slate-900/40 border border-white/5 p-6 md:p-10 rounded-[3.5rem] backdrop-blur-3xl shadow-2xl relative" data-aos="fade-right">
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-3 text-emerald-400">
                  <Search size={20} className="animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em]">Cari Surah Acak</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 italic text-[9px] uppercase font-black tracking-widest">
                  <MousePointer2 size={12} /> Drag to find
                </div>
              </div>

              <div 
                className="grid gap-1 md:gap-2 relative"
                style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
              >
                {grid.map((row, r) =>
                  row.map((char, c) => {
                    const isSelected = currentSelection.some(s => s.r === r && s.c === c);
                    const isAlreadyFound = foundCells.some(s => s.r === r && s.c === c);
                    
                    return (
                      <div
                        key={`${r}-${c}`}
                        onMouseDown={() => { setIsDragging(true); setStartCell({ r, c }); setCurrentCell({ r, c }); }}
                        onMouseEnter={() => { if (isDragging) setCurrentCell({ r, c }); }}
                        onTouchStart={() => { setIsDragging(true); setStartCell({ r, c }); setCurrentCell({ r, c }); }}
                        className={`aspect-square flex items-center justify-center rounded-lg md:rounded-xl text-sm md:text-lg font-black transition-all cursor-pointer transform ${
                          isSelected ? "bg-emerald-500 text-slate-950 scale-90 shadow-lg" : 
                          isAlreadyFound ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20"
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
              <div className="bg-slate-900/40 border border-white/5 p-8 rounded-[3rem] backdrop-blur-3xl">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-8 italic text-center">Daftar Kata</h3>
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                  {targetWords.map((word) => (
                    <div key={word} className={`px-4 py-3 rounded-2xl border transition-all text-center ${foundWords.includes(word) ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-white/5 border-white/5 text-slate-600"}`}>
                      <span className={`font-black text-[10px] tracking-widest italic ${foundWords.includes(word) ? "line-through opacity-40" : ""}`}>{word}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-[2.5rem] text-center italic">
                  <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500/50 mb-1">Ditemukan</p>
                  <p className="text-3xl font-black text-emerald-400">{foundWords.length} / {targetWords.length}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-white/5 p-20 rounded-[4rem] text-center shadow-2xl" data-aos="flip-up">
            <Trophy size={80} className="mx-auto text-yellow-500 mb-8 animate-bounce" />
            <h2 className="text-5xl font-black italic uppercase mb-12">Mata Elang!</h2>
            <button onClick={() => window.location.reload()} className="bg-emerald-500 text-slate-950 px-12 py-5 rounded-3xl font-black uppercase tracking-widest italic flex items-center justify-center gap-3 mx-auto transition-all active:scale-95">
              Main Lagi <RotateCcw size={20} />
            </button>
          </div>
        )}
      </div>
      <audio ref={sfxRef} src="https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" preload="auto" />
    </main>
  );
}