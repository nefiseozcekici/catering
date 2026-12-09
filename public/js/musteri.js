/* Musteri portali */
const MD = {   // tek renk; yalniz iptal kirmizi
  'Teklif': ['Onay bekliyor', 'info'], 'Stok Bekliyor': ['Onaylandı', 'info'], 'Onaylandı': ['Onaylandı', 'info'],
  'Üretimde': ['Hazırlanıyor', 'info'], 'Hazır': ['Sevkiyata hazır', 'info'], 'Sevkiyatta': ['Yolda', 'info'],
  'Teslim Edildi': ['Teslim edildi', 'info'], 'Kapatıldı': ['Teslim edildi', 'info'], 'İptal': ['İptal edildi', 'danger'],
};
const mbadge = (d) => `<span class="badge plain ${(MD[d] || ['', 'muted'])[1]}">${esc((MD[d] || [d])[0])}</span>`;
const yildiz = (n) => `<span class="rating" title="${n} / 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= Math.round(n) ? 'on' : ''}"></i>`).join('')}</span>`;
const yarin = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10);

let ben = null;
const benGetir = async () => (ben ||= await GET('/portal/ben'));
const G = (p) => GET('/portal' + p);
const P = (p, b) => POST('/portal' + p, b);

/* ---------------------------------- Katalog ---------------------------------- */
const sepet = new Map(); // yemek_kodu -> adet (porsiyon = kisi)
let aylik = null, tesl = null, ekH = null, menuData = [];
const MIN = () => (tesl && tesl.kurallar.min_adet) || 10;
async function katalogYukle() {
  if (!aylik) aylik = await GET('/acik/menuler');
  if (!tesl) tesl = await GET('/acik/teslimat');
  if (!ekH) ekH = await GET('/acik/ek-hizmetler');
  menuData = await once('menu', '/portal/menu');
}
/* Sepetteki kalem bilgisi: aylik menu veya tekil yemek */
const bilgi = (kod) => {
  const m = aylik && aylik.menuler.find((x) => x.yemek_kodu === kod);
  if (m) return { yemek_kodu: kod, yemek_adi: m.menu_adi, satis_fiyati: m.fiyat, vejetaryen: m.vejetaryen, aylik: true };
  return menuData.find((y) => y.yemek_kodu === kod);
};
let menuF = { tab: 'aylik', akat: 0, q: '', kat: '', vej: false, sira: 'onerilen', n: 30 };
let form = { teslim_tarihi: '', teslim_saati: '12:00', kisi_sayisi: '', kisiElle: false, il: 'İzmir', ilce: '', adres_detay: '', aciklama: '', diyet_var: false, ek: [] };
const KAT_SIRA = ['Tabldot Menüler', 'Çorbalar', 'Et Yemekleri', 'Tavuk ve Balık', 'Makarna', 'Pilav', 'Sebze ve Baklagil', 'Salata ve Mezeler', 'Börek ve Hamur İşi', 'Kahvaltı', 'Tatlılar', 'Meyve ve Komposto', 'İçecek ve Diğer'];
const norm = (t) => String(t || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');

/* Sepet sayaci: ust cubuk ve alt cubuk birlikte guncellenir */
function sepetOzet() {
  let adet = 0, tutar = 0;
  sepet.forEach((a, k) => { adet += a; const b = bilgi(k); tutar += a * ((b && b.satis_fiyati) || 0); });
  return { adet, tutar, kalem: sepet.size };
}
function sepetGuncelle() {
  const o = sepetOzet();
  document.querySelectorAll('.sepet-say').forEach((e) => { e.textContent = nf0.format(o.kalem); });
  const bar = $('#sepetBar');
  if (bar) {
    bar.hidden = !o.kalem || location.hash.startsWith('#/sepet');
    $('#sepetBarMetin').textContent = `${nf0.format(o.kalem)} kalem, ${nf0.format(o.adet)} porsiyon, ${tl(o.tutar)}`;
  }
}
const sepeteEkle = (kod, n) => {
  if (!Number.isInteger(n) || n < MIN()) { toast(`Tekli satış yapılmaz: en az ${MIN()} porsiyon sipariş verilmelidir`, true); return false; }
  sepet.set(kod, n); sepetGuncelle(); return true;
};

/* ---------------------------------- Menu ---------------------------------- */
route('siparis-ver', 'Sipariş Ver', async (v) => {
  await katalogYukle();
  v.innerHTML = head('Menü', `Aylık menülerimizi inceleyin veya yemekleri tek tek seçin. Siparişler en az ${MIN()} kişilik / porsiyon verilir`) + `
    <div class="menu-tabs" role="tablist"><button type="button" data-tab="aylik" class="${menuF.tab === 'aylik' ? 'on' : ''}">Aylık Menüler</button><button type="button" data-tab="yemek" class="${menuF.tab === 'yemek' ? 'on' : ''}">Tüm Yemekler</button></div>
    <div id="icerik"></div>`;
  v.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { menuF.tab = b.dataset.tab; menuF.q = ''; refresh(); });
  if (menuF.tab === 'aylik') aylikCiz($('#icerik')); else yemekCiz($('#icerik'));
  sepetGuncelle();
});

function aylikCiz(c) {
  const { kategoriler, menuler } = aylik;
  c.innerHTML = `<div class="card menu-karti"><div class="menu-filtre">
      <input id="mq" type="search" placeholder="Menü veya yemek ara" value="${esc(menuF.q)}" autocomplete="off" aria-label="Menü ara">
      <div class="filtre-satir"><button type="button" class="vej-btn" id="mv" aria-pressed="${menuF.vej}">Vejetaryen</button><span class="muted" id="sonucSayi" style="margin-left:auto"></span></div>
      <div class="chips" id="mchips" role="group" aria-label="Menü kategorisi"></div></div></div>
    <div class="mk-grid" id="mkGrid"></div>`;
  const uygun = (m, katHaric) => (katHaric || !menuF.akat || m.kategori_id === menuF.akat) && (!menuF.vej || m.vejetaryen)
    && (!menuF.qn || norm(m.menu_adi + ' ' + (m.aciklama || '') + ' ' + m.yemekler.map((y) => y.ad).join(' ')).includes(menuF.qn));
  const chipCiz = () => {
    const sayac = new Map(); let top = 0;
    menuler.forEach((m) => { if (uygun(m, true)) { sayac.set(m.kategori_id, (sayac.get(m.kategori_id) || 0) + 1); top++; } });
    const chip = (id, ad, n) => `<button type="button" class="chip ${menuF.akat === id ? 'on' : ''}" data-k="${id}">${esc(ad)} <span>${n}</span></button>`;
    $('#mchips').innerHTML = chip(0, 'Tümü', top) + kategoriler.map((k) => chip(k.kategori_id, k.kategori_adi, sayac.get(k.kategori_id) || 0)).join('');
    $('#mchips').querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { menuF.akat = Number(b.dataset.k); ciz(); });
  };
  const ciz = () => {
    menuF.qn = norm(menuF.q); chipCiz();
    const l = menuler.filter((m) => uygun(m));
    $('#sonucSayi').textContent = `${l.length} menü`;
    $('#mv').setAttribute('aria-pressed', menuF.vej);
    const grid = $('#mkGrid');
    grid.innerHTML = l.length ? l.map((m) => MK.kart(m,
      `<input type="number" min="${m.min_kisi}" step="1" value="${sepet.get(m.yemek_kodu) || m.min_kisi}" data-ma="${m.yemek_kodu}" aria-label="Kişi sayısı" title="Kişi sayısı">
       <button type="button" class="mk-btn" data-me="${m.yemek_kodu}">${sepet.has(m.yemek_kodu) ? 'Sepeti güncelle' : 'Sepete ekle'}</button>`, { minKisi: false })).join('')
      : '<div class="mk-empty">Bu filtrelere uygun menü bulunamadı.</div>';
    grid.querySelectorAll('[data-me]').forEach((b) => b.onclick = () => {
      const i = grid.querySelector(`[data-ma="${b.dataset.me}"]`);
      if (sepeteEkle(b.dataset.me, parseInt(i.value, 10))) { toast('Sepete eklendi: ' + bilgi(b.dataset.me).yemek_adi); b.textContent = 'Sepeti güncelle'; }
    });
  };
  MK.baglaDokunma($('#mkGrid'));
  ciz();
  $('#mv').onclick = () => { menuF.vej = !menuF.vej; ciz(); };
  $('#mq').oninput = (e) => { menuF.q = e.target.value.trim(); ciz(); };
}

function yemekCiz(ic) {
  const menu = menuData;
  const kategoriler = KAT_SIRA.filter((k) => menu.some((y) => y.kategori === k));
  ic.innerHTML = `
    <div class="card menu-karti">
      <div class="menu-filtre">
        <input id="mq" type="search" placeholder="Yemek veya menü ara" value="${esc(menuF.q)}" autocomplete="off" aria-label="Yemek ara">
        <div class="filtre-satir">
          <button type="button" class="vej-btn" id="mv" aria-pressed="${menuF.vej}">Vejetaryen</button>
          <select id="ms" aria-label="Sıralama"><option value="onerilen">Önerilen sıra</option><option value="ad">Ada göre</option><option value="artan">Fiyat: düşükten yükseğe</option><option value="azalan">Fiyat: yüksekten düşüğe</option></select>
          <button type="button" class="btn sm" id="mtemizle" hidden>Filtreleri temizle</button>
          <span class="muted" id="sonucSayi" style="margin-left:auto"></span>
        </div>
        <div class="chips" id="mchips" role="group" aria-label="Kategori"></div>
      </div>
    </div>
    <div id="menuTablo" class="menu-grid"></div>
    <div id="menuDaha"></div>`;

  const uygun = (y, katHaric) => (katHaric || !menuF.kat || y.kategori === menuF.kat) && (!menuF.vej || y.vejetaryen) && (!menuF.qn || norm(y.yemek_adi + ' ' + (y.icerik || '')).includes(menuF.qn));
  const chipCiz = () => {
    const sayac = new Map(); let toplam = 0;
    menu.forEach((y) => { if (uygun(y, true)) { sayac.set(y.kategori, (sayac.get(y.kategori) || 0) + 1); toplam++; } });
    const chip = (deger, etiket, n) => `<button type="button" class="chip ${menuF.kat === deger ? 'on' : ''}" data-k="${esc(deger)}">${esc(etiket)} <span>${n}</span></button>`;
    $('#mchips').innerHTML = chip('', 'Tümü', toplam) + kategoriler.filter((k) => sayac.has(k) || menuF.kat === k).map((k) => chip(k, k, sayac.get(k) || 0)).join('');
    $('#mchips').querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { menuF.kat = b.dataset.k; menuF.n = 30; kartlar(); });
  };
  const kartHtml = (y) => {
    const a = sepet.get(y.yemek_kodu);
    const kontrol = a
      ? `<div class="stepper-q"><button type="button" data-eksi="${y.yemek_kodu}" aria-label="Azalt">-</button><input type="number" min="${MIN()}" value="${a}" data-adet="${y.yemek_kodu}" aria-label="Porsiyon"><button type="button" data-arti="${y.yemek_kodu}" aria-label="Artır">+</button></div>`
      : `<div class="ekle-satir"><input type="number" min="${MIN()}" step="1" placeholder="Porsiyon" data-adet="${y.yemek_kodu}" aria-label="Porsiyon adedi"><button type="button" class="btn primary sm" data-ekle="${y.yemek_kodu}">Sepete Ekle</button></div>`;
    return `<div class="yemek-kart ${a ? 'secili' : ''} ${y.vejetaryen ? 'vej' : ''}">
      <div class="yk-ust"><div class="yk-ad">${esc(y.yemek_adi)}</div>${y.vejetaryen ? '<span class="badge veg">Vejetaryen</span>' : ''}</div>
      <div class="yk-grup">${esc(y.kategori)}</div>
      ${y.icerik ? `<div class="menu-note">${esc(y.icerik)}</div>` : ''}
      <div class="yk-alt"><div class="yk-fiyat">${tl(y.satis_fiyati)}<span> / porsiyon</span></div>${kontrol}</div></div>`;
  };
  const kartlar = () => {
    menuF.qn = norm(menuF.q);
    chipCiz();
    const sirala = { ad: (x, z) => x.yemek_adi.localeCompare(z.yemek_adi, 'tr'), artan: (x, z) => x.satis_fiyati - z.satis_fiyati, azalan: (x, z) => z.satis_fiyati - x.satis_fiyati,
      onerilen: (x, z) => (KAT_SIRA.indexOf(x.kategori) - KAT_SIRA.indexOf(z.kategori)) || x.yemek_adi.localeCompare(z.yemek_adi, 'tr') }[menuF.sira];
    const l = menu.filter((y) => uygun(y)).sort(sirala);
    $('#sonucSayi').textContent = `${l.length} sonuç`;
    $('#mv').setAttribute('aria-pressed', menuF.vej);
    $('#mtemizle').hidden = !(menuF.q || menuF.kat || menuF.vej);
    $('#menuTablo').innerHTML = l.length ? l.slice(0, menuF.n).map(kartHtml).join('') : '<div class="empty card" style="grid-column:1/-1">Bu filtrelere uygun yemek bulunamadı. Filtreleri temizleyip tekrar deneyin.</div>';
    $('#menuDaha').innerHTML = l.length > menuF.n ? `<div class="daha"><button type="button" class="btn" id="dahaBtn">Daha fazla göster (${l.length - menuF.n} yemek daha)</button></div>` : '';
    if ($('#dahaBtn')) $('#dahaBtn').onclick = () => { menuF.n += 30; kartlar(); };
    const T = $('#menuTablo');
    T.querySelectorAll('[data-ekle]').forEach((b) => b.onclick = () => {
      const i = T.querySelector(`[data-adet="${b.dataset.ekle}"]`); const n = parseInt(i.value, 10);
      if (!(n > 0)) { i.focus(); toast(`En az ${MIN()} porsiyon girin`, true); return; }
      if (sepeteEkle(b.dataset.ekle, n)) { toast('Sepete eklendi: ' + bilgi(b.dataset.ekle).yemek_adi); kartlar(); }
    });
    T.querySelectorAll('[data-arti]').forEach((b) => b.onclick = () => { sepet.set(b.dataset.arti, (sepet.get(b.dataset.arti) || 0) + 1); kartlar(); sepetGuncelle(); });
    T.querySelectorAll('[data-eksi]').forEach((b) => b.onclick = () => { const n = (sepet.get(b.dataset.eksi) || 1) - 1; n >= MIN() ? sepet.set(b.dataset.eksi, n) : sepet.delete(b.dataset.eksi); kartlar(); sepetGuncelle(); });
    T.querySelectorAll('input[data-adet]').forEach((i) => {
      i.onkeydown = (e) => { if (e.key === 'Enter') { const b = T.querySelector(`[data-ekle="${i.dataset.adet}"]`); if (b) b.click(); } };
      if (sepet.has(i.dataset.adet)) i.onchange = () => { const n = parseInt(i.value, 10); if (n >= MIN()) sepet.set(i.dataset.adet, n); else toast(`Tekli satış yapılmaz: en az ${MIN()} porsiyon`, true); kartlar(); sepetGuncelle(); };
    });
  };
  kartlar();
  $('#ms').value = menuF.sira;
  $('#ms').onchange = (e) => { menuF.sira = e.target.value; menuF.n = 30; kartlar(); };
  $('#mv').onclick = () => { menuF.vej = !menuF.vej; menuF.n = 30; kartlar(); };
  $('#mq').oninput = (e) => { menuF.q = e.target.value.trim(); menuF.n = 30; kartlar(); };
  $('#mtemizle').onclick = () => { menuF.q = ''; menuF.kat = ''; menuF.vej = false; $('#mq').value = ''; menuF.n = 30; kartlar(); };
}

/* ---------------------------------- Sepet ve teslimat bilgileri ---------------------------------- */
const ILLER = ['İzmir', 'Manisa', 'Aydın', 'Balıkesir'];
const ilceler = (il) => tesl.bolgeler.filter((b) => b.il === il).sort((x, z) => x.ilce.localeCompare(z.ilce, 'tr'));
const ucretBul = (km) => { const k = tesl.kademeler.find((x) => km > x.km_baslangic && km <= x.km_bitis); return k ? k.ucret : 0; };
const garsonSay = (kisi) => Math.max(1, Math.ceil(kisi / tesl.kurallar.kisi_basina_garson));

route('sepet', 'Sepetim', async (v) => {
  await katalogYukle();
  const m = await benGetir();
  if (!form.teslim_tarihi) form.teslim_tarihi = yarin();
  if (!form.ilce) {
    const bulunan = tesl.bolgeler.find((b) => b.il === 'İzmir' && String(m.teslimat_adresi || '').includes(b.ilce));
    form.ilce = bulunan ? bulunan.ilce : 'Konak';
  }

  if (!sepet.size) {
    v.innerHTML = head('Sepetim', 'Siparişiniz için önce menüden ekleme yapın') + '<div class="card"><div class="empty">Sepetiniz boş.<br><br><a class="btn primary" href="#/siparis-ver">Menüye git</a></div></div>';
    sepetGuncelle(); return;
  }
  v.innerHTML = head('Sepetim', 'Menülerinizi kontrol edin, teslimat ve ek hizmet bilgilerini girip siparişinizi gönderin', '<a class="btn" href="#/siparis-ver">Alışverişe devam et</a>') + `
    <div class="grid side">
      <div>
        <div class="card"><div class="card-head"><h3>Sepetinizdeki menüler</h3></div><div class="card-body" id="sepet"></div></div>
        <div class="card" style="margin-top:16px"><div class="card-head"><h3>Ek hizmetler</h3></div><div class="card-body" id="ekhizmet"></div></div>
      </div>
      <div class="card cart"><div class="card-head"><h3>Teslimat bilgileri</h3></div><div class="card-body">
        <div class="form-grid" style="grid-template-columns:1fr 1fr">
          <div class="field"><label for="f_tarih">Teslim tarihi</label><input type="date" id="f_tarih" min="${yarin()}" value="${form.teslim_tarihi}"></div>
          <div class="field"><label for="f_saat">Teslim saati</label><input type="time" id="f_saat" value="${form.teslim_saati}"></div>
          <div class="field full"><label for="f_kisi">Kişi sayısı</label><input type="number" id="f_kisi" min="${MIN()}" step="1" value="${form.kisi_sayisi}"><div class="hint" id="kisiNot"></div></div>
          <div class="field full"><label for="f_il">İl</label><select id="f_il"></select></div>
          <div class="field full"><label for="f_ilce">İlçe</label><select id="f_ilce"></select></div>
          <div class="field full"><label for="f_adres">Açık adres</label><textarea id="f_adres" rows="3" placeholder="Mahalle, sokak, bina ve kapı no" required>${esc(form.adres_detay)}</textarea></div>
          <div class="field full"><label for="f_not">Not</label><input id="f_not" maxlength="250" placeholder="Özel istek veya alerji bilgisi" value="${esc(form.aciklama)}"></div>
          <div class="field full check"><input type="checkbox" id="f_diyet" ${form.diyet_var ? 'checked' : ''}><label for="f_diyet" style="margin:0">Diyet menüsü içeriyor</label></div>
        </div>
        <div class="ozet" id="ozet"></div>
        <button class="btn primary" id="gonder" style="width:100%;margin-top:16px;padding:10px">Siparişi Gönder</button>
        <p class="muted" style="font-size:12px;margin:10px 0 0">Siparişiniz gönderildikten sonra yönetim tarafından onaylanır. Durumunu "Sipariş Durumu" sayfasından izleyebilirsiniz. Fiyatlara KDV dahil değildir.</p>
      </div></div>
    </div>`;

  const enBuyuk = () => Math.max(MIN(), ...sepet.values());
  const kisi = () => (Number(form.kisi_sayisi) || 0);
  const ekSatirlari = () => ekH.filter((h) => form.ek.includes(h.hizmet_kodu)).map((h) => {
    const adet = h.hesap_tipi === 'Garson' ? garsonSay(kisi()) : h.hesap_tipi === 'Kişi' ? kisi() : 1;
    return { ...h, adet, tutar: adet * h.birim_fiyat };
  });
  const bolge = () => tesl.bolgeler.find((b) => b.il === form.il && b.ilce === form.ilce);

  const ozetCiz = () => {
    const sp = sepetOzet(); const b = bolge(); const ucret = b ? ucretBul(b.mesafe_km) : 0; const ek = ekSatirlari();
    const ekTop = ek.reduce((a, x) => a + x.tutar, 0);
    $('#ozet').innerHTML = `<dl class="dl ozet-dl">
      <dt>Menü tutarı (${nf0.format(sp.adet)} porsiyon)</dt><dd class="mono">${tl(sp.tutar)}</dd>
      <dt>Teslimat ücreti${b ? ` (${b.ilce}, ~${nf0.format(b.mesafe_km)} km)` : ''}</dt><dd class="mono">${tl(ucret)}</dd>
      ${ek.map((x) => `<dt>${esc(x.hizmet_adi)} <span class="muted">(${nf0.format(x.adet)} ${x.hesap_tipi === 'Garson' ? 'garson' : x.hesap_tipi === 'Kişi' ? 'kişi' : 'adet'})</span></dt><dd class="mono">${tl(x.tutar)}</dd>`).join('')}
      <dt class="strong">Genel toplam</dt><dd class="strong mono">${tl(sp.tutar + ucret + ekTop)}</dd></dl>`;
  };
  const bolgeSecenekleri = () => {
    // 50 kisiden az siparis yalnizca Izmir'e gider; cevre iller ancak 50 ve uzeri kisi icin listelenir
    const izinli = kisi() >= tesl.kurallar.il_ici_esik ? ILLER : ['İzmir'];
    if (!izinli.includes(form.il)) { form.il = 'İzmir'; form.ilce = ''; }
    $('#f_il').innerHTML = izinli.map((i) => `<option ${i === form.il ? 'selected' : ''}>${i}</option>`).join('');
    const l = ilceler(form.il);
    if (!l.some((x) => x.ilce === form.ilce)) form.ilce = (l.find((x) => x.ilce === 'Konak') || l[0]).ilce;
    $('#f_ilce').innerHTML = l.map((x) => `<option value="${esc(x.ilce)}" ${x.ilce === form.ilce ? 'selected' : ''}>${esc(x.ilce)} (~${nf0.format(x.mesafe_km)} km)</option>`).join('');
    $('#kisiNot').textContent = kisi() >= tesl.kurallar.il_ici_esik
      ? `${tesl.kurallar.il_ici_esik} ve üzeri kişilik siparişler İzmir'in çevre illerine (Manisa, Aydın, Balıkesir) de teslim edilir.`
      : `${tesl.kurallar.il_ici_esik} kişiden az siparişler yalnızca İzmir il sınırları içine teslim edilir. En az ${MIN()} kişi.`;
  };
  const ekCiz = () => {
    const g = garsonSay(kisi());
    $('#ekhizmet').innerHTML = ekH.map((h) => {
      const bilgi_ = h.hesap_tipi === 'Garson' ? `${tl(h.birim_fiyat)} / garson, ${nf0.format(g)} garson görevlendirilir` : h.hesap_tipi === 'Kişi' ? `${tl(h.birim_fiyat)} / kişi` : tl(h.birim_fiyat);
      return `<label class="ek-satir"><input type="checkbox" data-ek="${h.hizmet_kodu}" ${form.ek.includes(h.hizmet_kodu) ? 'checked' : ''}><span><b>${esc(h.hizmet_adi)}</b><br><span class="muted">${esc(h.aciklama || '')}</span></span><span class="ek-fiyat">${bilgi_}</span></label>`;
    }).join('') + `<p class="muted" style="font-size:12px;margin:10px 0 0">Garson sayısı kişi sayısına göre otomatik atanır (${tesl.kurallar.kisi_basina_garson} kişiye 1 garson).</p>`;
    $('#ekhizmet').querySelectorAll('[data-ek]').forEach((c) => c.onchange = () => {
      form.ek = [...$('#ekhizmet').querySelectorAll('[data-ek]:checked')].map((x) => x.dataset.ek); ozetCiz();
    });
  };
  const sepetCiz = () => {
    if (!sepet.size) { refresh(); return; }
    if (!form.kisiElle) form.kisi_sayisi = enBuyuk();
    $('#f_kisi').value = form.kisi_sayisi;
    let ad = 0;
    $('#sepet').innerHTML = [...sepet].map(([k, a]) => { const y = bilgi(k); ad += a;
      return `<div class="cart-line"><div><div class="strong">${esc(y.yemek_adi)} ${y.vejetaryen ? '<span class="badge veg">Vejetaryen</span>' : ''}${y.aylik ? ' <span class="badge brand">Aylık menü</span>' : ''}</div><div class="muted">${tl(y.satis_fiyati)} / ${y.aylik ? 'kişi' : 'porsiyon'}</div></div>
        <div class="stepper-q"><button type="button" data-eksi="${k}" aria-label="Azalt">-</button><input type="number" min="${MIN()}" value="${a}" data-sa="${k}" aria-label="Adet"><button type="button" data-arti="${k}" aria-label="Artır">+</button><button type="button" class="btn sm danger" data-sk="${k}">Kaldır</button></div>
        <div class="cart-tutar">${tl(a * y.satis_fiyati)}</div></div>`; }).join('') +
      `<p class="muted" style="font-size:12px;margin:10px 0 0">Her kalem için en az ${MIN()} porsiyon sipariş verilir; tekli satış yapılmaz.</p>`;
    const S = $('#sepet');
    const degis = () => { sepetCiz(); sepetGuncelle(); bolgeSecenekleri(); ekCiz(); ozetCiz(); };
    S.querySelectorAll('[data-sa]').forEach((i) => i.onchange = () => { const n = parseInt(i.value, 10); if (n >= MIN()) sepet.set(i.dataset.sa, n); else toast(`Tekli satış yapılmaz: en az ${MIN()} porsiyon`, true); degis(); });
    S.querySelectorAll('[data-arti]').forEach((b) => b.onclick = () => { sepet.set(b.dataset.arti, sepet.get(b.dataset.arti) + 1); degis(); });
    S.querySelectorAll('[data-eksi]').forEach((b) => b.onclick = () => { const n = sepet.get(b.dataset.eksi) - 1; n >= MIN() ? sepet.set(b.dataset.eksi, n) : sepet.delete(b.dataset.eksi); degis(); });
    S.querySelectorAll('[data-sk]').forEach((b) => b.onclick = () => { sepet.delete(b.dataset.sk); degis(); });
  };
  sepetCiz(); bolgeSecenekleri(); ekCiz(); ozetCiz(); sepetGuncelle();

  const oku = () => { form.teslim_tarihi = $('#f_tarih').value; form.teslim_saati = $('#f_saat').value; form.adres_detay = $('#f_adres').value.trim(); form.aciklama = $('#f_not').value; form.diyet_var = $('#f_diyet').checked; };
  ['f_tarih', 'f_saat', 'f_adres', 'f_not', 'f_diyet'].forEach((id) => $('#' + id).addEventListener('change', oku));
  $('#f_kisi').addEventListener('input', () => { form.kisiElle = true; form.kisi_sayisi = $('#f_kisi').value; bolgeSecenekleri(); ekCiz(); ozetCiz(); });
  $('#f_il').addEventListener('change', () => { form.il = $('#f_il').value; form.ilce = ''; bolgeSecenekleri(); ozetCiz(); });
  $('#f_ilce').addEventListener('change', () => { form.ilce = $('#f_ilce').value; ozetCiz(); });
  $('#gonder').onclick = async () => {
    oku();
    if (!sepet.size) return toast('Sepetiniz boş', true);
    if (kisi() < MIN()) { $('#f_kisi').focus(); return toast(`Kişi sayısı en az ${MIN()} olmalıdır`, true); }
    if (form.adres_detay.length < 5) { $('#f_adres').focus(); return toast('Açık adresi yazın (mahalle, sokak, bina ve kapı no)', true); }
    const b = $('#gonder'); b.disabled = true;
    try {
      const r = await P('/siparisler', { teslim_tarihi: form.teslim_tarihi, teslim_saati: form.teslim_saati, kisi_sayisi: kisi(), il: form.il, ilce: form.ilce, adres_detay: form.adres_detay,
        aciklama: form.aciklama, diyet_var: form.diyet_var, ek_hizmetler: form.ek, kalemler: [...sepet].map(([yemek_kodu, porsiyon_adedi]) => ({ yemek_kodu, porsiyon_adedi })) });
      sepet.clear(); form = { teslim_tarihi: '', teslim_saati: '12:00', kisi_sayisi: '', kisiElle: false, il: form.il, ilce: form.ilce, adres_detay: form.adres_detay, aciklama: '', diyet_var: false, ek: [] };
      ben = null; sepetGuncelle();
      toast(`Siparişiniz alındı. Sipariş no: #${r.siparis_id}`); location.hash = '#/siparislerim/' + r.siparis_id;
    } catch (e) { toast(e.message, true); b.disabled = false; }
  };
});

