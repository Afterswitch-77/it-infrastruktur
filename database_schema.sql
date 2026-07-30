-- ==============================================================================
-- DATABASE SCHEMA: SISTEM MANAJEMEN INFRASTRUKTUR & TOPOLOGI JARINGAN RSU HERMINA
-- Dialek DBMS: MySQL 8.0+ / MariaDB 10.5+
-- Dibuat untuk: Import ke MySQL Local, phpMyAdmin, DBeaver, atau MySQL Workbench
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `rsu_hermina_network` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `rsu_hermina_network`;

-- Disable Foreign Key Checks saat pembuatan tabel
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. TABEL LANTAI GEDUNG (FLOORS)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `floors`;
CREATE TABLE `floors` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID Unik Lantai, contoh: floor-1',
  `name` VARCHAR(100) NOT NULL COMMENT 'Nama Lantai, contoh: Lantai 1',
  `level` INT NOT NULL COMMENT 'Tingkat Lantai (1, 2, 3, 4, 5)',
  `description` VARCHAR(255) DEFAULT NULL COMMENT 'Deskripsi Ruangan / Zona',
  `building_name` VARCHAR(150) DEFAULT 'Rumah Sakit Hermina Kendari' COMMENT 'Nama Gedung',
  `scale_ratio` VARCHAR(50) DEFAULT '1 : 200' COMMENT 'Rasio Skala Denah',
  `image_url` LONGTEXT DEFAULT NULL COMMENT 'URL / Base64 Denah Floorplan',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Master Lantai Gedung';

-- ------------------------------------------------------------------------------
-- 2. TABEL KATEGORI PERANGKAT (HARDWARE_CATEGORIES)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `hardware_categories`;
CREATE TABLE `hardware_categories` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'Kode Kategori (pc, ap_wifi, switch, dll)',
  `label` VARCHAR(100) NOT NULL COMMENT 'Label Nama Kategori',
  `color_hex` VARCHAR(20) NOT NULL COMMENT 'Kode Warna Representasi (contoh: #ef4444)',
  `default_prefix` VARCHAR(20) NOT NULL COMMENT 'Prefix Kode Otomatis (contoh: PC-, AP-)',
  `icon_name` VARCHAR(50) DEFAULT 'Monitor' COMMENT 'Nama Icon Lucide',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Master Kategori Perangkat IT';

-- ------------------------------------------------------------------------------
-- 3. TABEL PROVIDER ISP (ISP_PROVIDERS)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `isp_providers`;
CREATE TABLE `isp_providers` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID Unik ISP, contoh: isp-1',
  `name` VARCHAR(150) NOT NULL COMMENT 'Nama Layanan / Provider',
  `bandwidth` VARCHAR(50) NOT NULL COMMENT 'Kapasitas Bandwidth, contoh: 1 Gbps',
  `ip_public` VARCHAR(45) NOT NULL COMMENT 'IP Address Public',
  `connection_type` VARCHAR(50) DEFAULT 'Fiber Optic' COMMENT 'Tipe Koneksi (Fiber, Wireless, dll)',
  `status` ENUM('active_primary', 'active_secondary', 'idle_backup') NOT NULL DEFAULT 'idle_backup' COMMENT 'Status Operasional ISP',
  `sla_guarantee` VARCHAR(20) DEFAULT '99.9%' COMMENT 'Jaminan SLA Provider',
  `account_number` VARCHAR(100) DEFAULT NULL COMMENT 'Nomor Pelanggan / ID Sirkit',
  `contact_person` VARCHAR(255) DEFAULT NULL COMMENT 'NOC / Technical Contact Person',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Provider Internet (WAN)';

-- ------------------------------------------------------------------------------
-- 4. TABEL PERANGKAT FIREWALL (FIREWALLS)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `firewalls`;
CREATE TABLE `firewalls` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID Unik Firewall, contoh: fw-main',
  `name` VARCHAR(150) NOT NULL COMMENT 'Nama Perangkat Firewall',
  `model` VARCHAR(100) NOT NULL COMMENT 'Model Seri, contoh: FortiGate 100F',
  `ip_address` VARCHAR(45) NOT NULL COMMENT 'IP Address Management',
  `type` ENUM('main', 'backup') NOT NULL DEFAULT 'main' COMMENT 'Peran dalam HA (High Availability)',
  `status` ENUM('active', 'standby', 'maintenance') NOT NULL DEFAULT 'active' COMMENT 'Status Operasional',
  `serial_number` VARCHAR(100) DEFAULT NULL COMMENT 'Nomor Seri Perangkat',
  `firmware_version` VARCHAR(50) DEFAULT NULL COMMENT 'Versi Firmware FortiOS',
  `notes` TEXT DEFAULT NULL COMMENT 'Catatan Aturan UTM / Konfigurasi',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Perangkat Keamanan Firewall HA';

