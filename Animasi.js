/* =========================================================
   Animasi.js – Interaktivitas & Animasi TemanBicara
   Satu file untuk semua halaman. Aman jika tidak sengaja
   dimuat lebih dari sekali, dan tidak bergantung pada
   posisi <script> di dalam dokumen.
   ========================================================= */
(function () {
  'use strict';

  // Penjaga agar event listener tidak terdaftar dua kali.
  if (window.__temanBicaraReady) return;
  window.__temanBicaraReady = true;

  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- localStorage yang aman (file:// / private mode) ---------- */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) {}
    }
  };

  const DONE_KEY = 'tb_done';
  const DURASI_KEY = 'tb_durasi';
  const USER_KEY = 'tb_user';
  const QUIZ_KEY = 'tb_kuis_refleksi';
  const ASPIRASI_KEY = 'tb_aspirasi';
  const BOOKMARK_KEY = 'tb_bookmarks';
  const SEARCH_HISTORY_KEY = 'tb_search_history';

  const POPULAR_SEARCH_TOPICS = ['Stres', 'Cemas', 'Toxic', 'Belajar', 'Bullying', 'Karier', 'Percaya Diri'];

  const SEARCH_INDEX = [
    {
      type: 'Artikel',
      slug: 'stress',
      emoji: '01',
      title: 'Kenali Tanda-Tanda Stres pada Diri Sendiri',
      category: 'Kesehatan Mental',
      summary: 'Stres itu wajar, tapi penting untuk tahu kapan harus istirahat dan mengelola tekanan.',
      readMin: 5,
      href: 'Materi/stress.html',
      keywords: 'overthinking lelah tertekan burnout panik emosi capek pikiran gelisah'
    },
    {
      type: 'Artikel',
      slug: 'toxic',
      emoji: '02',
      title: 'Tips Menghadapi Toxic Friendship',
      category: 'Hubungan Sosial',
      summary: 'Yuk, kenali ciri-ciri pertemanan yang toxic dan cara menjaga batasan sehat.',
      readMin: 6,
      href: 'Materi/toxic-friendship.html',
      keywords: 'pertemanan sahabat teman batasan boundaries manipulasi konflik sosial'
    },
    {
      type: 'Artikel',
      slug: 'belajar',
      emoji: '03',
      title: 'Cara Mengatur Waktu Belajar dengan Efektif',
      category: 'Belajar & Akademik',
      summary: 'Atur waktu belajar dengan teknik yang mudah agar lebih fokus dan tidak keteteran.',
      readMin: 5,
      href: 'Materi/waktu-belajar.html',
      keywords: 'jadwal fokus konsentrasi pomodoro ujian tugas sekolah manajemen waktu'
    },
    {
      type: 'Artikel',
      slug: 'karier',
      emoji: '04',
      title: 'Mengenal Potensi Diri untuk Merencanakan Karier',
      category: 'Karier & Masa Depan',
      summary: 'Yuk, temukan minat dan bakatmu sejak sekarang untuk merencanakan masa depan.',
      readMin: 6,
      href: 'Materi/potensi-karier.html',
      keywords: 'jurusan kuliah bakat minat cita-cita masa depan profesi kerja'
    },
    {
      type: 'Artikel',
      slug: 'bullying',
      emoji: '05',
      title: 'Apa yang Harus Dilakukan Saat Melihat Bullying?',
      category: 'Pencegahan Bullying',
      summary: 'Jangan diam saja, ini langkah aman yang bisa kamu ambil saat melihat perundungan.',
      readMin: 5,
      href: 'Materi/bullying.html',
      keywords: 'perundungan bully ejek intimidasi saksi lapor aman kekerasan'
    },
    {
      type: 'Artikel',
      slug: 'percaya',
      emoji: '06',
      title: 'Membangun Rasa Percaya Diri Sedikit demi Sedikit',
      category: 'Pengembangan Diri',
      summary: 'Percaya diri bisa dilatih, mulai dari kebiasaan kecil setiap hari.',
      readMin: 6,
      href: 'Materi/percaya-diri.html',
      keywords: 'pede minder insecure self-esteem malu berani mental diri'
    },
    {
      type: 'Artikel',
      slug: 'pernapasan',
      emoji: '07',
      title: 'Teknik Pernapasan Sederhana untuk Meredakan Cemas',
      category: 'Kesehatan Mental',
      summary: 'Coba latihan napas ini saat perasaan mulai tidak tenang atau gugup.',
      readMin: 4,
      href: 'Materi/teknik-pernapasan.html',
      keywords: 'cemas anxiety panik gugup rileks tenang napas 4-7-8 stres'
    },
    {
      type: 'Artikel',
      slug: 'malas',
      emoji: '08',
      title: 'Tips Mengatasi Rasa Malas dan Menunda Tugas',
      category: 'Belajar & Akademik',
      summary: 'Kenali penyebab menunda-nunda dan cara mengatasinya secara bertahap.',
      readMin: 5,
      href: 'Materi/mengatasi-malas.html',
      keywords: 'prokrastinasi mager nunda menunda motivasi disiplin fokus pr'
    },
    {
      type: 'Artikel',
      slug: 'overthinking',
      emoji: '09',
      title: 'Cara Menghentikan Overthinking Sebelum Tidur',
      category: 'Kesehatan Mental',
      summary: 'Langkah tenang agar pikiran berhenti berputar saat malam hari.',
      readMin: 5,
      href: 'Materi/mengatasi-overthinking.html',
      keywords: 'overthinking tidur insomnia malam pikiran cemas gelisah brain dump'
    },
    {
      type: 'Artikel',
      slug: 'komunikasi',
      emoji: '10',
      title: 'Belajar Komunikasi Asertif Tanpa Merasa Bersalah',
      category: 'Hubungan Sosial',
      summary: 'Sampaikan batas dan pendapatmu secara jujur, jelas, dan sopan.',
      readMin: 5,
      href: 'Materi/komunikasi-asertif.html',
      keywords: 'asertif komunikasi menolak berkata tidak batasan teman bicara sopan'
    },
    {
      type: 'Artikel',
      slug: 'ujian',
      emoji: '11',
      title: 'Strategi Menghadapi Ujian Tanpa Panik Berlebih',
      category: 'Belajar & Akademik',
      summary: 'Persiapan terukur dari H-3 sampai teknik tetap tenang di ruang ujian.',
      readMin: 5,
      href: 'Materi/persiapan-ujian.html',
      keywords: 'ujian ulangan panik blank gugup belajar nilai tes sekolah'
    },
    {
      type: 'Artikel',
      slug: 'jurusan',
      emoji: '12',
      title: 'Tips Memilih Jurusan Sesuai Minat dan Realita',
      category: 'Karier & Masa Depan',
      summary: 'Panduan objektif memetakan minat, mata kuliah, dan rencana studi.',
      readMin: 6,
      href: 'Materi/memilih-jurusan.html',
      keywords: 'jurusan kuliah sma smk prodi minat bakat masa depan orang tua'
    },
    {
      type: 'Artikel',
      slug: 'cyberbullying',
      emoji: '13',
      title: 'Menghadapi Cyberbullying dan Menjaga Jejak Digital',
      category: 'Pencegahan Bullying',
      summary: 'Cara melindungi diri, simpan bukti, dan tetap aman di media sosial.',
      readMin: 5,
      href: 'Materi/cyberbullying.html',
      keywords: 'cyberbullying medsos online komentar jahat blokir lapor privasi digital'
    },
    {
      type: 'Artikel',
      slug: 'emosi',
      emoji: '14',
      title: 'Mengenali dan Mengelola Emosi Saat Sedang Marah',
      category: 'Pengembangan Diri',
      summary: 'Teknik jeda singkat agar kamu merespons marah tanpa penyesalan.',
      readMin: 5,
      href: 'Materi/mengelola-emosi.html',
      keywords: 'marah emosi kesal amarah sabar regulasi tenang kontrol diri'
    },
    {
      type: 'Artikel',
      slug: 'burnout',
      emoji: '15',
      title: 'Mengenal Burnout Akademik dan Cara Memulihkan Energi',
      category: 'Kesehatan Mental',
      summary: 'Kenali beda lelah biasa vs burnout dan cara rehat tanpa rasa bersalah.',
      readMin: 6,
      href: 'Materi/mengatasi-burnout.html',
      keywords: 'burnout capek lelah akademik kosong energi istirahat rehat stres'
    },
    {
      type: 'Artikel',
      slug: 'kebiasaan',
      emoji: '16',
      title: 'Membangun Kebiasaan Baik dari Langkah 1 Persen',
      category: 'Pengembangan Diri',
      summary: 'Ubah target besar jadi kebiasaan kecil harian yang mudah dijaga.',
      readMin: 5,
      href: 'Materi/kebiasaan-baik.html',
      keywords: 'kebiasaan habit konsisten rutin disiplin target pengembangan diri'
    },
    {
      type: 'Halaman',
      slug: 'page-refleksi',
      emoji: 'RF',
      title: 'Refleksi Harian',
      category: 'Fitur Utama',
      summary: 'Catat perasaan dan jawaban refleksi harianmu secara pribadi di perangkat ini.',
      href: 'refleksi.html',
      keywords: 'jurnal catatan harian perasaan mood refleksi'
    },
    {
      type: 'Halaman',
      slug: 'page-kuis',
      emoji: 'QZ',
      title: 'Kuis Kenali Dirimu',
      category: 'Fitur Utama',
      summary: 'Jawab pertanyaan singkat untuk mengenali profil emosi, belajar, dan sosialmu.',
      href: 'Quiz/Quiz.html',
      keywords: 'quiz tes kepribadian kenali diri asesmen'
    },
    {
      type: 'Halaman',
      slug: 'page-konsultasi',
      emoji: 'BK',
      title: 'Konsultasi BK',
      category: 'Layanan',
      summary: 'Ajukan cerita atau pertanyaan konseling bersama guru BK secara aman.',
      href: 'konsultasi.html',
      keywords: 'curhat konseling guru bk bantuan cerita'
    },
    {
      type: 'Halaman',
      slug: 'page-layanan',
      emoji: 'LY',
      title: 'Layanan Bimbingan & Konseling',
      category: 'Layanan',
      summary: 'Kenali jenis layanan BK yang tersedia dan arah bantuan yang paling cocok.',
      href: 'layanan.html',
      keywords: 'bimbingan konseling sekolah layanan bantuan'
    },
    {
      type: 'Halaman',
      slug: 'page-edukasi',
      emoji: 'ED',
      title: 'Semua Materi Edukasi BK',
      category: 'Halaman',
      summary: 'Jelajahi seluruh artikel kesehatan mental, pertemanan, belajar, dan karier.',
      href: 'edukasi.html',
      keywords: 'artikel bacaan materi edukasi daftar'
    },
    {
      type: 'Halaman',
      slug: 'page-tentang',
      emoji: 'TB',
      title: 'Tentang TemanBicara',
      category: 'Informasi',
      summary: 'Pelajari visi, misi, dan tujuan ruang aman digital TemanBicara.',
      href: 'tentang.html',
      keywords: 'profil visi misi kontak informasi'
    }
  ];

  const SEARCH_BY_SLUG = SEARCH_INDEX.reduce((acc, item) => {
    acc[item.slug] = item;
    return acc;
  }, {});

  const getRootPrefix = () => (qs('script[src*="../Animasi.js"]') ? '../' : '');

  const getSearchHistory = () => {
    const list = store.get(SEARCH_HISTORY_KEY, []);
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string' && item.trim()) : [];
  };

  const saveSearchHistory = (query) => {
    const clean = String(query || '').trim();
    if (clean.length < 2) return;
    const prev = getSearchHistory().filter((item) => item.toLowerCase() !== clean.toLowerCase());
    store.set(SEARCH_HISTORY_KEY, [clean, ...prev].slice(0, 5));
  };

  const clearSearchHistory = () => {
    store.remove(SEARCH_HISTORY_KEY);
  };

  const tokenizeQuery = (query) => String(query || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const scoreSearchItem = (item, query) => {
    const tokens = tokenizeQuery(query);
    if (!tokens.length) return 1;
    const title = (item.title || '').toLowerCase();
    const category = (item.category || '').toLowerCase();
    const summary = (item.summary || '').toLowerCase();
    const keywords = (item.keywords || '').toLowerCase();
    const haystack = `${title} ${category} ${summary} ${keywords}`;

    for (let i = 0; i < tokens.length; i += 1) {
      if (!haystack.includes(tokens[i])) return 0;
    }

    const fullQuery = tokens.join(' ');
    let score = 10;
    if (title.includes(fullQuery)) score += 35;
    tokens.forEach((tok) => {
      if (title.includes(tok)) score += 16;
      else if (category.includes(tok)) score += 10;
      else if (keywords.includes(tok)) score += 8;
      else if (summary.includes(tok)) score += 5;
    });
    return score;
  };

  const highlightText = (text, query) => {
    const raw = String(text || '');
    const tokens = Array.from(new Set(tokenizeQuery(query))).sort((a, b) => b.length - a.length);
    if (!tokens.length) return escapeHtml(raw);
    const escapedTokens = tokens.map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escapedTokens.join('|')})`, 'gi');
    return raw
      .split(regex)
      .map((part, idx) => (idx % 2 === 1
        ? `<mark class="search-hl">${escapeHtml(part)}</mark>`
        : escapeHtml(part)))
      .join('');
  };

  const doneList = () => {
    const value = store.get(DONE_KEY, []);
    return Array.isArray(value) ? value : [];
  };
  const durasiMap = () => {
    const value = store.get(DURASI_KEY, {});
    return value && typeof value === 'object' ? value : {};
  };
  const bookmarkList = () => {
    const value = store.get(BOOKMARK_KEY, []);
    return Array.isArray(value) ? value : [];
  };
  function toggleBookmark(slug) {
    if (!slug) return false;
    const list = bookmarkList();
    const exists = list.includes(slug);
    const next = exists ? list.filter((item) => item !== slug) : [...list, slug];
    store.set(BOOKMARK_KEY, next);
    return !exists;
  }

  function markRead(slug, detik) {
    if (!slug) return;
    const done = doneList();
    if (!done.includes(slug)) {
      done.push(slug);
      store.set(DONE_KEY, done);
    }
    if (typeof detik === 'number' && detik > 0) {
      const durasi = durasiMap();
      durasi[slug] = fmtDur(detik);
      store.set(DURASI_KEY, durasi);
    }
  }

  function fmtDur(totalDetik) {
    const menit = String(Math.floor(totalDetik / 60)).padStart(2, '0');
    const detik = String(totalDetik % 60).padStart(2, '0');
    return `${menit}:${detik}`;
  }

  /* ---------- Toast kecil untuk umpan balik ---------- */
  let toastTimer = null;
  function toast(message) {
    let el = qs('.tb-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'tb-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* ---------- 1. Profil lokal (dari halaman login demo) ---------- */
  function initUserProfile() {
    const user = store.get(USER_KEY, null);
    if (!user || !user.nama) return;

    const navLogin = qs('.nav-login');
    if (navLogin && !qs('#main .profile-box')) {
      navLogin.textContent = `Halo, ${user.nama}`;
      navLogin.setAttribute('aria-label', `Profil ${user.nama}`);
    }
  }

  /* ---------- 2. Menu hamburger ---------- */
  function initNav() {
    const toggle = qs('#navToggle');
    const menu = qs('#navMenu');
    if (!toggle || !menu) return;

    let backdrop = qs('.nav-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'nav-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
    }

    const setMenuState = (open) => {
      menu.classList.toggle('open', open);
      toggle.classList.toggle('is-open', open);
      backdrop.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    };

    const close = () => {
      if (menu.classList.contains('open')) setMenuState(false);
    };

    toggle.addEventListener('click', () => {
      setMenuState(!menu.classList.contains('open'));
    });

    backdrop.addEventListener('click', close);

    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !menu.contains(e.target)) close();
    });

    qsa('a', menu).forEach((link) => link.addEventListener('click', close));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });

    const desktopMq = window.matchMedia && window.matchMedia('(min-width: 1025px)');
    if (desktopMq) {
      const handleMq = (ev) => { if (ev.matches) close(); };
      if (desktopMq.addEventListener) desktopMq.addEventListener('change', handleMq);
      else if (desktopMq.addListener) desktopMq.addListener(handleMq);
    }
  }

  /* ---------- 3. Sapaan hangat + efek ketik di beranda ---------- */
  function initGreeting() {
    const subtitle = qs('.hero-text h2');
    const heroText = qs('.hero-text');
    if (!subtitle || !heroText) return;

    const user = store.get(USER_KEY, null);
    const jam = new Date().getHours();
    let sapaan = 'Selamat Malam, Teman';
    if (jam >= 5 && jam < 11) sapaan = 'Selamat Pagi · Semangat Hari Ini';
    else if (jam >= 11 && jam < 15) sapaan = 'Selamat Siang · Jangan Lupa Istirahat';
    else if (jam >= 15 && jam < 18) sapaan = 'Selamat Sore · Bagaimana Harimu?';

    const badge = document.createElement('div');
    badge.className = 'greeting-pill';
    badge.textContent = user && user.nama
      ? `${sapaan} ${user.nama}!`
      : sapaan;
    heroText.insertBefore(badge, heroText.firstChild);
  }

  /* ---------- 4. Beranda: status kuis & profil ---------- */
  function initHomeStatus() {
    const btnKuis = qs('#btnKuisHome');
    const params = new URLSearchParams(window.location.search);

    if (btnKuis) {
      const saved = store.get(QUIZ_KEY, null);
      if (saved && saved.profile && saved.profile.category) {
        const badge = document.createElement('div');
        badge.style.cssText =
          'display:inline-flex;align-items:center;gap:0.35rem;background:#dcfce7;color:#166534;' +
          'font-size:0.75rem;font-weight:800;padding:0.28rem 0.75rem;border-radius:999px;' +
          'margin-bottom:0.65rem;line-height:1.3;';
        badge.textContent = `Sudah Diisi • ${saved.profile.category.split(' (')[0]}`;
        btnKuis.parentNode.insertBefore(badge, btnKuis);

        btnKuis.textContent = 'Lihat Hasil →';
        btnKuis.style.cssText =
          'display:inline-flex;align-items:center;justify-content:center;gap:0.4rem;' +
          'white-space:nowrap;padding:0.65rem 1.35rem;font-size:0.9rem;border-radius:999px;';
        btnKuis.setAttribute('href', 'Quiz/Quiz.html?mode=hasil');
      }
    }

    if (params.get('kuis') === 'selesai') toast('Hasil refleksimu tersimpan di perangkat ini.');
    if (params.get('login') === 'masuk') {
      const user = store.get(USER_KEY, null);
      if (user && user.nama) toast(`Selamat datang kembali, ${user.nama}!`);
    }
  }

  /* ---------- 5. Halaman Edukasi: filter, cari pintar, highlight, urutkan, bookmark, paginasi ---------- */
  function initEdukasi() {
    const cats = qsa('.cat');
    const posts = qsa('.post');
    if (!cats.length || !posts.length) return;

    const searchInput = qs('#searchInput');
    const searchForm = qs('#searchForm');
    const searchClear = qs('#searchClear');
    const searchAssist = qs('#searchAssist');
    const searchPanel = qs('.search-panel') || searchForm;
    const articleGrid = qs('#articleGrid');
    const emptyMsg = qs('#emptyMsg');
    const emptyMsgText = qs('#emptyMsgText');
    const resetSearchBtn = qs('#resetSearchBtn');
    const articlesSection = qs('.articles');
    const pagination = qs('#eduPagination');
    const PAGE_SIZE = 4;
    const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));

    const params = new URLSearchParams(window.location.search);
    const requestedPage = Number(params.get('page')) || 1;
    let currentPage = Math.min(Math.max(1, requestedPage), totalPages);
    const validCats = new Set(cats.map((btn) => btn.dataset.cat));
    let activeCat = validCats.has(params.get('cat')) ? params.get('cat') : 'Semua';
    let activeSort = ['default', 'tercepat', 'belum'].includes(params.get('sort'))
      ? params.get('sort')
      : 'default';

    if (searchInput && params.get('q')) {
      searchInput.value = params.get('q');
    }

    // Status bar dibuat sekali saja.
    let statusBar = qs('#eduStatusBar');
    if (!statusBar && articlesSection && searchPanel) {
      statusBar = document.createElement('div');
      statusBar.className = 'edu-status-bar';
      statusBar.id = 'eduStatusBar';
      statusBar.innerHTML = `
        <span class="edu-count" id="eduCount"></span>
        <div class="edu-controls">
          <select class="edu-sort" id="eduSort" aria-label="Urutkan artikel">
            <option value="default">Urutkan: Terbaru</option>
            <option value="tercepat">Durasi Tercepat</option>
            <option value="belum">Belum Dibaca Dulu</option>
          </select>
          <button type="button" class="random-topic-btn" id="randomTopicBtn">Baca Acak</button>
        </div>
      `;
      searchPanel.insertAdjacentElement('afterend', statusBar);
      qs('#randomTopicBtn').addEventListener('click', () => {
        const available = posts.filter((post) => {
          const link = qs('a.go', post);
          return post.dataset.matched === 'true' && link && link.getAttribute('href') && link.getAttribute('href') !== '#';
        });
        if (!available.length) {
          toast('Tidak ada materi yang cocok untuk dibaca acak.');
          return;
        }
        const pick = available[Math.floor(Math.random() * available.length)];
        window.location.href = qs('a.go', pick).getAttribute('href');
      });
    }

    const sortSelect = qs('#eduSort', statusBar || document);
    if (sortSelect) sortSelect.value = activeSort;

    const countLabel = qs('#eduCount', statusBar || document);
    const done = doneList();
    const durasi = durasiMap();

    // Dukungan URL lama: ?baca=slug&durasi=mm:ss
    const legacySlug = params.get('baca');
    if (legacySlug) {
      if (!done.includes(legacySlug)) {
        done.push(legacySlug);
        store.set(DONE_KEY, done);
      }
      const legacyDurasi = params.get('durasi');
      if (legacyDurasi && /^\d{1,2}:\d{2}$/.test(legacyDurasi)) {
        durasi[legacySlug] = legacyDurasi;
        store.set(DURASI_KEY, durasi);
      }
      params.delete('baca');
      params.delete('durasi');
      const query = params.toString();
      const clean = window.location.pathname + (query ? `?${query}` : '') + window.location.hash;
      try { history.replaceState({}, '', clean); } catch (e) {}
    }

    // Simpan teks asli untuk highlight, urutan asli, dan metadata tiap kartu.
    const savedInit = bookmarkList();
    posts.forEach((post, index) => {
      const slug = post.dataset.slug || '';
      const titleEl = qs('h3', post);
      const descEl = qs('p', post);
      const metaText = qs('.meta', post)?.textContent || '';
      const minMatch = metaText.match(/(\d+)\s*min/i);
      const indexEntry = SEARCH_BY_SLUG[slug];

      post.dataset.order = String(index);
      post.dataset.readMin = String(indexEntry ? indexEntry.readMin : (minMatch ? Number(minMatch[1]) : 5));
      if (titleEl && !post.dataset.origTitle) post.dataset.origTitle = titleEl.textContent || '';
      if (descEl && !post.dataset.origDesc) post.dataset.origDesc = descEl.textContent || '';

      if (slug && !qs('.bookmark-btn', post)) {
        const bmBtn = document.createElement('button');
        bmBtn.type = 'button';
        const isSaved = savedInit.includes(slug);
        bmBtn.className = `bookmark-btn${isSaved ? ' saved' : ''}`;
        bmBtn.setAttribute('aria-pressed', String(isSaved));
        bmBtn.setAttribute('aria-label', isSaved ? 'Hapus dari tersimpan' : 'Simpan artikel');
        bmBtn.title = isSaved ? 'Hapus dari tersimpan' : 'Simpan artikel';
        bmBtn.textContent = isSaved ? '★' : '☆';
        bmBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const nowSaved = toggleBookmark(slug);
          bmBtn.classList.toggle('saved', nowSaved);
          bmBtn.setAttribute('aria-pressed', String(nowSaved));
          bmBtn.setAttribute('aria-label', nowSaved ? 'Hapus dari tersimpan' : 'Simpan artikel');
          bmBtn.title = nowSaved ? 'Hapus dari tersimpan' : 'Simpan artikel';
          bmBtn.textContent = nowSaved ? '★' : '☆';
          toast(nowSaved ? 'Artikel disimpan di perangkat ini.' : 'Artikel dihapus dari daftar tersimpan.');
          if (activeCat === '__BOOKMARKS__') filterArticles();
        });
        post.appendChild(bmBtn);
      }

      if (!slug || !done.includes(slug)) return;

      if (!qs('.read-badge', post)) {
        const badge = document.createElement('span');
        badge.className = 'read-badge';
        badge.textContent = 'Sudah Dibaca';
        const body = qs('.post-body', post);
        if (body) body.prepend(badge);
      }

      if (durasi[slug]) {
        qsa('.meta span', post).forEach((span) => {
          if (span.textContent.includes('baca')) {
            span.textContent = `${durasi[slug]} dibaca`;
          }
        });
      }
    });

    // Sinkronisasi tombol kategori aktif dengan URL.
    const syncCatButtons = () => {
      cats.forEach((c) => {
        const isAct = c.dataset.cat === activeCat;
        c.classList.toggle('active', isAct);
        if (isAct) c.setAttribute('aria-pressed', 'true');
        else c.removeAttribute('aria-pressed');
      });
    };
    syncCatButtons();

    const syncUrlState = (q) => {
      const next = new URLSearchParams();
      if (q) next.set('q', q);
      if (activeCat && activeCat !== 'Semua') next.set('cat', activeCat);
      if (activeSort && activeSort !== 'default') next.set('sort', activeSort);
      if (!q && activeCat === 'Semua' && activeSort === 'default' && currentPage > 1) {
        next.set('page', String(currentPage));
      }
      const queryStr = next.toString();
      const targetUrl = window.location.pathname + (queryStr ? `?${queryStr}` : '') + window.location.hash;
      try { history.replaceState({}, '', targetUrl); } catch (e) {}
    };

    const renderSearchAssist = () => {
      if (!searchAssist) return;
      const currentVal = (searchInput ? searchInput.value.trim() : '').toLowerCase();
      const historyList = getSearchHistory();
      const parts = [];

      if (historyList.length) {
        parts.push('<span class="search-assist-label">Terakhir:</span>');
        historyList.forEach((term) => {
          const activeCls = term.toLowerCase() === currentVal ? ' active' : '';
          parts.push(
            `<button type="button" class="search-chip search-chip-history${activeCls}" data-q="${escapeHtml(term)}">${escapeHtml(term)}</button>`
          );
        });
        parts.push('<button type="button" class="search-chip search-chip-clear" data-clear-history="1">Hapus</button>');
      }

      parts.push('<span class="search-assist-label">Populer:</span>');
      POPULAR_SEARCH_TOPICS.forEach((topic) => {
        const activeCls = topic.toLowerCase() === currentVal ? ' active' : '';
        parts.push(
          `<button type="button" class="search-chip${activeCls}" data-q="${escapeHtml(topic)}">${escapeHtml(topic)}</button>`
        );
      });

      searchAssist.innerHTML = parts.join('');
    };

    const renderPagination = (usePagination) => {
      if (!pagination) return;
      pagination.hidden = !usePagination || totalPages <= 1;
      if (pagination.hidden) return;

      pagination.innerHTML = '';
      if (currentPage > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'page';
        prevBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>';
        prevBtn.setAttribute('aria-label', 'Halaman sebelumnya');
        prevBtn.addEventListener('click', () => {
          currentPage -= 1;
          filterArticles();
          window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
        pagination.appendChild(prevBtn);
      }

      for (let p = 1; p <= totalPages; p += 1) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `page${p === currentPage ? ' active' : ''}`;
        btn.textContent = String(p);
        if (p === currentPage) btn.setAttribute('aria-current', 'page');
        btn.addEventListener('click', () => {
          currentPage = p;
          filterArticles();
          window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
        pagination.appendChild(btn);
      }

      if (currentPage < totalPages) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'page';
        nextBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
        nextBtn.setAttribute('aria-label', 'Halaman berikutnya');
        nextBtn.addEventListener('click', () => {
          currentPage += 1;
          filterArticles();
          window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
        pagination.appendChild(nextBtn);
      }
    };

    const updateCount = (matchedCount, visibleCount, query, usePagination) => {
      if (!countLabel) return;
      const selesai = posts.filter((post) => post.dataset.slug && done.includes(post.dataset.slug)).length;
      let isi = '';
      if (activeCat === '__BOOKMARKS__') {
        isi = query
          ? `Ditemukan <strong>${matchedCount}</strong> artikel tersimpan untuk "${escapeHtml(query)}"`
          : `Menampilkan <strong>${matchedCount}</strong> artikel tersimpan`;
      } else if (query) {
        isi = `Ditemukan <strong>${matchedCount}</strong> materi untuk "${escapeHtml(query)}"`;
      } else if (activeCat && activeCat !== 'Semua') {
        isi = `Ditemukan <strong>${matchedCount}</strong> materi untuk "${escapeHtml(activeCat)}"`;
      } else if (usePagination) {
        isi = `Menampilkan <strong>${visibleCount}</strong> dari <strong>${matchedCount}</strong> materi (Hal. ${currentPage}/${totalPages})`;
      } else {
        isi = `Menampilkan <strong>${matchedCount}</strong> materi pilihan`;
      }
      const tambahan = selesai
        ? ` · <span class="done-pill">${selesai}/${posts.length} Selesai</span>`
        : '';
      countLabel.innerHTML = isi + tambahan;
    };

    const filterArticles = () => {
      const rawQ = searchInput ? searchInput.value.trim() : '';
      const q = rawQ.toLowerCase();
      if (searchClear) searchClear.hidden = !rawQ;

      const saved = bookmarkList();
      const usePagination = activeCat === 'Semua' && !q && activeSort === 'default';
      const matched = [];
      const scoreMap = new Map();

      posts.forEach((post) => {
        const slug = post.dataset.slug || '';
        const indexEntry = SEARCH_BY_SLUG[slug];
        const item = {
          title: post.dataset.origTitle || qs('h3', post)?.textContent || '',
          category: qs('.tag', post)?.textContent || '',
          summary: post.dataset.origDesc || qs('p', post)?.textContent || '',
          keywords: indexEntry ? indexEntry.keywords : ''
        };
        const catCocok = activeCat === 'Semua'
          ? true
          : activeCat === '__BOOKMARKS__'
            ? saved.includes(slug)
            : post.dataset.cat === activeCat;
        const score = scoreSearchItem(item, q);
        const cocok = catCocok && score > 0;

        post.dataset.matched = String(cocok);
        scoreMap.set(post, score);
        if (cocok) matched.push(post);

        const titleEl = qs('h3', post);
        const descEl = qs('p', post);
        if (titleEl) {
          titleEl.innerHTML = q ? highlightText(item.title, rawQ) : escapeHtml(item.title);
        }
        if (descEl) {
          descEl.innerHTML = q ? highlightText(item.summary, rawQ) : escapeHtml(item.summary);
        }
      });

      const ordered = [...posts].sort((a, b) => {
        if (activeSort === 'tercepat') {
          const diff = Number(a.dataset.readMin) - Number(b.dataset.readMin);
          if (diff !== 0) return diff;
        } else if (activeSort === 'belum') {
          const aDone = done.includes(a.dataset.slug || '') ? 1 : 0;
          const bDone = done.includes(b.dataset.slug || '') ? 1 : 0;
          if (aDone !== bDone) return aDone - bDone;
        } else if (q) {
          const sDiff = (scoreMap.get(b) || 0) - (scoreMap.get(a) || 0);
          if (sDiff !== 0) return sDiff;
        }
        return Number(a.dataset.order) - Number(b.dataset.order);
      });

      if (articleGrid) {
        ordered.forEach((post) => articleGrid.appendChild(post));
      }

      const orderedMatched = ordered.filter((post) => post.dataset.matched === 'true');
      const start = usePagination ? (currentPage - 1) * PAGE_SIZE : 0;
      const end = usePagination ? start + PAGE_SIZE : orderedMatched.length;
      const visibleSet = new Set(orderedMatched.slice(start, end));

      posts.forEach((post) => {
        const tampil = visibleSet.has(post);
        post.hidden = !tampil;
        if (tampil && !reduceMotion) {
          post.classList.remove('reveal-in');
          void post.offsetWidth;
          post.classList.add('reveal-in');
        }
      });

      if (emptyMsg) {
        emptyMsg.hidden = orderedMatched.length > 0;
        if (orderedMatched.length === 0) {
          const msg = activeCat === '__BOOKMARKS__'
            ? 'Belum ada artikel yang disimpan. Klik ikon bintang (☆) pada artikel untuk menyimpannya.'
            : rawQ
              ? `Tidak ada materi yang cocok dengan "${rawQ}". Coba kata kunci lain atau reset filter.`
              : 'Artikel tidak ditemukan. Coba kata kunci atau kategori lain.';
          if (emptyMsgText) emptyMsgText.textContent = msg;
          else emptyMsg.textContent = msg;
        }
      }
      renderPagination(usePagination);
      updateCount(orderedMatched.length, visibleSet.size, rawQ, usePagination);
      renderSearchAssist();
      syncUrlState(rawQ);
    };

    const resetAllFilters = () => {
      if (searchInput) searchInput.value = '';
      activeCat = 'Semua';
      activeSort = 'default';
      currentPage = 1;
      if (sortSelect) sortSelect.value = 'default';
      syncCatButtons();
      filterArticles();
      if (searchInput) searchInput.focus();
    };

    cats.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        currentPage = 1;
        syncCatButtons();
        filterArticles();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        activeSort = sortSelect.value;
        currentPage = 1;
        filterArticles();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        currentPage = 1;
        filterArticles();
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (searchInput.value) {
            e.preventDefault();
            searchInput.value = '';
            currentPage = 1;
            filterArticles();
          } else {
            searchInput.blur();
          }
        }
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        currentPage = 1;
        filterArticles();
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (searchInput && searchInput.value.trim()) {
          saveSearchHistory(searchInput.value.trim());
        }
        currentPage = 1;
        filterArticles();
      });
    }

    if (searchAssist) {
      searchAssist.addEventListener('click', (e) => {
        const clearBtn = e.target.closest('[data-clear-history]');
        if (clearBtn) {
          clearSearchHistory();
          renderSearchAssist();
          return;
        }
        const chip = e.target.closest('.search-chip[data-q]');
        if (!chip || !searchInput) return;
        const val = chip.dataset.q || '';
        const isSame = searchInput.value.trim().toLowerCase() === val.toLowerCase();
        searchInput.value = isSame ? '' : val;
        if (!isSame && val) saveSearchHistory(val);
        currentPage = 1;
        filterArticles();
        searchInput.focus();
      });
    }

    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', resetAllFilters);
    }

    filterArticles();
  }

  /* ---------- 6. Halaman Materi: progres, timer, catatan dibaca ---------- */
  function initArticleReader() {
    const card = qs('.reader-card');
    if (!card) return;

    const SLUG_PATTERNS = [
      ['cyberbullying', 'cyberbullying'],
      ['mengatasi-overthinking', 'overthinking'],
      ['mengatasi-burnout', 'burnout'],
      ['mengatasi-malas', 'malas'],
      ['mengelola-emosi', 'emosi'],
      ['komunikasi-asertif', 'komunikasi'],
      ['persiapan-ujian', 'ujian'],
      ['memilih-jurusan', 'jurusan'],
      ['kebiasaan-baik', 'kebiasaan'],
      ['stress', 'stress'],
      ['toxic', 'toxic'],
      ['waktu', 'belajar'],
      ['potensi', 'karier'],
      ['teknik', 'pernapasan'],
      ['bullying', 'bullying'],
      ['percaya', 'percaya']
    ];
    const fileName = decodeURIComponent(window.location.pathname.split('/').pop() || '').toLowerCase();
    let slug = card.dataset.slug || '';
    if (!slug) {
      const found = SLUG_PATTERNS.find(([needle]) => fileName.includes(needle));
      slug = found ? found[1] : '';
    }

    // Tandai dibaca saat artikel dibuka.
    if (slug) markRead(slug, 0);

    let detik = 0;
    const timerSpan = qsa('.reader-meta span').find((span) => span.textContent.includes('baca'));
    if (timerSpan) timerSpan.textContent = '00:00 dibaca';

    const simpan = () => {
      if (slug && detik > 0) markRead(slug, detik);
    };

    if (timerSpan) {
      setInterval(() => {
        if (document.hidden) return;
        detik += 1;
        timerSpan.textContent = `${fmtDur(detik)} dibaca`;
        if (detik % 10 === 0) simpan();
      }, 1000);
    }

    window.addEventListener('pagehide', simpan);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) simpan();
    });
  }

  /* ---------- 7. Mini ceklis di artikel ---------- */
  function initMiniQuiz() {
    const box = qs('.quiz-box');
    const result = qs('#quizResult');
    const checks = qsa('.q-check');
    if (!box || !result || !checks.length) return;

    const awal = result.textContent;
    const cadangan = [
      '',
      'Baru 1 sinyal muncul—tetap perhatikan kondisi dirimu ya.',
      'Ada 2 sinyal yang kamu rasakan—mulai luangkan waktu untuk istirahat.',
      '3 sinyal muncul bersamaan—coba ceritakan bebanmu ke orang terdekat.',
      'Keempat sinyal muncul bersamaan. Jangan dipendam sendirian—kamu berhak dapat dukungan.'
    ];

    checks.forEach((cb) => {
      cb.addEventListener('change', () => {
        const jumlah = qsa('.q-check:checked').length;
        result.textContent = jumlah === 0
          ? awal
          : (box.dataset[`msg${jumlah}`] || cadangan[jumlah] || awal);
      });
    });
  }

  /* ---------- 8. Progres baca, navbar adaptif & tombol kembali ke atas ---------- */
  function initScrollUX() {
    const progress = qs('#readProgress');
    const navbar = qs('.navbar');
    let topBtn = qs('.back-to-top');

    if (!topBtn) {
      topBtn = document.createElement('button');
      topBtn.type = 'button';
      topBtn.className = 'back-to-top';
      topBtn.setAttribute('aria-label', 'Kembali ke atas');
      topBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>';
      document.body.appendChild(topBtn);
    }

    const update = () => {
      const scrollTop = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progress && docHeight > 0) {
        progress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
      }
      if (navbar) navbar.classList.toggle('scrolled', scrollTop > 16);
      topBtn.classList.toggle('show', scrollTop > 300);
    };

    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- 9. Muncul halus saat scroll ---------- */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const targets = qsa(
      '.features li, .card, .post, .sign-item, .callout-quote, .tldr-box, ' +
      '.quiz-box, .cta-bk, .nav-card, .aspirasi, .service-card, .step-card, .team-card, ' +
      '.home-stat, .home-cta, .home-reflection-entry, .reflection-card, .value-card, ' +
      '.stat-item, .mission-list li, .faq details, .aside-card, .form-card, ' +
      '.story-box, .vision-box, .contact-box, .cta-band, .q-item'
    );
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
      let visibleIdx = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Math.min(visibleIdx * 65, 320);
        visibleIdx += 1;
        setTimeout(() => entry.target.classList.add('reveal-in'), delay);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });

    targets.forEach((el) => {
      el.classList.add('reveal-init');
      observer.observe(el);
    });
  }

  /* ---------- 10. Efek 3D tilt (khusus perangkat dengan mouse) ---------- */
  function initTilt() {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    qsa('.card, .post, .sign-item, .service-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- 11. Riak air saat tombol diklik ---------- */
  function initRipple() {
    if (reduceMotion) return;
    qsa('.btn, .cat, .go, .tool-btn, .random-topic-btn, .btn-submit-quiz').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const ripple = document.createElement('span');
        ripple.className = 'ripple-wave';
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        const dariKeyboard = e.detail === 0;
        const x = dariKeyboard ? rect.width / 2 : e.clientX - rect.left;
        const y = dariKeyboard ? rect.height / 2 : e.clientY - rect.top;
        ripple.style.left = `${x - size / 2}px`;
        ripple.style.top = `${y - size / 2}px`;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 550);
      });
    });
  }

  /* ---------- 12. Bagikan materi ---------- */
  function initShare() {
    const metaBar = qs('.reader-meta');
    if (!metaBar || qs('.share-pill', metaBar)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'share-pill';
    btn.textContent = 'Bagikan Materi';
    btn.setAttribute('aria-label', 'Salin tautan artikel ini');

    btn.addEventListener('click', async () => {
      const pesanSukses = () => {
        btn.textContent = 'Link Tersalin!';
        setTimeout(() => { btn.textContent = 'Bagikan Materi'; }, 2000);
      };
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(window.location.href);
          pesanSukses();
        } else {
          const temp = document.createElement('textarea');
          temp.value = window.location.href;
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          const berhasil = document.execCommand('copy');
          temp.remove();
          if (berhasil) pesanSukses();
          else toast('Silakan salin alamat halaman ini dari bilah URL.');
        }
      } catch (e) {
        toast('Silakan salin alamat halaman ini dari bilah URL.');
      }
    });

    metaBar.appendChild(btn);
  }

  /* ---------- 13. Toolbar bacaan: ukuran huruf, sepia, napas, hujan ---------- */
  function initReaderTools() {
    const card = qs('.reader-card');
    const body = qs('.reader-body');
    if (!card || !body) return;

    // Ukuran huruf + mode nyaman mata.
    if (!qs('.reader-toolbar')) {
      const toolbar = document.createElement('div');
      toolbar.className = 'reader-toolbar';
      toolbar.innerHTML = `
        <div class="font-controls" aria-label="Atur ukuran teks">
          <span>Ukuran Teks:</span>
          <button type="button" class="tool-btn" data-size="0.95" aria-label="Perkecil teks">A-</button>
          <button type="button" class="tool-btn active" data-size="1.05" aria-label="Ukuran teks standar" aria-pressed="true">A</button>
          <button type="button" class="tool-btn" data-size="1.2" aria-label="Perbesar teks">A+</button>
        </div>
        <button type="button" class="tool-btn sepia-btn" id="toggleSepia" aria-pressed="false">Mode Nyaman Mata</button>
      `;
      body.insertAdjacentElement('beforebegin', toolbar);

      qsa('[data-size]', toolbar).forEach((btn) => {
        btn.addEventListener('click', () => {
          qsa('[data-size]', toolbar).forEach((b) => {
            b.classList.remove('active');
            b.removeAttribute('aria-pressed');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
          body.style.fontSize = `${btn.dataset.size}rem`;
        });
      });

      const sepiaBtn = qs('#toggleSepia', toolbar);
      sepiaBtn.addEventListener('click', () => {
        const aktif = card.classList.toggle('sepia-mode');
        sepiaBtn.classList.toggle('active', aktif);
        sepiaBtn.setAttribute('aria-pressed', String(aktif));
        sepiaBtn.textContent = aktif ? 'Mode Terang' : 'Mode Nyaman Mata';
      });
    }

    const toolbar = qs('.reader-toolbar');

    // Tombol simpan / bookmark artikel.
    const slug = card.dataset.slug || '';
    if (toolbar && slug && !qs('#bookmarkArticleBtn')) {
      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = 'tool-btn';
      bmBtn.id = 'bookmarkArticleBtn';
      const syncBm = (saved) => {
        bmBtn.classList.toggle('active', saved);
        bmBtn.setAttribute('aria-pressed', String(saved));
        bmBtn.textContent = saved ? '★ Tersimpan' : '☆ Simpan Materi';
      };
      syncBm(bookmarkList().includes(slug));
      bmBtn.addEventListener('click', () => {
        const saved = toggleBookmark(slug);
        syncBm(saved);
        toast(saved ? 'Materi disimpan ke daftar favoritmu.' : 'Materi dihapus dari daftar tersimpan.');
      });
      toolbar.appendChild(bmBtn);
    }

    //Suara rintik hujan memakai Web Audio API (tanpa file MP3).
    if (toolbar && !qs('#rainBtn') && (window.AudioContext || window.webkitAudioContext)) {
      const rainBtn = document.createElement('button');
      rainBtn.type = 'button';
      rainBtn.className = 'tool-btn';
      rainBtn.id = 'rainBtn';
      rainBtn.setAttribute('aria-pressed', 'false');
      rainBtn.textContent = 'Suara Hujan';
      toolbar.appendChild(rainBtn);

      let audioCtx = null;
      let rainNode = null;
      let playing = false;
      let busy = false;

      const stopRain = () => {
        try { if (rainNode) rainNode.stop(); } catch (e) {}
        try { if (audioCtx) audioCtx.close(); } catch (e) {}
        rainNode = null;
        audioCtx = null;
        playing = false;
        rainBtn.classList.remove('active');
        rainBtn.setAttribute('aria-pressed', 'false');
        rainBtn.textContent = 'Suara Hujan';
      };

      window.addEventListener('pagehide', stopRain);

      rainBtn.addEventListener('click', async () => {
        if (busy) return;
        busy = true;
        try {
          if (!playing) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') await audioCtx.resume();

            const bufferSize = 2 * audioCtx.sampleRate;
            const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i += 1) output[i] = Math.random() * 2 - 1;

            const source = audioCtx.createBufferSource();
            source.buffer = noiseBuffer;
            source.loop = true;

            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 420;

            const gain = audioCtx.createGain();
            gain.gain.value = 0.06;

            source.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            source.start(0);

            rainNode = source;
            playing = true;
            rainBtn.classList.add('active');
            rainBtn.setAttribute('aria-pressed', 'true');
            rainBtn.textContent = 'Hentikan Hujan';
          } else {
            stopRain();
          }
        } catch (e) {
          stopRain();
          toast('Maaf, suara hujan tidak dapat diputar di perangkat ini.');
        } finally {
          busy = false;
        }
      });
    }

    // Panduan napas 4-7-8.
    const cta = qs('.cta-bk', body);
    if (cta && !qs('.breath-widget')) {
      const box = document.createElement('div');
      box.className = 'breath-widget';
      box.innerHTML = `
        <div class="breath-info">
          <strong>Jeda Tenang 19 Detik (Teknik Napas 4-7-8)</strong>
          <p>Lagi tegang atau kepikiran? Tekan mulai dan ikuti gerakan lingkaran di samping.</p>
        </div>
        <div class="breath-stage">
          <div class="breath-circle" id="breathCircle" aria-live="polite">Siap</div>
          <button type="button" class="btn btn-outline btn-sm" id="startBreath">Mulai</button>
        </div>
      `;
      cta.insertAdjacentElement('beforebegin', box);

      const circle = qs('#breathCircle', box);
      const startBtn = qs('#startBreath', box);
      let jadwal = [];

      startBtn.addEventListener('click', () => {
        jadwal.forEach(clearTimeout);
        jadwal = [];
        startBtn.disabled = true;
        startBtn.textContent = 'Ikuti...';

        const tahap = (delay, teks, kelas) => {
          jadwal.push(setTimeout(() => {
            circle.textContent = teks;
            circle.className = `breath-circle ${kelas}`.trim();
          }, delay));
        };
        tahap(0, 'Tarik (4d)', 'inhale');
        tahap(4000, 'Tahan (7d)', 'hold');
        tahap(11000, 'Embus (8d)', 'exhale');
        jadwal.push(setTimeout(() => {
          circle.textContent = 'Rileks';
          circle.className = 'breath-circle';
          startBtn.disabled = false;
          startBtn.textContent = 'Ulangi';
        }, 19000));
      });
    }
  }

  /* ---------- 14. Modal aspirasi topik ---------- */
  function initAspirasi() {
    const trigger = qs('.aspirasi .btn');
    if (!trigger) return;

    let modal = qs('#aspirasiModal');

    const bukaModal = () => {
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'aspirasiModal';
        modal.className = 'tb-modal-backdrop';
        modal.innerHTML = `
          <div class="tb-modal" role="dialog" aria-modal="true" aria-labelledby="aspirasiJudul">
            <button type="button" class="tb-modal-close" aria-label="Tutup">✕</button>
            <h3 id="aspirasiJudul">Kirim Aspirasi Topik BK</h3>
            <p>Ada masalah atau topik yang pengen dibahas di TemanBicara? Tulis di bawah ini ya!</p>
            <form id="aspirasiForm">
              <input type="text" id="aspirasiTopic" maxlength="140" placeholder="Contoh: Cara mengatasi overthinking malam hari..." required>
              <div class="aspirasi-error" id="aspirasiError" role="alert" hidden></div>
              <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center;">Kirim Usulan →</button>
            </form>
            <div id="aspirasiFeedback" class="aspirasi-ok" hidden></div>
            <p class="aspirasi-riwayat" id="aspirasiRiwayat"></p>
          </div>
        `;
        document.body.appendChild(modal);

        const tutup = () => modal.classList.remove('open');
        qs('.tb-modal-close', modal).addEventListener('click', tutup);
        modal.addEventListener('click', (e) => { if (e.target === modal) tutup(); });

        qs('#aspirasiForm', modal).addEventListener('submit', (e) => {
          e.preventDefault();
          const input = qs('#aspirasiTopic', modal);
          const error = qs('#aspirasiError', modal);
          const feedback = qs('#aspirasiFeedback', modal);
          const teks = input.value.trim();

          if (teks.length < 5) {
            error.textContent = 'Tolong tulis usulan minimal 5 karakter ya.';
            error.hidden = false;
            input.focus();
            return;
          }
          error.hidden = true;

          const semua = store.get(ASPIRASI_KEY, []);
          const daftar = Array.isArray(semua) ? semua : [];
          daftar.push({
            teks,
            tanggal: new Date().toLocaleDateString('id-ID', {
              day: 'numeric', month: 'long', year: 'numeric'
            })
          });
          store.set(ASPIRASI_KEY, daftar);

          feedback.hidden = false;
          feedback.textContent = `Terima kasih! Usulan "${teks}" tersimpan di perangkat ini.`;
          input.value = '';
          tampilkanRiwayat();
        });
      }
      modal.classList.add('open');
      setTimeout(() => qs('#aspirasiTopic', modal)?.focus(), 120);
    };

    const tampilkanRiwayat = () => {
      const el = modal && qs('#aspirasiRiwayat', modal);
      if (!el) return;
      const semua = store.get(ASPIRASI_KEY, []);
      const jumlah = Array.isArray(semua) ? semua.length : 0;
      el.textContent = jumlah
        ? `${jumlah} usulan tersimpan di browser ini.`
        : 'Belum ada usulan tersimpan.'
    };

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      bukaModal();
      tampilkanRiwayat();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        modal.classList.remove('open');
      }
    });
  }

  /* ---------- 15. Kuis: isi nama otomatis dari profil ---------- */
  function initQuizPrefill() {
    const input = qs('#userName');
    if (!input || input.value.trim()) return;
    const user = store.get(USER_KEY, null);
    if (user && user.nama) {
      input.value = user.kelas ? `${user.nama} / ${user.kelas}` : user.nama;
    }
  }

  /* ---------- 16. Pencarian Cepat Global di Navbar (Semua Halaman) ---------- */
  function initGlobalSearch() {
    const navInner = qs('.nav-inner');
    if (!navInner) return;

    const prefix = getRootPrefix();
    let trigger = qs('#navSearchBtn');
    if (!trigger) {
      trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = 'navSearchBtn';
      trigger.className = 'nav-search-btn';
      trigger.setAttribute('aria-label', 'Buka pencarian cepat');
      trigger.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><span class="nav-search-label">Cari</span>';
      const navToggle = qs('#navToggle', navInner);
      if (navToggle) navInner.insertBefore(trigger, navToggle);
      else navInner.appendChild(trigger);
    }

    let backdrop = null;
    let input = null;
    let clearBtn = null;
    let bodyEl = null;
    let eduLink = null;
    let activeIdx = -1;

    const closeModal = () => {
      if (!backdrop) return;
      backdrop.classList.remove('open');
      activeIdx = -1;
    };

    const setActiveItem = (nextIdx) => {
      if (!bodyEl) return;
      const items = qsa('.tb-search-item', bodyEl);
      if (!items.length) {
        activeIdx = -1;
        return;
      }
      activeIdx = ((nextIdx % items.length) + items.length) % items.length;
      items.forEach((el, idx) => {
        const isAct = idx === activeIdx;
        el.classList.toggle('active', isAct);
        if (isAct) el.scrollIntoView({ block: 'nearest' });
      });
    };

    const renderModalBody = (rawQ) => {
      if (!bodyEl) return;
      const q = String(rawQ || '').trim();
      if (clearBtn) clearBtn.hidden = !q;
      if (eduLink) {
        eduLink.href = `${prefix}edukasi.html${q ? `?q=${encodeURIComponent(q)}` : ''}`;
      }

      const done = doneList();

      if (!q) {
        const historyList = getSearchHistory();
        const sections = [];

        if (historyList.length) {
          sections.push(`
            <div>
              <div class="tb-search-group-title">Pencarian Terakhir</div>
              <div class="tb-search-chips">
                ${historyList.map((term) => `<button type="button" class="tb-search-chip" data-q="${escapeHtml(term)}">${escapeHtml(term)}</button>`).join('')}
              </div>
            </div>
          `);
        }

        sections.push(`
          <div>
            <div class="tb-search-group-title">Topik Populer</div>
            <div class="tb-search-chips">
              ${POPULAR_SEARCH_TOPICS.map((topic) => `<button type="button" class="tb-search-chip" data-q="${escapeHtml(topic)}">${escapeHtml(topic)}</button>`).join('')}
            </div>
          </div>
        `);

        const quickLinks = SEARCH_INDEX.filter((item) => item.type === 'Halaman').slice(0, 4);
        sections.push(`
          <div>
            <div class="tb-search-group-title">Akses Cepat</div>
            <div class="tb-search-list">
              ${quickLinks.map((item) => `
                <a class="tb-search-item" href="${prefix}${item.href}">
                  <span class="tb-search-emoji" aria-hidden="true">${item.emoji}</span>
                  <span class="tb-search-info">
                    <span class="tb-search-title">${escapeHtml(item.title)}</span>
                    <span class="tb-search-desc">${escapeHtml(item.summary)}</span>
                  </span>
                  <span class="tb-search-meta">${escapeHtml(item.category)}</span>
                </a>
              `).join('')}
            </div>
          </div>
        `);

        bodyEl.innerHTML = sections.join('');
        activeIdx = -1;
        return;
      }

      const scored = SEARCH_INDEX
        .map((item) => ({ item, score: scoreSearchItem(item, q) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score);

      if (!scored.length) {
        bodyEl.innerHTML = `
          <div class="tb-search-empty">
            Tidak ditemukan hasil untuk <strong>"${escapeHtml(q)}"</strong>.<br>
            Coba kata kunci lain seperti <em>stres</em>, <em>cemas</em>, <em>belajar</em>, atau <em>bullying</em>.
          </div>
        `;
        activeIdx = -1;
        return;
      }

      const artikel = scored.filter((entry) => entry.item.type === 'Artikel');
      const halaman = scored.filter((entry) => entry.item.type === 'Halaman');
      const groups = [];

      const renderItem = ({ item }) => {
        const meta = item.type === 'Artikel'
          ? (done.includes(item.slug) ? 'Dibaca' : `${item.readMin} min`)
          : item.category;
        return `
          <a class="tb-search-item" href="${prefix}${item.href}" data-save-q="${escapeHtml(q)}">
            <span class="tb-search-emoji" aria-hidden="true">${item.emoji}</span>
            <span class="tb-search-info">
              <span class="tb-search-title">${highlightText(item.title, q)}</span>
              <span class="tb-search-desc">${highlightText(item.summary, q)}</span>
            </span>
            <span class="tb-search-meta">${escapeHtml(meta)}</span>
          </a>
        `;
      };

      if (artikel.length) {
        groups.push(`
          <div>
            <div class="tb-search-group-title">Artikel Edukasi (${artikel.length})</div>
            <div class="tb-search-list">${artikel.map(renderItem).join('')}</div>
          </div>
        `);
      }

      if (halaman.length) {
        groups.push(`
          <div>
            <div class="tb-search-group-title">Halaman &amp; Fitur (${halaman.length})</div>
            <div class="tb-search-list">${halaman.map(renderItem).join('')}</div>
          </div>
        `);
      }

      bodyEl.innerHTML = groups.join('');
      setActiveItem(0);
    };

    const ensureModal = () => {
      if (backdrop) return;
      backdrop = document.createElement('div');
      backdrop.className = 'tb-search-backdrop';
      backdrop.id = 'globalSearchModal';
      backdrop.innerHTML = `
        <div class="tb-search-modal" role="dialog" aria-modal="true" aria-label="Pencarian cepat TemanBicara">
          <div class="tb-search-head">
            <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="search" id="globalSearchInput" placeholder="Cari artikel, gejala, atau halaman... (mis. overthinking, kuis)" aria-label="Cari di TemanBicara" autocomplete="off">
            <button type="button" class="tb-search-clear" id="globalSearchClear" hidden>Hapus</button>
            <button type="button" class="tb-search-close" id="globalSearchClose" aria-label="Tutup pencarian">Esc</button>
          </div>
          <div class="tb-search-body" id="globalSearchBody"></div>
          <div class="tb-search-foot">
            <span>↑↓ navigasi · Enter buka · Esc tutup</span>
            <a id="globalSearchEduLink" href="${prefix}edukasi.html">Lihat semua di Edukasi →</a>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      input = qs('#globalSearchInput', backdrop);
      clearBtn = qs('#globalSearchClear', backdrop);
      bodyEl = qs('#globalSearchBody', backdrop);
      eduLink = qs('#globalSearchEduLink', backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      qs('#globalSearchClose', backdrop).addEventListener('click', closeModal);
      clearBtn.addEventListener('click', () => {
        input.value = '';
        renderModalBody('');
        input.focus();
      });
      input.addEventListener('input', () => renderModalBody(input.value));
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveItem(activeIdx + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveItem(activeIdx - 1);
        } else if (e.key === 'Enter') {
          const items = qsa('.tb-search-item', bodyEl);
          const target = items[activeIdx >= 0 ? activeIdx : 0];
          if (target) {
            e.preventDefault();
            if (input.value.trim()) saveSearchHistory(input.value.trim());
            window.location.href = target.getAttribute('href');
          }
        }
      });

      bodyEl.addEventListener('click', (e) => {
        const chip = e.target.closest('.tb-search-chip[data-q]');
        if (chip) {
          input.value = chip.dataset.q || '';
          renderModalBody(input.value);
          input.focus();
          return;
        }
        const link = e.target.closest('.tb-search-item[data-save-q]');
        if (link && link.dataset.saveQ) {
          saveSearchHistory(link.dataset.saveQ);
        }
      });

      eduLink.addEventListener('click', () => {
        if (input && input.value.trim()) saveSearchHistory(input.value.trim());
      });
    };

    const openModal = () => {
      ensureModal();
      backdrop.classList.add('open');
      renderModalBody(input.value);
      setTimeout(() => input && input.focus(), 40);
    };

    trigger.addEventListener('click', openModal);

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (backdrop && backdrop.classList.contains('open')) closeModal();
        else openModal();
        return;
      }

      if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) {
        closeModal();
        return;
      }

      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
      if (e.key === '/' && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const eduInput = qs('#searchInput');
        e.preventDefault();
        if (eduInput) {
          eduInput.focus();
          eduInput.select();
        } else {
          openModal();
        }
      }
    });
  }

  /* ---------- 17. Animasi halus untuk FAQ / <details> ---------- */
  function initSmoothDetails() {
    if (reduceMotion) return;
    const detailsList = qsa('details');
    if (!detailsList.length) return;

    detailsList.forEach((el) => {
      const summary = qs('summary', el);
      if (!summary || typeof el.animate !== 'function') return;

      let anim = null;
      let isClosing = false;
      let isExpanding = false;

      const onFinish = (open) => {
        el.open = open;
        anim = null;
        isClosing = false;
        isExpanding = false;
        el.style.height = '';
        el.style.overflow = '';
      };

      summary.addEventListener('click', (e) => {
        e.preventDefault();
        const currentH = el.offsetHeight;
        if (anim) {
          anim.cancel();
          anim = null;
        }
        el.style.overflow = 'hidden';

        if (isClosing || !el.open) {
          isClosing = false;
          isExpanding = true;
          el.style.height = `${currentH}px`;
          el.open = true;
          window.requestAnimationFrame(() => {
            if (!isExpanding) return;
            const startH = `${currentH}px`;
            const endH = `${el.scrollHeight}px`;
            anim = el.animate({ height: [startH, endH] }, {
              duration: 280,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
            });
            anim.onfinish = () => onFinish(true);
            anim.oncancel = () => { isExpanding = false; };
          });
        } else if (isExpanding || el.open) {
          isExpanding = false;
          isClosing = true;
          const startH = `${currentH}px`;
          const cs = window.getComputedStyle(el);
          const extraH = (parseFloat(cs.paddingTop) || 0) +
            (parseFloat(cs.paddingBottom) || 0) +
            (parseFloat(cs.borderTopWidth) || 0) +
            (parseFloat(cs.borderBottomWidth) || 0);
          const endH = `${Math.ceil(summary.offsetHeight + extraH)}px`;
          anim = el.animate({ height: [startH, endH] }, {
            duration: 230,
            easing: 'ease-out'
          });
          anim.onfinish = () => onFinish(false);
          anim.oncancel = () => { isClosing = false; };
        }
      });
    });
  }

  /* ---------- 18. Animasi hitung naik angka statistik ---------- */
  function initStatCounters() {
    const counters = qsa('.home-stat strong, .stat-number');
    if (!counters.length || reduceMotion || !('IntersectionObserver' in window)) return;

    const animateValue = (el, target, suffix) => {
      const duration = 780;
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = `${target}${suffix}`;
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const raw = (el.textContent || '').trim();
        const match = raw.match(/^(\d+)([+%]?)$/);
        if (match) {
          const target = Number(match[1]);
          const suffix = match[2] || '';
          if (target > 0) animateValue(el, target, suffix);
        }
        observer.unobserve(el);
      });
    }, { threshold: 0.35 });

    counters.forEach((el) => observer.observe(el));
  }

  /* ---------- Jalankan semua modul ---------- */
  function boot() {
    const modul = [
      initUserProfile,
      initNav,
      initGlobalSearch,
      initGreeting,
      initHomeStatus,
      initEdukasi,
      initArticleReader,
      initMiniQuiz,
      initScrollUX,
      initReveal,
      initSmoothDetails,
      initStatCounters,
      initShare,
      initReaderTools,
      initAspirasi,
      initQuizPrefill
    ];

    modul.forEach((fn) => {
      try { fn(); } catch (e) { /* jangan sampai satu modul mematikan yang lain */ }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
