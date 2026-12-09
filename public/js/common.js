/* Ortak yardimcilar: yonetim paneli ve musteri portali tarafindan kullanilir */
'use strict';

/* ------------------------------ Yardimcilar ------------------------------ */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const nf3 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
const tl = (v) => nf.format(v ?? 0) + ' TL';
const tarih = (v) => { if (!v) return '-'; const [d, t] = String(v).split(/[ T]/); const [y, m, g] = d.split('-'); return `${g}.${m}.${y}` + (t ? ' ' + t.slice(0, 5) : ''); };
const saat = (v) => (v ? String(v).slice(0, 5) : '-');

const DURUM_RENK = {
  // Siparis ve surec durumlari tek renk; yalniz iptal kirmizidir
  'Teklif': 'info', 'Stok Bekliyor': 'info', 'Onaylandı': 'info', 'Üretimde': 'info', 'Hazır': 'info',
  'Sevkiyatta': 'info', 'Teslim Edildi': 'info', 'Kapatıldı': 'info', 'İptal': 'danger',
  'Planlandı': 'info', 'Hazırlanıyor': 'info', 'Paketlendi': 'info', 'Yolda': 'info', 'Sorunlu': 'danger',
  'Verildi': 'info', 'Teslim Alındı': 'info', 'KRİTİK': 'danger', 'Yeterli': 'ok', 'Eksik': 'danger',
};
const badge = (d) => `<span class="badge ${DURUM_RENK[d] || 'muted'}">${esc(d)}</span>`;

function toast(msg, err = false) {
  const el = document.createElement('div');
  el.className = 'toast' + (err ? ' err' : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), err ? 6000 : 3200);
}

async function api(method, path, body) {
  let res;
  try {
    res = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) { throw new Error('Sunucuya ulaşılamıyor'); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('/auth/')) { location.href = '/'; throw new Error('Oturum süresi doldu'); }
  if (!res.ok) throw new Error(data.hata || 'İşlem başarısız (' + res.status + ')');
  return data;
}
const GET = (p) => api('GET', p);
const POST = (p, b) => api('POST', p, b || {});

/* -------------------------------- Modal --------------------------------- */
const modal = {
  open(title, html, wide = false) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    $('.modal').classList.toggle('wide', wide);
    $('#modal').hidden = false;
  },
  close() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; },
};
$('#modalClose').onclick = modal.close;
$('#modal').addEventListener('mousedown', (e) => { if (e.target.id === 'modal') modal.close(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) modal.close(); });

/** Form penceresi: onSubmit(nesne) basarili olursa pencere kapanir ve sayfa yenilenir */
function openForm(title, fieldsHtml, onSubmit, { wide = false, submit = 'Kaydet', after } = {}) {
  modal.open(title, `<form id="mform">${fieldsHtml}
    <div class="form-actions"><button type="button" class="btn" id="mcancel">Vazgeç</button>
    <button type="submit" class="btn primary">${esc(submit)}</button></div></form>`, wide);
  $('#mcancel').onclick = modal.close;
  if (after) after();
  $('#mform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#mform button[type=submit]'); btn.disabled = true;
    const fd = new FormData(e.target); const obj = {};
    for (const [k, v] of fd.entries()) obj[k] = v;
    e.target.querySelectorAll('input[type=checkbox]').forEach((c) => { obj[c.name] = c.checked; });
    try { const r = await onSubmit(obj); modal.close(); refresh(); return r; }
    catch (err) { toast(err.message, true); btn.disabled = false; }
  });
}

function confirmBox(mesaj, etiket = 'Onayla', tehlikeli = false) {
  return new Promise((resolve) => {
    modal.open('Onay', `<p>${esc(mesaj)}</p><div class="form-actions">
      <button class="btn" id="cNo">Vazgeç</button>
      <button class="btn ${tehlikeli ? 'danger' : 'primary'}" id="cYes">${esc(etiket)}</button></div>`);
    $('#cNo').onclick = () => { modal.close(); resolve(false); };
    $('#cYes').onclick = () => { modal.close(); resolve(true); };
  });
}

/* ------------------------------ Yonlendirme ------------------------------ */
const routes = {};
let current = { name: 'panel', arg: null };
function route(name, title, fn) { routes[name] = { title, fn }; }

async function refresh() {
  const r = routes[current.name] || routes.panel;
  $('#pageTitle').textContent = r.title;
  document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === current.name));
  document.querySelectorAll('.nav-dd').forEach((d) => d.classList.toggle('has-active', !!d.querySelector('a.active')));
  try { await r.fn($('#view'), current.arg); }
  catch (e) { $('#view').innerHTML = `<div class="notice danger">${esc(e.message)}</div>`; }
}
function onHash() {
  const [, name = 'panel', arg = null] = location.hash.split('/');
  current = { name: routes[name] ? name : 'panel', arg };
  $('#sidebar').classList.remove('open'); if (document.activeElement) document.activeElement.blur();
  window.scrollTo(0, 0);
  refresh();
}
window.addEventListener('hashchange', onHash);
$('#menuBtn').onclick = () => $('#sidebar').classList.toggle('open');

/* ----------------------------- Ortak parcalar ---------------------------- */
const cache = {};
async function once(key, path) { if (!cache[key]) cache[key] = await GET(path); return cache[key]; }

const head = (baslik, aciklama, aksiyon = '') => `<div class="page-head"><div><h2>${esc(baslik)}</h2>${aciklama ? `<p>${esc(aciklama)}</p>` : ''}</div><div class="btn-row">${aksiyon}</div></div>`;
const kpi = (label, value, sub = '', cls = '') => `<div class="card kpi ${cls}"><div class="label">${esc(label)}</div><div class="value">${value}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`;
const tablo = (basliklar, satirlar, bos = 'Kayıt bulunamadı') => satirlar.length
  ? `<div class="table-wrap"><table><thead><tr>${basliklar.map((b) => `<th${b.startsWith('>') ? ' class="num"' : ''}>${esc(b.replace(/^>/, ''))}</th>`).join('')}</tr></thead><tbody>${satirlar.join('')}</tbody></table></div>`
  : `<div class="empty">${esc(bos)}</div>`;