-- ------------------------------------------------------------------------------
-- 5. TABEL SWITCH HUB & CORE SWITCH (SWITCH_HUBS)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `switch_hubs`;
CREATE TABLE `switch_hubs` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID Switch, contoh: sw-fl1-a',
  `floor_id` VARCHAR(50) DEFAULT NULL COMMENT 'Foreign Key ke `floors`.`id`',
  `name` VARCHAR(150) NOT NULL COMMENT 'Nama Switch Hub',
  `ip_address` VARCHAR(45) NOT NULL COMMENT 'IP Address Management',
  `is_core` TINYINT(1) DEFAULT 0 COMMENT '1 jika Core / Distributor Switch',
  `total_ports` INT DEFAULT 48 COMMENT 'Kapasitas Port (24 / 48 Port)',
  `status` ENUM('online', 'offline', 'maintenance') DEFAULT 'online',
  `brand_model` VARCHAR(100) DEFAULT 'Cisco Catalyst 2960X' COMMENT 'Merk dan Tipe Switch',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_switch_floor` FOREIGN KEY (`floor_id`) REFERENCES `floors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Switch Hub Per Lantai';

-- ------------------------------------------------------------------------------
-- 6. TABEL PERANGKAT KERAS & ENDPOINT IT (HARDWARE_PINS / DEVICES)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `hardware_pins`;
CREATE TABLE `hardware_pins` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID Unik Perangkat, contoh: pin-101',
  `floor_id` VARCHAR(50) NOT NULL COMMENT 'Foreign Key ke `floors`.`id`',
  `code` VARCHAR(50) NOT NULL COMMENT 'Kode Inventaris / Tag (contoh: PC-01, AP-12)',
  `name` VARCHAR(150) NOT NULL COMMENT 'Nama Perangkat / User',
  `category_id` VARCHAR(50) NOT NULL COMMENT 'Foreign Key ke `hardware_categories`.`id`',
  `status` ENUM('online', 'offline', 'maintenance') NOT NULL DEFAULT 'online',
  `pos_x` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Koordinat Posisi X di Denah (%)',
  `pos_y` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Koordinat Posisi Y di Denah (%)',
  `room_name` VARCHAR(150) NOT NULL COMMENT 'Ruangan / Lokasi Unit',
  `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP Address IPv4 / IPv6',
  `mac_address` VARCHAR(50) DEFAULT NULL COMMENT 'MAC Address Hardware',
  `brand_model` VARCHAR(150) DEFAULT NULL COMMENT 'Merk dan Tipe Spesifik',
  `spec_summary` TEXT DEFAULT NULL COMMENT 'Rincian Spesifikasi Teknik',
  `serial_number` VARCHAR(100) DEFAULT NULL COMMENT 'Serial Number',
  `switch_id` VARCHAR(50) DEFAULT NULL COMMENT 'Tersambung ke Switch Hub ID',
  `switch_port` VARCHAR(50) DEFAULT NULL COMMENT 'Nomor Port Switch (contoh: Port 12)',
  `vlan_segment` VARCHAR(100) DEFAULT 'VLAN 10 (Utama)' COMMENT 'Segmen VLAN Network',
  `assigned_user` VARCHAR(150) DEFAULT NULL COMMENT 'Pengguna / Penanggung Jawab Unit',
  `installed_date` DATE DEFAULT NULL COMMENT 'Tanggal Mulai Terpasang',
  `last_maintenance` DATE DEFAULT NULL COMMENT 'Tanggal Pemeliharaan Terakhir',
  `notes` TEXT DEFAULT NULL COMMENT 'Catatan Tambahan',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_pin_floor` FOREIGN KEY (`floor_id`) REFERENCES `floors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_pin_category` FOREIGN KEY (`category_id`) REFERENCES `hardware_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_pin_switch` FOREIGN KEY (`switch_id`) REFERENCES `switch_hubs` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Utama Perangkat Endpoint IT';

-- ------------------------------------------------------------------------------
-- 7. TABEL MAPPING PORT SWITCH (SWITCH_PORT_MAPPINGS)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `switch_port_mappings`;
CREATE TABLE `switch_port_mappings` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `switch_id` VARCHAR(50) NOT NULL COMMENT 'Foreign Key ke `switch_hubs`.`id`',
  `port_number` INT NOT NULL COMMENT 'Nomor Port (1 s/d 48)',
  `device_id` VARCHAR(50) DEFAULT NULL COMMENT 'Foreign Key ke `hardware_pins`.`id`',
  `vlan_tag` VARCHAR(50) DEFAULT 'VLAN 10',
  `port_speed` VARCHAR(20) DEFAULT '1 Gbps',
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_switch_port` (`switch_id`, `port_number`),
  CONSTRAINT `fk_port_switch` FOREIGN KEY (`switch_id`) REFERENCES `switch_hubs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_port_device` FOREIGN KEY (`device_id`) REFERENCES `hardware_pins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel Detail Alokasi Port Switch Hub';

