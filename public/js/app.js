/* Yonetim paneli (admin) */


async function saglik() {
  const c = $('#conn'); if (!c) return;
  try { await GET('/saglik'); c.className = 'conn ok'; c.lastChild.textContent = 'Veritabanı bağlı'; }
  catch { c.className = 'conn err'; c.lastChild.textContent = 'Bağlantı yok'; }
}

/* ------------------------------- SIPARISLER ------------------------------ */
const DURUMLAR = ['Teklif', 'Stok Bekliyor', 'Onaylandı', 'Üretimde', 'Hazır', 'Sevkiyatta', 'Teslim Edildi', 'Kapatıldı', 'İptal'];
let sipFiltre = { durum: '', q: '' };

route('siparisler', 'Siparişler', async (v, arg) => {
  if (arg) return siparisDetay(v, arg);
  const qs = new URLSearchParams(Object.entries(sipFiltre).filter(([, x]) => x)).toString();
  const liste = await GET('/siparisler' + (qs ? '?' + qs : ''));
  v.innerHTML = head('Siparişler', 'Müşteri siparişlerini oluşturun ve süreci takip edin', '<button class="btn primary" id="yeniSip">Yeni Sipariş</button>') +
    `<div class="toolbar">
      <input id="fq" placeholder="Müşteri adı veya sipariş no" value="${esc(sipFiltre.q)}">
      <select id="fd"><option value="">Tüm durumlar</option>${DURUMLAR.map((d) => `<option ${sipFiltre.durum === d ? 'selected' : ''}>${d}</option>`).join('')}</select>
    </div>
    <div class="card">${tablo(['No', 'Müşteri', 'Tip', 'Teslim', '>Porsiyon', '>Tutar', 'Durum'], liste.map((o) =>
      `<tr class="click" onclick="location.hash='#/siparisler/${o.siparis_id}'"><td>#${o.siparis_id}</td><td class="strong">${esc(o.ad_firma)}${o.diyet_var ? ' <span class="badge muted">Diyet</span>' : ''}</td><td>${esc(o.musteri_tipi)}</td><td>${tarih(o.teslim_tarihi)} ${saat(o.teslim_saati)}</td><td class="num">${nf0.format(o.toplam_porsiyon)}</td><td class="num">${tl(o.toplam_tutar)}</td><td>${badge(o.durum)}</td></tr>`))}</div>`;
  $('#fd').onchange = (e) => { sipFiltre.durum = e.target.value; refresh(); };
  let t; $('#fq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { sipFiltre.q = e.target.value.trim(); refresh().then(() => { const i = $('#fq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }); }, 350); };
  $('#yeniSip').onclick = yeniSiparisFormu;
});

async function yeniSiparisFormu() {
  const [musteriler, yemekler] = await Promise.all([GET('/musteriler'), once('yemekler', '/yemekler')]);
  const kalemler = new Map(); // yemek_kodu -> adet
  const yemekMap = Object.fromEntries(yemekler.map((y) => [y.yemek_kodu, y]));
  const yarin = new Date(Date.now() + 864e5).toISOString().slice(0, 10);

  const cizKalem = () => {
    const tbody = $('#kalemBody');
    if (!kalemler.size) { tbody.innerHTML = '<tr><td colspan="5" class="empty">Henüz yemek eklenmedi</td></tr>'; $('#genel').textContent = tl(0); $('#adetT').textContent = '0'; return; }
    let top = 0, ad = 0;
    tbody.innerHTML = [...kalemler].map(([k, a]) => {
      const y = yemekMap[k]; top += a * y.satis_fiyati; ad += a;
      return `<tr><td>${esc(y.yemek_adi)}<div class="muted">${esc(y.grubu)}</div></td><td class="num">${tl(y.satis_fiyati)}</td>
        <td style="width:110px"><input type="number" min="1" step="1" value="${a}" data-k="${k}" class="adet"></td>
        <td class="num">${tl(a * y.satis_fiyati)}</td><td><button type="button" class="btn sm" data-k="${k}" data-sil>Kaldır</button></td></tr>`;
    }).join('');
    $('#genel').textContent = tl(top); $('#adetT').textContent = nf0.format(ad);
    tbody.querySelectorAll('.adet').forEach((i) => i.onchange = () => { kalemler.set(i.dataset.k, Math.max(1, parseInt(i.value) || 1)); cizKalem(); });
    tbody.querySelectorAll('[data-sil]').forEach((b) => b.onclick = () => { kalemler.delete(b.dataset.k); cizKalem(); });
  };

  openForm('Yeni Sipariş', `
    <div class="form-grid">
      <div class="field full"><label>Müşteri</label><select name="musteri_kodu" required>
        <option value="">Seçiniz</option>${musteriler.map((m) => `<option value="${m.musteri_kodu}">${esc(m.ad_firma)} (${esc(m.musteri_tipi)})</option>`).join('')}</select></div>
      <div class="field"><label>Teslim tarihi</label><input type="date" name="teslim_tarihi" value="${yarin}" required></div>
      <div class="field"><label>Teslim saati</label><input type="time" name="teslim_saati" value="12:00"></div>
      <div class="field full"><label>Teslimat adresi</label><input name="teslimat_adresi" placeholder="Boş bırakılırsa müşterinin kayıtlı adresi kullanılır"></div>
      <div class="field full"><label>Açıklama</label><input name="aciklama" maxlength="250"></div>
      <div class="field full check"><input type="checkbox" name="diyet_var" id="diyet"><label for="diyet" style="margin:0">Diyet menüsü içeriyor (mutfakta ayrı hazırlanır)</label></div>
    </div>
    <h3 style="margin:20px 0 8px">Sipariş kalemleri</h3>
    <div class="picker"><input id="yara" placeholder="Yemek veya menü adıyla ara ve ekle" autocomplete="off"><div class="picker-list" id="yliste" hidden></div></div>
    <div class="table-wrap items-table" style="margin-top:10px"><table><thead><tr><th>Yemek</th><th class="num">Birim fiyat</th><th>Porsiyon</th><th class="num">Tutar</th><th></th></tr></thead><tbody id="kalemBody"></tbody></table></div>
    <div class="total-box"><span>Toplam porsiyon: <strong id="adetT">0</strong></span><span>Genel toplam: <strong id="genel">0,00 TL</strong></span></div>`,
  async (o) => {
    if (!kalemler.size) throw new Error('En az bir yemek ekleyin');
    const r = await POST('/siparisler', { ...o, kalemler: [...kalemler].map(([yemek_kodu, porsiyon_adedi]) => ({ yemek_kodu, porsiyon_adedi })) });
    toast(`Sipariş #${r.siparis_id} oluşturuldu`); location.hash = '#/siparisler/' + r.siparis_id;
  }, { wide: true, submit: 'Siparişi Oluştur', after: () => {
    cizKalem();
    const inp = $('#yara'), list = $('#yliste');
    const goster = () => {
      const q = inp.value.trim().toLocaleLowerCase('tr');
      const bul = yemekler.filter((y) => !q || y.yemek_adi.toLocaleLowerCase('tr').includes(q)).slice(0, 40);
      list.innerHTML = bul.map((y) => `<div data-k="${y.yemek_kodu}"><span>${esc(y.yemek_adi)} <span class="muted">${esc(y.grubu)}</span></span><span class="mono">${tl(y.satis_fiyati)}</span></div>`).join('') || '<div>Sonuç yok</div>';
      list.hidden = false;
    };
    inp.onfocus = goster; inp.oninput = goster;
    list.onmousedown = (e) => { const d = e.target.closest('[data-k]'); if (!d) return; e.preventDefault(); kalemler.set(d.dataset.k, (kalemler.get(d.dataset.k) || 0) + 1); cizKalem(); list.hidden = true; inp.value = ''; };
    inp.onblur = () => { list.hidden = true; };
  } });
}

function adimlar(durum) {
  const idx = { 'Teklif': 0, 'Stok Bekliyor': 1, 'Onaylandı': 2, 'Üretimde': 3, 'Hazır': 4, 'Sevkiyatta': 4, 'Teslim Edildi': 5, 'Kapatıldı': 7 }[durum] ?? 0;
  const ad = ['Sipariş', 'Stok ve Tedarik', 'Üretim Emri', 'Üretim', 'Sevkiyat', 'Teslim', 'Kapanış'];
  return `<div class="card"><div class="stepper">${ad.map((a, i) => `<div class="step ${i < idx ? 'done' : i === idx ? 'current' : ''}"><span class="dot">${i < idx ? '&#10003;' : i + 1}</span>${a}</div>`).join('')}</div></div>`;
}

async function siparisDetay(v, id) {
  const s = await GET('/siparisler/' + id);
  const u = s.uretim, t = s.teslimat;
  const aksiyon = [];
  const A = (act, label, cls = '', extra = '') => `<button class="btn ${cls}" data-act="${act}" data-id="${extra || s.siparis_id}">${label}</button>`;
  if (s.durum === 'Teklif') aksiyon.push(A('onayla', 'Onayla ve Stok Kontrol Et', 'primary'));
  if (s.durum === 'Stok Bekliyor') aksiyon.push(A('tedarik-olustur', 'Eksikler İçin Tedarik Siparişi Ver', 'primary'), A('stok-kontrol', 'Stok Durumunu Yeniden Kontrol Et'));
  if (s.durum === 'Onaylandı') aksiyon.push(u ? A('uretim-baslat', 'Üretimi Başlat', 'primary', u.uretim_id) : A('uretim-emri', 'Üretim Emri Oluştur', 'primary'));
  if (s.durum === 'Üretimde' && u) aksiyon.push(A('uretim-tamamla', 'Üretimi Tamamla ve Paketle', 'primary', u.uretim_id));
  if (s.durum === 'Hazır') aksiyon.push(t ? A('yola-cik', 'Aracı Yola Çıkar', 'primary', t.teslimat_id) : A('teslimat-plani', 'Sevkiyatı Planla', 'primary'));
  if (s.durum === 'Sevkiyatta' && t && t.durum === 'Yolda') aksiyon.push(A('teslim-et', 'Müşteriye Teslim Et', 'primary', t.teslimat_id));
  if (s.durum === 'Teslim Edildi' && t) aksiyon.push(A('teslim-onay', 'Teslim Onayı Al ve Siparişi Kapat', 'primary', t.teslimat_id));
  if (['Teklif', 'Onaylandı', 'Stok Bekliyor'].includes(s.durum)) aksiyon.push(A('iptal', 'Siparişi İptal Et', 'danger'));

  const eksikler = s.ihtiyac.filter((x) => x.stok_yeterli_mi === 'Eksik');
  const ihtiyacGoster = ['Teklif', 'Stok Bekliyor', 'Onaylandı'].includes(s.durum);

  v.innerHTML = `<div class="page-head"><div><a href="#/siparisler">Siparişlere dön</a><h2 style="margin-top:6px">Sipariş #${s.siparis_id} - ${esc(s.ad_firma)} ${badge(s.durum)}</h2></div><div class="btn-row">${aksiyon.join('')}</div></div>
    ${s.durum !== 'İptal' ? adimlar(s.durum) : '<div class="notice danger">Bu sipariş iptal edilmiştir.</div>'}
    <div class="grid c2 mt">
      <div class="card"><div class="card-head"><h3>Sipariş bilgileri</h3></div><div class="card-body"><dl class="dl">
        <dt>Müşteri</dt><dd>${esc(s.ad_firma)} <span class="muted">(${esc(s.musteri_tipi)})</span></dd>
        <dt>Yetkili</dt><dd>${esc(s.yetkili_kisi)} - ${esc(s.telefon)}</dd>
        <dt>Teslim zamanı</dt><dd>${tarih(s.teslim_tarihi)} ${saat(s.teslim_saati)}</dd>
        <dt>Kişi sayısı</dt><dd>${s.kisi_sayisi ? nf0.format(s.kisi_sayisi) : '-'}</dd>
        <dt>Teslimat adresi</dt><dd>${esc(s.teslimat_adresi)}</dd>
        <dt>Teslimat bölgesi</dt><dd>${s.ilce ? `${esc(s.ilce)} / ${esc(s.il)} (~${nf0.format(s.mesafe_km)} km)` : '-'}</dd>
        <dt>Garson</dt><dd>${s.garson_sayisi ? nf0.format(s.garson_sayisi) + ' garson' : 'Yok'}</dd>
        <dt>Diyet menüsü</dt><dd>${s.diyet_var ? 'Var' : 'Yok'}</dd>
        <dt>Açıklama</dt><dd>${esc(s.aciklama || '-')}</dd></dl></div></div>
      <div class="card"><div class="card-head"><h3>Mali özet</h3></div><div class="card-body"><dl class="dl">
        <dt>Toplam porsiyon</dt><dd class="strong mono">${nf0.format(s.toplam_porsiyon)}</dd>
        <dt>Satış tutarı</dt><dd class="strong mono">${tl(s.toplam_tutar)}</dd>
        <dt>Teslimat ücreti</dt><dd class="mono">${tl(s.teslimat_ucreti)}</dd>
        <dt>Ek hizmetler</dt><dd class="mono">${tl(s.ek_hizmet_tutari)}</dd>
        <dt>Hammadde maliyeti</dt><dd class="mono">${tl(s.toplam_maliyet)}</dd>
        <dt>Brüt kâr</dt><dd class="strong mono">${tl(s.toplam_tutar - s.toplam_maliyet)}</dd>
        <dt>Kâr oranı</dt><dd class="mono">%${s.toplam_tutar ? nf.format(((s.toplam_tutar - s.toplam_maliyet) / s.toplam_tutar) * 100) : '0,00'}</dd></dl></div></div>
    </div>
    <div class="card"><div class="card-head"><h3>Sipariş kalemleri</h3></div>
      ${tablo(['Yemek', 'Grup', '>Porsiyon', '>Birim fiyat', '>Tutar'], s.kalemler.map((k) => `<tr><td class="strong">${esc(k.yemek_adi)}</td><td>${esc(k.grubu)}</td><td class="num">${nf0.format(k.porsiyon_adedi)}</td><td class="num">${tl(k.birim_fiyat)}</td><td class="num">${tl(k.tutar)}</td></tr>`))}</div>
    ${ihtiyacGoster ? `<div class="card"><div class="card-head"><h3>Hammadde ihtiyacı ve stok kontrolü</h3>${eksikler.length ? `<span class="badge danger">${eksikler.length} kalemde eksik</span>` : '<span class="badge ok">Stok yeterli</span>'}</div>
      ${tablo(['Hammadde', '>Gerekli', '>Mevcut', '>Eksik', 'Durum'], s.ihtiyac.map((x) => `<tr class="${x.stok_yeterli_mi === 'Eksik' ? 'row-warn' : ''}"><td>${esc(x.hammadde_adi)}</td><td class="num">${nf3.format(x.gerekli_miktar)} ${esc(x.birim)}</td><td class="num">${nf3.format(x.mevcut_miktar)} ${esc(x.birim)}</td><td class="num">${x.eksik_miktar ? nf3.format(x.eksik_miktar) + ' ' + esc(x.birim) : '-'}</td><td>${badge(x.stok_yeterli_mi)}</td></tr>`))}</div>` : ''}
    ${s.tedarik.length ? `<div class="card"><div class="card-head"><h3>Tedarik siparişleri</h3></div>
      ${tablo(['No', 'Tedarikçi', 'Hammadde', '>Miktar', 'Tarih', 'Durum', ''], s.tedarik.map((x) => `<tr><td>#${x.tedarik_id}</td><td>${esc(x.tedarikci_adi)}</td><td>${esc(x.hammadde_adi)}</td><td class="num">${nf3.format(x.miktar)} ${esc(x.birim)}</td><td>${tarih(x.tarih)}</td><td>${badge(x.durum)}</td><td>${x.durum === 'Verildi' ? `<button class="btn sm primary" data-act="mal-kabul" data-id="${x.tedarik_id}">Mal Kabul</button>` : ''}</td></tr>`))}</div>` : ''}
    ${u ? `<div class="card"><div class="card-head"><h3>Mutfak üretim emri</h3>${badge(u.durum)}</div><div class="card-body"><dl class="dl">
      <dt>Diyet menüsü</dt><dd>${u.diyet_ayri ? 'Ayrı hazırlanıyor' : 'Yok'}</dd>
      <dt>Başlama</dt><dd>${tarih(u.baslama_zamani)}</dd><dt>Bitiş</dt><dd>${tarih(u.bitis_zamani)}</dd></dl></div></div>` : ''}
    ${s.geri_bildirim ? `<div class="card"><div class="card-head"><h3>Müşteri geri bildirimi</h3><a href="#/geribildirim">Tümü</a></div><div class="card-body">
      <div class="gb-puan"><div>Lezzet ${yildiz(s.geri_bildirim.lezzet_puani)}</div><div>Teslimat ${yildiz(s.geri_bildirim.teslimat_puani)}</div><div>Hizmet ${yildiz(s.geri_bildirim.hizmet_puani)}</div></div>
      <p class="gb-yorum">${s.geri_bildirim.yorum ? esc(s.geri_bildirim.yorum) : '<span class="muted">Yorum yazılmadı.</span>'}</p></div></div>` : ''}
    ${t ? `<div class="card"><div class="card-head"><h3>Sevkiyat ve teslimat</h3>${badge(t.durum)}</div><div class="card-body"><dl class="dl">
      <dt>Planlanan zaman</dt><dd>${tarih(t.planlanan_zaman)}</dd><dt>Teslim alan</dt><dd>${esc(t.teslim_alan || '-')}</dd><dt>Teslim zamanı</dt><dd>${tarih(t.teslim_zamani)}</dd><dt>Teslim onayı</dt><dd>${t.teslim_onayi ? 'Alındı' : 'Bekleniyor'}</dd></dl></div>
      ${t.sorunlar.length ? `<div class="card-head" style="border-top:1px solid var(--line)"><h3>Sorun kayıtları</h3></div>${tablo(['Kayıt', 'Sorun', 'Çözüm', ''], t.sorunlar.map((x) => `<tr><td>${tarih(x.kayit_zamani)}</td><td>${esc(x.sorun_aciklama)}</td><td>${esc(x.cozum_aciklama || '-')}</td><td>${x.cozuldu ? badge('Yeterli').replace('Yeterli', 'Çözüldü') : `<button class="btn sm primary" data-act="sorun-coz" data-id="${x.sorun_id}">Çözüm Kaydet</button>`}</td></tr>`))}` : ''}</div>` : ''}`;
}

/* --------------------------- Surec islemleri (ortak) --------------------------- */
const sureci = {
  async 'onayla'(id) {
    const r = await POST(`/siparisler/${id}/onayla`);
    toast(r.stok_yeterli ? 'Sipariş onaylandı, stok yeterli' : `Sipariş onaylandı; ${r.eksikler.length} hammaddede stok eksik`, !r.stok_yeterli);
  },
  async 'stok-kontrol'(id) { const r = await POST(`/siparisler/${id}/stok-kontrol`); toast('Sipariş durumu: ' + r.durum); },
  async 'tedarik-olustur'(id) {
    const r = await POST(`/siparisler/${id}/tedarik-olustur`);
    toast(r.olusturulan.length ? `${r.olusturulan.length} tedarik siparişi verildi` : 'Eksikler için açık tedarik siparişi zaten var');
  },
  async 'iptal'(id) { if (await confirmBox(`Sipariş #${id} iptal edilsin mi? Açık tedarik siparişleri de iptal edilir.`, 'Siparişi İptal Et', true)) { await POST(`/siparisler/${id}/iptal`); toast('Sipariş iptal edildi'); } },
  async 'mal-kabul'(id) { const r = await POST(`/tedarik/${id}/teslim-al`); toast('Mal kabul edildi, stok güncellendi' + (r.siparis_durumu === 'Onaylandı' ? '; bağlı sipariş onaylandı durumuna geçti' : '')); },
  async 'tedarik-iptal'(id) { if (await confirmBox('Tedarik siparişi iptal edilsin mi?', 'İptal Et', true)) { await POST(`/tedarik/${id}/iptal`); toast('Tedarik siparişi iptal edildi'); } },
  async 'uretim-baslat'(id) { const r = await POST(`/uretim/${id}/baslat`); toast(`Üretim başladı; ${r.dusulen_kalem} hammadde kalemi stoktan düşüldü`); },
  async 'uretim-tamamla'(id) { await POST(`/uretim/${id}/tamamla`); toast('Üretim tamamlandı, sipariş hazır'); },
  async 'yola-cik'(id) { await POST(`/teslimat/${id}/yola-cik`); toast('Sipariş yola çıktı, müşteriye bilgi e-postası gönderildi'); },
  'uretim-emri'(id) {
    openForm('Üretim Emri Oluştur', `<div class="form-grid">
      <div class="field full check"><input type="checkbox" name="diyet_ayri" id="da"><label for="da" style="margin:0">Diyet menüsü ayrı hazırlansın</label></div>
      </div>`,
    (o) => POST(`/siparisler/${id}/uretim-emri`, o).then(() => toast('Üretim emri oluşturuldu')), { submit: 'Emri Oluştur' });
  },
  'teslimat-plani'(id) {
    const z = new Date(Date.now() + 36e5).toISOString().slice(0, 16);
    openForm('Sevkiyatı Planla', `<div class="form-grid">
      <div class="field full"><label>Planlanan sevkiyat zamanı</label><input type="datetime-local" name="planlanan_zaman" value="${z}" required></div>
      </div>`,
    (o) => POST(`/siparisler/${id}/teslimat-plani`, o).then(() => toast('Sevkiyat planlandı')), { submit: 'Planla' });
  },
  'teslim-et'(id) {
    openForm('Müşteriye Teslim', `<div class="field"><label>Teslimat eksiksiz mi?</label>
      <select name="eksiksiz_s" id="eks"><option value="1">Evet, eksiksiz teslim edildi</option><option value="0">Hayır, sorun var</option></select></div>
      <div class="field" id="alan" style="margin-top:14px"><label>Teslim alan kişi</label><input name="teslim_alan"></div>
      <div class="field" id="sorun" style="margin-top:14px" hidden><label>Sorun açıklaması</label><textarea name="sorun_aciklama" rows="3" placeholder="Örn. 20 porsiyon eksik teslim edildi"></textarea></div>`,
    (o) => POST(`/teslimat/${id}/teslim-et`, { eksiksiz: o.eksiksiz_s === '1', teslim_alan: o.teslim_alan, sorun_aciklama: o.sorun_aciklama })
      .then((r) => toast(r.durum === 'Sorunlu' ? 'Sorun kaydı açıldı' : 'Teslimat tamamlandı')), { submit: 'Kaydet', after: () => {
        $('#eks').onchange = (e) => { const ok = e.target.value === '1'; $('#alan').hidden = !ok; $('#sorun').hidden = ok; };
      } });
  },
  'sorun-coz'(id) {
    openForm('Sorun Çözümü', `<div class="field"><label>Çözüm açıklaması</label><textarea name="cozum_aciklama" rows="3" required placeholder="Örn. Eksik porsiyonlar ikinci araçla gönderildi"></textarea></div>`,
    (o) => POST(`/teslimat/sorun/${id}/coz`, o).then(() => toast('Sorun çözüldü; teslimat tekrar yolda')), { submit: 'Çözümü Kaydet' });
  },
  'teslim-onay'(id) {
    openForm('Teslim Onayı', `<div class="field"><label>Onayı veren kişi</label><input name="teslim_alan" placeholder="Boş bırakılırsa teslim alan kişi kullanılır"></div>`,
    (o) => POST(`/teslimat/${id}/onay`, o).then(() => toast('Teslim onaylandı, sipariş kapatıldı')), { submit: 'Onayla ve Kapat' });
  },
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  e.stopPropagation();
  const f = sureci[b.dataset.act]; if (!f) return;
  b.disabled = true;
  try { await f(b.dataset.id); refresh(); } catch (err) { toast(err.message, true); }
  b.disabled = false;
});

