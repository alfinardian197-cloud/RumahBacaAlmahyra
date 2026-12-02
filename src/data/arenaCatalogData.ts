// Complete educational datasets for Arena Bermain Rumah Baca Almahyra (Categories A–M)
// Includes >= 20 fruits, >= 20 vegetables, all 13 professions, animals across 5 habitats,
// everyday objects, Indonesian culture, English basics, colors, shapes & sizes, and toy Rupiah currency.

export interface FruitOrVeggieItem {
  id: string;
  name: string;
  kind: 'buah' | 'sayur';
  emoji: string;
  color: string;
  fact: string;
}

export const ARENA_FRUITS: FruitOrVeggieItem[] = [
  { id: 'buah-apel', name: 'Apel', kind: 'buah', emoji: '🍎', color: '#EF4444', fact: 'Apel berwarna merah atau hijau, rasanya manis dan renyah.' },
  { id: 'buah-pisang', name: 'Pisang', kind: 'buah', emoji: '🍌', color: '#FACC15', fact: 'Pisang berkulit kuning dan kaya energi untuk bermain.' },
  { id: 'buah-jeruk', name: 'Jeruk', kind: 'buah', emoji: '🍊', color: '#F97316', fact: 'Jeruk segar kaya vitamin C agar tubuh tetap sehat.' },
  { id: 'buah-mangga', name: 'Mangga', kind: 'buah', emoji: '🥭', color: '#F59E0B', fact: 'Mangga matang beraroma harum dan manis sekali.' },
  { id: 'buah-anggur', name: 'Anggur', kind: 'buah', emoji: '🍇', color: '#8B5CF6', fact: 'Anggur tumbuh bergerombol seperti manik-manik ungu.' },
  { id: 'buah-semangka', name: 'Semangka', kind: 'buah', emoji: '🍉', color: '#16A34A', fact: 'Semangka besar, kulitnya hijau, isinya merah berair.' },
  { id: 'buah-stroberi', name: 'Stroberi', kind: 'buah', emoji: '🍓', color: '#E11D48', fact: 'Stroberi kecil berwarna merah dengan bintik biji di luar.' },
  { id: 'buah-nanas', name: 'Nanas', kind: 'buah', emoji: '🍍', color: '#EAB308', fact: 'Nanas memiliki mahkota daun hijau di atas kepalanya.' },
  { id: 'buah-pepaya', name: 'Pepaya', kind: 'buah', emoji: '🧡', color: '#FB923C', fact: 'Pepaya berwarna oranye lembut dan baik untuk perut.' },
  { id: 'buah-alpukat', name: 'Alpukat', kind: 'buah', emoji: '🥑', color: '#4D7C0F', fact: 'Alpukat lembut berwarna hijau dengan satu biji besar di tengah.' },
  { id: 'buah-melon', name: 'Melon', kind: 'buah', emoji: '🍈', color: '#84CC16', fact: 'Melon berbentuk bulat dan rasanya manis menyegarkan.' },
  { id: 'buah-pir', name: 'Pir', kind: 'buah', emoji: '🍐', color: '#A3E635', fact: 'Pir berbentuk seperti lonceng manis berwarna hijau kekuningan.' },
  { id: 'buah-ceri', name: 'Ceri', kind: 'buah', emoji: '🍒', color: '#DC2626', fact: 'Ceri mungil berwarna merah cerah dan sering bertangkai dua.' },
  { id: 'buah-kiwi', name: 'Kiwi', kind: 'buah', emoji: '🥝', color: '#65A30D', fact: 'Kiwi berkulit cokelat halus dengan isi hijau berbiji hitam kecil.' },
  { id: 'buah-kelapa', name: 'Kelapa', kind: 'buah', emoji: '🥥', color: '#92400E', fact: 'Air kelapa muda segar sekali diminum saat siang hari.' },
  { id: 'buah-persik', name: 'Persik', kind: 'buah', emoji: '🍑', color: '#FB7185', fact: 'Buah persik berkulit lembut berwarna merah muda kekuningan.' },
  { id: 'buah-lemon', name: 'Lemon', kind: 'buah', emoji: '🍋', color: '#FDE047', fact: 'Lemon berwarna kuning cerah dengan rasa asam menyegarkan.' },
  { id: 'buah-bluberi', name: 'Bluberi', kind: 'buah', emoji: '🫐', color: '#2563EB', fact: 'Bluberi mungil berwarna biru tua dan baik untuk mata.' },
  { id: 'buah-rambutan', name: 'Rambutan', kind: 'buah', emoji: '🔴', color: '#B91C1C', fact: 'Rambutan buah khas Indonesia yang kulitnya berambut merah.' },
  { id: 'buah-manggis', name: 'Manggis', kind: 'buah', emoji: '🟣', color: '#7E22CE', fact: 'Manggis berkulit ungu tua dan isinya putih manis seperti salju.' },
  { id: 'buah-durian', name: 'Durian', kind: 'buah', emoji: '🦔', color: '#CA8A04', fact: 'Durian dijuluki raja buah dengan kulit berduri dan aroma khas.' },
  { id: 'buah-jambu', name: 'Jambu', kind: 'buah', emoji: '🍏', color: '#22C55E', fact: 'Jambu air dan jambu biji renyah serta kaya vitamin.' },
];

