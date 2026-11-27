export interface AlphabetItem {
  letter: string;
  lower: string;
  word: string;
  syllableDisplay: string;
  emoji: string;
  pronunciationCue: string;
  colorBg: string;
  colorAccent: string;
  hint: string;
}

export interface NumberItem {
  value: number;
  word: string;
  objectName: string;
  emoji: string;
  colorBg: string;
  colorAccent: string;
}

export interface SyllableFamily {
  id: string;
  consonant: string;
  label: string;
  syllables: string[];
  colorBg: string;
  colorAccent: string;
}

export interface SyllableWordChallenge {
  id: string;
  word: string;
  parts: [string, string];
  emoji: string;
  sentence: string;
  hint: string;
}

export interface SimpleSentenceItem {
  id: string;
  sentence: string;
  words: string[];
  syllables: string[];
  emoji: string;
  topic: string;
}

export interface EarlyColorItem {
  id: string;
  name: string;
  hex: string;
  textDark?: boolean;
  example: string;
  emoji: string;
}

export interface EarlyShapeItem {
  id: 'lingkaran' | 'persegi' | 'segitiga' | 'bintang' | 'hati' | 'persegi-panjang';
  name: string;
  sidesLabel: string;
  example: string;
  color: string;
  hint: string;
}

export interface PuzzleTheme {
  id: string;
  title: string;
  bgColor: string;
  accentColor: string;
  description: string;
}

export interface EarlyStoryPage {
  title: string;
  text: string;
  sceneEmoji: string;
  accentBg: string;
}

export interface EarlyStory {
  id: string;
  title: string;
  genre: 'Dongeng Bergambar' | 'Cerita Fabel' | 'Cerita Moral';
  coverUrl: string;
  summary: string;
  moral: string;
  durationLabel: string;
  pages: EarlyStoryPage[];
}

export interface EarlyBadgeDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  colorBg: string;
  targetLabel: string;
}

export interface EarlyTrophyDef {
  id: string;
  title: string;
  minStars: number;
  description: string;
  emoji: string;
  colorBg: string;
}