/* ------------------------------- TEDARIK ------------------------------- */
route('tedarik', 'Tedarik', async (v) => {
  const l = await GET('/tedarik');
  v.innerHTML = head('Tedarik Siparişleri', 'Eksik hammaddeler için tedarikçilere verilen siparişler ve mal kabul') +
    `<div class="card">${tablo(['No', 'Tedarikçi', 'Hammadde', '>Miktar', 'Sipariş', 'Tarih', 'Durum', ''], l.map((x) =>
      `<tr><td>#${x.tedarik_id}</td><td>${esc(x.tedarikci_adi)}</td><td class="strong">${esc(x.hammadde_adi)}</td><td class="num">${nf3.format(x.miktar)} ${esc(x.birim)}</td><td>${x.siparis_id ? `<a href="#/siparisler/${x.siparis_id}">#${x.siparis_id}</a>` : '-'}</td><td>${tarih(x.tarih)}</td><td>${badge(x.durum)}</td>
      <td class="btn-row">${x.durum === 'Verildi' ? `<button class="btn sm primary" data-act="mal-kabul" data-id="${x.tedarik_id}">Mal Kabul</button><button class="btn sm" data-act="tedarik-iptal" data-id="${x.tedarik_id}">İptal</button>` : ''}</td></tr>`))}</div>`;
});