export const ARENA_VEGETABLES: FruitOrVeggieItem[] = [
  { id: 'sayur-wortel', name: 'Wortel', kind: 'sayur', emoji: '🥕', color: '#F97316', fact: 'Wortel oranye renyah sangat baik untuk kesehatan mata.' },
  { id: 'sayur-brokoli', name: 'Brokoli', kind: 'sayur', emoji: '🥦', color: '#15803D', fact: 'Brokoli bentuknya seperti pohon hijau mini yang menyehatkan.' },
  { id: 'sayur-bayam', name: 'Bayam', kind: 'sayur', emoji: '🥬', color: '#16A34A', fact: 'Bayam berdaun hijau segar membuat tubuh kuat dan bertenaga.' },
  { id: 'sayur-tomat', name: 'Tomat', kind: 'sayur', emoji: '🍅', color: '#EF4444', fact: 'Tomat merah bulat sering dimasak dalam sup sayur yang lezat.' },
  { id: 'sayur-jagung', name: 'Jagung', kind: 'sayur', emoji: '🌽', color: '#EAB308', fact: 'Jagung memiliki biji kuning manis yang tersusun rapi.' },
  { id: 'sayur-terong', name: 'Terong', kind: 'sayur', emoji: '🍆', color: '#7C3AED', fact: 'Terong berwarna ungu mengilap dan lembut saat dimasak.' },
  { id: 'sayur-kentang', name: 'Kentang', kind: 'sayur', emoji: '🥔', color: '#B45309', fact: 'Kentang tumbuh di dalam tanah dan mengenyangkan.' },
  { id: 'sayur-timun', name: 'Timun', kind: 'sayur', emoji: '🥒', color: '#22C55E', fact: 'Timun hijau panjang rasanya segar dan mengandung banyak air.' },
  { id: 'sayur-cabai', name: 'Cabai', kind: 'sayur', emoji: '🌶️', color: '#DC2626', fact: 'Cabai berwarna merah atau hijau dengan rasa pedas.' },
  { id: 'sayur-bawang-merah', name: 'Bawang Merah', kind: 'sayur', emoji: '🧅', color: '#BE185D', fact: 'Bawang merah membuat masakan ibu beraroma harum.' },
  { id: 'sayur-bawang-putih', name: 'Bawang Putih', kind: 'sayur', emoji: '🧄', color: '#A8A29E', fact: 'Bawang putih berbentuk siung putih untuk bumbu dapur sehat.' },
  { id: 'sayur-kubis', name: 'Kubis', kind: 'sayur', emoji: '🥗', color: '#4ADE80', fact: 'Kubis memiliki lapisan daun bulat yang renyah.' },
  { id: 'sayur-labu', name: 'Labu', kind: 'sayur', emoji: '🎃', color: '#EA580C', fact: 'Labu kuning berukuran besar dan rasanya manis lembut.' },
  { id: 'sayur-paprika', name: 'Paprika', kind: 'sayur', emoji: '🫑', color: '#16A34A', fact: 'Paprika berwarna hijau, kuning, atau merah dan tidak pedas.' },
  { id: 'sayur-jamur', name: 'Jamur', kind: 'sayur', emoji: '🍄', color: '#92400E', fact: 'Jamur tiram dan kancing berbentuk seperti payung kecil.' },
  { id: 'sayur-kacang-polong', name: 'Kacang Polong', kind: 'sayur', emoji: '🫛', color: '#22C55E', fact: 'Biji kacang polong hijau berbaris rapi di dalam kulitnya.' },
  { id: 'sayur-ubi', name: 'Ubi Jalar', kind: 'sayur', emoji: '🍠', color: '#9D174D', fact: 'Ubi jalar manis dan lezat saat dikukus hangat.' },
  { id: 'sayur-kangkung', name: 'Kangkung', kind: 'sayur', emoji: '🌿', color: '#15803D', fact: 'Kangkung berbatang hijau berongga dan sangat populer di Indonesia.' },
  { id: 'sayur-sawi', name: 'Sawi Hijau', kind: 'sayur', emoji: '🌱', color: '#4D7C0F', fact: 'Sawi hijau segar sering menemani mi ayam dan sayur bening.' },
  { id: 'sayur-buncis', name: 'Buncis', kind: 'sayur', emoji: '🫛', color: '#65A30D', fact: 'Buncis hijau ramping renyah saat ditumis bersama wortel.' },
  { id: 'sayur-lobak', name: 'Lobak', kind: 'sayur', emoji: '🤍', color: '#64748B', fact: 'Lobak berwarna putih bersih dan sering ada di soto Bandung.' },
  { id: 'sayur-kacang-panjang', name: 'Kacang Panjang', kind: 'sayur', emoji: '🎍', color: '#16A34A', fact: 'Kacang panjang berwarna hijau dan panjang seperti tali.' },
];

export interface ProfessionItem {
  id: string;
  name: string;
  emoji: string;
  workplace: string;
  tool: string;
  toolEmoji: string;
  description: string;
}

