/* Siparis olaylarinda yonetici ve musteriye e-posta bildirimi */
const { query } = require('../db');
const mail = require('./mail');
const A = require('../auth');
const S = require('./siparisService');

const FIRMA = 'Firuz Catering';
const ADRES = 'Fatih, 1203. Sk. No:20/A, 35410 Gaziemir/İzmir';
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tl = (v) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v || 0) + ' TL';
const tarih = (v) => { if (!v) return '-'; const [d, t] = String(v).split(/[ T]/); const [y, m, g] = d.split('-'); return `${g}.${m}.${y}` + (t ? ' ' + t.slice(0, 5) : ''); };
const appUrl = () => (process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, '');

const OLAYLAR = {
  alindi:       { konu: 'Siparişiniz alındı',            baslik: 'Siparişiniz alındı',             mesaj: 'Siparişiniz bize ulaştı. Ekibimiz en kısa sürede inceleyip onaylayacaktır.' },
  onaylandi:    { konu: 'Siparişiniz onaylandı',         baslik: 'Siparişiniz onaylandı',          mesaj: 'Siparişiniz onaylandı. Mutfak hazırlığı planlanıyor.' },
  hazirlaniyor: { konu: 'Siparişiniz hazırlanıyor',      baslik: 'Siparişiniz hazırlanıyor',       mesaj: 'Yemekleriniz şu anda mutfağımızda hazırlanıyor.' },
  yolda:        { konu: 'Siparişiniz yola çıktı',        baslik: 'Siparişiniz yola çıktı',         mesaj: 'Siparişiniz yola çıktı ve teslimat adresinize ulaştırılıyor.' },
  teslim:       { konu: 'Siparişiniz teslim edildi',     baslik: 'Siparişiniz teslim edildi',      mesaj: 'Siparişiniz teslim edildi. Afiyet olsun! Deneyiminizi puanlayarak bize geri bildirim verebilirsiniz; formu aşağıdaki düğmeden açabilirsiniz.' },
  iptal:        { konu: 'Siparişiniz iptal edildi',      baslik: 'Siparişiniz iptal edildi',       mesaj: 'Siparişiniz iptal edildi. Sorularınız için bizimle iletişime geçebilirsiniz.' },
};

async function siparisBilgisi(id) {
  const [s] = await query(
    `SELECT s.*, m.ad_firma, m.yetkili_kisi, m.eposta, m.telefon FROM siparis s JOIN musteri m ON m.musteri_kodu = s.musteri_kodu WHERE s.siparis_id = ?`, [id]);
  if (!s) return null;
  s.kalemler = await query(
    `SELECT y.yemek_adi, k.porsiyon_adedi, k.birim_fiyat, k.porsiyon_adedi * k.birim_fiyat AS tutar
       FROM siparis_kalemi k JOIN yemek y ON y.yemek_kodu = k.yemek_kodu WHERE k.siparis_id = ? ORDER BY y.yemek_adi`, [id]);
  s.toplam = s.kalemler.reduce((a, k) => a + Number(k.tutar), 0);
  s.porsiyon = s.kalemler.reduce((a, k) => a + k.porsiyon_adedi, 0);
  return s;
}

function ozetHtml(s) {
  return `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
    <tr style="background:#f1f4f6"><th align="left" style="padding:8px 10px">Yemek</th><th align="right" style="padding:8px 10px">Porsiyon</th><th align="right" style="padding:8px 10px">Tutar</th></tr>
    ${s.kalemler.map((k) => `<tr><td style="padding:8px 10px;border-bottom:1px solid #e1e6eb">${esc(k.yemek_adi)}</td><td align="right" style="padding:8px 10px;border-bottom:1px solid #e1e6eb">${k.porsiyon_adedi}</td><td align="right" style="padding:8px 10px;border-bottom:1px solid #e1e6eb">${tl(k.tutar)}</td></tr>`).join('')}
    <tr><td style="padding:10px;font-weight:600">Toplam</td><td align="right" style="padding:10px;font-weight:600">${s.porsiyon}</td><td align="right" style="padding:10px;font-weight:600">${tl(s.toplam)}</td></tr></table>`;
}
const ozetMetin = (s) => s.kalemler.map((k) => `- ${k.yemek_adi}: ${k.porsiyon_adedi} porsiyon, ${tl(k.tutar)}`).join('\n') + `\nToplam: ${s.porsiyon} porsiyon, ${tl(s.toplam)}`;