/* -------------------------------- URETIM -------------------------------- */
route('uretim', 'Üretim', async (v) => {
  const l = await GET('/uretim');
  v.innerHTML = head('Mutfak Üretim Emirleri', 'İş dağıtımı, hazırlık ve paketleme takibi') +
    `<div class="card">${tablo(['Emir', 'Sipariş', 'Müşteri', 'Teslim', '>Porsiyon', 'Durum', ''], l.map((x) =>
      `<tr><td>#${x.uretim_id}</td><td><a href="#/siparisler/${x.siparis_id}">#${x.siparis_id}</a></td><td class="strong">${esc(x.ad_firma)}${x.diyet_ayri ? ' <span class="badge muted">Diyet ayrı</span>' : ''}</td><td>${tarih(x.teslim_tarihi)} ${saat(x.teslim_saati)}</td><td class="num">${nf0.format(x.toplam_porsiyon)}</td><td>${badge(x.durum)}</td>
      <td>${x.durum === 'Planlandı' ? `<button class="btn sm primary" data-act="uretim-baslat" data-id="${x.uretim_id}">Başlat</button>` : x.durum === 'Hazırlanıyor' ? `<button class="btn sm primary" data-act="uretim-tamamla" data-id="${x.uretim_id}">Tamamla</button>` : ''}</td></tr>`), 'Üretim emri yok')}</div>`;
});

