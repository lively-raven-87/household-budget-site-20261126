// Dana Rumah — seluruh logika situs.
// State (transaksi, batas anggaran, tujuan) dimuat dari localStorage bila ada,
// kalau tidak dari contoh di data.js. Setiap perubahan disimpan lalu semua
// tampilan digambar ulang dari state yang sama.
// Skrip klasik (bukan module: file:// memblokir CORS module).
// SAMPLE dibaca dari data.js yang dimuat sebelumnya.

const KEY = 'dana-rumah-v1';
const PAGES = ['overview', 'tx', 'budgets', 'goals'];

const money = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const pctText = (r) => Math.round(r * 100) + '%';
const dayText = (iso) => new Date(iso + 'T00:00:00')
  .toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
const esc = (s) => String(s).replace(/[&<>"']/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class Store {
  constructor() {
    this.data = this.read();
  }
  read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.tx) && Array.isArray(parsed.goals) && parsed.caps) return parsed;
      }
    } catch { /* rusak: pakai contoh */ }
    return this.fresh();
  }
  fresh() {
    return {
      tx: SAMPLE.tx.map((t) => ({ ...t })),
      goals: SAMPLE.goals.map((g) => ({ ...g })),
      caps: Object.fromEntries(SAMPLE.categories.map((c) => [c.id, c.cap])),
    };
  }
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* penuh: tampilan tetap jalan */ }
  }
  income() { return this.data.tx.filter((t) => t.kind === 'in').reduce((s, t) => s + t.sum, 0); }
  spent() { return this.data.tx.filter((t) => t.kind === 'out').reduce((s, t) => s + t.sum, 0); }
  spentIn(cat) { return this.data.tx.filter((t) => t.kind === 'out' && t.cat === cat).reduce((s, t) => s + t.sum, 0); }
  capTotal() { return SAMPLE.categories.reduce((s, c) => s + (this.data.caps[c.id] ?? c.cap), 0); }
  cat(id) { return SAMPLE.categories.find((c) => c.id === id); }
}

const store = new Store();
const $ = (id) => document.getElementById(id);