function cerceve(baslik, govdeHtml, buton) {
  return `<div style="background:#f4f6f8;padding:24px 12px;font-family:'Segoe UI',Arial,sans-serif;color:#1b2733">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e1e6eb;border-radius:8px;overflow:hidden">
    <div style="background:#14232f;color:#fff;padding:18px 24px;font-size:18px;font-weight:600">${FIRMA}</div>
    <div style="padding:24px"><h2 style="margin:0 0 12px;font-size:20px">${esc(baslik)}</h2>${govdeHtml}
      ${buton ? `<p style="margin:20px 0 0"><a href="${esc(buton.url)}" style="background:#0f6b5c;color:#fff;text-decoration:none;padding:10px 18px;border-radius:6px;display:inline-block;font-size:14px">${esc(buton.etiket)}</a></p>` : ''}</div>
    <div style="padding:14px 24px;background:#f8fafb;color:#7b8896;font-size:12px">${FIRMA} · ${ADRES}<br>Bu e-posta sipariş sistemi tarafından otomatik gönderilmiştir.</div>
  </div></div>`;
}

const bilgiSatirlari = (s) => `<p style="margin:0 0 4px"><strong>Sipariş no:</strong> #${s.siparis_id}</p>
  <p style="margin:0 0 4px"><strong>Teslim:</strong> ${tarih(s.teslim_tarihi)}${s.teslim_saati ? ' ' + String(s.teslim_saati).slice(0, 5) : ''}</p>
  <p style="margin:0 0 4px"><strong>Adres:</strong> ${esc(s.teslimat_adresi)}</p>`;

/** Musteriye durum e-postasi */
async function musteriyeGonder(siparisId, olay) {
  const o = OLAYLAR[olay]; const s = await siparisBilgisi(siparisId);
  if (!o || !s) return;
  const link = olay === 'teslim' ? `${appUrl()}/geri-bildirim.html?t=${A.gbToken(s.siparis_id)}` : `${appUrl()}/musteri.html#/siparislerim/${s.siparis_id}`;
  const alici = (process.env.MAIL_TEST_TO || '').trim() || s.eposta;
  const html = cerceve(o.baslik, `<p style="margin:0 0 14px">Merhaba ${esc(s.yetkili_kisi)},</p><p style="margin:0 0 14px">${esc(o.mesaj)}</p>${bilgiSatirlari(s)}${ozetHtml(s)}`,
    { url: link, etiket: olay === 'teslim' ? 'Memnuniyet formunu doldur' : 'Siparişimi görüntüle' });
  const metin = `Merhaba ${s.yetkili_kisi},\n\n${o.mesaj}\n\nSipariş no: #${s.siparis_id}\nTeslim: ${tarih(s.teslim_tarihi)}\nAdres: ${s.teslimat_adresi}\n\n${ozetMetin(s)}\n\n${link}\n\n${FIRMA}`;
  await mail.gonder({ tur: 'Müşteri', alici, konu: `${FIRMA} - Sipariş #${s.siparis_id}: ${o.konu.toLowerCase()}`, metin, html, siparisId });
}