export const ALPHABET_ITEMS: AlphabetItem[] = [
  { letter: 'A', lower: 'a', word: 'Apel', syllableDisplay: 'A-pel', emoji: '🍎', pronunciationCue: 'A, untuk Apel merah yang manis', colorBg: '#FFE8E8', colorAccent: '#DC2626', hint: 'Buah merah bulat yang renyah!' },
  { letter: 'B', lower: 'b', word: 'Bola', syllableDisplay: 'Bo-la', emoji: '⚽', pronunciationCue: 'B, untuk Bola yang bisa ditendang', colorBg: '#E0F2FE', colorAccent: '#0284C7', hint: 'Mainan bulat untuk bermain di lapangan!' },
  { letter: 'C', lower: 'c', word: 'Ceri', syllableDisplay: 'Ce-ri', emoji: '🍒', pronunciationCue: 'C, untuk Ceri mungil berpasangan', colorBg: '#FCE7F3', colorAccent: '#DB2777', hint: 'Buah kecil merah yang punya tangkai!' },
  { letter: 'D', lower: 'd', word: 'Domba', syllableDisplay: 'Dom-ba', emoji: '🐑', pronunciationCue: 'D, untuk Domba berbulu lembut', colorBg: '#FEF3C7', colorAccent: '#D97706', hint: 'Hewan putih berbulu halus seperti kapas!' },
  { letter: 'E', lower: 'e', word: 'Elang', syllableDisplay: 'E-lang', emoji: '🦅', pronunciationCue: 'E, untuk Elang yang terbang tinggi', colorBg: '#EDE9FE', colorAccent: '#7C3AED', hint: 'Burung gagah yang terbang tinggi di langit!' },
  { letter: 'F', lower: 'f', word: 'Foto', syllableDisplay: 'Fo-to', emoji: '📷', pronunciationCue: 'F, untuk Foto kenangan bersama keluarga', colorBg: '#DCFCE7', colorAccent: '#087C3B', hint: 'Dipakai untuk memotret senyum ceria!' },
  { letter: 'G', lower: 'g', word: 'Gajah', syllableDisplay: 'Ga-jah', emoji: '🐘', pronunciationCue: 'G, untuk Gajah yang punya belalai panjang', colorBg: '#E0E7FF', colorAccent: '#4338CA', hint: 'Hewan besar bertelinga lebar dan berbelalai!' },
  { letter: 'H', lower: 'h', word: 'Harimau', syllableDisplay: 'Ha-ri-mau', emoji: '🐯', pronunciationCue: 'H, untuk Harimau belang oranye', colorBg: '#FFEDD5', colorAccent: '#EA580C', hint: 'Kucing besar berbulu loreng oranye!' },
  { letter: 'I', lower: 'i', word: 'Ikan', syllableDisplay: 'I-kan', emoji: '🐟', pronunciationCue: 'I, untuk Ikan yang berenang di air', colorBg: '#CFFAFE', colorAccent: '#0891B2', hint: 'Hewan bersirip yang berenang di sungai!' },
  { letter: 'J', lower: 'j', word: 'Jeruk', syllableDisplay: 'Je-ruk', emoji: '🍊', pronunciationCue: 'J, untuk Jeruk segar kaya vitamin', colorBg: '#FEF3C7', colorAccent: '#F58220', hint: 'Buah oranye yang manis dan segar!' },
  { letter: 'K', lower: 'k', word: 'Kucing', syllableDisplay: 'Ku-cing', emoji: '🐱', pronunciationCue: 'K, untuk Kucing lucu bersuara meong', colorBg: '#FCE7F3', colorAccent: '#BE185D', hint: 'Hewan peliharaan lucu yang suka bilang meong!' },
  { letter: 'L', lower: 'l', word: 'Lebah', syllableDisplay: 'Le-bah', emoji: '🐝', pronunciationCue: 'L, untuk Lebah penghasil madu', colorBg: '#FEF9C3', colorAccent: '#CA8A04', hint: 'Serangga kuning hitam yang membuat madu!' },
  { letter: 'M', lower: 'm', word: 'Mangga', syllableDisplay: 'Mang-ga', emoji: '🥭', pronunciationCue: 'M, untuk Mangga harum dan manis', colorBg: '#DCFCE7', colorAccent: '#15803D', hint: 'Buah kuning hijau kesukaan banyak anak!' },
  { letter: 'N', lower: 'n', word: 'Nanas', syllableDisplay: 'Na-nas', emoji: '🍍', pronunciationCue: 'N, untuk Nanas bermahkota daun', colorBg: '#FEF3C7', colorAccent: '#D97706', hint: 'Buah kuning segar yang punya mahkota hijau!' },
  { letter: 'O', lower: 'o', word: 'Obeng', syllableDisplay: 'O-beng', emoji: '🪛', pronunciationCue: 'O, untuk Obeng alat memperbaiki mainan', colorBg: '#E0F2FE', colorAccent: '#0369A1', hint: 'Alat pertukangan yang dimulai dari huruf bulat O!' },
  { letter: 'P', lower: 'p', word: 'Pisang', syllableDisplay: 'Pi-sang', emoji: '🍌', pronunciationCue: 'P, untuk Pisang kuning lembut', colorBg: '#FEF9C3', colorAccent: '#CA8A04', hint: 'Buah kuning melengkung kesukaan monyet!' },
  { letter: 'Q', lower: 'q', word: 'Quran', syllableDisplay: 'Qu-ran', emoji: '📖', pronunciationCue: 'Q, untuk Quran kitab bacaan mulia', colorBg: '#DCFCE7', colorAccent: '#087C3B', hint: 'Huruf Q berbentuk bulat dengan ekor kecil!' },
  { letter: 'R', lower: 'r', word: 'Rumah', syllableDisplay: 'Ru-mah', emoji: '🏡', pronunciationCue: 'R, untuk Rumah Baca Almahyra', colorBg: '#FFEDD5', colorAccent: '#EA580C', hint: 'Tempat hangat untuk tinggal dan membaca!' },
  { letter: 'S', lower: 's', word: 'Sapi', syllableDisplay: 'Sa-pi', emoji: '🐄', pronunciationCue: 'S, untuk Sapi penghasil susu sehat', colorBg: '#E0F2FE', colorAccent: '#0284C7', hint: 'Hewan bertotol hitam putih penghasil susu!' },
  { letter: 'T', lower: 't', word: 'Topi', syllableDisplay: 'To-pi', emoji: '🧢', pronunciationCue: 'T, untuk Topi pelindung kepala dari panas', colorBg: '#EDE9FE', colorAccent: '#7C3AED', hint: 'Dipakai di kepala saat bermain di luar!' },
  { letter: 'U', lower: 'u', word: 'Ular', syllableDisplay: 'U-lar', emoji: '🐍', pronunciationCue: 'U, untuk Ular panjang berwarna hijau', colorBg: '#DCFCE7', colorAccent: '#16A34A', hint: 'Hewan panjang melata yang hurufnya melengkung!' },
  { letter: 'V', lower: 'v', word: 'Vas', syllableDisplay: 'Vas', emoji: '🏺', pronunciationCue: 'V, untuk Vas tempat bunga indah', colorBg: '#FCE7F3', colorAccent: '#DB2777', hint: 'Wadah cantik untuk menaruh bunga di meja!' },
  { letter: 'W', lower: 'w', word: 'Wortel', syllableDisplay: 'Wor-tel', emoji: '🥕', pronunciationCue: 'W, untuk Wortel oranye kesukaan kelinci', colorBg: '#FFEDD5', colorAccent: '#EA580C', hint: 'Sayuran oranye yang menyehatkan mata!' },
  { letter: 'X', lower: 'x', word: 'Xilofon', syllableDisplay: 'Xi-lo-fon', emoji: '🎼', pronunciationCue: 'X, untuk Xilofon alat musik warna-warni', colorBg: '#E0E7FF', colorAccent: '#4F46E5', hint: 'Alat musik pukul warna-warni yang merdu!' },
  { letter: 'Y', lower: 'y', word: 'Yoyo', syllableDisplay: 'Yo-yo', emoji: '🪀', pronunciationCue: 'Y, untuk Yoyo mainan naik turun', colorBg: '#FFE4E6', colorAccent: '#E11D48', hint: 'Mainan bulat bertali yang bisa naik turun!' },
  { letter: 'Z', lower: 'z', word: 'Zebra', syllableDisplay: 'Ze-bra', emoji: '🦓', pronunciationCue: 'Z, untuk Zebra berbelang hitam putih', colorBg: '#F1F5F9', colorAccent: '#334155', hint: 'Hewan mirip kuda dengan garis hitam putih!' },
];

