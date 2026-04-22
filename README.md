# Tubes2 — DOM Tree Traversal menggunakan BFS dan DFS

**IF2211 Strategi Algoritma | Semester II 2025/2026**

Aplikasi web untuk menelusuri pohon DOM (Document Object Model) menggunakan algoritma **Breadth First Search (BFS)** dan **Depth First Search (DFS)** berdasarkan CSS Selector.

---

## Deskripsi Singkat Algoritma

### Breadth First Search (BFS)
BFS menelusuri pohon DOM secara **level per level** (lebar ke dalam). Algoritma menggunakan **queue (FIFO)** — setiap node yang dikunjungi akan memasukkan seluruh child-nya ke antrean sebelum memproses node berikutnya. Hasilnya adalah penelusuran dari root menuju leaf secara horizontal.

```
Queue: [root]
while queue not empty:
  node = dequeue (dari depan)
  cek apakah node cocok dengan selector
  enqueue semua children (ke belakang)
```

### Depth First Search (DFS)
DFS menelusuri pohon DOM secara **kedalaman terlebih dahulu** menggunakan **stack (LIFO)** secara iteratif. DFS mengikuti satu jalur dari root hingga leaf, kemudian backtrack ke cabang berikutnya. Implementasi iteratif (bukan rekursif) menghindari stack overflow pada DOM yang besar.

```
Stack: [root]
while stack not empty:
  node = pop (dari atas)
  cek apakah node cocok dengan selector
  push children dalam urutan terbalik (agar kiri diproses pertama)
```

---

## CSS Selector yang Didukung

| Selector | Contoh | Deskripsi |
|----------|--------|-----------|
| Tag | `div` | Memilih semua elemen `<div>` |
| Class | `.box` | Memilih elemen dengan `class="box"` |
| ID | `#header` | Memilih elemen dengan `id="header"` |
| Universal | `*` | Memilih semua elemen |
| Child `>` | `div > p` | `<p>` yang merupakan child langsung dari `<div>` |
| Descendant (spasi) | `div p` | `<p>` yang merupakan turunan `<div>` |
| Adjacent sibling `+` | `h1 + p` | `<p>` yang tepat setelah `<h1>` |
| General sibling `~` | `h1 ~ p` | Semua `<p>` setelah `<h1>` di level yang sama |
| Compound | `div.box#id` | Kombinasi tag, class, dan ID pada satu elemen |

---

## Requirement

| Komponen | Kebutuhan |
|----------|-----------|
| Node.js | v18+ (diuji pada v24.10.0) |
| npm | v9+ |
| OS | Windows / Linux / macOS |

---

## Cara Menjalankan

### 1. Clone repository

```bash
git clone <url-repository>
cd Tubes2
```

### 2. Jalankan Backend

```bash
cd src/backend
npm install
npm run dev
# Backend berjalan di http://localhost:8080
```

### 3. Jalankan Frontend (terminal baru)

```bash
cd src/frontend
npm install
npm run dev
# Frontend berjalan di http://localhost:3000
```

### 4. Buka browser

Buka `http://localhost:3000`

---

## Build untuk Production

### Backend

```bash
cd src/backend
npm start
```

### Frontend

```bash
cd src/frontend
npm run build
npm start
```

---

## Struktur Direktori

