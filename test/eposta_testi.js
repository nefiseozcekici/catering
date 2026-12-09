// E-posta bildirim testi: sahte SMTP sunucusu + ayri bir uygulama ornegi baslatir.
// Calistirma: node test/eposta_testi.js   (veritabani hazir olmali)
const { SMTPServer } = require('smtp-server');
const { spawn } = require('child_process');
const path = require('path');

const SMTP_PORT = 2525, APP_PORT = 3100, B = `http://localhost:${APP_PORT}/api`;
const gelen = [];
let fail = 0, cookie = '';
const ok = (ad, k, ek = '') => { console.log((k ? 'GECTI  ' : 'KALDI  ') + ad + (k ? '' : '  ' + ek)); if (!k) fail++; };
const decodeQP = (t) => t.replace(/=\r?\n/g, '').replace(/((?:=[0-9A-F]{2})+)/g, (m) => { try { return decodeURIComponent(m.replace(/=/g, '%')); } catch { return m; } });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(m, p, b) {
  const r = await fetch(B + p, { method: m, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})), ck: (r.headers.get('set-cookie') || '').split(';')[0] };
}
async function giris(k, s, rol) { cookie = ''; const r = await api('POST', '/auth/giris', { kullanici_adi: k, sifre: s, rol }); cookie = r.ck; return r; }

const smtp = new SMTPServer({ authOptional: true, disabledCommands: ['STARTTLS'],
  onData(stream, session, cb) { let t = ''; stream.on('data', (c) => (t += c)); stream.on('end', () => { gelen.push({ to: session.envelope.rcptTo.map((x) => x.address), raw: t }); cb(); }); } });