function pageNow() {
  const hash = (location.hash || '#/overview').replace(/^#\//, '');
  return PAGES.includes(hash) ? hash : 'overview';
}
function showPage(name) {
  for (const p of PAGES) {
    const el = $('page-' + p);
    if (el) el.hidden = p !== name;
    document.querySelectorAll(`.site-nav a[data-page="${p}"]`)
      .forEach((a) => a.classList.toggle('on', p === name));
  }
  if (name === 'overview') paintChart();
  window.scrollTo({ top: 0 });
}
window.addEventListener('hashchange', () => showPage(pageNow()));

function paintOverview() {
  const income = store.income();
  const spent = store.spent();
  const cap = store.capTotal();
  const left = cap - spent;
  const saveCap = store.data.caps.tabungan ?? 0;
  $('monthName').textContent = SAMPLE.month;
  $('statIncome').textContent = money(income);
  $('statIncomeNote').textContent = 'Penghasilan keluarga · ' + SAMPLE.month;
  $('statSpent').textContent = money(spent);
  $('statSpentNote').textContent = 'dari anggaran ' + money(cap);
  const leftEl = $('statLeft');
  leftEl.textContent = money(left);
  leftEl.classList.toggle('bad', left < 0);
  $('statLeftNote').textContent = left < 0
    ? 'Anggaran terlampaui — kurangi belanja minggu ini'
    : 'Aman dipakai sampai akhir bulan';
  $('statSaved').textContent = pctText(income > 0 ? saveCap / income : 0);
  $('statSavedNote').textContent = 'Target tabungan ' + money(saveCap) + ' per bulan';

  const recent = [...store.data.tx]
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  $('recentRows').innerHTML = recent.map((t) => {
    const cat = store.cat(t.cat);
    return '<li><span>' + esc(t.note) + '<em>' + dayText(t.date) + ' · ' +
      (cat ? cat.label : 'Pemasukan') + '</em></span>' +
      '<b class="sum ' + t.kind + '">' + (t.kind === 'in' ? '+' : '−') + ' ' + money(t.sum) + '</b></li>';
  }).join('');

  $('goalRows').innerHTML = store.data.goals.map((g) => {
    const p = Math.min(100, (g.have / g.target) * 100);
    return '<li><span>' + esc(g.name) + '<em>' + money(g.have) + ' dari ' + money(g.target) + '</em>' +
      '<span class="track"><span style="width:' + p.toFixed(1) + '%"></span></span></span>' +
      '<b class="sum">' + Math.round(p) + '%</b></li>';
  }).join('') || '<li>Belum ada tujuan menabung.</li>';

  $('tipGrid').innerHTML = SAMPLE.tips.map((t) =>
    '<article><h3>' + esc(t.head) + '</h3><p>' + esc(t.text) + '</p></article>').join('');

  const over = SAMPLE.categories.filter((c) => store.spentIn(c.id) > (store.data.caps[c.id] ?? c.cap));
  $('chartNote').textContent = over.length
    ? 'Perhatian: ' + over.map((c) => c.label).join(', ') + ' sudah melewati anggaran bulan ini.'
    : 'Semua kategori masih dalam anggaran. Pertahankan sampai akhir bulan.';
}

function paintChart() {
  const canvas = $('spendChart');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const left = 150, right = 30, top = 14, bottom = 34;
  const rows = SAMPLE.categories.map((c) => ({
    label: c.label,
    used: store.spentIn(c.id),
    cap: store.data.caps[c.id] ?? c.cap,
    color: c.color,
  }));
  const top_val = Math.max(...rows.map((r) => Math.max(r.used, r.cap)), 1);
  const slot = (H - top - bottom) / rows.length;
  const barH = 20;
  ctx.font = '14px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  ctx.textBaseline = 'middle';
  rows.forEach((r, i) => {
    const y = top + i * slot + slot / 2;
    const x = (v) => left + (v / top_val) * (W - left - right);
    ctx.fillStyle = '#22302a';
    ctx.textAlign = 'right';
    ctx.fillText(r.label, left - 10, y);
    ctx.fillStyle = '#ece7db';
    ctx.fillRect(left, y - barH / 2, Math.max(0, x(r.cap) - left), barH);
    ctx.fillStyle = r.used > r.cap ? '#b3261e' : r.color;
    ctx.fillRect(left, y - barH / 2, Math.max(2, x(r.used) - left), barH);
    ctx.fillStyle = '#22302a';
    ctx.fillRect(x(r.cap) - 1, y - barH / 2 - 4, 2, barH + 8);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5d6f66';
    const tag = money(r.used) + ' / ' + money(r.cap);
    const tagW = ctx.measureText(tag).width;
    const tagX = x(Math.max(r.used, r.cap)) + 8;
    if (tagX + tagW > W - 8) {
      ctx.textAlign = 'right';
      ctx.fillText(tag, x(Math.max(r.used, r.cap)) - 8, y);
    } else {
      ctx.fillText(tag, tagX, y);
    }
  });
  ctx.fillStyle = '#5d6f66';
  ctx.textAlign = 'left';
  ctx.fillText('Batang warna = sudah dipakai · garis hitam = batas anggaran', left, H - 12);
}

function fillSelects() {
  const opts = SAMPLE.categories.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('');
  $('fCat').innerHTML = opts;
  $('catFilter').innerHTML = '<option value="all">Semua kategori</option>' + opts +
    '<option value="pemasukan">Pemasukan</option>';
}

function paintTx() {
  const filter = $('catFilter').value;
  const rows = [...store.data.tx]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .filter((t) => filter === 'all' || t.cat === filter);
  $('txRows').innerHTML = rows.map((t) => {
    const cat = store.cat(t.cat);
    const label = t.kind === 'in' ? 'Pemasukan' : (cat ? cat.label : t.cat);
    return '<tr><td>' + dayText(t.date) + '</td><td>' + esc(t.note) + '</td>' +
      '<td><span class="chip">' + esc(label) + '</span></td>' +
      '<td class="right ' + t.kind + '">' + (t.kind === 'in' ? '+' : '−') + ' ' + money(t.sum) + '</td>' +
      '<td><button type="button" class="btn tiny danger" data-del="' + t.id + '">Hapus</button></td></tr>';
  }).join('');
  $('txNone').hidden = rows.length > 0;
  const inSum = rows.filter((t) => t.kind === 'in').reduce((s, t) => s + t.sum, 0);
  const outSum = rows.filter((t) => t.kind === 'out').reduce((s, t) => s + t.sum, 0);
  $('txTotals').textContent = rows.length + ' transaksi · pemasukan ' + money(inSum) +
    ' · pengeluaran ' + money(outSum);
}
$('txRows').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-del]');
  if (!btn) return;
  store.data.tx = store.data.tx.filter((t) => t.id !== btn.dataset.del);
  store.save();
  paintAll();
});
$('catFilter').addEventListener('change', paintTx);
$('txForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const date = $('fDate').value;
  const note = $('fNote').value.trim();
  const cat = $('fCat').value;
  const kind = $('fType').value;
  const sum = Math.round(Number($('fAmount').value));
  const msg = $('txMsg');
  if (!date || !note || !Number.isFinite(sum) || sum < 1000) {
    msg.textContent = 'Isi tanggal, keterangan, dan jumlah minimal Rp 1.000.';
    return;
  }
  store.data.tx.push({
    id: 't' + Date.now().toString(36), date, note,
    cat: kind === 'in' ? 'pemasukan' : cat, sum, kind,
  });
  store.save();
  paintAll();
  e.target.reset();
  $('fDate').value = new Date().toISOString().slice(0, 10);
  msg.textContent = 'Transaksi "' + note + '" (' + money(sum) + ') sudah ditambahkan.';
});
$('resetBtn').addEventListener('click', () => {
  store.data = store.fresh();
  store.save();
  paintAll();
  $('txMsg').textContent = 'Data contoh sudah dikembalikan seperti semula.';
});