/* ------------------------------- Siparis durumu ------------------------------- */
function adimlar(d) {
  const ad = ['Sipariş alındı', 'Onaylandı', 'Hazırlanıyor', 'Sevkiyat', 'Teslim edildi'];
  const idx = { 'Teklif': 0, 'Stok Bekliyor': 1, 'Onaylandı': 1, 'Üretimde': 2, 'Hazır': 3, 'Sevkiyatta': 3, 'Teslim Edildi': 5, 'Kapatıldı': 5 }[d] ?? 0;
  return `<div class="card"><div class="stepper">${ad.map((a, i) => `<div class="step ${i < idx ? 'done' : i === idx ? 'current' : ''}"><span class="dot">${i < idx ? '&#10003;' : i + 1}</span>${a}</div>`).join('')}</div></div>`;
}
const ACIKLAMA = {
  'Teklif': 'Siparişiniz alındı ve yönetim onayı bekliyor.',
  'Stok Bekliyor': 'Siparişiniz onaylandı. Hazırlık için malzeme temini yapılıyor.',
  'Onaylandı': 'Siparişiniz onaylandı, mutfak hazırlığı planlanıyor.',
  'Üretimde': 'Yemekleriniz şu anda mutfakta hazırlanıyor.',
  'Hazır': 'Yemekleriniz hazırlandı ve paketlendi. Sevkiyat bekleniyor.',
  'Sevkiyatta': 'Siparişiniz yola çıktı, teslimat adresinize ulaştırılıyor.',
  'Teslim Edildi': 'Siparişiniz teslim edildi. Geri bildiriminizi bekliyoruz.',
  'Kapatıldı': 'Siparişiniz teslim edildi ve tamamlandı.',
  'İptal': 'Bu sipariş iptal edildi.',
};