export const ARENA_PROFESSIONS: ProfessionItem[] = [
  { id: 'prof-guru', name: 'Guru', emoji: '👩‍🏫', workplace: 'Sekolah', tool: 'Papan Tulis & Buku', toolEmoji: '📚', description: 'Guru membimbing anak-anak belajar membaca, berhitung, dan berkarya.' },
  { id: 'prof-dokter', name: 'Dokter', emoji: '👩‍⚕️', workplace: 'Rumah Sakit', tool: 'Stetoskop', toolEmoji: '🩺', description: 'Dokter memeriksa kesehatan dan menolong orang yang sedang sakit.' },
  { id: 'prof-polisi', name: 'Polisi', emoji: '👮', workplace: 'Kantor Polisi', tool: 'Peluit & Rambu', toolEmoji: '🚦', description: 'Polisi menjaga keamanan dan mengatur lalu lintas di jalan.' },
  { id: 'prof-pemadam', name: 'Pemadam Kebakaran', emoji: '👨‍🚒', workplace: 'Pos Pemadam', tool: 'Selang Air & Mobil Pemadam', toolEmoji: '🚒', description: 'Pemadam kebakaran sigap memadamkan api dan menyelamatkan warga.' },
  { id: 'prof-petani', name: 'Petani', emoji: '👨‍🌾', workplace: 'Sawah & Kebun', tool: 'Cangkul & Caping', toolEmoji: '🌾', description: 'Petani menanam padi, buah, dan sayuran segar untuk kita semua.' },
  { id: 'prof-nelayan', name: 'Nelayan', emoji: '🎣', workplace: 'Laut & Pantai', tool: 'Perahu & Jaring', toolEmoji: '⛵', description: 'Nelayan melaut menangkap ikan segar untuk makanan bergizi.' },
  { id: 'prof-pilot', name: 'Pilot', emoji: '👨‍✈️', workplace: 'Bandara', tool: 'Pesawat Terbang', toolEmoji: '✈️', description: 'Pilot menerbangkan pesawat membawa penumpang melintasi awan.' },
  { id: 'prof-koki', name: 'Koki', emoji: '👨‍🍳', workplace: 'Dapur Restoran', tool: 'Wajan & Topi Koki', toolEmoji: '🍳', description: 'Koki memasak makanan lezat dan sehat untuk banyak orang.' },
  { id: 'prof-pedagang', name: 'Pedagang', emoji: '🧑‍💼', workplace: 'Pasar & Toko', tool: 'Timbangan & Kasir', toolEmoji: '⚖️', description: 'Pedagang melayani pembeli buah, sayur, dan kebutuhan sehari-hari.' },
  { id: 'prof-penjahit', name: 'Penjahit', emoji: '🪡', workplace: 'Rumah Jahit', tool: 'Mesin Jahit & Benang', toolEmoji: '🧵', description: 'Penjahit merancang dan menjahit baju rapi untuk dipakai.' },
  { id: 'prof-tentara', name: 'Tentara', emoji: '🪖', workplace: 'Markas Pertahanan', tool: 'Helm & Kompas', toolEmoji: '🧭', description: 'Tentara bertugas menjaga kedaulatan dan membantu saat bencana.' },
  { id: 'prof-masinis', name: 'Masinis', emoji: '🚆', workplace: 'Stasiun Kereta', tool: 'Kereta Api', toolEmoji: '🚂', description: 'Masinis mengemudikan kereta api dengan aman di atas rel.' },
  { id: 'prof-dokter-hewan', name: 'Dokter Hewan', emoji: '🩺', workplace: 'Klinik Hewan', tool: 'Obat & Perawatan Hewan', toolEmoji: '🐾', description: 'Dokter hewan merawat kucing, kelinci, dan hewan lain agar sehat.' },
];

export interface AnimalItem {
  id: string;
  name: string;
  emoji: string;
  category: 'darat' | 'air' | 'udara' | 'ternak' | 'liar';
  habitatGroup: 'Darat' | 'Air' | 'Udara';
  habitatName: string;
  habitatEmoji: string;
  food: string;
  foodEmoji: string;
  soundWord: string;
  soundSentence: string;
}

