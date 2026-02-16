export interface AyatSoal {
  id: number;
  surah: string;
  ayat: number;
  correctOrder: string[];
  scrambledOrder: string[];
}

export const SUSUN_AYAT_DB: AyatSoal[] = [
  {
    id: 1,
    surah: "Al-Ikhlas",
    ayat: 1,
    correctOrder: ["قُلْ", "هُوَ", "اللَّهُ", "أَحَدٌ"],
    scrambledOrder: ["أَحَدٌ", "قُلْ", "اللَّهُ", "هُوَ"]
  },
  {
    id: 2,
    surah: "Al-Falaq",
    ayat: 1,
    correctOrder: ["قُلْ", "أَعُوذُ", "بِرَبِّ", "الْفَلَقِ"],
    scrambledOrder: ["بِرَبِّ", "الْفَلَقِ", "قُلْ", "أَعُوذُ"]
  },
  {
    id: 3,
    surah: "An-Nas",
    ayat: 1,
    correctOrder: ["قُلْ", "أَعُوذُ", "بِرَبِّ", "النَّاسِ"],
    scrambledOrder: ["النَّاسِ", "قُلْ", "أَعُوذُ", "بِرَبِّ"]
  },
  {
    id: 4,
    surah: "Al-Kautsar",
    ayat: 1,
    correctOrder: ["إِنَّا", "أَعْطَيْنَاكَ", "الْكَوْثَرَ"],
    scrambledOrder: ["الْكَوْثَرَ", "إِنَّا", "أَعْطَيْنَاكَ"]
  },
  {
    id: 5,
    surah: "Al-Ashr",
    ayat: 1,
    correctOrder: ["وَالْعَصْرِ"],
    scrambledOrder: ["وَالْعَصْرِ"]
  },
  {
    id: 6,
    surah: "Al-Lahab",
    ayat: 1,
    correctOrder: ["تَبَّتْ", "يَدَا", "أَبِي", "لَهَبٍ", "وَتَبَّ"],
    scrambledOrder: ["لَهَبٍ", "يَدَا", "وَتَبَّ", "تَبَّتْ", "أَبِي"]
  },
  {
    id: 7,
    surah: "An-Nashr",
    ayat: 1,
    correctOrder: ["إِذَا", "جَاءَ", "نَصْرُ", "اللَّهِ", "وَالْفَتْحُ"],
    scrambledOrder: ["نَصْرُ", "إِذَا", "جَاءَ", "وَالْفَتْحُ", "اللَّهِ"]
  },
  {
    id: 8,
    surah: "Al-Kafirun",
    ayat: 1,
    correctOrder: ["قُلْ", "يَا", "أَيُّهَا", "الْكَافِرُونَ"],
    scrambledOrder: ["الْكَافِرُونَ", "قُلْ", "أَيُّهَا", "يَا"]
  },
  {
    id: 9,
    surah: "Al-Ma'un",
    ayat: 1,
    correctOrder: ["أَرَأَيْتَ", "الَّذِي", "يُكَذِّبُ", "بِالدِّينِ"],
    scrambledOrder: ["يُكَذِّبُ", "أَرَأَيْتَ", "بِالدِّينِ", "الَّذِي"]
  },
  {
    id: 10,
    surah: "Al-Fil",
    ayat: 1,
    correctOrder: ["أَلَمْ", "تَرَ", "كَيْفَ", "فَعَلَ", "رَبُّكَ", "بِأَصْحَابِ", "الْفِيلِ"],
    scrambledOrder: ["بِأَصْحَابِ", "فَعَلَ", "كَيْفَ", "أَلَمْ", "الْفِيلِ", "رَبُّكَ", "تَرَ"]
  }
];