route('siparislerim', 'Sipariş Durumu', async (v, arg) => {
  if (arg) return detay(v, arg);
  const l = await G('/siparisler');
  v.innerHTML = head('Siparişlerim', 'Verdiğiniz siparişlerin güncel durumu', '<a class="btn primary" href="#/siparis-ver">Yeni Sipariş</a>') +
    `<div class="card">${tablo(['No', 'Sipariş tarihi', 'Teslim', '>Porsiyon', '>Tutar', 'Durum'], l.map((o) =>
      `<tr class="click" onclick="location.hash='#/siparislerim/${o.siparis_id}'"><td class="strong">#${o.siparis_id}</td><td>${tarih(o.siparis_tarihi)}</td><td>${tarih(o.teslim_tarihi)} ${saat(o.teslim_saati)}</td><td class="num">${nf0.format(o.toplam_porsiyon)}</td><td class="num">${tl(o.toplam_tutar)}</td><td>${mbadge(o.durum)}</td></tr>`),
      'Henüz sipariş vermediniz')}</div>`;
});

async function detay(v, id) {
  const s = await G('/siparisler/' + id);
  const t = s.teslimat, g = s.geri_bildirim;
  const teslimEdildi = ['Teslim Edildi', 'Kapatıldı'].includes(s.durum);
  const akt = [];
  if (s.durum === 'Teklif') akt.push(`<button class="btn danger" id="iptal">Siparişi İptal Et</button>`);
  if (teslimEdildi && !g) akt.push(`<button class="btn primary" id="gb">Geri Bildirim Ver</button>`);
  v.innerHTML = `<div class="page-head"><div><a href="#/siparislerim">Siparişlerime dön</a><h2 style="margin-top:6px">Sipariş #${s.siparis_id} ${mbadge(s.durum)}</h2></div><div class="btn-row">${akt.join('')}</div></div>
    ${s.durum === 'İptal' ? '' : adimlar(s.durum)}
    <div class="notice ${s.durum === 'İptal' ? 'danger' : teslimEdildi ? 'ok' : 'info'}" style="margin-top:16px">${esc(ACIKLAMA[s.durum] || '')}</div>
    <div class="grid c2">
      <div class="card"><div class="card-head"><h3>Teslimat bilgileri</h3></div><div class="card-body"><dl class="dl">
        <dt>Sipariş tarihi</dt><dd>${tarih(s.siparis_tarihi)}</dd>
        <dt>İstenen teslim</dt><dd>${tarih(s.teslim_tarihi)} ${saat(s.teslim_saati)}</dd>
        <dt>Kişi sayısı</dt><dd>${s.kisi_sayisi ? nf0.format(s.kisi_sayisi) : '-'}</dd>
        <dt>Adres</dt><dd>${esc(s.teslimat_adresi)}</dd>
        ${s.garson_sayisi ? `<dt>Garson</dt><dd>${nf0.format(s.garson_sayisi)} garson görevlendirilecek</dd>` : ''}
        <dt>Diyet menüsü</dt><dd>${s.diyet_var ? 'Var' : 'Yok'}</dd>
        <dt>Not</dt><dd>${esc(s.aciklama || '-')}</dd>
        ${t ? `<dt>Sevkiyat planı</dt><dd>${tarih(t.planlanan_zaman)}</dd>${t.teslim_zamani ? `<dt>Teslim zamanı</dt><dd>${tarih(t.teslim_zamani)}</dd>` : ''}` : ''}</dl></div></div>
      <div class="card"><div class="card-head"><h3>Tutar</h3></div><div class="card-body"><dl class="dl">
        <dt>Toplam porsiyon</dt><dd class="strong mono">${nf0.format(s.toplam_porsiyon)}</dd>
        <dt>Menü tutarı</dt><dd class="mono">${tl(s.toplam_tutar)}</dd>
        <dt>Teslimat ücreti</dt><dd class="mono">${tl(s.teslimat_ucreti)}</dd>
        <dt>Ek hizmetler</dt><dd class="mono">${tl(s.ek_hizmet_tutari)}</dd>
        <dt class="strong">Genel toplam</dt><dd class="strong mono">${tl(s.genel_toplam)}</dd></dl>
        <p class="muted" style="font-size:12px;margin-bottom:0">Fiyatlara KDV dahil değildir.</p></div></div>
    </div>
    <div class="card"><div class="card-head"><h3>Sipariş kalemleri</h3></div>
      ${tablo(['Yemek', '>Porsiyon', '>Birim fiyat', '>Tutar'], s.kalemler.map((k) => `<tr><td class="strong">${esc(k.yemek_adi)}</td><td class="num">${nf0.format(k.porsiyon_adedi)}</td><td class="num">${tl(k.birim_fiyat)}</td><td class="num">${tl(k.tutar)}</td></tr>`))}</div>
    ${s.ek_hizmetler && s.ek_hizmetler.length ? `<div class="card"><div class="card-head"><h3>Ek hizmetler</h3></div>${tablo(['Hizmet', '>Adet', '>Birim fiyat', '>Tutar'], s.ek_hizmetler.map((h) => `<tr><td class="strong">${esc(h.hizmet_adi)}</td><td class="num">${nf0.format(h.adet)}</td><td class="num">${tl(h.birim_fiyat)}</td><td class="num">${tl(h.tutar)}</td></tr>`))}</div>` : ''}
    ${g ? gbKarti(g) : ''}`;
  if ($('#iptal')) $('#iptal').onclick = async () => {
    if (await confirmBox(`Sipariş #${s.siparis_id} iptal edilsin mi?`, 'Siparişi İptal Et', true)) {
      try { await P(`/siparisler/${s.siparis_id}/iptal`); toast('Sipariş iptal edildi'); refresh(); } catch (e) { toast(e.message, true); }
    }
  };
  if ($('#gb')) $('#gb').onclick = () => gbFormu(s.siparis_id);
}

