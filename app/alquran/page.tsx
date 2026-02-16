"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause, ArrowLeft } from "lucide-react";
import Link from "next/link";
import AOS from "aos";
import "aos/dist/aos.css";

// --- INTERFACES ---
interface AudioQari {
  "01": string; "02": string; "03": string; 
  "04": string; "05": string; "06": string;
}

interface SurahV2 {
  nomor: number;
  namaLatin: string;
  nama: string;
}

interface RawAyatData {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: AudioQari;
}

interface AyatV2 {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: AudioQari;
}

export default function AlQuranPage() {
  const [mounted, setMounted] = useState(false);
  const [surahList, setSurahList] = useState<SurahV2[]>([]);
  const [ayats, setAyats] = useState<AyatV2[]>([]);
  const [loading, setLoading] = useState(false);
  const [qari, setQari] = useState<keyof AudioQari>("05"); 
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [currentSurahNomor, setCurrentSurahNomor] = useState<string>("");
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayatRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // FIX: Avoid Cascading Renders
    const trigger = requestAnimationFrame(() => {
      setMounted(true);
    });

    AOS.init({ duration: 800 });

    fetch("https://equran.id/api/v2/surat")
      .then((res) => res.json())
      .then((json) => setSurahList(json.data))
      .catch(() => console.error("Gagal load surah"));

    return () => cancelAnimationFrame(trigger);
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingIndex(null);
  };

  const playAudio = (index: number, currentAyats: AyatV2[]) => {
    if (audioRef.current) audioRef.current.pause();
    
    const targetAyat = currentAyats[index];
    if (!targetAyat) return;

    const element = ayatRefs.current[index];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    const audio = new Audio(targetAyat.audio[qari]);
    audioRef.current = audio;
    setPlayingIndex(index);
    audio.play();

    audio.onended = () => {
      if (index < currentAyats.length - 1) {
        playAudio(index + 1, currentAyats);
      } else {
        setPlayingIndex(null);
      }
    };
  };

  const handleSurahChange = async (nomor: string) => {
    if (!nomor) return;
    setLoading(true);
    setCurrentSurahNomor(nomor);
    stopAudio();
    ayatRefs.current = [];

    try {
      const [resEquran, resCloud] = await Promise.all([
        fetch(`https://equran.id/api/v2/surat/${nomor}`),
        fetch(`https://api.alquran.cloud/v1/surah/${nomor}/editions/quran-uthmani`)
      ]);

      const jsonEquran = await resEquran.json();
      const jsonCloud = await resCloud.json();

      const equranAyats: RawAyatData[] = jsonEquran.data.ayat;
      const cloudAyahs = jsonCloud.data[0].ayahs;

      const merged: AyatV2[] = equranAyats.map((a, index) => {
        let textAr = cloudAyahs[index].text;

        // BANTAI BISMILLAH V6: BRUTAL WORD SLICING
        if (nomor !== "1" && nomor !== "9" && index === 0) {
          // Pecah teks berdasarkan spasi
          const words = textAr.split(" ");
          
          // Bismillah standar biasanya terdiri dari 4 kata utama.
          // Kita buang 4 kata pertama jika kata pertama mengandung Bismillah.
          if (words.length > 4 && words[0].includes("بِسْمِ")) {
            textAr = words.slice(4).join(" ").trim();
          }

          // Fallback Pengaman Khusus Al-Baqarah (Alif Lam Mim)
          if (nomor === "2" && textAr.includes("الم")) {
            textAr = "الم";
          }
        }

        return {
          nomorAyat: a.nomorAyat,
          teksArab: textAr,
          teksLatin: a.teksLatin,
          teksIndonesia: a.teksIndonesia,
          audio: a.audio
        };
      });

      setAyats(merged);
    } catch (e) {
      console.error("Sync Error:", e);
    }
    setLoading(false);
  };

  if (!mounted) return <div className="min-h-screen bg-[#020617]" />;

  return (
    <main className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 font-sans italic selection:bg-emerald-500/30">
      <div className="max-w-4xl mx-auto">

        <header className="text-center mb-12" data-aos="fade-down">
          <h2 className="text-6xl md:text-7xl font-black uppercase text-white tracking-tighter italic leading-none">
            Al-Quran <span className="text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]">Digital</span>
          </h2>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12" data-aos="fade-up">
          <select 
            onChange={(e) => handleSurahChange(e.target.value)} 
            className="w-full p-5 bg-[#050c1a] border border-white/5 rounded-3xl text-white outline-none focus:border-emerald-500/50 transition-all cursor-pointer font-bold italic appearance-none"
          >
            <option value="">Pilih Surah</option>
            {surahList.map((s) => (
              <option key={s.nomor} value={s.nomor.toString()} className="bg-slate-900">{s.nomor}. {s.namaLatin}</option>
            ))}
          </select>

          <select 
            value={qari} 
            onChange={(e) => setQari(e.target.value as keyof AudioQari)} 
            className="w-full p-5 bg-[#050c1a] border border-white/5 rounded-3xl text-white outline-none focus:border-emerald-500/50 transition-all cursor-pointer font-bold italic appearance-none"
          >
            <option value="05">Misyari Rasyid Al-Afasy</option>
            <option value="01">Abdullah Al-Juhany</option>
            <option value="02">Abdul Muhsin Al-Qasim</option>
            <option value="03">Abdurrahman As-Sudais</option>
            <option value="04">Ibrahim Al-Dossari</option>
            <option value="06">Yasser Al-Dosari</option>
          </select>
        </div>

        <div className="space-y-6">
          {loading ? (
            <div className="py-24 text-center">
              <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic">Syncing Verses...</p>
            </div>
          ) : (
            <>
              {/* BISMILLAH HEADER */}
              {ayats.length > 0 && currentSurahNomor !== "1" && currentSurahNomor !== "9" && (
                <div className="py-12 text-center" data-aos="zoom-in">
                  <p className="font-arabic text-5xl text-white drop-shadow-md italic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</p>
                </div>
              )}

              {ayats.map((a, index) => (
                <div 
                  key={a.nomorAyat} 
                  ref={(el) => { ayatRefs.current[index] = el; }} 
                  data-aos="fade-up"
                  className={`p-8 md:p-12 rounded-[3rem] border transition-all duration-500 relative overflow-hidden ${
                    playingIndex === index ? "bg-[#0a1529] border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.1)]" : "bg-[#050c1a] border-white/5"
                  }`}
                >
                  <div className="flex justify-between items-start mb-10">
                    <div className="w-12 h-12 flex items-center justify-center rounded-2xl border border-white/10 font-black text-xs text-emerald-500 bg-white/5">
                      {a.nomorAyat}
                    </div>
                    
                    <button 
                      onClick={() => playingIndex === index ? stopAudio() : playAudio(index, ayats)} 
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all active:scale-95 ${
                        playingIndex === index ? "bg-red-500 text-white" : "bg-emerald-500 text-[#020617] shadow-[0_10px_20px_rgba(16,185,129,0.3)] hover:rotate-6"
                      }`}
                    >
                      {playingIndex === index ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                    </button>
                  </div>
                  
                  <div className="text-4xl md:text-5xl text-right font-arabic leading-[2.5] text-white mb-12 tracking-normal">
                    {a.teksArab}
                  </div>

                  <div className="space-y-4 border-l-2 border-emerald-500/30 pl-8">
                    <p className="text-emerald-400 text-[11px] font-black italic uppercase tracking-wider">{a.teksLatin}</p>
                    <p className="text-slate-400 text-lg leading-relaxed italic font-medium">&quot;{a.teksIndonesia}&quot;</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="mt-20 text-center opacity-20">
        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-white italic">Veritas Creative Studio • 2026</p>
      </div>
    </main>
  );
}