```
Tubes2/
├── src/
│   ├── backend/                  # TypeScript + Node.js + Hono
│   │   └── src/
│   │       ├── index.ts          # Entry point HTTP server (port 8080)
│   │       ├── types/index.ts    # TypeScript interfaces
│   │       ├── parser/
│   │       │   └── htmlParser.ts # HTML → DOMNode tree (htmlparser2)
│   │       ├── selector/
│   │       │   ├── tokenizer.ts  # CSS selector parser
│   │       │   └── matcher.ts    # Node matching (right-to-left)
│   │       ├── algorithms/
│   │       │   ├── bfs.ts        # BFS dengan traversal log
│   │       │   └── dfs.ts        # DFS iteratif dengan traversal log
│   │       └── routes/
│   │           ├── scrape.ts     # POST /api/scrape
│   │           └── traverse.ts   # POST /api/traverse
│   └── frontend/                 # Next.js 16 + React + Tailwind CSS
│       └── src/
│           ├── app/page.tsx      # Halaman utama
│           ├── components/
│           │   ├── InputForm.tsx     # Form input
│           │   ├── DOMTreeViz.tsx    # Visualisasi React Flow
│           │   ├── AnimControls.tsx  # Kontrol animasi traversal
│           │   ├── StatsPanel.tsx    # Statistik pencarian
│           │   └── TraversalLog.tsx  # Log tahapan + export
│           ├── hooks/
│           │   └── useTraversal.ts   # State machine animasi
│           └── lib/
│               ├── api.ts           # HTTP client ke backend
│               └── treeLayout.ts    # DOMNode → React Flow nodes/edges
└── README.md
```

---

## Fitur Aplikasi

- Input URL website (dengan scraping) atau HTML langsung
- Pilihan algoritma: BFS atau DFS
- CSS Selector dengan dukungan semua combinator
- Pilihan jumlah hasil: Top N atau semua kemunculan
- **Visualisasi pohon DOM** interaktif dengan React Flow (zoom, pan, minimap)
- **Animasi traversal** step-by-step dengan kontrol Play/Pause/Step/Speed
- Warna node berdasarkan state: dikunjungi (biru), cocok (hijau), aktif (kuning)
- Panel statistik: waktu pencarian, jumlah node dikunjungi, hasil ditemukan
- **Traversal log** yang dapat diunduh sebagai file `.txt`

---

## API Endpoints

### POST /api/scrape
```json
// Request
{ "url": "https://example.com" }
// atau
{ "html": "<html>...</html>" }

// Response
{ "html": "<raw html string>" }
```

### POST /api/traverse
```json
// Request
{
  "html": "<raw html>",
  "algorithm": "BFS",
  "selector": "div.box > p",
  "limit": 10
}

// Response
{
  "domTree": { ... },
  "maxDepth": 7,
  "results": [ ... ],
  "traversalLog": [ ... ],
  "timeMs": 12.5,
  "visitedCount": 48
}
```

---

## Checklist Spesifikasi

| No | Poin | Ya | Tidak |
|----|------|----|-------|
| 1 | Aplikasi berhasil di kompilasi tanpa kesalahan | ✓ | |
| 2 | Aplikasi berhasil dijalankan | ✓ | |
| 3 | Aplikasi dapat menerima input URL web, pilihan algoritma, CSS selector, dan jumlah hasil | ✓ | |
| 4 | Aplikasi dapat melakukan scraping terhadap web pada input | ✓ | |
| 5 | Aplikasi dapat menampilkan visualisasi pohon DOM | ✓ | |
| 6 | Aplikasi dapat menelusuri pohon DOM dan menampilkan hasil penelusuran | ✓ | |
| 7 | Aplikasi dapat menandai jalur tempuh oleh algoritma | ✓ | |
| 8 | Aplikasi dapat menyimpan jalur yang ditempuh algoritma dalam traversal log | ✓ | |
| 9 | [Bonus] Membuat video | | ✓ |
| 10 | [Bonus] Deploy aplikasi | | ✓ |
| 11 | [Bonus] Implementasi animasi pada penelusuran pohon | ✓ | |
| 12 | [Bonus] Implementasi multithreading | | ✓ |
| 13 | [Bonus] Implementasi LCA Binary Lifting | | ✓ |

---

## Author

| Nama | NIM |
|------|-----|
| [Nama Anggota 1] | [NIM 1] |
| [Nama Anggota 2] | [NIM 2] |
| [Nama Anggota 3] | [NIM 3] |

**Kelompok:** [Nama Kelompok]
**Mata Kuliah:** IF2211 Strategi Algoritma
**Institut Teknologi Bandung**
