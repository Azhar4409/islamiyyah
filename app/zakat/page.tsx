"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import AOS from "aos";
import "aos/dist/aos.css";

type ZakatTab = "PENGHASILAN" | "PERUSAHAAN" | "PERDAGANGAN" | "EMAS";
type SubTabPerusahaan = "Jasa" | "Dagang/Industri";

export default function KalkulatorZakatVeritas() {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<ZakatTab>("PENGHASILAN");
  const [subTab, setSubTab] = useState<SubTabPerusahaan>("Jasa");
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Standar BAZNAS 2025
  const NISAB_TAHUN = 85685972; 
  const NISAB_BULAN = 7140498; 

  // States Input
  const [input1, setInput1] = useState(0); 
  const [input2, setInput2] = useState(0);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasilZakat = useMemo(() => {
    let total = 0;
    switch (tab) {
      case "PENGHASILAN":
        total = input1 + input2;
        return total >= NISAB_BULAN ? total * 0.025 : 0;
      case "PERUSAHAAN":
        total = subTab === "Jasa" ? input1 : input1 - input2;
        return total >= NISAB_TAHUN ? total * 0.025 : 0;
      case "PERDAGANGAN":
        total = input1 + input2;
        return total >= NISAB_TAHUN ? total * 0.025 : 0;
      case "EMAS":
        total = input1;
        return total >= NISAB_TAHUN ? total * 0.025 : 0;
      default: return 0;
    }
  }, [tab, subTab, input1, input2, NISAB_BULAN, NISAB_TAHUN]);

  return (
    <main className="min-h-screen bg-[#020617] text-slate-200 pt-28 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-white">
            Kalkulator <span className="text-emerald-400">Zakat</span>
          </h1>
          <p className="mt-4 text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em]">REF: BAZNAS SK NO. 13/2025</p>
        </header>

        {/* CUSTOM DROPDOWN VERITAS */}
        <div className="relative mb-12 max-w-sm mx-auto z-[100]" ref={dropdownRef}>
          <button onClick={() => setIsOpen(!isOpen)} className="w-full bg-emerald-950/20 border border-emerald-500/30 p-5 rounded-2xl flex justify-between items-center transition-all hover:bg-emerald-950/40">
            <span className="text-emerald-400 font-black uppercase tracking-widest text-xs">
              {tab === "PENGHASILAN" ? "ZAKAT PENGHASILAN" : tab === "PERUSAHAAN" ? "ZAKAT PERUSAHAAN" : tab === "PERDAGANGAN" ? "ZAKAT PERDAGANGAN" : "ZAKAT EMAS"}
            </span>
            <svg className={`w-4 h-4 text-emerald-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
          </button>
          {isOpen && (
            <div className="absolute w-full mt-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              {(["PENGHASILAN", "PERUSAHAAN", "PERDAGANGAN", "EMAS"] as ZakatTab[]).map((opt) => (
                <button key={opt} onClick={() => { setTab(opt); setIsOpen(false); setInput1(0); setInput2(0); }} className={`w-full text-left p-4 text-[10px] font-black uppercase tracking-widest transition-colors ${tab === opt ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:bg-white/5'}`}>
                  ZAKAT {opt}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-8 md:p-12 rounded-[3rem] backdrop-blur-xl">
          <div className="space-y-8">
            
            {/* ZAKAT PENGHASILAN */}
            {tab === "PENGHASILAN" && (
              <>
                <InputField label="Gaji saya per bulan" value={input1} onChange={setInput1} />
                <InputField label="Penghasilan lain-lain per bulan" value={input2} onChange={setInput2} />
                <DisplayField label="Jumlah penghasilan per bulan" value={input1 + input2} />
                <NisabBox label="Nisab per tahun" value={NISAB_TAHUN} />
                <NisabBox label="Nisab per bulan" value={NISAB_BULAN} />
              </>
            )}

            {/* ZAKAT PERUSAHAAN (ADA JASA & DAGANG) */}
            {tab === "PERUSAHAAN" && (
              <>
                <div className="flex gap-4 border-b border-slate-800 mb-6">
                  {(["Jasa", "Dagang/Industri"] as SubTabPerusahaan[]).map((t) => (
                    <button key={t} onClick={() => { setSubTab(t); setInput1(0); setInput2(0); }} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${subTab === t ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-500'}`}>{t}</button>
                  ))}
                </div>
                {subTab === "Jasa" ? (
                  <InputField label="Pendapatan sebelum pajak" value={input1} onChange={setInput1} />
                ) : (
                  <>
                    <InputField label="Aktiva Lancar" value={input1} onChange={setInput1} />
                    <InputField label="Pasiva Lancar" value={input2} onChange={setInput2} />
                    <DisplayField label="Jumlah (Aktiva - Pasiva)" value={input1 - input2} />
                  </>
                )}
                <NisabBox label="Nisab per tahun" value={NISAB_TAHUN} />
              </>
            )}

            {/* ZAKAT PERDAGANGAN */}
            {tab === "PERDAGANGAN" && (
              <>
                <InputField label="Aset Lancar (Modal)" value={input1} onChange={setInput1} />
                <InputField label="Laba (Keuntungan)" value={input2} onChange={setInput2} />
                <DisplayField label="Jumlah (Aset + Laba)" value={input1 + input2} />
                <NisabBox label="Nisab per tahun" value={NISAB_TAHUN} />
              </>
            )}

            {/* ZAKAT EMAS */}
            {tab === "EMAS" && (
              <>
                <InputField label="Nilai Emas saat ini (Rp)" value={input1} onChange={setInput1} />
                <NisabBox label="Nisab per tahun" value={NISAB_TAHUN} />
              </>
            )}

            {/* HASIL AKHIR */}
            <div className="mt-12 p-10 bg-emerald-500/10 border border-emerald-500/20 rounded-[2.5rem] text-center shadow-2xl shadow-emerald-500/5">
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] mb-4">Wajib Zakat Dikeluarkan</p>
              <div className="text-5xl md:text-7xl font-black text-white italic tracking-tighter">
                Rp {hasilZakat.toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Helpers
function InputField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 font-mono text-sm">Rp.</span>
        <input type="number" value={value === 0 ? "" : value} onChange={(e) => onChange(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 p-5 pl-14 rounded-2xl focus:border-emerald-500 outline-none font-mono text-white transition-all placeholder:text-slate-800" placeholder="0" />
      </div>
    </div>
  );
}

function DisplayField({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-2 group">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">{label}</label>
      <div className="bg-slate-950/50 border border-slate-800 p-5 rounded-2xl font-mono text-emerald-400 flex justify-between items-center transition-all hover:border-emerald-500/30">
        <span className="text-sm">Rp.</span>
        <span className="text-xl font-black">{value.toLocaleString('id-ID')}</span>
      </div>
    </div>
  );
}

function NisabBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-2 opacity-60">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</label>
      <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex justify-between items-center">
        <span className="text-slate-600 font-mono text-sm">Rp.</span>
        <span className="text-white font-mono text-sm">{value.toLocaleString('id-ID')}</span>
      </div>
      <p className="text-[8px] text-emerald-600 italic font-bold tracking-tighter">SK Ketua BAZNAS No. 13 Tahun 2025</p>
    </div>
  );
}