export const ARENA_ANIMALS: AnimalItem[] = [
  { id: 'hewan-kucing', name: 'Kucing', emoji: '🐱', category: 'darat', habitatGroup: 'Darat', habitatName: 'Rumah', habitatEmoji: '🏠', food: 'Ikan', foodEmoji: '🐟', soundWord: 'Meong meong!', soundSentence: 'Kucing bersuara meong meong!' },
  { id: 'hewan-sapi', name: 'Sapi', emoji: '🐄', category: 'ternak', habitatGroup: 'Darat', habitatName: 'Padang Rumput', habitatEmoji: '🌾', food: 'Rumput', foodEmoji: '🌿', soundWord: 'Moo moo!', soundSentence: 'Sapi bersuara moo moo!' },
  { id: 'hewan-ayam', name: 'Ayam', emoji: '🐓', category: 'ternak', habitatGroup: 'Darat', habitatName: 'Kandang', habitatEmoji: '🏡', food: 'Biji Jagung', foodEmoji: '🌽', soundWord: 'Kukuruyuk!', soundSentence: 'Ayam jantan berkokok kukuruyuk!' },
  { id: 'hewan-kambing', name: 'Kambing', emoji: '🐐', category: 'ternak', habitatGroup: 'Darat', habitatName: 'Peternakan', habitatEmoji: '🌾', food: 'Daun Hijau', foodEmoji: '🍃', soundWord: 'Mbeek mbeek!', soundSentence: 'Kambing bersuara mbeek mbeek!' },
  { id: 'hewan-bebek', name: 'Bebek', emoji: '🦆', category: 'ternak', habitatGroup: 'Air', habitatName: 'Kolam', habitatEmoji: '💧', food: 'Pelet & Cacing', foodEmoji: '🌾', soundWord: 'Kwek kwek!', soundSentence: 'Bebek bersuara kwek kwek!' },
  { id: 'hewan-kelinci', name: 'Kelinci', emoji: '🐰', category: 'darat', habitatGroup: 'Darat', habitatName: 'Taman', habitatEmoji: '🌳', food: 'Wortel', foodEmoji: '🥕', soundWord: 'Hop hop!', soundSentence: 'Kelinci melompat hop hop suka wortel!' },
  { id: 'hewan-gajah', name: 'Gajah', emoji: '🐘', category: 'liar', habitatGroup: 'Darat', habitatName: 'Hutan', habitatEmoji: '🌲', food: 'Pisang & Daun', foodEmoji: '🍌', soundWord: 'Preeet!', soundSentence: 'Gajah bersuara keras lewat belalainya!' },
  { id: 'hewan-singa', name: 'Singa', emoji: '🦁', category: 'liar', habitatGroup: 'Darat', habitatName: 'Sabana', habitatEmoji: '🏜️', food: 'Daging', foodEmoji: '🥩', soundWord: 'Grrr aumm!', soundSentence: 'Singa mengaum aumm dengan gagah!' },
  { id: 'hewan-monyet', name: 'Monyet', emoji: '🐵', category: 'liar', habitatGroup: 'Darat', habitatName: 'Pohon Hutan', habitatEmoji: '🌴', food: 'Pisang', foodEmoji: '🍌', soundWord: 'Uu aa uu aa!', soundSentence: 'Monyet bersuara uu aa uu aa!' },
  { id: 'hewan-katak', name: 'Katak', emoji: '🐸', category: 'air', habitatGroup: 'Air', habitatName: 'Kolam Teratai', habitatEmoji: '🪷', food: 'Serangga Kecil', foodEmoji: '🦟', soundWord: 'Krok krok!', soundSentence: 'Katak bernyanyi krok krok saat hujan!' },
  { id: 'hewan-ikan', name: 'Ikan', emoji: '🐟', category: 'air', habitatGroup: 'Air', habitatName: 'Laut & Sungai', habitatEmoji: '🌊', food: 'Plankton', foodEmoji: '🫧', soundWord: 'Blub blub!', soundSentence: 'Ikan berenang di air blub blub!' },
  { id: 'hewan-lumba', name: 'Lumba-lumba', emoji: '🐬', category: 'air', habitatGroup: 'Air', habitatName: 'Lautan Luas', habitatEmoji: '🌊', food: 'Ikan Kecil', foodEmoji: '🐟', soundWord: 'Ciiit klik!', soundSentence: 'Lumba-lumba pintar melompat di laut!' },
  { id: 'hewan-kura', name: 'Penyu', emoji: '🐢', category: 'air', habitatGroup: 'Air', habitatName: 'Pantai & Laut', habitatEmoji: '🏖️', food: 'Rumput Laut', foodEmoji: '🌿', soundWord: 'Ssshh!', soundSentence: 'Penyu berenang tenang membawa tempurungnya!' },
  { id: 'hewan-burung', name: 'Burung', emoji: '🐦', category: 'udara', habitatGroup: 'Udara', habitatName: 'Sarang di Pohon', habitatEmoji: '🪺', food: 'Biji-bijian', foodEmoji: '🌾', soundWord: 'Cuit cuit!', soundSentence: 'Burung berkicau cuit cuit di pagi hari!' },
  { id: 'hewan-kupu', name: 'Kupu-kupu', emoji: '🦋', category: 'udara', habitatGroup: 'Udara', habitatName: 'Taman Bunga', habitatEmoji: '🌺', food: 'Nektar Bunga', foodEmoji: '🌸', soundWord: 'Flap flap!', soundSentence: 'Kupu-kupu terbang indah di taman bunga!' },
  { id: 'hewan-lebah', name: 'Lebah', emoji: '🐝', category: 'udara', habitatGroup: 'Udara', habitatName: 'Sarang Madu', habitatEmoji: '🍯', food: 'Sari Bunga', foodEmoji: '🌻', soundWord: 'Bzzz bzzz!', soundSentence: 'Lebah mendengung bzzz bzzz membuat madu!' },
  { id: 'hewan-elang', name: 'Elang', emoji: '🦅', category: 'udara', habitatGroup: 'Udara', habitatName: 'Langit & Tebing', habitatEmoji: '⛰️', food: 'Ikan & Hewan Kecil', foodEmoji: '🐟', soundWord: 'Kiiik!', soundSentence: 'Elang terbang tinggi mengepakkan sayap lebar!' },
  { id: 'hewan-panda', name: 'Panda', emoji: '🐼', category: 'liar', habitatGroup: 'Darat', habitatName: 'Hutan Bambu', habitatEmoji: '🎋', food: 'Bambu', foodEmoji: '🎍', soundWord: 'Nyam nyam!', soundSentence: 'Panda lucu suka mengunyah bambu hijau!' },
];

export interface EverydayObjectItem {
  id: string;
  name: string;
  emoji: string;
  group: 'Rumah' | 'Sekolah' | 'Transportasi' | 'Alat Makan' | 'Pakaian' | 'Mainan' | 'Kebersihan';
  usage: string;
  usageEmoji: string;
}