export const NUMBER_ITEMS: NumberItem[] = [
  { value: 1, word: 'Satu', objectName: 'Apel', emoji: '🍎', colorBg: '#FFE8E8', colorAccent: '#DC2626' },
  { value: 2, word: 'Dua', objectName: 'Bintang', emoji: '⭐', colorBg: '#FEF9C3', colorAccent: '#CA8A04' },
  { value: 3, word: 'Tiga', objectName: 'Bola', emoji: '⚽', colorBg: '#E0F2FE', colorAccent: '#0284C7' },
  { value: 4, word: 'Empat', objectName: 'Kupu-kupu', emoji: '🦋', colorBg: '#EDE9FE', colorAccent: '#7C3AED' },
  { value: 5, word: 'Lima', objectName: 'Bunga', emoji: '🌻', colorBg: '#FEF3C7', colorAccent: '#D97706' },
  { value: 6, word: 'Enam', objectName: 'Ikan', emoji: '🐟', colorBg: '#CFFAFE', colorAccent: '#0891B2' },
  { value: 7, word: 'Tujuh', objectName: 'Balon', emoji: '🎈', colorBg: '#FCE7F3', colorAccent: '#DB2777' },
  { value: 8, word: 'Delapan', objectName: 'Jeruk', emoji: '🍊', colorBg: '#FFEDD5', colorAccent: '#EA580C' },
  { value: 9, word: 'Sembilan', objectName: 'Daun', emoji: '🍃', colorBg: '#DCFCE7', colorAccent: '#087C3B' },
  { value: 10, word: 'Sepuluh', objectName: 'Buku', emoji: '📘', colorBg: '#DBEAFE', colorAccent: '#1D4ED8' },
  { value: 11, word: 'Sebelas', objectName: 'Stroberi', emoji: '🍓', colorBg: '#FFE4E6', colorAccent: '#E11D48' },
  { value: 12, word: 'Dua Belas', objectName: 'Pisang', emoji: '🍌', colorBg: '#FEF9C3', colorAccent: '#CA8A04' },
  { value: 13, word: 'Tiga Belas', objectName: 'Wortel', emoji: '🥕', colorBg: '#FFEDD5', colorAccent: '#EA580C' },
  { value: 14, word: 'Empat Belas', objectName: 'Hati', emoji: '💚', colorBg: '#DCFCE7', colorAccent: '#15803D' },
  { value: 15, word: 'Lima Belas', objectName: 'Lebah', emoji: '🐝', colorBg: '#FEF3C7', colorAccent: '#B45309' },
  { value: 16, word: 'Enam Belas', objectName: 'Awan', emoji: '☁️', colorBg: '#E0F2FE', colorAccent: '#0284C7' },
  { value: 17, word: 'Tujuh Belas', objectName: 'Permen', emoji: '🍬', colorBg: '#FCE7F3', colorAccent: '#BE185D' },
  { value: 18, word: 'Delapan Belas', objectName: 'Kue', emoji: '🧁', colorBg: '#F3E8FF', colorAccent: '#7C3AED' },
  { value: 19, word: 'Sembilan Belas', objectName: 'Bintang Kecil', emoji: '🌟', colorBg: '#FEF9C3', colorAccent: '#D97706' },
  { value: 20, word: 'Dua Puluh', objectName: 'Tunas Hijau', emoji: '🌱', colorBg: '#DCFCE7', colorAccent: '#087C3B' },
];