function paintBudgets() {
  const spent = store.spent();
  const cap = store.capTotal();
  $('budgetSummary').textContent = 'Total anggaran ' + money(cap) + ' · sudah dipakai ' +
    money(spent) + ' · sisa ' + money(cap - spent);
  $('budgetRows').innerHTML = SAMPLE.categories.map((c) => {
    const capV = store.data.caps[c.id] ?? c.cap;
    const used = store.spentIn(c.id);
    const ratio = capV > 0 ? used / capV : 0;
    const cls = ratio > 1 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok';
    const left = capV - used;
    return '<article class="budget-card">' +
      '<div class="budget-head"><div><h3>' + c.label + '</h3><p class="muted">' + c.about + '</p></div>' +
      '<p class="nums">' + money(used) + ' / ' + money(capV) + '</p></div>' +
      '<div class="track tall ' + cls + '"><span style="width:' + Math.min(100, ratio * 100).toFixed(1) + '%"></span></div>' +
      '<div class="budget-foot"><span>' + pctText(ratio) + ' terpakai · ' +
      (left >= 0 ? 'sisa ' + money(left) : '<b class="bad">kelebihan ' + money(-left) + '</b>') + '</span>' +
      '<span class="edit">Ubah anggaran: ' +
      '<input type="number" min="0" step="50000" value="' + capV + '" data-cap="' + c.id + '" aria-label="Anggaran ' + c.label + '">' +
      ' <button type="button" class="btn tiny" data-save="' + c.id + '">Simpan</button></span></div>' +
      '</article>';
  }).join('');
}
$('budgetRows').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-save]');
  if (!btn) return;
  const input = document.querySelector('input[data-cap="' + btn.dataset.save + '"]');
  const value = Math.round(Number(input.value));
  if (!Number.isFinite(value) || value < 0) return;
  store.data.caps[btn.dataset.save] = value;
  store.save();
  paintAll();
});

function paintGoals() {
  $('goalCards').innerHTML = store.data.goals.map((g) => {
    const p = Math.min(100, (g.have / g.target) * 100);
    const remain = Math.max(0, g.target - g.have);
    return '<article class="goal-card">' +
      '<h3>' + esc(g.name) + '</h3><p class="muted">' + esc(g.about) + '</p>' +
      '<p class="big-pct">' + Math.round(p) + '%</p>' +
      '<div class="track"><span style="width:' + p.toFixed(1) + '%"></span></div>' +
      '<p class="muted nums">' + money(g.have) + ' dari ' + money(g.target) +
      (remain > 0 ? ' · kurang ' + money(remain) : ' · tercapai!') + '</p>' +
      '<div class="funds"><input type="number" min="1000" step="5000" placeholder="Tambah dana (Rp)" ' +
      'data-funds="' + g.id + '" aria-label="Tambah dana ' + esc(g.name) + '">' +
      '<button type="button" class="btn tiny main" data-add="' + g.id + '">+ Tambah</button></div>' +
      '<button type="button" class="btn tiny danger" data-drop="' + g.id + '">Hapus tujuan</button>' +
      '</article>';
  }).join('') || '<p>Belum ada tujuan. Buat yang pertama di bawah ini.</p>';
}
$('goalCards').addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    const input = document.querySelector('input[data-funds="' + add.dataset.add + '"]');
    const amount = Math.round(Number(input.value));
    if (!Number.isFinite(amount) || amount < 1000) return;
    const goal = store.data.goals.find((g) => g.id === add.dataset.add);
    if (!goal) return;
    goal.have += amount;
    store.save();
    paintAll();
    return;
  }
  const drop = e.target.closest('[data-drop]');
  if (drop) {
    store.data.goals = store.data.goals.filter((g) => g.id !== drop.dataset.drop);
    store.save();
    paintAll();
  }
});
$('goalForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('gName').value.trim();
  const target = Math.round(Number($('gTarget').value));
  const have = Math.round(Number($('gHave').value) || 0);
  const msg = $('goalMsg');
  if (!name || !Number.isFinite(target) || target < 100000) {
    msg.textContent = 'Isi nama tujuan dan target minimal Rp 100.000.';
    return;
  }
  store.data.goals.push({ id: 'g' + Date.now().toString(36), name, target, have, about: 'Tujuan baru keluarga' });
  store.save();
  paintAll();
  e.target.reset();
  $('gHave').value = '0';
  msg.textContent = 'Tujuan "' + name + '" sudah dibuat.';
});

function paintAll() {
  paintOverview();
  paintTx();
  paintBudgets();
  paintGoals();
}

fillSelects();
$('fDate').value = new Date().toISOString().slice(0, 10);
paintAll();
showPage(pageNow());