/* -------------------------------- Geri bildirim -------------------------------- */
const gbGovde = (g) => `<div class="card-body">
  <div class="gb-puan"><div>Lezzet ${yildiz(g.lezzet_puani)}</div><div>Teslimat ${yildiz(g.teslimat_puani)}</div><div>Hizmet ${yildiz(g.hizmet_puani)}</div></div>
  <p class="gb-yorum">${g.yorum ? esc(g.yorum) : '<span class="muted">Yorum yazılmadı.</span>'}</p>
  ${g.yanit ? `<div class="notice info"><strong>Yönetim yanıtı</strong> (${tarih(g.yanit_tarihi)})<br>${esc(g.yanit)}</div>` : ''}</div>`;
const gbKarti = (g) => `<div class="card"><div class="card-head"><h3>Geri bildiriminiz</h3><span class="muted">${tarih(g.olusturma)}</span></div>${gbGovde(g)}</div>`;

function gbFormu(siparisId) {
  const satir = (ad, baslik, alt) => `<div class="rate-row"><div><div class="t">${baslik}</div><div class="s">${alt}</div></div>
    <div class="seg">${[1, 2, 3, 4, 5].map((n) => `<input type="radio" name="${ad}" id="${ad}${n}" value="${n}" ${n === 1 ? 'required' : ''}><label for="${ad}${n}">${n}</label>`).join('')}</div></div>`;
  openForm(`Sipariş #${siparisId} için geri bildirim`,
    `<p class="muted" style="margin-top:0">Her başlığı 1 (çok kötü) ile 5 (çok iyi) arasında puanlayın.</p>
     ${satir('lezzet_puani', 'Yemeklerin lezzeti ve kalitesi', 'Tat, sıcaklık, sunum')}
     ${satir('teslimat_puani', 'Teslimat', 'Zamanında ve eksiksiz teslim')}
     ${satir('hizmet_puani', 'Genel hizmet', 'İletişim ve sipariş süreci')}
     <div class="field" style="margin-top:14px"><label>Yorumunuz (isteğe bağlı)</label><textarea name="yorum" rows="4" maxlength="1000" placeholder="Deneyiminizi bizimle paylaşın"></textarea></div>`,
    (o) => P(`/siparisler/${siparisId}/geri-bildirim`, o).then(() => toast('Geri bildiriminiz için teşekkür ederiz')), { submit: 'Gönder' });
}

