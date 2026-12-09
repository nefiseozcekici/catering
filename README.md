# Firuz Catering Sipariş ve Yönetim Sistemi

Catering işletmelerinde sipariş alımından yemeklerin hazırlanmasına ve müşteriye teslimine kadar olan süreci dijitalleştiren web uygulaması.

- **Backend:** Node.js, Express, mysql2 (REST API)
- **Veritabanı:** MySQL / MariaDB (phpMyAdmin uyumlu), 15 tablo, 7 görünüm
- **Frontend:** HTML, CSS ve JavaScript (ek kütüphane yok, Express ile aynı sunucudan servis edilir)

## Giriş ve roller

Uygulama iki ayrı girişe sahiptir. Giriş sayfasında "Müşteri Girişi" ve "Yönetici Girişi" sekmeleri bulunur; hesap türü seçilen sekmeyle eşleşmezse giriş reddedilir.

| Rol | Giriş | Ekranlar |
|---|---|---|
| Yönetici | `admin` / `admin123` (örnek veri) | Panel (aylık/yıllık kâr, müşteri tipi pastası, kritik stok), Siparişler, Tedarik, Üretim, Teslimat, Memnuniyet, Müşteriler, Menü, Stok |
| Müşteri | Kayıt sayfasından bireysel veya kurumsal hesap açılır; örnek müşteriler `MS-001`…`MS-010` / `musteri123` | Kategorili menü, sepet, adres ve teslim bilgisi, sipariş takibi, geri bildirim |

Ana sayfa `/`, giriş ve kayıt `/giris` adresindedir (giriş sayfasında demo bilgisi gösterilmez). Kayıt adres istemez; adres sipariş sırasında sorulur. Kayıt sonrası "hesabınız oluştu", sipariş sonrası yöneticiye stok kontrolü, teslimat sonrası müşteriye memnuniyet formu bağlantılı e-posta gider; form sonuçları Memnuniyet sayfasına düşer. Bağlantıların yeniden başlatmadan sonra da çalışması için `.env` içine sabit bir `SESSION_SECRET` yazın.

Yönetici menüsünde ayrıca **E-posta Kayıtları** sayfası vardır.

- Müşteriler giriş sayfasından kendileri kayıt olabilir.
- Müşteri yalnızca kendi siparişlerini görür; maliyet ve stok bilgisi müşteriye gösterilmez.
- Müşteri siparişi "Teklif" durumunda oluşur, yönetici onayladıktan sonra süreç başlar. Onaylanmamış siparişi müşteri iptal edebilir.
- Geri bildirim yalnızca teslim edilen siparişler için, sipariş başına bir kez verilir (lezzet, teslimat ve hizmet puanı 1-5 ve yorum). Yönetici Geri Bildirimler sayfasından görür ve yanıtlar, yanıt müşteri portalında görünür.
- Şifreler veritabanında scrypt ile özetlenmiş olarak saklanır. Oturum imzalı, HttpOnly çerezdir (8 saat). Üretimde `.env` içinde `SESSION_SECRET` tanımlayın ve demo şifreleri değiştirin.

## Kurulum (XAMPP + phpMyAdmin)

