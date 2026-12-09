// Satis analizi testi: `node test/analiz_testi.js` (sunucu calisirken; hesap modulu ayrica dogrudan test edilir)
const H = require('../public/js/analiz-hesap.js');
const B = process.env.API || 'http://localhost:3000/api';
let fail = 0, cookie = '';
const ok = (ad, k, ek = '') => { console.log((k ? 'GECTI  ' : 'KALDI  ') + ad + (k ? '' : '  ' + ek)); if (!k) fail++; };
const yak = (a, b) => Math.abs(a - b) < 1e-6;
async function api(method, path, body) {
  const r = await fetch(B + path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})), ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}

// --- Hesap modulu: elle dogrulanabilir kucuk veri ---
const s = (id, tarih, mk, tur, kat, urun, adet, gelir, maliyet, gider) => ({ siparis_id: id, tarih, musteri_kodu: mk, musteri: mk, siparis_turu: tur, kategori: kat, urun, adet, gelir, maliyet, gider });
const veri = [
  s(1, '2026-01-10', 'A', 'Kurumsal', 'Tabldot', 'X', 10, 1000, 400, 100),
  s(2, '2026-02-05', 'A', 'Kurumsal', 'Tabldot', 'X', 10, 1000, 400, 100),
  s(2, '2026-02-05', 'A', 'Kurumsal', 'Vejetaryen', 'Y', 10, 500, 200, 50),
  s(3, '2026-03-01', 'B', 'Bireysel', 'Vejetaryen', 'Y', 10, 3000, 1200, 300),
  s(4, '2026-03-20', 'C', 'Organizasyon', 'Düğün', 'Z', 10, 2000, 1000, 200),
];
const o = H.ozet(veri);
ok('ozet gelir/maliyet/gider', o.gelir === 7500 && o.maliyet === 3200 && o.gider === 750);
ok('siparis sayisi tekil sipariş', o.siparis === 4);
ok('brut kar ve marj', o.brut_kar === 4300 && yak(o.brut_marj, 4300 / 7500));
ok('gida orani', yak(o.gida_orani, 3200 / 7500));
ok('net kar', o.net_kar === 3550);
ok('filtre kategori', H.filtrele(veri, { kategori: 'Vejetaryen' }).length === 2);
ok('filtre tur+tarih', H.filtrele(veri, { tur: 'Kurumsal', bas: '2026-02-01', bit: '2026-02-28' }).length === 2);
ok('filtre musteri/urun', H.filtrele(veri, { musteri: 'A', urun: 'Y' }).length === 1);
const k = H.kpiler(veri, { bas: '2026-03-01', bit: '2026-03-31' });
ok('kpi: secili donem geliri', k.ozet.gelir === 5000);
ok('kpi: onceki donem (Mart oncesi 31 gun) geliri', k.onceki.gelir === 500 + 1000 - 0 && k.buyume > 2.3, JSON.stringify(k.onceki));
ok('kpi: onceki donem verisi yoksa karsilastirma yok', H.kpiler(veri, { bas: '2026-01-01', bit: '2026-01-31' }).degisim === null);
const ay = H.zamanSerisi(veri, 'aylik');
ok('aylik seri 3 ay ve toplamlar', ay.length === 3 && ay[0].gelir === 1000 && ay[1].gelir === 1500 && ay[2].gelir === 5000);
ok('bos aylar sifirla doldurulur', H.zamanSerisi(veri, 'aylik', '2025-11-01', '2026-01-31').length === 3);
ok('yillik seri', H.zamanSerisi(veri, 'yillik').length === 1);
ok('gunluk seri bosluk doldurur', H.zamanSerisi(veri, 'gunluk', '2026-03-01', '2026-03-05').length === 5);
ok('haftalik anahtar pazartesi', H.donemAnahtari('2026-12-09', 'haftalik') === '2026-12-07');
const m = H.musteriAnalizi(veri, { bas: '2026-03-01', bit: '2026-03-31' });
ok('musteri: aktif 2, yeni 2, mevcut 0', m.aktif === 2 && m.yeni === 2 && m.mevcut === 0);
const m2 = H.musteriAnalizi(veri, { bas: '2026-02-01', bit: '2026-03-31' });
ok('musteri: A mevcut? (ilk siparisi Ocak) / tekrar orani', m2.aktif === 3 && m2.yeni === 2 && m2.mevcut === 1 && yak(m2.tekrar_orani, 0));
ok('en cok satan gelire gore', H.enCokSatan(veri, 1)[0].urun === 'Y');
ok('tur dagilimi gelir sirali', H.grupla(veri, 'siparis_turu')[0].ad === 'Bireysel');