/* ------------------------------- TESLIMAT ------------------------------- */
route('teslimat', 'Teslimat', async (v) => {
  const l = await GET('/teslimat');
  v.innerHTML = head('Sevkiyat ve Teslimat', 'Planlama, teslim, sorun kaydı ve teslim onayı') +
    `<div class="card">${tablo(['No', 'Sipariş', 'Müşteri', 'Planlanan', 'Durum', ''], l.map((x) => {
      let btn = '';
      if (x.durum === 'Planlandı') btn = `<button class="btn sm primary" data-act="yola-cik" data-id="${x.teslimat_id}">Yola Çıkar</button>`;
      else if (x.durum === 'Yolda') btn = `<button class="btn sm primary" data-act="teslim-et" data-id="${x.teslimat_id}">Teslim Et</button>`;
      else if (x.durum === 'Teslim Edildi' && !x.teslim_onayi) btn = `<button class="btn sm primary" data-act="teslim-onay" data-id="${x.teslimat_id}">Onay Al</button>`;
      return `<tr><td>#${x.teslimat_id}</td><td><a href="#/siparisler/${x.siparis_id}">#${x.siparis_id}</a></td><td class="strong">${esc(x.ad_firma)}<div class="muted">${esc(x.teslimat_adresi)}</div></td><td>${tarih(x.planlanan_zaman)}</td><td>${badge(x.durum)}${x.acik_sorun ? ` <span class="badge danger">${x.acik_sorun} açık sorun</span>` : ''}</td><td>${btn}</td></tr>`;
    }), 'Teslimat kaydı yok')}</div>`;
});

/* ------------------------------- MUSTERILER ------------------------------- */
let musFiltre = '';
route('musteriler', 'Müşteriler', async (v) => {
  const l = await GET('/musteriler' + (musFiltre ? '?q=' + encodeURIComponent(musFiltre) : ''));
  v.innerHTML = head('Müşteriler', 'Kurumsal ve bireysel müşteri kayıtları', '<button class="btn primary" id="yeniM">Yeni Müşteri</button>') +
    `<div class="toolbar"><input id="mq" placeholder="Ad, yetkili veya kod ara" value="${esc(musFiltre)}"></div>
    <div class="card">${tablo(['Kod', 'Ad / Firma', 'Tip', 'Yetkili', 'Telefon', 'E-posta', 'Teslimat adresi', '>Sipariş', ''], l.map((m) =>
      `<tr><td>${m.musteri_kodu}</td><td class="strong">${esc(m.ad_firma)}</td><td><span class="badge muted">${esc(m.musteri_tipi)}</span></td><td>${esc(m.yetkili_kisi)}</td><td>${esc(m.telefon)}</td><td>${esc(m.eposta || '-')}</td><td>${esc(m.teslimat_adresi)}</td><td class="num">${m.siparis_sayisi}</td>
      <td class="btn-row"><button class="btn sm" data-mduz="${m.musteri_kodu}">Düzenle</button><button class="btn sm danger" data-msil="${m.musteri_kodu}">Sil</button></td></tr>`))}</div>`;
  let t; $('#mq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { musFiltre = e.target.value.trim(); refresh().then(() => { const i = $('#mq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }); }, 350); };
  const form = (m = {}) => `<div class="form-grid">
    <div class="field full"><label>Ad / Firma adı</label><input name="ad_firma" required value="${esc(m.ad_firma)}"></div>
    <div class="field"><label>Müşteri tipi</label><select name="musteri_tipi">${['Kurumsal', 'Okul', 'Hastane', 'Otel', 'Huzurevi', 'Yurt', 'Bireysel', 'Diğer'].map((x) => `<option ${m.musteri_tipi === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label>Yetkili kişi</label><input name="yetkili_kisi" required value="${esc(m.yetkili_kisi)}"></div>
    <div class="field"><label>Telefon</label><input name="telefon" required value="${esc(m.telefon)}"></div>
    <div class="field"><label>E-posta (sipariş bildirimleri için)</label><input name="eposta" type="email" value="${esc(m.eposta)}"></div>
    <div class="field full"><label>Teslimat adresi</label><input name="teslimat_adresi" required value="${esc(m.teslimat_adresi)}"></div></div>`;
  $('#yeniM').onclick = () => openForm('Yeni Müşteri', form(), (o) => api('POST', '/musteriler', o).then(() => toast('Müşteri eklendi')));
  v.querySelectorAll('[data-mduz]').forEach((b) => b.onclick = () => { const m = l.find((x) => x.musteri_kodu === b.dataset.mduz); openForm('Müşteriyi Düzenle', form(m), (o) => api('PUT', '/musteriler/' + m.musteri_kodu, o).then(() => toast('Müşteri güncellendi'))); });
  v.querySelectorAll('[data-msil]').forEach((b) => b.onclick = async () => { if (await confirmBox('Müşteri kaydı silinsin mi?', 'Sil', true)) { try { await api('DELETE', '/musteriler/' + b.dataset.msil); toast('Müşteri silindi'); refresh(); } catch (e) { toast(e.message, true); } } });
});

