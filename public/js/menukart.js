/* Aylik menu karti (arkaya donen). Hem ana sayfada hem musteri portalinda kullanilir. */
window.MK = (() => {
  const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tl = (v) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(v || 0) + ' TL';
  const baslik = (t) => { const k = String(t || '').toLocaleLowerCase('tr'); return k.replace(/(^|[\s(\/-])(\S)/g, (_m, a, b) => a + b.toLocaleUpperCase('tr')); };

  /** m: /api/acik/menuler icindeki menu; aksiyon: kartin arka yuzunun alt kismi icin HTML */
  function kart(m, aksiyon = '', secenek = {}) {
    const fiyatGoster = secenek.fiyat !== false, minGoster = secenek.minKisi !== false;
    const gruplar = [];
    for (const y of m.yemekler) {
      let g = gruplar.find((x) => x.rol === y.rol_adi);
      if (!g) { g = { rol: y.rol_adi, liste: [] }; gruplar.push(g); }
      g.liste.push(y);
    }
    const icerik = gruplar.map((g) => `<h5>${e(g.rol)}</h5>` + g.liste.map((y) =>
      `<p class="mk-y">${e(baslik(y.ad))}</p><p class="mk-m"><b>Malzemeler:</b> ${y.malzemeler.length ? e(y.malzemeler.map((x) => `${baslik(x.ad)} ${x.miktar}`).join(', ')) : 'Hazır ürün'}</p>`).join('')).join('');
    return `<article class="mk" tabindex="0" data-mk="${m.menu_id}" aria-label="${e(m.menu_adi)} menüsü, ayrıntı için üzerine gelin">
      <div class="mk-in">
        <div class="mk-f"><div class="mk-tile"><span class="mk-cat">${e(m.kategori_adi)}</span></div>
          <div class="mk-fb"><h3 class="mk-t">${e(m.menu_adi)}</h3><p class="mk-d">${e(m.aciklama || '')}</p>
            <div class="mk-meta"><span class="mk-chip">${m.yemekler.length} çeşit</span>${minGoster ? `<span class="mk-chip">En az ${m.min_kisi} kişi</span>` : ''}${m.vejetaryen ? '<span class="mk-chip v">Vejetaryen</span>' : ''}</div>
            ${fiyatGoster ? `<div class="mk-price">${tl(m.fiyat)}<small>/ kişi</small></div>` : ''}<div class="mk-hint">İçerik için üzerine gelin</div></div></div>
        <div class="mk-b"><div class="mk-bh"><b>${e(m.menu_adi)}</b>${fiyatGoster ? `<span>${tl(m.fiyat)}</span>` : ''}</div>
          <div class="mk-bc">${icerik || '<p class="mk-m">Bu menü için içerik girilmemiş.</p>'}</div>
          <div class="mk-act">${aksiyon}</div></div>
      </div></article>`;
  }

  /** Dokunmatik ekranlarda karta dokununca cevirir; dugme ve alanlara dokunmak cevirmez */
  function baglaDokunma(kok) {
    kok.addEventListener('click', (ev) => {
      if (ev.target.closest('button, input, a, select')) return;
      const k = ev.target.closest('.mk'); if (!k) return;
      if (window.matchMedia('(hover: none)').matches) k.classList.toggle('flip');
    });
  }
  return { kart, baglaDokunma, esc: e, tl, baslik };
})();
