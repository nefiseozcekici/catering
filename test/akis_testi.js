// Uctan uca akis testi: sunucu calisirken `node test/akis_testi.js`
const B = process.env.API || 'http://localhost:3000/api';
let fail = 0;
let cookie = '';
async function api(method, path, body) {
  const r = await fetch(B + path, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { s: r.status, j, ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
async function girisYap(kadi, sifre, rol) { cookie = ''; const r = await api('POST', '/auth/giris', { kullanici_adi: kadi, sifre, rol }); cookie = r.ck; return r; }
function ok(ad, kosul, ek = '') { console.log((kosul ? 'GECTI  ' : 'KALDI  ') + ad + (kosul ? '' : '  ' + ek)); if (!kosul) fail++; }

(async () => {
  let r0 = await api('GET', '/panel');
  ok('Oturumsuz erisim reddedilir (401)', r0.s === 401);
  r0 = await girisYap('admin', 'yanlis', 'admin');
  ok('Yanlis sifre reddedilir (401)', r0.s === 401);
  r0 = await girisYap('MS-001', 'musteri123', 'admin');
  ok('Musteri hesabi yonetici sekmesinden giremez (401)', r0.s === 401);
  r0 = await girisYap('admin', 'admin123', 'admin');
  ok('Yonetici girisi', r0.s === 200 && r0.j.yonlendir === '/admin.html');

  const yemekler = (await api('GET', '/yemekler?q=TABLDOT MENÜ - 3')).j;
  const menu = yemekler.find((y) => y.yemek_adi === 'TABLDOT MENÜ - 3');
  ok('Yemek listesi/maliyet', menu && menu.birim_maliyet > 0, JSON.stringify(menu));

  // 1 Siparis al
  let r = await api('POST', '/siparisler', { musteri_kodu: 'MS-007', teslim_tarihi: '2026-11-05', teslim_saati: '12:00', diyet_var: true,
    kalemler: [{ yemek_kodu: menu.yemek_kodu, porsiyon_adedi: 900 }, { yemek_kodu: menu.yemek_kodu, porsiyon_adedi: 100 }] });
  ok('Siparis olustur (kalemler birlesir)', r.s === 201, JSON.stringify(r.j));
  const id = r.j.siparis_id;
  let d = (await api('GET', '/siparisler/' + id)).j;
  ok('Kalem birlesti: 1000 porsiyon', d.kalemler.length === 1 && d.kalemler[0].porsiyon_adedi === 1000);

  // yanlis sirada islem reddedilir
  r = await api('POST', `/siparisler/${id}/uretim-emri`, { sef_adi: 'X' });
  ok('Teklifte uretim emri reddedilir (409)', r.s === 409, JSON.stringify(r.j));

  // 2-3 Onayla + stok kontrol
  r = await api('POST', `/siparisler/${id}/onayla`);
  ok('Onayla -> Stok Bekliyor (1000 porsiyon stogu asar)', r.j.durum === 'Stok Bekliyor' && r.j.eksikler.length > 0, JSON.stringify(r.j).slice(0, 200));

  // 4 Tedarik
  r = await api('POST', `/siparisler/${id}/tedarik-olustur`);
  ok('Tedarik siparisleri olustu', r.s === 201 && r.j.olusturulan.length > 0, JSON.stringify(r.j));
  const tedarikler = r.j.olusturulan;
  r = await api('POST', `/siparisler/${id}/tedarik-olustur`);
  ok('Ikinci cagri tekrar siparis uretmez', r.s === 201 && r.j.olusturulan.length === 0, JSON.stringify(r.j));

  // mal kabul
  let son;
  for (const t of tedarikler) son = (await api('POST', `/tedarik/${t.tedarik_id}/teslim-al`)).j;
  ok('Mal kabul sonrasi siparis Onaylandi', son.siparis_durumu === 'Onaylandı', JSON.stringify(son));
  r = await api('POST', `/tedarik/${tedarikler[0].tedarik_id}/teslim-al`);
  ok('Mal kabul iki kez yapilamaz (409)', r.s === 409);

  // 5 Uretim emri
  r = await api('POST', `/siparisler/${id}/uretim-emri`, {});
  ok('Uretim emri olustu', r.s === 201, JSON.stringify(r.j));
  const uid = r.j.uretim_id;
  const [h0] = (await api('GET', '/hammaddeler?q=' + encodeURIComponent(((await api('GET', `/siparisler/${id}`)).j.ihtiyac[0]).hammadde_adi))).j;
  r = await api('POST', `/uretim/${uid}/tamamla`);
  ok('Baslamadan tamamlanamaz (409)', r.s === 409);

  // 6 Baslat -> stok dusulur
  r = await api('POST', `/uretim/${uid}/baslat`);
  ok('Uretim basladi, stok dustu', r.s === 200 && r.j.dusulen_kalem > 0, JSON.stringify(r.j));
  d = (await api('GET', '/siparisler/' + id)).j;
  ok('Siparis Uretimde', d.durum === 'Üretimde');
  const [h1] = (await api('GET', '/hammaddeler?q=' + encodeURIComponent(h0.hammadde_adi))).j;
  ok('Hammadde stogu azaldi', h1.mevcut_miktar < h0.mevcut_miktar, `${h0.mevcut_miktar} -> ${h1.mevcut_miktar}`);

  // 7 Tamamla
  r = await api('POST', `/uretim/${uid}/tamamla`);
  ok('Paketlendi, siparis Hazir', r.j.siparis_durumu === 'Hazır', JSON.stringify(r.j));

  // 8 Sevkiyat planla
  r = await api('POST', `/siparisler/${id}/teslimat-plani`, { planlanan_zaman: '2026-11-05 11:00' });
  ok('Sevkiyat planlandi', r.s === 201, JSON.stringify(r.j));
  const tid = r.j.teslimat_id;
  r = await api('POST', `/teslimat/${tid}/teslim-et`, { eksiksiz: true, teslim_alan: 'A' });
  ok('Yola cikmadan teslim edilemez (409)', r.s === 409);
  r = await api('POST', `/teslimat/${tid}/yola-cik`);
  ok('Yola cikti', r.j.siparis_durumu === 'Sevkiyatta', JSON.stringify(r.j));

  // 10-12 Teslim et -> eksik -> sorun -> cozum -> tekrar teslim
  r = await api('POST', `/teslimat/${tid}/teslim-et`, { eksiksiz: false });
  ok('Eksik teslimde sorun aciklamasi zorunlu (400)', r.s === 400);
  r = await api('POST', `/teslimat/${tid}/teslim-et`, { eksiksiz: false, sorun_aciklama: '20 porsiyon eksik' });
  ok('Sorun kaydi acildi', r.j.durum === 'Sorunlu' && r.j.sorun_id, JSON.stringify(r.j));
  const sid = r.j.sorun_id;
  r = await api('POST', `/teslimat/sorun/${sid}/coz`, { cozum_aciklama: 'Eksik porsiyonlar ikinci aracla gonderildi' });
  ok('Sorun cozuldu, teslimat tekrar Yolda', r.j.teslimat_durumu === 'Yolda', JSON.stringify(r.j));
  r = await api('POST', `/teslimat/${tid}/teslim-et`, { eksiksiz: true, teslim_alan: 'Mehmet Yilmaz' });
  ok('Teslim edildi', r.j.siparis_durumu === 'Teslim Edildi', JSON.stringify(r.j));

  // 13-14 Onay + kapat
  r = await api('POST', `/teslimat/${tid}/onay`, {});
  ok('Teslim onayi alindi, siparis kapandi', r.j.siparis_durumu === 'Kapatıldı', JSON.stringify(r.j));
  d = (await api('GET', '/siparisler/' + id)).j;
  ok('Detayda tum asamalar dolu', d.durum === 'Kapatıldı' && d.uretim.durum === 'Paketlendi' && d.teslimat.teslim_onayi === 1 && d.teslimat.sorunlar.length === 1 && d.tedarik.length > 0);

  // iptal ve diger
  r = await api('POST', `/siparisler/${id}/iptal`);
  ok('Kapanmis siparis iptal edilemez (409)', r.s === 409);
  r = await api('POST', '/musteriler', { ad_firma: 'Test AS', musteri_tipi: 'Kurumsal', yetkili_kisi: 'T T', telefon: '0232', teslimat_adresi: 'İzmir' });
  ok('Musteri eklendi', r.s === 201 && /^MS-\d{3}$/.test(r.j.musteri_kodu), JSON.stringify(r.j));
  const mk = r.j.musteri_kodu;
  r = await api('DELETE', '/musteriler/MS-001');
  ok('Siparisi olan musteri silinemez (409)', r.s === 409, JSON.stringify(r.j));
  r = await api('DELETE', '/musteriler/' + mk);
  ok('Siparissiz musteri silinir', r.s === 200);
  r = await api('POST', '/siparisler', { musteri_kodu: 'MS-001', teslim_tarihi: 'yarin', kalemler: [] });
  ok('Gecersiz siparis 400', r.s === 400);
  d = (await api('GET', '/panel')).j;
  ok('Panel verisi', d.durumlar.length > 0 && d.ciro === undefined && d.aylik.length === 12 && d.yillik.length >= 2 && d.tipDagilim.length > 0 && Array.isArray(d.kritik_liste), JSON.stringify(d).slice(0, 120));
  const st = (await api('GET', '/hammaddeler')).j;
  const ilkKritik = st.findIndex((h) => h.stok_durumu === 'KRİTİK'), ilkYeterli = st.findIndex((h) => h.stok_durumu !== 'KRİTİK');
  ok('Hammadde stokunda kritikler en ustte', ilkKritik === 0 && (ilkYeterli < 0 || st.slice(0, ilkYeterli).every((h) => h.stok_durumu === 'KRİTİK')));

  // ------------------------------ Musteri portali ------------------------------
  const kapaliSiparis = id; // MS-007'nin kapanmis siparisi
  r = await girisYap('MS-001', 'musteri123', 'musteri');
  ok('Musteri girisi', r.s === 200 && r.j.yonlendir === '/musteri.html');
  r = await api('GET', '/panel');
  ok('Musteri yonetim API\'sine erisemez (403)', r.s === 403);
  r = await api('GET', '/portal/menu');
  ok('Menu listelenir, maliyet alani yok', r.s === 200 && r.j.length > 100 && !('birim_maliyet' in r.j[0]) && !('alis_fiyati' in r.j[0]));
  r = await api('GET', '/portal/siparisler/' + kapaliSiparis);
  ok('Baska musterinin siparisi gorunmez (404)', r.s === 404);
  const dun = new Date().toISOString().slice(0, 10);
  r = await api('POST', '/portal/siparisler', { teslim_tarihi: dun, adres_detay: 'Test Mah. 1 Sk. No:1', il: 'İzmir', ilce: 'Bornova', kisi_sayisi: 10, kalemler: [{ yemek_kodu: menu.yemek_kodu, porsiyon_adedi: 10 }] });
  ok('Gecmis/bugun teslim tarihi reddedilir (400)', r.s === 400, JSON.stringify(r.j));
  const yarin = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  r = await api('POST', '/portal/siparisler', { musteri_kodu: 'MS-009', teslim_tarihi: yarin, teslim_saati: '13:00', adres_detay: 'Test Mah. 1 Sk. No:1', il: 'İzmir', ilce: 'Bornova', kisi_sayisi: 40, kalemler: [{ yemek_kodu: menu.yemek_kodu, porsiyon_adedi: 40 }] });
  ok('Musteri siparis verir (musteri_kodu govdeden degil oturumdan gelir)', r.s === 201, JSON.stringify(r.j));
  const mid = r.j.siparis_id;
  d = (await api('GET', '/portal/siparisler/' + mid)).j;
  ok('Siparis durumu Teklif, kalem ve tutar dogru', d.durum === 'Teklif' && d.toplam_porsiyon === 40 && d.toplam_tutar > 0 && !('toplam_maliyet' in d));
  r = await api('POST', `/portal/siparisler/${mid}/geri-bildirim`, { lezzet_puani: 5, teslimat_puani: 5, hizmet_puani: 5 });
  ok('Teslim edilmemis siparise geri bildirim verilemez (409)', r.s === 409);
  r = await api('POST', `/portal/siparisler/${mid}/iptal`);
  ok('Onaysiz siparis musteri tarafindan iptal edilir', r.s === 200 && r.j.durum === 'İptal');

  r = await girisYap('MS-007', 'musteri123', 'musteri');
  const lst = (await api('GET', '/portal/siparisler')).j;
  ok('Musteri yalnizca kendi siparislerini gorur', lst.length > 0 && lst.some((x) => x.siparis_id === kapaliSiparis));
  r = await api('POST', `/portal/siparisler/${kapaliSiparis}/geri-bildirim`, { lezzet_puani: 6, teslimat_puani: 5, hizmet_puani: 5 });
  ok('Gecersiz puan reddedilir (400)', r.s === 400);
  r = await api('POST', `/portal/siparisler/${kapaliSiparis}/geri-bildirim`, { lezzet_puani: 4, teslimat_puani: 3, hizmet_puani: 5, yorum: 'Test yorumu' });
  ok('Geri bildirim gonderildi', r.s === 201, JSON.stringify(r.j));
  r = await api('POST', `/portal/siparisler/${kapaliSiparis}/geri-bildirim`, { lezzet_puani: 4, teslimat_puani: 3, hizmet_puani: 5 });
  ok('Ayni siparise ikinci geri bildirim reddedilir (409)', r.s === 409);

  await girisYap('admin', 'admin123', 'admin');
  r = await api('GET', '/geri-bildirimler');
  const gb = r.j.liste.find((x) => x.siparis_id === kapaliSiparis);
  ok('Yonetici geri bildirimi gorur', gb && gb.yorum === 'Test yorumu' && r.j.ozet.adet >= 2 && r.j.ozet.genel > 0, JSON.stringify(r.j.ozet));
  r = await api('POST', `/geri-bildirimler/${gb.geri_bildirim_id}/yanit`, { yanit: 'Tesekkurler' });
  ok('Yonetici yanitlar', r.s === 200);
  await girisYap('MS-007', 'musteri123', 'musteri');
  d = (await api('GET', '/portal/siparisler/' + kapaliSiparis)).j;
  ok('Musteri yaniti gorur', d.geri_bildirim && d.geri_bildirim.yanit === 'Tesekkurler');

  // kayit
  cookie = '';
  const kadi = 'test' + Date.now().toString().slice(-6);
  r = await api('POST', '/auth/kayit', { musteri_tipi: 'Bireysel', ad_soyad: 'Kayit Test', telefon: '0555', eposta: 'kayit.test@ornek.example', kullanici_adi: kadi, sifre: 'sifre123' });
  ok('Musteri kaydi', r.s === 201, JSON.stringify(r.j));
  r = await api('POST', '/auth/kayit', { musteri_tipi: 'Bireysel', ad_soyad: 'Kayit Test', telefon: '0555', eposta: 'kayit.test@ornek.example', kullanici_adi: kadi, sifre: 'sifre123' });
  ok('Ayni kullanici adi reddedilir (409)', r.s === 409);
  r = await girisYap(kadi, 'sifre123', 'musteri');
  ok('Yeni musteri giris yapar', r.s === 200);

  // Adressiz siparis reddedilir; kayit adres istemez
  r = await api('POST', '/portal/siparisler', { teslim_tarihi: yarin, kalemler: [{ yemek_kodu: menu.yemek_kodu, porsiyon_adedi: 10 }] });
  ok('Adressiz siparis reddedilir (400)', r.s === 400);
  cookie = '';
  r = await api('POST', '/auth/kayit', { musteri_tipi: 'Kurumsal', ad_firma: 'Kurumsal Test AS', telefon: '0232', eposta: 'k@ornek.example', kullanici_adi: 'kurum' + Date.now().toString().slice(-6), sifre: 'sifre123' });
  ok('Kurumsal kayit yetkili kisi olmadan reddedilir (400)', r.s === 400);
  r = await api('POST', '/auth/kayit', { musteri_tipi: 'Diger', ad_firma: 'X', telefon: '0232', eposta: 'k@ornek.example', kullanici_adi: 'xxxx1234', sifre: 'sifre123' });
  ok('Gecersiz hesap turu reddedilir (400)', r.s === 400);
  r = await girisYap('admin', 'admin123', 'admin'); 
  r = await api('GET', '/musteriler');
  ok('Yeni kayit adres olmadan olustu', r.j.some((m) => m.ad_firma === 'Kayit Test' && m.musteri_tipi === 'Bireysel' && m.teslimat_adresi === ''));
  console.log(fail ? `\n${fail} test BASARISIZ` : '\nTum testler basarili');
  process.exit(fail ? 1 : 0);
})();
