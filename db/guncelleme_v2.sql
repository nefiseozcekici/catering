-- Firuz Catering: mevcut veritabanini yeni surume yukseltir (veriler korunur).
-- phpMyAdmin > catering_db > Ice Aktar ile BIR KEZ calistirin.
-- Yapilanlar: vejetaryen isareti, musteri e-postasi, e-posta kayit tablosu, yeni tabldot menuleri,
--             kurye/plaka/sef/mutfak notu alanlarinin kaldirilmasi, gorunumlerin yenilenmesi.
SET NAMES utf8mb4 COLLATE utf8mb4_turkish_ci;
USE `catering_db`;

DROP VIEW IF EXISTS `v_siparis_ozet`;
DROP VIEW IF EXISTS `v_siparis_hammadde_ihtiyac`;
DROP VIEW IF EXISTS `v_siparis_yemek_acilim`;
DROP VIEW IF EXISTS `v_hammadde_stok_durum`;
DROP VIEW IF EXISTS `v_yemek_maliyet`;
DROP VIEW IF EXISTS `v_menu_maliyet`;
DROP VIEW IF EXISTS `v_recete_maliyet`;

-- Her adim, daha once uygulandiysa atlanir (betik tekrar calistirilabilir).
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `yemek` ADD COLUMN `vejetaryen` TINYINT(1) NOT NULL DEFAULT 0, ADD INDEX `idx_yemek_vejetaryen` (`vejetaryen`)', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='yemek' AND COLUMN_NAME='vejetaryen');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)=0, 'ALTER TABLE `musteri` ADD COLUMN `eposta` VARCHAR(120) NULL', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='musteri' AND COLUMN_NAME='eposta');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)>0, 'ALTER TABLE `uretim_emri` DROP COLUMN `sef_adi`', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='uretim_emri' AND COLUMN_NAME='sef_adi');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)>0, 'ALTER TABLE `uretim_emri` DROP COLUMN `mutfak_notu`', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='uretim_emri' AND COLUMN_NAME='mutfak_notu');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)>0, 'ALTER TABLE `teslimat` DROP COLUMN `arac_plaka`', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='teslimat' AND COLUMN_NAME='arac_plaka');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;
SET @s = (SELECT IF(COUNT(*)>0, 'ALTER TABLE `teslimat` DROP COLUMN `kurye_adi`', 'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='teslimat' AND COLUMN_NAME='kurye_adi');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

CREATE TABLE IF NOT EXISTS `eposta_kaydi` (
  `eposta_id`  INT           NOT NULL AUTO_INCREMENT,
  `siparis_id` INT           NULL,
  `tur`        ENUM('Yönetici','Müşteri') NOT NULL,
  `alici`      VARCHAR(150)  NOT NULL,
  `konu`       VARCHAR(200)  NOT NULL,
  `icerik`     TEXT          NULL COMMENT 'Düz metin içerik',
  `durum`      ENUM('Gönderildi','Hata','Gönderilmedi') NOT NULL,
  `hata`       VARCHAR(500)  NULL,
  `olusturma`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`eposta_id`),
  KEY `idx_eposta_siparis` (`siparis_id`),
  KEY `idx_eposta_olusturma` (`olusturma`),
  CONSTRAINT `fk_eposta_siparis` FOREIGN KEY (`siparis_id`) REFERENCES `siparis` (`siparis_id`) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci COMMENT='Gönderilen (veya gönderilemeyen) e-posta bildirimleri';

-- Yeni tabldot menuleri (mevcut yemeklerden)
/*M!999999\- enable the sandbox mode */ 


LOCK TABLES `yemek` WRITE;
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-295','TABLDOT MENÜ - 5','TABLDOT',NULL,'PORSİYON',0,200.00,NULL,0);
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-296','TABLDOT MENÜ - 6','TABLDOT',NULL,'PORSİYON',0,410.00,NULL,0);
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-297','TABLDOT MENÜ - 7','TABLDOT',NULL,'PORSİYON',0,205.00,NULL,0);
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-298','TABLDOT VEJETARYEN MENÜ - 1','TABLDOT',NULL,'PORSİYON',0,160.00,NULL,1);
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-299','TABLDOT VEJETARYEN MENÜ - 2','TABLDOT',NULL,'PORSİYON',0,190.00,NULL,1);
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-300','TABLDOT VEJETARYEN MENÜ - 3','TABLDOT',NULL,'PORSİYON',0,150.00,NULL,1);
INSERT IGNORE INTO `yemek` (`yemek_kodu`, `yemek_adi`, `grubu`, `turu`, `birim`, `mevcut_miktar`, `satis_fiyati`, `tahmini_maliyet`, `vejetaryen`) VALUES ('YM-301','TABLDOT DİYET MENÜ - 1','TABLDOT',NULL,'PORSİYON',0,180.00,NULL,0);
UNLOCK TABLES;



/*M!999999\- enable the sandbox mode */ 


LOCK TABLES `menu_icerik` WRITE;
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-295','YM-024',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-295','YM-062',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-295','YM-094',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-295','YM-096',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-295','YM-169',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-295','YM-284',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-296','YM-013',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-296','YM-015',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-296','YM-105',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-296','YM-107',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-296','YM-113',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-296','YM-284',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-297','YM-023',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-297','YM-109',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-297','YM-139',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-297','YM-172',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-297','YM-282',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-297','YM-284',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-298','YM-014',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-298','YM-021',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-298','YM-024',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-298','YM-064',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-298','YM-135',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-298','YM-284',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-299','YM-015',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-299','YM-075',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-299','YM-081',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-299','YM-105',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-299','YM-134',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-299','YM-284',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-300','YM-016',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-300','YM-047',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-300','YM-068',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-300','YM-079',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-300','YM-083',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-300','YM-284',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-301','YM-049',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-301','YM-053',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-301','YM-220',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-301','YM-227',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-301','YM-241',1);
INSERT IGNORE INTO `menu_icerik` (`menu_kodu`, `yemek_kodu`, `porsiyon_adedi`) VALUES ('YM-301','YM-284',1);
UNLOCK TABLES;



-- Vejetaryen isaretleri
UPDATE `yemek` SET `vejetaryen` = 1 WHERE `yemek_kodu` IN ('YM-001', 'YM-013', 'YM-014', 'YM-015', 'YM-016', 'YM-018', 'YM-019', 'YM-020', 'YM-021', 'YM-022', 'YM-023', 'YM-024', 'YM-025', 'YM-026', 'YM-027', 'YM-028', 'YM-029', 'YM-030', 'YM-031', 'YM-032', 'YM-033', 'YM-034', 'YM-035', 'YM-036', 'YM-037', 'YM-038', 'YM-039', 'YM-040', 'YM-041', 'YM-042', 'YM-043', 'YM-044', 'YM-045', 'YM-046', 'YM-047', 'YM-048', 'YM-049', 'YM-050', 'YM-053', 'YM-055', 'YM-056', 'YM-057', 'YM-058', 'YM-060', 'YM-063', 'YM-064', 'YM-068', 'YM-069', 'YM-073', 'YM-074', 'YM-075', 'YM-077', 'YM-078', 'YM-079', 'YM-080', 'YM-081', 'YM-083', 'YM-084', 'YM-086', 'YM-087', 'YM-088', 'YM-089', 'YM-091', 'YM-093', 'YM-094', 'YM-096', 'YM-098', 'YM-101', 'YM-102', 'YM-104', 'YM-105', 'YM-109', 'YM-111', 'YM-113', 'YM-114', 'YM-116', 'YM-117', 'YM-118', 'YM-119', 'YM-120', 'YM-121', 'YM-122', 'YM-123', 'YM-124', 'YM-126', 'YM-127', 'YM-128', 'YM-129', 'YM-131', 'YM-134', 'YM-135', 'YM-136', 'YM-137', 'YM-138', 'YM-139', 'YM-140', 'YM-141', 'YM-142', 'YM-166', 'YM-167', 'YM-169', 'YM-171', 'YM-172', 'YM-173', 'YM-174', 'YM-176', 'YM-177', 'YM-178', 'YM-179', 'YM-180', 'YM-181', 'YM-182', 'YM-183', 'YM-184', 'YM-185', 'YM-186', 'YM-187', 'YM-188', 'YM-189', 'YM-190', 'YM-191', 'YM-192', 'YM-193', 'YM-194', 'YM-195', 'YM-196', 'YM-197', 'YM-199', 'YM-200', 'YM-202', 'YM-204', 'YM-205', 'YM-206', 'YM-207', 'YM-208', 'YM-209', 'YM-210', 'YM-211', 'YM-212', 'YM-213', 'YM-214', 'YM-215', 'YM-216', 'YM-217', 'YM-218', 'YM-219', 'YM-220', 'YM-221', 'YM-222', 'YM-223', 'YM-224', 'YM-225', 'YM-226', 'YM-227', 'YM-228', 'YM-229', 'YM-230', 'YM-231', 'YM-232', 'YM-233', 'YM-234', 'YM-235', 'YM-236', 'YM-237', 'YM-243', 'YM-244', 'YM-245', 'YM-246', 'YM-247', 'YM-248', 'YM-249', 'YM-250', 'YM-251', 'YM-252', 'YM-253', 'YM-254', 'YM-255', 'YM-256', 'YM-257', 'YM-258', 'YM-259', 'YM-260', 'YM-261', 'YM-262', 'YM-263', 'YM-264', 'YM-265', 'YM-266', 'YM-267', 'YM-268', 'YM-269', 'YM-270', 'YM-271', 'YM-272', 'YM-273', 'YM-274', 'YM-276', 'YM-277', 'YM-278', 'YM-279', 'YM-281', 'YM-284', 'YM-286', 'YM-287', 'YM-288', 'YM-289', 'YM-294');

-- Demo musteri e-postalari (ornek adresler; gercek adreslerle degistirin)
UPDATE `musteri` SET `eposta` = 'satinalma@akdeniztekstil.example' WHERE `musteri_kodu` = 'MS-001' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'idare@laragelisim.example' WHERE `musteri_kodu` = 'MS-002' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'yemekhane@konyaaltisifa.example' WHERE `musteri_kodu` = 'MS-003' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'ayse.ozkan@ornek.example' WHERE `musteri_kodu` = 'MS-004' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'fb@kemermarina.example' WHERE `musteri_kodu` = 'MS-005' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'ik@teknoparkyazilim.example' WHERE `musteri_kodu` = 'MS-006' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'yonetim@nilufer-huzurevi.example' WHERE `musteri_kodu` = 'MS-007' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'santiye@torosinsaat.example' WHERE `musteri_kodu` = 'MS-008' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'burak.tunc@ornek.example' WHERE `musteri_kodu` = 'MS-009' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'deniz.kaya@ornek.example' WHERE `musteri_kodu` = 'MS-010' AND `eposta` IS NULL;
UPDATE `musteri` SET `eposta` = 'kayit.test@ornek.example' WHERE `musteri_kodu` = 'MS-011' AND `eposta` IS NULL;

-- Gorunumler
CREATE VIEW `v_recete_maliyet` AS
SELECT r.`yemek_kodu`,
       ROUND(SUM(r.`miktar` * h.`alis_fiyati`), 4) AS `maliyet`
FROM `recete` r
JOIN `hammadde` h ON h.`hammadde_kodu` = r.`hammadde_kodu`
GROUP BY r.`yemek_kodu`;

-- Tabldot menü maliyeti (içerdiği yemeklerin maliyet toplamı)
CREATE VIEW `v_menu_maliyet` AS
SELECT mi.`menu_kodu`,
       ROUND(SUM(mi.`porsiyon_adedi` * COALESCE(rm.`maliyet`, y.`tahmini_maliyet`, 0)), 4) AS `maliyet`
FROM `menu_icerik` mi
JOIN `yemek` y ON y.`yemek_kodu` = mi.`yemek_kodu`
LEFT JOIN `v_recete_maliyet` rm ON rm.`yemek_kodu` = mi.`yemek_kodu`
GROUP BY mi.`menu_kodu`;

-- Her yemeğin birim maliyeti, kaynağı ve brüt kâr marjı
CREATE VIEW `v_yemek_maliyet` AS
SELECT y.`yemek_kodu`, y.`yemek_adi`, y.`grubu`, y.`vejetaryen`, y.`satis_fiyati`,
       CASE WHEN rm.`yemek_kodu` IS NOT NULL THEN 'Reçete' COLLATE utf8mb4_turkish_ci
            WHEN mm.`menu_kodu`  IS NOT NULL THEN 'Menü' COLLATE utf8mb4_turkish_ci
            ELSE 'Tahmini' COLLATE utf8mb4_turkish_ci END AS `maliyet_kaynagi`,
       COALESCE(rm.`maliyet`, mm.`maliyet`, y.`tahmini_maliyet`) AS `birim_maliyet`,
       ROUND(y.`satis_fiyati` - COALESCE(rm.`maliyet`, mm.`maliyet`, y.`tahmini_maliyet`, 0), 2) AS `birim_kar`
FROM `yemek` y
LEFT JOIN `v_recete_maliyet` rm ON rm.`yemek_kodu` = y.`yemek_kodu`
LEFT JOIN `v_menu_maliyet`   mm ON mm.`menu_kodu`  = y.`yemek_kodu`;

-- Hammadde stok durumu: mevcut <= asgari ise KRİTİK
CREATE VIEW `v_hammadde_stok_durum` AS
SELECT h.`hammadde_kodu`, h.`hammadde_adi`, h.`grubu`, h.`mevcut_miktar`, h.`asgari_stok`, h.`birim`,
       CASE WHEN h.`mevcut_miktar` <= h.`asgari_stok` THEN 'KRİTİK' COLLATE utf8mb4_turkish_ci ELSE 'Yeterli' COLLATE utf8mb4_turkish_ci END AS `stok_durumu`,
       t.`tedarikci_adi`
FROM `hammadde` h
LEFT JOIN `tedarikci` t ON t.`tedarikci_kodu` = h.`tedarikci_kodu`;

-- Sipariş kalemlerini açar: tabldot menü ise içindeki yemeklere ayrılır
CREATE VIEW `v_siparis_yemek_acilim` AS
SELECT sk.`siparis_id`,
       COALESCE(mi.`yemek_kodu`, sk.`yemek_kodu`) AS `yemek_kodu`,
       sk.`porsiyon_adedi` * COALESCE(mi.`porsiyon_adedi`, 1) AS `porsiyon_adedi`
FROM `siparis_kalemi` sk
LEFT JOIN `menu_icerik` mi ON mi.`menu_kodu` = sk.`yemek_kodu`;

-- AKIŞ: "Hammadde ihtiyacı hesapla" ve "Stok yeterli mi?" adımları
CREATE VIEW `v_siparis_hammadde_ihtiyac` AS
SELECT a.`siparis_id`, h.`hammadde_kodu`, h.`hammadde_adi`, h.`birim`,
       ROUND(SUM(a.`porsiyon_adedi` * r.`miktar`), 3) AS `gerekli_miktar`,
       h.`mevcut_miktar`,
       GREATEST(ROUND(SUM(a.`porsiyon_adedi` * r.`miktar`), 3) - h.`mevcut_miktar`, 0) AS `eksik_miktar`,
       CASE WHEN SUM(a.`porsiyon_adedi` * r.`miktar`) <= h.`mevcut_miktar` THEN 'Yeterli' COLLATE utf8mb4_turkish_ci ELSE 'Eksik' COLLATE utf8mb4_turkish_ci END AS `stok_yeterli_mi`
FROM `v_siparis_yemek_acilim` a
JOIN `recete`   r ON r.`yemek_kodu`    = a.`yemek_kodu`
JOIN `hammadde` h ON h.`hammadde_kodu` = r.`hammadde_kodu`
GROUP BY a.`siparis_id`, h.`hammadde_kodu`, h.`hammadde_adi`, h.`birim`, h.`mevcut_miktar`;

-- Sipariş özeti: müşteri, tutar, porsiyon sayısı, maliyet
CREATE VIEW `v_siparis_ozet` AS
SELECT s.`siparis_id`, m.`ad_firma`, m.`musteri_tipi`, s.`teslim_tarihi`, s.`teslim_saati`, s.`durum`,
       COALESCE(SUM(sk.`porsiyon_adedi`), 0) AS `toplam_porsiyon`,
       COALESCE(SUM(sk.`porsiyon_adedi` * sk.`birim_fiyat`), 0) AS `toplam_tutar`,
       COALESCE(ROUND(SUM(sk.`porsiyon_adedi` * vm.`birim_maliyet`), 2), 0) AS `toplam_maliyet`
FROM `siparis` s
JOIN `musteri` m ON m.`musteri_kodu` = s.`musteri_kodu`
LEFT JOIN `siparis_kalemi` sk ON sk.`siparis_id` = s.`siparis_id`
LEFT JOIN `v_yemek_maliyet` vm ON vm.`yemek_kodu` = sk.`yemek_kodu`
GROUP BY s.`siparis_id`, m.`ad_firma`, m.`musteri_tipi`, s.`teslim_tarihi`, s.`teslim_saati`, s.`durum`;

SET FOREIGN_KEY_CHECKS = 1;

-- Izmir adresleri: musteri bilgileri ve mevcut siparislerin teslimat adresi
UPDATE musteri SET ad_firma='Ege Tekstil San. ve Tic. A.Ş.', teslimat_adresi='Kemalpaşa OSB Mah. 3. Cadde No: 14, Kemalpaşa / İzmir', telefon='0232 346 18 52', eposta='satinalma@egetekstil.example' WHERE musteri_kodu='MS-001';
UPDATE musteri SET ad_firma='Karşıyaka Gelişim Koleji', teslimat_adresi='Bostanlı Mah. 1825 Sok. No: 7, Karşıyaka / İzmir', telefon='0232 324 76 09', eposta='idare@karsiyakagelisim.example' WHERE musteri_kodu='MS-002';
UPDATE musteri SET ad_firma='Bornova Özel Şifa Hastanesi', teslimat_adresi='Kazımdirik Mah. Ankara Cad. No: 112, Bornova / İzmir', telefon='0232 238 41 30', eposta='yemekhane@bornovasifa.example' WHERE musteri_kodu='MS-003';
UPDATE musteri SET ad_firma='Ayşe Özkan (Düğün Organizasyonu)', teslimat_adresi='Alsancak Mah. 1469 Sok. No: 45 Kat: 3, Konak / İzmir', telefon='0532 418 27 65', eposta='ayse.ozkan@ornek.example' WHERE musteri_kodu='MS-004';
UPDATE musteri SET ad_firma='Çeşme Marina Hotel', teslimat_adresi='Ilıca Mah. Sahil Yolu No: 3, Çeşme / İzmir', telefon='0232 814 52 90', eposta='fb@cesmemarina.example' WHERE musteri_kodu='MS-005';
UPDATE musteri SET ad_firma='Teknopark Yazılım Ltd. Şti.', teslimat_adresi='Ege Üniversitesi Teknopark B Blok No: 21, Bornova / İzmir', telefon='0232 227 63 84', eposta='ik@teknoparkyazilim.example' WHERE musteri_kodu='MS-006';
UPDATE musteri SET ad_firma='Nilüfer Hanım Huzurevi ve Yaşlı Bakım Merkezi', teslimat_adresi='Güzelyalı Mah. Bahçelievler Sok. No: 9, Konak / İzmir', telefon='0232 345 09 17', eposta='yonetim@nilufer-huzurevi.example' WHERE musteri_kodu='MS-007';
UPDATE musteri SET ad_firma='Gediz İnşaat Taahhüt A.Ş.', teslimat_adresi='Çiğli Atatürk Organize Sanayi Bölgesi, Şantiye Sahası, Çiğli / İzmir', telefon='0232 513 36 48', eposta='santiye@gedizinsaat.example' WHERE musteri_kodu='MS-008';
UPDATE musteri SET ad_firma='Burak Tunç', teslimat_adresi='Mithatpaşa Mah. Tekelioğlu Cad. No: 58, Balçova / İzmir', telefon='0232 311 72 05', eposta='burak.tunc@ornek.example' WHERE musteri_kodu='MS-009';
UPDATE musteri SET ad_firma='Deniz Kaya (Nişan Yemeği)', teslimat_adresi='Mavişehir Mah. 6165 Sok. No: 12 Kat: 2, Karşıyaka / İzmir', telefon='0505 972 14 38', eposta='deniz.kaya@ornek.example' WHERE musteri_kodu='MS-010';
UPDATE siparis s JOIN musteri m ON m.musteri_kodu = s.musteri_kodu
   SET s.teslimat_adresi = m.teslimat_adresi
 WHERE s.teslimat_adresi LIKE '%Antalya%' OR s.teslimat_adresi = '';