route('geri-bildirim', 'Geri Bildirim', async (v) => {
  const [siparisler, gbler] = await Promise.all([G('/siparisler'), G('/geri-bildirimler')]);
  const bekleyen = siparisler.filter((o) => ['Teslim Edildi', 'Kapatıldı'].includes(o.durum) && !o.geri_bildirim_var);
  v.innerHTML = head('Geri Bildirim', 'Teslim edilen siparişlerinizi değerlendirin') +
    `<div class="card"><div class="card-head"><h3>Değerlendirme bekleyen siparişler</h3></div>
      ${tablo(['No', 'Teslim', '>Porsiyon', '>Tutar', ''], bekleyen.map((o) => `<tr><td class="strong">#${o.siparis_id}</td><td>${tarih(o.teslim_tarihi)}</td><td class="num">${nf0.format(o.toplam_porsiyon)}</td><td class="num">${tl(o.toplam_tutar)}</td><td><button class="btn sm primary" data-gb="${o.siparis_id}">Değerlendir</button></td></tr>`), 'Değerlendirme bekleyen sipariş yok')}</div>
    <h3 style="margin:24px 0 12px">Geçmiş geri bildirimleriniz</h3>
    ${gbler.length ? gbler.map((g) => `<div class="card" style="margin-bottom:16px"><div class="card-head"><h3><a href="#/siparislerim/${g.siparis_id}">Sipariş #${g.siparis_id}</a></h3><span class="muted">${tarih(g.olusturma)}</span></div>${gbGovde(g)}</div>`).join('') : '<div class="card"><div class="empty">Henüz geri bildirim vermediniz</div></div>'}`;
  v.querySelectorAll('[data-gb]').forEach((b) => b.onclick = () => gbFormu(b.dataset.gb));
});

/* ---------------------------------- Baslat ---------------------------------- */
/* --------------------------------- Hesabim -------------------------------- */
route('hesabim', 'Hesabım', async (v) => {
  ben = null; const m = await benGetir();
  const kurumsal = m.musteri_tipi !== 'Bireysel';
  const uye = m.uyelik_tarihi ? new Date(m.uyelik_tarihi.replace(' ', 'T')).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' }) : '-';
  v.innerHTML = head('Hesabım', 'Hesap bilgilerinizi görüntüleyin ve güncelleyin') + `
    <div class="grid c2w">
      <div class="card"><div class="card-head"><h3>Hesap bilgileri</h3><span class="badge brand">${esc(m.musteri_tipi)}</span></div>
        <form class="card-body" id="hesapForm" novalidate>
          <div class="form-grid">
            <div class="field"><label>Kullanıcı adı</label><input value="${esc(m.kullanici_adi || '')}" disabled><div class="hint">Kullanıcı adı değiştirilemez</div></div>
            <div class="field"><label>Müşteri kodu</label><input value="${esc(m.musteri_kodu)}" disabled><div class="hint">Üyelik: ${esc(uye)}</div></div>
            ${kurumsal ? `<div class="field"><label for="h_firma">Şirket adı</label><input id="h_firma" name="ad_firma" value="${esc(m.ad_firma)}" required></div>` : ''}
            <div class="field"><label for="h_yetkili">${kurumsal ? 'Yetkili kişi' : 'Ad soyad'}</label><input id="h_yetkili" name="yetkili_kisi" value="${esc(m.yetkili_kisi)}" required></div>
            <div class="field"><label for="h_eposta">E-posta</label><input id="h_eposta" name="eposta" type="email" value="${esc(m.eposta || '')}" autocomplete="email" required></div>
            <div class="field"><label for="h_tel">Telefon</label><input id="h_tel" name="telefon" type="tel" value="${esc(m.telefon || '')}" autocomplete="tel" required></div>
            <div class="field full"><label for="h_adres">Kayıtlı teslimat adresi</label><textarea id="h_adres" name="teslimat_adresi" rows="2" maxlength="255">${esc(m.teslimat_adresi || '')}</textarea><div class="hint">Sipariş verirken il ve ilçeyi ayrıca seçersiniz</div></div>
          </div>
          <div class="err-msg" id="hesapHata" hidden></div>
          <div class="btn-row" style="margin-top:16px"><button class="btn primary" type="submit">Değişiklikleri kaydet</button></div>
        </form></div>
      <div class="card"><div class="card-head"><h3>Şifre değiştir</h3></div>
        <form class="card-body" id="sifreForm" novalidate>
          <div class="field"><label for="s_mevcut">Mevcut şifre</label><input id="s_mevcut" type="password" autocomplete="current-password" required></div>
          <div class="field" style="margin-top:12px"><label for="s_yeni">Yeni şifre</label><input id="s_yeni" type="password" autocomplete="new-password" minlength="6" required><div class="hint">En az 6 karakter</div></div>
          <div class="field" style="margin-top:12px"><label for="s_tekrar">Yeni şifre (tekrar)</label><input id="s_tekrar" type="password" autocomplete="new-password" required></div>
          <div class="err-msg" id="sifreHata" hidden></div>
          <div class="btn-row" style="margin-top:16px"><button class="btn" type="submit">Şifreyi güncelle</button></div>
        </form></div>
    </div>`;
  const hata = (id, msg) => { const e = $(id); e.textContent = msg || ''; e.hidden = !msg; };
  $('#hesapForm').onsubmit = async (ev) => {
    ev.preventDefault(); hata('#hesapHata', '');
    const f = Object.fromEntries(new FormData(ev.target));
    try {
      const yeni = await api('PUT', '/portal/ben', f);
      ben = yeni; $('#who').textContent = yeni.yetkili_kisi; $('#firma').textContent = yeni.ad_firma;
      toast('Hesap bilgileriniz güncellendi');
    } catch (e) { hata('#hesapHata', e.message); }
  };
  $('#sifreForm').onsubmit = async (ev) => {
    ev.preventDefault(); hata('#sifreHata', '');
    if ($('#s_yeni').value !== $('#s_tekrar').value) return hata('#sifreHata', 'Yeni şifreler eşleşmiyor');
    try {
      await POST('/portal/sifre', { mevcut: $('#s_mevcut').value, yeni: $('#s_yeni').value });
      ev.target.reset(); toast('Şifreniz değiştirildi');
    } catch (e) { hata('#sifreHata', e.message); }
  };
});

benGetir().then((m) => { $('#who').textContent = m.yetkili_kisi; $('#firma').textContent = m.ad_firma; }).catch(() => {});
window.addEventListener('hashchange', sepetGuncelle);
$('#cikis').onclick = async () => { await POST('/auth/cikis'); location.href = '/'; };
(async () => {
  // Ana sayfada "Bu menüyle sipariş ver" denildiyse seçilen menü sepete eklenir
  try {
    const raw = sessionStorage.getItem('firuz_menu');
    if (raw) {
      sessionStorage.removeItem('firuz_menu');
      const sm = JSON.parse(raw);
      await katalogYukle();
      const m = aylik.menuler.find((x) => x.yemek_kodu === sm.kod);
      if (m) { sepet.set(m.yemek_kodu, m.min_kisi); sepetGuncelle(); setTimeout(() => toast(`"${m.menu_adi}" sepetinize eklendi. Kişi sayısını sepetten değiştirebilirsiniz`), 400); location.hash = '#/sepet'; }
    }
  } catch (e) { /* secim okunamazsa menu sayfasi acilir */ }
  if (!location.hash) location.hash = '#/siparis-ver';
  onHash();
})();