export const ARENA_EVERYDAY_OBJECTS: EverydayObjectItem[] = [
  { id: 'benda-kasur', name: 'Tempat Tidur', emoji: '🛏️', group: 'Rumah', usage: 'Istirahat & tidur malam', usageEmoji: '🌙' },
  { id: 'benda-lampu', name: 'Lampu', emoji: '💡', group: 'Rumah', usage: 'Menerangi ruangan gelap', usageEmoji: '✨' },
  { id: 'benda-jam', name: 'Jam Dinding', emoji: '⏰', group: 'Rumah', usage: 'Melihat waktu & jam', usageEmoji: '🕒' },
  { id: 'benda-pensil', name: 'Pensil', emoji: '✏️', group: 'Sekolah', usage: 'Menulis & menggambar', usageEmoji: '📝' },
  { id: 'benda-buku', name: 'Buku Cerita', emoji: '📖', group: 'Sekolah', usage: 'Membaca ilmu & dongeng', usageEmoji: '🧠' },
  { id: 'benda-tas', name: 'Tas Sekolah', emoji: '🎒', group: 'Sekolah', usage: 'Membawa buku ke sekolah', usageEmoji: '🏫' },
  { id: 'benda-bus', name: 'Bus', emoji: '🚌', group: 'Transportasi', usage: 'Bepergian di jalan raya', usageEmoji: '🛣️' },
  { id: 'benda-kapal', name: 'Kapal', emoji: '🚢', group: 'Transportasi', usage: 'Berlayar di lautan', usageEmoji: '🌊' },
  { id: 'benda-pesawat', name: 'Pesawat', emoji: '✈️', group: 'Transportasi', usage: 'Terbang jauh di udara', usageEmoji: '☁️' },
  { id: 'benda-sendok', name: 'Sendok', emoji: '🥄', group: 'Alat Makan', usage: 'Menyuap nasi & sup', usageEmoji: '🍲' },
  { id: 'benda-gelas', name: 'Gelas', emoji: '🥛', group: 'Alat Makan', usage: 'Wadah minum air putih', usageEmoji: '💧' },
  { id: 'benda-piring', name: 'Piring', emoji: '🍽️', group: 'Alat Makan', usage: 'Wadah makanan sehat', usageEmoji: '🍱' },
  { id: 'benda-baju', name: 'Kaus Baju', emoji: '👕', group: 'Pakaian', usage: 'Melindungi tubuh setiap hari', usageEmoji: '🧥' },
  { id: 'benda-sepatu', name: 'Sepatu', emoji: '👟', group: 'Pakaian', usage: 'Melindungi kaki saat berjalan', usageEmoji: '👣' },
  { id: 'benda-topi', name: 'Topi', emoji: '🧢', group: 'Pakaian', usage: 'Melindungi kepala dari panas', usageEmoji: '☀️' },
  { id: 'benda-bola', name: 'Bola', emoji: '⚽', group: 'Mainan', usage: 'Bermain olahraga bersama teman', usageEmoji: '🏃' },
  { id: 'benda-boneka', name: 'Boneka Beruang', emoji: '🧸', group: 'Mainan', usage: 'Teman bermain imajinasi', usageEmoji: '💛' },
  { id: 'benda-balok', name: 'Balok Susun', emoji: '🧱', group: 'Mainan', usage: 'Membangun menara kreatif', usageEmoji: '🏰' },
  { id: 'benda-sikat-gigi', name: 'Sikat Gigi', emoji: '🪥', group: 'Kebersihan', usage: 'Membersihkan gigi pagi & malam', usageEmoji: '😁' },
  { id: 'benda-sabun', name: 'Sabun Cuci Tangan', emoji: '🧼', group: 'Kebersihan', usage: 'Cuci tangan agar bebas kuman', usageEmoji: '🫧' },
  { id: 'benda-sapu', name: 'Sapu', emoji: '🧹', group: 'Kebersihan', usage: 'Menyapu lantai agar bersih', usageEmoji: '✨' },
];

export interface IndonesianCultureItem {
  id: string;
  name: string;
  emoji: string;
  category: 'Rumah Adat' | 'Pakaian Adat' | 'Alat Musik' | 'Tarian Daerah' | 'Makanan Tradisional';
  region: string;
  description: string;
}

export const ARENA_CULTURE_ITEMS: IndonesianCultureItem[] = [
  { id: 'bud-gadang', name: 'Rumah Gadang', emoji: '🏯', category: 'Rumah Adat', region: 'Sumatera Barat', description: 'Rumah adat Minangkabau beratap melengkung seperti tanduk kerbau.' },
  { id: 'bud-joglo', name: 'Rumah Joglo', emoji: '🏠', category: 'Rumah Adat', region: 'Jawa Tengah & DIY', description: 'Rumah tradisional Jawa dengan pendopo luas dan tiang kayu jati.' },
  { id: 'bud-honai', name: 'Rumah Honai', emoji: '🛖', category: 'Rumah Adat', region: 'Papua', description: 'Rumah berbentuk bundar beratap jerami yang hangat di pegunungan Papua.' },
  { id: 'bud-tongkonan', name: 'Tongkonan', emoji: '🏛️', category: 'Rumah Adat', region: 'Sulawesi Selatan', description: 'Rumah adat Toraja yang atapnya melengkung indah seperti perahu.' },
  { id: 'bud-batik', name: 'Kain Batik', emoji: '👘', category: 'Pakaian Adat', region: 'Jawa & Nusantara', description: 'Kain bermotif indah warisan budaya Indonesia yang mendunia.' },
  { id: 'bud-kebaya', name: 'Kebaya', emoji: '👗', category: 'Pakaian Adat', region: 'Jawa & Bali', description: 'Busana tradisional anggun yang dipadukan dengan kain jarik.' },
  { id: 'bud-ulos', name: 'Kain Ulos', emoji: '🧣', category: 'Pakaian Adat', region: 'Sumatera Utara', description: 'Kain tenun hangat lambang kasih sayang dari tanah Batak.' },
  { id: 'bud-angklung', name: 'Angklung', emoji: '🎋', category: 'Alat Musik', region: 'Jawa Barat', description: 'Alat musik dari bambu yang dimainkan dengan digoyangkan.' },
  { id: 'bud-gamelan', name: 'Gamelan', emoji: '🥁', category: 'Alat Musik', region: 'Jawa & Bali', description: 'Ansambel alat musik tradisional gong, bonang, dan saron yang merdu.' },
  { id: 'bud-sasando', name: 'Sasando', emoji: '🪕', category: 'Alat Musik', region: 'Nusa Tenggara Timur', description: 'Alat musik petik dari daun lontar yang suaranya sangat indah.' },
  { id: 'bud-tifa', name: 'Tifa', emoji: '🪘', category: 'Alat Musik', region: 'Maluku & Papua', description: 'Alat musik tabuh berukir cantik untuk mengiringi tarian gembira.' },
  { id: 'bud-saman', name: 'Tari Saman', emoji: '🙌', category: 'Tarian Daerah', region: 'Aceh', description: 'Tarian kompak penuh semangat dengan tepukan tangan serempak.' },
  { id: 'bud-kecak', name: 'Tari Kecak', emoji: '🔥', category: 'Tarian Daerah', region: 'Bali', description: 'Tarian melingkar yang diiringi suara serempak cak-cak-cak.' },
  { id: 'bud-piring', name: 'Tari Piring', emoji: '🍽️', category: 'Tarian Daerah', region: 'Sumatera Barat', description: 'Penari menari lincah sambil memegang piring tanpa terjatuh.' },
  { id: 'bud-jaipong', name: 'Tari Jaipong', emoji: '💃', category: 'Tarian Daerah', region: 'Jawa Barat', description: 'Tarian ceria dan energik dengan iringan kendang Sunda.' },
  { id: 'bud-rendang', name: 'Rendang', emoji: '🍛', category: 'Makanan Tradisional', region: 'Sumatera Barat', description: 'Masakan daging berbumbu rempah kaya yang terkenal ke seluruh dunia.' },
  { id: 'bud-sate', name: 'Sate Ayam', emoji: '🍢', category: 'Makanan Tradisional', region: 'Madura & Nusantara', description: 'Daging tusuk panggang lezat dengan bumbu kacang manis gurih.' },
  { id: 'bud-gudeg', name: 'Gudeg', emoji: '🍲', category: 'Makanan Tradisional', region: 'Yogyakarta', description: 'Masakan nangka muda manis gurih khas kota Yogyakarta.' },
  { id: 'bud-pempek', name: 'Pempek', emoji: '🥟', category: 'Makanan Tradisional', region: 'Palembang', description: 'Olahan ikan lembut yang disajikan dengan kuah cuko segar.' },
  { id: 'bud-papeda', name: 'Papeda', emoji: '🥣', category: 'Makanan Tradisional', region: 'Papua & Maluku', description: 'Bubur sagu hangat yang dinikmati bersama kuah ikan kuning.' },
];

