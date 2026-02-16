"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AOS from "aos";
import "aos/dist/aos.css";
import { 
  Gamepad2, 
  Brain, 
  Music, 
  ArrowLeft, 
  Trophy, 
  Sparkles, 
  Search,
  Star,
  BookOpenCheck // Icon baru buat Tajwid
} from "lucide-react";

const games = [
  {
    title: "Tebak Surah",
    desc: "Uji hafalan lo lewat potongan audio murottal 114 surah.",
    icon: <Music className="text-emerald-400" size={28} />,
    link: "/minigames/tebak-surah",
    color: "from-emerald-500/20 to-transparent",
    tag: "Audio Quiz"
  },
  {
    title: "Kuis Sirah",
    desc: "Seberapa kenal lo sama sejarah perjuangan Rasulullah?",
    icon: <Brain className="text-blue-400" size={28} />,
    link: "/minigames/kuis-sirah",
    color: "from-blue-500/20 to-transparent",
    tag: "History"
  },
  {
    title: "Susun Ayat",
    desc: "Rapihkan kata-kata acak menjadi ayat yang sempurna.",
    icon: <Gamepad2 className="text-purple-400" size={28} />,
    link: "/minigames/susun-ayat",
    color: "from-purple-500/20 to-transparent",
    tag: "Puzzle"
  },
  {
    title: "Cari Kata",
    desc: "Temukan istilah-istilah Islami tersembunyi dalam kotak.",
    icon: <Search className="text-orange-400" size={28} />,
    link: "/minigames/cari-kata",
    color: "from-orange-500/20 to-transparent",
    tag: "Observation"
  },
  {
    title: "Asmaul Husna",
    desc: "Game memori untuk mencocokkan Nama Allah dan artinya.",
    icon: <Star className="text-yellow-400" size={28} />,
    link: "/minigames/asmaul-husna",
    color: "from-yellow-500/20 to-transparent",
    tag: "Memory"
  },
  {
    title: "Tebak Tajwid", // REVISI: Ganti dari Dzikir Speed
    desc: "Asah kemampuan hukum bacaan Al-Quran lo di tantangan ini.",
    icon: <BookOpenCheck className="text-pink-400" size={28} />,
    link: "/minigames/tebak-tajwid",
    color: "from-pink-500/20 to-transparent",
    tag: "Education"
  }
];

export default function MinigamesPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // FIX: Cegah Cascading Renders
    const trigger = requestAnimationFrame(() => {
      setMounted(true);
    });
    
    AOS.init({ duration: 1000, once: true });
    
    return () => cancelAnimationFrame(trigger);
  }, []);

  if (!mounted) return <div className="min-h-screen bg-slate-950" />;

  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 container mx-auto px-6 py-12 lg:py-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20" data-aos="fade-down">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-black uppercase italic tracking-tighter leading-none">
              Mini<span className="text-emerald-400 drop-shadow-[0_0_30px_rgba(16,185,129,0.3)]">Games</span>
            </h1>
          </div>
          <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] backdrop-blur-xl">
             <div className="flex items-center gap-3 mb-1">
                <Trophy className="text-yellow-400" size={20} />
                <span className="text-xs font-black uppercase tracking-widest italic">Veritas Leaderboard</span>
             </div>
             <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest italic">Build by <span className="text-white">Veritas Creative Studio</span></p>
          </div>
        </div>

        {/* 6 Games Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {games.map((game, i) => (
            <div 
              key={i} 
              data-aos="fade-up" 
              data-aos-delay={i * 100}
              className="relative group overflow-hidden bg-slate-900/40 border border-white/5 p-10 rounded-[3rem] backdrop-blur-3xl hover:border-emerald-500/40 transition-all duration-700 hover:-translate-y-2 shadow-2xl"
            >
              {/* Hover Background Glow */}
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-8">
                  <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 border border-white/5">
                    {game.icon}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] bg-white/5 py-2 px-4 rounded-full border border-white/10 text-slate-400 group-hover:text-emerald-400 transition-colors">
                    {game.tag}
                  </span>
                </div>

                <h2 className="text-3xl font-black uppercase italic tracking-tight mb-4 group-hover:text-white transition-colors">
                  {game.title}
                </h2>
                <p className="text-slate-400 text-xs leading-relaxed mb-10 italic opacity-80 group-hover:opacity-100 transition-opacity">
                  {game.desc}
                </p>

                <div className="mt-auto">
                  <Link 
                    href={game.link}
                    className="flex items-center justify-center gap-3 bg-white/5 border border-white/10 w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all duration-500"
                  >
                    Play Challenge
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}