/* --------------------------------- YEMEKLER --------------------------------- */
let yemFiltre = { q: '', grup: '', vejetaryen: '' };
route('yemekler', 'Menü ve Yemekler', async (v) => {
  const [gruplar, l] = await Promise.all([GET('/yemek-gruplari'), GET('/yemekler?' + new URLSearchParams(Object.entries(yemFiltre).filter(([, x]) => x)))]);
  v.innerHTML = head('Menü ve Yemekler', 'Porsiyon maliyeti reçetedeki hammaddelerden otomatik hesaplanır') +
    `<div class="toolbar"><input id="yq" placeholder="Yemek ara" value="${esc(yemFiltre.q)}">
      <select id="yg"><option value="">Tüm gruplar</option>${gruplar.map((g) => `<option value="${esc(g.grubu)}" ${yemFiltre.grup === g.grubu ? 'selected' : ''}>${esc(g.grubu)} (${g.adet})</option>`).join('')}</select>
      <label class="chk"><input type="checkbox" id="yv" ${yemFiltre.vejetaryen ? 'checked' : ''}> Yalnızca vejetaryen</label></div>
    <div class="card">${tablo(['Kod', 'Yemek', 'Grup', '>Maliyet', '>Satış fiyatı', '>Kâr', 'Maliyet kaynağı'], l.map((y) =>
      `<tr class="click" data-y="${y.yemek_kodu}"><td>${y.yemek_kodu}</td><td class="strong">${esc(y.yemek_adi)}${y.vejetaryen ? ' <span class="badge veg">Vejetaryen</span>' : ''}</td><td>${esc(y.grubu)}</td><td class="num">${y.birim_maliyet == null ? '-' : tl(y.birim_maliyet)}</td><td class="num">${tl(y.satis_fiyati)}</td><td class="num">${y.birim_maliyet == null ? '-' : tl(y.birim_kar)}</td><td><span class="badge muted">${esc(y.maliyet_kaynagi)}</span></td></tr>`))}</div>`;
  $('#yg').onchange = (e) => { yemFiltre.grup = e.target.value; refresh(); };
  $('#yv').onchange = (e) => { yemFiltre.vejetaryen = e.target.checked ? '1' : ''; refresh(); };
  let t; $('#yq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { yemFiltre.q = e.target.value.trim(); refresh().then(() => { const i = $('#yq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }); }, 350); };
  v.querySelectorAll('tr[data-y]').forEach((tr) => tr.onclick = async () => {
    const y = await GET('/yemekler/' + tr.dataset.y);
    modal.open(y.yemek_adi, `<dl class="dl" style="margin-bottom:16px"><dt>Kod / Grup</dt><dd>${y.yemek_kodu} / ${esc(y.grubu)}</dd><dt>Porsiyon maliyeti</dt><dd class="strong">${y.birim_maliyet == null ? '-' : tl(y.birim_maliyet)}</dd>
      <dt>Satış fiyatı</dt><dd class="strong">${tl(y.satis_fiyati)} <button class="btn sm" id="fiyatD" style="margin-left:10px">Fiyatı Değiştir</button></dd></dl>
      ${y.recete.length ? '<h3 style="margin-bottom:6px">Reçete (1 porsiyon)</h3>' + tablo(['Hammadde', '>Miktar', '>Birim fiyat', '>Maliyet'], y.recete.map((r) => `<tr><td>${esc(r.hammadde_adi)}</td><td class="num">${nf3.format(r.miktar)} ${esc(r.birim)}</td><td class="num">${tl(r.alis_fiyati)}</td><td class="num">${nf.format(r.satir_maliyet)} TL</td></tr>`)) : ''}
      ${y.menu_icerik.length ? '<h3 style="margin:6px 0">Menü içeriği</h3>' + tablo(['Yemek', '>Porsiyon'], y.menu_icerik.map((m) => `<tr><td>${esc(m.yemek_adi)}</td><td class="num">${m.porsiyon_adedi}</td></tr>`)) : ''}
      ${!y.recete.length && !y.menu_icerik.length ? '<div class="empty">Bu kalem için reçete tanımlı değil</div>' : ''}`, true);
    $('#fiyatD').onclick = () => openForm('Satış Fiyatı', `<div class="field"><label>Yeni satış fiyatı (TL)</label><input type="number" step="0.5" min="0" name="satis_fiyati" value="${y.satis_fiyati}" required></div>`,
      (o) => api('PATCH', '/yemekler/' + y.yemek_kodu, { satis_fiyati: o.satis_fiyati }).then(() => { delete cache.yemekler; toast('Fiyat güncellendi'); }));
  });
});


/* ------------------------------- AYLIK MENULER ------------------------------- */
let menuYF = { kat: 0 };
route('menuler', 'Aylık Menüler', async (v) => {
  const d = await GET('/menuler');
  const liste = d.menuler.filter((m) => !menuYF.kat || m.kategori_id === menuYF.kat);
  const donemAd = (x) => (x ? x.split('-').reverse().join('.') : 'Her ay');
  v.innerHTML = head('Aylık Menüler', 'Müşterilerin gördüğü menü kartlarını buradan ekleyin, düzenleyin ve yayından kaldırın', '<button class="btn primary" id="yeniMenu">Yeni Menü</button>') +
    `<div class="toolbar"><select id="mkat"><option value="0">Tüm kategoriler (${d.menuler.length})</option>${d.kategoriler.map((k) => `<option value="${k.kategori_id}" ${menuYF.kat === k.kategori_id ? 'selected' : ''}>${esc(k.kategori_adi)} (${d.menuler.filter((m) => m.kategori_id === k.kategori_id).length})</option>`).join('')}</select></div>
    <div class="card">${tablo(['Menü', 'Kategori', 'Dönem', '>Çeşit', '>Kişi başı fiyat', 'Durum', ''], liste.map((m) =>
      `<tr><td class="strong">${esc(m.menu_adi)}${m.vejetaryen ? ' <span class="badge veg">Vejetaryen</span>' : ''}<div class="muted">${esc(m.yemekler.map((y) => y.ad).slice(0, 4).join(', '))}${m.yemekler.length > 4 ? '...' : ''}</div></td><td>${esc(m.kategori_adi)}</td><td>${esc(donemAd(m.donem))}</td><td class="num">${m.yemekler.length}</td><td class="num">${tl(m.fiyat)}</td><td>${m.aktif ? '<span class="badge ok">Yayında</span>' : '<span class="badge muted">Pasif</span>'}</td>
      <td class="num"><button class="btn sm" data-md="${m.menu_id}">Düzenle</button> <button class="btn sm" data-mt="${m.menu_id}">${m.aktif ? 'Yayından kaldır' : 'Yayınla'}</button> <button class="btn sm danger" data-ms="${m.menu_id}">Sil</button></td></tr>`), 'Bu kategoride menü yok')}</div>`;
  $('#mkat').onchange = (e) => { menuYF.kat = Number(e.target.value); refresh(); };
  $('#yeniMenu').onclick = () => menuFormu(d, null);
  v.querySelectorAll('[data-md]').forEach((b) => b.onclick = () => menuFormu(d, d.menuler.find((m) => m.menu_id === Number(b.dataset.md))));
  v.querySelectorAll('[data-mt]').forEach((b) => b.onclick = async () => {
    const m = d.menuler.find((x) => x.menu_id === Number(b.dataset.mt));
    try { await api('PATCH', `/menuler/${m.menu_id}/aktif`, { aktif: !m.aktif }); toast(m.aktif ? 'Menü yayından kaldırıldı' : 'Menü yayınlandı'); refresh(); } catch (e) { toast(e.message, true); }
  });
  v.querySelectorAll('[data-ms]').forEach((b) => b.onclick = async () => {
    const m = d.menuler.find((x) => x.menu_id === Number(b.dataset.ms));
    if (!(await confirmBox(`"${m.menu_adi}" menüsü silinsin mi?`, 'Sil', true))) return;
    try { await api('DELETE', '/menuler/' + m.menu_id); toast('Menü silindi'); refresh(); } catch (e) { toast(e.message, true); }
  });
});

/* Menu ekleme / duzenleme: yemekler listeden aranip secilir; malzemeler yemeklerin recetesinden gelir */
async function menuFormu(d, m) {
  const yemekler = (await once('yemekler', '/yemekler')).filter((y) => y.grubu !== 'AYLIK MENÜ' && y.grubu !== 'TABLDOT');
  const sec = new Set(m ? m.yemekler.map((y) => y.yemek_kodu) : []);
  const byKod = Object.fromEntries(yemekler.map((y) => [y.yemek_kodu, y]));
  const bugun = new Date().toISOString().slice(0, 7);
  modal.open(m ? 'Menüyü Düzenle' : 'Yeni Aylık Menü', `<form id="mform">
    <div class="form-grid">
      <div class="field"><label>Kategori</label><select name="kategori_id">${d.kategoriler.map((k) => `<option value="${k.kategori_id}" ${m && m.kategori_id === k.kategori_id ? 'selected' : ''}>${esc(k.kategori_adi)}</option>`).join('')}</select></div>
      <div class="field"><label>Menü adı</label><input name="menu_adi" required maxlength="100" value="${esc(m ? m.menu_adi : '')}" placeholder="Örn. Klasik Tabldot Menü"></div>
      <div class="field full"><label>Açıklama</label><textarea name="aciklama" rows="2" maxlength="500" placeholder="Kartın ön yüzünde görünen kısa açıklama">${esc(m ? m.aciklama || '' : '')}</textarea></div>
      <div class="field"><label>Kişi başı fiyat (TL)</label><input type="number" name="fiyat" step="0.5" min="1" required value="${m ? m.fiyat : ''}"><div class="hint" id="oneri"></div></div>
      <div class="field"><label>Geçerli olduğu ay</label><div class="donem-satir"><label class="chk"><input type="checkbox" id="herAy" ${!m || !m.donem ? 'checked' : ''}> Her ay</label><input type="month" id="donem" min="${bugun}" value="${m && m.donem ? m.donem : bugun}"></div></div>
      <div class="field full check"><input type="checkbox" name="aktif" id="aktifC" ${!m || m.aktif ? 'checked' : ''}><label for="aktifC" style="margin:0">Yayında (müşteriler görür)</label></div>
    </div>
    <h3 style="margin:14px 0 6px">Menü içeriği <span class="muted" id="secSay"></span></h3>
    <div class="ysec">
      <div class="ysec-l"><input id="pq" type="search" placeholder="Yemek ara (çorba, tavuk, baklava...)" autocomplete="off"><div class="ysec-list" id="plist"></div></div>
      <div class="ysec-r"><div class="muted" style="margin-bottom:6px">Seçilen yemekler</div><div id="psec"></div></div>
    </div>
    <div class="form-actions"><button type="button" class="btn" id="mcancel">Vazgeç</button><button type="submit" class="btn primary">${m ? 'Kaydet' : 'Menüyü Ekle'}</button></div></form>`, true);
  $('#mcancel').onclick = modal.close;
  const herAy = $('#herAy'), donem = $('#donem');
  const donemDurum = () => { donem.disabled = herAy.checked; };
  herAy.onchange = donemDurum; donemDurum();
  const oneri = () => { const t = [...sec].reduce((a, k) => a + (byKod[k] ? byKod[k].satis_fiyati : 0), 0); $('#oneri').textContent = sec.size ? `Seçilen yemeklerin toplamı: ${tl(t)}` : ''; };
  const ciz = () => {
    const q = $('#pq').value.trim().toLocaleLowerCase('tr');
    const l = yemekler.filter((y) => !q || y.yemek_adi.toLocaleLowerCase('tr').includes(q) || y.grubu.toLocaleLowerCase('tr').includes(q)).slice(0, 80);
    $('#plist').innerHTML = l.map((y) => `<label class="ysec-item"><input type="checkbox" data-y="${y.yemek_kodu}" ${sec.has(y.yemek_kodu) ? 'checked' : ''}><span>${esc(y.yemek_adi)}${y.vejetaryen ? ' <span class="badge veg">V</span>' : ''}<small>${esc(y.grubu)}</small></span><span class="muted">${tl(y.satis_fiyati)}</span></label>`).join('') || '<div class="empty">Yemek bulunamadı</div>';
    $('#plist').querySelectorAll('[data-y]').forEach((c) => c.onchange = () => { c.checked ? sec.add(c.dataset.y) : sec.delete(c.dataset.y); secCiz(); });
  };
  const secCiz = () => {
    $('#secSay').textContent = `(${sec.size} yemek)`;
    $('#psec').innerHTML = [...sec].map((k) => `<span class="pchip">${esc(byKod[k] ? byKod[k].yemek_adi : k)}<button type="button" data-x="${k}" aria-label="Çıkar">&times;</button></span>`).join('') || '<span class="muted">Henüz yemek seçilmedi</span>';
    $('#psec').querySelectorAll('[data-x]').forEach((b) => b.onclick = () => { sec.delete(b.dataset.x); secCiz(); ciz(); });
    oneri();
  };
  $('#pq').oninput = ciz; ciz(); secCiz();
  $('#mform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target); const o = Object.fromEntries(fd.entries());
    o.aktif = $('#aktifC').checked; o.donem = herAy.checked ? null : donem.value; o.yemekler = [...sec];
    const btn = $('#mform button[type=submit]'); btn.disabled = true;
    try { m ? await api('PUT', '/menuler/' + m.menu_id, o) : await api('POST', '/menuler', o); modal.close(); toast(m ? 'Menü güncellendi' : 'Menü eklendi'); delete cache.yemekler; refresh(); }
    catch (err) { toast(err.message, true); btn.disabled = false; }
  });
}