// --- API ---
(async () => {
  let r = await api('GET', '/analiz/veri');
  ok('oturumsuz erisim engellenir', r.s === 401);
  r = await api('POST', '/auth/giris', { kullanici_adi: 'MS-001', sifre: 'musteri123', rol: 'musteri' }); cookie = r.ck;
  r = await api('GET', '/analiz/veri');
  ok('musteri rolu dashboard verisine erisemez', r.s === 403);
  r = await api('POST', '/auth/giris', { kullanici_adi: 'admin', sifre: 'admin123', rol: 'admin' }); cookie = r.ck;
  r = await api('GET', '/analiz/veri?kaynak=demo');
  ok('demo veri doner ve demo isaretlidir', r.s === 200 && r.j.demo === true && r.j.satirlar.length > 300 && r.j.kaynak === 'demo');
  const sat = r.j.satirlar;
  ok('demo musteri/siparis kodlari gercekle karismaz', sat.every((x) => x.musteri_kodu.startsWith('DEMO-') && x.siparis_id >= 900000));
  ok('demo satir alanlari tam', sat.every((x) => x.tarih && x.urun && x.kategori && x.siparis_turu && x.adet >= 10 && x.gelir > 0 && x.maliyet > 0 && x.gider > 0));
  ok('demo: gelir > maliyet', sat.every((x) => x.gelir > x.maliyet));
  ok('demo veri tekrar uretilebilir (ayni gun ayni sonuc)', JSON.stringify((await api('GET', '/analiz/veri?kaynak=demo')).j.satirlar) === JSON.stringify(sat));
  r = await api('GET', '/analiz/veri?kaynak=gercek');
  ok('gercek veri kaynagi', r.s === 200 && r.j.demo === false && r.j.gider_tahmini === true && r.j.satirlar.every((x) => !String(x.musteri_kodu).startsWith('DEMO-')));
  r = await api('GET', '/analiz/veri');
  ok('otomatik: gercek siparis az ise demo', r.j.demo === (r.j.gercek_siparis_sayisi < r.j.otomatik_esik));
  r = await api('GET', '/analiz/veri?kaynak=hatali');
  ok('gecersiz kaynak 400', r.s === 400);

  // --- Musteri hesabi ---
  r = await api('POST', '/auth/giris', { kullanici_adi: 'MS-001', sifre: 'musteri123', rol: 'musteri' }); cookie = r.ck;
  r = await api('GET', '/portal/ben');
  ok('hesap bilgisi kullanici adi ile gelir', r.s === 200 && r.j.kullanici_adi === 'MS-001' && r.j.eposta !== undefined);
  const eski = r.j;
  r = await api('PUT', '/portal/ben', { ...eski, eposta: 'gecersiz' });
  ok('gecersiz e-posta reddedilir', r.s === 400);
  r = await api('PUT', '/portal/ben', { ...eski, telefon: '123' });
  ok('gecersiz telefon reddedilir', r.s === 400);
  r = await api('PUT', '/portal/ben', { ...eski, eposta: 'yeni.adres@ornek.com', telefon: '0532 111 22 33' });
  ok('e-posta ve telefon guncellenir', r.s === 200 && r.j.eposta === 'yeni.adres@ornek.com' && r.j.telefon === '0532 111 22 33');
  r = await api('GET', '/portal/ben'); ok('degisiklik kalicidir', r.j.eposta === 'yeni.adres@ornek.com');
  await api('PUT', '/portal/ben', { ...eski });   // eski haline dondur
  r = await api('POST', '/portal/sifre', { mevcut: 'yanlis', yeni: 'yenisifre1' }); ok('yanlis mevcut sifre reddedilir', r.s === 400);
  r = await api('POST', '/portal/sifre', { mevcut: 'musteri123', yeni: '123' }); ok('kisa yeni sifre reddedilir', r.s === 400);
  r = await api('POST', '/portal/sifre', { mevcut: 'musteri123', yeni: 'musteri456' }); ok('sifre degisir', r.s === 200);
  r = await api('POST', '/auth/giris', { kullanici_adi: 'MS-001', sifre: 'musteri123', rol: 'musteri' }); ok('eski sifre artik gecmez', r.s === 401);
  r = await api('POST', '/auth/giris', { kullanici_adi: 'MS-001', sifre: 'musteri456', rol: 'musteri' }); cookie = r.ck; ok('yeni sifre ile giris', r.s === 200);
  await api('POST', '/portal/sifre', { mevcut: 'musteri456', yeni: 'musteri123' });  // eski sifreye dondur

  console.log(fail ? `\n${fail} test KALDI` : '\nTum testler gecti');
  process.exit(fail ? 1 : 0);
})();
