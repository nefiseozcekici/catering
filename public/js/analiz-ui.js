/* Satis Analizi (BI) ekrani: bilesenler + yonetim paneli rotasi.
 * Hesaplar AnalizHesap modulunde, veri /api/analiz/veri ucunda. Bu dosya yalnizca gosterimden sorumludur. */
(function () {
  const H = window.AnalizHesap;
  const nf1 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
  const para = (v) => nf0.format(Math.round(v)) + ' ₺';
  const kisa = (v) => { const a = Math.abs(v); return (v < 0 ? '-' : '') + (a >= 1e6 ? nf1.format(a / 1e6) + ' Mn' : a >= 1e3 ? nf0.format(a / 1e3) + ' B' : nf0.format(a)); };
  const yuzde = (v) => (v === null || v === undefined || !isFinite(v) ? '-' : (v < 0 ? '−' : '') + '%' + nf1.format(Math.abs(v) * 100));
  const isaretli = (v, ek) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf1.format(Math.abs(v)) + ek;

  // Genel Durum grafik paleti: Deep Space Blue #003049, Flag Red #C1121F, Steel Blue #669BBC, Molten Lava #780000, Papaya Whip #FDF0D5 ve tonlari
  const PALET = ['#003049', '#C1121F', '#669BBC', '#780000', '#2A5D7C', '#E36A6F', '#9DBFD6', '#A6444F', '#0F4663', '#D9A79F'];
  const ARTIS = '#003049', AZALIS = '#C1121F', PAPAYA = '#FDF0D5';

  const IKON = {
    para: '<path d="M3 7h15a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M3 7l12-4v4"/><circle cx="16.5" cy="14" r="1.4"/>',
    siparis: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    yuzde: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.4"/><circle cx="17" cy="17" r="2.4"/>',
    trend: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    musteri: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.5c1.8.8 3 2.6 3 5.5"/>',
    yeni: '<circle cx="10" cy="8" r="3.5"/><path d="M3 20c0-3.6 3-6 7-6s7 2.4 7 6"/><path d="M19 8v6M16 11h6"/>',
    tekrar: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    maliyet: '<path d="M12 2v20"/><path d="M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.6 7 7c0 4.5 10 2.5 10 7.5 0 2.4-2.2 3.8-5 3.8s-5-1.2-5-3.3"/>',
    gider: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14h3"/>',
    kar: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
    gida: '<path d="M4 12h16a0 0 0 0 1 0 0 8 8 0 0 1-16 0z"/><path d="M8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/>',
    net: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  };
  const svg = (ad) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[ad]}</svg>`;

  /* ------------------------------- Bilesenler ------------------------------ */
  /** degisim: oran (0.12 = %12) ya da puan farki; puan=true ise "puan" yazilir. ters=true: dusus iyidir (maliyet vb.) */
  function degisimEtiketi(d, { puan = false, ters = false } = {}) {
    if (d === null || d === undefined || !isFinite(d)) return '<span class="an-chg nt">önceki dönem verisi yok</span>';
    if (Math.abs(d) < 0.0005) return '<span class="an-chg nt">— değişim yok</span>';
    const yukari = d > 0, iyi = ters ? !yukari : yukari;
    return `<span class="an-chg ${iyi ? 'up' : 'down'}"><i>${yukari ? '▲' : '▼'}</i>${isaretli(d * 100, puan ? ' puan' : '%')}</span><span class="an-chg-ek">önceki döneme göre</span>`;
  }
  // Liste satiri: solda etiket ve degisim, sagda deger; ikonsuz, ust serit yok
  const satir = ({ etiket, deger, degisim, puan, ters, alt }) =>
    `<div class="card an-row"><div class="an-row-l"><div class="an-lbl">${esc(etiket)}</div>
      <div class="an-kpi-bot">${degisim === undefined ? (alt ? `<span class="an-chg-ek">${esc(alt)}</span>` : '') : degisimEtiketi(degisim, { puan, ters })}</div></div>
      <div class="an-val">${deger}</div></div>`;
  const kpiKart = satir;
  const miniKpi = satir;
  const grafikKart = (baslik, id, { alt = '', yukseklik = 300, sinif = '', aciklama = '' } = {}) =>
    `<div class="card an-card ${sinif}"><div class="card-head"><h3>${esc(baslik)}</h3>${alt ? `<span class="muted">${esc(alt)}</span>` : ''}</div>
      <div class="card-body"><div class="an-chart" style="height:${yukseklik}px"><canvas id="${id}" role="img" aria-label="${esc(aciklama || baslik)}"></canvas></div><div class="an-bos" id="${id}Bos" hidden>Seçili filtrelerde veri yok</div></div></div>`;

  /* ---------------------------- Chart.js sarmalayicisi ---------------------------- */
  const grafikler = {};
  function stil() {
    const s = getComputedStyle(document.documentElement);
    return { yazi: s.getPropertyValue('--ink-2').trim() || '#4A5163', izgara: s.getPropertyValue('--line').trim() || '#E3E6EC' };
  }
  function ciz(id, cfg, bosMu = false) {
    const cv = document.getElementById(id); if (!cv) return;
    if (grafikler[id]) { grafikler[id].destroy(); delete grafikler[id]; }
    const bos = document.getElementById(id + 'Bos');
    cv.parentElement.style.visibility = bosMu ? 'hidden' : 'visible';
    if (bos) bos.hidden = !bosMu;
    if (bosMu) return;
    const c = stil();
    Chart.defaults.font.family = "'Karla', system-ui, sans-serif"; Chart.defaults.color = c.yazi;
    grafikler[id] = new Chart(cv, { ...cfg, options: { responsive: true, maintainAspectRatio: false, animation: { duration: 350 }, ...cfg.options } });
  }
  const yokEt = () => { Object.keys(grafikler).forEach((k) => { grafikler[k].destroy(); delete grafikler[k]; }); };
  const eksenler = (c, y2) => ({
    x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 14 } },
    y: { beginAtZero: true, grid: { color: c.izgara }, ticks: { callback: (v) => kisa(v) }, border: { display: false } },
    ...(y2 || {}),
  });
  const tooltipPara = { callbacks: { label: (it) => ` ${it.dataset.label}: ${para(it.parsed.y ?? it.parsed.x ?? it.parsed)}` } };

  /* ---------------------------------- Durum ---------------------------------- */
  const durum = { kaynak: 'otomatik', veri: null, f: null, donem: 'aylik', yukleniyor: false };
  const bugun = () => new Date().toISOString().slice(0, 10);

  function varsayilanFiltre() {
    const a = H.hizliAralik('son12ay', bugun());
    return { bas: a.bas, bit: a.bit, kategori: '', tur: '', musteri: '', urun: '', hizli: 'son12ay' };
  }

  /* ----------------------------------- Rota ----------------------------------- */
  route('panel', 'Panel', async (v) => {
    yokEt();
    if (!window.Chart) { v.innerHTML = '<div class="notice danger">Grafik kütüphanesi yüklenemedi (js/vendor/chart.umd.js).</div>'; return; }
    v.innerHTML = head('Genel Durum', 'Satış, kârlılık, stok ve sipariş süreçlerinin özeti') + '<div class="card"><div class="empty">Yükleniyor…</div></div>';
    durum.veri = await GET('/analiz/veri?kaynak=' + durum.kaynak);
    if (!durum.f) { durum.f = varsayilanFiltre(); durum.donem = H.varsayilanDonem(durum.f.bas, durum.f.bit); }
    iskeletCiz(v);
    guncelle();
    opsCiz();
  });

  function seg(ad, secenekler, secili) {
    return `<div class="seg" role="radiogroup">${secenekler.map(([d, t], i) => `<input type="radio" name="${ad}" id="${ad}${i}" value="${d}" ${d === secili ? 'checked' : ''}><label for="${ad}${i}">${t}</label>`).join('')}</div>`;
  }
  const opt = (liste, secili, hepsi) => `<option value="">${hepsi}</option>` + liste.map((x) => { const [d, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(d)}" ${d === secili ? 'selected' : ''}>${esc(t)}</option>`; }).join('');

  function iskeletCiz(v) {
    const d = durum.veri, f = durum.f, sec = H.secenekler(d.satirlar);
    v.innerHTML = head('Genel Durum', 'Satış, kârlılık, stok ve sipariş süreçlerinin özeti') + `
    <form class="card an-filtre" id="anFiltre" onsubmit="return false">
      <div class="an-f-row">
        <div class="an-f"><label>Dönem</label>${seg('donem', [['haftalik', 'Haftalık'], ['aylik', 'Aylık'], ['yillik', 'Yıllık']], durum.donem)}</div>
        <div class="an-f"><label for="fHizli">Hızlı aralık</label><select id="fHizli">
          ${[['son30', 'Son 30 gün'], ['son90', 'Son 90 gün'], ['son6ay', 'Son 6 ay'], ['son12ay', 'Son 12 ay'], ['buyil', 'Bu yıl'], ['gecenyil', 'Geçen yıl'], ['tum', 'Tüm veri']].map(([k, t]) => `<option value="${k}" ${f.hizli === k ? 'selected' : ''}>${t}</option>`).join('')}
          <option value="ozel" ${f.hizli === 'ozel' ? 'selected' : ''}>Özel aralık</option></select></div>
        <div class="an-f"><label for="fBas">Başlangıç</label><input type="date" id="fBas" value="${f.bas}"></div>
        <div class="an-f"><label for="fBit">Bitiş</label><input type="date" id="fBit" value="${f.bit}"></div>
      </div>
      <div class="an-f-row">
        <div class="an-f"><label for="fKat">Menü kategorisi</label><select id="fKat">${opt(sec.kategori, f.kategori, 'Tüm kategoriler')}</select></div>
        <div class="an-f"><label for="fTur">Sipariş türü</label><select id="fTur">${opt(sec.tur, f.tur, 'Tüm türler')}</select></div>
        <div class="an-f an-f-btn"><button type="button" class="btn" id="fTemizle">Filtreleri temizle</button></div>
      </div>
    </form>
    <div id="anIcerik">
      <div class="an-grid k4" id="anKpi"></div>

      <div class="card an-card"><div class="card-head"><h3>Satış gelirleri trendi</h3><span class="muted" id="anTrendAlt"></span></div>
        <div class="card-body"><div class="an-chart" style="height:320px"><canvas id="cTrend" role="img" aria-label="Dönemsel satış geliri çizgi grafiği"></canvas></div><div class="an-bos" id="cTrendBos" hidden>Seçili filtrelerde veri yok</div>
        <div class="an-alt-baslik">Önceki döneme göre değişim <span class="an-lej"><i style="background:${ARTIS}"></i>artış <i style="background:${AZALIS}"></i>azalış</span></div>
        <div class="an-chart" style="height:96px"><canvas id="cDeg" role="img" aria-label="Dönemsel değişim yüzdesi"></canvas></div></div></div>

      <div class="an-grid g2" style="margin-top:16px">
        ${grafikKart('Kategoriye göre satış dağılımı', 'cKat', { alt: 'Gelir payı', yukseklik: 330 })}
        ${grafikKart('Sipariş türüne göre gelir', 'cTur', { alt: 'Kurumsal, organizasyon, tabldot…', yukseklik: 330 })}
      </div>

      <h3 class="an-bolum">Maliyet ve kârlılık</h3>
      <div class="an-grid k4" id="anMaliyet"></div>

      <h3 class="an-bolum">Operasyon</h3>
      <div id="anOps"><div class="card"><div class="empty">Yükleniyor…</div></div></div>
    </div>`;
    baglaOlaylar(v);
  }

  /* --------------------------------- Olaylar --------------------------------- */
  function baglaOlaylar(v) {
    const form = $('#anFiltre');
    const oku = () => {
      const f = durum.f;
      f.bas = $('#fBas').value; f.bit = $('#fBit').value;
      f.kategori = $('#fKat').value; f.tur = $('#fTur').value;
    };
    const ozelYap = () => { durum.f.hizli = 'ozel'; $('#fHizli').value = 'ozel'; };
    $('#fHizli').onchange = (e) => {
      const k = e.target.value; if (k === 'ozel') { durum.f.hizli = 'ozel'; return; }
      const ilk = H.aralik(durum.veri.satirlar).bas || bugun();
      const a = H.hizliAralik(k, bugun(), ilk);
      durum.f.hizli = k; $('#fBas').value = a.bas; $('#fBit').value = a.bit; oku();
      durum.donem = H.varsayilanDonem(a.bas, a.bit); form.querySelector(`input[name=donem][value=${durum.donem}]`).checked = true;
      guncelle();
    };
    const tarihDegisti = () => {
      ozelYap(); oku();
      if (durum.f.bas && durum.f.bit && durum.f.bas > durum.f.bit) { toast('Başlangıç tarihi bitişten sonra olamaz', true); return; }
      if (durum.f.bas && durum.f.bit) { durum.donem = H.varsayilanDonem(durum.f.bas, durum.f.bit); form.querySelector(`input[name=donem][value=${durum.donem}]`).checked = true; }
      guncelle();
    };
    $('#fBas').onchange = tarihDegisti; $('#fBit').onchange = tarihDegisti;
    ['#fKat', '#fTur'].forEach((s) => { $(s).onchange = () => { oku(); guncelle(); }; });
    form.querySelectorAll('input[name=donem]').forEach((r) => { r.onchange = () => { durum.donem = r.value; guncelle(); }; });
    $('#fTemizle').onclick = () => { durum.f = varsayilanFiltre(); durum.donem = H.varsayilanDonem(durum.f.bas, durum.f.bit); iskeletCiz(v); guncelle(); };
  }

  /* ------------------------------- Guncelleme ------------------------------- */
  function guncelle() {
    if (!$('#anKpi')) return;
    const tum = durum.veri.satirlar, f = durum.f;
    const sec = H.filtrele(tum, f);
    const K = H.kpiler(tum, f), o = K.ozet, d = K.degisim || {};
    const c = stil();
    /* KPI kartlari */
    $('#anKpi').innerHTML = [
      kpiKart({ etiket: 'Toplam satış geliri', deger: para(o.gelir), ikon: 'para', renk: PALET[0], degisim: d.gelir }),
      kpiKart({ etiket: 'Toplam sipariş sayısı', deger: nf0.format(o.siparis), ikon: 'siparis', renk: PALET[1], degisim: d.siparis }),
      kpiKart({ etiket: 'Brüt kâr marjı', deger: yuzde(o.brut_marj), ikon: 'yuzde', renk: PALET[2], degisim: d.brut_marj, puan: true }),
      kpiKart({ etiket: 'Satış büyüme oranı', deger: K.buyume === null ? '-' : (K.buyume > 0 ? '+' : '') + yuzde(K.buyume), ikon: 'trend', renk: PALET[3], degisim: d.buyume, puan: true }),
    ].join('');
    const kv = $('#anKpi').querySelectorAll('.an-val')[3];
    if (K.buyume !== null) kv.classList.add(K.buyume >= 0 ? 'pos' : 'neg');

    const bos = sec.length === 0;
    $('#anIcerik').classList.toggle('bos', bos);

    /* Trend */
    const seri = H.zamanSerisi(sec, durum.donem, f.bas || undefined, f.bit || undefined);
    $('#anTrendAlt').textContent = { haftalik: 'Haftalık', aylik: 'Aylık', yillik: 'Yıllık' }[durum.donem] + ' · gelir ve sipariş sayısı';
    ciz('cTrend', {
      data: { labels: seri.map((x) => x.etiket), datasets: [
        { type: 'line', label: 'Satış geliri', data: seri.map((x) => x.gelir), borderColor: PALET[0], backgroundColor: 'rgba(0,48,73,.10)', fill: true, tension: .3, pointRadius: seri.length > 40 ? 0 : 3, pointHoverRadius: 5, borderWidth: 2.5, yAxisID: 'y', order: 1 },
        { type: 'bar', label: 'Sipariş sayısı', data: seri.map((x) => x.siparis), backgroundColor: 'rgba(102,155,188,.40)', borderRadius: 3, yAxisID: 'y2', order: 2 },
      ] },
      options: { interaction: { mode: 'index', intersect: false }, scales: eksenler(c, { y2: { position: 'right', beginAtZero: true, grid: { display: false }, ticks: { precision: 0 }, border: { display: false } } }),
        plugins: { legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: (it) => it.dataset.yAxisID === 'y2' ? ` Sipariş: ${nf0.format(it.parsed.y)}` : ` Gelir: ${para(it.parsed.y)}` } } } },
    }, bos);
    const degisimler = seri.map((x, i) => (i === 0 ? null : (seri[i - 1].gelir ? (x.gelir - seri[i - 1].gelir) / seri[i - 1].gelir * 100 : null)));
    ciz('cDeg', {
      type: 'bar',
      data: { labels: seri.map((x) => x.etiket), datasets: [{ label: 'Değişim', data: degisimler, backgroundColor: degisimler.map((x) => (x === null ? 'transparent' : x >= 0 ? ARTIS : AZALIS)), borderRadius: 2 }] },
      options: { scales: { x: { display: false }, y: { grid: { color: c.izgara }, ticks: { callback: (v) => v + '%', maxTicksLimit: 4 }, border: { display: false } } },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (it) => (it.parsed.y > 0 ? ' ▲ +' : ' ▼ ') + nf1.format(it.parsed.y) + '%' } } } },
    }, bos || seri.length < 2);

    /* Dagilimlar */
    const donut = (id, liste, baslik) => ciz(id, {
      type: 'doughnut',
      data: { labels: liste.map((x) => x.ad), datasets: [{ data: liste.map((x) => x.gelir), backgroundColor: liste.map((_, i) => PALET[i % PALET.length]), borderColor: PAPAYA, borderWidth: 3 }] },
      options: { cutout: '62%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 12 } },
        tooltip: { callbacks: { label: (it) => { const t = liste.reduce((a, x) => a + x.gelir, 0); return ` ${it.label}: ${para(it.parsed)} (%${nf1.format(it.parsed / t * 100)})`; } } } } },
    }, !liste.length);
    donut('cKat', H.grupla(sec, 'kategori'));
    donut('cTur', H.grupla(sec, 'siparis_turu'));

    /* Maliyet ve karlilik */
    $('#anMaliyet').innerHTML = [
      miniKpi({ etiket: 'Toplam satış maliyeti', deger: para(o.maliyet), ikon: 'maliyet', renk: PALET[7], degisim: d.maliyet, ters: true }),
      miniKpi({ etiket: durum.veri.demo ? 'Operasyon giderleri' : 'Operasyon giderleri (tahmini)', deger: para(o.gider), ikon: 'gider', renk: PALET[4], degisim: d.gider, ters: true }),
      miniKpi({ etiket: 'Brüt kâr', deger: para(o.brut_kar), ikon: 'kar', renk: PALET[2], degisim: d.brut_kar }),
      miniKpi({ etiket: 'Net kâr (gider sonrası)', deger: para(o.net_kar), ikon: 'net', renk: PALET[5], degisim: d.net_kar, alt: `Net marj ${yuzde(o.net_marj)}` }),
    ].map((h) => `<div class="card an-card"><div class="card-body">${h}</div></div>`).join('');
  }

  /* --------------------------- Operasyon bolumu (stok, siparis, teslim) --------------------------- */
  const SIRA = ['Teklif', 'Stok Bekliyor', 'Onaylandı', 'Üretimde', 'Hazır', 'Sevkiyatta', 'Teslim Edildi', 'Kapatıldı', 'İptal'];
  const TON = ['#003049', '#1F5673', '#3F7899', '#669BBC', '#8FB5CE', '#B5CEDF', '#D8E5EE', '#EDE6D4'];   // tek renk ailesi: asamalar koyudan aciga
  async function opsCiz() {
    let d; try { d = await GET('/panel'); } catch (e) { const k = $('#anOps'); if (k) k.innerHTML = `<div class="notice danger">${esc(e.message)}</div>`; return; }
    const k = $('#anOps'); if (!k) return;
    const dm = Object.fromEntries(d.durumlar.map((x) => [x.durum, x.adet]));
    const toplam = d.durumlar.reduce((a, x) => a + x.adet, 0) || 1;
    const aktifSira = SIRA.filter((x) => dm[x]);
    const renkOf = (ad, i) => (ad === 'İptal' ? AZALIS : TON[Math.min(i, TON.length - 1)]);
    const gb = d.geri_bildirim;
    k.innerHTML = `
      <div class="card op-serit">
        <a href="#/stok" class="${d.kritik_stok ? 'kr' : ''}"><span>Kritik stoktaki hammadde</span><b>${nf0.format(d.kritik_stok)}</b><small>asgari seviyenin altında</small></a>
        <a href="#/tedarik"><span>Açık tedarik siparişi</span><b>${nf0.format(d.acik_tedarik)}</b><small>teslim bekleniyor</small></a>
        <a href="#/teslimat" class="${d.acik_sorun ? 'kr' : ''}"><span>Çözülmemiş teslimat sorunu</span><b>${nf0.format(d.acik_sorun)}</b><small>takip gerekiyor</small></a>
        <a href="#/geribildirim"><span>Müşteri memnuniyeti</span><b>${gb.ortalama ? nf.format(gb.ortalama) + ' / 5' : '-'}</b><small>${gb.adet} geri bildirim${gb.cevapsiz ? `, ${gb.cevapsiz} yanıt bekliyor` : ''}</small></a>
      </div>
      <div class="an-grid g2" style="margin-top:16px">
        <div class="card an-card"><div class="card-head"><h3>Siparişler hangi aşamada</h3><a href="#/siparisler">Tüm siparişler</a></div><div class="card-body">
          ${aktifSira.length ? `<div class="op-bar" role="img" aria-label="Sipariş durumu dağılımı">${aktifSira.map((x, i) => `<span style="flex:${dm[x]};background:${renkOf(x, i)}" title="${esc(x)}: ${dm[x]}"></span>`).join('')}</div>
          <ul class="op-lej">${aktifSira.map((x, i) => `<li><i style="background:${renkOf(x, i)}"></i><span>${esc(x)}</span><b>${nf0.format(dm[x])}</b></li>`).join('')}</ul>` : '<div class="empty">Henüz sipariş yok</div>'}
        </div></div>
        <div class="card an-card"><div class="card-head"><h3>Kritik stok</h3><a href="#/stok">Hammadde stoku</a></div>
          ${d.kritik_liste.length ? `<ul class="op-stok">${d.kritik_liste.map((h) => { const oran = Math.min(100, h.asgari_stok ? (h.mevcut_miktar / h.asgari_stok) * 100 : 0);
            return `<li><div class="op-stok-ad"><span>${esc(h.hammadde_adi)}</span><b>${nf3.format(h.mevcut_miktar)} <small>/ ${nf3.format(h.asgari_stok)} ${esc(h.birim)}</small></b></div><div class="op-stok-bar"><span style="width:${oran}%"></span></div></li>`; }).join('')}</ul>
          ${d.kritik_stok > d.kritik_liste.length ? `<div class="card-body muted" style="font-size:12px;padding-top:0">En düşük ${d.kritik_liste.length} kalem gösteriliyor, toplam ${d.kritik_stok}.</div>` : ''}` : '<div class="empty">Kritik stokta hammadde yok</div>'}</div>
      </div>
      <div class="card" style="margin-top:16px"><div class="card-head"><h3>Yaklaşan teslimler</h3><a href="#/siparisler">Tüm siparişler</a></div>
        ${tablo(['No', 'Müşteri', 'Teslim', '>Porsiyon', 'Durum'], d.yaklasan.map((o) =>
          `<tr class="click" onclick="location.hash='#/siparisler/${o.siparis_id}'"><td>#${o.siparis_id}</td><td class="strong">${esc(o.ad_firma)}</td><td>${tarih(o.teslim_tarihi)} ${saat(o.teslim_saati)}</td><td class="num">${nf0.format(o.toplam_porsiyon)}</td><td>${badge(o.durum)}</td></tr>`), 'Yaklaşan teslim yok')}
      </div>`;
  }
})();