/* ---------------------------------- STOK ---------------------------------- */
let stokF = { q: '', grup: '', kritik: '' };
route('stok', 'Hammadde Stoku', async (v) => {
  const [gruplar, l] = await Promise.all([GET('/hammadde-gruplari'), GET('/hammaddeler?' + new URLSearchParams(Object.entries(stokF).filter(([, x]) => x)))]);
  v.innerHTML = head('Hammadde Stoku', 'Mevcut miktar, asgari stok ve tedarikçi bilgisi') +
    `<div class="toolbar"><input id="sq" placeholder="Hammadde ara" value="${esc(stokF.q)}">
      <select id="sg"><option value="">Tüm gruplar</option>${gruplar.map((g) => `<option value="${esc(g.grubu)}" ${stokF.grup === g.grubu ? 'selected' : ''}>${esc(g.grubu)} (${g.adet})</option>`).join('')}</select>
      <select id="sk"><option value="">Tüm stoklar</option><option value="1" ${stokF.kritik ? 'selected' : ''}>Yalnızca kritik</option></select></div>
    <div class="card">${tablo(['Kod', 'Hammadde', 'Grup', '>Mevcut', '>Asgari', '>Alış fiyatı', 'Tedarikçi', 'Durum', ''], l.map((h) =>
      `<tr class="${h.stok_durumu === 'KRİTİK' ? 'row-crit' : ''}"><td>${h.hammadde_kodu}</td><td class="strong">${esc(h.hammadde_adi)}</td><td>${esc(h.grubu)}</td><td class="num">${nf3.format(h.mevcut_miktar)} ${esc(h.birim)}</td><td class="num">${nf3.format(h.asgari_stok)}</td><td class="num">${tl(h.alis_fiyati)}</td><td>${esc(h.tedarikci_adi || '-')}</td><td>${badge(h.stok_durumu)}</td><td><button class="btn sm" data-h="${h.hammadde_kodu}">Düzenle</button></td></tr>`))}</div>`;
  $('#sg').onchange = (e) => { stokF.grup = e.target.value; refresh(); };
  $('#sk').onchange = (e) => { stokF.kritik = e.target.value; refresh(); };
  let t; $('#sq').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { stokF.q = e.target.value.trim(); refresh().then(() => { const i = $('#sq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }); }, 350); };
  v.querySelectorAll('[data-h]').forEach((b) => b.onclick = () => {
    const h = l.find((x) => x.hammadde_kodu === b.dataset.h);
    openForm(h.hammadde_adi, `<div class="form-grid">
      <div class="field"><label>Mevcut miktar (${esc(h.birim)})</label><input type="number" step="0.01" min="0" name="mevcut_miktar" value="${h.mevcut_miktar}" required></div>
      <div class="field"><label>Asgari stok (${esc(h.birim)})</label><input type="number" step="0.01" min="0" name="asgari_stok" value="${h.asgari_stok}" required></div>
      <div class="field"><label>Alış fiyatı (TL)</label><input type="number" step="0.01" min="0" name="alis_fiyati" value="${h.alis_fiyati}" required></div></div>
      <p class="muted" style="margin-top:12px">Alış fiyatı değiştiğinde ilgili yemeklerin maliyeti otomatik güncellenir.</p>`,
    (o) => api('PATCH', '/hammaddeler/' + h.hammadde_kodu, o).then(() => { delete cache.yemekler; toast('Stok kaydı güncellendi'); }));
  });
});

/* ----------------------------- GERI BILDIRIMLER ----------------------------- */
const yildiz = (n) => `<span class="rating" title="${n} / 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= Math.round(n) ? 'on' : ''}"></i>`).join('')}</span>`;
let gbFiltre = '';
route('geribildirim', 'Memnuniyet', async (v) => {
  const d = await GET('/geri-bildirimler' + (gbFiltre ? '?cevapsiz=1' : ''));
  const o = d.ozet;
  v.innerHTML = head('Müşteri Memnuniyeti', 'Teslimden sonra müşterilere e-postayla gönderilen memnuniyet formunun sonuçları') +
    `<div class="grid c4">
      ${kpi('Genel memnuniyet', o.genel ? nf.format(o.genel) + ' / 5' : '-', o.adet + ' geri bildirim')}
      ${kpi('Lezzet', o.lezzet ? nf.format(o.lezzet) : '-', 'Ortalama puan')}
      ${kpi('Teslimat', o.teslimat ? nf.format(o.teslimat) : '-', 'Ortalama puan')}
      ${kpi('Yanıt bekleyen', nf0.format(o.cevapsiz), 'Henüz yanıtlanmamış', o.cevapsiz ? 'warn' : '')}
    </div>
    <div class="toolbar" style="margin-top:16px"><select id="gf"><option value="">Tüm geri bildirimler</option><option value="1" ${gbFiltre ? 'selected' : ''}>Yalnızca yanıt bekleyenler</option></select></div>
    ${d.liste.length ? d.liste.map((g) => `<div class="card gb">
      <div class="card-head"><div><span class="strong">${esc(g.ad_firma)}</span> <span class="muted">(${esc(g.musteri_tipi)})</span> - <a href="#/siparisler/${g.siparis_id}">Sipariş #${g.siparis_id}</a></div><div class="muted">${tarih(g.olusturma)}</div></div>
      <div class="card-body">
        <div class="gb-puan"><div>Lezzet ${yildiz(g.lezzet_puani)}</div><div>Teslimat ${yildiz(g.teslimat_puani)}</div><div>Hizmet ${yildiz(g.hizmet_puani)}</div><div class="strong">Ortalama ${nf.format(g.ortalama)}</div></div>
        <p class="gb-yorum">${g.yorum ? esc(g.yorum) : '<span class="muted">Müşteri yorum yazmadı.</span>'}</p>
        ${g.yanit ? `<div class="notice ok"><strong>Yanıtınız</strong> (${tarih(g.yanit_tarihi)})<br>${esc(g.yanit)}</div>`
                  : `<button class="btn sm primary" data-yanit="${g.geri_bildirim_id}">Yanıtla</button>`}
      </div></div>`).join('') : '<div class="card"><div class="empty">Henüz geri bildirim yok</div></div>'}`;
  $('#gf').onchange = (e) => { gbFiltre = e.target.value; refresh(); };
  v.querySelectorAll('[data-yanit]').forEach((b) => b.onclick = () => openForm('Geri Bildirimi Yanıtla',
    `<div class="field"><label>Yanıt (müşteri portalında görünür)</label><textarea name="yanit" rows="4" maxlength="1000" required></textarea></div>`,
    (x) => POST('/geri-bildirimler/' + b.dataset.yanit + '/yanit', x).then(() => toast('Yanıt kaydedildi')), { submit: 'Yanıtı Gönder' }));
});

/* ------------------------------- E-POSTA KAYITLARI ------------------------------- */
route('eposta', 'E-posta Kayıtları', async (v) => {
  const d = await GET('/eposta-kayitlari');
  const sayi = (t) => (d.ozet.find((o) => o.durum === t) || { adet: 0 }).adet;
  const renk = { 'Gönderildi': 'ok', 'Hata': 'danger', 'Gönderilmedi': 'warn' };
  v.innerHTML = head('E-posta Kayıtları', 'Yöneticiye ve müşterilere giden sipariş bildirimleri') +
    (d.smtp_ayarli ? '' : '<div class="notice warn" style="margin-bottom:16px">E-posta sunucusu ayarlı değil. Bildirimler şu an gönderilmeden kayda alınıyor. <span class="mono">.env</span> dosyasında SMTP_HOST, SMTP_USER ve SMTP_PASS değerlerini tanımlayın.</div>') +
    (d.test_alicisi ? `<div class="notice info" style="margin-bottom:16px">Test modu açık: müşteri e-postalarının tamamı <strong>${esc(d.test_alicisi)}</strong> adresine yönlendiriliyor.</div>` : '') +
    (d.yonetici_eposta ? '' : '<div class="notice warn" style="margin-bottom:16px">Yönetici e-posta adresi tanımlı değil (.env içinde ADMIN_EMAIL). Yeni sipariş bildirimi gönderilemez.</div>') +
    `<div class="grid c3" style="margin-bottom:16px">
      <div class="card"><div class="card-body"><div class="muted">Gönderildi</div><div class="stat">${sayi('Gönderildi')}</div></div></div>
      <div class="card"><div class="card-body"><div class="muted">Gönderilmedi</div><div class="stat">${sayi('Gönderilmedi')}</div></div></div>
      <div class="card"><div class="card-body"><div class="muted">Hata</div><div class="stat">${sayi('Hata')}</div></div></div></div>
    <div class="card">${tablo(['Zaman', 'Tür', 'Alıcı', 'Konu', 'Sipariş', 'Durum'], d.liste.map((e) =>
      `<tr><td>${tarih(e.olusturma)}</td><td>${esc(e.tur)}</td><td>${esc(e.alici || '-')}</td><td class="strong">${esc(e.konu)}${e.hata ? `<div class="muted">${esc(e.hata)}</div>` : ''}</td><td>${e.siparis_id ? `<a href="#/siparisler/${e.siparis_id}">#${e.siparis_id}</a>` : '-'}</td><td><span class="badge ${renk[e.durum] || 'muted'}">${esc(e.durum)}</span></td></tr>`), 'Henüz e-posta kaydı yok')}</div>`;
});

/* ---------------------------------- Baslat ---------------------------------- */
GET('/auth/ben').then((k) => { $('#who').textContent = k.ad; }).catch(() => {});
$('#cikis').onclick = async () => { await POST('/auth/cikis'); location.href = '/'; };
saglik();
setInterval(saglik, 30000);
