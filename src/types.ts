export type HardwareCategory = 
  | 'pc'
  | 'ap_wifi'
  | 'switch'
  | 'modul_lan'
  | 'mesin_absen'
  | 'desktop_wifi'
  | 'alat_kesehatan'
  | 'cctv'
  | 'printer';

export type HardwareStatus = 'online' | 'offline' | 'maintenance';
export type PinDisplayMode = 'badge' | 'compact' | 'dot';

export interface HardwarePin {
  id: string;
  floorId?: string;          // e.g., "floor-1", "floor-2", "floor-3", "floor-4", "floor-5"
  code: string;              // e.g., "1", "AP1", "SW-01", "74", "p1"
  name: string;              // e.g., "PC Kasir Rawat Jalan"
  category: HardwareCategory;
  status: HardwareStatus;
  x: number;                 // Percentage (0 - 100)
  y: number;                 // Percentage (0 - 100)
  room: string;              // e.g., "R. RADIOLOGI", "R. FARMASI", "POLI REGULER"
  ipAddress: string;
  macAddress?: string;
  brandModel?: string;       // e.g., "HP ProDesk 400 G7 / Aruba AP-505"
  specSummary?: string;      // e.g., "Core i5-10500, 16GB RAM, 512GB SSD"
  serialNumber?: string;
  switchPort?: string;       // e.g., "Switch 1 - Port 24"
  vlan?: string;             // e.g., "VLAN 20 (Medis)"
  assignedUser?: string;     // e.g., "Petugas Kasir / IT Support"
  installedDate?: string;
  lastMaintenance?: string;
  notes?: string;
}

export interface FloorItem {
  id: string;                // e.g., "floor-1"
  name: string;              // e.g., "Lantai 1"
  level: number;             // 1, 2, 3, 4, 5
  description: string;       // e.g., "Lobby Utama, Radiologi, Kasir, IGD, BPJS"
  buildingName?: string;     // e.g., "Rumah Sakit Hermina Kendari"
  imageUrl?: string;         // Base64 or uploaded URL for custom image
  scaleRatio?: string;        // e.g., "1 : 200"
}

export interface FloorPlan {
  id: string;
  name: string;
  buildingName: string;
  floor: string;
  imageUrl?: string;        // Base64 or uploaded URL
  isDefaultSvg?: boolean;   // True if built-in SVG
  scaleRatio?: string;      // e.g., "1 : 200"
}

export interface CategoryInfo {
  id: HardwareCategory;
  label: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  iconName: string;
  defaultPrefix: string;
}

export const CATEGORY_CONFIG: Record<HardwareCategory, CategoryInfo> = {
  pc: {
    id: 'pc',
    label: 'PC Desktop',
    color: '#ef4444', // Red circle in PDF
    badgeBg: 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400',
    badgeText: 'PC Desktop',
    iconName: 'Monitor',
    defaultPrefix: 'PC-',
  },
  ap_wifi: {
    id: 'ap_wifi',
    label: 'AP Wi-Fi',
    color: '#eab308', // Yellow circle in PDF
    badgeBg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400',
    badgeText: 'AP Wi-Fi',
    iconName: 'Wifi',
    defaultPrefix: 'AP-',
  },
  switch: {
    id: 'switch',
    label: 'Switch Network',
    color: '#3b82f6', // Blue square
    badgeBg: 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400',
    badgeText: 'Switch',
    iconName: 'Server',
    defaultPrefix: 'SW-',
  },
  modul_lan: {
    id: 'modul_lan',
    label: 'Modul LAN / Outlet',
    color: '#10b981', // Green badge
    badgeBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    badgeText: 'Modul LAN',
    iconName: 'Network',
    defaultPrefix: 'LAN-',
  },
  mesin_absen: {
    id: 'mesin_absen',
    label: 'Mesin Absen',
    color: '#06b6d4', // Cyan
    badgeBg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-600 dark:text-cyan-400',
    badgeText: 'Mesin Absen',
    iconName: 'Fingerprint',
    defaultPrefix: 'ABS-',
  },
  desktop_wifi: {
    id: 'desktop_wifi',
    label: 'Desktop Wi-Fi',
    color: '#f97316', // Orange
    badgeBg: 'bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400',
    badgeText: 'Desktop Wi-Fi',
    iconName: 'Laptop',
    defaultPrefix: 'PCW-',
  },
  alat_kesehatan: {
    id: 'alat_kesehatan',
    label: 'Alat Kesehatan IT',
    color: '#8b5cf6', // Purple
    badgeBg: 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400',
    badgeText: 'Alat Medis',
    iconName: 'Activity',
    defaultPrefix: 'MED-',
  },
  cctv: {
    id: 'cctv',
    label: 'Modul CCTV',
    color: '#64748b', // Slate
    badgeBg: 'bg-slate-500/10 border-slate-500/30 text-slate-600 dark:text-slate-400',
    badgeText: 'CCTV',
    iconName: 'Video',
    defaultPrefix: 'CCTV-',
  },
  printer: {
    id: 'printer',
    label: 'Printer / Passbook',
    color: '#a855f7', // Magenta/Purple badge p1..p5
    badgeBg: 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-600 dark:text-fuchsia-400',
    badgeText: 'Printer',
    iconName: 'Printer',
    defaultPrefix: 'PRN-',
  },
};

export interface ISPItem {
  id: string;
  name: string;
  bandwidth: string;
  ipPublic: string;
  type: string;
  status: 'active_primary' | 'active_secondary' | 'idle_backup';
  sla: string;
  accountNumber?: string;
  contactPerson?: string;
}

export interface FirewallItem {
  id: string;
  name: string;
  model: string;
  ipAddress: string;
  type: 'main' | 'backup';
  status: 'active' | 'standby' | 'maintenance';
  serialNumber?: string;
  firmwareVersion?: string;
  notes?: string;
}

export interface DeviceLogItem {
  id: string;
  deviceId: string;
  deviceName: string;
  deviceType: 'isp' | 'firewall' | 'switch' | 'wlc' | 'ap' | 'endpoint';
  date: string;
  technician: string;
  category: 'Maintenance' | 'Installation' | 'Upgrade Firmware' | 'Perbaikan / Incident' | 'Pemeriksaan Rutin';
  description: string;
}