export interface EnglishBasicItem {
  id: string;
  english: string;
  indonesian: string;
  phoneticHint: string;
  emoji: string;
  topic: 'Alphabet' | 'Numbers' | 'Colors' | 'Animals' | 'Fruits' | 'Vegetables' | 'Body' | 'Family' | 'Greetings';
}

export const ARENA_ENGLISH_ITEMS: EnglishBasicItem[] = [
  // Alphabet
  { id: 'en-a', english: 'Apple', indonesian: 'Apel (Huruf A)', phoneticHint: 'E-pel', emoji: '🍎', topic: 'Alphabet' },
  { id: 'en-b', english: 'Ball', indonesian: 'Bola (Huruf B)', phoneticHint: 'Bol', emoji: '⚽', topic: 'Alphabet' },
  { id: 'en-c', english: 'Cat', indonesian: 'Kucing (Huruf C)', phoneticHint: 'Ket', emoji: '🐱', topic: 'Alphabet' },
  { id: 'en-d', english: 'Duck', indonesian: 'Bebek (Huruf D)', phoneticHint: 'Dak', emoji: '🦆', topic: 'Alphabet' },
  { id: 'en-e', english: 'Elephant', indonesian: 'Gajah (Huruf E)', phoneticHint: 'E-le-fen', emoji: '🐘', topic: 'Alphabet' },
  { id: 'en-f', english: 'Fish', indonesian: 'Ikan (Huruf F)', phoneticHint: 'Fisy', emoji: '🐟', topic: 'Alphabet' },
  // Numbers
  { id: 'en-1', english: 'One', indonesian: 'Satu (1)', phoneticHint: 'Wan', emoji: '1️⃣', topic: 'Numbers' },
  { id: 'en-2', english: 'Two', indonesian: 'Dua (2)', phoneticHint: 'Tu', emoji: '2️⃣', topic: 'Numbers' },
  { id: 'en-3', english: 'Three', indonesian: 'Tiga (3)', phoneticHint: 'Tri', emoji: '3️⃣', topic: 'Numbers' },
  { id: 'en-4', english: 'Four', indonesian: 'Empat (4)', phoneticHint: 'For', emoji: '4️⃣', topic: 'Numbers' },
  { id: 'en-5', english: 'Five', indonesian: 'Lima (5)', phoneticHint: 'Faif', emoji: '5️⃣', topic: 'Numbers' },
  { id: 'en-10', english: 'Ten', indonesian: 'Sepuluh (10)', phoneticHint: 'Ten', emoji: '🔟', topic: 'Numbers' },
  // Colors
  { id: 'en-red', english: 'Red', indonesian: 'Merah', phoneticHint: 'Red', emoji: '🔴', topic: 'Colors' },
  { id: 'en-blue', english: 'Blue', indonesian: 'Biru', phoneticHint: 'Blu', emoji: '🔵', topic: 'Colors' },
  { id: 'en-yellow', english: 'Yellow', indonesian: 'Kuning', phoneticHint: 'Ye-low', emoji: '🟡', topic: 'Colors' },
  { id: 'en-green', english: 'Green', indonesian: 'Hijau', phoneticHint: 'Grin', emoji: '🟢', topic: 'Colors' },
  { id: 'en-purple', english: 'Purple', indonesian: 'Ungu', phoneticHint: 'Per-pel', emoji: '🟣', topic: 'Colors' },
  { id: 'en-orange', english: 'Orange', indonesian: 'Oranye', phoneticHint: 'O-renj', emoji: '🟠', topic: 'Colors' },
  // Animals
  { id: 'en-bird', english: 'Bird', indonesian: 'Burung', phoneticHint: 'Berd', emoji: '🐦', topic: 'Animals' },
  { id: 'en-rabbit', english: 'Rabbit', indonesian: 'Kelinci', phoneticHint: 'Re-bit', emoji: '🐰', topic: 'Animals' },
  { id: 'en-lion', english: 'Lion', indonesian: 'Singa', phoneticHint: 'La-yen', emoji: '🦁', topic: 'Animals' },
  { id: 'en-cow', english: 'Cow', indonesian: 'Sapi', phoneticHint: 'Kau', emoji: '🐄', topic: 'Animals' },
  // Fruits
  { id: 'en-banana', english: 'Banana', indonesian: 'Pisang', phoneticHint: 'Be-na-na', emoji: '🍌', topic: 'Fruits' },
  { id: 'en-grape', english: 'Grape', indonesian: 'Anggur', phoneticHint: 'Greip', emoji: '🍇', topic: 'Fruits' },
  { id: 'en-mango', english: 'Mango', indonesian: 'Mangga', phoneticHint: 'Meng-go', emoji: '🥭', topic: 'Fruits' },
  { id: 'en-watermelon', english: 'Watermelon', indonesian: 'Semangka', phoneticHint: 'Wo-ter-me-len', emoji: '🍉', topic: 'Fruits' },
  // Vegetables
  { id: 'en-carrot', english: 'Carrot', indonesian: 'Wortel', phoneticHint: 'Ke-ret', emoji: '🥕', topic: 'Vegetables' },
  { id: 'en-broccoli', english: 'Broccoli', indonesian: 'Brokoli', phoneticHint: 'Bro-ko-li', emoji: '🥦', topic: 'Vegetables' },
  { id: 'en-corn', english: 'Corn', indonesian: 'Jagung', phoneticHint: 'Korn', emoji: '🌽', topic: 'Vegetables' },
  { id: 'en-tomato', english: 'Tomato', indonesian: 'Tomat', phoneticHint: 'To-mei-to', emoji: '🍅', topic: 'Vegetables' },
  // Body Parts
  { id: 'en-eye', english: 'Eye', indonesian: 'Mata', phoneticHint: 'Ai', emoji: '👀', topic: 'Body' },
  { id: 'en-nose', english: 'Nose', indonesian: 'Hidung', phoneticHint: 'Nous', emoji: '👃', topic: 'Body' },
  { id: 'en-hand', english: 'Hand', indonesian: 'Tangan', phoneticHint: 'Hend', emoji: '✋', topic: 'Body' },
  { id: 'en-ear', english: 'Ear', indonesian: 'Telinga', phoneticHint: 'Ier', emoji: '👂', topic: 'Body' },
  // Family
  { id: 'en-mother', english: 'Mother', indonesian: 'Ibu', phoneticHint: 'Ma-der', emoji: '👩', topic: 'Family' },
  { id: 'en-father', english: 'Father', indonesian: 'Ayah', phoneticHint: 'Fa-der', emoji: '👨', topic: 'Family' },
  { id: 'en-sister', english: 'Sister', indonesian: 'Saudara Perempuan', phoneticHint: 'Sis-ter', emoji: '👧', topic: 'Family' },
  { id: 'en-brother', english: 'Brother', indonesian: 'Saudara Laki-laki', phoneticHint: 'Bra-der', emoji: '👦', topic: 'Family' },
  // Greetings
  { id: 'en-hello', english: 'Hello', indonesian: 'Halo', phoneticHint: 'He-low', emoji: '👋', topic: 'Greetings' },
  { id: 'en-good-morning', english: 'Good Morning', indonesian: 'Selamat Pagi', phoneticHint: 'Gud Mor-ning', emoji: '🌅', topic: 'Greetings' },
  { id: 'en-thank-you', english: 'Thank You', indonesian: 'Terima Kasih', phoneticHint: 'Teng-kyu', emoji: '🙏', topic: 'Greetings' },
  { id: 'en-goodbye', english: 'Good Bye', indonesian: 'Sampai Jumpa', phoneticHint: 'Gud Bai', emoji: '😊', topic: 'Greetings' },
];

