"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Cookies from "js-cookie";
import { Search, CalendarDays, MapPin, Clock, ArrowRight, Sparkles } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

// --- INTERFACES (Standard Veritas Creative Studio) ---
interface Kota {
  id: string;
  lokasi: string;
}

interface MyQuranJadwal {
  date: string;
  imsak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

interface JadwalDetail {
  tanggal: string;
  imsak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export default function JadwalShalatPage() {
  // 1. Initial State Dinamis (Tahun & Bulan Otomatis)
  const now = useMemo(() => new Date(), []);
  const [selectedKota, setSelectedKota] = useState(() => Cookies.get("last_city_id") || "1301"); 
  const [selectedBulan, setSelectedBulan] = useState(() => (now.getMonth() + 1).toString());
  const [selectedTahun, setSelectedTahun] = useState(() => now.getFullYear().toString());
  
  const [daftarKota, setDaftarKota] = useState<Kota[]>([]);
  const [searchKota, setSearchKota] = useState("");
  const [jadwal, setJadwal] = useState<JadwalDetail[]>([]);
  const [namaKotaAktif, setNamaKotaAktif] = useState("Lokasi...");
  const [loading, setLoading] = useState(false);
  
  const [showPopup, setShowPopup] = useState(false);
  const [popupMsg, setPopupMsg] = useState("");

  // 2. Popup Notification
  const triggerPopup = useCallback((msg: string) => {
    setPopupMsg(msg);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  }, []);

  // 3. Logic Filter Kota
  const filteredKota = useMemo(() => {
    if (searchKota.length < 2) return [];
    return daftarKota
      .filter((k) => k.lokasi.toLowerCase().includes(searchKota.toLowerCase()))
      .slice(0, 10);
  }, [searchKota, daftarKota]);

  // 4. Fetch Jadwal (Full Dynamic Year/Month)
  const fetchJadwal = useCallback(async () => {
    if (!selectedKota) return;
    setLoading(true);
    try {
      const url = `https://api.myquran.com/v2/sholat/jadwal/${selectedKota}/${selectedTahun}/${selectedBulan}`;
      const res = await fetch(url);
      const json = await res.json();

      if (json.status && json.data?.jadwal) {
        const formatted: JadwalDetail[] = json.data.jadwal.map((j: MyQuranJadwal) => ({
          tanggal: j.date,
          imsak: j.imsak,
          subuh: j.subuh,
          dzuhur: j.dzuhur,
          ashar: j.ashar,
          maghrib: j.maghrib,
          isya: j.isya
        }));

        setJadwal(formatted);
        setNamaKotaAktif(json.data.lokasi);

        if (Cookies.get("last_city_id") !== selectedKota) {
          Cookies.set("last_city_id", selectedKota, { expires: 30 });
          triggerPopup(`Wilayah ${json.data.lokasi} Tersimpan`);
        }
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedKota, selectedTahun, selectedBulan, triggerPopup]);

  // 5. Effects
  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
    fetch("https://api.myquran.com/v2/sholat/kota/semua")
      .then((res) => res.json())
      .then((json) => {
        if (json.status) setDaftarKota(json.data);
      })
      .catch(() => console.error("Gagal load daftar kota"));
  }, []);

  useEffect(() => {
    fetchJadwal();
  }, [fetchJadwal]);

  return (
    <main className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 relative text-slate-200 overflow-x-hidden font-sans">
      
      {/* SEAMLESS POPUP */}
      <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] transition-all duration-700 ${showPopup ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-90'}`}>
        <div className="bg-emerald-500 text-slate-950 px-8 py-4 rounded-2xl font-black shadow-[0_20px_50px_rgba(16,185,129,0.3)] uppercase text-[10px] tracking-widest italic">
          {popupMsg}
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* PREMIUM HEADER */}
        <header className="text-center mb-16" data-aos="zoom-out">
          <h1 className="text-6xl md:text-8xl font-black text-white mb-4 italic tracking-tighter uppercase leading-none">
            Jadwal <span className="text-emerald-400 drop-shadow-[0_0_30px_rgba(16,185,129,0.3)]">Shalat</span>
          </h1>
          <p className="text-slate-600 text-[10px] font-black tracking-[0.5em] uppercase italic">Digital Schedule</p>
        </header>

        {/* INPUT PANEL - GLASSMORPHISM */}
        <div data-aos="fade-up" className="bg-slate-900/20 p-10 rounded-[3.5rem] border border-white/5 mb-16 backdrop-blur-3xl shadow-2xl relative overflow-hidden group hover:border-emerald-500/20 transition-all duration-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <div className="group/input relative">
              <label className="text-[9px] text-emerald-500 font-black mb-4 block uppercase tracking-widest italic">Pilih Lokasi Wilayah</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari Kota..."
                  className="w-full p-5 bg-[#050c1a] border border-white/5 rounded-2xl text-white outline-none focus:border-emerald-500 transition-all text-sm font-bold italic"
                  value={searchKota}
                  onChange={(e) => setSearchKota(e.target.value)}
                />
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700" size={18} />
              </div>
              {searchKota && filteredKota.length > 0 && (
                <div className="absolute z-50 w-full mt-4 bg-[#0a1529] border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2">
                  {filteredKota.map((k) => (
                    <button
                      key={k.id}
                      onClick={() => { setSelectedKota(k.id); setSearchKota(""); }}
                      className="w-full text-left p-5 text-[11px] text-slate-400 hover:bg-emerald-500 hover:text-slate-950 transition-all uppercase font-black italic border-b border-white/5 last:border-0"
                    >
                      {k.lokasi}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-[9px] text-emerald-500 font-black mb-4 block uppercase tracking-widest italic">Pilih Periode Bulan</label>
              <select
                className="w-full p-5 bg-[#050c1a] border border-white/5 rounded-2xl text-white outline-none focus:border-emerald-500 text-sm cursor-pointer font-bold italic appearance-none"
                value={selectedBulan}
                onChange={(e) => setSelectedBulan(e.target.value)}
              >
                {["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"].map((m, i) => (
                  <option key={i} value={i + 1} className="bg-slate-950">{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-emerald-500 font-black mb-4 block uppercase tracking-widest italic">Tahun Berjalan</label>
              <input
                type="number"
                className="w-full p-5 bg-[#050c1a] border border-white/5 rounded-2xl text-white outline-none focus:border-emerald-500 text-sm font-black italic"
                value={selectedTahun}
                onChange={(e) => setSelectedTahun(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* INFO HEADER DYNAMIC */}
        <div className="text-center mb-12" data-aos="fade-up">
          <div className="flex items-center justify-center gap-3 mb-4">
             <MapPin size={16} className="text-emerald-500" />
             <h2 className="text-5xl font-black text-white uppercase tracking-tighter italic">{namaKotaAktif}</h2>
          </div>
          <div className="inline-flex items-center gap-3 px-8 py-2 bg-emerald-500 text-slate-950 rounded-full font-black text-[10px] uppercase tracking-[0.3em] italic shadow-[0_10px_30px_rgba(16,185,129,0.2)]">
            KALENDER {selectedTahun} • BULAN {selectedBulan}
          </div>
        </div>

        {/* JADWAL TABLE - PREMIUM GUI */}
        <div data-aos="fade-up" className="overflow-x-auto rounded-[3.5rem] border border-white/5 shadow-2xl bg-slate-900/10 backdrop-blur-3xl mb-20">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-white/5 text-slate-500 text-[10px] uppercase font-black tracking-[0.4em] italic">
                <th className="p-8 border-b border-white/5">Tgl</th>
                <th className="p-8 border-b border-white/5 text-emerald-400">Imsak</th>
                <th className="p-8 border-b border-white/5">Subuh</th>
                <th className="p-8 border-b border-white/5">Dzuhur</th>
                <th className="p-8 border-b border-white/5">Ashar</th>
                <th className="p-8 border-b border-white/5 text-emerald-400">Maghrib</th>
                <th className="p-8 border-b border-white/5">Isya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-40 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest italic animate-pulse">Syncing MyQuran Cloud...</p>
                    </div>
                  </td>
                </tr>
              ) : (
                jadwal.map((j, i) => {
                  const dayParts = j.tanggal.split(",");
                  const dateStr = dayParts.length > 1 ? dayParts[1].trim() : j.tanggal;
                  const dayNum = dateStr.split(" ")[0];
                  
                  // Deteksi Hari Ini Secara Akurat
                  const isToday = now.getDate().toString().padStart(2, "0") === dayNum.padStart(2, "0") && 
                                  (now.getMonth() + 1).toString() === selectedBulan &&
                                  now.getFullYear().toString() === selectedTahun;

                  return (
                    <tr key={i} className={`group transition-all duration-500 ${isToday ? 'bg-emerald-500/10' : 'hover:bg-white/5'}`}>
                      <td className="p-8 text-slate-500 text-xs font-black italic">{dayNum}</td>
                      <td className={`p-8 font-black text-lg italic tracking-tighter ${isToday ? 'text-emerald-400' : 'text-white'}`}>{j.imsak}</td>
                      <td className="p-8 text-slate-400 text-sm font-bold italic">{j.subuh}</td>
                      <td className="p-8 text-slate-400 text-sm font-bold italic">{j.dzuhur}</td>
                      <td className="p-8 text-slate-400 text-sm font-bold italic">{j.ashar}</td>
                      <td className={`p-8 font-black text-3xl italic tracking-tighter ${isToday ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'text-white/90'}`}>{j.maghrib}</td>
                      <td className="p-8 text-slate-400 text-sm font-bold italic">{j.isya}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}