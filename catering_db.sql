-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Anamakine: localhost
-- Üretim Zamanı: 09 Ara 2026, 18:20:09
-- Sunucu sürümü: 8.4.9
-- PHP Sürümü: 8.4.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Veritabanı: `catering_db`
--

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `aylik_menu`
--

CREATE TABLE `aylik_menu` (
  `menu_id` int NOT NULL,
  `kategori_id` tinyint NOT NULL,
  `yemek_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL COMMENT 'Menünün yemek tablosundaki kaydı (fiyat ve içerik buradan)',
  `menu_adi` varchar(100) COLLATE utf8mb4_turkish_ci NOT NULL,
  `aciklama` varchar(500) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `donem` char(7) COLLATE utf8mb4_turkish_ci DEFAULT NULL COMMENT 'YYYY-AA; boşsa her ay geçerli',
  `min_kisi` int NOT NULL DEFAULT '10',
  `aktif` tinyint(1) NOT NULL DEFAULT '1',
  `olusturma` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Aylık menüler: içerik menu_icerik, malzemeler recete üzerinden bağlanır';

--
-- Tablo döküm verisi `aylik_menu`
--

INSERT INTO `aylik_menu` (`menu_id`, `kategori_id`, `yemek_kodu`, `menu_adi`, `aciklama`, `donem`, `min_kisi`, `aktif`, `olusturma`) VALUES
(1, 1, 'AM-001', 'Klasik Tabldot Menü', 'Mercimek çorbası, fırın tavuk ve bulgur pilavıyla her günün dengeli öğle yemeği.', NULL, 10, 1, '2026-12-09 19:24:02'),
(2, 1, 'AM-002', 'Etli Tabldot Menü', 'Ezogelin çorbası ve etli kuru fasulyeyle ev usulü doyurucu öğle yemeği.', NULL, 10, 1, '2026-12-09 19:24:02'),
(3, 1, 'AM-003', 'Köfte Tabldot Menü', 'Yayla çorbası, fırın köfte ve pilavdan oluşan, en çok tercih edilen tabldot.', NULL, 10, 1, '2026-12-09 19:24:02'),
(4, 2, 'AM-004', 'Personel Menüsü - Tavuk', 'Sebze çorbası, sote tavuk ve şehriyeli pilavla hafif personel öğünü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(5, 2, 'AM-005', 'Personel Menüsü - Köfte', 'Tarhana çorbası, kuru köfte ve soslu makarnayla vardiya için tok tutan menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(6, 2, 'AM-006', 'Yönetici Öğle Menüsü', 'Kremalı mantar çorbası ve et sote ile toplantı öğlenleri için şık menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(7, 3, 'AM-007', 'Klasik Düğün Menüsü', 'Düğün çorbası, kuzu kapama ve düğün pilavıyla geleneksel ziyafet sofrası.', NULL, 10, 1, '2026-12-09 19:24:02'),
(8, 3, 'AM-008', 'Nişan Menüsü', 'Yayla çorbası, tavuk şiş ve iç pilavla nişan ve söz törenleri için.', NULL, 10, 1, '2026-12-09 19:24:02'),
(9, 3, 'AM-009', 'Orman Kebabı Ziyafeti', 'Kremalı tavuk çorbası ve orman kebabıyla büyük organizasyonlara uygun menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(10, 4, 'AM-010', 'Doğum Günü Menüsü', 'Çocukların da seveceği şinitzel ve fırın makarnalı, profiterollü neşeli menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(11, 4, 'AM-011', 'Davet Sofrası', 'Kaşarlı domates çorbası, tas kebabı ve ayva tatlısıyla ev davetleri için.', NULL, 10, 1, '2026-12-09 19:24:02'),
(12, 4, 'AM-012', 'Bayram Sofrası', 'Tavuk çorbası, terbiyeli haşlama et ve yaprak sarmayla bayram misafirleri için.', NULL, 10, 1, '2026-12-09 19:24:02'),
(13, 5, 'AM-013', 'Vejetaryen Menü 1', 'Ezogelin çorbası, zeytinyağlı biber dolma ve mercimekli bulgur pilavı.', NULL, 10, 1, '2026-12-09 19:24:02'),
(14, 5, 'AM-014', 'Vejetaryen Menü 2', 'Brokoli çorbası, fırın makarna ve yaprak sarmayla doyurucu etsiz menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(15, 5, 'AM-015', 'Vejetaryen Menü 3', 'Kremalı sebze çorbası ve taze fasulyeyle hafif, zeytinyağlı bir sofra.', NULL, 10, 1, '2026-12-09 19:24:02'),
(16, 6, 'AM-016', 'Diyet Menü - Tavuk', 'Domates çorbası ve fırın tavuk; tuzu ve yağı azaltılmış diyet menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(17, 6, 'AM-017', 'Fit Menü - Balık', 'Mercimek çorbası, fırın balık ve kabakla hafif, protein ağırlıklı menü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(18, 6, 'AM-018', 'Diyet Menü - Izgara', 'Tavuk şiş, sade makarna ve ıspanakla kalori kontrollü ızgara menüsü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(19, 7, 'AM-019', 'Açık Büfe - Standart', 'Çorba, iki ana yemek, pilav, makarna, salata ve tatlıdan oluşan günlük büfe.', NULL, 10, 1, '2026-12-09 19:24:02'),
(20, 7, 'AM-020', 'Açık Büfe - Premium', 'Kuzu kapama ve tavuk şişin yer aldığı geniş çeşitli büfe sofrası.', NULL, 10, 1, '2026-12-09 19:24:02'),
(21, 7, 'AM-021', 'Açık Büfe - Akşam', 'Tas kebabı, tavuk döner ve yaprak sarmalı akşam yemeği büfesi.', NULL, 10, 1, '2026-12-09 19:24:02'),
(22, 8, 'AM-022', 'Kokteyl Börek Menüsü', 'Sigara böreği, milföy ve kol böreğiyle ayakta ikramlar için tuzlu çeşitler.', NULL, 10, 1, '2026-12-09 19:24:02'),
(23, 8, 'AM-023', 'Kokteyl Karışık Menü', 'Patatesli ve peynirli kol böreği, kıymalı pide ve şekerpareyle zengin ikram.', NULL, 10, 1, '2026-12-09 19:24:02'),
(24, 8, 'AM-024', 'Kuruyemiş ve Tatlı Tabağı', 'Ceviz, fındık, kuru üzüm ve baklavadan oluşan toplantı ikramı.', NULL, 10, 1, '2026-12-09 19:24:02'),
(25, 9, 'AM-025', 'Serpme Kahvaltı', 'Peynir çeşitleri, zeytin, yumurta, bal ve sıcak simitle klasik Türk kahvaltısı.', NULL, 10, 1, '2026-12-09 19:24:02'),
(26, 9, 'AM-026', 'Brunch Tabağı', 'Poğaça, milföy böreği, yumurta ve taze meyveyle geç kahvaltı menüsü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(27, 9, 'AM-027', 'Hafif Kahvaltı', 'Eritme peynir, tahin-pekmez, yumurta ve bitki çayıyla toplantı kahvaltısı.', NULL, 10, 1, '2026-12-09 19:24:02'),
(28, 10, 'AM-028', 'VIP Et Menüsü', 'Kremalı mantar çorbası, kuzu kapama ve profiterolle özel misafir menüsü.', NULL, 10, 1, '2026-12-09 19:24:02'),
(29, 10, 'AM-029', 'VIP Deniz Menüsü', 'Kremalı domates çorbası ve balık buğulamayla hafif ve zarif bir davet.', NULL, 10, 1, '2026-12-09 19:24:02'),
(30, 10, 'AM-030', 'Şef Menüsü', 'Orman kebabı, yaprak sarma ve Kemalpaşa tatlısı içeren şefin seçkisi.', NULL, 10, 1, '2026-12-09 19:24:02');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `ek_hizmet`
--

CREATE TABLE `ek_hizmet` (
  `hizmet_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `hizmet_adi` varchar(80) COLLATE utf8mb4_turkish_ci NOT NULL,
  `aciklama` varchar(255) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `hesap_tipi` enum('Sabit','Garson','Kişi') COLLATE utf8mb4_turkish_ci NOT NULL DEFAULT 'Sabit' COMMENT 'Sabit: tek seferlik; Garson: garson sayısı x ücret; Kişi: kişi sayısı x ücret',
  `birim_fiyat` decimal(12,2) NOT NULL,
  `aktif` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Siparişe eklenebilen ek hizmetler';

--
-- Tablo döküm verisi `ek_hizmet`
--

INSERT INTO `ek_hizmet` (`hizmet_kodu`, `hizmet_adi`, `aciklama`, `hesap_tipi`, `birim_fiyat`, `aktif`) VALUES
('EH-01', 'Garson hizmeti', 'Kişi sayısına göre garson görevlendirilir (20 kişi için 1 garson).', 'Garson', 1800.00, 1),
('EH-02', 'Masa ve sandalye kurulumu', 'Masa, sandalye ve örtülerin kurulumu ve toplanması.', 'Kişi', 35.00, 1),
('EH-03', 'Servis ekipmanı', 'Tabak, çatal, bıçak, kaşık ve bardak takımı.', 'Kişi', 25.00, 1),
('EH-04', 'Sıcak tutma ekipmanı', 'Bain-marie ve sıcak servis ekipmanı kurulumu.', 'Sabit', 1500.00, 1),
('EH-05', 'Çay ve kahve servisi', 'Servis süresince çay ve filtre kahve ikramı.', 'Kişi', 20.00, 1),
('EH-06', 'Masa dekorasyonu', 'Çiçek ve masa süsleme düzenlemesi.', 'Sabit', 2500.00, 1),
('EH-07', 'Servis sonrası toplama ve temizlik', 'Etkinlik sonrası toplama, bulaşık ve alan temizliği.', 'Sabit', 1200.00, 1);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `eposta_kaydi`
--

CREATE TABLE `eposta_kaydi` (
  `eposta_id` int NOT NULL,
  `siparis_id` int DEFAULT NULL,
  `tur` enum('Yönetici','Müşteri') COLLATE utf8mb4_turkish_ci NOT NULL,
  `alici` varchar(150) COLLATE utf8mb4_turkish_ci NOT NULL,
  `konu` varchar(200) COLLATE utf8mb4_turkish_ci NOT NULL,
  `icerik` text COLLATE utf8mb4_turkish_ci COMMENT 'Düz metin içerik',
  `durum` enum('Gönderildi','Hata','Gönderilmedi') COLLATE utf8mb4_turkish_ci NOT NULL,
  `hata` varchar(500) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `olusturma` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Gönderilen (veya gönderilemeyen) e-posta bildirimleri';

--
-- Tablo döküm verisi `eposta_kaydi`
--

INSERT INTO `eposta_kaydi` (`eposta_id`, `siparis_id`, `tur`, `alici`, `konu`, `icerik`, `durum`, `hata`, `olusturma`) VALUES
(1, 6, 'Müşteri', 'deniz.kaya@ornek.example', 'Firuz Catering - Sipariş #6: siparişiniz onaylandı', 'Merhaba Deniz Kaya,\n\nSiparişiniz onaylandı. Mutfak hazırlığı planlanıyor.\n\nSipariş no: #6\nTeslim: 31.10.2026\nAdres: Altınkum Mah. 1654 Sok. No: 12 Kat: 2, Konyaaltı / Antalya\n\n- CACIK: 45 porsiyon, 900,00 TL\n- SÜTLAÇ: 45 porsiyon, 1.170,00 TL\n- ŞEHRİYELİ PİRİNÇ PİLAVI: 45 porsiyon, 810,00 TL\n- TAS KEBABI: 45 porsiyon, 9.000,00 TL\nToplam: 180 porsiyon, 11.880,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/6\n\nFiruz Catering', 'Gönderildi', NULL, '2026-10-26 23:05:34'),
(2, 6, 'Müşteri', 'deniz.kaya@ornek.example', 'Firuz Catering - Sipariş #6: siparişiniz hazırlanıyor', 'Merhaba Deniz Kaya,\n\nYemekleriniz şu anda mutfağımızda hazırlanıyor.\n\nSipariş no: #6\nTeslim: 31.10.2026\nAdres: Altınkum Mah. 1654 Sok. No: 12 Kat: 2, Konyaaltı / Antalya\n\n- CACIK: 45 porsiyon, 900,00 TL\n- SÜTLAÇ: 45 porsiyon, 1.170,00 TL\n- ŞEHRİYELİ PİRİNÇ PİLAVI: 45 porsiyon, 810,00 TL\n- TAS KEBABI: 45 porsiyon, 9.000,00 TL\nToplam: 180 porsiyon, 11.880,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/6\n\nFiruz Catering', 'Gönderildi', NULL, '2026-10-26 23:05:40'),
(3, 6, 'Müşteri', 'deniz.kaya@ornek.example', 'Firuz Catering - Sipariş #6: siparişiniz yola çıktı', 'Merhaba Deniz Kaya,\n\nSiparişiniz yola çıktı ve teslimat adresinize ulaştırılıyor.\n\nSipariş no: #6\nTeslim: 31.10.2026\nAdres: Altınkum Mah. 1654 Sok. No: 12 Kat: 2, Konyaaltı / Antalya\n\n- CACIK: 45 porsiyon, 900,00 TL\n- SÜTLAÇ: 45 porsiyon, 1.170,00 TL\n- ŞEHRİYELİ PİRİNÇ PİLAVI: 45 porsiyon, 810,00 TL\n- TAS KEBABI: 45 porsiyon, 9.000,00 TL\nToplam: 180 porsiyon, 11.880,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/6\n\nFiruz Catering', 'Gönderildi', NULL, '2026-10-26 23:05:46'),
(4, 6, 'Müşteri', 'deniz.kaya@ornek.example', 'Firuz Catering - Sipariş #6: siparişiniz teslim edildi', 'Merhaba Deniz Kaya,\n\nSiparişiniz teslim edildi. Afiyet olsun! Deneyiminizi puanlayarak bize geri bildirim verebilirsiniz.\n\nSipariş no: #6\nTeslim: 31.10.2026\nAdres: Altınkum Mah. 1654 Sok. No: 12 Kat: 2, Konyaaltı / Antalya\n\n- CACIK: 45 porsiyon, 900,00 TL\n- SÜTLAÇ: 45 porsiyon, 1.170,00 TL\n- ŞEHRİYELİ PİRİNÇ PİLAVI: 45 porsiyon, 810,00 TL\n- TAS KEBABI: 45 porsiyon, 9.000,00 TL\nToplam: 180 porsiyon, 11.880,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/6\n\nFiruz Catering', 'Gönderildi', NULL, '2026-10-26 23:05:54'),
(5, 11, 'Yönetici', 'snefiseozcekici@gmail.com', 'Yeni sipariş #11 - melek yorgancı', 'Yeni sipariş alındı\n\nMüşteri: melek yorgancı\nYetkili: melek yorgancı - 05370210255\nSipariş no: #11\nTeslim: 17.11.2026\nAdres: izmie\n\n- PEYNİRLİ MAKARNA: 3 porsiyon, 135,00 TL\nToplam: 3 porsiyon, 135,00 TL\n\nhttp://localhost:3000/admin.html#/siparisler/11', 'Gönderildi', NULL, '2026-11-16 17:25:53'),
(6, 11, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #11: siparişiniz alındı', 'Merhaba melek yorgancı,\n\nSiparişiniz bize ulaştı. Ekibimiz en kısa sürede inceleyip onaylayacaktır.\n\nSipariş no: #11\nTeslim: 17.11.2026\nAdres: izmie\n\n- PEYNİRLİ MAKARNA: 3 porsiyon, 135,00 TL\nToplam: 3 porsiyon, 135,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/11\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-16 17:25:54'),
(7, 11, 'Yönetici', 'snefiseozcekici@gmail.com', 'Sipariş iptali #11 - melek yorgancı', 'Müşteri siparişi iptal etti\n\nMüşteri: melek yorgancı\nYetkili: melek yorgancı - 05370210255\nSipariş no: #11\nTeslim: 17.11.2026\nAdres: izmie\n\n- PEYNİRLİ MAKARNA: 3 porsiyon, 135,00 TL\nToplam: 3 porsiyon, 135,00 TL\n\nhttp://localhost:3000/admin.html#/siparisler/11', 'Gönderildi', NULL, '2026-11-16 17:27:22'),
(8, 11, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #11: siparişiniz iptal edildi', 'Merhaba melek yorgancı,\n\nSiparişiniz iptal edildi. Sorularınız için bizimle iletişime geçebilirsiniz.\n\nSipariş no: #11\nTeslim: 17.11.2026\nAdres: izmie\n\n- PEYNİRLİ MAKARNA: 3 porsiyon, 135,00 TL\nToplam: 3 porsiyon, 135,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/11\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-16 17:27:22'),
(9, 3, 'Müşteri', 'yemekhane@konyaaltisifa.example', 'Firuz Catering - Sipariş #3: siparişiniz yola çıktı', 'Merhaba Murat Kaya,\n\nSiparişiniz yola çıktı ve teslimat adresinize ulaştırılıyor.\n\nSipariş no: #3\nTeslim: 23.10.2026\nAdres: Hurma Mah. Akdeniz Bulvarı No: 112, Konyaaltı / Antalya\n\n- EKMEK ADET (PORSİYON): 60 porsiyon, 420,00 TL\n- HAŞLAMA ET (Diyet): 60 porsiyon, 9.900,00 TL\n- PİLAV (Diyet): 60 porsiyon, 900,00 TL\n- SEBZE ÇORBA (Diyet): 60 porsiyon, 1.080,00 TL\nToplam: 240 porsiyon, 12.300,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/3\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-16 17:36:02'),
(10, 5, 'Müşteri', 'fb@kemermarina.example', 'Firuz Catering - Sipariş #5: siparişiniz teslim edildi', 'Merhaba Serkan Aydın,\n\nSiparişiniz teslim edildi. Afiyet olsun! Deneyiminizi puanlayarak bize geri bildirim verebilirsiniz.\n\nSipariş no: #5\nTeslim: 22.10.2026\nAdres: Göynük Mah. Sahil Yolu No: 3, Kemer / Antalya\n\n- TABLDOT KAHVALTI: 90 porsiyon, 10.800,00 TL\nToplam: 90 porsiyon, 10.800,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/5\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-16 17:43:53'),
(11, 12, 'Yönetici', 'snefiseozcekici@gmail.com', 'Yeni sipariş #12 - Büşra Nur Cengiz', 'Yeni sipariş alındı\n\nMüşteri: Büşra Nur Cengiz\nYetkili: büşra nur cengiz - 05345251425\nSipariş no: #12\nTeslim: 17.11.2026\nAdres: adatepe mahallesi 3/11.sokak kat 2 daire 4 buca/İzmir\nNot: patates olmasın\n\n- PATATESLİ KOL BÖREĞİ: 5 porsiyon, 175,00 TL\nToplam: 5 porsiyon, 175,00 TL\n\nhttp://localhost:3000/admin.html#/siparisler/12', 'Hata', 'Connection timeout', '2026-11-16 17:54:13'),
(12, 12, 'Müşteri', 'busranurcngz2005@gmail.com', 'Firuz Catering - Sipariş #12: siparişiniz alındı', 'Merhaba büşra nur cengiz,\n\nSiparişiniz bize ulaştı. Ekibimiz en kısa sürede inceleyip onaylayacaktır.\n\nSipariş no: #12\nTeslim: 17.11.2026\nAdres: adatepe mahallesi 3/11.sokak kat 2 daire 4 buca/İzmir\n\n- PATATESLİ KOL BÖREĞİ: 5 porsiyon, 175,00 TL\nToplam: 5 porsiyon, 175,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/12\n\nFiruz Catering', 'Hata', 'Connection timeout', '2026-11-16 17:54:13'),
(13, 12, 'Müşteri', 'busranurcngz2005@gmail.com', 'Firuz Catering - Sipariş #12: siparişiniz onaylandı', 'Merhaba büşra nur cengiz,\n\nSiparişiniz onaylandı. Mutfak hazırlığı planlanıyor.\n\nSipariş no: #12\nTeslim: 17.11.2026\nAdres: adatepe mahallesi 3/11.sokak kat 2 daire 4 buca/İzmir\n\n- PATATESLİ KOL BÖREĞİ: 5 porsiyon, 175,00 TL\nToplam: 5 porsiyon, 175,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/12\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-16 17:58:06'),
(14, 13, 'Yönetici', 'snefiseozcekici@gmail.com', 'Yeni sipariş #13 - melek yorgancı (stok kontrolü ve onay)', 'Yeni sipariş alındı\n\nMüşteri: melek yorgancı\nYetkili: melek yorgancı - 05370210255\nSipariş no: #13\nTeslim: 27.11.2026\nAdres: izmir\n\n- TABLDOT KAHVALTI: 55 porsiyon, 6.600,00 TL\nToplam: 55 porsiyon, 6.600,00 TL\n\nStok kontrolü: Tüm hammaddeler yeterli, sipariş onaylanabilir.\nOnay için: http://localhost:3000/admin.html#/siparisler/13', 'Gönderildi', NULL, '2026-11-27 00:15:18'),
(15, 13, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #13: siparişiniz alındı', 'Merhaba melek yorgancı,\n\nSiparişiniz bize ulaştı. Ekibimiz en kısa sürede inceleyip onaylayacaktır.\n\nSipariş no: #13\nTeslim: 27.11.2026\nAdres: izmir\n\n- TABLDOT KAHVALTI: 55 porsiyon, 6.600,00 TL\nToplam: 55 porsiyon, 6.600,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/13\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-27 00:15:20'),
(16, 13, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #13: siparişiniz onaylandı', 'Merhaba melek yorgancı,\n\nSiparişiniz onaylandı. Mutfak hazırlığı planlanıyor.\n\nSipariş no: #13\nTeslim: 27.11.2026\nAdres: izmir\n\n- TABLDOT KAHVALTI: 55 porsiyon, 6.600,00 TL\nToplam: 55 porsiyon, 6.600,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/13\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-27 00:15:51'),
(17, 13, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #13: siparişiniz hazırlanıyor', 'Merhaba melek yorgancı,\n\nYemekleriniz şu anda mutfağımızda hazırlanıyor.\n\nSipariş no: #13\nTeslim: 27.11.2026\nAdres: izmir\n\n- TABLDOT KAHVALTI: 55 porsiyon, 6.600,00 TL\nToplam: 55 porsiyon, 6.600,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/13\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-27 00:16:07'),
(18, 13, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #13: siparişiniz yola çıktı', 'Merhaba melek yorgancı,\n\nSiparişiniz yola çıktı ve teslimat adresinize ulaştırılıyor.\n\nSipariş no: #13\nTeslim: 27.11.2026\nAdres: izmir\n\n- TABLDOT KAHVALTI: 55 porsiyon, 6.600,00 TL\nToplam: 55 porsiyon, 6.600,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/13\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-27 00:16:20'),
(19, 13, 'Müşteri', 'kayit.test@ornek.example', 'Firuz Catering - Sipariş #13: siparişiniz teslim edildi', 'Merhaba melek yorgancı,\n\nSiparişiniz teslim edildi. Afiyet olsun! Deneyiminizi puanlayarak bize geri bildirim verebilirsiniz; formu aşağıdaki düğmeden açabilirsiniz.\n\nSipariş no: #13\nTeslim: 27.11.2026\nAdres: izmir\n\n- TABLDOT KAHVALTI: 55 porsiyon, 6.600,00 TL\nToplam: 55 porsiyon, 6.600,00 TL\n\nhttp://localhost:3000/geri-bildirim.html?t=13.kONGbMPsefTtnrKiT2X6Kua_\n\nFiruz Catering', 'Gönderildi', NULL, '2026-11-27 00:16:35'),
(20, 12, 'Müşteri', 'busranurcngz2005@gmail.com', 'Firuz Catering - Sipariş #12: siparişiniz iptal edildi', 'Merhaba büşra nur cengiz,\n\nSiparişiniz iptal edildi. Sorularınız için bizimle iletişime geçebilirsiniz.\n\nSipariş no: #12\nTeslim: 17.11.2026\nAdres: adatepe mahallesi 3/11.sokak kat 2 daire 4 buca/İzmir\n\n- PATATESLİ KOL BÖREĞİ: 5 porsiyon, 175,00 TL\nToplam: 5 porsiyon, 175,00 TL\n\nhttp://localhost:3000/musteri.html#/siparislerim/12\n\nFiruz Catering', 'Gönderildi', NULL, '2026-12-09 20:34:54'),
(21, 3, 'Müşteri', 'yemekhane@bornovasifa.example', 'Firuz Catering - Sipariş #3: siparişiniz teslim edildi', 'Merhaba Murat Kaya,\n\nSiparişiniz teslim edildi. Afiyet olsun! Deneyiminizi puanlayarak bize geri bildirim verebilirsiniz; formu aşağıdaki düğmeden açabilirsiniz.\n\nSipariş no: #3\nTeslim: 23.10.2026\nAdres: Kazımdirik Mah. Ankara Cad. No: 112, Bornova / İzmir\n\n- EKMEK ADET (PORSİYON): 60 porsiyon, 420,00 TL\n- HAŞLAMA ET (Diyet): 60 porsiyon, 9.900,00 TL\n- PİLAV (Diyet): 60 porsiyon, 900,00 TL\n- SEBZE ÇORBA (Diyet): 60 porsiyon, 1.080,00 TL\nToplam: 240 porsiyon, 12.300,00 TL\n\nhttp://localhost:3000/geri-bildirim.html?t=3.y2mlwPVIQCs6cZ5ELx161Gsl\n\nFiruz Catering', 'Gönderildi', NULL, '2026-12-09 20:35:12');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `geri_bildirim`
--

CREATE TABLE `geri_bildirim` (
  `geri_bildirim_id` int NOT NULL,
  `siparis_id` int NOT NULL,
  `musteri_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `lezzet_puani` tinyint NOT NULL,
  `teslimat_puani` tinyint NOT NULL,
  `hizmet_puani` tinyint NOT NULL,
  `yorum` varchar(1000) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `olusturma` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `yanit` varchar(1000) COLLATE utf8mb4_turkish_ci DEFAULT NULL COMMENT 'Yonetici yaniti',
  `yanit_tarihi` datetime DEFAULT NULL
) ;

--
-- Tablo döküm verisi `geri_bildirim`
--

INSERT INTO `geri_bildirim` (`geri_bildirim_id`, `siparis_id`, `musteri_kodu`, `lezzet_puani`, `teslimat_puani`, `hizmet_puani`, `yorum`, `olusturma`, `yanit`, `yanit_tarihi`) VALUES
(1, 4, 'MS-004', 5, 3, 4, 'Yemekler çok lezzetliydi, misafirlerimiz memnun kaldı. Tatlının bir kısmı eksik geldi ama kısa sürede tamamlandı.', '2026-10-19 10:15:00', NULL, NULL),
(2, 8, 'MS-001', 5, 4, 4, 'fjhıds', '2026-10-22 21:55:06', 'teşekkür ederiz', '2026-12-09 20:12:42');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `hammadde`
--

CREATE TABLE `hammadde` (
  `hammadde_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `hammadde_adi` varchar(100) COLLATE utf8mb4_turkish_ci NOT NULL,
  `grubu` varchar(40) COLLATE utf8mb4_turkish_ci NOT NULL,
  `mevcut_miktar` decimal(12,2) NOT NULL DEFAULT '0.00',
  `birim` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL COMMENT 'KG, LT, ADET, DEMET',
  `turu` varchar(20) COLLATE utf8mb4_turkish_ci DEFAULT NULL COMMENT 'Et türü vb. (DANA, TAVUK...)',
  `alis_fiyati` decimal(12,2) NOT NULL DEFAULT '0.00' COMMENT 'Birim alış fiyatı (TL)',
  `asgari_stok` decimal(12,2) NOT NULL DEFAULT '0.00' COMMENT 'Kritik stok eşiği',
  `tedarikci_kodu` varchar(10) COLLATE utf8mb4_turkish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Hammadde ve stok';

--
-- Tablo döküm verisi `hammadde`
--

INSERT INTO `hammadde` (`hammadde_kodu`, `hammadde_adi`, `grubu`, `mevcut_miktar`, `birim`, `turu`, `alis_fiyati`, `asgari_stok`, `tedarikci_kodu`) VALUES
('HM-001', 'AŞURELİK BUĞDAY', 'BAKLİYATLAR', 181.80, 'KG', NULL, 70.00, 60.00, 'TD-02'),
('HM-002', 'AYÇİÇEK YAĞI', 'YAĞLAR', 41.56, 'LT', NULL, 95.00, 60.00, 'TD-06'),
('HM-003', 'AYVA', 'HAL ÜRÜNLERİ', 32.90, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-004', 'BAKLA', 'BAKLİYATLAR', 86.90, 'KG', NULL, 95.00, 60.00, 'TD-02'),
('HM-005', 'BAL', 'DİĞERLERİ', 25.50, 'KG', NULL, 400.00, 7.50, 'TD-07'),
('HM-006', 'BARBUNYA', 'BAKLİYATLAR', 190.30, 'KG', NULL, 110.00, 60.00, 'TD-02'),
('HM-007', 'BEYAZ PEYNİR', 'SÜT VE SÜT ÜRÜNLERİ', 57.56, 'KG', NULL, 330.00, 15.00, 'TD-04'),
('HM-008', 'BEZELYE', 'BAKLİYATLAR', 55.80, 'KG', NULL, 85.00, 60.00, 'TD-02'),
('HM-009', 'BEZELYE (DONDURULMUŞ)', 'DONUKLAR', 33.00, 'KG', NULL, 70.00, 15.00, 'TD-07'),
('HM-010', 'BİSKÜVİ (TATLI)', 'DİĞERLERİ', 5.30, 'KG', NULL, 140.00, 7.50, 'TD-07'),
('HM-011', 'BİSKÜVİ (TUZLU)', 'DİĞERLERİ', 10.70, 'KG', NULL, 140.00, 7.50, 'TD-07'),
('HM-012', 'BULGUR', 'BAKLİYATLAR', 151.20, 'KG', NULL, 48.00, 60.00, 'TD-02'),
('HM-013', 'CEVİZ İÇİ', 'ÇEREZLER', 2.80, 'KG', NULL, 600.00, 4.00, 'TD-05'),
('HM-014', 'ÇAM FISTIĞI', 'ÇEREZLER', 2.00, 'KG', NULL, 3200.00, 1.50, 'TD-05'),
('HM-015', 'ÇARLİSTON BİBER', 'HAL ÜRÜNLERİ', 61.40, 'KG', NULL, 70.00, 20.00, 'TD-01'),
('HM-016', 'ÇİLEK', 'HAL ÜRÜNLERİ', 53.40, 'KG', NULL, 110.00, 20.00, 'TD-01'),
('HM-017', 'DANA ETİ (KEMİKSİZ)', 'ET', 52.10, 'KG', 'DANA', 720.00, 40.00, 'TD-03'),
('HM-018', 'DEFNE YAPRAĞI', 'BAHARATLAR', 5.70, 'KG', NULL, 300.00, 2.00, 'TD-05'),
('HM-019', 'TEREOTU', 'HAL ÜRÜNLERİ', 110.00, 'DEMET', NULL, 12.00, 30.00, 'TD-01'),
('HM-020', 'DEREOTU', 'HAL ÜRÜNLERİ', 19.00, 'DEMET', NULL, 12.00, 30.00, 'TD-01'),
('HM-021', 'DOLMA BİBER', 'HAL ÜRÜNLERİ', 73.20, 'KG', NULL, 65.00, 20.00, 'TD-01'),
('HM-022', 'DOMATES', 'HAL ÜRÜNLERİ', 61.80, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-023', 'ERİK', 'HAL ÜRÜNLERİ', 37.90, 'KG', NULL, 70.00, 20.00, 'TD-01'),
('HM-024', 'ERİK (KURU)', 'ÇEREZLER', 4.80, 'KG', NULL, 170.00, 4.00, 'TD-05'),
('HM-025', 'ERİŞTE', 'MAKARNA VE ŞEHRİYE', 169.50, 'KG', NULL, 80.00, 40.00, 'TD-02'),
('HM-026', 'ERİTME PEYNİR', 'SÜT VE SÜT ÜRÜNLERİ', 28.20, 'KG', NULL, 220.00, 15.00, 'TD-04'),
('HM-027', 'ETİMEK', 'DİĞERLERİ', 48.00, 'ADET', NULL, 12.00, 50.00, 'TD-07'),
('HM-028', 'FINDIK İÇİ', 'ÇEREZLER', 3.90, 'KG', NULL, 450.00, 4.00, 'TD-05'),
('HM-029', 'GALETA UNU', 'UNLAR', 191.00, 'KG', NULL, 70.00, 50.00, 'TD-02'),
('HM-030', 'HAVUÇ', 'HAL ÜRÜNLERİ', 56.55, 'KG', NULL, 25.00, 20.00, 'TD-01'),
('HM-031', 'HİNDİ ETİ (KEMİKSİZ)', 'ET', 146.70, 'KG', 'HİNDİ', 280.00, 40.00, 'TD-03'),
('HM-032', 'HİNDİSTAN CEVİZİ', 'BAHARATLAR', 6.70, 'KG', NULL, 250.00, 2.00, 'TD-05'),
('HM-033', 'ISPANAK', 'HAL ÜRÜNLERİ', 52.38, 'KG', NULL, 45.00, 20.00, 'TD-01'),
('HM-034', 'İNCİR', 'HAL ÜRÜNLERİ', 86.00, 'KG', NULL, 150.00, 20.00, 'TD-01'),
('HM-035', 'İRMİK', 'BAKLİYATLAR', 122.30, 'KG', NULL, 40.00, 60.00, 'TD-02'),
('HM-036', 'KABAK', 'HAL ÜRÜNLERİ', 54.00, 'KG', NULL, 35.00, 20.00, 'TD-01'),
('HM-037', 'KABARTMA TOZU', 'DİĞERLERİ', 5.60, 'KG', NULL, 150.00, 1.50, 'TD-07'),
('HM-038', 'KAKAO', 'BAHARATLAR', 5.90, 'KG', NULL, 450.00, 2.00, 'TD-05'),
('HM-039', 'KARABİBER', 'BAHARATLAR', 7.70, 'KG', NULL, 500.00, 2.00, 'TD-05'),
('HM-040', 'KARANFİL', 'BAHARATLAR', 2794.00, 'ADET', NULL, 0.40, 1000.00, 'TD-05'),
('HM-041', 'KARNABAHAR', 'HAL ÜRÜNLERİ', 65.50, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-042', 'KARPUZ', 'HAL ÜRÜNLERİ', 15.50, 'KG', NULL, 15.00, 20.00, 'TD-01'),
('HM-043', 'KAVUN', 'HAL ÜRÜNLERİ', 29.30, 'KG', NULL, 25.00, 20.00, 'TD-01'),
('HM-044', 'KAYISI YAŞ', 'HAL ÜRÜNLERİ', 34.00, 'KG', NULL, 90.00, 20.00, 'TD-01'),
('HM-045', 'KEKİK', 'BAHARATLAR', 1.80, 'KG', NULL, 280.00, 2.00, 'TD-05'),
('HM-046', 'KEMAL PAŞA TATLISI', 'TATLILAR', 7.40, 'KG', NULL, 220.00, 5.00, 'TD-07'),
('HM-047', 'KEREVİZ', 'HAL ÜRÜNLERİ', 19.70, 'KG', NULL, 35.00, 20.00, 'TD-01'),
('HM-048', 'KIRMIZI LAHANA', 'HAL ÜRÜNLERİ', 33.10, 'KG', NULL, 25.00, 20.00, 'TD-01'),
('HM-049', 'KİMYON', 'BAHARATLAR', 6.00, 'KG', NULL, 350.00, 2.00, 'TD-05'),
('HM-050', 'KİRAZ', 'HAL ÜRÜNLERİ', 39.70, 'KG', NULL, 220.00, 20.00, 'TD-01'),
('HM-051', 'KİVİ', 'HAL ÜRÜNLERİ', 40.10, 'KG', NULL, 80.00, 20.00, 'TD-01'),
('HM-052', 'KREM BEYAZ PEYNİR', 'SÜT VE SÜT ÜRÜNLERİ', 20.90, 'KG', NULL, 200.00, 15.00, 'TD-04'),
('HM-053', 'KURU FASÜLYE', 'BAKLİYATLAR', 96.90, 'KG', NULL, 115.00, 60.00, 'TD-02'),
('HM-054', 'KURU KAYISI', 'ÇEREZLER', 16.60, 'KG', NULL, 280.00, 4.00, 'TD-05'),
('HM-055', 'KURU SOĞAN', 'HAL ÜRÜNLERİ', 59.95, 'KG', NULL, 20.00, 20.00, 'TD-01'),
('HM-056', 'KUŞ ÜZÜMÜ', 'BAHARATLAR', 5.80, 'KG', NULL, 220.00, 2.00, 'TD-05'),
('HM-057', 'LAHANA', 'HAL ÜRÜNLERİ', 25.00, 'KG', NULL, 20.00, 20.00, 'TD-01'),
('HM-058', 'LİMON (KG)', 'HAL ÜRÜNLERİ', 67.40, 'KG', NULL, 50.00, 20.00, 'TD-01'),
('HM-059', 'MAKARNA', 'MAKARNA VE ŞEHRİYE', 48.80, 'KG', NULL, 45.00, 40.00, 'TD-02'),
('HM-060', 'MANDALİNA', 'HAL ÜRÜNLERİ', 40.80, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-061', 'MANTAR', 'HAL ÜRÜNLERİ', 87.20, 'KG', NULL, 130.00, 20.00, 'TD-01'),
('HM-062', 'MARGARİN', 'YAĞLAR', 105.02, 'KG', NULL, 85.00, 35.00, 'TD-06'),
('HM-063', 'MARUL', 'HAL ÜRÜNLERİ', 109.00, 'ADET', NULL, 30.00, 40.00, 'TD-01'),
('HM-064', 'MİLFÖY HAMURU', 'DONUKLAR', 48.00, 'KG', NULL, 120.00, 15.00, 'TD-07'),
('HM-065', 'MUZ', 'HAL ÜRÜNLERİ', 76.10, 'KG', NULL, 80.00, 20.00, 'TD-01'),
('HM-066', 'NANE (KURU)', 'BAHARATLAR', 7.09, 'KG', NULL, 250.00, 2.00, 'TD-05'),
('HM-067', 'NİŞASTA', 'UNLAR', 73.28, 'KG', NULL, 70.00, 50.00, 'TD-02'),
('HM-068', 'NOHUT', 'BAKLİYATLAR', 43.30, 'KG', NULL, 95.00, 60.00, 'TD-02'),
('HM-069', 'PATATES', 'HAL ÜRÜNLERİ', 32.40, 'KG', NULL, 22.00, 20.00, 'TD-01'),
('HM-070', 'PATLICAN', 'HAL ÜRÜNLERİ', 32.30, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-071', 'PEKMEZ', 'DİĞERLERİ', 10.50, 'KG', NULL, 130.00, 7.50, 'TD-07'),
('HM-072', 'PIRASA', 'HAL ÜRÜNLERİ', 83.70, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-073', 'PİRİNÇ', 'BAKLİYATLAR', 290.75, 'KG', NULL, 90.00, 75.00, 'TD-02'),
('HM-074', 'PİRİNÇ UNU', 'UNLAR', 89.80, 'KG', NULL, 90.00, 50.00, 'TD-02'),
('HM-075', 'PORTAKAL', 'HAL ÜRÜNLERİ', 61.80, 'KG', NULL, 35.00, 20.00, 'TD-01'),
('HM-076', 'PUDRA ŞEKERİ', 'DİĞERLERİ', 15.80, 'KG', NULL, 70.00, 7.50, 'TD-07'),
('HM-077', 'REÇEL', 'DİĞERLERİ', 30.60, 'KG', NULL, 120.00, 7.50, 'TD-07'),
('HM-078', 'Diyet REÇEL (TATLANDIRICILI)', 'KAHVALTI', 17.60, 'KG', NULL, 220.00, 7.50, 'TD-07'),
('HM-079', 'ROKA', 'HAL ÜRÜNLERİ', 48.00, 'DEMET', NULL, 20.00, 30.00, 'TD-01'),
('HM-080', 'SALAM', 'ET', 61.50, 'KG', NULL, 220.00, 40.00, 'TD-03'),
('HM-081', 'SALATALIK', 'HAL ÜRÜNLERİ', 49.15, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-082', 'SALÇA (domates)', 'DİĞERLERİ', 11.55, 'KG', NULL, 110.00, 7.50, 'TD-07'),
('HM-083', 'SEMİZOTU', 'HAL ÜRÜNLERİ', 56.40, 'KG', NULL, 45.00, 20.00, 'TD-01'),
('HM-084', 'SİRKE', 'SALATABAR', 20.10, 'KG', NULL, 40.00, 5.00, 'TD-07'),
('HM-085', 'SİVRİ BİBER', 'HAL ÜRÜNLERİ', 42.40, 'KG', NULL, 60.00, 20.00, 'TD-01'),
('HM-086', 'SOSİS', 'ET', 57.30, 'KG', NULL, 180.00, 40.00, 'TD-03'),
('HM-087', 'SUSAM', 'BAHARATLAR', 8.80, 'KG', NULL, 140.00, 2.00, 'TD-05'),
('HM-088', 'ŞEFTALİ', 'HAL ÜRÜNLERİ', 50.70, 'KG', NULL, 60.00, 20.00, 'TD-01'),
('HM-089', 'TAHİN', 'DİĞERLERİ', 7.10, 'KG', NULL, 300.00, 7.50, 'TD-07'),
('HM-090', 'TAHİN HELVA -PAKET (KG)', 'DİĞERLERİ', 5.80, 'KG', NULL, 280.00, 7.50, 'TD-07'),
('HM-091', 'TAHİN-PEKMEZ', 'DİĞERLERİ', 7.60, 'KG', NULL, 230.00, 7.50, 'TD-07'),
('HM-092', 'TARÇIN', 'BAHARATLAR', 6.00, 'KG', NULL, 400.00, 2.00, 'TD-05'),
('HM-093', 'TAZE FASÜLYE', 'HAL ÜRÜNLERİ', 72.20, 'KG', NULL, 80.00, 20.00, 'TD-01'),
('HM-094', 'TAZE FASÜLYE (DOND.)', 'DONUKLAR', 33.10, 'KG', NULL, 85.00, 15.00, 'TD-07'),
('HM-095', 'TAZE SOĞAN', 'HAL ÜRÜNLERİ', 16.80, 'KG', NULL, 15.00, 20.00, 'TD-01'),
('HM-096', 'KARIŞIK TURŞU (SÜZME)', 'TURŞULAR', 15.40, 'KG', NULL, 70.00, 7.50, 'TD-07'),
('HM-097', 'TUZ', 'BAHARATLAR', 87.39, 'KG', NULL, 12.00, 20.00, 'TD-05'),
('HM-098', 'TÜRLÜ DONDURULMUŞ', 'DONUKLAR', 39.20, 'KG', NULL, 65.00, 15.00, 'TD-07'),
('HM-099', 'TÜRLÜ (Konserve)', 'KONSERVELER', 53.60, 'KG', NULL, 70.00, 12.50, 'TD-07'),
('HM-100', 'ÜZÜM (TAZE)', 'HAL ÜRÜNLERİ', 77.40, 'KG', NULL, 70.00, 20.00, 'TD-01'),
('HM-101', 'VANİLYA', 'BAHARATLAR', 0.29, 'KG', NULL, 900.00, 0.50, 'TD-05'),
('HM-102', 'VİŞNE (TAZE)', 'HAL ÜRÜNLERİ', 66.80, 'KG', NULL, 130.00, 20.00, 'TD-01'),
('HM-103', 'YENİ DÜNYA', 'HAL ÜRÜNLERİ', 63.80, 'KG', NULL, 60.00, 20.00, 'TD-01'),
('HM-104', 'YEŞİL MERCİMEK', 'BAKLİYATLAR', 158.40, 'KG', NULL, 85.00, 60.00, 'TD-02'),
('HM-105', 'YOĞURT (SÜZME)', 'SÜT VE SÜT ÜRÜNLERİ', 24.20, 'KG', NULL, 110.00, 15.00, 'TD-04'),
('HM-106', 'YUFKA', 'HAMURİŞİ', 29.84, 'KG', NULL, 110.00, 10.00, 'TD-07'),
('HM-107', 'YUMURTA', 'DİĞERLERİ', 404.25, 'ADET', NULL, 5.00, 450.00, 'TD-07'),
('HM-108', 'ZEYTİN (SİYAH)', 'DİĞERLERİ', 15.25, 'KG', NULL, 220.00, 7.50, 'TD-07'),
('HM-109', 'ZEYTİN (YEŞİL)', 'DİĞERLERİ', 17.40, 'KG', NULL, 180.00, 7.50, 'TD-07'),
('HM-110', 'ZEYTİNYAĞI', 'YAĞLAR', 84.50, 'LT', NULL, 420.00, 20.00, 'TD-06'),
('HM-111', 'ELMA', 'HAL ÜRÜNLERİ', 78.60, 'KG', NULL, 35.00, 20.00, 'TD-01'),
('HM-112', 'KAŞAR PEYNİR', 'SÜT VE SÜT ÜRÜNLERİ', 22.35, 'KG', NULL, 420.00, 15.00, 'TD-04'),
('HM-113', 'KURU İNCİR', 'ÇEREZLER', 10.00, 'KG', NULL, 220.00, 4.00, 'TD-05'),
('HM-114', 'YOĞURT (KASE)', 'SÜT VE SÜT ÜRÜNLERİ', 192.00, 'ADET', NULL, 12.00, 150.00, 'TD-04'),
('HM-115', 'KUZU ETİ (KEMİKSİZ)', 'ET', 162.70, 'KG', 'KUZU', 780.00, 40.00, 'TD-03'),
('HM-116', 'UN', 'UNLAR', 390.80, 'KG', NULL, 30.00, 100.00, 'TD-02'),
('HM-117', 'YOĞURT', 'SÜT VE SÜT ÜRÜNLERİ', 23.20, 'KG', NULL, 70.00, 15.00, 'TD-04'),
('HM-118', 'CİĞER', 'ET', 121.10, 'KG', 'CİĞER', 330.00, 40.00, 'TD-03'),
('HM-119', 'TEREYAĞI', 'YAĞLAR', 87.40, 'KG', NULL, 480.00, 30.00, 'TD-06'),
('HM-120', 'KİŞNİŞ', 'BAHARATLAR', 2.40, 'KG', NULL, 300.00, 2.00, 'TD-05'),
('HM-121', 'TAVUK ETİ (KALÇALI BUT)', 'ET', 139.90, 'KG', 'TAVUK', 130.00, 40.00, 'TD-03'),
('HM-122', 'SÜT', 'SÜT VE SÜT ÜRÜNLERİ', 47.39, 'LT', NULL, 38.00, 15.00, 'TD-04'),
('HM-123', 'MAYDANOZ', 'HAL ÜRÜNLERİ', 107.00, 'DEMET', NULL, 15.00, 30.00, 'TD-01'),
('HM-124', 'MEVSİMSEL GARNİTÜR', 'DİĞERLERİ', 19.60, 'KG', NULL, 60.00, 7.50, 'TD-07'),
('HM-125', 'SALÇA (biber)', 'DİĞERLERİ', 4.50, 'KG', NULL, 130.00, 7.50, 'TD-07'),
('HM-126', 'BALIK (ALABALIK,MEZGİT,LEVREK,ÇİPRO VB.)', 'ET', 73.30, 'KG', 'BALIK', 320.00, 40.00, 'TD-03'),
('HM-127', 'ŞEHRİYE', 'MAKARNA VE ŞEHRİYE', 26.33, 'KG', NULL, 45.00, 40.00, 'TD-02'),
('HM-128', 'YEŞİL BİBER', 'HAL ÜRÜNLERİ', 82.60, 'KG', NULL, 55.00, 20.00, 'TD-01'),
('HM-129', 'PİDE HAMURU (ADET)', 'HAMURİŞİ', 591.00, 'ADET', NULL, 10.00, 150.00, 'TD-07'),
('HM-130', 'SALATALIK TURŞUSU', 'TURŞULAR', 28.20, 'KG', NULL, 75.00, 7.50, 'TD-07'),
('HM-131', 'MISIR', 'DONUKLAR', 26.50, 'KG', NULL, 50.00, 15.00, 'TD-07'),
('HM-132', 'TAVUK ETİ (GÖĞÜS -KEMİKSİZ)', 'ET', 32.80, 'KG', 'TAVUK', 210.00, 40.00, 'TD-03'),
('HM-133', 'ÇÖP ŞİŞ', 'SARF MALZEME', 1968.00, 'ADET', NULL, 0.30, 500.00, 'TD-08'),
('HM-134', 'YAĞLI KAĞIT', 'SARF MALZEME', 2099.00, 'ADET', NULL, 1.50, 500.00, 'TD-08'),
('HM-135', 'HAZIR TAVUK DÖNER', 'ET', 37.00, 'KG', 'TAVUK', 260.00, 40.00, 'TD-03'),
('HM-136', 'ASMA YAPRAĞI', 'HAL ÜRÜNLERİ', 48.90, 'KG', NULL, 250.00, 20.00, 'TD-01'),
('HM-137', 'KIRMIZI TOZ BİBER', 'BAHARATLAR', 1.70, 'KG', NULL, 220.00, 2.00, 'TD-05'),
('HM-138', 'KAYSERİ MANTI (DONDURULMUŞ)', 'DONUKLAR', 52.40, 'KG', NULL, 300.00, 15.00, 'TD-07'),
('HM-139', 'KIRMIZI PUL BİBER', 'BAHARATLAR', 7.00, 'KG', NULL, 260.00, 2.00, 'TD-05'),
('HM-140', 'MISIR (HAŞLAMALIK)', 'HAL ÜRÜNLERİ', 21.80, 'KG', NULL, 30.00, 20.00, 'TD-01'),
('HM-141', 'KIRMIZI MERCİMEK', 'BAKLİYATLAR', 144.40, 'KG', NULL, 80.00, 60.00, 'TD-02'),
('HM-142', 'TARHANA', 'BAHARATLAR', 5.40, 'KG', NULL, 140.00, 2.00, 'TD-05'),
('HM-143', 'BROKOLİ', 'HAL ÜRÜNLERİ', 32.10, 'KG', NULL, 70.00, 20.00, 'TD-01'),
('HM-144', 'KURU MADDE ÇORBALIK', 'DİĞERLERİ', 29.40, 'KG', NULL, 90.00, 7.50, 'TD-07'),
('HM-145', 'TAZE BAKLA', 'HAL ÜRÜNLERİ', 44.20, 'KG', NULL, 90.00, 20.00, 'TD-01'),
('HM-146', 'ŞEKER', 'UNLAR', 103.83, 'KG', NULL, 50.00, 75.00, 'TD-02'),
('HM-147', 'TAZE KAYISI', 'HAL ÜRÜNLERİ', 53.00, 'KG', NULL, 90.00, 20.00, 'TD-01'),
('HM-148', 'KAYMAK', 'YAĞLAR', 101.20, 'KG', NULL, 380.00, 30.00, 'TD-06'),
('HM-149', 'KUVERTUR (SÜTLÜ)', 'DİĞERLERİ', 10.20, 'KG', NULL, 480.00, 7.50, 'TD-07'),
('HM-150', 'TEREYAĞI (TUZSUZ)', 'YAĞLAR', 53.50, 'KG', NULL, 520.00, 30.00, 'TD-06'),
('HM-151', 'MEYVE SUYU', 'İÇECEKLER', 87.60, 'LT', NULL, 50.00, 20.00, 'TD-07'),
('HM-152', 'TOZ JÖLE ALLİGAL', 'DİĞERLERİ', 23.00, 'KG', NULL, 300.00, 7.50, 'TD-07'),
('HM-153', 'OVALEKS (KATKI MADDESİ)', 'DİĞERLERİ', 17.00, 'KG', NULL, 400.00, 7.50, 'TD-07'),
('HM-154', 'FINDIK', 'ÇEREZLER', 10.30, 'KG', NULL, 380.00, 4.00, 'TD-05'),
('HM-155', 'MAYA', 'DİĞERLERİ', 1.60, 'KG', NULL, 180.00, 1.50, 'TD-07'),
('HM-156', 'KADAYIF', 'DİĞERLERİ', 10.90, 'KG', NULL, 140.00, 7.50, 'TD-07'),
('HM-157', 'SÜTLÜ VEYA KAKAOLU KASE DONDURMA', 'DONUKLAR', 28.30, 'KG', NULL, 160.00, 15.00, 'TD-07'),
('HM-158', 'MISIR NİŞASTASI', 'UNLAR', 141.80, 'KG', NULL, 70.00, 50.00, 'TD-02'),
('HM-159', 'PİRALİN', 'DİĞERLERİ', 11.10, 'KG', NULL, 180.00, 7.50, 'TD-07'),
('HM-160', 'KUVERTUR', 'DİĞERLERİ', 10.80, 'KG', NULL, 480.00, 7.50, 'TD-07'),
('HM-161', 'ANTEP YEŞİL FISTIK İÇİ', 'ÇEREZLER', 3.50, 'KG', NULL, 1800.00, 4.00, 'TD-05'),
('HM-162', 'PASTA YAĞI', 'YAĞLAR', 89.90, 'KG', NULL, 110.00, 30.00, 'TD-06'),
('HM-163', 'KARIŞIK PİZZA (HAZIR)', 'HAMURİŞİ', 14.70, 'KG', NULL, 220.00, 10.00, 'TD-07'),
('HM-164', 'PATATES KROKET', 'HAL ÜRÜNLERİ', 80.80, 'KG', NULL, 110.00, 20.00, 'TD-07'),
('HM-165', 'TAZE BAMYA', 'HAL ÜRÜNLERİ', 77.30, 'KG', NULL, 160.00, 20.00, 'TD-01'),
('HM-166', 'TAZE BEZELYE', 'HAL ÜRÜNLERİ', 17.40, 'KG', NULL, 80.00, 20.00, 'TD-01'),
('HM-167', 'BEZELYE(Konserve)', 'KONSERVELER', 18.80, 'KG', NULL, 60.00, 12.50, 'TD-07'),
('HM-168', 'BAMYA (Konserve)', 'KONSERVELER', 39.30, 'KG', NULL, 120.00, 12.50, 'TD-07'),
('HM-169', 'BAMYA (DONDURULMUŞ)', 'DONUKLAR', 21.20, 'KG', NULL, 150.00, 15.00, 'TD-07'),
('HM-170', 'TAZE FASÜLYE (Konserve)', 'KONSERVELER', 13.80, 'KG', NULL, 70.00, 12.50, 'TD-07'),
('HM-171', 'GLUTENSİZ/PROTEİNSİZ ÇÖREK', 'HAMURİŞİ', 623.00, 'ADET', NULL, 18.00, 150.00, 'TD-07'),
('HM-172', 'AYRAN (KUTU)', 'İÇECEKLER', 415.00, 'ADET', NULL, 9.00, 150.00, 'TD-07'),
('HM-173', 'TATLANDIRICI', 'DİĞERLERİ', 18.00, 'KG', NULL, 350.00, 7.50, 'TD-07'),
('HM-174', 'TAZE MEYVE', 'HAL ÜRÜNLERİ', 71.60, 'KG', NULL, 50.00, 20.00, 'TD-01'),
('HM-175', 'KURU ÜZÜM', 'ÇEREZLER', 14.70, 'KG', NULL, 120.00, 4.00, 'TD-05'),
('HM-176', 'TAZE VİŞNE', 'HAL ÜRÜNLERİ', 26.50, 'KG', NULL, 130.00, 20.00, 'TD-01'),
('HM-177', 'KURU VİŞNE', 'ÇEREZLER', 3.90, 'KG', NULL, 400.00, 4.00, 'TD-05'),
('HM-178', 'KURU ERİK', 'ÇEREZLER', 9.00, 'KG', NULL, 170.00, 4.00, 'TD-05'),
('HM-179', 'TAVUK BAGET', 'ET', 88.40, 'KG', 'TAVUK', 120.00, 40.00, 'TD-03'),
('HM-180', 'TAVUK FİLETO (KEMİKSİZ)', 'ET', 95.00, 'KG', 'TAVUK', 230.00, 40.00, 'TD-03'),
('HM-181', 'SÜT LİGHT', 'SÜT VE SÜT ÜRÜNLERİ', 50.60, 'LT', NULL, 38.00, 15.00, 'TD-04'),
('HM-182', 'SÜT LAKTOZSUZ', 'SÜT VE SÜT ÜRÜNLERİ', 47.40, 'LT', NULL, 55.00, 15.00, 'TD-04'),
('HM-183', 'Diyet KAŞAR PEYNİR', 'SÜT VE SÜT ÜRÜNLERİ', 65.10, 'KG', NULL, 440.00, 15.00, 'TD-04'),
('HM-184', 'Diyet BEYAZ PEYNİR (Tuzsuz)', 'SÜT VE SÜT ÜRÜNLERİ', 14.60, 'KG', NULL, 360.00, 15.00, 'TD-04'),
('HM-185', 'Diyet BEYAZ PEYNİR (Yarım Yağlı)', 'SÜT VE SÜT ÜRÜNLERİ', 31.90, 'KG', NULL, 340.00, 15.00, 'TD-04'),
('HM-186', 'Diyet ZEYTİN (TUZSUZ)', 'KAHVALTI', 14.20, 'KG', NULL, 280.00, 7.50, 'TD-07'),
('HM-187', 'Diyet BİSKÜVİ', 'DİĞERLERİ', 29.10, 'KG', NULL, 180.00, 7.50, 'TD-07'),
('HM-188', 'CEVİZ', 'ÇEREZLER', 6.20, 'KG', NULL, 500.00, 4.00, 'TD-05'),
('HM-189', 'Diyet AYRAN TUZSUZ  (Hazır-Bidonda)', 'SÜT VE SÜT ÜRÜNLERİ', 19.80, 'LT', NULL, 35.00, 15.00, 'TD-04'),
('HM-190', 'KREM BEYAZ PEYNİR HAZIR(PAKET)', 'KAHVALTI', 346.00, 'ADET', NULL, 9.00, 150.00, 'TD-07'),
('HM-191', 'KAKAOLU FINDIK KREMASI', 'DİĞERLERİ', 16.50, 'KG', NULL, 260.00, 7.50, 'TD-07'),
('HM-192', 'FINDIK KREMASI', 'KAHVALTI', 12.40, 'KG', NULL, 250.00, 7.50, 'TD-07'),
('HM-193', 'BİSKÜVİ', 'DİĞERLERİ', 11.60, 'KG', NULL, 140.00, 7.50, 'TD-07'),
('HM-194', 'SİGARA BÖREĞİ (HAZIR)', 'DONUKLAR', 616.00, 'ADET', NULL, 5.00, 150.00, 'TD-07'),
('HM-195', 'SÜTLÜ SİMİT (HAZIR)', 'HAMURİŞİ', 343.00, 'ADET', NULL, 12.00, 150.00, 'TD-07'),
('HM-196', 'HAZIR AÇMA', 'HAMURİŞİ', 581.00, 'ADET', NULL, 11.00, 150.00, 'TD-07'),
('HM-197', 'POĞAÇA (HAZIR)', 'HAMURİŞİ', 404.00, 'ADET', NULL, 11.00, 150.00, 'TD-07'),
('HM-198', 'ÇAY (SALLAMA PAKET 2 GR.LIK)', 'DİĞERLERİ', 64.00, 'ADET', NULL, 0.90, 150.00, 'TD-07'),
('HM-199', 'ÇAY BİTKİ (SALLAMA PAKET 2 GR.LIK)', 'DİĞERLERİ', 660.00, 'ADET', NULL, 1.40, 150.00, 'TD-07'),
('HM-200', 'TEREYAĞ HAZIR(PAKET)', 'KAHVALTI', 567.00, 'ADET', NULL, 6.00, 150.00, 'TD-07'),
('HM-201', 'SÜT HAZIR (PAKET)200ML.', 'KAHVALTI', 642.00, 'ADET', NULL, 9.00, 150.00, 'TD-07'),
('HM-202', 'REÇEL HAZIR (PAKET)', 'KAHVALTI', 618.00, 'ADET', NULL, 3.50, 150.00, 'TD-07'),
('HM-203', 'BAL (Hazır Paket)', 'KAHVALTI', 519.00, 'ADET', NULL, 8.00, 150.00, 'TD-07'),
('HM-204', 'LAHANA VEYA YAPRAK (SARMALIK)', 'HAL ÜRÜNLERİ', 24.60, 'KG', NULL, 40.00, 20.00, 'TD-01'),
('HM-205', 'EKMEK (KG)', 'HAMURİŞİ', 93.40, 'KG', NULL, 40.00, 40.00, 'TD-07'),
('HM-206', 'EKMEK KG (Diyet)', 'HAMURİŞİ', 14.10, 'KG', NULL, 60.00, 10.00, 'TD-07'),
('HM-207', 'BAKLAVA (Hazır) KG.', 'HAMURİŞİ', 21.20, 'KG', NULL, 650.00, 10.00, 'TD-07'),
('HM-208', 'KIRMIZI KAPYA BİBER', 'HAL ÜRÜNLERİ', 16.50, 'KG', NULL, 70.00, 20.00, 'TD-01'),
('HM-209', 'SERVİS TABAĞI', 'SARF MALZEME', 1020.00, 'ADET', NULL, 3.00, 500.00, 'TD-08');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `kullanici`
--

CREATE TABLE `kullanici` (
  `kullanici_id` int NOT NULL,
  `kullanici_adi` varchar(50) COLLATE utf8mb4_turkish_ci NOT NULL,
  `sifre_hash` varchar(255) COLLATE utf8mb4_turkish_ci NOT NULL COMMENT 'scrypt$tuz$ozet (duz sifre saklanmaz)',
  `rol` enum('admin','musteri') COLLATE utf8mb4_turkish_ci NOT NULL,
  `ad_soyad` varchar(100) COLLATE utf8mb4_turkish_ci NOT NULL,
  `musteri_kodu` varchar(10) COLLATE utf8mb4_turkish_ci DEFAULT NULL COMMENT 'Yalnizca musteri rolu icin',
  `aktif` tinyint(1) NOT NULL DEFAULT '1',
  `olusturma` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Yonetici ve musteri giris hesaplari';

--
-- Tablo döküm verisi `kullanici`
--

INSERT INTO `kullanici` (`kullanici_id`, `kullanici_adi`, `sifre_hash`, `rol`, `ad_soyad`, `musteri_kodu`, `aktif`, `olusturma`) VALUES
(1, 'admin', 'scrypt$ae60095c840179ad93d6b7b5b7a4e467$f5f40b1677a3c5c8d2b548833730a42ce94dc445f00de2aca6d717109c7241fba7015d38fd7100f3d2b42015a782b632ab8ef7408ed8b3663f07f9c7a6cdcde0', 'admin', 'Sistem Yöneticisi', NULL, 1, '2026-10-22 21:40:11'),
(2, 'MS-001', 'scrypt$d6b4c2fc58c8b522a8f4d28410edc81d$7409e0f29035d8c2322289fa7469c60a791ffd4b2dbb3dcb9b50a5ef2ecda161c6aa10b70dbedbb37663bcba9c2e240a5ecbc471ed4270ae7d98540f9e11b1b0', 'musteri', 'Hakan Yıldırım', 'MS-001', 1, '2026-10-22 21:40:11'),
(3, 'MS-002', 'scrypt$c6dcf3fe1ca4786f5b8ea1c54f5a3b4d$1df7908b4db4ea067547cb07a81f786c49461a12a38938c3c74efd5f6f58c27e887fc24a5ceb6ba968ca2aff4bc92e6a98392f6d1aa2d7f2b52a53b3a4bd433b', 'musteri', 'Elif Demirtaş', 'MS-002', 1, '2026-10-22 21:40:11'),
(4, 'MS-003', 'scrypt$11692af38e22314294a32ad38096fbf5$729218a3d016dc6a97993193d017bd1468eca1f7eada2a2f3ac2e26f3b53a2717d193697a9269e3e3f24b2d3fa4a702617a00a782192d52e954fd4bb26c2ee28', 'musteri', 'Murat Kaya', 'MS-003', 1, '2026-10-22 21:40:11'),
(5, 'MS-004', 'scrypt$c091713d84fd6f70ddb8af7fe1867ccb$5d1d0830681fefa0090910ee6269a9ea50d752dbd7e98300f6d8b53e8f9556a57235a232606ca0be4fed591505fed1c9feb48870de67436117dd78f2650b9761', 'musteri', 'Ayşe Özkan', 'MS-004', 1, '2026-10-22 21:40:11'),
(6, 'MS-005', 'scrypt$36243333aefea03f31e2f9727db5e55f$f2eae76e522306329dadcae7d381bd3456277b3416f143bfafc78ea57f2c12b2a09f98eeafa5878224494c594430147c5f3b73aa467d99960f9c827c247573c6', 'musteri', 'Serkan Aydın', 'MS-005', 1, '2026-10-22 21:40:11'),
(7, 'MS-006', 'scrypt$459e1479cc0e2642b3f6dcf834a5d6e5$05cd4562a9dcb2f0627354fd31530d6e1cde2f8d4bac6042ac2f429b383e09e94c72cea060042913e1c8fbb353bd704ff529d579bf5f7a86aa28168d51c4496a', 'musteri', 'Selin Çelik', 'MS-006', 1, '2026-10-22 21:40:11'),
(8, 'MS-007', 'scrypt$2016d0b5a8e359e38c05b4829d37bcf9$9b474f1ca8ebbcc241e7e0cfb2f6bd4e897f625ace611d7c901e0a25599af2724759959925aee09ca029b545cf42ae313475215ed907942b8b1221eec14fb027', 'musteri', 'Zeynep Arslan', 'MS-007', 1, '2026-10-22 21:40:11'),
(9, 'MS-008', 'scrypt$d9a6e10c0fd9047c9381fe2fa42f5958$bbc67cd30d28eade0f8c82591c3a2e276bd6f02c5f8b76cfbaaf3d25ae5f389aac2b022e5d7c82103467295063e881c96f4f82683c7c2dcfe916759299907c95', 'musteri', 'Mustafa Erdem', 'MS-008', 1, '2026-10-22 21:40:11'),
(10, 'MS-009', 'scrypt$1a327d2acf7b2e36090018b984a2baba$34631c3e29b864b604255003b84dd914fa2ea2409fb4149dd356b8ff49c8f4abe77fe10220dd563f458f22b0e2b185322df692e9110ac53705e0009d5aaa796e', 'musteri', 'Burak Tunç', 'MS-009', 1, '2026-10-22 21:40:11'),
(11, 'MS-010', 'scrypt$6e1bdd32ccabbc5318b2f4c26af91884$dca51c8b1b75cc754de9ba22fea8dfbf3040f37cdd0b7cc6241d89508af8697ce6ee4cb2b03dbf85c266adec1960bb08316f584fe8ee7549f0b427af46b95ae3', 'musteri', 'Deniz Kaya', 'MS-010', 1, '2026-10-22 21:40:11'),
(12, 'melekyorganci', 'scrypt$20b55283e96910c44877adcc369d9860$97f219163f39209b60613867d859632bc21c42cdbdef57b96678513bdc12357217bfc802c3012fe1c4fb13767255cfde1f4b8312e6d2735d35a0778a641c023b', 'musteri', 'melek yorgancı', 'MS-011', 1, '2026-10-22 21:56:19'),
(13, 'busranurcengiz', 'scrypt$7fd3ff0222e0d392e0a088cd93f5e4fe$e12c343f3613821783c3278899bf2158ca4af9a09aae7f431cd570e7f7e98ae6f67f93b9ed73feb179a11f3defa6d4fbc6023b8364e416eaa969b983b12c1979', 'musteri', 'büşra nur cengiz', 'MS-012', 1, '2026-11-16 17:52:15');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `menu_icerik`
--

CREATE TABLE `menu_icerik` (
  `menu_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL COMMENT 'TABLDOT grubundaki yemek',
  `yemek_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `porsiyon_adedi` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Tabldot menülerin içerdiği yemekler';

--
-- Tablo döküm verisi `menu_icerik`
--

INSERT INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES
('AM-001', 'YM-013', 1),
('AM-001', 'YM-024', 1),
('AM-001', 'YM-047', 1),
('AM-001', 'YM-062', 1),
('AM-001', 'YM-064', 1),
('AM-001', 'YM-284', 1),
('AM-002', 'YM-014', 1),
('AM-002', 'YM-016', 1),
('AM-002', 'YM-021', 1),
('AM-002', 'YM-070', 1),
('AM-002', 'YM-105', 1),
('AM-002', 'YM-284', 1),
('AM-003', 'YM-012', 1),
('AM-003', 'YM-015', 1),
('AM-003', 'YM-075', 1),
('AM-003', 'YM-083', 1),
('AM-003', 'YM-109', 1),
('AM-003', 'YM-284', 1),
('AM-004', 'YM-019', 1),
('AM-004', 'YM-031', 1),
('AM-004', 'YM-053', 1),
('AM-004', 'YM-072', 1),
('AM-004', 'YM-169', 1),
('AM-004', 'YM-265', 1),
('AM-005', 'YM-026', 1),
('AM-005', 'YM-063', 1),
('AM-005', 'YM-071', 1),
('AM-005', 'YM-074', 1),
('AM-005', 'YM-094', 1),
('AM-006', 'YM-005', 1),
('AM-006', 'YM-091', 1),
('AM-006', 'YM-093', 1),
('AM-006', 'YM-105', 1),
('AM-006', 'YM-127', 1),
('AM-007', 'YM-017', 1),
('AM-007', 'YM-105', 1),
('AM-007', 'YM-107', 1),
('AM-007', 'YM-113', 1),
('AM-007', 'YM-144', 1),
('AM-007', 'YM-277', 1),
('AM-008', 'YM-015', 1),
('AM-008', 'YM-068', 1),
('AM-008', 'YM-093', 1),
('AM-008', 'YM-096', 1),
('AM-008', 'YM-160', 1),
('AM-009', 'YM-002', 1),
('AM-009', 'YM-008', 1),
('AM-009', 'YM-024', 1),
('AM-009', 'YM-084', 1),
('AM-009', 'YM-144', 1),
('AM-010', 'YM-081', 1),
('AM-010', 'YM-105', 1),
('AM-010', 'YM-127', 1),
('AM-010', 'YM-174', 1),
('AM-010', 'YM-268', 1),
('AM-010', 'YM-282', 1),
('AM-011', 'YM-007', 1),
('AM-011', 'YM-023', 1),
('AM-011', 'YM-068', 1),
('AM-011', 'YM-078', 1),
('AM-011', 'YM-083', 1),
('AM-012', 'YM-003', 1),
('AM-012', 'YM-022', 1),
('AM-012', 'YM-093', 1),
('AM-012', 'YM-166', 1),
('AM-012', 'YM-285', 1),
('AM-013', 'YM-016', 1),
('AM-013', 'YM-021', 1),
('AM-013', 'YM-024', 1),
('AM-013', 'YM-077', 1),
('AM-013', 'YM-135', 1),
('AM-014', 'YM-075', 1),
('AM-014', 'YM-081', 1),
('AM-014', 'YM-105', 1),
('AM-014', 'YM-166', 1),
('AM-014', 'YM-176', 1),
('AM-015', 'YM-001', 1),
('AM-015', 'YM-014', 1),
('AM-015', 'YM-020', 1),
('AM-015', 'YM-042', 1),
('AM-015', 'YM-109', 1),
('AM-016', 'YM-048', 1),
('AM-016', 'YM-063', 1),
('AM-016', 'YM-220', 1),
('AM-016', 'YM-241', 1),
('AM-016', 'YM-258', 1),
('AM-017', 'YM-026', 1),
('AM-017', 'YM-041', 1),
('AM-017', 'YM-049', 1),
('AM-017', 'YM-053', 1),
('AM-017', 'YM-242', 1),
('AM-018', 'YM-039', 1),
('AM-018', 'YM-046', 1),
('AM-018', 'YM-048', 1),
('AM-018', 'YM-239', 1),
('AM-018', 'YM-255', 1),
('AM-019', 'YM-012', 1),
('AM-019', 'YM-016', 1),
('AM-019', 'YM-021', 1),
('AM-019', 'YM-024', 1),
('AM-019', 'YM-074', 1),
('AM-019', 'YM-083', 1),
('AM-019', 'YM-105', 1),
('AM-019', 'YM-282', 1),
('AM-020', 'YM-017', 1),
('AM-020', 'YM-024', 1),
('AM-020', 'YM-068', 1),
('AM-020', 'YM-081', 1),
('AM-020', 'YM-107', 1),
('AM-020', 'YM-113', 1),
('AM-020', 'YM-144', 1),
('AM-020', 'YM-160', 1),
('AM-020', 'YM-277', 1),
('AM-021', 'YM-007', 1),
('AM-021', 'YM-015', 1),
('AM-021', 'YM-093', 1),
('AM-021', 'YM-096', 1),
('AM-021', 'YM-105', 1),
('AM-021', 'YM-164', 1),
('AM-021', 'YM-166', 1),
('AM-022', 'YM-079', 1),
('AM-022', 'YM-088', 1),
('AM-022', 'YM-131', 1),
('AM-022', 'YM-200', 1),
('AM-022', 'YM-268', 1),
('AM-023', 'YM-020', 1),
('AM-023', 'YM-055', 1),
('AM-023', 'YM-119', 1),
('AM-023', 'YM-150', 1),
('AM-023', 'YM-277', 1),
('AM-024', 'YM-036', 1),
('AM-024', 'YM-113', 1),
('AM-024', 'YM-253', 1),
('AM-024', 'YM-256', 1),
('AM-024', 'YM-257', 1),
('AM-025', 'YM-057', 1),
('AM-025', 'YM-058', 1),
('AM-025', 'YM-199', 1),
('AM-025', 'YM-250', 1),
('AM-025', 'YM-251', 1),
('AM-025', 'YM-260', 1),
('AM-025', 'YM-262', 1),
('AM-025', 'YM-263', 1),
('AM-025', 'YM-277', 1),
('AM-026', 'YM-026', 1),
('AM-026', 'YM-088', 1),
('AM-026', 'YM-200', 1),
('AM-026', 'YM-259', 1),
('AM-026', 'YM-263', 1),
('AM-026', 'YM-268', 1),
('AM-026', 'YM-272', 1),
('AM-027', 'YM-057', 1),
('AM-027', 'YM-261', 1),
('AM-027', 'YM-263', 1),
('AM-027', 'YM-274', 1),
('AM-027', 'YM-278', 1),
('AM-028', 'YM-068', 1),
('AM-028', 'YM-091', 1),
('AM-028', 'YM-093', 1),
('AM-028', 'YM-107', 1),
('AM-028', 'YM-127', 1),
('AM-029', 'YM-053', 1),
('AM-029', 'YM-083', 1),
('AM-029', 'YM-084', 1),
('AM-029', 'YM-145', 1),
('AM-029', 'YM-174', 1),
('AM-030', 'YM-002', 1),
('AM-030', 'YM-008', 1),
('AM-030', 'YM-096', 1),
('AM-030', 'YM-144', 1),
('AM-030', 'YM-166', 1),
('YM-290', 'YM-007', 1),
('YM-290', 'YM-021', 1),
('YM-290', 'YM-024', 1),
('YM-290', 'YM-064', 1),
('YM-290', 'YM-169', 1),
('YM-290', 'YM-284', 1),
('YM-291', 'YM-013', 1),
('YM-291', 'YM-016', 1),
('YM-291', 'YM-062', 1),
('YM-291', 'YM-075', 1),
('YM-291', 'YM-105', 1),
('YM-291', 'YM-284', 1),
('YM-292', 'YM-014', 1),
('YM-292', 'YM-015', 1),
('YM-292', 'YM-026', 1),
('YM-292', 'YM-068', 1),
('YM-292', 'YM-071', 1),
('YM-292', 'YM-284', 1),
('YM-293', 'YM-024', 1),
('YM-293', 'YM-047', 1),
('YM-293', 'YM-074', 1),
('YM-293', 'YM-094', 1),
('YM-293', 'YM-282', 1),
('YM-293', 'YM-284', 1),
('YM-294', 'YM-057', 1),
('YM-294', 'YM-058', 1),
('YM-294', 'YM-250', 1),
('YM-294', 'YM-251', 1),
('YM-294', 'YM-260', 1),
('YM-294', 'YM-262', 1),
('YM-294', 'YM-263', 1),
('YM-294', 'YM-277', 1),
('YM-294', 'YM-284', 1),
('YM-295', 'YM-024', 1),
('YM-295', 'YM-062', 1),
('YM-295', 'YM-094', 1),
('YM-295', 'YM-096', 1),
('YM-295', 'YM-169', 1),
('YM-295', 'YM-284', 1),
('YM-296', 'YM-013', 1),
('YM-296', 'YM-015', 1),
('YM-296', 'YM-105', 1),
('YM-296', 'YM-107', 1),
('YM-296', 'YM-113', 1),
('YM-296', 'YM-284', 1),
('YM-297', 'YM-023', 1),
('YM-297', 'YM-109', 1),
('YM-297', 'YM-139', 1),
('YM-297', 'YM-172', 1),
('YM-297', 'YM-282', 1),
('YM-297', 'YM-284', 1),
('YM-298', 'YM-014', 1),
('YM-298', 'YM-021', 1),
('YM-298', 'YM-024', 1),
('YM-298', 'YM-064', 1),
('YM-298', 'YM-135', 1),
('YM-298', 'YM-284', 1),
('YM-299', 'YM-015', 1),
('YM-299', 'YM-075', 1),
('YM-299', 'YM-081', 1),
('YM-299', 'YM-105', 1),
('YM-299', 'YM-134', 1),
('YM-299', 'YM-284', 1),
('YM-300', 'YM-016', 1),
('YM-300', 'YM-047', 1),
('YM-300', 'YM-068', 1),
('YM-300', 'YM-079', 1),
('YM-300', 'YM-083', 1),
('YM-300', 'YM-284', 1),
('YM-301', 'YM-049', 1),
('YM-301', 'YM-053', 1),
('YM-301', 'YM-220', 1),
('YM-301', 'YM-227', 1),
('YM-301', 'YM-241', 1),
('YM-301', 'YM-284', 1);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `menu_kategori`
--

CREATE TABLE `menu_kategori` (
  `kategori_id` tinyint NOT NULL,
  `kategori_adi` varchar(60) COLLATE utf8mb4_turkish_ci NOT NULL,
  `aciklama` varchar(255) COLLATE utf8mb4_turkish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Aylık menü kategorileri';

--
-- Tablo döküm verisi `menu_kategori`
--

INSERT INTO `menu_kategori` (`kategori_id`, `kategori_adi`, `aciklama`) VALUES
(1, 'Günlük Tabldot Menüleri', 'Ofis, fabrika ve okul için her gün hazırlanan, çorbadan tatlıya tam tabldot menüler.'),
(2, 'Kurumsal ve Personel Yemekleri', 'Personel yemekhaneleri ve kurumsal öğle yemekleri için dengeli, doyurucu menüler.'),
(3, 'Düğün ve Organizasyon Menüleri', 'Düğün, nişan ve büyük organizasyonlar için geleneksel ziyafet menüleri.'),
(4, 'Özel Gün ve Davet Menüleri', 'Doğum günü, bayram ve ev davetleri için özenle hazırlanan sofralar.'),
(5, 'Vejetaryen Menüleri', 'Et, tavuk ve balık içermeyen; sebze, bakliyat ve süt ürünleriyle hazırlanan menüler.'),
(6, 'Diyet ve Fit Menüleri', 'Az tuzlu, az yağlı, hafif pişirilmiş; hasta ve diyet beslenmesine uygun menüler.'),
(7, 'Açık Büfe Menüleri', 'Çok çeşitli sıcak yemek, salata ve tatlıdan oluşan açık büfe sofraları.'),
(8, 'Kokteyl ve Atıştırmalık Menüleri', 'Toplantı, lansman ve ayakta ikramlar için börek, hamur işi ve atıştırmalıklar.'),
(9, 'Kahvaltı ve Brunch Menüleri', 'Serpme kahvaltıdan hafif brunch tabaklarına sabah ve öğle ikramları.'),
(10, 'VIP ve Özel Catering Menüleri', 'Özel misafirler ve prestijli davetler için şef seçkisi menüler.');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `musteri`
--

CREATE TABLE `musteri` (
  `musteri_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `ad_firma` varchar(120) COLLATE utf8mb4_turkish_ci NOT NULL,
  `musteri_tipi` varchar(30) COLLATE utf8mb4_turkish_ci NOT NULL COMMENT 'Kurumsal, Okul, Hastane, Bireysel, Otel...',
  `yetkili_kisi` varchar(80) COLLATE utf8mb4_turkish_ci NOT NULL,
  `telefon` varchar(20) COLLATE utf8mb4_turkish_ci NOT NULL,
  `teslimat_adresi` varchar(255) COLLATE utf8mb4_turkish_ci NOT NULL,
  `eposta` varchar(120) COLLATE utf8mb4_turkish_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Müşteriler';

--
-- Tablo döküm verisi `musteri`
--

INSERT INTO `musteri` (`musteri_kodu`, `ad_firma`, `musteri_tipi`, `yetkili_kisi`, `telefon`, `teslimat_adresi`, `eposta`) VALUES
('MS-001', 'Ege Tekstil San. ve Tic. A.Ş.', 'Kurumsal', 'Hakan Yıldırım', '0232 346 18 52', 'Kemalpaşa OSB Mah. 3. Cadde No: 14, Kemalpaşa / İzmir', 'satinalma@egetekstil.example'),
('MS-002', 'Karşıyaka Gelişim Koleji', 'Okul', 'Elif Demirtaş', '0232 324 76 09', 'Bostanlı Mah. 1825 Sok. No: 7, Karşıyaka / İzmir', 'idare@karsiyakagelisim.example'),
('MS-003', 'Bornova Özel Şifa Hastanesi', 'Hastane', 'Murat Kaya', '0232 238 41 30', 'Kazımdirik Mah. Ankara Cad. No: 112, Bornova / İzmir', 'yemekhane@bornovasifa.example'),
('MS-004', 'Ayşe Özkan (Düğün Organizasyonu)', 'Bireysel', 'Ayşe Özkan', '0532 418 27 65', 'Alsancak Mah. 1469 Sok. No: 45 Kat: 3, Konak / İzmir', 'ayse.ozkan@ornek.example'),
('MS-005', 'Çeşme Marina Hotel', 'Otel', 'Serkan Aydın', '0232 814 52 90', 'Ilıca Mah. Sahil Yolu No: 3, Çeşme / İzmir', 'fb@cesmemarina.example'),
('MS-006', 'Teknopark Yazılım Ltd. Şti.', 'Kurumsal', 'Selin Çelik', '0232 227 63 84', 'Ege Üniversitesi Teknopark B Blok No: 21, Bornova / İzmir', 'ik@teknoparkyazilim.example'),
('MS-007', 'Nilüfer Hanım Huzurevi ve Yaşlı Bakım Merkezi', 'Huzurevi', 'Zeynep Arslan', '0232 345 09 17', 'Güzelyalı Mah. Bahçelievler Sok. No: 9, Konak / İzmir', 'yonetim@nilufer-huzurevi.example'),
('MS-008', 'Gediz İnşaat Taahhüt A.Ş.', 'Kurumsal (Şantiye)', 'Mustafa Erdem', '0232 513 36 48', 'Çiğli Atatürk Organize Sanayi Bölgesi, Şantiye Sahası, Çiğli / İzmir', 'santiye@gedizinsaat.example'),
('MS-009', 'Burak Tunç', 'Bireysel', 'Burak Tunç', '0232 311 72 05', 'Mithatpaşa Mah. Tekelioğlu Cad. No: 58, Balçova / İzmir', 'burak.tunc@ornek.example'),
('MS-010', 'Deniz Kaya (Nişan Yemeği)', 'Bireysel', 'Deniz Kaya', '0505 972 14 38', 'Mavişehir Mah. 6165 Sok. No: 12 Kat: 2, Karşıyaka / İzmir', 'deniz.kaya@ornek.example'),
('MS-011', 'yorgancılar otel', 'Otel', 'melek yorgancı', '05370210255', 'izmir', 'melek.yrganc@gmail.com'),
('MS-012', 'Büşra Nur Cengiz', 'Bireysel', 'büşra nur cengiz', '05345251425', 'adatepe mahallesi 3/11.sokak kat 2 daire 4 buca/İzmir', 'busranurcngz2005@gmail.com');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `recete`
--

CREATE TABLE `recete` (
  `recete_id` int NOT NULL,
  `yemek_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `hammadde_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `miktar` decimal(12,4) NOT NULL COMMENT 'Porsiyon başına miktar (hammaddenin biriminde)'
) ;

--
-- Tablo döküm verisi `recete`
--

INSERT INTO `recete` (`recete_id`, `yemek_kodu`, `hammadde_kodu`, `miktar`) VALUES
(1, 'YM-001', 'HM-069', 0.0400),
(2, 'YM-001', 'HM-030', 0.0300),
(3, 'YM-001', 'HM-036', 0.0300),
(4, 'YM-001', 'HM-055', 0.0200),
(5, 'YM-001', 'HM-116', 0.0100),
(6, 'YM-001', 'HM-122', 0.0500),
(7, 'YM-001', 'HM-119', 0.0080),
(8, 'YM-001', 'HM-097', 0.0020),
(9, 'YM-002', 'HM-132', 0.0400),
(10, 'YM-002', 'HM-116', 0.0150),
(11, 'YM-002', 'HM-122', 0.0600),
(12, 'YM-002', 'HM-119', 0.0100),
(13, 'YM-002', 'HM-030', 0.0200),
(14, 'YM-002', 'HM-097', 0.0020),
(15, 'YM-285', 'HM-132', 0.0400),
(16, 'YM-285', 'HM-127', 0.0100),
(17, 'YM-285', 'HM-030', 0.0200),
(18, 'YM-285', 'HM-116', 0.0100),
(19, 'YM-285', 'HM-119', 0.0080),
(20, 'YM-285', 'HM-097', 0.0020),
(21, 'YM-015', 'HM-073', 0.0200),
(22, 'YM-015', 'HM-117', 0.0600),
(23, 'YM-015', 'HM-116', 0.0080),
(24, 'YM-015', 'HM-107', 0.2500),
(25, 'YM-015', 'HM-119', 0.0080),
(26, 'YM-015', 'HM-066', 0.0005),
(27, 'YM-015', 'HM-097', 0.0020),
(28, 'YM-016', 'HM-141', 0.0350),
(29, 'YM-016', 'HM-012', 0.0100),
(30, 'YM-016', 'HM-073', 0.0080),
(31, 'YM-016', 'HM-055', 0.0200),
(32, 'YM-016', 'HM-082', 0.0100),
(33, 'YM-016', 'HM-062', 0.0100),
(34, 'YM-016', 'HM-066', 0.0005),
(35, 'YM-016', 'HM-139', 0.0005),
(36, 'YM-016', 'HM-097', 0.0020),
(37, 'YM-017', 'HM-017', 0.0300),
(38, 'YM-017', 'HM-116', 0.0100),
(39, 'YM-017', 'HM-117', 0.0400),
(40, 'YM-017', 'HM-107', 0.2500),
(41, 'YM-017', 'HM-119', 0.0100),
(42, 'YM-017', 'HM-097', 0.0020),
(43, 'YM-018', 'HM-127', 0.0200),
(44, 'YM-018', 'HM-022', 0.0300),
(45, 'YM-018', 'HM-082', 0.0080),
(46, 'YM-018', 'HM-062', 0.0080),
(47, 'YM-018', 'HM-097', 0.0020),
(48, 'YM-019', 'HM-036', 0.0400),
(49, 'YM-019', 'HM-069', 0.0400),
(50, 'YM-019', 'HM-030', 0.0300),
(51, 'YM-019', 'HM-022', 0.0300),
(52, 'YM-019', 'HM-055', 0.0200),
(53, 'YM-019', 'HM-062', 0.0080),
(54, 'YM-019', 'HM-097', 0.0020),
(55, 'YM-172', 'HM-069', 0.0500),
(56, 'YM-172', 'HM-030', 0.0300),
(57, 'YM-172', 'HM-047', 0.0300),
(58, 'YM-172', 'HM-072', 0.0300),
(59, 'YM-172', 'HM-055', 0.0200),
(60, 'YM-172', 'HM-062', 0.0080),
(61, 'YM-172', 'HM-097', 0.0020),
(62, 'YM-049', 'HM-141', 0.0400),
(63, 'YM-049', 'HM-030', 0.0200),
(64, 'YM-049', 'HM-069', 0.0200),
(65, 'YM-049', 'HM-055', 0.0200),
(66, 'YM-049', 'HM-110', 0.0060),
(67, 'YM-049', 'HM-097', 0.0010),
(68, 'YM-064', 'HM-141', 0.0400),
(69, 'YM-064', 'HM-030', 0.0250),
(70, 'YM-064', 'HM-069', 0.0250),
(71, 'YM-064', 'HM-055', 0.0250),
(72, 'YM-064', 'HM-062', 0.0100),
(73, 'YM-064', 'HM-097', 0.0020),
(74, 'YM-048', 'HM-022', 0.1200),
(75, 'YM-048', 'HM-116', 0.0080),
(76, 'YM-048', 'HM-055', 0.0200),
(77, 'YM-048', 'HM-110', 0.0060),
(78, 'YM-048', 'HM-097', 0.0020),
(79, 'YM-094', 'HM-142', 0.0350),
(80, 'YM-094', 'HM-082', 0.0080),
(81, 'YM-094', 'HM-062', 0.0100),
(82, 'YM-094', 'HM-066', 0.0005),
(83, 'YM-094', 'HM-097', 0.0020),
(84, 'YM-091', 'HM-061', 0.0600),
(85, 'YM-091', 'HM-116', 0.0150),
(86, 'YM-091', 'HM-122', 0.0800),
(87, 'YM-091', 'HM-119', 0.0120),
(88, 'YM-091', 'HM-055', 0.0200),
(89, 'YM-091', 'HM-097', 0.0020),
(90, 'YM-176', 'HM-143', 0.0800),
(91, 'YM-176', 'HM-069', 0.0400),
(92, 'YM-176', 'HM-055', 0.0200),
(93, 'YM-176', 'HM-122', 0.0500),
(94, 'YM-176', 'HM-116', 0.0100),
(95, 'YM-176', 'HM-062', 0.0080),
(96, 'YM-176', 'HM-097', 0.0020),
(97, 'YM-174', 'HM-022', 0.1200),
(98, 'YM-174', 'HM-116', 0.0120),
(99, 'YM-174', 'HM-122', 0.0600),
(100, 'YM-174', 'HM-119', 0.0100),
(101, 'YM-174', 'HM-082', 0.0050),
(102, 'YM-174', 'HM-097', 0.0020),
(103, 'YM-078', 'HM-022', 0.1200),
(104, 'YM-078', 'HM-116', 0.0120),
(105, 'YM-078', 'HM-122', 0.0500),
(106, 'YM-078', 'HM-112', 0.0150),
(107, 'YM-078', 'HM-119', 0.0100),
(108, 'YM-078', 'HM-097', 0.0020),
(109, 'YM-003', 'HM-017', 0.1000),
(110, 'YM-003', 'HM-030', 0.0300),
(111, 'YM-003', 'HM-069', 0.0400),
(112, 'YM-003', 'HM-055', 0.0300),
(113, 'YM-003', 'HM-116', 0.0100),
(114, 'YM-003', 'HM-107', 0.2500),
(115, 'YM-003', 'HM-058', 0.0100),
(116, 'YM-003', 'HM-062', 0.0100),
(117, 'YM-003', 'HM-097', 0.0030),
(118, 'YM-005', 'HM-017', 0.1200),
(119, 'YM-005', 'HM-021', 0.0400),
(120, 'YM-005', 'HM-022', 0.0500),
(121, 'YM-005', 'HM-055', 0.0400),
(122, 'YM-005', 'HM-062', 0.0150),
(123, 'YM-005', 'HM-039', 0.0005),
(124, 'YM-005', 'HM-097', 0.0030),
(125, 'YM-007', 'HM-017', 0.1200),
(126, 'YM-007', 'HM-069', 0.0800),
(127, 'YM-007', 'HM-030', 0.0300),
(128, 'YM-007', 'HM-055', 0.0300),
(129, 'YM-007', 'HM-082', 0.0100),
(130, 'YM-007', 'HM-062', 0.0120),
(131, 'YM-007', 'HM-097', 0.0030),
(132, 'YM-008', 'HM-017', 0.1100),
(133, 'YM-008', 'HM-069', 0.0800),
(134, 'YM-008', 'HM-030', 0.0300),
(135, 'YM-008', 'HM-009', 0.0300),
(136, 'YM-008', 'HM-055', 0.0300),
(137, 'YM-008', 'HM-082', 0.0100),
(138, 'YM-008', 'HM-062', 0.0120),
(139, 'YM-008', 'HM-097', 0.0030),
(140, 'YM-011', 'HM-017', 0.1000),
(141, 'YM-011', 'HM-127', 0.0300),
(142, 'YM-011', 'HM-022', 0.0500),
(143, 'YM-011', 'HM-021', 0.0300),
(144, 'YM-011', 'HM-055', 0.0300),
(145, 'YM-011', 'HM-082', 0.0100),
(146, 'YM-011', 'HM-062', 0.0120),
(147, 'YM-011', 'HM-097', 0.0030),
(148, 'YM-012', 'HM-017', 0.1000),
(149, 'YM-012', 'HM-205', 0.0200),
(150, 'YM-012', 'HM-055', 0.0200),
(151, 'YM-012', 'HM-107', 0.1000),
(152, 'YM-012', 'HM-029', 0.0100),
(153, 'YM-012', 'HM-049', 0.0005),
(154, 'YM-012', 'HM-002', 0.0100),
(155, 'YM-012', 'HM-097', 0.0030),
(156, 'YM-071', 'HM-017', 0.1000),
(157, 'YM-071', 'HM-205', 0.0200),
(158, 'YM-071', 'HM-055', 0.0200),
(159, 'YM-071', 'HM-022', 0.0400),
(160, 'YM-071', 'HM-082', 0.0100),
(161, 'YM-071', 'HM-116', 0.0100),
(162, 'YM-071', 'HM-002', 0.0300),
(163, 'YM-071', 'HM-097', 0.0030),
(164, 'YM-065', 'HM-068', 0.0600),
(165, 'YM-065', 'HM-017', 0.0600),
(166, 'YM-065', 'HM-055', 0.0300),
(167, 'YM-065', 'HM-082', 0.0100),
(168, 'YM-065', 'HM-062', 0.0120),
(169, 'YM-065', 'HM-097', 0.0030),
(170, 'YM-070', 'HM-053', 0.0700),
(171, 'YM-070', 'HM-017', 0.0600),
(172, 'YM-070', 'HM-055', 0.0300),
(173, 'YM-070', 'HM-022', 0.0300),
(174, 'YM-070', 'HM-082', 0.0100),
(175, 'YM-070', 'HM-062', 0.0120),
(176, 'YM-070', 'HM-097', 0.0030),
(177, 'YM-280', 'HM-017', 0.1200),
(178, 'YM-280', 'HM-055', 0.0300),
(179, 'YM-280', 'HM-022', 0.0500),
(180, 'YM-280', 'HM-062', 0.0120),
(181, 'YM-280', 'HM-097', 0.0030),
(182, 'YM-107', 'HM-115', 0.1300),
(183, 'YM-107', 'HM-055', 0.0300),
(184, 'YM-107', 'HM-022', 0.0500),
(185, 'YM-107', 'HM-062', 0.0120),
(186, 'YM-107', 'HM-097', 0.0030),
(187, 'YM-072', 'HM-132', 0.1300),
(188, 'YM-072', 'HM-021', 0.0400),
(189, 'YM-072', 'HM-022', 0.0500),
(190, 'YM-072', 'HM-055', 0.0300),
(191, 'YM-072', 'HM-062', 0.0150),
(192, 'YM-072', 'HM-097', 0.0030),
(193, 'YM-275', 'HM-132', 0.1300),
(194, 'YM-275', 'HM-021', 0.0400),
(195, 'YM-275', 'HM-022', 0.0500),
(196, 'YM-275', 'HM-055', 0.0300),
(197, 'YM-275', 'HM-062', 0.0150),
(198, 'YM-275', 'HM-097', 0.0030),
(199, 'YM-283', 'HM-132', 0.1300),
(200, 'YM-283', 'HM-061', 0.0500),
(201, 'YM-283', 'HM-021', 0.0300),
(202, 'YM-283', 'HM-055', 0.0300),
(203, 'YM-283', 'HM-062', 0.0150),
(204, 'YM-283', 'HM-097', 0.0030),
(205, 'YM-062', 'HM-121', 0.2500),
(206, 'YM-062', 'HM-069', 0.1000),
(207, 'YM-062', 'HM-062', 0.0100),
(208, 'YM-062', 'HM-082', 0.0050),
(209, 'YM-062', 'HM-045', 0.0005),
(210, 'YM-062', 'HM-097', 0.0030),
(211, 'YM-066', 'HM-121', 0.2500),
(212, 'YM-066', 'HM-069', 0.0800),
(213, 'YM-066', 'HM-030', 0.0400),
(214, 'YM-066', 'HM-021', 0.0300),
(215, 'YM-066', 'HM-002', 0.0100),
(216, 'YM-066', 'HM-097', 0.0030),
(217, 'YM-282', 'HM-132', 0.1400),
(218, 'YM-282', 'HM-116', 0.0150),
(219, 'YM-282', 'HM-107', 0.2500),
(220, 'YM-282', 'HM-029', 0.0300),
(221, 'YM-282', 'HM-002', 0.0400),
(222, 'YM-282', 'HM-097', 0.0030),
(223, 'YM-159', 'HM-132', 0.1400),
(224, 'YM-159', 'HM-116', 0.0150),
(225, 'YM-159', 'HM-107', 0.2500),
(226, 'YM-159', 'HM-029', 0.0300),
(227, 'YM-159', 'HM-002', 0.0400),
(228, 'YM-159', 'HM-164', 0.0800),
(229, 'YM-159', 'HM-097', 0.0030),
(230, 'YM-160', 'HM-132', 0.1500),
(231, 'YM-160', 'HM-021', 0.0300),
(232, 'YM-160', 'HM-022', 0.0400),
(233, 'YM-160', 'HM-002', 0.0100),
(234, 'YM-160', 'HM-133', 1.0000),
(235, 'YM-160', 'HM-124', 0.0600),
(236, 'YM-160', 'HM-097', 0.0030),
(237, 'YM-164', 'HM-135', 0.1400),
(238, 'YM-164', 'HM-022', 0.0500),
(239, 'YM-164', 'HM-081', 0.0400),
(240, 'YM-164', 'HM-205', 0.0500),
(241, 'YM-061', 'HM-126', 0.2000),
(242, 'YM-061', 'HM-116', 0.0200),
(243, 'YM-061', 'HM-002', 0.0400),
(244, 'YM-061', 'HM-058', 0.0200),
(245, 'YM-061', 'HM-097', 0.0030),
(246, 'YM-145', 'HM-126', 0.2000),
(247, 'YM-145', 'HM-022', 0.0500),
(248, 'YM-145', 'HM-055', 0.0300),
(249, 'YM-145', 'HM-058', 0.0200),
(250, 'YM-145', 'HM-110', 0.0100),
(251, 'YM-145', 'HM-097', 0.0030),
(252, 'YM-082', 'HM-118', 0.1500),
(253, 'YM-082', 'HM-116', 0.0200),
(254, 'YM-082', 'HM-002', 0.0500),
(255, 'YM-082', 'HM-055', 0.0300),
(256, 'YM-082', 'HM-139', 0.0010),
(257, 'YM-082', 'HM-097', 0.0030),
(258, 'YM-051', 'HM-017', 0.1000),
(259, 'YM-051', 'HM-030', 0.0300),
(260, 'YM-051', 'HM-069', 0.0500),
(261, 'YM-051', 'HM-055', 0.0200),
(262, 'YM-051', 'HM-097', 0.0020),
(263, 'YM-052', 'HM-017', 0.1000),
(264, 'YM-052', 'HM-055', 0.0200),
(265, 'YM-052', 'HM-107', 0.1000),
(266, 'YM-052', 'HM-097', 0.0020),
(267, 'YM-115', 'HM-132', 0.1300),
(268, 'YM-115', 'HM-021', 0.0400),
(269, 'YM-115', 'HM-022', 0.0500),
(270, 'YM-115', 'HM-055', 0.0300),
(271, 'YM-115', 'HM-110', 0.0100),
(272, 'YM-115', 'HM-097', 0.0020),
(273, 'YM-132', 'HM-031', 0.1300),
(274, 'YM-132', 'HM-021', 0.0400),
(275, 'YM-132', 'HM-022', 0.0500),
(276, 'YM-132', 'HM-055', 0.0300),
(277, 'YM-132', 'HM-110', 0.0100),
(278, 'YM-132', 'HM-097', 0.0020),
(279, 'YM-241', 'HM-132', 0.1500),
(280, 'YM-241', 'HM-030', 0.0400),
(281, 'YM-241', 'HM-110', 0.0080),
(282, 'YM-241', 'HM-097', 0.0020),
(283, 'YM-242', 'HM-126', 0.2000),
(284, 'YM-242', 'HM-058', 0.0200),
(285, 'YM-242', 'HM-022', 0.0500),
(286, 'YM-242', 'HM-110', 0.0080),
(287, 'YM-242', 'HM-097', 0.0020),
(288, 'YM-239', 'HM-132', 0.1500),
(289, 'YM-239', 'HM-021', 0.0300),
(290, 'YM-239', 'HM-022', 0.0300),
(291, 'YM-239', 'HM-110', 0.0080),
(292, 'YM-239', 'HM-133', 1.0000),
(293, 'YM-238', 'HM-179', 0.2500),
(294, 'YM-238', 'HM-110', 0.0080),
(295, 'YM-238', 'HM-097', 0.0020),
(296, 'YM-240', 'HM-017', 0.1000),
(297, 'YM-240', 'HM-055', 0.0300),
(298, 'YM-240', 'HM-022', 0.0500),
(299, 'YM-240', 'HM-110', 0.0100),
(300, 'YM-240', 'HM-097', 0.0020),
(301, 'YM-013', 'HM-012', 0.0700),
(302, 'YM-013', 'HM-022', 0.0300),
(303, 'YM-013', 'HM-021', 0.0200),
(304, 'YM-013', 'HM-055', 0.0200),
(305, 'YM-013', 'HM-082', 0.0050),
(306, 'YM-013', 'HM-062', 0.0120),
(307, 'YM-013', 'HM-097', 0.0030),
(308, 'YM-077', 'HM-012', 0.0600),
(309, 'YM-077', 'HM-104', 0.0200),
(310, 'YM-077', 'HM-055', 0.0200),
(311, 'YM-077', 'HM-062', 0.0120),
(312, 'YM-077', 'HM-097', 0.0030),
(313, 'YM-014', 'HM-073', 0.0700),
(314, 'YM-014', 'HM-068', 0.0300),
(315, 'YM-014', 'HM-062', 0.0120),
(316, 'YM-014', 'HM-097', 0.0030),
(317, 'YM-169', 'HM-073', 0.0700),
(318, 'YM-169', 'HM-127', 0.0150),
(319, 'YM-169', 'HM-062', 0.0120),
(320, 'YM-169', 'HM-097', 0.0030),
(321, 'YM-083', 'HM-073', 0.0700),
(322, 'YM-083', 'HM-030', 0.0200),
(323, 'YM-083', 'HM-009', 0.0200),
(324, 'YM-083', 'HM-131', 0.0200),
(325, 'YM-083', 'HM-062', 0.0120),
(326, 'YM-083', 'HM-097', 0.0030),
(327, 'YM-093', 'HM-073', 0.0700),
(328, 'YM-093', 'HM-056', 0.0050),
(329, 'YM-093', 'HM-014', 0.0040),
(330, 'YM-093', 'HM-119', 0.0100),
(331, 'YM-093', 'HM-055', 0.0200),
(332, 'YM-093', 'HM-092', 0.0003),
(333, 'YM-093', 'HM-097', 0.0030),
(334, 'YM-144', 'HM-073', 0.0700),
(335, 'YM-144', 'HM-068', 0.0300),
(336, 'YM-144', 'HM-017', 0.0300),
(337, 'YM-144', 'HM-119', 0.0120),
(338, 'YM-144', 'HM-097', 0.0030),
(339, 'YM-220', 'HM-073', 0.0500),
(340, 'YM-220', 'HM-110', 0.0060),
(341, 'YM-220', 'HM-097', 0.0020),
(342, 'YM-060', 'HM-059', 0.0900),
(343, 'YM-060', 'HM-112', 0.0300),
(344, 'YM-060', 'HM-119', 0.0100),
(345, 'YM-060', 'HM-097', 0.0030),
(346, 'YM-074', 'HM-059', 0.0900),
(347, 'YM-074', 'HM-022', 0.0800),
(348, 'YM-074', 'HM-082', 0.0100),
(349, 'YM-074', 'HM-062', 0.0100),
(350, 'YM-074', 'HM-097', 0.0030),
(351, 'YM-139', 'HM-059', 0.0900),
(352, 'YM-139', 'HM-022', 0.0800),
(353, 'YM-139', 'HM-082', 0.0100),
(354, 'YM-139', 'HM-062', 0.0100),
(355, 'YM-139', 'HM-097', 0.0030),
(356, 'YM-081', 'HM-059', 0.0800),
(357, 'YM-081', 'HM-112', 0.0300),
(358, 'YM-081', 'HM-122', 0.0600),
(359, 'YM-081', 'HM-107', 0.2500),
(360, 'YM-081', 'HM-119', 0.0100),
(361, 'YM-081', 'HM-116', 0.0100),
(362, 'YM-081', 'HM-097', 0.0030),
(363, 'YM-046', 'HM-059', 0.0800),
(364, 'YM-046', 'HM-110', 0.0050),
(365, 'YM-046', 'HM-097', 0.0020),
(366, 'YM-135', 'HM-021', 0.1500),
(367, 'YM-135', 'HM-073', 0.0300),
(368, 'YM-135', 'HM-055', 0.0400),
(369, 'YM-135', 'HM-022', 0.0400),
(370, 'YM-135', 'HM-110', 0.0200),
(371, 'YM-135', 'HM-123', 0.1000),
(372, 'YM-135', 'HM-066', 0.0003),
(373, 'YM-135', 'HM-056', 0.0030),
(374, 'YM-135', 'HM-014', 0.0020),
(375, 'YM-166', 'HM-136', 0.0500),
(376, 'YM-166', 'HM-073', 0.0300),
(377, 'YM-166', 'HM-055', 0.0300),
(378, 'YM-166', 'HM-110', 0.0150),
(379, 'YM-166', 'HM-066', 0.0003),
(380, 'YM-166', 'HM-058', 0.0100),
(381, 'YM-134', 'HM-072', 0.1500),
(382, 'YM-134', 'HM-030', 0.0300),
(383, 'YM-134', 'HM-073', 0.0100),
(384, 'YM-134', 'HM-110', 0.0200),
(385, 'YM-134', 'HM-058', 0.0100),
(386, 'YM-039', 'HM-033', 0.2000),
(387, 'YM-039', 'HM-055', 0.0300),
(388, 'YM-039', 'HM-073', 0.0100),
(389, 'YM-039', 'HM-110', 0.0100),
(390, 'YM-040', 'HM-070', 0.1800),
(391, 'YM-040', 'HM-022', 0.0600),
(392, 'YM-040', 'HM-055', 0.0300),
(393, 'YM-040', 'HM-110', 0.0100),
(394, 'YM-041', 'HM-036', 0.2000),
(395, 'YM-041', 'HM-022', 0.0500),
(396, 'YM-041', 'HM-055', 0.0200),
(397, 'YM-041', 'HM-110', 0.0100),
(398, 'YM-042', 'HM-093', 0.1500),
(399, 'YM-042', 'HM-022', 0.0500),
(400, 'YM-042', 'HM-055', 0.0300),
(401, 'YM-042', 'HM-110', 0.0120),
(402, 'YM-043', 'HM-165', 0.1300),
(403, 'YM-043', 'HM-022', 0.0500),
(404, 'YM-043', 'HM-055', 0.0300),
(405, 'YM-043', 'HM-110', 0.0120),
(406, 'YM-043', 'HM-058', 0.0100),
(407, 'YM-054', 'HM-069', 0.2000),
(408, 'YM-054', 'HM-017', 0.0500),
(409, 'YM-054', 'HM-055', 0.0300),
(410, 'YM-054', 'HM-022', 0.0500),
(411, 'YM-054', 'HM-062', 0.0100),
(412, 'YM-054', 'HM-097', 0.0030),
(413, 'YM-109', 'HM-069', 0.1200),
(414, 'YM-109', 'HM-055', 0.0200),
(415, 'YM-109', 'HM-110', 0.0100),
(416, 'YM-109', 'HM-123', 0.0500),
(417, 'YM-109', 'HM-058', 0.0100),
(418, 'YM-109', 'HM-097', 0.0020),
(419, 'YM-076', 'HM-070', 0.1500),
(420, 'YM-076', 'HM-017', 0.0600),
(421, 'YM-076', 'HM-022', 0.0500),
(422, 'YM-076', 'HM-055', 0.0300),
(423, 'YM-076', 'HM-002', 0.0300),
(424, 'YM-076', 'HM-097', 0.0030),
(425, 'YM-059', 'HM-036', 0.1500),
(426, 'YM-059', 'HM-017', 0.0500),
(427, 'YM-059', 'HM-055', 0.0300),
(428, 'YM-059', 'HM-022', 0.0500),
(429, 'YM-059', 'HM-117', 0.0500),
(430, 'YM-059', 'HM-002', 0.0200),
(431, 'YM-059', 'HM-097', 0.0030),
(432, 'YM-068', 'HM-053', 0.0500),
(433, 'YM-068', 'HM-055', 0.0300),
(434, 'YM-068', 'HM-022', 0.0400),
(435, 'YM-068', 'HM-123', 0.0500),
(436, 'YM-068', 'HM-110', 0.0100),
(437, 'YM-068', 'HM-084', 0.0100),
(438, 'YM-068', 'HM-107', 0.5000),
(439, 'YM-068', 'HM-097', 0.0020),
(440, 'YM-105', 'HM-063', 0.2500),
(441, 'YM-105', 'HM-022', 0.0500),
(442, 'YM-105', 'HM-081', 0.0500),
(443, 'YM-105', 'HM-110', 0.0050),
(444, 'YM-105', 'HM-058', 0.0050),
(445, 'YM-105', 'HM-097', 0.0010),
(446, 'YM-053', 'HM-063', 0.2500),
(447, 'YM-053', 'HM-022', 0.0500),
(448, 'YM-053', 'HM-081', 0.0500),
(449, 'YM-053', 'HM-030', 0.0200),
(450, 'YM-053', 'HM-110', 0.0040),
(451, 'YM-053', 'HM-058', 0.0100),
(452, 'YM-063', 'HM-048', 0.0500),
(453, 'YM-063', 'HM-057', 0.0500),
(454, 'YM-063', 'HM-030', 0.0300),
(455, 'YM-063', 'HM-110', 0.0040),
(456, 'YM-063', 'HM-058', 0.0100),
(457, 'YM-024', 'HM-117', 0.1000),
(458, 'YM-024', 'HM-081', 0.0500),
(459, 'YM-024', 'HM-066', 0.0003),
(460, 'YM-024', 'HM-097', 0.0010),
(461, 'YM-265', 'HM-117', 0.1000),
(462, 'YM-289', 'HM-114', 1.0000),
(463, 'YM-025', 'HM-096', 0.0400),
(464, 'YM-279', 'HM-130', 0.0400),
(465, 'YM-119', 'HM-106', 0.0800),
(466, 'YM-119', 'HM-007', 0.0400),
(467, 'YM-119', 'HM-107', 0.2500),
(468, 'YM-119', 'HM-122', 0.0300),
(469, 'YM-119', 'HM-002', 0.0200),
(470, 'YM-079', 'HM-106', 0.0800),
(471, 'YM-079', 'HM-033', 0.0600),
(472, 'YM-079', 'HM-007', 0.0200),
(473, 'YM-079', 'HM-107', 0.2500),
(474, 'YM-079', 'HM-122', 0.0300),
(475, 'YM-079', 'HM-002', 0.0200),
(476, 'YM-055', 'HM-106', 0.0800),
(477, 'YM-055', 'HM-069', 0.0800),
(478, 'YM-055', 'HM-055', 0.0200),
(479, 'YM-055', 'HM-107', 0.2500),
(480, 'YM-055', 'HM-122', 0.0300),
(481, 'YM-055', 'HM-002', 0.0200),
(482, 'YM-088', 'HM-064', 0.0800),
(483, 'YM-088', 'HM-007', 0.0400),
(484, 'YM-088', 'HM-107', 0.2500),
(485, 'YM-088', 'HM-123', 0.0500),
(486, 'YM-131', 'HM-194', 3.0000),
(487, 'YM-150', 'HM-129', 1.0000),
(488, 'YM-150', 'HM-017', 0.0800),
(489, 'YM-150', 'HM-055', 0.0300),
(490, 'YM-150', 'HM-022', 0.0300),
(491, 'YM-150', 'HM-021', 0.0200),
(492, 'YM-200', 'HM-197', 1.0000),
(493, 'YM-199', 'HM-195', 1.0000),
(494, 'YM-284', 'HM-205', 0.0800),
(495, 'YM-021', 'HM-122', 0.2000),
(496, 'YM-021', 'HM-073', 0.0200),
(497, 'YM-021', 'HM-146', 0.0350),
(498, 'YM-021', 'HM-067', 0.0050),
(499, 'YM-021', 'HM-101', 0.0003),
(500, 'YM-047', 'HM-122', 0.2000),
(501, 'YM-047', 'HM-146', 0.0300),
(502, 'YM-047', 'HM-074', 0.0100),
(503, 'YM-047', 'HM-067', 0.0100),
(504, 'YM-047', 'HM-101', 0.0003),
(505, 'YM-075', 'HM-035', 0.0400),
(506, 'YM-075', 'HM-146', 0.0400),
(507, 'YM-075', 'HM-119', 0.0200),
(508, 'YM-075', 'HM-122', 0.0800),
(509, 'YM-022', 'HM-036', 0.2500),
(510, 'YM-022', 'HM-146', 0.0600),
(511, 'YM-022', 'HM-013', 0.0150),
(512, 'YM-023', 'HM-003', 0.2500),
(513, 'YM-023', 'HM-146', 0.0600),
(514, 'YM-023', 'HM-013', 0.0150),
(515, 'YM-023', 'HM-148', 0.0200),
(516, 'YM-020', 'HM-116', 0.0400),
(517, 'YM-020', 'HM-035', 0.0200),
(518, 'YM-020', 'HM-146', 0.0600),
(519, 'YM-020', 'HM-062', 0.0200),
(520, 'YM-020', 'HM-107', 0.2500),
(521, 'YM-020', 'HM-028', 0.0050),
(522, 'YM-096', 'HM-046', 0.1200),
(523, 'YM-129', 'HM-035', 0.0400),
(524, 'YM-129', 'HM-116', 0.0100),
(525, 'YM-129', 'HM-146', 0.0700),
(526, 'YM-129', 'HM-107', 0.5000),
(527, 'YM-129', 'HM-117', 0.0300),
(528, 'YM-129', 'HM-002', 0.0200),
(529, 'YM-113', 'HM-207', 0.0700),
(530, 'YM-286', 'HM-207', 0.0700),
(531, 'YM-101', 'HM-001', 0.0200),
(532, 'YM-101', 'HM-068', 0.0100),
(533, 'YM-101', 'HM-053', 0.0100),
(534, 'YM-101', 'HM-054', 0.0100),
(535, 'YM-101', 'HM-113', 0.0100),
(536, 'YM-101', 'HM-056', 0.0050),
(537, 'YM-101', 'HM-013', 0.0050),
(538, 'YM-101', 'HM-146', 0.0300),
(539, 'YM-122', 'HM-090', 0.0600),
(540, 'YM-188', 'HM-157', 0.0800),
(541, 'YM-184', 'HM-122', 0.2000),
(542, 'YM-184', 'HM-035', 0.0200),
(543, 'YM-184', 'HM-146', 0.0300),
(544, 'YM-184', 'HM-038', 0.0050),
(545, 'YM-084', 'HM-122', 0.1500),
(546, 'YM-084', 'HM-146', 0.0300),
(547, 'YM-084', 'HM-038', 0.0100),
(548, 'YM-084', 'HM-160', 0.0200),
(549, 'YM-084', 'HM-107', 0.2500),
(550, 'YM-084', 'HM-067', 0.0100),
(551, 'YM-127', 'HM-116', 0.0200),
(552, 'YM-127', 'HM-107', 0.5000),
(553, 'YM-127', 'HM-119', 0.0150),
(554, 'YM-127', 'HM-122', 0.0800),
(555, 'YM-127', 'HM-146', 0.0300),
(556, 'YM-127', 'HM-160', 0.0300),
(557, 'YM-127', 'HM-067', 0.0100),
(558, 'YM-056', 'HM-003', 0.0800),
(559, 'YM-056', 'HM-146', 0.0250),
(560, 'YM-056', 'HM-092', 0.0003),
(561, 'YM-080', 'HM-111', 0.0800),
(562, 'YM-080', 'HM-146', 0.0250),
(563, 'YM-080', 'HM-092', 0.0003),
(564, 'YM-104', 'HM-023', 0.0800),
(565, 'YM-104', 'HM-146', 0.0250),
(566, 'YM-089', 'HM-044', 0.0800),
(567, 'YM-089', 'HM-146', 0.0250),
(568, 'YM-086', 'HM-016', 0.0800),
(569, 'YM-086', 'HM-146', 0.0250),
(570, 'YM-098', 'HM-102', 0.0800),
(571, 'YM-098', 'HM-146', 0.0300),
(572, 'YM-073', 'HM-054', 0.0500),
(573, 'YM-073', 'HM-146', 0.0250),
(574, 'YM-111', 'HM-100', 0.0800),
(575, 'YM-111', 'HM-146', 0.0250),
(576, 'YM-121', 'HM-102', 0.0600),
(577, 'YM-121', 'HM-146', 0.0300),
(578, 'YM-276', 'HM-178', 0.0500),
(579, 'YM-276', 'HM-146', 0.0250),
(580, 'YM-026', 'HM-111', 0.1500),
(581, 'YM-027', 'HM-100', 0.1500),
(582, 'YM-028', 'HM-088', 0.1800),
(583, 'YM-029', 'HM-023', 0.1500),
(584, 'YM-030', 'HM-060', 0.1500),
(585, 'YM-031', 'HM-075', 0.2000),
(586, 'YM-032', 'HM-147', 0.1500),
(587, 'YM-033', 'HM-043', 0.3000),
(588, 'YM-034', 'HM-042', 0.4000),
(589, 'YM-035', 'HM-050', 0.1200),
(590, 'YM-036', 'HM-016', 0.1200),
(591, 'YM-037', 'HM-103', 0.1500),
(592, 'YM-038', 'HM-065', 0.1800),
(593, 'YM-142', 'HM-051', 0.1000),
(594, 'YM-204', 'HM-034', 0.1200),
(595, 'YM-243', 'HM-034', 0.1200),
(596, 'YM-057', 'HM-108', 0.0300),
(597, 'YM-259', 'HM-109', 0.0300),
(598, 'YM-058', 'HM-007', 0.0400),
(599, 'YM-260', 'HM-112', 0.0300),
(600, 'YM-261', 'HM-026', 0.0250),
(601, 'YM-262', 'HM-203', 1.0000),
(602, 'YM-263', 'HM-107', 1.0000),
(603, 'YM-264', 'HM-146', 0.0100),
(604, 'YM-250', 'HM-022', 0.0600),
(605, 'YM-251', 'HM-081', 0.0600),
(606, 'YM-256', 'HM-188', 0.0300),
(607, 'YM-257', 'HM-154', 0.0300),
(608, 'YM-269', 'HM-097', 0.0030),
(609, 'YM-277', 'HM-198', 1.0000),
(610, 'YM-278', 'HM-199', 1.0000),
(611, 'YM-268', 'HM-151', 0.2000),
(612, 'YM-258', 'HM-189', 0.2000),
(613, 'YM-270', 'HM-089', 0.0200),
(614, 'YM-273', 'HM-071', 0.0200),
(615, 'YM-274', 'HM-091', 0.0250),
(616, 'YM-272', 'HM-192', 0.0200),
(617, 'YM-271', 'HM-191', 0.0200),
(618, 'YM-266', 'HM-181', 0.2000),
(619, 'YM-267', 'HM-182', 0.2000),
(620, 'YM-244', 'HM-184', 0.0400),
(621, 'YM-245', 'HM-183', 0.0300),
(622, 'YM-247', 'HM-185', 0.0400),
(623, 'YM-248', 'HM-078', 0.0200),
(624, 'YM-252', 'HM-186', 0.0300),
(625, 'YM-253', 'HM-175', 0.0300),
(626, 'YM-254', 'HM-054', 0.0300),
(627, 'YM-255', 'HM-113', 0.0300);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `siparis`
--

CREATE TABLE `siparis` (
  `siparis_id` int NOT NULL,
  `musteri_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `siparis_tarihi` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `teslim_tarihi` date NOT NULL,
  `teslim_saati` time DEFAULT NULL,
  `teslimat_adresi` varchar(255) COLLATE utf8mb4_turkish_ci NOT NULL,
  `diyet_var` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'Diyet siparişi var mı?',
  `durum` enum('Teklif','Onaylandı','Stok Bekliyor','Üretimde','Hazır','Sevkiyatta','Teslim Edildi','Kapatıldı','İptal') COLLATE utf8mb4_turkish_ci NOT NULL DEFAULT 'Teklif',
  `aciklama` varchar(255) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `kisi_sayisi` int DEFAULT NULL,
  `il` varchar(40) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `ilce` varchar(60) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `mesafe_km` decimal(6,1) DEFAULT NULL,
  `teslimat_ucreti` decimal(12,2) NOT NULL DEFAULT '0.00',
  `garson_sayisi` int NOT NULL DEFAULT '0',
  `ek_hizmet_tutari` decimal(12,2) NOT NULL DEFAULT '0.00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Müşteri siparişleri';

--
-- Tablo döküm verisi `siparis`
--

INSERT INTO `siparis` (`siparis_id`, `musteri_kodu`, `siparis_tarihi`, `teslim_tarihi`, `teslim_saati`, `teslimat_adresi`, `diyet_var`, `durum`, `aciklama`, `kisi_sayisi`, `il`, `ilce`, `mesafe_km`, `teslimat_ucreti`, `garson_sayisi`, `ek_hizmet_tutari`) VALUES
(1, 'MS-002', '2026-10-19 09:40:00', '2026-10-27', '12:00:00', 'Bostanlı Mah. 1825 Sok. No: 7, Karşıyaka / İzmir', 0, 'Onaylandı', 'Haftalık okul yemeği, tabldot menü', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(2, 'MS-001', '2026-10-20 14:15:00', '2026-10-23', '12:30:00', 'Kemalpaşa OSB Mah. 3. Cadde No: 14, Kemalpaşa / İzmir', 0, 'Hazır', 'Fabrika personel yemeği', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(3, 'MS-003', '2026-10-21 10:05:00', '2026-10-23', '11:30:00', 'Kazımdirik Mah. Ankara Cad. No: 112, Bornova / İzmir', 1, 'Kapatıldı', 'Diyet hasta menüsü', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(4, 'MS-004', '2026-10-15 16:20:00', '2026-10-18', '19:00:00', 'Alsancak Mah. 1469 Sok. No: 45 Kat: 3, Konak / İzmir', 0, 'Kapatıldı', 'Düğün yemeği', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(5, 'MS-005', '2026-10-21 18:00:00', '2026-10-22', '07:30:00', 'Ilıca Mah. Sahil Yolu No: 3, Çeşme / İzmir', 0, 'Teslim Edildi', 'Otel personeli kahvaltı', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(6, 'MS-010', '2026-10-22 11:10:00', '2026-10-31', '20:00:00', 'Mavişehir Mah. 6165 Sok. No: 12 Kat: 2, Karşıyaka / İzmir', 0, 'Kapatıldı', 'Nişan yemeği teklifi', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(7, 'MS-001', '2026-10-22 21:46:03', '2026-10-23', '12:00:00', 'Kemalpaşa OSB Mah. 3. Cadde No: 14, Kemalpaşa / İzmir', 0, 'Teklif', NULL, NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(8, 'MS-001', '2026-10-22 21:51:58', '2026-10-23', '12:00:00', 'Kemalpaşa OSB Mah. 3. Cadde No: 14, Kemalpaşa / İzmir', 0, 'Teslim Edildi', NULL, NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(9, 'MS-011', '2026-10-22 21:56:45', '2026-10-23', '12:00:00', 'izmie', 0, 'Onaylandı', NULL, NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(10, 'MS-011', '2026-10-23 21:43:23', '2026-10-24', '12:00:00', 'izmie', 0, 'Hazır', NULL, NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(11, 'MS-011', '2026-11-16 17:25:48', '2026-11-17', '12:00:00', 'izmie', 0, 'İptal', NULL, NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(12, 'MS-012', '2026-11-16 17:53:35', '2026-11-17', '12:00:00', 'adatepe mahallesi 3/11.sokak kat 2 daire 4 buca/İzmir', 0, 'İptal', 'patates olmasın', NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00),
(13, 'MS-011', '2026-11-27 00:15:17', '2026-11-27', '12:00:00', 'izmir', 0, 'Kapatıldı', NULL, NULL, 'İzmir', NULL, NULL, 0.00, 0, 0.00);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `siparis_ek_hizmet`
--

CREATE TABLE `siparis_ek_hizmet` (
  `siparis_id` int NOT NULL,
  `hizmet_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `adet` int NOT NULL,
  `birim_fiyat` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Siparişe eklenen ek hizmetler';

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `siparis_kalemi`
--

CREATE TABLE `siparis_kalemi` (
  `kalem_id` int NOT NULL,
  `siparis_id` int NOT NULL,
  `yemek_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `porsiyon_adedi` int NOT NULL,
  `birim_fiyat` decimal(12,2) NOT NULL COMMENT 'Sipariş anındaki satış fiyatı'
) ;

--
-- Tablo döküm verisi `siparis_kalemi`
--

INSERT INTO `siparis_kalemi` (`kalem_id`, `siparis_id`, `yemek_kodu`, `porsiyon_adedi`, `birim_fiyat`) VALUES
(1, 1, 'YM-290', 275, 285.00),
(2, 2, 'YM-291', 250, 185.00),
(3, 3, 'YM-051', 60, 165.00),
(4, 3, 'YM-220', 60, 15.00),
(5, 3, 'YM-124', 60, 18.00),
(6, 3, 'YM-284', 60, 7.00),
(7, 4, 'YM-062', 120, 80.00),
(8, 4, 'YM-093', 120, 55.00),
(9, 4, 'YM-105', 120, 30.00),
(10, 4, 'YM-113', 120, 100.00),
(11, 5, 'YM-294', 90, 120.00),
(12, 6, 'YM-007', 45, 200.00),
(13, 6, 'YM-169', 45, 18.00),
(14, 6, 'YM-024', 45, 20.00),
(15, 6, 'YM-021', 45, 26.00),
(16, 7, 'YM-203', 1, 50.00),
(17, 8, 'YM-079', 1, 50.00),
(18, 9, 'YM-150', 100, 155.00),
(19, 10, 'YM-079', 6, 50.00),
(20, 11, 'YM-060', 3, 45.00),
(21, 12, 'YM-055', 5, 35.00),
(22, 13, 'YM-294', 55, 120.00);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `tedarikci`
--

CREATE TABLE `tedarikci` (
  `tedarikci_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `tedarikci_adi` varchar(100) COLLATE utf8mb4_turkish_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Hammadde tedarikçileri';

--
-- Tablo döküm verisi `tedarikci`
--

INSERT INTO `tedarikci` (`tedarikci_kodu`, `tedarikci_adi`) VALUES
('TD-01', 'Hal Gıda Ticaret'),
('TD-02', 'Anadolu Bakliyat ve Un'),
('TD-03', 'Güven Et ve Tavukçuluk'),
('TD-04', 'Beyaz Süt Ürünleri'),
('TD-05', 'Lezzet Kuruyemiş ve Baharat'),
('TD-06', 'Sofra Yağ Sanayi'),
('TD-07', 'Pazar Toptan Gıda'),
('TD-08', 'Ambalaj Pazarı');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `tedarik_siparisi`
--

CREATE TABLE `tedarik_siparisi` (
  `tedarik_id` int NOT NULL,
  `tedarikci_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `hammadde_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `siparis_id` int DEFAULT NULL COMMENT 'Hangi müşteri siparişi için alındı',
  `miktar` decimal(12,2) NOT NULL,
  `tarih` date NOT NULL,
  `durum` enum('Verildi','Teslim Alındı','İptal') COLLATE utf8mb4_turkish_ci NOT NULL DEFAULT 'Verildi',
  `teslim_alma_tarihi` date DEFAULT NULL COMMENT 'Mal kabul tarihi'
) ;

--
-- Tablo döküm verisi `tedarik_siparisi`
--

INSERT INTO `tedarik_siparisi` (`tedarik_id`, `tedarikci_kodu`, `hammadde_kodu`, `siparis_id`, `miktar`, `tarih`, `durum`, `teslim_alma_tarihi`) VALUES
(1, 'TD-04', 'HM-117', 1, 1.70, '2026-10-19', 'Teslim Alındı', '2026-10-22'),
(2, 'TD-04', 'HM-122', 1, 16.90, '2026-10-19', 'Teslim Alındı', '2026-10-22');

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `teslimat`
--

CREATE TABLE `teslimat` (
  `teslimat_id` int NOT NULL,
  `siparis_id` int NOT NULL,
  `planlanan_zaman` datetime NOT NULL COMMENT 'Sevkiyat planı',
  `durum` enum('Planlandı','Yolda','Teslim Edildi','Sorunlu') COLLATE utf8mb4_turkish_ci NOT NULL DEFAULT 'Planlandı',
  `teslim_alan` varchar(80) COLLATE utf8mb4_turkish_ci DEFAULT NULL COMMENT 'Teslim onayını veren kişi',
  `teslim_zamani` datetime DEFAULT NULL,
  `teslim_onayi` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'İmza alındı mı?'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Sevkiyat ve teslimat';

--
-- Tablo döküm verisi `teslimat`
--

INSERT INTO `teslimat` (`teslimat_id`, `siparis_id`, `planlanan_zaman`, `durum`, `teslim_alan`, `teslim_zamani`, `teslim_onayi`) VALUES
(1, 3, '2026-10-23 11:00:00', 'Teslim Edildi', 'bn', '2026-12-09 20:35:09', 1),
(2, 4, '2026-10-18 18:00:00', 'Teslim Edildi', 'Ayşe Özkan', '2026-10-18 19:40:00', 1),
(3, 5, '2026-10-22 06:45:00', 'Teslim Edildi', 'melekorganci', '2026-11-16 17:43:35', 0),
(4, 8, '2026-10-22 19:53:00', 'Teslim Edildi', 'büşrnurcengix', '2026-10-22 21:54:20', 0),
(5, 6, '2026-10-26 21:05:00', 'Teslim Edildi', 'melo', '2026-10-26 23:05:52', 1),
(6, 13, '2026-11-26 22:16:00', 'Teslim Edildi', 'fatmadilsiz', '2026-11-27 00:16:34', 1);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `teslimat_bolgesi`
--

CREATE TABLE `teslimat_bolgesi` (
  `bolge_id` int NOT NULL,
  `il` varchar(40) COLLATE utf8mb4_turkish_ci NOT NULL,
  `ilce` varchar(60) COLLATE utf8mb4_turkish_ci NOT NULL,
  `mesafe_km` decimal(6,1) NOT NULL COMMENT 'Firuz mutfağından (Gaziemir) yaklaşık karayolu mesafesi'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Teslimat yapılan il ve ilçeler (İzmir ve çevre iller)';

--
-- Tablo döküm verisi `teslimat_bolgesi`
--

INSERT INTO `teslimat_bolgesi` (`bolge_id`, `il`, `ilce`, `mesafe_km`) VALUES
(1, 'İzmir', 'Aliağa', 65.0),
(2, 'İzmir', 'Balçova', 12.0),
(3, 'İzmir', 'Bayraklı', 18.0),
(4, 'İzmir', 'Bayındır', 70.0),
(5, 'İzmir', 'Bergama', 105.0),
(6, 'İzmir', 'Beydağ', 120.0),
(7, 'İzmir', 'Bornova', 15.0),
(8, 'İzmir', 'Buca', 12.0),
(9, 'İzmir', 'Dikili', 95.0),
(10, 'İzmir', 'Foça', 70.0),
(11, 'İzmir', 'Gaziemir', 5.0),
(12, 'İzmir', 'Güzelbahçe', 22.0),
(13, 'İzmir', 'Karabağlar', 8.0),
(14, 'İzmir', 'Karaburun', 100.0),
(15, 'İzmir', 'Karşıyaka', 22.0),
(16, 'İzmir', 'Kemalpaşa', 30.0),
(17, 'İzmir', 'Kiraz', 115.0),
(18, 'İzmir', 'Konak', 14.0),
(19, 'İzmir', 'Kınık', 115.0),
(20, 'İzmir', 'Menderes', 20.0),
(21, 'İzmir', 'Menemen', 45.0),
(22, 'İzmir', 'Narlıdere', 15.0),
(23, 'İzmir', 'Seferihisar', 38.0),
(24, 'İzmir', 'Selçuk', 70.0),
(25, 'İzmir', 'Tire', 85.0),
(26, 'İzmir', 'Torbalı', 30.0),
(27, 'İzmir', 'Urla', 40.0),
(28, 'İzmir', 'Çeşme', 85.0),
(29, 'İzmir', 'Çiğli', 28.0),
(30, 'İzmir', 'Ödemiş', 110.0),
(31, 'Manisa', 'Ahmetli', 90.0),
(32, 'Manisa', 'Akhisar', 130.0),
(33, 'Manisa', 'Alaşehir', 130.0),
(34, 'Manisa', 'Demirci', 230.0),
(35, 'Manisa', 'Gölmarmara', 105.0),
(36, 'Manisa', 'Gördes', 200.0),
(37, 'Manisa', 'Kula', 190.0),
(38, 'Manisa', 'Köprübaşı', 220.0),
(39, 'Manisa', 'Kırkağaç', 150.0),
(40, 'Manisa', 'Salihli', 100.0),
(41, 'Manisa', 'Saruhanlı', 75.0),
(42, 'Manisa', 'Sarıgöl', 160.0),
(43, 'Manisa', 'Selendi', 220.0),
(44, 'Manisa', 'Soma', 165.0),
(45, 'Manisa', 'Turgutlu', 70.0),
(46, 'Manisa', 'Yunusemre', 55.0),
(47, 'Manisa', 'Şehzadeler', 55.0),
(48, 'Aydın', 'Bozdoğan', 175.0),
(49, 'Aydın', 'Buharkent', 150.0),
(50, 'Aydın', 'Didim', 145.0),
(51, 'Aydın', 'Efeler', 130.0),
(52, 'Aydın', 'Germencik', 105.0),
(53, 'Aydın', 'Karacasu', 230.0),
(54, 'Aydın', 'Karpuzlu', 170.0),
(55, 'Aydın', 'Koçarlı', 160.0),
(56, 'Aydın', 'Kuyucak', 150.0),
(57, 'Aydın', 'Kuşadası', 85.0),
(58, 'Aydın', 'Köşk', 130.0),
(59, 'Aydın', 'Nazilli', 150.0),
(60, 'Aydın', 'Sultanhisar', 160.0),
(61, 'Aydın', 'Söke', 100.0),
(62, 'Aydın', 'Yenipazar', 170.0),
(63, 'Aydın', 'Çine', 185.0),
(64, 'Aydın', 'İncirliova', 120.0),
(65, 'Balıkesir', 'Altıeylül', 300.0),
(66, 'Balıkesir', 'Ayvalık', 180.0),
(67, 'Balıkesir', 'Balya', 340.0),
(68, 'Balıkesir', 'Bandırma', 380.0),
(69, 'Balıkesir', 'Bigadiç', 290.0),
(70, 'Balıkesir', 'Burhaniye', 205.0),
(71, 'Balıkesir', 'Dursunbey', 330.0),
(72, 'Balıkesir', 'Edremit', 230.0),
(73, 'Balıkesir', 'Erdek', 410.0),
(74, 'Balıkesir', 'Gömeç', 200.0),
(75, 'Balıkesir', 'Gönen', 360.0),
(76, 'Balıkesir', 'Havran', 245.0),
(77, 'Balıkesir', 'Karesi', 300.0),
(78, 'Balıkesir', 'Kepsut', 330.0),
(79, 'Balıkesir', 'Manyas', 360.0),
(80, 'Balıkesir', 'Marmara', 460.0),
(81, 'Balıkesir', 'Savaştepe', 260.0),
(82, 'Balıkesir', 'Susurluk', 340.0),
(83, 'Balıkesir', 'Sındırgı', 250.0),
(84, 'Balıkesir', 'İvrindi', 260.0);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `teslimat_sorun`
--

CREATE TABLE `teslimat_sorun` (
  `sorun_id` int NOT NULL,
  `teslimat_id` int NOT NULL,
  `kayit_zamani` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `sorun_aciklama` varchar(255) COLLATE utf8mb4_turkish_ci NOT NULL,
  `cozum_aciklama` varchar(255) COLLATE utf8mb4_turkish_ci DEFAULT NULL,
  `cozuldu` tinyint(1) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Teslimatta çıkan sorun kayıtları ve çözümleri';

--
-- Tablo döküm verisi `teslimat_sorun`
--

INSERT INTO `teslimat_sorun` (`sorun_id`, `teslimat_id`, `kayit_zamani`, `sorun_aciklama`, `cozum_aciklama`, `cozuldu`) VALUES
(1, 2, '2026-10-18 18:55:00', '10 porsiyon tatlı eksik teslim edildi', 'Eksik 10 porsiyon baklava ikinci araçla gönderildi', 1);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `teslimat_ucret_kademe`
--

CREATE TABLE `teslimat_ucret_kademe` (
  `kademe_id` int NOT NULL,
  `km_baslangic` decimal(6,1) NOT NULL,
  `km_bitis` decimal(6,1) NOT NULL,
  `ucret` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Mesafeye göre teslimat ücreti kademeleri (km_baslangic < mesafe <= km_bitis)';

--
-- Tablo döküm verisi `teslimat_ucret_kademe`
--

INSERT INTO `teslimat_ucret_kademe` (`kademe_id`, `km_baslangic`, `km_bitis`, `ucret`) VALUES
(1, 0.0, 15.0, 250.00),
(2, 15.0, 30.0, 400.00),
(3, 30.0, 60.0, 650.00),
(4, 60.0, 100.0, 950.00),
(5, 100.0, 150.0, 1400.00),
(6, 150.0, 250.0, 2200.00),
(7, 250.0, 1000.0, 3500.00);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `uretim_emri`
--

CREATE TABLE `uretim_emri` (
  `uretim_id` int NOT NULL,
  `siparis_id` int NOT NULL,
  `olusturma_zamani` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diyet_ayri` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'Diyet menüsü ayrı hazırlanıyor mu?',
  `baslama_zamani` datetime DEFAULT NULL,
  `bitis_zamani` datetime DEFAULT NULL,
  `durum` enum('Planlandı','Hazırlanıyor','Paketlendi') COLLATE utf8mb4_turkish_ci NOT NULL DEFAULT 'Planlandı'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Mutfak üretim emirleri';

--
-- Tablo döküm verisi `uretim_emri`
--

INSERT INTO `uretim_emri` (`uretim_id`, `siparis_id`, `olusturma_zamani`, `diyet_ayri`, `baslama_zamani`, `bitis_zamani`, `durum`) VALUES
(1, 2, '2026-10-22 08:00:00', 0, '2026-10-22 08:30:00', '2026-11-16 17:33:14', 'Paketlendi'),
(2, 3, '2026-10-22 07:30:00', 1, '2026-10-22 08:00:00', '2026-10-22 11:00:00', 'Paketlendi'),
(3, 4, '2026-10-17 10:00:00', 0, '2026-10-17 12:00:00', '2026-10-18 16:30:00', 'Paketlendi'),
(4, 5, '2026-10-21 20:00:00', 0, '2026-10-21 21:00:00', '2026-10-22 05:30:00', 'Paketlendi'),
(5, 8, '2026-10-22 21:53:29', 0, '2026-10-22 21:53:33', '2026-10-22 21:53:38', 'Paketlendi'),
(6, 10, '2026-10-23 21:44:21', 0, '2026-10-23 21:44:23', '2026-10-23 21:44:29', 'Paketlendi'),
(7, 6, '2026-10-26 23:05:37', 0, '2026-10-26 23:05:38', '2026-10-26 23:05:39', 'Paketlendi'),
(8, 13, '2026-11-27 00:15:55', 0, '2026-11-27 00:16:06', '2026-11-27 00:16:10', 'Paketlendi');

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_hammadde_stok_durum`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_hammadde_stok_durum` (
`asgari_stok` decimal(12,2)
,`birim` varchar(10)
,`grubu` varchar(40)
,`hammadde_adi` varchar(100)
,`hammadde_kodu` varchar(10)
,`mevcut_miktar` decimal(12,2)
,`stok_durumu` varchar(7)
,`tedarikci_adi` varchar(100)
);

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_menu_maliyet`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_menu_maliyet` (
`maliyet` decimal(65,4)
,`menu_kodu` varchar(10)
);

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_recete_maliyet`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_recete_maliyet` (
`maliyet` decimal(45,4)
,`yemek_kodu` varchar(10)
);

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_siparis_hammadde_ihtiyac`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_siparis_hammadde_ihtiyac` (
`birim` varchar(10)
,`eksik_miktar` decimal(55,3)
,`gerekli_miktar` decimal(54,3)
,`hammadde_adi` varchar(100)
,`hammadde_kodu` varchar(10)
,`mevcut_miktar` decimal(12,2)
,`siparis_id` int
,`stok_yeterli_mi` varchar(7)
);

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_siparis_ozet`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_siparis_ozet` (
`ad_firma` varchar(120)
,`durum` enum('Teklif','Onaylandı','Stok Bekliyor','Üretimde','Hazır','Sevkiyatta','Teslim Edildi','Kapatıldı','İptal')
,`musteri_tipi` varchar(30)
,`siparis_id` int
,`teslim_saati` time
,`teslim_tarihi` date
,`toplam_maliyet` decimal(64,2)
,`toplam_porsiyon` decimal(32,0)
,`toplam_tutar` decimal(44,2)
);

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_siparis_yemek_acilim`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_siparis_yemek_acilim` (
`porsiyon_adedi` bigint
,`siparis_id` int
,`yemek_kodu` varchar(10)
);

-- --------------------------------------------------------

--
-- Görünüm yapısı durumu `v_yemek_maliyet`
-- (Asıl görünüm için aşağıya bakın)
--
CREATE TABLE `v_yemek_maliyet` (
`birim_kar` decimal(64,2)
,`birim_maliyet` decimal(65,4)
,`grubu` varchar(30)
,`maliyet_kaynagi` varchar(7)
,`satis_fiyati` decimal(12,2)
,`vejetaryen` tinyint(1)
,`yemek_adi` varchar(100)
,`yemek_kodu` varchar(10)
);

-- --------------------------------------------------------

--
-- Tablo için tablo yapısı `yemek`
--

CREATE TABLE `yemek` (
  `yemek_kodu` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL,
  `yemek_adi` varchar(100) COLLATE utf8mb4_turkish_ci NOT NULL,
  `grubu` varchar(30) COLLATE utf8mb4_turkish_ci NOT NULL COMMENT 'YEMEKLER, ÇORBALAR, TATLILAR, TABLDOT...',
  `turu` varchar(20) COLLATE utf8mb4_turkish_ci DEFAULT NULL COMMENT 'DANA, TAVUK, SEBZE, PİLAV...',
  `birim` varchar(10) COLLATE utf8mb4_turkish_ci NOT NULL DEFAULT 'PORSİYON',
  `mevcut_miktar` int NOT NULL DEFAULT '0',
  `satis_fiyati` decimal(12,2) NOT NULL DEFAULT '0.00' COMMENT 'Porsiyon satış fiyatı (TL, tahmini)',
  `tahmini_maliyet` decimal(12,2) DEFAULT NULL COMMENT 'Reçetesi olmayan yemekler için kaba maliyet',
  `vejetaryen` tinyint(1) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Yemek, tatlı, çorba ve tabldot menüler';

--
-- Tablo döküm verisi `yemek`
--

INSERT INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES
('AM-001', 'KLASİK TABLDOT MENÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 160.00, NULL, 0),
('AM-002', 'ETLİ TABLDOT MENÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 220.00, NULL, 0),
('AM-003', 'KÖFTE TABLDOT MENÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 275.00, NULL, 0),
('AM-004', 'PERSONEL MENÜSÜ - TAVUK', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 165.00, NULL, 0),
('AM-005', 'PERSONEL MENÜSÜ - KÖFTE', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 235.00, NULL, 0),
('AM-006', 'YÖNETİCİ ÖĞLE MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 395.00, NULL, 0),
('AM-007', 'KLASİK DÜĞÜN MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 510.00, NULL, 0),
('AM-008', 'NİŞAN MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 265.00, NULL, 0),
('AM-009', 'ORMAN KEBABI ZİYAFETİ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 375.00, NULL, 0),
('AM-010', 'DOĞUM GÜNÜ MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 280.00, NULL, 0),
('AM-011', 'DAVET SOFRASI', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 365.00, NULL, 0),
('AM-012', 'BAYRAM SOFRASI', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 350.00, NULL, 0),
('AM-013', 'VEJETARYEN MENÜ 1', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 145.00, NULL, 1),
('AM-014', 'VEJETARYEN MENÜ 2', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 190.00, NULL, 1),
('AM-015', 'VEJETARYEN MENÜ 3', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 130.00, NULL, 1),
('AM-016', 'DİYET MENÜ - TAVUK', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 140.00, NULL, 0),
('AM-017', 'FİT MENÜ - BALIK', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 245.00, NULL, 0),
('AM-018', 'DİYET MENÜ - IZGARA', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 160.00, NULL, 0),
('AM-019', 'AÇIK BÜFE - STANDART', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 380.00, NULL, 0),
('AM-020', 'AÇIK BÜFE - PREMİUM', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 680.00, NULL, 0),
('AM-021', 'AÇIK BÜFE - AKŞAM', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 510.00, NULL, 0),
('AM-022', 'KOKTEYL BÖREK MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 185.00, NULL, 1),
('AM-023', 'KOKTEYL KARIŞIK MENÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 275.00, NULL, 0),
('AM-024', 'KURUYEMİŞ VE TATLI TABAĞI', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 195.00, NULL, 1),
('AM-025', 'SERPME KAHVALTI', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 140.00, NULL, 1),
('AM-026', 'BRUNCH TABAĞI', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 145.00, NULL, 1),
('AM-027', 'HAFİF KAHVALTI', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 55.00, NULL, 1),
('AM-028', 'VIP ET MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 425.00, NULL, 0),
('AM-029', 'VIP DENİZ MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 290.00, NULL, 0),
('AM-030', 'ŞEF MENÜSÜ', 'AYLIK MENÜ', NULL, 'PORSİYON', 0, 415.00, NULL, 0),
('YM-001', 'KREMALI SEBZE ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 20.00, 8.00, 1),
('YM-002', 'KREMALI TAVUK ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 35.00, 8.00, 0),
('YM-003', 'TERBİYELİ HAŞLAMA ET', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 170.00, 65.00, 0),
('YM-004', 'ÇOBAN KAVURMA', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-005', 'ET SOTE', 'YEMEKLER', NULL, 'PORSİYON', 0, 205.00, 42.00, 0),
('YM-006', 'EL BASAN TAVA', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-007', 'TAS KEBABI', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 200.00, 65.00, 0),
('YM-008', 'ORMAN KEBABI', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 190.00, 65.00, 0),
('YM-009', 'BAHÇIVAN KEBABI VEYA ÇİFTLİK KEBABI', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-010', 'ANKARA TAVA', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-011', 'ŞEHRİYELİ GÜVEÇ', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 175.00, 65.00, 0),
('YM-012', 'FIRIN KÖFTE', 'YEMEKLER', NULL, 'PORSİYON', 0, 165.00, 42.00, 0),
('YM-013', 'SEBZELİ BULGUR PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 17.00, 12.00, 1),
('YM-014', 'NOHUTLU PİRİNÇ PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 22.00, 12.00, 1),
('YM-015', 'YAYLA ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 25.00, 8.00, 1),
('YM-016', 'EZOGELİN ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 15.00, 8.00, 1),
('YM-017', 'DÜĞÜN ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 70.00, 8.00, 0),
('YM-018', 'ŞEHRİYE ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 8.00, 8.00, 1),
('YM-019', 'SEBZE ÇORBA (YAZ)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 12.00, 8.00, 1),
('YM-020', 'ŞEKERPARE (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 22.00, 14.00, 1),
('YM-021', 'SÜTLAÇ', 'TATLILAR', NULL, 'PORSİYON', 0, 26.00, 14.00, 1),
('YM-022', 'KABAK TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 45.00, 14.00, 1),
('YM-023', 'AYVA TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 65.00, 14.00, 1),
('YM-024', 'CACIK', 'SALATABAR', NULL, 'PORSİYON', 0, 20.00, 7.00, 1),
('YM-025', 'TURŞU (PORSİYON)', 'TURŞULAR', NULL, 'PORSİYON', 0, 6.00, 5.00, 1),
('YM-026', 'ELMA (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 12.00, 8.00, 1),
('YM-027', 'ÜZÜM (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 23.00, 8.00, 1),
('YM-028', 'ŞEFTALİ (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 24.00, 8.00, 1),
('YM-029', 'ERİK (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 23.00, 8.00, 1),
('YM-030', 'MANDALİNA (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 13.00, 8.00, 1),
('YM-031', 'PORTAKAL (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 15.00, 8.00, 1),
('YM-032', 'KAYISI (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 30.00, 8.00, 1),
('YM-033', 'KAVUN (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 16.00, 8.00, 1),
('YM-034', 'KARPUZ (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 13.00, 8.00, 1),
('YM-035', 'KİRAZ (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 60.00, 8.00, 1),
('YM-036', 'ÇİLEK (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 29.00, 8.00, 1),
('YM-037', 'YENİ DÜNYA (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 20.00, 8.00, 1),
('YM-038', 'MUZ (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 30.00, 8.00, 1),
('YM-039', 'ISPANAK (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 30.00, 18.00, 1),
('YM-040', 'PATLICAN (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 30.00, 18.00, 1),
('YM-041', 'KABAK (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 30.00, 18.00, 1),
('YM-042', 'TAZE FASÜLYE (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 45.00, 18.00, 1),
('YM-043', 'TAZE BAMYA (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 65.00, 18.00, 1),
('YM-044', 'TÜRLÜ KONSERVE (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-045', 'BAMYA KONSERVE (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-046', 'SADE MAKARNA (Diyet)', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 13.00, 14.00, 1),
('YM-047', 'MUHALLEBİ', 'TATLILAR', NULL, 'PORSİYON', 0, 24.00, 14.00, 1),
('YM-048', 'DOMATES ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-049', 'MERCİMEK ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 16.00, 8.00, 1),
('YM-050', 'UN ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-051', 'HAŞLAMA ET (Diyet)', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 165.00, 65.00, 0),
('YM-052', 'KÖFTE (Diyet)', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 160.00, 65.00, 0),
('YM-053', 'SALATA YAZ (Diyet)', 'SALATABAR', NULL, 'PORSİYON', 0, 30.00, 7.00, 1),
('YM-054', 'PATATES OTURTMA', 'YEMEKLER', NULL, 'PORSİYON', 0, 95.00, 42.00, 0),
('YM-055', 'PATATESLİ KOL BÖREĞİ', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 35.00, 22.00, 1),
('YM-056', 'AYVA KOMPOSTO', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 10.00, 5.00, 1),
('YM-057', 'SİYAH ZEYTİN (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 15.00, 10.00, 1),
('YM-058', 'BEYAZ PEYNİR POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 29.00, 10.00, 1),
('YM-059', 'KABAK MUSAKKA (YOĞURLU)', 'YEMEKLER', NULL, 'PORSİYON', 0, 110.00, 42.00, 0),
('YM-060', 'PEYNİRLİ MAKARNA', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 45.00, 14.00, 1),
('YM-061', 'BALIK KIZARTMA', 'YEMEKLER', 'BALIK', 'PORSİYON', 0, 155.00, 55.00, 0),
('YM-062', 'FIRIN TAVUK', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 80.00, 45.00, 0),
('YM-063', 'SALATA KIŞ (Diyet)', 'SALATABAR', NULL, 'PORSİYON', 0, 11.00, 7.00, 1),
('YM-064', 'MERCİMEK ÇORBASI - KIRMIZI', 'ÇORBALAR', NULL, 'PORSİYON', 0, 13.00, 8.00, 1),
('YM-065', 'ETLİ NOHUT', 'YEMEKLER', NULL, 'PORSİYON', 0, 115.00, 42.00, 0),
('YM-066', 'SEBZELİ FIRINDA TAVUK', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 85.00, 45.00, 0),
('YM-067', 'PÜRELİ KADINBUDU KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-068', 'PİYAZ', 'SALATABAR', NULL, 'PORSİYON', 0, 35.00, 7.00, 1),
('YM-069', 'TAZE BEZELYE (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-070', 'ETLİ KURU FASÜLYE', 'YEMEKLER', NULL, 'PORSİYON', 0, 120.00, 42.00, 0),
('YM-071', 'KURU KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 175.00, 65.00, 0),
('YM-072', 'SOTE TAVUK', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 75.00, 45.00, 0),
('YM-073', 'KAYISI HOŞAFI', 'HOŞAFLAR', NULL, 'PORSİYON', 0, 35.00, 5.00, 1),
('YM-074', 'SOSLU MAKARNA', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 20.00, 14.00, 1),
('YM-075', 'İRMİK HELVA', 'TATLILAR', NULL, 'PORSİYON', 0, 35.00, 14.00, 1),
('YM-076', 'PATLICAN MUSAKKA', 'YEMEKLER', NULL, 'PORSİYON', 0, 120.00, 42.00, 0),
('YM-077', 'MERCİMEKLİ BULGUR PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 13.00, 12.00, 1),
('YM-078', 'KAŞARLI DOMATES ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 40.00, 8.00, 1),
('YM-079', 'ISPANAKLI KOL BÖREĞİ', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 1),
('YM-080', 'ELMA KOMPOSTO', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 9.00, 5.00, 1),
('YM-081', 'FIRIN MAKARNA', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 55.00, 14.00, 1),
('YM-082', 'ARNAVUT CİĞERİ', 'YEMEKLER', NULL, 'PORSİYON', 0, 125.00, 42.00, 0),
('YM-083', 'SEBZELİ PİRİNÇ PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 23.00, 12.00, 1),
('YM-084', 'SUPANGLE (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 50.00, 14.00, 1),
('YM-085', 'TERBİYELİ KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-086', 'ÇİLEK KOMPOSTO', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 22.00, 5.00, 1),
('YM-087', 'ZEYTİNYAĞLI BARBUNYA PİLAKI', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-088', 'PEYNİRLİ MİLFÖY BÖREĞİ', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 55.00, 22.00, 1),
('YM-089', 'KAYISI KOMPOSTO', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 19.00, 5.00, 1),
('YM-090', 'PATLICAN KARNIYARIK', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-091', 'KREMALI MANTAR ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 40.00, 8.00, 1),
('YM-092', 'ÇİFTLİK KÖFTE', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-093', 'İÇ PİLAV', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 55.00, 12.00, 1),
('YM-094', 'TARHANA ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 15.00, 8.00, 1),
('YM-095', 'KIYMALI YUMURTA', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-096', 'KEMALPAŞA TATLISI (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 60.00, 14.00, 1),
('YM-097', 'PÜRELİ DALYAN KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-098', 'VİŞNE KOMPOSTO', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 26.00, 5.00, 1),
('YM-099', 'PÜRELİ HASAN PAŞA KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-100', 'TALAŞ BÖREĞİ (ETLİ)', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 0),
('YM-101', 'AŞURE', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-102', 'KALBURA BASTI TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-103', 'KONSERVE BAMYA  ETLİ', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-104', 'ERİK KOMPOSTO', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 15.00, 5.00, 1),
('YM-105', 'KARIŞIK SALATA (YAZ)', 'SALATABAR', NULL, 'PORSİYON', 0, 30.00, 7.00, 1),
('YM-106', 'SEBZELİ MİDİTA KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-107', 'KUZU KAPAMA', 'YEMEKLER', 'KUZU', 'PORSİYON', 0, 230.00, 85.00, 0),
('YM-108', 'KIYMALI SEMİZOTU (YOĞURTLU)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-109', 'PATATES SALATASI', 'SALATABAR', NULL, 'PORSİYON', 0, 19.00, 7.00, 1),
('YM-110', 'ETLİ PATLICAN KEBAP', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-111', 'ÜZÜM HOŞAFI', 'HOŞAFLAR', NULL, 'PORSİYON', 0, 15.00, 5.00, 1),
('YM-112', 'ETLİ MANTI', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-113', 'BAKLAVA (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 100.00, 14.00, 1),
('YM-114', 'PIRASA YEMEĞİ (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-115', 'TAVUK SOTE (Diyet)', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 80.00, 45.00, 0),
('YM-116', 'TÜRLÜ DONDURULMUŞ (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-117', 'KEŞKÜL (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-118', 'PELTE (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-119', 'PEYNİRLİ KOL BÖREĞİ', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 60.00, 22.00, 1),
('YM-120', 'YAYLA ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-121', 'VİŞNE HOŞAFI', 'HOŞAFLAR', NULL, 'PORSİYON', 0, 20.00, 5.00, 1),
('YM-122', 'TAHİN HELVA (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 35.00, 14.00, 1),
('YM-123', 'ŞEHRİYE ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-124', 'SEBZE ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-125', 'ET SOTE (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-126', 'EZOGELİN ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-127', 'PROFİTEROL (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 65.00, 14.00, 1),
('YM-128', 'PİRİNÇ ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-129', 'REVANİ PORSİYON', 'TATLILAR', NULL, 'PORSİYON', 0, 26.00, 14.00, 1),
('YM-130', 'TAVUK SARMA', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 100.00, 45.00, 0),
('YM-131', 'SİGARA BÖREĞİ (PORSİYON)', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 35.00, 22.00, 1),
('YM-132', 'HİNDİ SOTE (Diyet)', 'YEMEKLER', 'HİNDİ', 'PORSİYON', 0, 100.00, 55.00, 0),
('YM-133', 'KIYMALI YEŞİL MERCİMEK', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-134', 'ZEYTİNYAĞLI PIRASA', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 35.00, 18.00, 1),
('YM-135', 'ZEYTİNYAĞLI BİBER DOLMA', 'YEMEKLER', NULL, 'PORSİYON', 0, 70.00, 42.00, 1),
('YM-136', 'ZEYTİNYAĞLI BAKLA', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-137', 'ZEYTİNYAĞLI KEREVİZ', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-138', 'ZEYTİNYAĞLI PATLICAN', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-139', 'SOSLU SPAGETTİ MAKARNA', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 20.00, 14.00, 1),
('YM-140', 'SEBZELİ MAKARNA (Diyet)', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-141', 'LOKMA TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-142', 'KİVİ (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-143', 'İSLİM KEBAP', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-144', 'DÜĞÜN PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 80.00, 12.00, 0),
('YM-145', 'BALIK BUĞULAMA', 'YEMEKLER', 'BALIK', 'PORSİYON', 0, 160.00, 55.00, 0),
('YM-146', 'KASE KEBABI', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-147', 'TEPSİ KEBABI', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-148', 'SULTAN KEBABI', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-149', 'PÜRELİ KEBAP', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-150', 'KIYMALI PİDE', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 155.00, 22.00, 0),
('YM-151', 'MACAR GULAŞ', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-152', 'ÇARDAK KEBABI', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-153', 'KARIŞIK IZGARA', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-154', 'SARAY KÖFTE', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-155', 'BOSTAN KEBABI', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-156', 'PAŞA KEBABI', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 100.00, 45.00, 0),
('YM-157', 'KORİLİ TAVUK', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 100.00, 45.00, 0),
('YM-158', 'DANA ETLİ KAPAMA ET', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-159', 'TAVUK ŞİNİTZEL - GARNİTÜRLÜ', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 100.00, 45.00, 0),
('YM-160', 'TAVUK ŞİŞ - GARNİTÜRLÜ', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 90.00, 45.00, 0),
('YM-161', 'PÜRELİ ROSTO ET', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-162', 'KAĞIT KEBAP', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 145.00, 65.00, 0),
('YM-163', 'ETLİ YAZ TÜRLÜ', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-164', 'TAVUK DÖNER (PORSİYON)', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 90.00, 45.00, 0),
('YM-165', 'KABAK DOLMA (YOĞURTLU)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-166', 'YAPRAK SARMA', 'YEMEKLER', NULL, 'PORSİYON', 0, 50.00, 42.00, 1),
('YM-167', 'KABAK OGRATEN', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-168', 'KONSERVE BEZELYE ETLİ', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 0),
('YM-169', 'ŞEHRİYELİ PİRİNÇ PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 18.00, 12.00, 1),
('YM-170', 'MEYHANE PİLAVI', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 26.00, 12.00, 0),
('YM-171', 'PEYNİRLİ BÖREK', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 1),
('YM-172', 'SEBZE ÇORBA (KIŞ)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 11.00, 8.00, 1),
('YM-173', 'TOYGA ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-174', 'KREMALI DOMATES ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 28.00, 8.00, 1),
('YM-175', 'GEMİCİ ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 0),
('YM-176', 'BROKOLİ ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 22.00, 8.00, 1),
('YM-177', 'ERİŞTELİ YEŞİL MERCİMEK ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-178', 'CEVİZLİ ERİŞTE', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-179', 'SEBZELİ GÜL BÖREĞİ', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 1),
('YM-180', 'HAVUÇ/KARNABAHAR KIZARTMA (YOĞURTLU)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-181', 'KARIŞIK YAZ KIZARTMASI', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-182', 'SEBZELİ BİBER DOLMA', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-183', 'İNCİR TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-184', 'İRMİKLİ PUDİNG', 'TATLILAR', NULL, 'PORSİYON', 0, 27.00, 14.00, 1),
('YM-185', 'MEYVELİ JÖLE - ÇİLEK', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-186', 'KADAYIF (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-187', 'EKMEK KADAYIFI PORSİYON', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-188', 'DONDURMA', 'TATLILAR', NULL, 'PORSİYON', 0, 28.00, 14.00, 1),
('YM-189', 'ETİMEKLİ TATLI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-190', 'KURU KAYISI TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-191', 'ALMAN PASTASI', 'KEK-PASTA', NULL, 'PORSİYON', 0, 45.00, 20.00, 1),
('YM-192', 'ELMA TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-193', 'EKLER PASTA', 'KEK-PASTA', NULL, 'PORSİYON', 0, 45.00, 20.00, 1),
('YM-194', 'MEYVELİ SÜTLÜ TATLI - ÇİLEK', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-195', 'SAMSA TATLISI', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-196', 'GARNİTÜR-YAZ', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-197', 'GARNİTÜR-KIŞ', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-198', 'KARIŞIK PİZZA (DONDURULMUŞ)', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 0),
('YM-199', 'SÜTLÜ SİMİT (PORSİYON)', 'HAMURİŞİ', NULL, 'PORSİYON', 0, 26.00, 11.00, 1),
('YM-200', 'POĞAÇA (PORSİYON)', 'HAMURİŞİ', NULL, 'PORSİYON', 0, 24.00, 11.00, 1),
('YM-201', 'KIR PİDESİ', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 0),
('YM-202', 'GARNİTÜR HAZIR  (Patates Kroket)', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-203', 'KARIŞIK PİZZA', 'BÖREK-PİZZA', NULL, 'PORSİYON', 0, 50.00, 22.00, 0),
('YM-204', 'TAZE İNCİR (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 40.00, 8.00, 1),
('YM-205', 'BAKLA YEMEĞİ (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-206', 'KEREVİZ (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-207', 'İMAM BAYILDI (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-208', 'KABAK KONDOL (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-209', 'SEBZE HAŞLAMA (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-210', 'SEBZE KÖZLEME - YOĞURTLU (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-211', 'BAMYA DONDURULMUŞ (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-212', 'BEZELYE DONDURULMUŞ (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-213', 'BEZELYE KONSERVE (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-214', 'TAZE FASÜLYE KONSERVE (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-215', 'TAZE FASÜLYE DONDURULMUŞ (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-216', 'SEBZELİ BİBER DOLMA (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-217', 'SEMİZOTU (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-218', 'PORTAKALLI KEREVİZ (Diyet)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-219', 'YOĞURTLU SEMİZOTU (Diyet)', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-220', 'PİLAV (Diyet)', 'YEMEKLER', 'PİLAV', 'PORSİYON', 0, 15.00, 12.00, 1),
('YM-221', 'PEYNİRLİ MAKARNA (Diyet)', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-222', 'SOSLU MAKARNA (Diyet)', 'YEMEKLER', 'MAKARNA', 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-223', 'PİRİNÇ ÇORBA (Diyet)', 'ÇORBALAR', NULL, 'PORSİYON', 0, 18.00, 8.00, 1),
('YM-224', 'HAŞLAMA PATATES (Diyet)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-225', 'TATLANDIRICILI MUHALLEBİ', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-226', 'TATLANDIRICILI PELTE', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-227', 'MEYVELİ PELTE (Diyet)', 'TATLILAR', NULL, 'PORSİYON', 0, 30.00, 14.00, 1),
('YM-228', 'KURU ÜZÜM KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-229', 'VİŞNE TAZE KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-230', 'AYVA KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-231', 'KURU KAYISI  KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-232', 'TAZE KAYISI  KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-233', 'ELMA KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-234', 'TAZE ERİK KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-235', 'KURU VİŞNE KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-236', 'KURU ERİK KOMPOSTO (Diyet)', 'KOMPOSTOLAR', NULL, 'PORSİYON', 0, 11.00, 5.00, 1),
('YM-237', 'BROKOLİ SALATA (Diyet)', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-238', 'TAVUK BAGET (Diyet)', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 75.00, 45.00, 0),
('YM-239', 'TAVUK ŞİŞ (Diyet)', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 85.00, 45.00, 0),
('YM-240', 'KAPAMA ET (Diyet)', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 175.00, 65.00, 0),
('YM-241', 'FIRIN TAVUK (Diyet)', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 80.00, 45.00, 0),
('YM-242', 'FIRIN BALIK (Diyet)', 'YEMEKLER', 'BALIK', 'PORSİYON', 0, 155.00, 55.00, 0),
('YM-243', 'İNCİR (PORSİYON)', 'MEYVE PORSİYON', NULL, 'PORSİYON', 0, 40.00, 8.00, 1),
('YM-244', 'BEYAZ PEYNİR POŞET (Diyet)', 'KAHVALTI', NULL, 'PORSİYON', 0, 30.00, 10.00, 1),
('YM-245', 'Diyet KAŞAR PEYNİR (POŞET)', 'KAHVALTI', NULL, 'PORSİYON', 0, 29.00, 10.00, 1),
('YM-246', 'TUZSUZ PEYNİR POŞET (Diyet)', 'KAHVALTI', NULL, 'PORSİYON', 0, 22.00, 10.00, 1),
('YM-247', 'Diyet BEYAZ PEYNİR (Yarım Yağlı) (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 30.00, 10.00, 1),
('YM-248', 'Diyet REÇEL TATLANDIRICILI (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 10.00, 10.00, 1),
('YM-249', 'BAL POŞET (Diyet)', 'KAHVALTI', NULL, 'PORSİYON', 0, 22.00, 10.00, 1),
('YM-250', 'DOMATES (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 5.00, 10.00, 1),
('YM-251', 'SALATALIK (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 5.00, 10.00, 1),
('YM-252', 'Diyet ZEYTİN TUZSUZ (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 18.00, 10.00, 1),
('YM-253', 'KURU ÜZÜM (Diyet)', 'ÇEREZLER', NULL, 'PORSİYON', 0, 8.00, 14.00, 1),
('YM-254', 'KURU KAYISI (Diyet)', 'ÇEREZLER', NULL, 'PORSİYON', 0, 18.00, 14.00, 1),
('YM-255', 'KURU İNCİR (Diyet)', 'ÇEREZLER', NULL, 'PORSİYON', 0, 15.00, 14.00, 1),
('YM-256', 'CEVİZ (PORSİYON)', 'ÇEREZLER', NULL, 'PORSİYON', 0, 35.00, 14.00, 1),
('YM-257', 'FINDIK (PORSİYON)', 'ÇEREZLER', NULL, 'PORSİYON', 0, 25.00, 14.00, 1),
('YM-258', 'TUZSUZ AYRAN (Diyet)', 'İÇECEKLER', NULL, 'PORSİYON', 0, 15.00, 8.00, 1),
('YM-259', 'YEŞİL ZEYTİN (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 12.00, 10.00, 1),
('YM-260', 'KAŞAR PEYNİRİ POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 28.00, 10.00, 1),
('YM-261', 'ERİTME PEYNİR POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 12.00, 10.00, 1),
('YM-262', 'BAL POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 18.00, 10.00, 1),
('YM-263', 'YUMURTA (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 11.00, 10.00, 1),
('YM-264', 'ŞEKER PAKET (PORSİYON)', 'DİĞERLERİ', NULL, 'PORSİYON', 0, 1.00, 3.00, 1),
('YM-265', 'YOĞURT (PORSİYON)', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-266', 'SÜT LİGHT (TETRAPARK KUTU)-PORSİYON', 'KAHVALTI', NULL, 'PORSİYON', 0, 17.00, 10.00, 1),
('YM-267', 'SÜT LAKTOZSUZ (TETRAPAK KUTU)-PORSİYON', 'KAHVALTI', NULL, 'PORSİYON', 0, 24.00, 10.00, 1),
('YM-268', 'MEYVE SUYU PAKET (PORSİYON)', 'İÇECEKLER', NULL, 'PORSİYON', 0, 22.00, 8.00, 1),
('YM-269', 'TUZ POŞET (PORSİYON)', 'DİĞERLERİ', NULL, 'PORSİYON', 0, 1.00, 3.00, 1),
('YM-270', 'TAHİN PAKET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 13.00, 10.00, 1),
('YM-271', 'KAKAOLU FINDIK KREMASI-POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 11.00, 10.00, 1),
('YM-272', 'FINDIK KREMASI POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 11.00, 10.00, 1),
('YM-273', 'PEKMEZ POŞET (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 6.00, 10.00, 1),
('YM-274', 'TAHİN-PEKMEZ (PORSİYON)', 'KAHVALTI', NULL, 'PORSİYON', 0, 13.00, 10.00, 1),
('YM-275', 'TAVUK SOTE', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 75.00, 45.00, 0),
('YM-276', 'ERİK HOŞAFI', 'HOŞAFLAR', NULL, 'PORSİYON', 0, 21.00, 5.00, 1),
('YM-277', 'ÇAY SALLAMA (PORSİYON)', 'İÇECEKLER', NULL, 'PORSİYON', 0, 2.00, 8.00, 1),
('YM-278', 'ÇAY BİTKİ (PORSİYON)', 'İÇECEKLER', NULL, 'PORSİYON', 0, 3.00, 8.00, 1),
('YM-279', 'TURŞU GARNİTÜR (PORSİYON)', 'TURŞULAR', NULL, 'PORSİYON', 0, 7.00, 5.00, 1),
('YM-280', 'KAPAMA ET', 'YEMEKLER', 'DANA', 'PORSİYON', 0, 200.00, 65.00, 0),
('YM-281', 'GARNİTÜR TERE ROKA', 'SALATABAR', NULL, 'PORSİYON', 0, 15.00, 7.00, 1),
('YM-282', 'TAVUK ŞİNİTZEL', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 80.00, 45.00, 0),
('YM-283', 'TAVUK SOTE(MANTARLI)', 'YEMEKLER', 'TAVUK', 'PORSİYON', 0, 85.00, 45.00, 0),
('YM-284', 'EKMEK ADET (PORSİYON)', 'HAMURİŞİ', NULL, 'PORSİYON', 0, 7.00, 11.00, 1),
('YM-285', 'TAVUK ÇORBA', 'ÇORBALAR', NULL, 'PORSİYON', 0, 30.00, 8.00, 0),
('YM-286', 'BAKLAVA HAZIR (PORSİYON)', 'TATLILAR', NULL, 'PORSİYON', 0, 100.00, 14.00, 1),
('YM-287', 'KARNABAHAR Diyet (PORSİYON)', 'YEMEKLER', 'SEBZE', 'PORSİYON', 0, 40.00, 18.00, 1),
('YM-288', 'TÜRLÜ DONDURULMUŞ (PORSİYON)', 'YEMEKLER', NULL, 'PORSİYON', 0, 90.00, 42.00, 1),
('YM-289', 'YOĞURT (KASE) (PORSİYON)', 'SALATABAR', NULL, 'PORSİYON', 0, 26.00, 7.00, 1),
('YM-290', 'TABLDOT MENÜ - 1', 'TABLDOT', NULL, 'PORSİYON', 0, 285.00, NULL, 0),
('YM-291', 'TABLDOT MENÜ - 2', 'TABLDOT', NULL, 'PORSİYON', 0, 185.00, NULL, 0),
('YM-292', 'TABLDOT MENÜ - 3', 'TABLDOT', NULL, 'PORSİYON', 0, 275.00, NULL, 0),
('YM-293', 'TABLDOT MENÜ - 4', 'TABLDOT', NULL, 'PORSİYON', 0, 170.00, NULL, 0),
('YM-294', 'TABLDOT KAHVALTI', 'TABLDOT', NULL, 'PORSİYON', 0, 120.00, NULL, 1),
('YM-295', 'TABLDOT MENÜ - 5', 'TABLDOT', NULL, 'PORSİYON', 0, 200.00, NULL, 0),
('YM-296', 'TABLDOT MENÜ - 6', 'TABLDOT', NULL, 'PORSİYON', 0, 410.00, NULL, 0),
('YM-297', 'TABLDOT MENÜ - 7', 'TABLDOT', NULL, 'PORSİYON', 0, 205.00, NULL, 0),
('YM-298', 'TABLDOT VEJETARYEN MENÜ - 1', 'TABLDOT', NULL, 'PORSİYON', 0, 160.00, NULL, 1),
('YM-299', 'TABLDOT VEJETARYEN MENÜ - 2', 'TABLDOT', NULL, 'PORSİYON', 0, 190.00, NULL, 1),
('YM-300', 'TABLDOT VEJETARYEN MENÜ - 3', 'TABLDOT', NULL, 'PORSİYON', 0, 150.00, NULL, 1),
('YM-301', 'TABLDOT DİYET MENÜ - 1', 'TABLDOT', NULL, 'PORSİYON', 0, 180.00, NULL, 0);

--
-- Dökümü yapılmış tablolar için indeksler
--

--
-- Tablo için indeksler `aylik_menu`
--
ALTER TABLE `aylik_menu`
  ADD PRIMARY KEY (`menu_id`),
  ADD UNIQUE KEY `uq_aylik_menu_yemek` (`yemek_kodu`),
  ADD KEY `idx_aylik_menu_kategori` (`kategori_id`);

--
-- Tablo için indeksler `ek_hizmet`
--
ALTER TABLE `ek_hizmet`
  ADD PRIMARY KEY (`hizmet_kodu`);

--
-- Tablo için indeksler `eposta_kaydi`
--
ALTER TABLE `eposta_kaydi`
  ADD PRIMARY KEY (`eposta_id`),
  ADD KEY `idx_eposta_siparis` (`siparis_id`),
  ADD KEY `idx_eposta_olusturma` (`olusturma`);

--
-- Tablo için indeksler `geri_bildirim`
--
ALTER TABLE `geri_bildirim`
  ADD PRIMARY KEY (`geri_bildirim_id`),
  ADD UNIQUE KEY `uq_geri_bildirim_siparis` (`siparis_id`),
  ADD KEY `idx_geri_bildirim_musteri` (`musteri_kodu`);

--
-- Tablo için indeksler `hammadde`
--
ALTER TABLE `hammadde`
  ADD PRIMARY KEY (`hammadde_kodu`),
  ADD UNIQUE KEY `uq_hammadde_adi` (`hammadde_adi`),
  ADD KEY `idx_hammadde_grubu` (`grubu`),
  ADD KEY `fk_hammadde_tedarikci` (`tedarikci_kodu`);

--
-- Tablo için indeksler `kullanici`
--
ALTER TABLE `kullanici`
  ADD PRIMARY KEY (`kullanici_id`),
  ADD UNIQUE KEY `uq_kullanici_adi` (`kullanici_adi`),
  ADD UNIQUE KEY `uq_kullanici_musteri` (`musteri_kodu`);

--
-- Tablo için indeksler `menu_icerik`
--
ALTER TABLE `menu_icerik`
  ADD PRIMARY KEY (`menu_kodu`,`yemek_kodu`),
  ADD KEY `idx_menu_yemek` (`yemek_kodu`);

--
-- Tablo için indeksler `menu_kategori`
--
ALTER TABLE `menu_kategori`
  ADD PRIMARY KEY (`kategori_id`),
  ADD UNIQUE KEY `uq_menu_kategori_adi` (`kategori_adi`);

--
-- Tablo için indeksler `musteri`
--
ALTER TABLE `musteri`
  ADD PRIMARY KEY (`musteri_kodu`),
  ADD KEY `idx_musteri_tipi` (`musteri_tipi`);

--
-- Tablo için indeksler `recete`
--
ALTER TABLE `recete`
  ADD PRIMARY KEY (`recete_id`),
  ADD UNIQUE KEY `uq_recete` (`yemek_kodu`,`hammadde_kodu`),
  ADD KEY `idx_recete_hammadde` (`hammadde_kodu`);

--
-- Tablo için indeksler `siparis`
--
ALTER TABLE `siparis`
  ADD PRIMARY KEY (`siparis_id`),
  ADD KEY `idx_siparis_musteri` (`musteri_kodu`),
  ADD KEY `idx_siparis_durum` (`durum`),
  ADD KEY `idx_siparis_teslim` (`teslim_tarihi`);

--
-- Tablo için indeksler `siparis_ek_hizmet`
--
ALTER TABLE `siparis_ek_hizmet`
  ADD PRIMARY KEY (`siparis_id`,`hizmet_kodu`),
  ADD KEY `idx_seh_hizmet` (`hizmet_kodu`);

--
-- Tablo için indeksler `siparis_kalemi`
--
ALTER TABLE `siparis_kalemi`
  ADD PRIMARY KEY (`kalem_id`),
  ADD UNIQUE KEY `uq_siparis_yemek` (`siparis_id`,`yemek_kodu`),
  ADD KEY `idx_kalem_yemek` (`yemek_kodu`);

--
-- Tablo için indeksler `tedarikci`
--
ALTER TABLE `tedarikci`
  ADD PRIMARY KEY (`tedarikci_kodu`);

--
-- Tablo için indeksler `tedarik_siparisi`
--
ALTER TABLE `tedarik_siparisi`
  ADD PRIMARY KEY (`tedarik_id`),
  ADD KEY `idx_tedarik_tedarikci` (`tedarikci_kodu`),
  ADD KEY `idx_tedarik_hammadde` (`hammadde_kodu`),
  ADD KEY `idx_tedarik_siparis` (`siparis_id`);

--
-- Tablo için indeksler `teslimat`
--
ALTER TABLE `teslimat`
  ADD PRIMARY KEY (`teslimat_id`),
  ADD KEY `idx_teslimat_siparis` (`siparis_id`),
  ADD KEY `idx_teslimat_durum` (`durum`);

--
-- Tablo için indeksler `teslimat_bolgesi`
--
ALTER TABLE `teslimat_bolgesi`
  ADD PRIMARY KEY (`bolge_id`),
  ADD UNIQUE KEY `uq_bolge` (`il`,`ilce`);

--
-- Tablo için indeksler `teslimat_sorun`
--
ALTER TABLE `teslimat_sorun`
  ADD PRIMARY KEY (`sorun_id`),
  ADD KEY `idx_sorun_teslimat` (`teslimat_id`);

--
-- Tablo için indeksler `teslimat_ucret_kademe`
--
ALTER TABLE `teslimat_ucret_kademe`
  ADD PRIMARY KEY (`kademe_id`),
  ADD UNIQUE KEY `uq_kademe_baslangic` (`km_baslangic`);

--
-- Tablo için indeksler `uretim_emri`
--
ALTER TABLE `uretim_emri`
  ADD PRIMARY KEY (`uretim_id`),
  ADD UNIQUE KEY `uq_uretim_siparis` (`siparis_id`);

--
-- Tablo için indeksler `yemek`
--
ALTER TABLE `yemek`
  ADD PRIMARY KEY (`yemek_kodu`),
  ADD UNIQUE KEY `uq_yemek_adi` (`yemek_adi`),
  ADD KEY `idx_yemek_grubu` (`grubu`),
  ADD KEY `idx_yemek_vejetaryen` (`vejetaryen`);

--
-- Dökümü yapılmış tablolar için AUTO_INCREMENT değeri
--

--
-- Tablo için AUTO_INCREMENT değeri `aylik_menu`
--
ALTER TABLE `aylik_menu`
  MODIFY `menu_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- Tablo için AUTO_INCREMENT değeri `eposta_kaydi`
--
ALTER TABLE `eposta_kaydi`
  MODIFY `eposta_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- Tablo için AUTO_INCREMENT değeri `geri_bildirim`
--
ALTER TABLE `geri_bildirim`
  MODIFY `geri_bildirim_id` int NOT NULL AUTO_INCREMENT;

--
-- Tablo için AUTO_INCREMENT değeri `kullanici`
--
ALTER TABLE `kullanici`
  MODIFY `kullanici_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- Tablo için AUTO_INCREMENT değeri `recete`
--
ALTER TABLE `recete`
  MODIFY `recete_id` int NOT NULL AUTO_INCREMENT;

--
-- Tablo için AUTO_INCREMENT değeri `siparis`
--
ALTER TABLE `siparis`
  MODIFY `siparis_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- Tablo için AUTO_INCREMENT değeri `siparis_kalemi`
--
ALTER TABLE `siparis_kalemi`
  MODIFY `kalem_id` int NOT NULL AUTO_INCREMENT;

--
-- Tablo için AUTO_INCREMENT değeri `tedarik_siparisi`
--
ALTER TABLE `tedarik_siparisi`
  MODIFY `tedarik_id` int NOT NULL AUTO_INCREMENT;

--
-- Tablo için AUTO_INCREMENT değeri `teslimat`
--
ALTER TABLE `teslimat`
  MODIFY `teslimat_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Tablo için AUTO_INCREMENT değeri `teslimat_bolgesi`
--
ALTER TABLE `teslimat_bolgesi`
  MODIFY `bolge_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=85;

--
-- Tablo için AUTO_INCREMENT değeri `teslimat_sorun`
--
ALTER TABLE `teslimat_sorun`
  MODIFY `sorun_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Tablo için AUTO_INCREMENT değeri `teslimat_ucret_kademe`
--
ALTER TABLE `teslimat_ucret_kademe`
  MODIFY `kademe_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Tablo için AUTO_INCREMENT değeri `uretim_emri`
--
ALTER TABLE `uretim_emri`
  MODIFY `uretim_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_hammadde_stok_durum`
--
DROP TABLE IF EXISTS `v_hammadde_stok_durum`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_hammadde_stok_durum`  AS SELECT `h`.`hammadde_kodu` AS `hammadde_kodu`, `h`.`hammadde_adi` AS `hammadde_adi`, `h`.`grubu` AS `grubu`, `h`.`mevcut_miktar` AS `mevcut_miktar`, `h`.`asgari_stok` AS `asgari_stok`, `h`.`birim` AS `birim`, (case when (`h`.`mevcut_miktar` <= `h`.`asgari_stok`) then ('KRİTİK' collate utf8mb4_turkish_ci) else ('Yeterli' collate utf8mb4_turkish_ci) end) AS `stok_durumu`, `t`.`tedarikci_adi` AS `tedarikci_adi` FROM (`hammadde` `h` left join `tedarikci` `t` on((`t`.`tedarikci_kodu` = `h`.`tedarikci_kodu`))) ;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_menu_maliyet`
--
DROP TABLE IF EXISTS `v_menu_maliyet`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_menu_maliyet`  AS SELECT `mi`.`menu_kodu` AS `menu_kodu`, round(sum((`mi`.`porsiyon_adedi` * coalesce(`rm`.`maliyet`,`y`.`tahmini_maliyet`,0))),4) AS `maliyet` FROM ((`menu_icerik` `mi` join `yemek` `y` on((`y`.`yemek_kodu` = `mi`.`yemek_kodu`))) left join `v_recete_maliyet` `rm` on((`rm`.`yemek_kodu` = `mi`.`yemek_kodu`))) GROUP BY `mi`.`menu_kodu` ;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_recete_maliyet`
--
DROP TABLE IF EXISTS `v_recete_maliyet`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_recete_maliyet`  AS SELECT `r`.`yemek_kodu` AS `yemek_kodu`, round(sum((`r`.`miktar` * `h`.`alis_fiyati`)),4) AS `maliyet` FROM (`recete` `r` join `hammadde` `h` on((`h`.`hammadde_kodu` = `r`.`hammadde_kodu`))) GROUP BY `r`.`yemek_kodu` ;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_siparis_hammadde_ihtiyac`
--
DROP TABLE IF EXISTS `v_siparis_hammadde_ihtiyac`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_siparis_hammadde_ihtiyac`  AS SELECT `a`.`siparis_id` AS `siparis_id`, `h`.`hammadde_kodu` AS `hammadde_kodu`, `h`.`hammadde_adi` AS `hammadde_adi`, `h`.`birim` AS `birim`, round(sum((`a`.`porsiyon_adedi` * `r`.`miktar`)),3) AS `gerekli_miktar`, `h`.`mevcut_miktar` AS `mevcut_miktar`, greatest((round(sum((`a`.`porsiyon_adedi` * `r`.`miktar`)),3) - `h`.`mevcut_miktar`),0) AS `eksik_miktar`, (case when (sum((`a`.`porsiyon_adedi` * `r`.`miktar`)) <= `h`.`mevcut_miktar`) then ('Yeterli' collate utf8mb4_turkish_ci) else ('Eksik' collate utf8mb4_turkish_ci) end) AS `stok_yeterli_mi` FROM ((`v_siparis_yemek_acilim` `a` join `recete` `r` on((`r`.`yemek_kodu` = `a`.`yemek_kodu`))) join `hammadde` `h` on((`h`.`hammadde_kodu` = `r`.`hammadde_kodu`))) GROUP BY `a`.`siparis_id`, `h`.`hammadde_kodu`, `h`.`hammadde_adi`, `h`.`birim`, `h`.`mevcut_miktar` ;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_siparis_ozet`
--
DROP TABLE IF EXISTS `v_siparis_ozet`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_siparis_ozet`  AS SELECT `s`.`siparis_id` AS `siparis_id`, `m`.`ad_firma` AS `ad_firma`, `m`.`musteri_tipi` AS `musteri_tipi`, `s`.`teslim_tarihi` AS `teslim_tarihi`, `s`.`teslim_saati` AS `teslim_saati`, `s`.`durum` AS `durum`, coalesce(sum(`sk`.`porsiyon_adedi`),0) AS `toplam_porsiyon`, coalesce(sum((`sk`.`porsiyon_adedi` * `sk`.`birim_fiyat`)),0) AS `toplam_tutar`, coalesce(round(sum((`sk`.`porsiyon_adedi` * `vm`.`birim_maliyet`)),2),0) AS `toplam_maliyet` FROM (((`siparis` `s` join `musteri` `m` on((`m`.`musteri_kodu` = `s`.`musteri_kodu`))) left join `siparis_kalemi` `sk` on((`sk`.`siparis_id` = `s`.`siparis_id`))) left join `v_yemek_maliyet` `vm` on((`vm`.`yemek_kodu` = `sk`.`yemek_kodu`))) GROUP BY `s`.`siparis_id`, `m`.`ad_firma`, `m`.`musteri_tipi`, `s`.`teslim_tarihi`, `s`.`teslim_saati`, `s`.`durum` ;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_siparis_yemek_acilim`
--
DROP TABLE IF EXISTS `v_siparis_yemek_acilim`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_siparis_yemek_acilim`  AS SELECT `sk`.`siparis_id` AS `siparis_id`, coalesce(`mi`.`yemek_kodu`,`sk`.`yemek_kodu`) AS `yemek_kodu`, (`sk`.`porsiyon_adedi` * coalesce(`mi`.`porsiyon_adedi`,1)) AS `porsiyon_adedi` FROM (`siparis_kalemi` `sk` left join `menu_icerik` `mi` on((`mi`.`menu_kodu` = `sk`.`yemek_kodu`))) ;

-- --------------------------------------------------------

--
-- Görünüm yapısı `v_yemek_maliyet`
--
DROP TABLE IF EXISTS `v_yemek_maliyet`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_yemek_maliyet`  AS SELECT `y`.`yemek_kodu` AS `yemek_kodu`, `y`.`yemek_adi` AS `yemek_adi`, `y`.`grubu` AS `grubu`, `y`.`vejetaryen` AS `vejetaryen`, `y`.`satis_fiyati` AS `satis_fiyati`, (case when (`rm`.`yemek_kodu` is not null) then ('Reçete' collate utf8mb4_turkish_ci) when (`mm`.`menu_kodu` is not null) then ('Menü' collate utf8mb4_turkish_ci) else ('Tahmini' collate utf8mb4_turkish_ci) end) AS `maliyet_kaynagi`, coalesce(`rm`.`maliyet`,`mm`.`maliyet`,`y`.`tahmini_maliyet`) AS `birim_maliyet`, round((`y`.`satis_fiyati` - coalesce(`rm`.`maliyet`,`mm`.`maliyet`,`y`.`tahmini_maliyet`,0)),2) AS `birim_kar` FROM ((`yemek` `y` left join `v_recete_maliyet` `rm` on((`rm`.`yemek_kodu` = `y`.`yemek_kodu`))) left join `v_menu_maliyet` `mm` on((`mm`.`menu_kodu` = `y`.`yemek_kodu`))) ;

--
-- Dökümü yapılmış tablolar için kısıtlamalar
--

--
-- Tablo kısıtlamaları `aylik_menu`
--
ALTER TABLE `aylik_menu`
  ADD CONSTRAINT `fk_aylik_menu_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `menu_kategori` (`kategori_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_aylik_menu_yemek` FOREIGN KEY (`yemek_kodu`) REFERENCES `yemek` (`yemek_kodu`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `eposta_kaydi`
--
ALTER TABLE `eposta_kaydi`
  ADD CONSTRAINT `fk_eposta_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `geri_bildirim`
--
ALTER TABLE `geri_bildirim`
  ADD CONSTRAINT `fk_gb_musteri` FOREIGN KEY (`musteri_kodu`) REFERENCES `musteri` (`musteri_kodu`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_gb_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `hammadde`
--
ALTER TABLE `hammadde`
  ADD CONSTRAINT `fk_hammadde_tedarikci` FOREIGN KEY (`tedarikci_kodu`) REFERENCES `tedarikci` (`tedarikci_kodu`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `kullanici`
--
ALTER TABLE `kullanici`
  ADD CONSTRAINT `fk_kullanici_musteri` FOREIGN KEY (`musteri_kodu`) REFERENCES `musteri` (`musteri_kodu`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `menu_icerik`
--
ALTER TABLE `menu_icerik`
  ADD CONSTRAINT `fk_menu_menu` FOREIGN KEY (`menu_kodu`) REFERENCES `yemek` (`yemek_kodu`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_menu_yemek` FOREIGN KEY (`yemek_kodu`) REFERENCES `yemek` (`yemek_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `recete`
--
ALTER TABLE `recete`
  ADD CONSTRAINT `fk_recete_hammadde` FOREIGN KEY (`hammadde_kodu`) REFERENCES `hammadde` (`hammadde_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_recete_yemek` FOREIGN KEY (`yemek_kodu`) REFERENCES `yemek` (`yemek_kodu`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `siparis`
--
ALTER TABLE `siparis`
  ADD CONSTRAINT `fk_siparis_musteri` FOREIGN KEY (`musteri_kodu`) REFERENCES `musteri` (`musteri_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `siparis_ek_hizmet`
--
ALTER TABLE `siparis_ek_hizmet`
  ADD CONSTRAINT `fk_seh_hizmet` FOREIGN KEY (`hizmet_kodu`) REFERENCES `ek_hizmet` (`hizmet_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_seh_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `siparis_kalemi`
--
ALTER TABLE `siparis_kalemi`
  ADD CONSTRAINT `fk_kalem_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_kalem_yemek` FOREIGN KEY (`yemek_kodu`) REFERENCES `yemek` (`yemek_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `tedarik_siparisi`
--
ALTER TABLE `tedarik_siparisi`
  ADD CONSTRAINT `fk_tedarik_hammadde` FOREIGN KEY (`hammadde_kodu`) REFERENCES `hammadde` (`hammadde_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tedarik_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tedarik_tedarikci` FOREIGN KEY (`tedarikci_kodu`) REFERENCES `tedarikci` (`tedarikci_kodu`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `teslimat`
--
ALTER TABLE `teslimat`
  ADD CONSTRAINT `fk_teslimat_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `teslimat_sorun`
--
ALTER TABLE `teslimat_sorun`
  ADD CONSTRAINT `fk_sorun_teslimat` FOREIGN KEY (`teslimat_id`) REFERENCES `teslimat` (`teslimat_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Tablo kısıtlamaları `uretim_emri`
--
ALTER TABLE `uretim_emri`
  ADD CONSTRAINT `fk_uretim_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