export interface ArenaColorItem {
  id: string;
  name: string;
  hex: string;
  isPrimary: boolean;
  examples: Array<{ name: string; emoji: string }>;
}

export const ARENA_COLORS: ArenaColorItem[] = [
  { id: 'warna-merah', name: 'Merah', hex: '#EF4444', isPrimary: true, examples: [{ name: 'Apel', emoji: '🍎' }, { name: 'Stroberi', emoji: '🍓' }, { name: 'Tomat', emoji: '🍅' }] },
  { id: 'warna-biru', name: 'Biru', hex: '#2563EB', isPrimary: true, examples: [{ name: 'Paus', emoji: '🐳' }, { name: 'Bluberi', emoji: '🫐' }, { name: 'Awan Biru', emoji: '🌊' }] },
  { id: 'warna-kuning', name: 'Kuning', hex: '#FACC15', isPrimary: true, examples: [{ name: 'Pisang', emoji: '🍌' }, { name: 'Matahari', emoji: '☀️' }, { name: 'Lemon', emoji: '🍋' }] },
  { id: 'warna-hijau', name: 'Hijau', hex: '#16A34A', isPrimary: false, examples: [{ name: 'Brokoli', emoji: '🥦' }, { name: 'Katak', emoji: '🐸' }, { name: 'Daun', emoji: '🍃' }] },
  { id: 'warna-oranye', name: 'Oranye', hex: '#F97316', isPrimary: false, examples: [{ name: 'Jeruk', emoji: '🍊' }, { name: 'Wortel', emoji: '🥕' }, { name: 'Labu', emoji: '🎃' }] },
  { id: 'warna-ungu', name: 'Ungu', hex: '#9333EA', isPrimary: false, examples: [{ name: 'Anggur', emoji: '🍇' }, { name: 'Terong', emoji: '🍆' }, { name: 'Bunga Ungu', emoji: '🪻' }] },
  { id: 'warna-pink', name: 'Merah Muda', hex: '#EC4899', isPrimary: false, examples: [{ name: 'Bunga Sakura', emoji: '🌸' }, { name: 'Flamingo', emoji: '🦩' }, { name: 'Pita', emoji: '🎀' }] },
  { id: 'warna-cokelat', name: 'Cokelat', hex: '#92400E', isPrimary: false, examples: [{ name: 'Beruang', emoji: '🧸' }, { name: 'Kelapa', emoji: '🥥' }, { name: 'Kentang', emoji: '🥔' }] },
];