export const SYLLABLE_FAMILIES: SyllableFamily[] = [
  { id: 'ba', consonant: 'B', label: 'ba - bi - bu - be - bo', syllables: ['ba', 'bi', 'bu', 'be', 'bo'], colorBg: '#DCFCE7', colorAccent: '#087C3B' },
  { id: 'ca', consonant: 'C', label: 'ca - ci - cu - ce - co', syllables: ['ca', 'ci', 'cu', 'ce', 'co'], colorBg: '#E0F2FE', colorAccent: '#0284C7' },
  { id: 'da', consonant: 'D', label: 'da - di - du - de - do', syllables: ['da', 'di', 'du', 'de', 'do'], colorBg: '#FEF3C7', colorAccent: '#D97706' },
  { id: 'ga', consonant: 'G', label: 'ga - gi - gu - ge - go', syllables: ['ga', 'gi', 'gu', 'ge', 'go'], colorBg: '#FCE7F3', colorAccent: '#DB2777' },
  { id: 'ja', consonant: 'J', label: 'ja - ji - ju - je - jo', syllables: ['ja', 'ji', 'ju', 'je', 'jo'], colorBg: '#FFEDD5', colorAccent: '#EA580C' },
  { id: 'ka', consonant: 'K', label: 'ka - ki - ku - ke - ko', syllables: ['ka', 'ki', 'ku', 'ke', 'ko'], colorBg: '#EDE9FE', colorAccent: '#7C3AED' },
  { id: 'la', consonant: 'L', label: 'la - li - lu - le - lo', syllables: ['la', 'li', 'lu', 'le', 'lo'], colorBg: '#CFFAFE', colorAccent: '#0891B2' },
  { id: 'ma', consonant: 'M', label: 'ma - mi - mu - me - mo', syllables: ['ma', 'mi', 'mu', 'me', 'mo'], colorBg: '#FFE4E6', colorAccent: '#E11D48' },
  { id: 'pa', consonant: 'P', label: 'pa - pi - pu - pe - po', syllables: ['pa', 'pi', 'pu', 'pe', 'po'], colorBg: '#FEF9C3', colorAccent: '#CA8A04' },
  { id: 'ra', consonant: 'R', label: 'ra - ri - ru - re - ro', syllables: ['ra', 'ri', 'ru', 're', 'ro'], colorBg: '#DCFCE7', colorAccent: '#15803D' },
  { id: 'sa', consonant: 'S', label: 'sa - si - su - se - so', syllables: ['sa', 'si', 'su', 'se', 'so'], colorBg: '#DBEAFE', colorAccent: '#1D4ED8' },
  { id: 'ta', consonant: 'T', label: 'ta - ti - tu - te - to', syllables: ['ta', 'ti', 'tu', 'te', 'to'], colorBg: '#F3E8FF', colorAccent: '#9333EA' },
];

export const SYLLABLE_WORDS: SyllableWordChallenge[] = [
  { id: 'w-baju', word: 'baju', parts: ['ba', 'ju'], emoji: '👕', sentence: 'Baju baru warna biru.', hint: 'Gabungkan suku kata "ba" dan "ju"!' },
  { id: 'w-bola', word: 'bola', parts: ['bo', 'la'], emoji: '⚽', sentence: 'Budi main bola di taman.', hint: 'Dimulai dari "bo" lalu "la"!' },
  { id: 'w-buku', word: 'buku', parts: ['bu', 'ku'], emoji: '📘', sentence: 'Aku suka baca buku.', hint: 'Benda untuk dibaca: "bu" + "ku"!' },
  { id: 'w-biru', word: 'biru', parts: ['bi', 'ru'], emoji: '💙', sentence: 'Langit pagi berwarna biru.', hint: 'Warna langit cerah: "bi" + "ru"!' },
  { id: 'w-sapi', word: 'sapi', parts: ['sa', 'pi'], emoji: '🐄', sentence: 'Sapi makan rumput hijau.', hint: 'Hewan penghasil susu: "sa" + "pi"!' },
  { id: 'w-kuda', word: 'kuda', parts: ['ku', 'da'], emoji: '🐴', sentence: 'Kuda berlari sangat cepat.', hint: 'Hewan pelari kencang: "ku" + "da"!' },
  { id: 'w-roti', word: 'roti', parts: ['ro', 'ti'], emoji: '🍞', sentence: 'Ibu membuat roti hangat.', hint: 'Makanan pagi yang lembut: "ro" + "ti"!' },
  { id: 'w-topi', word: 'topi', parts: ['to', 'pi'], emoji: '🧢', sentence: 'Topi ini melindungi kepala.', hint: 'Dipakai di kepala: "to" + "pi"!' },
  { id: 'w-mata', word: 'mata', parts: ['ma', 'ta'], emoji: '👀', sentence: 'Mata untuk melihat dunia.', hint: 'Indra penglihatan: "ma" + "ta"!' },
  { id: 'w-meja', word: 'meja', parts: ['me', 'ja'], emoji: '🪑', sentence: 'Buku ditaruh di atas meja.', hint: 'Tempat menulis dan belajar: "me" + "ja"!' },
  { id: 'w-gigi', word: 'gigi', parts: ['gi', 'gi'], emoji: '🦷', sentence: 'Rajin sikat gigi setiap hari.', hint: 'Dua suku kata yang sama: "gi" + "gi"!' },
  { id: 'w-dadu', word: 'dadu', parts: ['da', 'du'], emoji: '🎲', sentence: 'Dadu berbentuk kotak kecil.', hint: 'Mainan kotak bertitik: "da" + "du"!' },
];