1. XAMPP kontrol panelinden **Apache** ve **MySQL** servislerini başlatın.
2. phpMyAdmin (`http://localhost/phpmyadmin`) içinde **İçe Aktar** sekmesinden `db/catering_db.sql` dosyasını yükleyin. Veritabanı (`catering_db`) otomatik oluşur.
3. Node.js 18 veya üzerini kurun (https://nodejs.org).
4. Bu klasörde komut satırını açın:
   ```
   npm install
   copy .env.example .env      (Mac/Linux: cp .env.example .env)
   npm start
   ```
5. Tarayıcıda `http://localhost:3000` adresini açın.

`.env` dosyası XAMPP varsayılanlarıyla (kullanıcı `root`, şifre boş) gelir. Şifrenizi değiştirdiyseniz `DB_PASSWORD` satırını düzenleyin.

Bağlantıyı denemek için: `http://localhost:3000/api/saglik`

**Sorun giderme:** Ekranda "Veritabanına bağlanılamadı (KOD)" veya "Sunucu hatası (KOD)" görürseniz parantez içindeki kod nedeni gösterir:
`ECONNREFUSED` MySQL çalışmıyor; `ER_ACCESS_DENIED_ERROR` veya `ER_ACCESS_DENIED_NO_PASSWORD_ERROR` `.env` içindeki kullanıcı/şifre yanlış;
`ER_BAD_DB_ERROR` veritabanı içe aktarılmamış; `ER_NO_SUCH_TABLE` şema eksik, `db/catering_db.sql` dosyasını yeniden içe aktarın;
`ER_CANT_AGGREGATE_2COLLATIONS` (Illegal mix of collations) görünümler farklı karakter sıralamasıyla oluşturulmuş, `db/catering_db.sql` dosyasını yeniden içe aktarın (veri korunacaksa `db/guncelleme_gorunumler.sql` dosyasını çalıştırın). Terminalde de ayrıntılı hata yazılır.

## Akış şemasındaki adımlar ve API karşılıkları

| # | Süreç adımı | Arayüz | API |
|---|---|---|---|
| 1 | Sipariş alınır | Siparişler > Yeni Sipariş | `POST /api/siparisler` |
| 2-3 | Hammadde ihtiyacı hesaplanır, stok kontrol edilir | Sipariş detayı > Onayla | `POST /api/siparisler/:id/onayla`, `GET /api/siparisler/:id/ihtiyac` |
| 4 | Eksik hammadde için tedarikçiye sipariş, mal kabul | Tedarik | `POST /api/siparisler/:id/tedarik-olustur`, `POST /api/tedarik/:id/teslim-al` |
| 5 | Mutfak iş dağıtımı (üretim emri, diyet menü ayrımı) | Sipariş detayı | `POST /api/siparisler/:id/uretim-emri` |
| 6 | Hazırlık başlar, hammadde stoktan düşer | Üretim | `POST /api/uretim/:id/baslat` |
| 7 | Yemekler hazırlanır ve paketlenir | Üretim | `POST /api/uretim/:id/tamamla` |
| 8 | Sevkiyatı planla | Sipariş detayı | `POST /api/siparisler/:id/teslimat-plani` |
| 9 | Sipariş yola çıkar | Teslimat | `POST /api/teslimat/:id/yola-cik` |
| 10-11 | Müşteriye teslim et, "eksiksiz mi?" kararı | Teslimat | `POST /api/teslimat/:id/teslim-et` |
| 12 | Sorun kaydı ve çözüm (Hayır dalı) | Sipariş detayı | `POST /api/teslimat/sorun/:id/coz` |
| 13-14 | Teslim onayı alınır, sipariş kapanır | Teslimat | `POST /api/teslimat/:id/onay` |

Her adım yalnızca doğru sipariş durumunda çalışır (örneğin stok yetersizken üretim başlatılamaz); aksi halde API `409` ve açıklayıcı bir mesaj döner.
Durum akışı: Teklif, Stok Bekliyor, Onaylandı, Üretimde, Hazır, Sevkiyatta, Teslim Edildi, Kapatıldı (veya İptal).

### Diğer uç noktalar

`GET /api/panel`, `GET|POST|PUT|DELETE /api/musteriler`, `GET /api/yemekler`, `GET /api/yemekler/:kod` (reçete ve maliyet),
`PATCH /api/yemekler/:kod` (satış fiyatı), `GET /api/hammaddeler`, `PATCH /api/hammaddeler/:kod` (stok ve fiyat), `GET /api/tedarikciler`,
`GET /api/uretim`, `GET /api/teslimat`, `GET /api/eposta-kayitlari`, `GET /api/geri-bildirimler`, `POST /api/geri-bildirimler/:id/yanit`.

Giriş: `POST /api/auth/giris`, `POST /api/auth/cikis`, `POST /api/auth/kayit`, `GET /api/auth/ben`.
Müşteri portalı (`/api/portal`): `GET /menu`, `POST|GET /siparisler`, `GET /siparisler/:id`, `POST /siparisler/:id/iptal`, `POST /siparisler/:id/geri-bildirim`, `GET /geri-bildirimler`.
Yönetim API'leri yalnızca yönetici, portal API'leri yalnızca müşteri rolüyle çalışır.

## E-posta bildirimleri

Müşteri sipariş verdiğinde yöneticiye (`ADMIN_EMAIL`), sipariş sürecinin her aşamasında müşteriye e-posta gönderilir:
sipariş alındı, onaylandı, hazırlanıyor, yola çıktı, teslim edildi, iptal edildi. Gönderilen veya gönderilemeyen her e-posta `eposta_kaydi` tablosuna yazılır ve yönetici panelindeki **E-posta Kayıtları** sayfasında görünür.
E-posta gönderimi başarısız olsa bile sipariş işlemi etkilenmez.

`.env` dosyasında şu değerleri tanımlayın (Gmail örneği; Google hesabında 2 adımlı doğrulama açık olmalı ve "uygulama şifresi" oluşturulmalıdır):

```
ADMIN_EMAIL=yonetici@gmail.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=hesabiniz@gmail.com
SMTP_PASS=16-haneli-uygulama-sifresi
MAIL_FROM=Firuz Catering <hesabiniz@gmail.com>
MAIL_TEST_TO=kendi.adresiniz@gmail.com
```

`MAIL_TEST_TO` doluysa demo müşterilerinin (örnek adresler) e-postaları bu adrese yönlendirilir; sunumda bildirimleri kendi kutunuzda görmek için kullanışlıdır. Gerçek kullanımda boş bırakın.
SMTP ayarı yoksa sistem çalışmaya devam eder, e-postalar "Gönderilmedi" olarak kaydedilir.

## Menü ve vejetaryen seçenekleri

Yemekler vejetaryen olarak işaretlenir (yeşil etiket); müşteri sipariş ekranında "Vejetaryen" düğmesiyle yalnızca bu yemekler listelenebilir. Tabldot menülerinde tüm bileşenleri vejetaryen olan menüler vejetaryen sayılır (Tabldot Vejetaryen Menü 1-3). Menü 5-7 ve Diyet Menü 1 mevcut yemeklerden oluşturulmuş yeni tabldot seçenekleridir; fiyatları reçete maliyetinden hesaplanır.

## Klasör yapısı

```
server.js              Express sunucusu
src/db.js              MySQL bağlantı havuzu ve transaction yardımcısı
src/routes/            API rotaları (auth, portal, referans, siparisler, tedarik, uretim, teslimat, panel, geribildirim)
src/services/          Sipariş durum kuralları, stok hesabı, e-posta (mail.js, bildirim.js)
src/auth.js            Şifre özetleme, imzalı oturum, rol kontrolü
public/index.html      Giriş ve müşteri kayıt sayfası
public/admin.html      Yönetim paneli (js/app.js)
public/musteri.html    Müşteri portalı (js/musteri.js)
public/js/common.js    Ortak arayüz yardımcıları
db/catering_db.sql     Veritabanı şeması ve verileri
test/akis_testi.js     Uçtan uca akış testi (sunucu açıkken: node test/akis_testi.js)
test/eposta_testi.js   E-posta bildirim testi (sahte SMTP sunucusuyla: node test/eposta_testi.js)
```

Not: Test betiği veritabanına yeni sipariş ve müşteri ekler. Temiz veriyle başlamak için `db/catering_db.sql` dosyasını yeniden içe aktarın.


## Aylık menüler, teslimat kuralları ve ek hizmetler (v3)

- **Aylık menüler:** 10 kategoride 30 menü (günlük tabldot, kurumsal, düğün, özel gün, vejetaryen, diyet, açık büfe, kokteyl, kahvaltı, VIP). Ana sayfada "Kimlere hizmet veriyoruz" kartlarına basınca ilgili menüler çıkar; kartın üzerine gelince arkaya döner ve yemekleri ile malzemelerini gösterir. Menüler `aylik_menu` -> `menu_icerik` -> `yemek` -> `recete` -> `hammadde` zinciriyle malzemelere bağlıdır; bu yüzden sipariş verilince hammadde ihtiyacı ve stok kontrolü otomatik çalışır.
- **Yönetici > Aylık Menüler:** menü ekleme, düzenleme, yemek seçme, fiyat, dönem (her ay veya belirli ay), yayına alma / kaldırma ve silme.
- **Sipariş kuralları:** her kalem en az 10 porsiyon (tekli satış hata verir), kişi sayısı en az 10. 50 kişiden az siparişler yalnızca İzmir il sınırlarına gider; 50 ve üzeri siparişlerde Manisa, Aydın ve Balıkesir de seçilebilir. İl ve ilçe listeleri `teslimat_bolgesi` tablosundadır (mesafeler Gaziemir'den yaklaşık karayolu km).
- **Mesafeye göre teslimat ücreti:** `teslimat_ucret_kademe` tablosundaki kademeler (0-15 km 250 TL, 15-30 km 400 TL, 30-60 km 650 TL, 60-100 km 950 TL, 100-150 km 1.400 TL, 150-250 km 2.200 TL, 250 km ve üzeri 3.500 TL). Ücretleri bu tablodan değiştirebilirsiniz.
- **Ek hizmetler:** garson, masa-sandalye, servis ekipmanı, sıcak tutma, çay-kahve, dekorasyon, temizlik (`ek_hizmet` tablosu). Garson sayısı kişi sayısına göre otomatik atanır (20 kişiye 1 garson).
- Veritabanı güncellemesi için `db/guncelleme_v3.sql`, sıfırdan kurulum için `db/catering_db.sql` kullanılır.
- Testler: `node test/akis_testi.js`, `node test/v3_testi.js`, `node test/eposta_testi.js` (sunucu çalışırken).

## v4 değişiklikleri

- **Panel teması:** yönetici ve müşteri panelleri yeni nötr gri + turuncu temaya geçti. Renkler `public/css/style.css` sonundaki "Tema v4" değişkenlerinde (`--brand`, `--nav`, `--accent` ...).
- **Ana sayfa:** menü kartlarında fiyat gösterilmez (fiyatlar sipariş ekranında görünür). Hakkımızda tek paragrafa indi, arkasında `public/img/giris.jpg` fotoğrafı saydam olarak kullanılır.
- **Hesabım (müşteri):** `#/hesabim`. Bilgileri görüntüleme, e-posta / telefon / ad / adres güncelleme, şifre değiştirme. API: `GET/PUT /api/portal/ben`, `POST /api/portal/sifre`.
- **Genel Durum (yönetici paneli):** Satış Analizi ile eski Panel tek sayfada birleşti (`#/panel`). KPI kartları, trend, kategori / ürün / sipariş türü dağılımı, müşteri analizi, maliyet ve kârlılık, filtreler.
  - `src/services/analizVeri.js`: veri katmanı. Gerçek veri (teslim edilen/kapanan siparişler) veya **demo veri**. Gerçek tamamlanmış sipariş 30'dan azsa otomatik olarak demo kullanılır ve ekranda "DEMO VERİ" uyarısı çıkar. Demo müşteri/sipariş kodları `DEMO-` ile başlar.
  - `public/js/analiz-hesap.js`: KPI ve filtre hesapları (arayüzden bağımsız, Node'da test edilebilir).
  - `public/js/analiz-ui.js`: ekran bileşenleri. Grafikler Chart.js (`public/js/vendor/chart.umd.js`, kurulum gerekmez).
  - Gerçek veride operasyon gideri veritabanında olmadığı için satışın %12'si tahmini gider alınır (`GERCEK_GIDER_ORANI`).
  - Test: `node test/analiz_testi.js` (sunucu çalışırken).
- Veritabanında değişiklik yok, SQL güncellemesi gerekmez.