export interface ArenaShapeItem {
  id: 'lingkaran' | 'persegi' | 'segitiga' | 'persegi-panjang' | 'oval' | 'bintang';
  name: string;
  color: string;
  exampleName: string;
  exampleEmoji: string;
  sidesText: string;
}

export const ARENA_SHAPES: ArenaShapeItem[] = [
  { id: 'lingkaran', name: 'Lingkaran', color: '#EF4444', exampleName: 'Roda & Jam', exampleEmoji: '🕒', sidesText: 'Bulat melingkar tanpa sudut' },
  { id: 'persegi', name: 'Persegi', color: '#2563EB', exampleName: 'Jendela Kotak', exampleEmoji: '🪟', sidesText: '4 sisi sama panjang' },
  { id: 'segitiga', name: 'Segitiga', color: '#F59E0B', exampleName: 'Atap Rumah', exampleEmoji: '⛺', sidesText: '3 sisi dan 3 sudut lancip' },
  { id: 'persegi-panjang', name: 'Persegi Panjang', color: '#16A34A', exampleName: 'Papan Tulis & Pintu', exampleEmoji: '🚪', sidesText: '2 sisi panjang dan 2 sisi pendek' },
  { id: 'oval', name: 'Oval', color: '#9333EA', exampleName: 'Telur & Balon', exampleEmoji: '🥚', sidesText: 'Bulat memanjang seperti telur' },
  { id: 'bintang', name: 'Bintang', color: '#EC4899', exampleName: 'Bintang di Langit', exampleEmoji: '⭐', sidesText: '5 ujung bersinar ceria' },
];

export interface RupiahDenomination {
  id: string;
  value: number;
  label: string;
  spoken: string;
  type: 'koin' | 'kertas';
  bgFrom: string;
  bgTo: string;
  accent: string;
  emblem: string;
}

export const ARENA_RUPIAH_NOTES: RupiahDenomination[] = [
  { id: 'rp-500', value: 500, label: 'Rp 500', spoken: 'Lima ratus rupiah', type: 'koin', bgFrom: '#FDE68A', bgTo: '#D97706', accent: '#92400E', emblem: '🪙' },
  { id: 'rp-1000', value: 1000, label: 'Rp 1.000', spoken: 'Seribu rupiah', type: 'kertas', bgFrom: '#FEF3C7', bgTo: '#D4B46A', accent: '#78350F', emblem: '🌾' },
  { id: 'rp-2000', value: 2000, label: 'Rp 2.000', spoken: 'Dua ribu rupiah', type: 'kertas', bgFrom: '#E2E8F0', bgTo: '#94A3B8', accent: '#334155', emblem: '🏔️' },
  { id: 'rp-5000', value: 5000, label: 'Rp 5.000', spoken: 'Lima ribu rupiah', type: 'kertas', bgFrom: '#FED7AA', bgTo: '#C2784B', accent: '#7C2D12', emblem: '🌺' },
  { id: 'rp-10000', value: 10000, label: 'Rp 10.000', spoken: 'Sepuluh ribu rupiah', type: 'kertas', bgFrom: '#E9D5FF', bgTo: '#9333EA', accent: '#581C87', emblem: '🏛️' },
  { id: 'rp-20000', value: 20000, label: 'Rp 20.000', spoken: 'Dua puluh ribu rupiah', type: 'kertas', bgFrom: '#BBF7D0', bgTo: '#16A34A', accent: '#14532D', emblem: '🌴' },
  { id: 'rp-50000', value: 50000, label: 'Rp 50.000', spoken: 'Lima puluh ribu rupiah', type: 'kertas', bgFrom: '#BAE6FD', bgTo: '#0284C7', accent: '#0C4A6E', emblem: '🌊' },
];

export interface ToyShopItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: string;
}

export const ARENA_TOY_SHOP_ITEMS: ToyShopItem[] = [
  { id: 'shop-pensil', name: 'Pensil Warna', emoji: '✏️', price: 1000, category: 'Alat Tulis' },
  { id: 'shop-penghapus', name: 'Penghapus Lucu', emoji: '🧽', price: 2000, category: 'Alat Tulis' },
  { id: 'shop-apel', name: 'Apel Merah', emoji: '🍎', price: 3000, category: 'Buah Segar' },
  { id: 'shop-susu', name: 'Susu Kotak', emoji: '🥛', price: 5000, category: 'Minuman Sehat' },
  { id: 'shop-roti', name: 'Roti Manis', emoji: '🥐', price: 4000, category: 'Camilan' },
  { id: 'shop-buku', name: 'Buku Gambar', emoji: '📓', price: 7000, category: 'Alat Tulis' },
  { id: 'shop-pisang', name: 'Pisang Manis', emoji: '🍌', price: 6000, category: 'Buah Segar' },
  { id: 'shop-bola', name: 'Bola Ceria', emoji: '⚽', price: 10000, category: 'Mainan' },
  { id: 'shop-krayon', name: 'Set Krayon', emoji: '🖍️', price: 12000, category: 'Alat Tulis' },
  { id: 'shop-boneka', name: 'Boneka Beruang', emoji: '🧸', price: 15000, category: 'Mainan' },
  { id: 'shop-tas', name: 'Tas Mini', emoji: '🎒', price: 25000, category: 'Perlengkapan' },
  { id: 'shop-balok', name: 'Balok Kayu', emoji: '🧱', price: 20000, category: 'Mainan' },
];