-- ------------------------------------------------------------------------------
-- 8. TABEL CATATAN RIWAYAT & MAINTENANCE (DEVICE_LOGS)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS `device_logs`;
CREATE TABLE `device_logs` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY COMMENT 'ID Unik Catatan Log, contoh: log-101',
  `device_id` VARCHAR(50) NOT NULL COMMENT 'ID Perangkat Terkait (ISP, FW, Switch, PC, dll)',
  `device_name` VARCHAR(150) NOT NULL COMMENT 'Nama Perangkat Saat Log Dicatat',
  `device_type` ENUM('isp', 'firewall', 'switch', 'wlc', 'ap', 'endpoint') NOT NULL DEFAULT 'endpoint',
  `log_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Waktu Kejadian / Pemeliharaan',
  `technician_name` VARCHAR(150) NOT NULL COMMENT 'Nama Teknisi IT / Admin',
  `category` ENUM('Maintenance', 'Installation', 'Upgrade Firmware', 'Perbaikan / Incident', 'Pemeriksaan Rutin') NOT NULL DEFAULT 'Maintenance',
  `description` TEXT NOT NULL COMMENT 'Deskripsi Rinci Pekerjaan / Insiden',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_device_logs` (`device_id`, `log_date`),
  INDEX `idx_log_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel History Audit & Pemeliharaan IT';


-- ==============================================================================
-- INITIAL SEED DATA (DATA AWAL DUMMY)
-- ==============================================================================

-- 1. Seed Floors
INSERT INTO `floors` (`id`, `name`, `level`, `description`, `scale_ratio`) VALUES
('floor-1', 'Lantai 1', 1, 'Lobby Utama, Radiologi, Kasir, IGD, BPJS', '1 : 200'),
('floor-2', 'Lantai 2', 2, 'Poliklinik Spesialis, Laboratorium, Farmasi', '1 : 200'),
('floor-3', 'Lantai 3', 3, 'Ruang Rawat Inap & ICU', '1 : 200'),
('floor-4', 'Lantai 4', 4, 'Manajemen, Direksi & Keuangan', '1 : 200'),
('floor-5', 'Lantai 5', 5, 'Ruang Server IT & Data Center', '1 : 200');

-- 2. Seed Categories
INSERT INTO `hardware_categories` (`id`, `label`, `color_hex`, `default_prefix`, `icon_name`) VALUES
('pc', 'PC Desktop', '#ef4444', 'PC-', 'Monitor'),
('ap_wifi', 'AP Wi-Fi', '#eab308', 'AP-', 'Wifi'),
('switch', 'Switch Network', '#3b82f6', 'SW-', 'Server'),
('modul_lan', 'Modul LAN / Outlet', '#10b981', 'LAN-', 'Network'),
('mesin_absen', 'Mesin Absen', '#06b6d4', 'ABS-', 'Fingerprint'),
('desktop_wifi', 'Desktop Wi-Fi', '#f97316', 'PCW-', 'Laptop'),
('alat_kesehatan', 'Alat Kesehatan IT', '#8b5cf6', 'MED-', 'Activity'),
('cctv', 'Modul CCTV', '#64748b', 'CCTV-', 'Video'),
('printer', 'Printer / Passbook', '#a855f7', 'PRN-', 'Printer');

-- 3. Seed Provider ISP (5 Providers)
INSERT INTO `isp_providers` (`id`, `name`, `bandwidth`, `ip_public`, `connection_type`, `status`, `sla_guarantee`, `account_number`, `contact_person`) VALUES
('isp-1', 'Telkom Astinet Dedicated', '1 Gbps', '180.250.44.1', 'Fiber Optic', 'active_primary', '99.9%', '1220918821', 'Support Telkom (0811-2233-4455)'),
('isp-2', 'Indosat Ooredoo Business', '500 Mbps', '202.155.12.8', 'Fiber Optic', 'active_secondary', '99.5%', 'IND-882910', 'NOC Indosat (021-3000-8888)'),
('isp-3', 'Biznet Metronet Dedicated', '300 Mbps', '103.111.88.5', 'Fiber Optic', 'idle_backup', '99.0%', 'BIZ-993812', 'Helpdesk Biznet'),
('isp-4', 'Icon+ PLN Network', '200 Mbps', '118.97.200.12', 'Fiber Optic', 'idle_backup', '99.0%', 'PLN-77382', 'Support Icon+'),
('isp-5', 'XL Axiata Business Fiber', '200 Mbps', '202.80.212.99', 'Fiber Optic', 'idle_backup', '99.0%', 'XL-112938', 'Corporate XL');

-- 4. Seed Firewalls (HA Pair)
INSERT INTO `firewalls` (`id`, `name`, `model`, `ip_address`, `type`, `status`, `serial_number`, `firmware_version`, `notes`) VALUES
('fw-main', 'FortiGate 100F (Primary Main)', 'FortiGate 100F', '192.168.1.1', 'main', 'active', 'FG100F-8829102', 'v7.2.5 LTS', 'Handling active UTM rules & Antivirus'),
('fw-backup', 'FortiGate 60F (Backup Secondary)', 'FortiGate 60F', '192.168.1.2', 'backup', 'standby', 'FG60F-9921823', 'v7.2.5 LTS', 'High Availability (HA) Sync Active Standby');

-- 5. Seed Switch Hubs
INSERT INTO `switch_hubs` (`id`, `floor_id`, `name`, `ip_address`, `is_core`, `total_ports`, `status`, `brand_model`) VALUES
('net-dist-switch-main', 'floor-5', 'Distributor Core Switch Cisco 9300', '10.10.0.1', 1, 48, 'online', 'Cisco Catalyst 9300 48P'),
('sw-fl1-a', 'floor-1', 'Switch Hub Lt.1-A', '10.10.1.1', 0, 48, 'online', 'Cisco Catalyst 2960X 48P'),
('sw-fl1-b', 'floor-1', 'Switch Hub Lt.1-B', '10.10.1.2', 0, 48, 'online', 'Cisco Catalyst 2960X 48P'),
('sw-fl2-a', 'floor-2', 'Switch Hub Lt.2', '10.10.2.1', 0, 48, 'online', 'Cisco Catalyst 2960X 48P'),
('sw-fl3-a', 'floor-3', 'Switch Hub Lt.3', '10.10.3.1', 0, 48, 'online', 'Cisco Catalyst 2960X 48P'),
('sw-fl4-a', 'floor-4', 'Switch Hub Lt.4', '10.10.4.1', 0, 48, 'online', 'Cisco Catalyst 2960X 48P'),
('sw-fl5-a', 'floor-5', 'Switch Hub Lt.5', '10.10.5.1', 0, 48, 'online', 'Cisco Catalyst 2960X 48P');

-- 6. Seed Device Logs
INSERT INTO `device_logs` (`id`, `device_id`, `device_name`, `device_type`, `log_date`, `technician_name`, `category`, `description`) VALUES
('log-1', 'isp-1', 'Telkom Astinet Dedicated', 'isp', '2026-07-20 09:00:00', 'Ahmad S. (Teknisi IT Infrastructure)', 'Upgrade Firmware', 'Peningkatan kapasitas bandwidth dari 500 Mbps ke 1 Gbps Dedicated untuk SIMRS & layanan BPJS Antrean Online.'),
('log-2', 'fw-main', 'FortiGate 100F (Primary Main)', 'firewall', '2026-07-25 11:30:00', 'Faisal R. (Senior Network Engineer)', 'Maintenance', 'Pembaruan Lisensi FortiGuard Security Subscriptions & Penerapan aturan Firewall baru untuk Web Server RSU.'),
('log-3', 'net-dist-switch-main', 'Distributor Core Switch Cisco 9300', 'switch', '2026-07-26 14:15:00', 'Budi Kurniawan (Support IT)', 'Pemeriksaan Rutin', 'Pembersihan debu di ruang server utama Lt.5, pengujian redundant power supply, dan verifikasi status SFP Transceiver.'),
('log-4', 'wlc-1', 'Cisco 3504 WLC Primary', 'wlc', '2026-07-28 16:00:00', 'Faisal R. (Senior Network Engineer)', 'Installation', 'Konfigurasi SSID Wi-Fi baru HERMINA-PASIEN-GUEST di VLAN 30 dengan pengaturnya bandwidth limit 5Mbps per user.'),
('log-5', 'sw-fl1-a', 'Switch Hub Lt.1-A', 'switch', '2026-07-29 10:20:00', 'Budi Kurniawan (Support IT)', 'Perbaikan / Incident', 'Penggantian kabel patch cord Cat6 pada Port 12 (PC Kasir Rawat Jalan) yang sempat mengalami intermitten connection.');

SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- END OF SQL SCHEMA SCRIPT
-- ==============================================================================