/** Yoneticiye yeni siparis / musteri iptali bildirimi */
async function yoneticiyeGonder(siparisId, tur) {
  const s = await siparisBilgisi(siparisId); if (!s) return;
  const alici = (process.env.ADMIN_EMAIL || '').trim();
  const yeni = tur === 'yeni';
  const baslik = yeni ? 'Yeni sipariş alındı' : 'Müşteri siparişi iptal etti';
  const link = `${appUrl()}/admin.html#/siparisler/${s.siparis_id}`;
  let stokHtml = '', stokMetin = '';
  if (yeni) {
    const ih = await S.ihtiyac({ query: async (sql, p) => [await query(sql, p)] }, siparisId);
    const eksik = ih.filter((x) => x.stok_yeterli_mi === 'Eksik');
    const sayi = (n) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 }).format(n);
    if (!eksik.length) {
      stokHtml = `<div style="margin:16px 0;padding:12px 14px;background:#e2f4e8;color:#1f7a43;border-radius:6px"><strong>Stok kontrolü:</strong> Tüm hammaddeler yeterli, sipariş onaylanabilir.</div>`;
      stokMetin = 'Stok kontrolü: Tüm hammaddeler yeterli, sipariş onaylanabilir.\n';
    } else {
      stokHtml = `<div style="margin:16px 0;padding:12px 14px;background:#fdf1dd;color:#a35b00;border-radius:6px"><strong>Stok kontrolü:</strong> ${eksik.length} hammaddede eksik var. Onayladığınızda sipariş "Stok Bekliyor" durumuna geçer ve tedarik siparişi verebilirsiniz.</div>
      <table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="background:#f1f4f6"><th align="left" style="padding:6px 8px">Hammadde</th><th align="right" style="padding:6px 8px">Gerekli</th><th align="right" style="padding:6px 8px">Mevcut</th><th align="right" style="padding:6px 8px">Eksik</th></tr>
      ${eksik.slice(0, 15).map((x) => `<tr><td style="padding:6px 8px;border-bottom:1px solid #e1e6eb">${esc(x.hammadde_adi)}</td><td align="right" style="padding:6px 8px;border-bottom:1px solid #e1e6eb">${sayi(x.gerekli_miktar)} ${esc(x.birim)}</td><td align="right" style="padding:6px 8px;border-bottom:1px solid #e1e6eb">${sayi(x.mevcut_miktar)} ${esc(x.birim)}</td><td align="right" style="padding:6px 8px;border-bottom:1px solid #e1e6eb;color:#b3261e">${sayi(x.eksik_miktar)} ${esc(x.birim)}</td></tr>`).join('')}</table>
      ${eksik.length > 15 ? `<p style="font-size:12px;color:#7b8896">... ve ${eksik.length - 15} kalem daha</p>` : ''}`;
      stokMetin = `Stok kontrolü: ${eksik.length} hammaddede eksik var.\n` + eksik.slice(0, 15).map((x) => `  - ${x.hammadde_adi}: gerekli ${sayi(x.gerekli_miktar)} ${x.birim}, mevcut ${sayi(x.mevcut_miktar)}, eksik ${sayi(x.eksik_miktar)}`).join('\n') + '\n';
    }
  }
  const html = cerceve(baslik, `<p style="margin:0 0 4px"><strong>Müşteri:</strong> ${esc(s.ad_firma)}</p><p style="margin:0 0 4px"><strong>Yetkili:</strong> ${esc(s.yetkili_kisi)} - ${esc(s.telefon)}</p>${bilgiSatirlari(s)}${s.diyet_var ? '<p style="margin:0 0 4px"><strong>Diyet menüsü var</strong></p>' : ''}${s.aciklama ? `<p style="margin:0 0 4px"><strong>Not:</strong> ${esc(s.aciklama)}</p>` : ''}${ozetHtml(s)}${stokHtml}`,
    { url: link, etiket: yeni ? 'Siparişi incele ve onayla' : 'Siparişi görüntüle' });
  const metin = `${baslik}\n\nMüşteri: ${s.ad_firma}\nYetkili: ${s.yetkili_kisi} - ${s.telefon}\nSipariş no: #${s.siparis_id}\nTeslim: ${tarih(s.teslim_tarihi)}\nAdres: ${s.teslimat_adresi}\n${s.aciklama ? 'Not: ' + s.aciklama + '\n' : ''}\n${ozetMetin(s)}\n\n${stokMetin}${yeni ? 'Onay için: ' : ''}${link}`;
  await mail.gonder({ tur: 'Yönetici', alici, konu: yeni ? `Yeni sipariş #${s.siparis_id} - ${s.ad_firma} (stok kontrolü ve onay)` : `Sipariş iptali #${s.siparis_id} - ${s.ad_firma}`, metin, html, siparisId });
}

/** Yeni musteri hesabi olustugunda hos geldin e-postasi */
async function kayitMaili(kod, kadi) {
  const [m] = await query('SELECT * FROM musteri WHERE musteri_kodu = ?', [kod]);
  if (!m) return;
  const alici = (process.env.MAIL_TEST_TO || '').trim() || m.eposta;
  const link = `${appUrl()}/`;
  const html = cerceve('Hesabınız oluşturuldu', `<p style="margin:0 0 14px">Merhaba ${esc(m.yetkili_kisi)},</p>
    <p style="margin:0 0 14px">${FIRMA} müşteri hesabınız oluşturuldu. Artık menümüzden sipariş verebilir, siparişinizin durumunu takip edebilirsiniz.</p>
    <p style="margin:0 0 4px"><strong>Kullanıcı adınız:</strong> ${esc(kadi)}</p>`, { url: link, etiket: 'Giriş yap' });
  const metin = `Merhaba ${m.yetkili_kisi},\n\n${FIRMA} müşteri hesabınız oluşturuldu.\nKullanıcı adınız: ${kadi}\n\nGiriş: ${link}\n\n${FIRMA}`;
  await mail.gonder({ tur: 'Müşteri', alici, konu: `${FIRMA} - Hesabınız oluşturuldu`, metin, html });
}

/** Istegi geciktirmeden arka planda calistirir; hata kullaniciya yansimaz */
function arkaPlanda(fn) { setImmediate(() => { Promise.resolve().then(fn).catch((e) => console.error('Bildirim hatası:', e.message)); }); }

module.exports = {
  musteri: (id, olay) => arkaPlanda(() => musteriyeGonder(id, olay)),
  yonetici: (id, tur) => arkaPlanda(() => yoneticiyeGonder(id, tur)),
  kayit: (kod, kadi) => arkaPlanda(() => kayitMaili(kod, kadi)),
  _musteriyeGonder: musteriyeGonder, _yoneticiyeGonder: yoneticiyeGonder,
};
