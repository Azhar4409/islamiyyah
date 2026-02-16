export interface TajwidQuestion {
  id: number;
  ayat: string;
  surah: string;
  answers: string[];
  explanation: string;
}

export const TAJWID_DB: TajwidQuestion[] = [
  { 
    id: 1,
    ayat: "الَّذِينَ يُؤْمِنُونَ بِالْغَيْبِ وَيُقِيمُونَ الصَّلَاةَ",
    surah: "Al-Baqarah: 3",
    answers: ["Alif Lam Syamsiyah", "Alif Lam Qomariyah", "Mad Thabi'i"],
    explanation: "Syamsiyah (الَّذِينَ), Qomariyah (الْغَيْبِ), Mad Thabi'i (يُؤْمِنُونَ)."
  },
  { 
    id: 2,
    ayat: "وَمِمَّا رَزَقْنَاهُمْ يُنْفِقُونَ",
    surah: "Al-Baqarah: 3",
    answers: ["Ghunnah", "Qalqalah Sughra", "Ikhfa Haqiqi", "Mad Thabi'i"],
    explanation: "Ghunnah (مِمَّا), Qalqalah Sughra (رَزَقْ), Ikhfa Haqiqi (يُنْفِقُونَ)."
  },
  { 
    id: 3,
    ayat: "فِي قُلُوبِهِمْ مَرَضٌ فَزَادَهُمُ اللَّهُ مَرَضًا",
    surah: "Al-Baqarah: 10",
    answers: ["Idgham Mimi", "Ikhfa Haqiqi", "Mad Thabi'i"],
    explanation: "Idgham Mimi (هِمْ مَرَضٌ), Ikhfa (مَرَضًا فَ)."
  },
  { 
    id: 4,
    ayat: "خَتَمَ اللَّهُ عَلَىٰ قُلُوبِهِمْ وَعَلَىٰ سَمْعِهِمْ",
    surah: "Al-Baqarah: 7",
    answers: ["Lafdzul Jalalah Tafkhim", "Mad Thabi'i", "Izhar Syafawi"],
    explanation: "Lafdzul Jalalah Tafkhim (اللَّهُ), Izhar Syafawi (هِمْ وَ)."
  },
  { 
    id: 5,
    ayat: "وَبِالْآخِرَةِ هُمْ يُوقِنُونَ",
    surah: "Al-Baqarah: 4",
    answers: ["Alif Lam Qomariyah", "Izhar Syafawi", "Mad Thabi'i", "Mad Arid Lissukun"],
    explanation: "Qomariyah (الْآخِرَةِ), Izhar Syafawi (هُمْ يُ), Mad Arid Lissukun jika waqaf pada يُوقِنُونَ."
  },
  { 
    id: 6,
    ayat: "إِنَّ اللَّهَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
    surah: "Al-Baqarah: 20",
    answers: ["Ghunnah", "Ikhfa Haqiqi", "Mad Thabi'i"],
    explanation: "Ghunnah (إِنَّ), Ikhfa (شَيْءٍ قَ)."
  },
  { 
    id: 7,
    ayat: "كَمَا بَعَثْنَا فِيكُمْ رَسُولًا مِنْكُمْ",
    surah: "Al-Baqarah: 151",
    answers: ["Qalqalah Sughra", "Idgham Bigunnah", "Ikhfa Haqiqi"],
    explanation: "Qalqalah (بَعَثْ), Idgham Bigunnah (رَسُولًا مِنْ), Ikhfa (مِنْكُمْ)."
  },
  { 
    id: 8,
    ayat: "فَإِذَا أَمِنْتُمْ فَمَنْ تَمَتَّعَ بِالْعُمْرَةِ",
    surah: "Al-Baqarah: 196",
    answers: ["Ikhfa Haqiqi", "Ghunnah", "Alif Lam Qomariyah"],
    explanation: "Ikhfa (أَمِنْتُمْ), Ghunnah (تَمَتَّعَ), Qomariyah (الْعُمْرَةِ)."
  },
  { 
    id: 9,
    ayat: "يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ",
    surah: "Al-Baqarah: 183",
    answers: ["Mad Jaiz Munfasil", "Alif Lam Syamsiyah", "Mad Thabi'i"],
    explanation: "Mad Jaiz (يَا أَيُّهَا), Syamsiyah (الصِّيَامُ)."
  },
  { 
    id: 10,
    ayat: "وَأَنْفِقُوا فِي سَبِيلِ اللَّهِ",
    surah: "Al-Baqarah: 195",
    answers: ["Ikhfa Haqiqi", "Mad Thabi'i", "Lafdzul Jalalah Tarqiq"],
    explanation: "Ikhfa (أَنْفِقُوا), Lafdzul Jalalah Tarqiq karena didahului kasrah."
  },

  /* ====== PERBAIKAN KRITIS ====== */

  { 
    id: 11,
    ayat: "وَلَا تَقُولُوا لِمَنْ يُقْتَلُ فِي سَبِيلِ اللَّهِ أَمْوَاتٌ",
    surah: "Al-Baqarah: 154",
    answers: ["Qalqalah Sughra", "Idgham Bigunnah", "Izhar Halqi"],
    explanation: "Qalqalah (يُقْتَلُ), Idgham Bigunnah (مَنْ يُ), Izhar Halqi (أَمْوَاتٌ)."
  },
  { 
    id: 15,
    ayat: "لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا",
    surah: "Al-Baqarah: 286",
    answers: ["Mad Jaiz Munfasil", "Idgham Bigunnah", "Qalqalah Sughra"],
    explanation: "Mad Jaiz (نَسِينَا أَوْ), Idgham Bigunnah (إِنْ نَ), Qalqalah (أَخْطَأْ)."
  },
  { 
    id: 20,
    ayat: "وَإِنْ تُبْدُوا مَا فِي أَنْفُسِكُمْ أَوْ تُخْفُوهُ",
    surah: "Al-Baqarah: 284",
    answers: ["Ikhfa Haqiqi", "Qalqalah Sughra", "Izhar Syafawi"],
    explanation: "Ikhfa (إِنْ تُ), Qalqalah (تُبْدُوا), Izhar Syafawi (أَنْفُسِكُمْ أَوْ)."
  },
  { 
    id: 32,
    ayat: "فَمَنْ خَافَ مِنْ مُوصٍ جَنَفًا أَوْ إِثْمًا",
    surah: "Al-Baqarah: 182",
    answers: ["Izhar Halqi", "Idgham Mimi", "Ikhfa Haqiqi"],
    explanation: "Izhar (جَنَفًا أَوْ), Idgham Mimi (مِنْ مُوصٍ), Ikhfa (مُوصٍ جَ)."
  },
  { 
    id: 39,
    ayat: "يَا أَيُّهَا الَّذِينَ آمَنُوا ادْخُلُوا فِي السِّلْمِ كَافَّةً",
    surah: "Al-Baqarah: 208",
    answers: ["Mad Jaiz Munfasil", "Qalqalah Sughra", "Alif Lam Syamsiyah", "Ghunnah"],
    explanation: "Mad Jaiz (يَا أَيُّهَا), Qalqalah (ادْخُلُوا), Syamsiyah (السِّلْمِ), Ghunnah (كَافَّةً)."
  }
];