(async () => {
  await new Promise((r) => smtp.listen(SMTP_PORT, '127.0.0.1', r));
  const app = spawn('node', ['server.js'], { cwd: path.join(__dirname, '..'), stdio: 'ignore', env: { ...process.env, PORT: APP_PORT,
    SMTP_HOST: '127.0.0.1', SMTP_PORT, SMTP_SECURE: 'false', SMTP_USER: '', SMTP_PASS: '', MAIL_FROM: 'Firuz Catering <bildirim@firuz.example>',
    ADMIN_EMAIL: 'yonetici@firuz.example', MAIL_TEST_TO: '' } });
  try {
    for (let i = 0; i < 30; i++) { try { await fetch(B + '/auth/ben'); break; } catch { await bekle(300); } }
    const konular = () => gelen.map((g) => (/^Subject: (.*)$/m.exec(g.raw.replace(/\r/g, '')) || [])[1] || '');
    const dec = (g) => g.raw;

    await giris('MS-001', 'musteri123', 'musteri');
    const menu = (await api('GET', '/portal/menu')).j;
    ok('Menude vejetaryen alani var', menu.some((y) => y.vejetaryen === 1) && menu.some((y) => y.vejetaryen === 0));
    const veg = menu.filter((y) => y.grubu === 'TABLDOT' && y.vejetaryen === 1);
    ok('Vejetaryen tabldot menuleri var (en az 3)', veg.length >= 3, String(veg.length));
    const r = await api('POST', '/portal/siparisler', { teslim_tarihi: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10), teslim_saati: '12:00', adres_detay: 'Test Mah. 1 Sk. No:1', il: 'İzmir', ilce: 'Bornova', kisi_sayisi: 20, diyet_var: false, kalemler: [{ yemek_kodu: veg[0].yemek_kodu, porsiyon_adedi: 20 }] });
    ok('Musteri siparis verir', r.s === 201, JSON.stringify(r.j));
    const id = r.j.siparis_id;
    await bekle(1200);
    ok('Yoneticiye yeni siparis e-postasi gitti', gelen.some((g) => g.to.includes('yonetici@firuz.example')), JSON.stringify(gelen.map((g) => g.to)));
    const adminMail = gelen.find((g) => g.to.includes('yonetici@firuz.example'));
    ok('Admin maili stok kontrolu iceriyor', adminMail && /Stok kontrol/i.test(Buffer.from(adminMail.raw.replace(/=\r?\n/g, ''), 'binary').toString('latin1') + decodeQP(adminMail.raw)), '');
    ok('Musteriye siparis alindi e-postasi gitti', gelen.some((g) => g.to.includes('satinalma@egetekstil.example')));

    await giris('admin', 'admin123', 'admin');
    const n0 = gelen.length;
    await api('POST', `/siparisler/${id}/onayla`);
    await bekle(2500);
    ok('Onay e-postasi (musteri)', gelen.length > n0 && gelen.slice(n0).some((g) => g.to.includes('satinalma@egetekstil.example')));
    const dur = (await api('GET', '/siparisler/' + id)).j.durum;
    if (dur === 'Stok Bekliyor') { await api('POST', `/siparisler/${id}/tedarik-olustur`); const t = (await api('GET', '/tedarik')).j.filter((x) => x.siparis_id === id && x.durum === 'Verildi'); for (const x of t) await api('POST', `/tedarik/${x.tedarik_id}/teslim-al`); }
    let u = await api('POST', `/siparisler/${id}/uretim-emri`, {});
    ok('Uretim emri (sef/not alanlari olmadan)', u.s === 201, JSON.stringify(u.j));
    const n1 = gelen.length;
    const b = await api('POST', `/uretim/${u.j.uretim_id}/baslat`);
    await bekle(1500);
    ok('Hazirlaniyor e-postasi', b.s === 200 && gelen.length > n1, JSON.stringify(b.j));
    await api('POST', `/uretim/${u.j.uretim_id}/tamamla`);
    const tp = await api('POST', `/siparisler/${id}/teslimat-plani`, { planlanan_zaman: '2026-12-01 10:00' });
    ok('Sevkiyat plani (plaka/kurye olmadan)', tp.s === 201, JSON.stringify(tp.j));
    const n2 = gelen.length;
    const yc = await api('POST', `/teslimat/${tp.j.teslimat_id}/yola-cik`);
    await bekle(1500);
    ok('Yola cikti e-postasi', yc.s === 200 && gelen.length > n2);
    const n3 = gelen.length;
    const te = await api('POST', `/teslimat/${tp.j.teslimat_id}/teslim-et`, { eksiksiz: true, teslim_alan: 'Test' });
    await bekle(1500);
    ok('Teslim e-postasi', te.s === 200 && gelen.length > n3, JSON.stringify(te.j));
    const k = (await api('GET', '/eposta-kayitlari')).j;
    ok('E-posta kayitlari listelenir', k.smtp_ayarli && k.liste.filter((e) => e.siparis_id === id && e.durum === 'Gönderildi').length >= 5, JSON.stringify(k.ozet));
    ok('Teslim e-postasi geri bildirim baglantisi iceriyor', gelen.some((g) => /geri-bildirim\.html\?t=/.test(decodeQP(g.raw))));
    const tk = /geri-bildirim\.html\?t=([A-Za-z0-9_.-]+)/.exec(decodeQP(gelen.filter((g) => /geri-bildirim\.html\?t=/.test(decodeQP(g.raw))).pop().raw));
    cookie = '';
    let fr = await api('GET', '/acik/geri-bildirim/' + tk[1]);
    ok('Acik form baglantisiyla acilir (giris gerekmez)', fr.s === 200 && fr.j.teslim_edildi && !fr.j.verildi, JSON.stringify(fr.j));
    fr = await api('POST', '/acik/geri-bildirim/' + tk[1], { lezzet_puani: 5, teslimat_puani: 4, hizmet_puani: 5, yorum: 'Mail formu testi' });
    ok('Memnuniyet formu mailden gonderilir', fr.s === 201, JSON.stringify(fr.j));
    fr = await api('POST', '/acik/geri-bildirim/' + tk[1], { lezzet_puani: 5, teslimat_puani: 4, hizmet_puani: 5 });
    ok('Ikinci gonderim reddedilir (409)', fr.s === 409);
    fr = await api('GET', '/acik/geri-bildirim/' + tk[1].slice(0, -2) + 'xx');
    ok('Bozuk baglanti reddedilir (404)', fr.s === 404);
    await giris('admin', 'admin123', 'admin');
    const gbl = (await api('GET', '/geri-bildirimler')).j.liste;
    ok('Form sonucu yonetici Memnuniyet sayfasinda gorunur', gbl.some((g) => g.siparis_id === id && g.yorum === 'Mail formu testi'));
    const nk = gelen.length;
    const kad = 'yeni' + Date.now().toString().slice(-6);
    cookie = '';
    const kr = await api('POST', '/auth/kayit', { musteri_tipi: 'Bireysel', ad_soyad: 'Yeni Kisi', telefon: '0555', eposta: 'yeni.kisi@ornek.example', kullanici_adi: kad, sifre: 'sifre123' });
    await bekle(1500);
    ok('Kayit sonrasi hesap olustu e-postasi', kr.s === 201 && gelen.length > nk && /Hesab/.test(decodeQP(gelen[gelen.length - 1].raw)));
    ok('E-posta icerigi siparis numarasini icerir', gelen.some((g) => g.raw.includes('#' + id)));
    console.log('Konular:', konular().join(' | '));
  } catch (e) { ok('Test calisti', false, e.stack); }
  app.kill(); smtp.close();
  console.log(fail ? `\n${fail} test BASARISIZ` : '\nTum e-posta testleri basarili');
  process.exit(fail ? 1 : 0);
})();