export const SIMPLE_SENTENCES: SimpleSentenceItem[] = [
  { id: 's-1', sentence: 'Ini bola biru.', words: ['Ini', 'bola', 'biru'], syllables: ['I-ni', 'bo-la', 'bi-ru'], emoji: '⚽', topic: 'Bermain' },
  { id: 's-2', sentence: 'Ibu baca buku.', words: ['Ibu', 'baca', 'buku'], syllables: ['I-bu', 'ba-ca', 'bu-ku'], emoji: '📖', topic: 'Keluarga' },
  { id: 's-3', sentence: 'Budi beli roti.', words: ['Budi', 'beli', 'roti'], syllables: ['Bu-di', 'be-li', 'ro-ti'], emoji: '🍞', topic: 'Sarapan' },
  { id: 's-4', sentence: 'Sapi makan rumput.', words: ['Sapi', 'makan', 'rumput'], syllables: ['Sa-pi', 'ma-kan', 'rum-put'], emoji: '🐄', topic: 'Hewan' },
  { id: 's-5', sentence: 'Rani suka apel.', words: ['Rani', 'suka', 'apel'], syllables: ['Ra-ni', 'su-ka', 'a-pel'], emoji: '🍎', topic: 'Buah' },
  { id: 's-6', sentence: 'Topi baru adik.', words: ['Topi', 'baru', 'adik'], syllables: ['To-pi', 'ba-ru', 'a-dik'], emoji: '🧢', topic: 'Keluarga' },
  { id: 's-7', sentence: 'Ikan berenang cepat.', words: ['Ikan', 'berenang', 'cepat'], syllables: ['I-kan', 'be-re-nang', 'ce-pat'], emoji: '🐟', topic: 'Alam' },
  { id: 's-8', sentence: 'Aku sayang mama.', words: ['Aku', 'sayang', 'mama'], syllables: ['A-ku', 'sa-yang', 'ma-ma'], emoji: '💛', topic: 'Keluarga' },
];

export const COLOR_ITEMS: EarlyColorItem[] = [
  { id: 'merah', name: 'Merah', hex: '#EF4444', example: 'seperti buah apel dan stroberi', emoji: '🍎' },
  { id: 'biru', name: 'Biru', hex: '#08A9EF', example: 'seperti langit cerah dan air laut', emoji: '🌊' },
  { id: 'kuning', name: 'Kuning', hex: '#FFC51B', textDark: true, example: 'seperti matahari dan buah pisang', emoji: '🌻' },
  { id: 'hijau', name: 'Hijau', hex: '#087C3B', example: 'seperti daun segar di kebun Almahyra', emoji: '🍃' },
  { id: 'oranye', name: 'Oranye', hex: '#F58220', example: 'seperti buah jeruk dan wortel', emoji: '🍊' },
  { id: 'ungu', name: 'Ungu', hex: '#8B5CF6', example: 'seperti buah anggur yang manis', emoji: '🍇' },
  { id: 'merah-muda', name: 'Merah Muda', hex: '#EC4899', example: 'seperti kelopak bunga mawar', emoji: '🌸' },
  { id: 'cokelat', name: 'Cokelat', hex: '#92400E', example: 'seperti batang pohon dan kayu', emoji: '🪵' },
];

export const SHAPE_ITEMS: EarlyShapeItem[] = [
  { id: 'lingkaran', name: 'Lingkaran', sidesLabel: 'Bulat tanpa sudut', example: 'seperti roda sepeda dan bola', color: '#08A9EF', hint: 'Bentuknya bulat penuh melingkar!' },
  { id: 'persegi', name: 'Persegi', sidesLabel: '4 sisi sama panjang', example: 'seperti kotak kado dan saputangan', color: '#087C3B', hint: 'Punya empat sisi yang semuanya sama panjang!' },
  { id: 'segitiga', name: 'Segitiga', sidesLabel: '3 sisi & 3 sudut', example: 'seperti atap rumah dan potongan semangka', color: '#F58220', hint: 'Punya tiga sudut lancip seperti atap rumah!' },
  { id: 'bintang', name: 'Bintang', sidesLabel: '5 ujung bersinar', example: 'seperti bintang di langit malam', color: '#EAB308', hint: 'Punya lima ujung runcing yang bersinar!' },
  { id: 'hati', name: 'Hati', sidesLabel: 'Bentuk kasih sayang', example: 'seperti lambang cinta keluarga', color: '#EC4899', hint: 'Bentuk tanda kasih sayang berwarna ceria!' },
  { id: 'persegi-panjang', name: 'Persegi Panjang', sidesLabel: '4 sisi, 2 panjang & 2 pendek', example: 'seperti buku cerita dan pintu rumah', color: '#8B5CF6', hint: 'Mirip kotak tapi lebih panjang seperti buku!' },
];

