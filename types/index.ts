// types/index.ts
export interface SurahV2 {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
}

export interface AyatV2 {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: {
    [key: string]: string;
  };
  teksTajwid?: string;
}