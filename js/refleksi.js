(function () {
  'use strict';

  const STORAGE_KEY = 'tb_refleksi_v1';
  const MOOD_EMOJI = {
    'Senang': '',
    'Tenang': '',
    'Biasa saja': '',
    'Lelah': '',
    'Kurang baik': ''
  };
  const PROMPTS_FALLBACK = [
    'Hal kecil apa yang sudah kamu lakukan dengan baik hari ini?',
    'Apa satu hal yang ingin kamu pahami lebih baik tentang dirimu?',
    'Siapa orang yang membuat harimu terasa lebih baik, dan mengapa?',
    'Apa satu hal sederhana yang ingin kamu coba besok?',
    'Kapan terakhir kali kamu merasa bangga pada usahamu sendiri?',
    'Apa hal yang ingin kamu apresiasi dari dirimu minggu ini?',
    'Apa yang bisa kamu lakukan ketika membutuhkan waktu untuk beristirahat?',
    'Hal apa yang ingin kamu komunikasikan dengan lebih baik kepada orang lain?'
  ];

  const $ = (selector) => document.querySelector(selector);
  if (!$('#journalText') || !$('#saveReflection')) return;

  let promptPool = PROMPTS_FALLBACK.slice();

  function readEntries() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  }

  function writeEntries(entries) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return true;
    } catch (e) {
      return false;
    }
  }

  function dateKey(date) {
    const d = date || new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDateIndo(key) {
    const parts = String(key || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return String(key || '');
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(d);
  }

  function renderSummary(entries) {
    const countEl = $('#reflectionCount');
    if (countEl) countEl.textContent = String(entries.length);

    const barsEl = $('#weekBars');
    if (!barsEl) return;

    const today = new Date();
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const key = dateKey(date);
      return {
        key,
        label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date),
        count: entries.filter((item) => item.date === key).length
      };
    });
    const max = Math.max(1, ...days.map((day) => day.count));

    barsEl.textContent = '';
    days.forEach((day) => {
      const wrap = document.createElement('div');
      wrap.className = `week-bar${day.count ? ' active' : ''}`;
      wrap.title = `${day.count} catatan`;

      const bar = document.createElement('i');
      bar.style.height = `${Math.max(5, (day.count / max) * 78)}%`;

      const lbl = document.createElement('small');
      lbl.textContent = day.label;

      wrap.appendChild(bar);
      wrap.appendChild(lbl);
      barsEl.appendChild(wrap);
    });
  }

  function renderHistory(entries) {
    const listEl = $('#reflectionHistoryList');
    const exportBtn = $('#exportReflection');
    if (!listEl) return;

    const sorted = entries.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    if (exportBtn) exportBtn.hidden = sorted.length === 0;

    listEl.textContent = '';
    if (!sorted.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'Belum ada catatan refleksi tersimpan di perangkat ini.';
      listEl.appendChild(empty);
      return;
    }

    sorted.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'history-item';

      const top = document.createElement('div');
      top.className = 'history-item-top';

      const meta = document.createElement('div');
      meta.className = 'history-meta';

      const dateSpan = document.createElement('strong');
      dateSpan.textContent = formatDateIndo(item.date);
      meta.appendChild(dateSpan);

      if (item.mood) {
        const moodTag = document.createElement('span');
        moodTag.className = 'history-mood';
        const emoji = MOOD_EMOJI[item.mood] ? `${MOOD_EMOJI[item.mood]} ` : '';
        moodTag.textContent = `${emoji}${item.mood}`;
        meta.appendChild(moodTag);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'history-delete';
      delBtn.textContent = 'Hapus';
      delBtn.setAttribute('aria-label', `Hapus catatan tanggal ${item.date}`);
      delBtn.addEventListener('click', () => {
        if (!window.confirm(`Hapus catatan refleksi tanggal ${formatDateIndo(item.date)}?`)) return;
        const next = currentEntries.filter((entry) => entry.date !== item.date);
        if (!writeEntries(next)) {
          $('#saveFeedback').textContent = 'Gagal memperbarui penyimpanan di browser ini.';
          return;
        }
        currentEntries = next;
        if (item.date === dateKey()) {
          selectedMood = '';
          $('#journalText').value = '';
          $('#charCount').textContent = '0/1200';
          setMood('');
        }
        renderSummary(currentEntries);
        renderHistory(currentEntries);
        $('#saveFeedback').textContent = 'Satu catatan refleksi telah dihapus.';
      });

      top.appendChild(meta);
      top.appendChild(delBtn);
      row.appendChild(top);

      if (item.note) {
        const noteP = document.createElement('p');
        noteP.className = 'history-note';
        noteP.textContent = item.note;
        row.appendChild(noteP);
      }

      listEl.appendChild(row);
    });
  }

  function exportNotes(entries) {
    if (!entries.length) return;
    const sorted = entries.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const lines = [
      'Catatan Ruang Refleksi — TemanBicara',
      `Diekspor pada: ${new Date().toLocaleString('id-ID')}`,
      '========================================',
      ''
    ];
    sorted.forEach((item) => {
      lines.push(`Tanggal : ${formatDateIndo(item.date)} (${item.date})`);
      lines.push(`Suasana : ${item.mood || '-'}`);
      lines.push(`Catatan : ${item.note || '-'}`);
      lines.push('----------------------------------------');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `refleksi-temanbicara-${dateKey()}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('#saveFeedback').textContent = 'Catatan refleksi berhasil diunduh sebagai file .txt.';
  }

  function setMood(mood) {
    document.querySelectorAll('.mood-option').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.mood === mood));
    });
    $('#moodFeedback').textContent = mood
      ? `Suasana hati hari ini: ${mood}. Terima kasih sudah meluangkan waktu untuk mengenali perasaanmu.`
      : 'Pilihanmu hanya tersimpan di perangkat ini.';
  }

  function showPrompt(prompt, fromServer) {
    $('#dailyPrompt').textContent = prompt;
    $('#promptSource').textContent = fromServer
      ? 'Pertanyaan refleksi harian dari TemanBicara.'
      : 'Pertanyaan refleksi untuk menemani harimu.';
  }

  async function loadDailyPrompt() {
    if (window.location.protocol === 'file:') {
      const day = Math.floor(Date.now() / 86400000) % promptPool.length;
      showPrompt(promptPool[day], false);
      return;
    }

    try {
      const [promptRes, allRes] = await Promise.all([
        fetch('api/prompt', { headers: { Accept: 'application/json' } }),
        fetch('api/prompts', { headers: { Accept: 'application/json' } }).catch(() => null)
      ]);
      if (allRes && allRes.ok) {
        const allData = await allRes.json();
        if (Array.isArray(allData.prompts) && allData.prompts.length) {
          promptPool = allData.prompts;
        }
      }
      if (!promptRes.ok) throw new Error('Prompt API belum tersedia');
      const data = await promptRes.json();
      if (data.prompt) {
        showPrompt(data.prompt, true);
        return;
      }
    } catch (e) {
      // Fallback lokal saat API Flask tidak aktif.
    }

    const day = Math.floor(Date.now() / 86400000) % promptPool.length;
    showPrompt(promptPool[day], false);
  }

  let selectedMood = '';
  let currentEntries = readEntries();
  const todayEntry = currentEntries.find((item) => item.date === dateKey());
  if (todayEntry) {
    selectedMood = todayEntry.mood || '';
    $('#journalText').value = todayEntry.note || '';
    setMood(selectedMood);
  }

  $('#charCount').textContent = `${$('#journalText').value.length}/1200`;
  $('#journalText').addEventListener('input', (event) => {
    $('#charCount').textContent = `${event.target.value.length}/1200`;
  });

  document.querySelectorAll('.mood-option').forEach((button) => {
    button.addEventListener('click', () => {
      selectedMood = button.dataset.mood;
      setMood(selectedMood);
    });
  });

  $('#saveReflection').addEventListener('click', () => {
    const note = $('#journalText').value.trim();
    if (!selectedMood && !note) {
      $('#saveFeedback').textContent = 'Pilih suasana hati atau tulis catatan terlebih dahulu.';
      return;
    }
    const today = dateKey();
    const next = currentEntries.filter((item) => item.date !== today);
    next.push({ date: today, mood: selectedMood, note, updatedAt: new Date().toISOString() });
    if (!writeEntries(next)) {
      $('#saveFeedback').textContent = 'Penyimpanan tidak tersedia di browser ini. Coba gunakan browser biasa.';
      return;
    }
    currentEntries = next;
    renderSummary(currentEntries);
    renderHistory(currentEntries);
    $('#saveFeedback').textContent = 'Catatan hari ini berhasil disimpan di perangkat ini.';
  });

  $('#newPrompt').addEventListener('click', () => {
    const current = $('#dailyPrompt').textContent;
    const choices = promptPool.filter((prompt) => prompt !== current);
    const list = choices.length ? choices : promptPool;
    showPrompt(list[Math.floor(Math.random() * list.length)], false);
  });

  const exportBtn = $('#exportReflection');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => exportNotes(currentEntries));
  }

  $('#clearReflection').addEventListener('click', () => {
    if (!currentEntries.length) {
      $('#saveFeedback').textContent = 'Belum ada catatan yang perlu dihapus.';
      return;
    }
    if (!window.confirm('Hapus semua catatan refleksi yang tersimpan di perangkat ini? Tindakan ini tidak dapat dibatalkan.')) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    currentEntries = [];
    selectedMood = '';
    $('#journalText').value = '';
    $('#charCount').textContent = '0/1200';
    setMood('');
    renderSummary(currentEntries);
    renderHistory(currentEntries);
    $('#saveFeedback').textContent = 'Catatan lokal sudah dihapus dari perangkat ini.';
  });

  renderSummary(currentEntries);
  renderHistory(currentEntries);
  loadDailyPrompt();
})();
