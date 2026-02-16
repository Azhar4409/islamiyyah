"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import AOS from "aos";
import "aos/dist/aos.css";
import { MapPin, Navigation, Compass, AlertTriangle, Home } from "lucide-react";

// --- INTERFACES (STRICT TYPING) ---
interface OverpassElement {
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags: { name?: string };
}

interface OverpassResponse { 
  elements: OverpassElement[]; 
}

interface Mosque {
  name: string;
  lat: number;
  lon: number;
  distance: string;
  distanceValue: number;
}

// Dynamic Imports for Leaflet (No SSR)
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), { ssr: false });

import { useMap } from "react-leaflet";

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 16, { duration: 1.5 });
  }, [center, map]);
  return null;
}

export default function CariMasjidVeritas() {
  const [userLoc, setUserLoc] = useState<[number, number] | null>(null);
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeLoc, setActiveLoc] = useState<[number, number] | null>(null);
  const [L, setL] = useState<typeof import("leaflet") | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
    const initLeaflet = async () => {
      const Leaflet = await import("leaflet");
      setL(Leaflet);
    };
    initLeaflet();
  }, []);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return { text: d < 1 ? `${(d * 1000).toFixed(0)}m` : `${d.toFixed(1)}km`, value: d };
  };

  const fetchNearbyMosques = useCallback(async (lat: number, lng: number) => {
    if (!lat || !lng) return;
    setLoading(true);
    setError(null);

    if (abortControllerRef.current) abortControllerRef.current.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const query = `[out:json][timeout:15];(node["amenity"="place_of_worship"]["religion"="muslim"](around:3000,${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:3000,${lat},${lng});relation["amenity"="place_of_worship"]["religion"="muslim"](around:3000,${lat},${lng}););out center;`;
      
      const apiEndpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass.openstreetmap.ru/cgi/interpreter"
      ];

      let success = false;
      let lastError = "";

      for (const url of apiEndpoints) {
        if (success) break;
        try {
          const res = await fetch(`${url}?data=${encodeURIComponent(query)}`, { 
            signal: controller.signal,
          });

          if (res.status === 429) throw new Error("Server Sibuk (429)");
          if (!res.ok) throw new Error(`API Error: ${res.status}`);

          const data = (await res.json()) as OverpassResponse;
          
          const mapped: Mosque[] = data.elements
            .filter((el: OverpassElement) => el.tags?.name)
            .map((el: OverpassElement) => {
              const mLat = el.lat || el.center?.lat || 0;
              const mLon = el.lon || el.center?.lon || 0;
              const dist = calculateDistance(lat, lng, mLat, mLon);
              return { 
                name: el.tags.name || "Masjid Tanpa Nama", 
                lat: mLat, 
                lon: mLon, 
                distance: dist.text, 
                distanceValue: dist.value 
              };
            })
            .sort((a: Mosque, b: Mosque) => a.distanceValue - b.distanceValue)
            .slice(0, 15);

          setMosques(mapped);
          success = true;
        } catch (err: unknown) {
          if (err instanceof Error) {
            if (err.name === 'AbortError') return;
            lastError = err.message;
          }
          console.warn(`Endpoint ${url} gagal, mencoba endpoint lain...`);
        }
      }

      if (!success) throw new Error(lastError || "Semua server Overpass sibuk.");

    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Terjadi kesalahan sistem.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLoc([latitude, longitude]);
        setActiveLoc([latitude, longitude]);
        fetchNearbyMosques(latitude, longitude);
      }, () => setError("Gagal akses lokasi. Pastikan GPS aktif."));
    }
  }, [fetchNearbyMosques]);

  const getIcon = (color: "green" | "blue") => {
    if (!L) return undefined;
    const url = color === "green" 
      ? "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png"
      : "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png";
    
    return new L.Icon({
      iconUrl: url,
      shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white pt-24 pb-10 px-6 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR GUI */}
        <div className="lg:col-span-1" data-aos="fade-right">
          <div className="bg-slate-900/40 border border-white/5 p-8 rounded-[3rem] backdrop-blur-3xl sticky top-24 shadow-2xl h-fit">
            <div className="flex items-center gap-3 mb-8">
              <Compass className="text-emerald-400 animate-spin-slow" size={20} />
              <h2 className="text-xl font-black italic uppercase tracking-tighter">Nearby <span className="text-emerald-500">Mosque</span></h2>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex flex-col items-center py-10 gap-3">
                  <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic animate-pulse">Scanning Cirebon...</p>
                </div>
              ) : error ? (
                <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-center">
                   <AlertTriangle className="text-red-500 mx-auto mb-3" size={24} />
                   <p className="text-[10px] text-red-400 font-bold uppercase leading-relaxed">{error}</p>
                   <button onClick={() => userLoc && fetchNearbyMosques(userLoc[0], userLoc[1])} className="mt-4 text-[9px] font-black text-white underline uppercase">Coba Lagi</button>
                </div>
              ) : (
                mosques.map((m, i) => (
                <div key={i} onClick={() => setActiveLoc([m.lat, m.lon])} className={`group p-5 rounded-[2rem] border transition-all cursor-pointer ${activeLoc?.[0] === m.lat ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-slate-950/40 border-white/5 hover:border-emerald-500/30'}`}>
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex flex-col gap-1">
                      <h4 className="text-[11px] font-black uppercase group-hover:text-emerald-400 transition-colors leading-tight italic">{m.name}</h4>
                      <p className="text-[9px] text-slate-500 font-bold italic">Terdeteksi di sekitar kamu</p>
                    </div>
                    <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">{m.distance}</span>
                  </div>
                </div>
              )))}
            </div>
          </div>
        </div>

        {/* MAP CONTAINER */}
        <div className="lg:col-span-3 h-[75vh] bg-slate-900/40 border border-white/5 rounded-[4rem] overflow-hidden relative shadow-2xl" data-aos="fade-left">
          {userLoc && L ? (
            <MapContainer center={userLoc} zoom={15} zoomControl={false} style={{ height: "100%", width: "100%", filter: "invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)" }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {activeLoc && <ChangeView center={activeLoc} />}
              <Marker position={userLoc} icon={getIcon("blue")}><Popup>Lokasi Kamu</Popup></Marker>
              {mosques.map((m, i) => (
                <Marker key={i} position={[m.lat, m.lon]} icon={getIcon("green")}>
                  <Popup><div className="text-slate-950 font-black p-1 text-[10px] uppercase">{m.name}</div></Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4">
               <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 italic">Initializing GPS System...</p>
            </div>
          )}
          <div className="absolute top-8 right-8 z-[1000]">
            <button onClick={() => userLoc && setActiveLoc(userLoc)} className="bg-slate-950/80 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-emerald-400 hover:text-white transition-all shadow-2xl">
              <Navigation size={20} />
            </button>
          </div>
          <div className="absolute inset-0 pointer-events-none border-[20px] border-slate-950/90 rounded-[4rem] z-10" />
        </div>
      </div>
    </main>
  );
}