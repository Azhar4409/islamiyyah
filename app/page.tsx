"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useCallback, useRef } from "react";
import Cookies from "js-cookie";
import AOS from "aos";
import "aos/dist/aos.css";
import { Quote, Sparkles, BookOpen, Loader2, MessageCircle, Send, X, Bot, User } from "lucide-react";
import { botBrain } from "@/data/botBrain"; // <-- Kabel terhubung ke otak raksasa lo!

// --- INTERFACES ---
interface JadwalHariIni {
  imsak: string; subuh: string; dzuhur: string; ashar: string; maghrib: string; isya: string;
}
interface AyatAcak {
  ar: string; idn: string; surah: string; nomor: string;
}
interface HaditsAcak {
  arab: string; idn: string; nomor: string;
}
interface DoaAcak {
  nama: string; ar: string; idn: string;
}

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [jadwal, setJadwal] = useState<JadwalHariIni | null>(null);
  const [nextShalat, setNextShalat] = useState({ nama: "-", waktu: "--:--", countdown: "--:--:--" });
  const [namaKota, setNamaKota] = useState("Lokasi...");
  const [ayat, setAyat] = useState<AyatAcak | null>(null);
  const [hadits, setHadits] = useState<HaditsAcak | null>(null);
  const [doa, setDoa] = useState<DoaAcak | null>(null);
  const [currentDate, setCurrentDate] = useState("");

  // --- CHATBOT STATE ---
  const [isBotOpen, setIsBotOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "bot", text: "Assalamualaikum, Wak Azhar! Ada yang bisa Veritas AI bantu soal Ramadhan 2026?" }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isBotOpen]);

  // --- LOGIKA AI TERBARU (MENGHUBUNGKAN BOTBRAIN) ---
  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: "user", text: chatInput };
    setMessages(prev => [...prev, userMsg]);
    
    const input = chatInput.toLowerCase(); // Normalisasi input
    setChatInput("");

    // Simulasi Respon AI Veritas (Mencari di botBrain.ts)
    setTimeout(() => {
      // 1. Cari jawaban di database botBrain.ts
      const found = botBrain.find(item => 
        item.keywords.some(key => input.includes(key.toLowerCase()))
      );

      let botResponse = "";

      if (found) {
        // Jika ketemu di database (Doa, Hadits, Ayat, Developer, dll)
        botResponse = found.response;
      } 
      // 2. Logika Dinamis Jadwal Sholat (Tetap dipertahankan)
      else if (input.includes("sholat") || input.includes("jadwal") || input.includes("imsak") || input.includes("maghrib")) {
        botResponse = `Jadwal ${nextShalat.nama} di ${namaKota} jam ${nextShalat.waktu}, Wak. Sisa waktu ${nextShalat.countdown} lagi!`;
      } 
      // 3. Fallback jika tidak ada yang cocok
      else {
        botResponse = "Maaf Wak, asisten Veritas belum belajar soal itu. Coba tanya soal fitur Islamiyah, doa harian, atau potongan ayat!";
      }

      setMessages(prev => [...prev, { role: "bot", text: botResponse }]);
    }, 1000);
  };

  const fetchData = useCallback(async () => {
    const kotaId = Cookies.get("last_city_id") || "1301";
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    setCurrentDate(now.toLocaleDateString('id-ID', options).toUpperCase());

    try {
      const resJadwal = await fetch(`https://api.myquran.com/v2/sholat/jadwal/${kotaId}/${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`);
      const jsonJadwal = await resJadwal.json();
      if (jsonJadwal.status && jsonJadwal.data?.jadwal) {
        setJadwal(jsonJadwal.data.jadwal);
        setNamaKota(jsonJadwal.data.lokasi);
      }

      const randomAyatNum = Math.floor(Math.random() * 6236) + 1;
      const randomHaditsNum = Math.floor(Math.random() * 40) + 1;
      
      Promise.allSettled([
        fetch(`https://api.alquran.cloud/v1/ayah/${randomAyatNum}/editions/quran-uthmani,id.indonesian`).then(r => r.json()),
        fetch(`https://api.myquran.com/v2/hadits/arbain/${randomHaditsNum}`).then(r => r.json()),
        fetch(`https://open-api.my.id/api/doa`).then(r => r.json())
      ]).then((results) => {
        if (results[0].status === 'fulfilled' && results[0].value.data) {
          const d = results[0].value.data;
          const cleanText = d[0].text.replace("بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ", "").trim();
          setAyat({ ar: cleanText, idn: d[1].text, surah: d[0].surah.englishName, nomor: d[0].numberInSurah.toString() });
        }
        if (results[1].status === 'fulfilled' && results[1].value.data) {
          const h = results[1].value.data;
          setHadits({ arab: h.arab, idn: h.indo, nomor: h.no });
        }
        if (results[2].status === 'fulfilled' && Array.isArray(results[2].value)) {
          const selected = results[2].value[Math.floor(Math.random() * results[2].value.length)];
          setDoa({ nama: selected.judul, ar: selected.arab, idn: selected.terjemah });
        }
      });
    } catch (e) { console.error("Sync Error:", e); }
  }, [nextShalat.nama, nextShalat.waktu, namaKota]);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    const initData = async () => { await fetchData(); };
    initData();
  }, []); // Diperbaiki dependency-nya biar gak render cascaded

  useEffect(() => {
    const targetDate = new Date("March 20, 2026 00:00:00").getTime();
    const intervalId = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;
      if (distance < 0) { clearInterval(intervalId); return; }
      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!jadwal) return;
    const intervalId = setInterval(() => {
      const now = new Date();
      const list = [
        { n: "Imsak", t: jadwal.imsak }, { n: "Subuh", t: jadwal.subuh },
        { n: "Dzuhur", t: jadwal.dzuhur }, { n: "Ashar", t: jadwal.ashar },
        { n: "Maghrib", t: jadwal.maghrib }, { n: "Isya", t: jadwal.isya },
      ];
      const cur = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const target = list.find(s => s.t > cur) || list[0];
      const [th, tm] = target.t.split(":").map(Number);
      const tDate = new Date();
      tDate.setHours(th, tm, 0);
      if (target.n === "Imsak" && cur > jadwal.isya) tDate.setDate(tDate.getDate() + 1);
      const diff = tDate.getTime() - now.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setNextShalat({ nama: target.n, waktu: target.t, countdown: `${h}j ${m}m ${s}d` });
    }, 1000);
    return () => clearInterval(intervalId);
  }, [jadwal]);

  const checkActive = (waktu: string | undefined, nextWaktu: string | undefined) => {
    if (!waktu) return false;
    const now = new Date();
    const cur = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    if (nextWaktu) return cur >= waktu && cur < nextWaktu;
    return cur >= waktu || cur < "04:00"; 
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white overflow-x-hidden font-sans selection:bg-emerald-500/30">
      
      {/* --- FLOATING CHATBOT COMPONENT --- */}
      <div className="fixed bottom-8 right-8 z-[100] font-sans">
        <button 
          onClick={() => setIsBotOpen(!isBotOpen)}
          className="w-16 h-16 bg-emerald-500 rounded-full shadow-[0_20px_50px_rgba(16,185,129,0.4)] flex items-center justify-center hover:scale-110 transition-all active:scale-95 group"
        >
          {isBotOpen ? <X className="text-slate-950" /> : <MessageCircle className="text-slate-950 group-hover:rotate-12 transition-transform" />}
        </button>

        {isBotOpen && (
          <div className="fixed bottom-24 right-4 left-4 md:left-auto md:right-8 md:bottom-28 md:w-[400px] w-auto h-[500px] max-h-[70vh] bg-[#050c1a] border border-white/5 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-500 backdrop-blur-3xl">
            <div className="p-6 bg-emerald-500 flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-950 rounded-full flex items-center justify-center">
                <Bot size={20} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 leading-none mb-1 italic">Islamiyyah AI Bot</p>
                <p className="text-[8px] font-bold text-slate-800 uppercase tracking-tighter italic">Online • Ramadhan 2026</p>
              </div>
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-[#050c1a] to-slate-950 scrollbar-hide">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] p-4 rounded-3xl text-[11px] leading-relaxed ${m.role === "user" ? "bg-emerald-500 text-slate-950 font-bold italic rounded-tr-none" : "bg-slate-900 text-slate-300 rounded-tl-none border border-white/5"}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-900/50 border-t border-white/5 flex gap-2">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                placeholder="Tanya sesuatu..."
                className="flex-1 bg-slate-950 border border-white/5 rounded-2xl px-4 py-3 text-[11px] outline-none focus:border-emerald-500/50 transition-all text-white italic"
              />
              <button onClick={handleSendChat} className="bg-emerald-500 p-3 rounded-xl text-slate-950 hover:bg-emerald-400 transition-colors">
                <Send size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center pt-8 md:pt-12">
        <div className="absolute inset-0 z-0">
          <Image src="/resource/img/background.jpg" alt="Ramadhan" fill className="object-cover opacity-30 scale-105" priority />
          <div className="absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-slate-950 via-slate-950 to-transparent" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center mt-[-4vh]">
          <h1 data-aos="zoom-out" className="text-5xl sm:text-6xl md:text-9xl font-black mb-2 tracking-tighter italic uppercase leading-none">
            Ramadhan <span className="text-emerald-400 drop-shadow-[0_0_30px_rgba(16,185,129,0.3)]">2026</span>
          </h1>

          <div data-aos="fade-up" data-aos-delay="200" className="mb-8">
            <p className="text-slate-500 text-[10px] md:text-xs font-black uppercase tracking-[0.5em] italic">
              Countdown <span className="text-white">Lebaran</span> 2026M / 1447H
            </p>
          </div>
          
          <div data-aos="fade-up" data-aos-delay="300" className="flex justify-center gap-4 mb-10 scale-90 md:scale-100">
            {[
              { l: 'Hari', v: timeLeft.days }, { l: 'Jam', v: timeLeft.hours },
              { l: 'Menit', v: timeLeft.minutes }, { l: 'Detik', v: timeLeft.seconds }
            ].map((item, i) => (
              <div key={i} className="bg-slate-900/40 backdrop-blur-xl border border-white/5 w-24 h-24 md:w-32 md:h-32 rounded-4xl flex flex-col items-center justify-center shadow-2xl">
                <span className="text-3xl md:text-5xl font-black text-emerald-400">{item.v}</span>
                <span className="text-[10px] uppercase font-bold text-slate-500 mt-2 tracking-[0.2em]">{item.l}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-6 relative z-20">
            <Link href="/jadwal" className="bg-emerald-500 text-slate-950 font-black py-4 px-10 rounded-full hover:scale-105 transition-all text-xs tracking-[0.2em] uppercase">Jadwal Shalat</Link>
            <Link href="/alquran" className="bg-white/5 border border-white/10 backdrop-blur-md py-4 px-10 rounded-full hover:bg-white/10 transition-all text-xs tracking-[0.2em] uppercase">Al-Quran Digital</Link>
            <Link href="/hadits" className="bg-white/5 border border-white/10 backdrop-blur-md py-4 px-10 rounded-full hover:bg-white/10 transition-all text-xs tracking-[0.2em] uppercase">Cari Hadits</Link>
          </div>
        </div>
      </section>

      {/* CONTENT SECTION */}
      <section className="relative z-20 px-4 bg-slate-950 pb-40">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
          
          {/* JADWAL SHOLAT TABLE */}
          <div data-aos="fade-up" className="lg:col-span-7 bg-slate-900/40 border border-white/5 p-10 md:p-14 rounded-[3.5rem] backdrop-blur-3xl shadow-xl relative overflow-hidden">
            <div className="flex justify-between items-end mb-12">
              <div>
                <p className="text-emerald-500 text-[11px] font-black uppercase tracking-[0.5em] mb-2 italic">{namaKota}</p>
                <h2 className="text-4xl font-black uppercase tracking-tighter leading-none italic">Jadwal Hari Ini</h2>
              </div>
              <p className="text-slate-500 text-[11px] font-mono uppercase font-black tracking-widest bg-white/5 py-2 px-4 rounded-full italic">{currentDate}</p>
            </div>
            <div className="overflow-hidden rounded-[2.5rem] border border-white/5 bg-slate-950/40 p-2">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {[
                    { n: 'Imsak', v: jadwal?.imsak, next: jadwal?.subuh },
                    { n: 'Subuh', v: jadwal?.subuh, next: jadwal?.dzuhur },
                    { n: 'Dzuhur', v: jadwal?.dzuhur, next: jadwal?.ashar },
                    { n: 'Ashar', v: jadwal?.ashar, next: jadwal?.maghrib },
                    { n: 'Maghrib', v: jadwal?.maghrib, next: jadwal?.isya },
                    { n: 'Isya', v: jadwal?.isya, next: undefined }
                  ].map((s, i) => {
                    const active = checkActive(s.v, s.next);
                    return (
                      <tr key={i} className={`group transition-all duration-700 ${active ? 'bg-emerald-500/10' : 'hover:bg-white/2'}`}>
                        <td className="p-6">
                          <div className="flex items-center gap-3">
                            {/* BLINKING INDICATOR */}
                            {active && (
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                            )}
                            <span className={`text-[11px] font-black uppercase tracking-[0.3em] ${active ? 'text-emerald-400' : 'text-slate-500'}`}>{s.n}</span>
                          </div>
                        </td>
                        <td className={`p-6 text-right font-mono text-2xl ${active ? 'text-emerald-400 font-black' : 'text-white/70'}`}>{s.v || '--:--'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* STATUS & DOA CARDS */}
          <div className="lg:col-span-5 flex flex-col gap-12">
            <div data-aos="fade-up" className="bg-emerald-500 p-12 rounded-[3.5rem] text-slate-950 shadow-2xl relative overflow-hidden flex flex-col justify-center min-h-[250px]">
                <p className="text-[12px] font-black uppercase tracking-[0.3em] mb-6 opacity-60 italic">Next Prayer Status</p>
                <h3 className="text-7xl font-black uppercase tracking-tighter leading-none mb-4 italic">{nextShalat.nama}</h3>
                <div className="text-6xl font-mono font-black tracking-tighter mb-8">{nextShalat.waktu}</div>
                <div className="inline-flex items-center gap-3 bg-slate-950 py-3 px-8 rounded-full font-black text-[11px] uppercase text-white tracking-widest self-start">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /> Sisa: {nextShalat.countdown}
                </div>
            </div>

            <div data-aos="fade-up" className="bg-slate-900/60 border border-white/5 p-12 rounded-[3.5rem] backdrop-blur-3xl shadow-xl flex flex-col justify-center relative overflow-hidden min-h-[250px]">
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <Sparkles size={18} className="text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 italic">Doa Hari Ini</span>
                </div>
                {doa ? (
                  <div className="relative z-10 animate-in fade-in duration-700">
                    <p className="text-emerald-500 text-[10px] font-black uppercase mb-4 italic"># {doa.nama}</p>
                    <p dir="rtl" className="text-3xl leading-loose text-white text-right font-arabic mb-6 italic drop-shadow-md">{doa.ar}</p>
                    <p className="text-slate-400 text-sm italic border-l-2 border-emerald-500/30 pl-6">&quot;{doa.idn}&quot;</p>
                  </div>
                ) : ( <div className="text-center py-10 opacity-20 text-[10px] font-black uppercase italic animate-pulse">Syncing...</div> )}
            </div>
          </div>
        </div>

        {/* AYAT & HADITS CARDS */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12 relative z-10">
          
          {/* AYAT WITH BISMILLAH FIX */}
          <div data-aos="fade-up" className="bg-slate-900/60 border border-white/5 p-12 rounded-[3.5rem] backdrop-blur-3xl shadow-xl relative overflow-hidden min-h-[400px] flex flex-col justify-center">
             <div className="absolute top-8 left-8 opacity-10 z-0 text-white"><Quote size={40} /></div>
             {ayat ? (
              <div className="relative z-10 animate-in fade-in duration-1000">
                <p className="text-emerald-400 font-arabic text-2xl text-center mb-10 opacity-80">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </p>
                <p dir="rtl" className="text-4xl md:text-5xl leading-loose text-white mb-10 font-arabic text-right drop-shadow-md">
                  {ayat.ar}
                </p>
                <p className="text-slate-400 text-[14px] italic mb-8 leading-relaxed border-l-4 border-emerald-500/40 pl-8">&quot;{ayat.idn}&quot;</p>
                <p className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.5em] italic">— {ayat.surah} : {ayat.nomor}</p>
              </div>
            ) : ( <div className="py-12 text-center opacity-20 text-[10px] font-black uppercase italic animate-pulse">Syncing...</div> )}
          </div>

          {/* HADITS CARD */}
          <div data-aos="fade-up" className="bg-slate-900/60 border border-white/5 p-12 rounded-[3.5rem] backdrop-blur-3xl shadow-xl relative overflow-hidden min-h-[400px] flex flex-col justify-center border-t-emerald-500/20">
             <div className="absolute top-8 left-8 opacity-10 z-0 text-white"><Quote size={40} /></div>
             {hadits ? (
              <div className="relative z-10 animate-in fade-in duration-1000">
                <p dir="rtl" className="text-3xl leading-loose text-white/90 mb-8 font-arabic text-right italic">{hadits.arab}</p>
                <p className="text-slate-400 text-[14px] italic leading-relaxed mb-6 border-l-4 border-slate-700 pl-8">&quot;{hadits.idn}&quot;</p>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] italic">— Arba&apos;in No. {hadits.nomor}</p>
              </div>
            ) : ( <div className="py-12 text-center opacity-20 text-[10px] font-black uppercase italic animate-pulse">Syncing...</div> )}
          </div>
        </div>
      </section>
    </main>
  );
}