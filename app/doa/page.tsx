"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles, Search, ArrowLeft, Loader2, BookOpen } from "lucide-react";
import Link from "next/link";

// --- INTERFACES (Strict Typing for Veritas) ---
interface DoaV2 {
  id: string;
  doa: string;
  ayat: string;
  latin: string;
  artinya: string;
}

// Interface khusus untuk struktur apidev equran.id
interface EQuranApiDevRaw {
  id: string;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
}

export default function DoaPage() {
  const [doas, setDoas] = useState<DoaV2[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchDoa = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      // FIX: Pakai endpoint spesifik permintaan Azhar
      const res = await fetch("https://equran.id/api/doa");
      
      if (!res.ok) throw new Error("API apidev lagi down atau 404");

      const json = await res.json();
      
      // Biasanya apidev equran.id langsung ngirim Array []
      if (Array.isArray(json)) {
        const mappedData: DoaV2[] = json.map((d: EQuranApiDevRaw) => ({
          id: d.id,
          doa: d.nama,
          ayat: d.ar,
          latin: d.tr,
          artinya: d.idn
        }));
        setDoas(mappedData);
      } else if (json.data && Array.isArray(json.data)) {
        // Fallback jika dibungkus .data
        const mappedData: DoaV2[] = json.data.map((d: EQuranApiDevRaw) => ({
          id: d.id,
          doa: d.nama,
          ayat: d.ar,
          latin: d.tr,
          artinya: d.idn
        }));
        setDoas(mappedData);
      }
    } catch (e) {
      console.error("SyntaxError Hunter:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoa();
  }, [fetchDoa]);

  const filteredDoa = doas.filter(d => 
    d.doa.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#020617] text-white pt-28 pb-20 px-6 font-sans selection:bg-emerald-500/30">
      <div className="max-w-5xl mx-auto">
        
        {/* HEADER */}
        <header className="mb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter italic leading-none">
                Doa & <span className="text-emerald-400">Dzikir</span>
              </h2>
            </div>
            
            <div className="relative group w-full md:w-80">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-400 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Cari doa harian..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-slate-900/50 border border-slate-800 rounded-2xl outline-none focus:border-emerald-500 transition-all text-sm font-medium shadow-2xl"
              />
            </div>
          </div>
        </header>

        {/* CONTENT STATES */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="animate-spin text-emerald-500" size={40} />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 animate-pulse text-center">Fetching via ApiDev EQuran...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-500/5 border border-red-500/20 rounded-[3rem]">
            <p className="text-red-400 font-bold mb-4 italic">Waduh! Jalur ApiDev lagi buntu (HTML/404 Error).</p>
            <button onClick={fetchDoa} className="px-6 py-3 bg-red-500 text-white rounded-xl text-xs font-black uppercase italic hover:bg-red-600 transition-all active:scale-95">Coba Lagi Wak</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {filteredDoa.length > 0 ? (
              filteredDoa.map((doa) => (
                <div key={doa.id} className="bg-slate-900/40 border border-white/5 p-10 md:p-12 rounded-[3.5rem] backdrop-blur-3xl hover:border-emerald-500/30 transition-all duration-500 group relative overflow-hidden">
                  <div className="flex justify-between items-start mb-10 relative z-10">
                    <h3 className="text-2xl font-black uppercase italic tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                      {doa.doa}
                    </h3>
                  </div>
                  <p dir="rtl" className="text-4xl md:text-5xl leading-loose text-white text-right font-arabic mb-10 relative z-10 drop-shadow-lg">
                    {doa.ayat}
                  </p>
                  <div className="space-y-4 border-l-2 border-emerald-500/20 pl-8 relative z-10">
                    <p className="text-emerald-400/70 text-xs italic font-bold tracking-wide">{doa.latin}</p>
                    <p className="text-slate-400 text-lg leading-relaxed italic">&quot;{doa.artinya}&quot;</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 opacity-20 italic font-black uppercase tracking-widest">Doa tidak ditemukan...</div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}