export const PUZZLE_THEMES: PuzzleTheme[] = [
  { id: 'rumah', title: 'Rumah Baca Ceria', bgColor: '#E0F2FE', accentColor: '#087C3B', description: 'Susun 4 potongan gambar Rumah Baca Almahyra!' },
  { id: 'kucing', title: 'Kucing Sahabat', bgColor: '#FEF3C7', accentColor: '#F58220', description: 'Susun 4 potongan gambar kucing lucu!' },
  { id: 'roket', title: 'Roket Bintang', bgColor: '#EDE9FE', accentColor: '#7C3AED', description: 'Susun 4 potongan gambar roket menuju bintang!' },
  { id: 'kupu', title: 'Kupu-Kupu Taman', bgColor: '#FCE7F3', accentColor: '#DB2777', description: 'Susun 4 potongan gambar kupu-kupu cantik!' },
];

export const EARLY_STORIES: EarlyStory[] = [
  {
    id: 'story-layangan-bintang',
    title: 'Layang-Layang Bintang di Desa Grontol',
    genre: 'Dongeng Bergambar',
    coverUrl: '/images/paud_dongeng_bintang_1795691856402.jpg',
    summary: 'Rani dan Adit membuat layang-layang berbentuk bintang bersama-sama untuk diterbangkan di dekat teras baca.',
    moral: 'Kerja sama membuat kegiatan bermain menjadi jauh lebih seru dan menyenangkan.',
    durationLabel: '3 Menit',
    pages: [
      {
        title: 'Pagi Cerah di Taman',
        text: 'Pagi ini matahari bersinar cerah. Rani dan Adit membawa kertas kuning, lem, dan benang ke teras Rumah Baca Almahyra.',
        sceneEmoji: '🌞',
        accentBg: '#FEF9C3',
      },
      {
        title: 'Membuat Bintang Kuning',
        text: 'Rani menggunting bentuk bintang dengan hati-hati. Adit membantu mengikat benang dengan rapi. Wah, layang-layang bintangnya indah sekali!',
        sceneEmoji: '⭐',
        accentBg: '#E0F2FE',
      },
      {
        title: 'Terbang Tinggi di Langit',
        text: 'Angin sepoi-sepoi bertiup lembut. Wuuush! Layang-layang bintang melayang tinggi di atas sawah hijau sambil berkilau.',
        sceneEmoji: '🪁',
        accentBg: '#DCFCE7',
      },
      {
        title: 'Berbagi Senyum Bersama',
        text: 'Teman-teman datang dan ikut bergantian memegang benang layangan. Semua tertawa gembira karena belajar dan bermain bersama.',
        sceneEmoji: '🌈',
        accentBg: '#FFEDD5',
      },
    ],
  },
  {
    id: 'story-kancil-kura',
    title: 'Kancil dan Kura-Kura Berbagi Apel',
    genre: 'Cerita Fabel',
    coverUrl: '/images/paud_fabel_kancil_1795691856408.jpg',
    summary: 'Kancil yang lincah dan Kura-Kura yang sabar menemukan keranjang apel di tepi sungai lalu membaginya bersama.',
    moral: 'Berbagi dengan teman membuat hati tenang dan persahabatan semakin erat.',
    durationLabel: '3 Menit',
    pages: [
      {
        title: 'Pertemuan di Tepi Sungai',
        text: 'Di tepi sungai yang jernih, Kancil bertemu Kura-Kura yang sedang berjalan santai menikmati udara pagi.',
        sceneEmoji: '🦌',
        accentBg: '#DCFCE7',
      },
      {
        title: 'Lima Apel Merah Segar',
        text: 'Mereka melihat lima buah apel merah yang jatuh di bawah pohon rindang. Kancil melompat senang, "Wah, apelnya segar sekali!"',
        sceneEmoji: '🍎',
        accentBg: '#FFE8E8',
      },
      {
        title: 'Menghitung dan Berbagi',
        text: 'Kura-Kura berkata lembut, "Ayo kita hitung dan bagi rata, lalu sisanya kita berikan pada burung kecil di dahan."',
        sceneEmoji: '🐢',
        accentBg: '#FEF9C3',
      },
      {
        title: 'Pesta Buah Sahabat Hutan',
        text: 'Kancil, Kura-Kura, dan burung kecil makan apel bersama sambil tertawa riang. Apel terasa lebih manis saat dinikmati bersama!',
        sceneEmoji: '🦋',
        accentBg: '#E0F2FE',
      },
    ],
  },
  {
    id: 'story-berbagi-buku',
    title: 'Giliran Membaca di Teras Almahyra',
    genre: 'Cerita Moral',
    coverUrl: '/images/paud_moral_berbagi_1795691857008.jpg',
    summary: 'Tiga sahabat kecil belajar antre, berbagi buku bergambar, dan merawat bunga matahari bersama di teras baca.',
    moral: 'Sabar menunggu giliran dan mau berbagi membuat semua teman merasa disayang.',
    durationLabel: '3 Menit',
    pages: [
      {
        title: 'Satu Buku Bergambar Seru',
        text: 'Nadia, Bima, dan Sari sama-sama ingin melihat buku cerita bergambar kucing yang baru tiba di rak Rumah Baca Almahyra.',
        sceneEmoji: '📚',
        accentBg: '#E0F2FE',
      },
      {
        title: 'Membaca Bersama Lebih Seru',
        text: 'Nadia mengajak teman-temannya duduk melingkar di tikar. "Ayo kita lihat gambarnya bersama-sama!" katanya ramah.',
        sceneEmoji: '🤝',
        accentBg: '#DCFCE7',
      },
      {
        title: 'Menyiram Bunga Matahari',
        text: 'Selesai membaca, Sari mengambil gembor biru untuk menyiram bunga matahari. Bima membantu merapikan buku kembali ke rak.',
        sceneEmoji: '🌻',
        accentBg: '#FEF3C7',
      },
      {
        title: 'Teras Bersih dan Hati Gembira',
        text: 'Kak Alma tersenyum bangga dan memberi mereka stiker bintang. Berbagi dan merapikan barang membuat semua senang!',
        sceneEmoji: '⭐',
        accentBg: '#FCE7F3',
      },
    ],
  },
  {
    id: 'story-pelangi-hujan',
    title: 'Awan Kecil dan Pelangi Tujuh Warna',
    genre: 'Dongeng Bergambar',
    coverUrl: '/images/paud_dongeng_bintang_1795691856402.jpg',
    summary: 'Awan kecil bernama Pipi menurunkan hujan rintik-rintik agar bunga-bunga di kebun kembali segar dan muncul pelangi.',
    moral: 'Setiap kebaikan kecil yang kita lakukan membawa keindahan bagi sekitar.',
    durationLabel: '3 Menit',
    pages: [
      {
        title: 'Awan Kecil Bernama Pipi',
        text: 'Di langit biru, ada awan putih mungil bernama Pipi. Ia melihat bunga matahari di kebun terlihat layu karena haus.',
        sceneEmoji: '☁️',
        accentBg: '#E0F2FE',
      },
      {
        title: 'Rintik Hujan Lembut',
        text: 'Tik, tik, tik! Pipi menurunkan tetes air hujan yang lembut. Tanah dan daun-daun minum air dengan senang hati.',
        sceneEmoji: '🌧️',
        accentBg: '#CFFAFE',
      },
      {
        title: 'Bunga Kembali Mekar',
        text: 'Tidak lama kemudian, bunga matahari kembali tegak dan tersenyum cerah. Kupu-kupu pun datang menari riang.',
        sceneEmoji: '🌻',
        accentBg: '#FEF3C7',
      },
      {
        title: 'Hadiah Pelangi Indah',
        text: 'Matahari menyapa tetes air yang tersisa. Muncullah pelangi tujuh warna di langit sebagai hadiah untuk kebaikan Pipi!',
        sceneEmoji: '🌈',
        accentBg: '#FCE7F3',
      },
    ],
  },
  {
    id: 'story-lebah-rajin',
    title: 'Bibi Lebah yang Suka Menolong',
    genre: 'Cerita Fabel',
    coverUrl: '/images/paud_fabel_kancil_1795691856408.jpg',
    summary: 'Bibi Lebah membantu semut kecil menyeberangi genangan air dengan sehelai daun kering.',
    moral: 'Menolong teman yang kesulitan adalah perbuatan mulia yang membahagiakan.',
    durationLabel: '3 Menit',
    pages: [
      {
        title: 'Semut Kecil Kebingungan',
        text: 'Setelah hujan reda, seekor semut kecil berdiri di pinggir genangan air. Ia ingin pulang ke sarangnya.',
        sceneEmoji: '🐜',
        accentBg: '#FFEDD5',
      },
      {
        title: 'Bibi Lebah Datang Membantu',
        text: 'Bzzz! Bibi Lebah terbang mendekat dan bertanya ramah, "Halo Semut, apakah kamu butuh bantuan?"',
        sceneEmoji: '🐝',
        accentBg: '#FEF9C3',
      },
      {
        title: 'Perahu Daun Hijau',
        text: 'Bibi Lebah menjatuhkan sehelai daun lebar di atas air. Semut kecil naik ke daun itu seperti naik perahu mini.',
        sceneEmoji: '🍃',
        accentBg: '#DCFCE7',
      },
      {
        title: 'Ucapan Terima Kasih',
        text: 'Semut kecil sampai dengan selamat. "Terima kasih, Bibi Lebah!" ucapnya riang. Bibi Lebah tersenyum bahagia.',
        sceneEmoji: '💛',
        accentBg: '#FCE7F3',
      },
    ],
  },
  {
    id: 'story-kata-ajaib',
    title: 'Tiga Kata Ajaib: Tolong, Maaf, Terima Kasih',
    genre: 'Cerita Moral',
    coverUrl: '/images/paud_moral_berbagi_1795691857008.jpg',
    summary: 'Dika belajar menggunakan tiga kata sopan setiap hari di rumah dan saat bermain bersama teman.',
    moral: 'Mengucapkan tolong, maaf, dan terima kasih menunjukkan anak yang santun dan hebat.',
    durationLabel: '3 Menit',
    pages: [
      {
        title: 'Kata Ajaib Pertama: Tolong',
        text: 'Dika tidak bisa menjangkau botol minumnya di meja. Ia berkata sopan, "Ibu, tolong ambilkan minum Dika ya."',
        sceneEmoji: '🙏',
        accentBg: '#E0F2FE',
      },
      {
        title: 'Kata Ajaib Kedua: Terima Kasih',
        text: 'Ibu tersenyum dan memberikan botol minumnya. Dika langsung menjawab dengan ceria, "Terima kasih banyak, Ibu!"',
        sceneEmoji: '😊',
        accentBg: '#DCFCE7',
      },
      {
        title: 'Kata Ajaib Ketiga: Maaf',
        text: 'Saat bermain balok, Dika tidak sengaja menyenggol menara adik. Dika segera berkata, "Maaf ya Dik, ayo kita susun lagi."',
        sceneEmoji: '🧱',
        accentBg: '#FEF3C7',
      },
      {
        title: 'Anak Sopan Disayang Semua',
        text: 'Adik tersenyum dan mereka membangun menara lebih tinggi. Tiga kata ajaib membuat rumah selalu hangat dan damai.',
        sceneEmoji: '🏡',
        accentBg: '#FFEDD5',
      },
    ],
  },
];

