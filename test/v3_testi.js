// Aylik menu, teslimat bolgesi, kisi sayisi ve ek hizmet kurallari testi: sunucu calisirken `node test/v3_testi.js`
const B = process.env.API || 'http://localhost:3000/api';
let fail = 0, cookie = '';
async function api(method, path, body) {
  const r = await fetch(B + path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})), ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
async function giris(k, s, rol) { cookie = ''; const r = await api('POST', '/auth/giris', { kullanici_adi: k, sifre: s, rol }); cookie = r.ck; return r; }
const ok = (ad, kosul, ek = '') => { console.log((kosul ? 'GECTI  ' : 'KALDI  ') + ad + (kosul ? '' : '  ' + ek)); if (!kosul) fail++; };
const yarin = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);

(async () => {
  // ---- herkese acik katalog ----
  let r = await api('GET', '/acik/menuler');
  ok('Katalog: 10 kategori', r.s === 200 && r.j.kategoriler.length === 10);
  ok('Katalog: her kategoride menu var', r.j.kategoriler.every((k) => r.j.menuler.some((m) => m.kategori_id === k.kategori_id)));
  const m1 = r.j.menuler[0];
  ok('Menu icerigi yemek ve malzeme iceriyor', m1.yemekler.length >= 4 && m1.yemekler.every((y) => y.malzemeler.length > 0), JSON.stringify(m1).slice(0, 200));
  const vej = r.j.menuler.filter((m) => m.kategori_id === 5);
  ok('Vejetaryen kategorisindeki menuler vejetaryen', vej.length >= 3 && vej.every((m) => m.vejetaryen));
  r = await api('GET', '/acik/teslimat');
  const il = [...new Set(r.j.bolgeler.map((b) => b.il))].sort();
  ok('Bolgeler yalnizca Izmir ve cevre iller', JSON.stringify(il) === JSON.stringify(['Aydın', 'Balıkesir', 'Manisa', 'İzmir'].sort()), JSON.stringify(il));
  ok('Izmir ilceleri listede (30)', r.j.bolgeler.filter((b) => b.il === 'İzmir').length === 30);
  r = await api('GET', '/acik/ek-hizmetler');
  ok('Ek hizmetler listelenir', r.s === 200 && r.j.length >= 5 && r.j.some((h) => h.hesap_tipi === 'Garson'));

  // ---- admin menu yonetimi ----
  await giris('admin', 'admin123', 'admin');
  const yemekler = (await api('GET', '/yemekler')).j;
  const secim = yemekler.filter((y) => ['YM-016', 'YM-062', 'YM-013'].includes(y.yemek_kodu)).map((y) => y.yemek_kodu);
  r = await api('POST', '/menuler', { kategori_id: 1, menu_adi: 'Test Menüsü X', fiyat: 150, yemekler: secim, aciklama: 'deneme' });
  ok('Admin menu ekler', r.s === 201, JSON.stringify(r.j));
  const mid = r.j.menu_id;
  r = await api('POST', '/menuler', { kategori_id: 1, menu_adi: 'Test Menüsü X', fiyat: 150, yemekler: secim });
  ok('Ayni adli menu reddedilir (409)', r.s === 409, JSON.stringify(r.j));
  r = await api('POST', '/menuler', { kategori_id: 1, menu_adi: 'Bos Menu', fiyat: 150, yemekler: [] });
  ok('Yemeksiz menu reddedilir (400)', r.s === 400);
  r = await api('POST', '/menuler', { kategori_id: 99, menu_adi: 'Hatali Kategori', fiyat: 150, yemekler: secim });
  ok('Gecersiz kategori reddedilir (400)', r.s === 400);
  let l = (await api('GET', '/menuler')).j.menuler;
  const yeni = l.find((m) => m.menu_id === mid);
  ok('Yeni menu listede ve yemekleri bagli', yeni && yeni.yemekler.length === 3 && yeni.fiyat === 150, JSON.stringify(yeni).slice(0, 150));
  r = await api('PUT', '/menuler/' + mid, { kategori_id: 2, menu_adi: 'Test Menüsü X', fiyat: 175, yemekler: secim.slice(0, 2), aktif: true });
  ok('Admin menuyu duzenler', r.s === 200, JSON.stringify(r.j));
  r = await api('PATCH', `/menuler/${mid}/aktif`, { aktif: false });
  ok('Admin menuyu pasif yapar', r.s === 200 && r.j.aktif === false);
  cookie = '';
  ok('Pasif menu katalogda gorunmez', !(await api('GET', '/acik/menuler')).j.menuler.some((m) => m.menu_id === mid));
  r = await api('GET', '/menuler');
  ok('Yonetici API oturumsuz reddedilir (401)', r.s === 401);

  // ---- musteri siparis kurallari ----
  await giris('MS-001', 'musteri123', 'musteri');
  const mkod = m1.yemek_kodu;
  const gonder = (o) => api('POST', '/portal/siparisler', { teslim_tarihi: yarin, adres_detay: 'Test Mah. 5 Sk. No:3', il: 'İzmir', ilce: 'Bornova', kisi_sayisi: 60, kalemler: [{ yemek_kodu: mkod, porsiyon_adedi: 60 }], ...o });
  r = await gonder({ kalemler: [{ yemek_kodu: mkod, porsiyon_adedi: 2 }] });
  ok('Tekli satis reddedilir: 2 porsiyon (400)', r.s === 400 && /Tekli satış/.test(r.j.hata), JSON.stringify(r.j));
  r = await gonder({ kisi_sayisi: 9 });
  ok('Kisi sayisi 10dan az reddedilir (400)', r.s === 400 && /en az 10/.test(r.j.hata), JSON.stringify(r.j));
  r = await gonder({ il: 'Manisa', ilce: 'Turgutlu', kisi_sayisi: 40, kalemler: [{ yemek_kodu: mkod, porsiyon_adedi: 40 }] });
  ok('50den az kisilik siparis cevre ile gitmez (400)', r.s === 400 && /yalnızca İzmir/.test(r.j.hata), JSON.stringify(r.j));
  r = await gonder({ il: 'Ankara', ilce: 'Çankaya' });
  ok('Cevre il disi secim reddedilir (400)', r.s === 400, JSON.stringify(r.j));
  r = await gonder({ il: 'Manisa', ilce: 'Bornova' });
  ok('Ilce, ile ait degilse reddedilir (400)', r.s === 400);
  r = await gonder({ ilce: '' });
  ok('Ilce secilmeden siparis verilmez (400)', r.s === 400);
  r = await gonder({ il: 'Manisa', ilce: 'Turgutlu', kisi_sayisi: 60, ek_hizmetler: ['EH-01', 'EH-02'] });
  ok('50+ kisilik siparis Manisaya verilebilir', r.s === 201, JSON.stringify(r.j));
  let d = (await api('GET', '/portal/siparisler/' + r.j.siparis_id)).j;
  // Turgutlu 70 km -> 60-100 km kademesi = 950 TL; 60 kisi -> 3 garson x 1800 + 60 x 35
  ok('Mesafe ve ucret: Turgutlu 70 km = 950 TL', d.mesafe_km === 70 && d.teslimat_ucreti === 950, JSON.stringify([d.mesafe_km, d.teslimat_ucreti]));
  ok('Garson sayisi kisi sayisina gore: 60 kisi = 3 garson', d.garson_sayisi === 3);
  ok('Ek hizmet tutari: 3x1800 + 60x35 = 7500', d.ek_hizmet_tutari === 7500 && d.ek_hizmetler.length === 2, JSON.stringify(d.ek_hizmetler));
  ok('Adres il ve ilce ile birlestirilir', /Turgutlu \/ Manisa$/.test(d.teslimat_adresi), d.teslimat_adresi);
  ok('Genel toplam = menu + teslimat + ek hizmet', d.genel_toplam === d.toplam_tutar + 950 + 7500, String(d.genel_toplam));
  r = await gonder({ ek_hizmetler: ['EH-99'] });
  ok('Gecersiz ek hizmet reddedilir (400)', r.s === 400);
  r = await gonder({ kisi_sayisi: 45, kalemler: [{ yemek_kodu: mkod, porsiyon_adedi: 45 }], ek_hizmetler: ['EH-01'] });
  d = (await api('GET', '/portal/siparisler/' + r.j.siparis_id)).j;
  ok('Izmir ici 45 kisi: 3 garson, Bornova 15 km = 250 TL', r.s === 201 && d.garson_sayisi === 3 && d.teslimat_ucreti === 250, JSON.stringify([d.garson_sayisi, d.teslimat_ucreti]));

  // ---- admin siparisi de ayni 10 porsiyon kuralina tabidir ----
  await giris('admin', 'admin123', 'admin');
  r = await api('POST', '/siparisler', { musteri_kodu: 'MS-001', teslim_tarihi: yarin, kalemler: [{ yemek_kodu: mkod, porsiyon_adedi: 2 }] });
  ok('Admin siparisinde de tekli satis reddedilir (400)', r.s === 400);

  console.log(fail ? `\n${fail} test BASARISIZ` : '\nTum v3 testleri basarili');
  process.exit(fail ? 1 : 0);
})();
