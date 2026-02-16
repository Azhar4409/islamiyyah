"use client";

import { useEffect, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { 
  Mail, 
  MapPin, 
  Send, 
  Instagram, 
  Youtube, 
  Facebook, 
  MessageCircle, 
  X 
} from "lucide-react";

// Ikon TikTok Manual
const TikTokIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

export default function KontakVeritas() {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ nama: "", subjek: "", pesan: "" });

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  const sendToWA = () => {
    const phone = "628123080881"; // Ganti nomor lo, Zhar!
    const text = `*SUBJEK: ${formData.subjek.toUpperCase()}*\n\nHalo Veritas! Saya *${formData.nama}*.\n\nPesan: ${formData.pesan}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
    setShowModal(false);
  };

  const sendToEmail = () => {
    const recipient = "veritasstudiocreative@gmail.com";
    const subject = `${formData.subjek} - dari ${formData.nama}`;
    const body = `Nama: ${formData.nama}\n\nPesan:\n${formData.pesan}`;
    
    // URL mailto standar & Gmail Web (Fallback)
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const start = Date.now();
    window.location.href = mailtoUrl;

    // Jika dalam 500ms tidak pindah aplikasi, buka Gmail Web di tab baru
    setTimeout(() => {
      if (Date.now() - start < 1000) {
        window.open(gmailUrl, "_blank");
      }
    }, 500);

    setShowModal(false);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white pt-28 pb-10 px-6 font-sans relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-4xl font-black italic uppercase tracking-tighter">
            Hubungi <span className="text-emerald-400">Kami</span>
          </h2>
          <p className="text-slate-500 text-[10px] mt-4 uppercase tracking-[0.4em] font-black">
            Veritas Creative Studio
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* BAGIAN KIRI: INFO & SOSMED LOGO */}
          <div className="space-y-8" data-aos="fade-right">
            <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[3.5rem] backdrop-blur-xl shadow-2xl">
              <h3 className="text-xl font-black italic uppercase text-emerald-400 mb-8 tracking-tighter">Contact Info</h3>
              
              <div className="space-y-8 mb-12">
                <div className="flex items-center gap-6 group">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl group-hover:border-emerald-500 transition-all">
                    <MapPin className="text-emerald-400 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Lokasi</p>
                    <p className="text-sm font-bold">Kota Cirebon, Jawa Barat</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 group">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl group-hover:border-emerald-500 transition-all">
                    <Mail className="text-emerald-400 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Email</p>
                    <p className="text-sm font-bold">veritasstudiocreative@gmail.com</p>
                  </div>
                </div>
              </div>

              {/* BARISAN LOGO SOSMED */}
              <div className="pt-8 border-t border-slate-800/50">
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-6 leading-none text-center lg:text-left">Social Media</p>
                <div className="flex flex-wrap justify-center lg:justify-start gap-4">
                  {[
                    { icon: <Instagram />, link: "https://www.instagram.com/azhar49.exe/" },
                    { icon: <Youtube />, link: "https://www.youtube.com/@azhar49shorts" },
                    { icon: <Facebook />, link: "https://facebook.com/azhar49.py" },
                    { icon: <TikTokIcon />, link: "https://www.tiktok.com/@azhar49.exe" }
                  ].map((soc, i) => (
                    <a 
                      key={i} 
                      href={soc.link} 
                      target="_blank" 
                      className="p-4 bg-slate-950 border border-slate-800 rounded-2xl hover:border-emerald-500 hover:text-emerald-400 transition-all transform hover:-translate-y-2 shadow-lg"
                    >
                      {soc.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* BAGIAN KANAN: FORM RINGKAS */}
          <div data-aos="fade-left">
            <div className="bg-slate-900/20 border border-slate-800 p-8 rounded-[3.5rem] space-y-6 shadow-2xl backdrop-blur-sm">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 ml-3 tracking-widest">Nama</label>
                <input 
                  type="text" 
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-5 text-sm focus:border-emerald-500 outline-none transition-all placeholder:text-slate-800" 
                  placeholder="Azhar Akmabs" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 ml-3 tracking-widest">Subjek</label>
                <input 
                  type="text" 
                  onChange={(e) => setFormData({...formData, subjek: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-5 text-sm focus:border-emerald-500 outline-none transition-all placeholder:text-slate-800" 
                  placeholder="Contoh: Project Website" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 ml-3 tracking-widest">Pesan</label>
                <textarea 
                  rows={4} 
                  onChange={(e) => setFormData({...formData, pesan: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-5 text-sm focus:border-emerald-500 outline-none transition-all resize-none placeholder:text-slate-800" 
                  placeholder="Halo Veritas, saya ingin..."
                ></textarea>
              </div>

              <button 
                onClick={() => setShowModal(true)}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-5 rounded-3xl transition-all uppercase tracking-[0.2em] flex items-center justify-center gap-3 italic"
              >
                <Send className="w-4 h-4" /> Kirim Pesan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL POPUP SELECTION */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[9999] flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] w-full max-w-sm relative shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white">
              <X size={20} />
            </button>
            <h4 className="text-xl font-black italic uppercase mb-8 text-center tracking-tighter">
              Kirim <span className="text-emerald-400">Melalui</span>
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={sendToWA}
                className="flex items-center justify-between p-5 bg-slate-950 border border-slate-800 rounded-2xl hover:border-emerald-500 group transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <span className="font-bold">WhatsApp</span>
                </div>
              </button>

              <button 
                onClick={sendToEmail}
                className="flex items-center justify-between p-5 bg-slate-950 border border-slate-800 rounded-2xl hover:border-emerald-500 group transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-emerald-400/10 rounded-lg group-hover:bg-emerald-400 group-hover:text-slate-950 transition-all">
                    <Mail className="w-6 h-6" />
                  </div>
                  <span className="font-bold">Email</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}