/* Satis analizi hesaplama modulu (arayuzden bagimsiz, tarayicida ve Node'da calisir).
 *
 * Girdi: "satis satirlari" dizisi (bkz. src/services/analizVeri.js)
 *   { siparis_id, tarih:'YYYY-MM-DD', musteri_kodu, musteri, siparis_turu, kategori, urun, adet, gelir, maliyet, gider }
 * Filtre nesnesi: { bas, bit, kategori, tur, musteri, urun }  (bos / '' = tumu)
 * Tum hesaplar saf fonksiyondur; ileride veri bir API'den veya baska bir kaynaktan gelse de degismez.
 */
(function (kok, fabrika) {
  if (typeof module === 'object' && module.exports) module.exports = fabrika();
  else kok.AnalizHesap = fabrika();
})(typeof self !== 'undefined' ? self : this, function () {
  const GUN = 864e5;
  const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

  /* ------------------------------ Tarih yardimcilari ----------------------------- */
  const gunSayisi = (s) => Math.floor(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / GUN);
  const gundenTarih = (g) => new Date(g * GUN).toISOString().slice(0, 10);
  const gunEkle = (s, n) => gundenTarih(gunSayisi(s) + n);
  const haftaBasi = (s) => { const g = gunSayisi(s); return gundenTarih(g - ((g + 3) % 7)); }; // 1970-01-01 persembe: pazartesiye hizala

  /** Donem anahtari: gunluk 'YYYY-MM-DD', haftalik haftanin pazartesi'si, aylik 'YYYY-MM', yillik 'YYYY' */
  function donemAnahtari(tarih, donem) {
    if (donem === 'gunluk') return tarih;
    if (donem === 'haftalik') return haftaBasi(tarih);
    if (donem === 'yillik') return tarih.slice(0, 4);
    return tarih.slice(0, 7);
  }
  function sonrakiAnahtar(k, donem) {
    if (donem === 'gunluk') return gunEkle(k, 1);
    if (donem === 'haftalik') return gunEkle(k, 7);
    if (donem === 'yillik') return String(+k + 1);
    const y = +k.slice(0, 4), a = +k.slice(5, 7);
    return a === 12 ? `${y + 1}-01` : `${y}-${String(a + 1).padStart(2, '0')}`;
  }
  function etiket(k, donem) {
    if (donem === 'yillik') return k;
    if (donem === 'aylik') return `${AY[+k.slice(5, 7) - 1]} ${k.slice(2, 4)}`;
    return `${+k.slice(8, 10)} ${AY[+k.slice(5, 7) - 1]}`;
  }

  /* --------------------------------- Filtreleme --------------------------------- */
  const bos = (v) => v === undefined || v === null || v === '';
  function filtrele(satirlar, f = {}) {
    return satirlar.filter((x) =>
      (bos(f.bas) || x.tarih >= f.bas) && (bos(f.bit) || x.tarih <= f.bit) &&
      (bos(f.kategori) || x.kategori === f.kategori) && (bos(f.tur) || x.siparis_turu === f.tur) &&
      (bos(f.musteri) || x.musteri_kodu === f.musteri) && (bos(f.urun) || x.urun === f.urun));
  }
  /** Tarih disindaki filtreler (onceki donem karsilastirmasi icin) */
  const tarihsiz = (f) => ({ ...f, bas: '', bit: '' });

  /** Secili araligin hemen oncesindeki, ayni uzunlukta aralik */
  function oncekiAralik(bas, bit) {
    const n = gunSayisi(bit) - gunSayisi(bas) + 1;
    return { bas: gunEkle(bas, -n), bit: gunEkle(bas, -1) };
  }

  /** Verideki en erken ve en gec tarih */
  function aralik(satirlar) {
    if (!satirlar.length) return { bas: '', bit: '' };
    let a = satirlar[0].tarih, b = a;
    for (const x of satirlar) { if (x.tarih < a) a = x.tarih; if (x.tarih > b) b = x.tarih; }
    return { bas: a, bit: b };
  }

  /* ------------------------------------ Ozet ------------------------------------ */
  const topla = (l, k) => l.reduce((a, x) => a + (x[k] || 0), 0);
  const oran = (a, b) => (b ? a / b : 0);
  const degisim = (simdi, once) => (once ? (simdi - once) / Math.abs(once) : null);

  function ozet(satirlar) {
    const gelir = topla(satirlar, 'gelir'), maliyet = topla(satirlar, 'maliyet'), gider = topla(satirlar, 'gider');
    const siparis = new Set(satirlar.map((x) => x.siparis_id)).size;
    const brut = gelir - maliyet;
    return {
      gelir, maliyet, gider, siparis, porsiyon: topla(satirlar, 'adet'),
      brut_kar: brut, brut_marj: oran(brut, gelir), gida_orani: oran(maliyet, gelir),
      net_kar: brut - gider, net_marj: oran(brut - gider, gelir), ortalama_sepet: oran(gelir, siparis),
    };
  }

  /** KPI kartlari: secili donem + onceki donemle karsilastirma. `tum` = filtrelenmemis butun veri. */
  function kpiler(tum, f) {
    const sec = filtrele(tum, f);
    const o = ozet(sec);
    const { bas, bit } = f.bas && f.bit ? f : aralik(sec);
    let onceki = null, oncekiGrowth = null;
    const veriBas = aralik(tum).bas;
    if (bas && bit) {
      const a1 = oncekiAralik(bas, bit);
      // Onceki aralik verinin basladigi tarihten once basliyorsa eksik veriyle karsilastirma yapilmaz
      if (a1.bas >= veriBas) {
        const o1 = ozet(filtrele(tum, { ...tarihsiz(f), ...a1 }));
        const a2 = oncekiAralik(a1.bas, a1.bit);
        if (a2.bas >= veriBas) oncekiGrowth = degisim(o1.gelir, ozet(filtrele(tum, { ...tarihsiz(f), ...a2 })).gelir);
        onceki = o1;
      }
    }
    const buyume = onceki ? degisim(o.gelir, onceki.gelir) : null;
    return {
      ozet: o, onceki,
      buyume,
      degisim: onceki ? {
        gelir: degisim(o.gelir, onceki.gelir), siparis: degisim(o.siparis, onceki.siparis),
        brut_marj: onceki.gelir ? o.brut_marj - onceki.brut_marj : null,           // puan farki
        buyume: buyume !== null && oncekiGrowth !== null ? buyume - oncekiGrowth : null, // puan farki
        maliyet: degisim(o.maliyet, onceki.maliyet), gider: degisim(o.gider, onceki.gider), brut_kar: degisim(o.brut_kar, onceki.brut_kar),
        gida_orani: onceki.gelir ? o.gida_orani - onceki.gida_orani : null, net_kar: degisim(o.net_kar, onceki.net_kar),
      } : null,
      aralik: { bas, bit },
    };
  }

  /* --------------------------------- Zaman serisi -------------------------------- */
  function zamanSerisi(satirlar, donem, aralikBas, aralikBit) {
    const grup = new Map();
    for (const x of satirlar) {
      const k = donemAnahtari(x.tarih, donem);
      let g = grup.get(k); if (!g) { g = { satirlar: [] }; grup.set(k, g); }
      g.satirlar.push(x);
    }
    const r = aralikBas && aralikBit ? { bas: aralikBas, bit: aralikBit } : aralik(satirlar);
    if (!r.bas) return [];
    const dizi = [];
    let k = donemAnahtari(r.bas, donem); const son = donemAnahtari(r.bit, donem);
    for (let i = 0; i < 4000 && k <= son; i++, k = sonrakiAnahtar(k, donem)) {
      const g = grup.get(k); const o = ozet(g ? g.satirlar : []);
      dizi.push({ anahtar: k, etiket: etiket(k, donem), ...o });
    }
    return dizi;
  }

  /* ----------------------------------- Dagilim ---------------------------------- */
  function grupla(satirlar, alan) {
    const m = new Map();
    for (const x of satirlar) {
      let g = m.get(x[alan]); if (!g) { g = { ad: x[alan], satirlar: [] }; m.set(x[alan], g); }
      g.satirlar.push(x);
    }
    return [...m.values()].map((g) => ({ ad: g.ad, ...ozet(g.satirlar) })).sort((a, b) => b.gelir - a.gelir);
  }
  function enCokSatan(satirlar, n = 8, olcut = 'gelir') {
    const m = new Map();
    for (const x of satirlar) {
      let g = m.get(x.urun); if (!g) { g = { urun: x.urun, kategori: x.kategori, gelir: 0, adet: 0, maliyet: 0, siparisler: new Set() }; m.set(x.urun, g); }
      g.gelir += x.gelir; g.adet += x.adet; g.maliyet += x.maliyet; g.siparisler.add(x.siparis_id);
    }
    return [...m.values()].map((g) => ({ urun: g.urun, kategori: g.kategori, gelir: g.gelir, adet: g.adet, siparis: g.siparisler.size, marj: oran(g.gelir - g.maliyet, g.gelir) }))
      .sort((a, b) => b[olcut] - a[olcut]).slice(0, n);
  }

  /* --------------------------------- Musteri analizi ----------------------------- */
  /** Yeni musteri: ilk siparisi secili aralikta olan; mevcut: aralik oncesinde de siparisi olan. */
  function musteriAnalizi(tum, f) {
    const sec = filtrele(tum, f);
    const ilk = new Map();                                           // musteri -> tum veride ilk siparis tarihi
    for (const x of tum) { const t = ilk.get(x.musteri_kodu); if (!t || x.tarih < t) ilk.set(x.musteri_kodu, x.tarih); }
    const { bas } = f.bas ? f : aralik(sec);
    const siparisSayisi = new Map(), gelirM = new Map(), ad = new Map();
    const gorulen = new Map();
    for (const x of sec) {
      if (!gorulen.has(x.siparis_id)) { gorulen.set(x.siparis_id, 1); siparisSayisi.set(x.musteri_kodu, (siparisSayisi.get(x.musteri_kodu) || 0) + 1); }
      gelirM.set(x.musteri_kodu, (gelirM.get(x.musteri_kodu) || 0) + x.gelir); ad.set(x.musteri_kodu, x.musteri);
    }
    const aktif = [...siparisSayisi.keys()];
    const yeni = aktif.filter((k) => ilk.get(k) >= bas).length;
    const tekrar = aktif.filter((k) => siparisSayisi.get(k) >= 2).length;
    return {
      aktif: aktif.length, yeni, mevcut: aktif.length - yeni, tekrar, tekrar_orani: oran(tekrar, aktif.length),
      siparis_basina_musteri: oran(siparisSayisi.size ? [...siparisSayisi.values()].reduce((a, b) => a + b, 0) : 0, aktif.length),
      en_iyi: aktif.map((k) => ({ kod: k, ad: ad.get(k), siparis: siparisSayisi.get(k), gelir: gelirM.get(k), yeni: ilk.get(k) >= bas }))
        .sort((a, b) => b.gelir - a.gelir).slice(0, 6),
    };
  }

  /* ------------------------------- Filtre secenekleri ---------------------------- */
  function secenekler(tum) {
    const tekil = (alan) => [...new Set(tum.map((x) => x[alan]))].sort((a, b) => String(a).localeCompare(String(b), 'tr'));
    const musteriler = new Map(tum.map((x) => [x.musteri_kodu, x.musteri]));
    return {
      kategori: tekil('kategori'), tur: tekil('siparis_turu'), urun: tekil('urun'),
      musteri: [...musteriler].map(([kod, ad]) => ({ kod, ad })).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    };
  }

  /** Hizli aralik secenekleri: verinin son tarihine gore */
  function hizliAralik(ad, bugun, veriBas) {
    const y = +bugun.slice(0, 4), a = +bugun.slice(5, 7);
    const ayBasi = (yil, ay) => `${yil + Math.floor((ay - 1) / 12)}-${String(((ay - 1) % 12 + 12) % 12 + 1).padStart(2, '0')}-01`;
    switch (ad) {
      case 'son30': return { bas: gunEkle(bugun, -29), bit: bugun };
      case 'son90': return { bas: gunEkle(bugun, -89), bit: bugun };
      case 'son6ay': return { bas: ayBasi(y, a - 5), bit: bugun };
      case 'son12ay': return { bas: ayBasi(y, a - 11), bit: bugun };
      case 'buyil': return { bas: `${y}-01-01`, bit: bugun };
      case 'gecenyil': return { bas: `${y - 1}-01-01`, bit: `${y - 1}-12-31` };
      default: return { bas: veriBas, bit: bugun };
    }
  }

  /** Aralik uzunluguna gore makul varsayilan gruplama */
  function varsayilanDonem(bas, bit) {
    const n = gunSayisi(bit) - gunSayisi(bas) + 1;
    return n <= 120 ? 'haftalik' : n <= 800 ? 'aylik' : 'yillik';
  }

  return { filtrele, oncekiAralik, aralik, ozet, kpiler, zamanSerisi, grupla, enCokSatan, musteriAnalizi, secenekler, hizliAralik, varsayilanDonem, donemAnahtari, gunSayisi, gunEkle };
});