export const EARLY_BADGES: EarlyBadgeDef[] = [
  { id: 'badge-huruf-5', title: 'Sahabat Huruf', description: 'Mengenal atau menebalkan minimal 5 huruf A–Z.', emoji: '🔤', colorBg: '#FFE8E8', targetLabel: '5 Huruf' },
  { id: 'badge-huruf-15', title: 'Juara Alfabet', description: 'Menguasai 15 huruf A–Z dengan hebat!', emoji: '🏅', colorBg: '#FEF3C7', targetLabel: '15 Huruf' },
  { id: 'badge-angka-5', title: 'Jago Berhitung', description: 'Mengenal atau menghitung minimal 5 angka 1–20.', emoji: '🔢', colorBg: '#E0F2FE', targetLabel: '5 Angka' },
  { id: 'badge-baca-3', title: 'Pembaca Cilik', description: 'Merakit atau membaca 3 kata sederhana.', emoji: '📖', colorBg: '#DCFCE7', targetLabel: '3 Kata' },
  { id: 'badge-game-3', title: 'Bintang Permainan', description: 'Menyelesaikan 3 permainan edukasi.', emoji: '🎮', colorBg: '#EDE9FE', targetLabel: '3 Game' },
  { id: 'badge-kreasi-1', title: 'Seniman Cilik', description: 'Menyimpan 1 karya mewarnai atau gambar bebas.', emoji: '🎨', colorBg: '#FCE7F3', targetLabel: '1 Karya' },
  { id: 'badge-warna-bentuk', title: 'Detektif Warna & Bentuk', description: 'Mengenal minimal 4 warna dan 3 bentuk.', emoji: '🌈', colorBg: '#FFEDD5', targetLabel: '4 Warna + 3 Bentuk' },
  { id: 'badge-cerita-1', title: 'Pendengar Dongeng', description: 'Menyelesaikan minimal 1 cerita anak bergambar.', emoji: '📚', colorBg: '#CFFAFE', targetLabel: '1 Cerita' },
];

export const EARLY_TROPHIES: EarlyTrophyDef[] = [
  { id: 'trophy-tunas', title: 'Piala Tunas Ceria', minStars: 5, description: 'Meraih 5 bintang belajar pertama!', emoji: '🥉', colorBg: '#FFEDD5' },
  { id: 'trophy-bintang', title: 'Piala Bintang Kecil', minStars: 15, description: 'Meraih 15 bintang dari berbagai aktivitas!', emoji: '🥈', colorBg: '#E0F2FE' },
  { id: 'trophy-emas', title: 'Piala Juara Almahyra', minStars: 30, description: 'Meraih 30 bintang belajar penuh semangat!', emoji: '🏆', colorBg: '#FEF3C7' },
  { id: 'trophy-mahkota', title: 'Mahkota Pintar PAUD', minStars: 60, description: 'Meraih 60 bintang dan jadi teladan cilik!', emoji: '👑', colorBg: '#FCE7F3' },
];
