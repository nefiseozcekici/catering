/* SMTP ile e-posta gonderimi. Her deneme (basarili, basarisiz veya ayarsiz) eposta_kaydi tablosuna yazilir. */
const nodemailer = require('nodemailer');
const { query } = require('../db');

let tasiyici = null;
const ayarli = () => !!(process.env.SMTP_HOST || '').trim();

function tasiyiciAl() {
  if (!tasiyici) {
    const port = Number(process.env.SMTP_PORT || 587);
    const guvenli = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
    tasiyici = nodemailer.createTransport({
      host: process.env.SMTP_HOST.trim(), port, secure: guvenli,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' } : undefined,
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    });
  }
  return tasiyici;
}

const gonderen = () => process.env.MAIL_FROM || (process.env.SMTP_USER ? `Firuz Catering <${process.env.SMTP_USER}>` : 'Firuz Catering <no-reply@firuzcatering.example>');

/** E-posta gonderir ve sonucu kaydeder. Hicbir zaman hata firlatmaz. */
async function gonder({ tur, alici, konu, metin, html, siparisId = null }) {
  let durum, hata = null;
  if (!alici) { durum = 'Gönderilmedi'; hata = 'Alıcı e-posta adresi tanımlı değil'; }
  else if (!ayarli()) { durum = 'Gönderilmedi'; hata = 'SMTP ayarlı değil (.env dosyasında SMTP_HOST tanımlayın)'; }
  else {
    try { await tasiyiciAl().sendMail({ from: gonderen(), to: alici, subject: konu, text: metin, html }); durum = 'Gönderildi'; }
    catch (e) { durum = 'Hata'; hata = String(e.message || e).slice(0, 500); console.error('E-posta gönderilemedi:', hata); }
  }
  try {
    await query('INSERT INTO eposta_kaydi (siparis_id, tur, alici, konu, icerik, durum, hata) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [siparisId, tur, String(alici || '-').slice(0, 150), String(konu).slice(0, 200), String(metin || '').slice(0, 20000), durum, hata]);
  } catch (e) { console.error('E-posta kaydı yazılamadı:', e.message); }
  return durum;
}

module.exports = { gonder, ayarli };
