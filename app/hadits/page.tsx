"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, BookOpen, ArrowRight, Loader2 } from "lucide-react";

// --- INTERFACES ---
interface HaditsData {
  number: number;
  id: string;
  arab: string;
}

interface ApiResponse {
  data: {
    hadiths: HaditsData[];
  };
}

export default function HaditsSearchPage() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<HaditsData[]>([]);
  const [loading, setLoading] = useState(false);
  const [book, setBook] = useState("bukhari");
  const [limit, setLimit] = useState(20);

  // FIX: Bungkus fungsi dengan useCallback biar dependency-nya stabil
  const loadData = useCallback(async (isSearch: boolean = false) => {
    setLoading(true);
    try {
      // Logic: Range dinamis. Pencarian ambil sample lebih besar (150), Jelajah sesuai limit
      const range = isSearch ? "1-150" : `1-${limit}`;
      const res = await fetch(`https://api.alquran.cloud/v1/surah`); // Ini contoh placeholder, sesuaikan endpoint gading.dev
      const fetchUrl = `https://api.hadith.gading.dev/books/${book}?range=${range}`;
      
      const response = await fetch(fetchUrl);
      const json: ApiResponse = await response.json();
      
      if (isSearch) {
        // Filter di sisi client berdasarkan keyword
        const filtered = json.data.hadiths.filter((h: HaditsData) => 
          h.id.toLowerCase().includes(keyword.toLowerCase())
        ).slice(0, 20);
        setResults(filtered);
      } else {
        setResults(json.data.hadiths);
      }
    } catch (error) {
      console.error("Gagal load data hadits:", error);
    } finally {
      setLoading(false);
    }
  }, [book, limit, keyword]); // Dependency fungsi loadData

  // FIX: useEffect sekarang aman karena dependency sudah lengkap dan loadData stabil
  useEffect(() => {
    if (!keyword) {
      loadData(false);
    }
  }, [book, limit, keyword, loadData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadData(true);
  };

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 pt-28 pb-20 px-6 font-sans selection:bg-emerald-500/30">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter italic">
            Explorer <span className="text-emerald-400">Hadits</span>
          </h2>
        </header>

        <div className="mb-16 space-y-6">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <select 
              value={book}
              onChange={(e) => { 
                setBook(e.target.value); 
                setKeyword(""); 
                setLimit(20); 
              }}
              className="bg-slate-900 border border-slate-800 p-5 rounded-3xl outline-none focus:border-emerald-500 font-bold text-sm cursor-pointer shadow-xl transition-all"
            >
              <option value="bukhari">HR. Bukhari</option>
              <option value="muslim">HR. Muslim</option>
              <option value="tirmidzi">HR. Tirmidzi</option>
              <option value="nasai">HR. Nasai</option>
              <option value="abu-dawud">HR. Abu Dawud</option>
            </select>
            
            <div className="relative flex-1 group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Cari tema (misal: Niat, Sholat)..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-16 pr-8 py-5 bg-slate-900 border border-slate-800 rounded-4xl outline-none focus:border-emerald-500 transition-all font-medium shadow-2xl"
              />
              <button 
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-500 text-slate-950 p-3 rounded-2xl hover:bg-emerald-400 transition-all shadow-lg active:scale-95"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <ArrowRight size={20} />}
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2 px-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
              {keyword ? `Hasil pencarian: "${keyword}"` : `Jelajah Hadits ${book.replace('-', ' ')}`}
            </span>
          </div>
        </div>

        <div className="space-y-10">
          {results.length > 0 ? (
            results.map((h, i) => (
              <div key={`${h.number}-${i}`} className="bg-slate-900/40 border border-slate-800 p-10 rounded-[3.5rem] relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-500 shadow-xl">
                <div className="flex justify-between items-center mb-8">
                  <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 font-black text-xs">
                    {h.number}
                  </div>
                  <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic">{book.replace('-', ' ')}</div>
                </div>
                
                <p className="text-3xl text-right font-arabic leading-[2.2] text-white mb-10 italic">
                  {h.arab}
                </p>
                
                <div className="border-l-2 border-emerald-500/20 pl-6">
                  <p className="text-slate-400 text-lg leading-relaxed italic font-medium">
                    &quot;{h.id}&quot;
                  </p>
                </div>
              </div>
            ))
          ) : !loading && (
            <div className="text-center py-20 opacity-20 italic font-black uppercase tracking-[0.5em]">
              Tidak Ada Data
            </div>
          )}

          {!keyword && !loading && results.length > 0 && (
            <div className="flex justify-center pt-10">
              <button 
                onClick={() => setLimit(prev => prev + 20)}
                className="group flex items-center gap-3 bg-slate-900 border border-slate-800 px-10 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white hover:border-emerald-500 transition-all shadow-2xl active:scale-95"
              >
                Muat Lebih Banyak <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-20 animate-pulse text-slate-600 font-black uppercase text-[10px] tracking-widest italic">
              Sinkronisasi Database Hadits...
            </div>
          )}
        </div>
      </div>
    </main>
  );
}