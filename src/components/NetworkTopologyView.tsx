import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  MarkerType,
  Panel,
  useReactFlow,
  NodeProps,
  Node,
  Edge,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { HardwarePin, FloorItem, HardwareCategory, CATEGORY_CONFIG, ISPItem, FirewallItem, DeviceLogItem } from '../types';
import {
  Globe,
  Shield,
  Server,
  Wifi,
  Monitor,
  Printer,
  Video,
  Activity,
  Fingerprint,
  Search,
  Maximize2,
  Layers,
  Share2,
  Cpu,
  X,
  Laptop,
  Plus,
  FileText,
  Trash2,
  Edit3,
  Clock,
  History,
  User,
  Radio as AntennaIcon
} from 'lucide-react';

interface NetworkTopologyViewProps {
  pins: HardwarePin[];
  floors: FloorItem[];
  onSelectPin: (pin: HardwarePin) => void;
}

// Initial 5 ISPs Data State
const INITIAL_ISPS: ISPItem[] = [
  { id: 'isp-1', name: 'Telkom Astinet Dedicated', bandwidth: '1 Gbps', ipPublic: '180.250.44.1', type: 'Fiber Optic', status: 'active_primary', sla: '99.9%', accountNumber: '1220918821', contactPerson: 'Support Telkom (0811-2233-4455)' },
  { id: 'isp-2', name: 'Indosat Ooredoo Business', bandwidth: '500 Mbps', ipPublic: '202.155.12.8', type: 'Fiber Optic', status: 'active_secondary', sla: '99.5%', accountNumber: 'IND-882910', contactPerson: 'NOC Indosat (021-3000-8888)' },
  { id: 'isp-3', name: 'Biznet Metronet Dedicated', bandwidth: '300 Mbps', ipPublic: '103.111.88.5', type: 'Fiber Optic', status: 'idle_backup', sla: '99.0%', accountNumber: 'BIZ-993812', contactPerson: 'Helpdesk Biznet' },
  { id: 'isp-4', name: 'Icon+ PLN Network', bandwidth: '200 Mbps', ipPublic: '118.97.200.12', type: 'Fiber Optic', status: 'idle_backup', sla: '99.0%', accountNumber: 'PLN-77382', contactPerson: 'Support Icon+' },
  { id: 'isp-5', name: 'XL Axiata Business Fiber', bandwidth: '200 Mbps', ipPublic: '202.80.212.99', type: 'Fiber Optic', status: 'idle_backup', sla: '99.0%', accountNumber: 'XL-112938', contactPerson: 'Corporate XL' },
];

// Initial Firewalls HA Pair
const INITIAL_FIREWALLS: FirewallItem[] = [
  { id: 'fw-main', name: 'FortiGate 100F (Primary Main)', model: 'FortiGate 100F', ipAddress: '192.168.1.1', type: 'main', status: 'active', serialNumber: 'FG100F-8829102', firmwareVersion: 'v7.2.5 LTS', notes: 'Handling active UTM rules & Antivirus' },
  { id: 'fw-backup', name: 'FortiGate 60F (Backup Secondary)', model: 'FortiGate 60F', ipAddress: '192.168.1.2', type: 'backup', status: 'standby', serialNumber: 'FG60F-9921823', firmwareVersion: 'v7.2.5 LTS', notes: 'High Availability (HA) Sync Active Standby' },
];

// Initial Device History Logs
const INITIAL_LOGS: DeviceLogItem[] = [
  {
    id: 'log-1',
    deviceId: 'isp-1',
    deviceName: 'Telkom Astinet Dedicated',
    deviceType: 'isp',
    date: '2026-07-20 09:00',
    technician: 'Ahmad S. (Teknisi IT Infrastructure)',
    category: 'Upgrade Firmware',
    description: 'Peningkatan kapasitas bandwidth dari 500 Mbps ke 1 Gbps Dedicated untuk SIMRS & layanan BPJS Antrean Online.'
  },
  {
    id: 'log-2',
    deviceId: 'fw-main',
    deviceName: 'FortiGate 100F (Primary Main)',
    deviceType: 'firewall',
    date: '2026-07-25 11:30',
    technician: 'Faisal R. (Senior Network Engineer)',
    category: 'Maintenance',
    description: 'Pembaruan Lisensi FortiGuard Security Subscriptions & Penerapan aturan Firewall baru untuk Web Server RSU.'
  },
  {
    id: 'log-3',
    deviceId: 'net-dist-switch-main',
    deviceName: 'Distributor Core Switch Cisco 9300',
    deviceType: 'switch',
    date: '2026-07-26 14:15',
    technician: 'Budi Kurniawan (Support IT)',
    category: 'Pemeriksaan Rutin',
    description: 'Pembersihan debu di ruang server utama Lt.5, pengujian redundant power supply, dan verifikasi status SFP Transceiver.'
  },
  {
    id: 'log-4',
    deviceId: 'wlc-1',
    deviceName: 'Cisco 3504 WLC Primary',
    deviceType: 'wlc',
    date: '2026-07-28 16:00',
    technician: 'Faisal R. (Senior Network Engineer)',
    category: 'Installation',
    description: 'Konfigurasi SSID Wi-Fi baru "HERMINA-PASIEN-GUEST" di VLAN 30 dengan pengaturnya bandwidth limit 5Mbps per user.'
  },
  {
    id: 'log-5',
    deviceId: 'sw-fl1-a',
    deviceName: 'Switch Hub Lt.1-A',
    deviceType: 'switch',
    date: '2026-07-29 10:20',
    technician: 'Budi Kurniawan (Support IT)',
    category: 'Perbaikan / Incident',
    description: 'Penggantian kabel patch cord Cat6 pada Port 12 (PC Kasir Rawat Jalan) yang sempat mengalami intermitten connection.'
  }
];

// Custom React Flow Nodes
// 1. WAN / ISP Node
const ISPNodeComponent: React.FC<NodeProps> = ({ data, selected }) => {
  const status = String(data.status || 'idle_backup');
  const isActivePrimary = status === 'active_primary';
  const isActiveSecondary = status === 'active_secondary';

  const borderStyle = isActivePrimary
    ? 'border-cyan-400 ring-4 ring-cyan-500/30 glow-cyan'
    : isActiveSecondary
    ? 'border-emerald-400 ring-2 ring-emerald-500/20'
    : 'border-slate-800 opacity-60 hover:opacity-100';

  const badgeBg = isActivePrimary
    ? 'bg-cyan-500 text-slate-950 font-black'
    : isActiveSecondary
    ? 'bg-emerald-500 text-slate-950 font-black'
    : 'bg-slate-800 text-slate-400';

  const badgeText = isActivePrimary ? '★ UTAMA (ACTIVE)' : isActiveSecondary ? '● SECONDARY' : '◯ IDLE / BACKUP';

  return (
    <div
      className={`px-3.5 py-2.5 rounded-2xl bg-slate-900/95 border-2 transition-all shadow-xl min-w-[220px] text-white ${
        selected ? 'border-amber-400 ring-4 ring-amber-500/30' : borderStyle
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-cyan-400 !w-2.5 !h-2.5" />
      <div className="flex items-center gap-2.5">
        <div className={`p-2 rounded-xl ${isActivePrimary ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'}`}>
          <Globe size={18} className={isActivePrimary ? 'animate-spin-slow' : ''} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
            <span className={`px-1.5 py-0.2 rounded text-[8.5px] uppercase ${badgeBg}`}>{badgeText}</span>
          </div>
          <h4 className="text-xs font-black text-white truncate leading-tight">{String(data.label)}</h4>
          <p className="text-[9.5px] font-mono text-cyan-400 truncate">{String(data.bandwidth)} • {String(data.ipPublic)}</p>
        </div>
      </div>
      <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[9px] text-slate-400 font-mono">
        <span>SLA: {String(data.sla || '99.9%')}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (data.onOpenHistory) data.onOpenHistory(data.id, String(data.label), 'isp');
          }}
          className="text-[9px] font-bold text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
        >
          <History size={10} /> Riwayat Log
        </button>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-cyan-400 !w-2.5 !h-2.5" />
    </div>
  );
};

// 2. Firewall Node
const FirewallNodeComponent: React.FC<NodeProps> = ({ data, selected }) => {
  const isMainActive = Boolean(data.isMainActive);
  const isMainNode = Boolean(data.isMain);
  const isActive = isMainNode ? isMainActive : !isMainActive;

  return (
    <div
      className={`px-4 py-3 rounded-2xl bg-slate-900/95 border-2 transition-all shadow-2xl min-w-[230px] text-white ${
        selected
          ? 'border-amber-400 ring-4 ring-amber-500/30'
          : isActive
          ? 'border-red-500 ring-4 ring-red-500/20 shadow-red-500/10'
          : 'border-slate-800 opacity-50 hover:opacity-90'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-red-400 !w-3 !h-3" />
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-xl ${isActive ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-slate-800 text-slate-500'}`}>
          <Shield size={22} className={isActive ? 'animate-pulse' : ''} />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className={`text-[9.5px] font-black uppercase tracking-widest ${isActive ? 'text-red-400' : 'text-slate-500'}`}>
              {isMainNode ? 'FIREWALL MAIN (PRIMARY)' : 'FIREWALL BACKUP (HA)'}
            </span>
            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
          </div>
          <h4 className="text-xs font-black text-white leading-tight">{String(data.label)}</h4>
          <p className="text-[10px] font-mono text-slate-400">{String(data.ipAddress)}</p>
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px]">
        <span className={isActive ? 'text-emerald-400 font-bold' : 'text-slate-500 font-medium'}>
          {isActive ? '● ACTIVE (MENYALA)' : '◯ STANDBY (IDLE)'}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (data.onOpenHistory) data.onOpenHistory(data.id, String(data.label), 'firewall');
          }}
          className="text-[9.5px] font-bold text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
        >
          <History size={11} /> Riwayat Log
        </button>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-red-400 !w-3 !h-3" />
    </div>
  );
};

// 3. Wireless Controller Node
const WLCNodeComponent: React.FC<NodeProps> = ({ data, selected }) => {
  const isPrimary = Boolean(data.isPrimary);

  return (
    <div
      className={`px-3.5 py-2.5 rounded-2xl bg-slate-900/95 border-2 transition-all shadow-xl min-w-[210px] text-white ${
        selected ? 'border-amber-400 ring-4 ring-amber-500/30' : 'border-amber-500/80 hover:border-amber-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-amber-400 !w-2.5 !h-2.5" />
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
          <AntennaIcon size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[9px] font-black uppercase tracking-wider text-amber-400">
            {isPrimary ? 'WLC 1 (PRIMARY)' : 'WLC 2 (BACKUP HA)'}
          </span>
          <h4 className="text-xs font-bold text-white truncate">{String(data.label)}</h4>
          <p className="text-[9.5px] font-mono text-cyan-400 truncate">{String(data.ipAddress)}</p>
        </div>
      </div>
      <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[9px] text-slate-400 font-mono">
        <span>SEGMENT: 10.20.0.0/22</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (data.onOpenHistory) data.onOpenHistory(data.id, String(data.label), 'wlc');
          }}
          className="text-[9px] font-bold text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
        >
          <History size={10} /> Riwayat Log
        </button>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-amber-400 !w-2.5 !h-2.5" />
    </div>
  );
};

// 4. Switch Node
const SwitchNodeComponent: React.FC<NodeProps> = ({ data, selected }) => {
  const isCore = data.isCore;
  const isDistributor = data.isDistributor;
  const portCapacity = Number(data.portCapacity || 48);
  const connectedCount = Number(data.connectedCount || 0);
  const status = String(data.status || 'online');
  const onOpenPorts = data.onOpenPorts as (switchId: string, switchName: string, portsCount: number) => void;
  const onOpenHistory = data.onOpenHistory as (id: string, name: string, type: string) => void;

  return (
    <div
      className={`px-4 py-3 rounded-2xl bg-slate-900/95 border-2 transition-all shadow-2xl min-w-[240px] text-white ${
        selected
          ? 'border-amber-400 ring-4 ring-amber-500/30'
          : isCore
          ? 'border-blue-500/90 hover:border-blue-400'
          : isDistributor
          ? 'border-cyan-500/90 hover:border-cyan-400'
          : 'border-indigo-500/70 hover:border-indigo-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-blue-400 !w-3 !h-3" />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${
            isCore ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40' :
            isDistributor ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' :
            'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
          }`}>
            <Server size={20} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`text-[9.5px] font-black uppercase tracking-wider ${
                isCore ? 'text-blue-400' : isDistributor ? 'text-cyan-400' : 'text-indigo-400'
              }`}>
                {isCore ? 'CORE SWITCH' : isDistributor ? 'DISTRIBUTOR SWITCH' : `SWITCH HUB 48-PORT • ${String(data.floorName || '')}`}
              </span>
              <span className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-400' : 'bg-red-500'}`} />
            </div>
            <h4 className="text-xs font-black text-white leading-tight truncate max-w-[160px]">{String(data.label)}</h4>
            <p className="text-[10px] font-mono text-slate-400">{String(data.ipAddress)}</p>
          </div>
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onOpenHistory) onOpenHistory(String(data.id), String(data.label), 'switch');
          }}
          className="text-[10px] font-bold text-slate-400 hover:text-amber-400 transition flex items-center gap-1 cursor-pointer"
        >
          <History size={12} /> Log Riwayat
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onOpenPorts) onOpenPorts(String(data.id), String(data.label), portCapacity);
          }}
          className="px-2 py-0.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 border border-blue-500/40 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
        >
          <Cpu size={12} /> Port Matrix ({connectedCount}/{portCapacity}P)
        </button>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-blue-400 !w-3 !h-3" />
    </div>
  );
};

// 5. Access Point Node
const APNodeComponent: React.FC<NodeProps> = ({ data, selected }) => {
  const status = String(data.status || 'online');

  return (
    <div
      className={`px-3.5 py-2.5 rounded-2xl bg-slate-900/95 border-2 transition-all shadow-xl min-w-[190px] text-white ${
        selected ? 'border-amber-400 ring-4 ring-amber-500/30' : 'border-yellow-500/70 hover:border-yellow-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-yellow-400 !w-2.5 !h-2.5" />
      <div className="flex items-center gap-2.5">
        <div className="p-2 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
          <Wifi size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-wider text-yellow-400">ACCESS POINT</span>
            <span className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-400' : 'bg-red-500'}`} />
          </div>
          <h4 className="text-xs font-bold text-white truncate">{String(data.label)}</h4>
          <p className="text-[9.5px] font-mono text-cyan-400 truncate">{String(data.ipAddress || '-')}</p>
        </div>
      </div>
      <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between text-[9.5px] text-slate-400">
        <span>{String(data.room || 'Ruangan')}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (data.onOpenHistory) data.onOpenHistory(data.id, String(data.label), 'ap');
          }}
          className="text-[9px] font-bold text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
        >
          <History size={10} /> Log
        </button>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-yellow-400 !w-2.5 !h-2.5" />
    </div>
  );
};

// 6. Endpoint Node
const EndpointNodeComponent: React.FC<NodeProps> = ({ data, selected }) => {
  const category = (data.category as HardwareCategory) || 'pc';
  const status = String(data.status || 'online');
  const cfg = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.pc;

  const renderIcon = () => {
    switch (category) {
      case 'pc':
      case 'desktop_wifi':
        return <Monitor size={16} />;
      case 'printer':
        return <Printer size={16} />;
      case 'cctv':
        return <Video size={16} />;
      case 'alat_kesehatan':
        return <Activity size={16} />;
      case 'mesin_absen':
        return <Fingerprint size={16} />;
      default:
        return <Laptop size={16} />;
    }
  };

  const statusBg =
    status === 'online'
      ? 'border-emerald-500/50 hover:border-emerald-400'
      : status === 'maintenance'
      ? 'border-amber-500/50 hover:border-amber-400'
      : 'border-red-500/60 hover:border-red-400';

  return (
    <div
      className={`px-3 py-2 rounded-xl bg-slate-900/95 border-2 transition-all shadow-md min-w-[185px] max-w-[220px] text-white ${
        selected ? 'border-amber-400 ring-4 ring-amber-500/30' : statusBg
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-400 !w-2.5 !h-2.5" />
      <div className="flex items-center gap-2">
        <div className={`p-1.5 rounded-lg shrink-0 ${cfg.badgeBg}`}>{renderIcon()}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[8.5px] font-black uppercase text-slate-400 truncate">{String(data.code)}</span>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                status === 'online' ? 'bg-emerald-400' : status === 'maintenance' ? 'bg-amber-400' : 'bg-red-500'
              }`}
            />
          </div>
          <h4 className="text-[11px] font-bold text-white truncate leading-tight">{String(data.label)}</h4>
          <p className="text-[9px] font-mono text-cyan-400/90 truncate">{String(data.ipAddress || 'Tanpa IP')}</p>
        </div>
      </div>
      <div className="mt-1.5 pt-1 border-t border-slate-800/80 flex items-center justify-between text-[8.5px] text-slate-400">
        <span className="truncate max-w-[110px]">{String(data.room || 'Lantai 1')}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (data.onOpenHistory) data.onOpenHistory(data.id, String(data.label), 'endpoint');
          }}
          className="text-[8.5px] font-bold text-amber-400 hover:underline cursor-pointer flex items-center gap-0.5"
        >
          <History size={10} /> Log
        </button>
      </div>
    </div>
  );
};

const nodeTypes = {
  ispNode: ISPNodeComponent,
  firewallNode: FirewallNodeComponent,
  wlcNode: WLCNodeComponent,
  switchNode: SwitchNodeComponent,
  apNode: APNodeComponent,
  endpointNode: EndpointNodeComponent,
};

const NetworkTopologyInner: React.FC<NetworkTopologyViewProps> = ({ pins, floors, onSelectPin }) => {
  const [selectedFloorId, setSelectedFloorId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [layoutDirection, setLayoutDirection] = useState<'TB' | 'LR'>('TB');

  // Interactive ISP CRUD State
  const [isps, setIsps] = useState<ISPItem[]>(INITIAL_ISPS);
  
  // Interactive Firewall CRUD State
  const [firewalls, setFirewalls] = useState<FirewallItem[]>(INITIAL_FIREWALLS);
  const [isMainFirewallActive, setIsMainFirewallActive] = useState<boolean>(true);

  // Dynamic Devices State (Merges prop pins + local added hardware pins)
  const [dynamicPins, setDynamicPins] = useState<HardwarePin[]>(pins);

  useEffect(() => {
    setDynamicPins(pins);
  }, [pins]);

  // History / Activity Log State
  const [deviceLogs, setDeviceLogs] = useState<DeviceLogItem[]>(INITIAL_LOGS);

  // CRUD Manager Modal State
  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);
  const [managerTab, setManagerTab] = useState<'isps' | 'firewalls' | 'devices' | 'history'>('isps');

  // Specific Device History Modal State
  const [activeHistoryModal, setActiveHistoryModal] = useState<{ id: string; name: string; type: string } | null>(null);

  // Switch Port Inspector Modal State
  const [activePortModal, setActivePortModal] = useState<{ switchId: string; switchName: string; portsCount: number } | null>(null);

  // Form states for creating/editing items
  const [editingIsp, setEditingIsp] = useState<Partial<ISPItem> | null>(null);
  const [editingFw, setEditingFw] = useState<Partial<FirewallItem> | null>(null);
  const [editingDevice, setEditingDevice] = useState<Partial<HardwarePin> | null>(null);

  // New Log Form State
  const [newLogDeviceId, setNewLogDeviceId] = useState('');
  const [newLogCategory, setNewLogCategory] = useState<DeviceLogItem['category']>('Maintenance');
  const [newLogTechnician, setNewLogTechnician] = useState('');
  const [newLogDescription, setNewLogDescription] = useState('');

  const { fitView, setCenter } = useReactFlow();

  // Helper: Open Device History
  const handleOpenHistory = useCallback((id: string, name: string, type: string) => {
    setActiveHistoryModal({ id, name, type });
  }, []);

  // CRUD Actions: ISPs
  const handleSaveIsp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIsp?.name) return;

    if (editingIsp.id) {
      // Edit
      setIsps((prev) =>
        prev.map((i) => (i.id === editingIsp.id ? ({ ...i, ...editingIsp } as ISPItem) : i))
      );
    } else {
      // Add
      const newIsp: ISPItem = {
        id: `isp-${Date.now()}`,
        name: editingIsp.name,
        bandwidth: editingIsp.bandwidth || '100 Mbps',
        ipPublic: editingIsp.ipPublic || '180.200.1.1',
        type: editingIsp.type || 'Fiber Optic',
        status: editingIsp.status || 'idle_backup',
        sla: editingIsp.sla || '99.0%',
        accountNumber: editingIsp.accountNumber || '-',
        contactPerson: editingIsp.contactPerson || '-',
      };
      setIsps((prev) => [...prev, newIsp]);

      // Add log
      setDeviceLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          deviceId: newIsp.id,
          deviceName: newIsp.name,
          deviceType: 'isp',
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          technician: 'Teknisi IT Hermina',
          category: 'Installation',
          description: `Pemasangan & registrasi provider ISP baru: ${newIsp.name} (${newIsp.bandwidth})`
        },
        ...prev,
      ]);
    }
    setEditingIsp(null);
  };

  const handleDeleteIsp = (id: string) => {
    setIsps((prev) => prev.filter((i) => i.id !== id));
  };

  // CRUD Actions: Firewalls
  const handleSaveFirewall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFw?.name) return;

    if (editingFw.id) {
      setFirewalls((prev) =>
        prev.map((f) => (f.id === editingFw.id ? ({ ...f, ...editingFw } as FirewallItem) : f))
      );
    } else {
      const newFw: FirewallItem = {
        id: `fw-${Date.now()}`,
        name: editingFw.name,
        model: editingFw.model || 'FortiGate 80F',
        ipAddress: editingFw.ipAddress || '192.168.1.10',
        type: editingFw.type || 'backup',
        status: editingFw.status || 'standby',
        serialNumber: editingFw.serialNumber || `SN-${Date.now()}`,
        firmwareVersion: editingFw.firmwareVersion || 'v7.2.5',
        notes: editingFw.notes || 'Unit Firewall Tambahan',
      };
      setFirewalls((prev) => [...prev, newFw]);
    }
    setEditingFw(null);
  };

  const handleDeleteFirewall = (id: string) => {
    setFirewalls((prev) => prev.filter((f) => f.id !== id));
  };

  // CRUD Actions: Custom Hardware Devices
  const handleSaveDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDevice?.name) return;

    if (editingDevice.id) {
      setDynamicPins((prev) =>
        prev.map((p) => (p.id === editingDevice.id ? ({ ...p, ...editingDevice } as HardwarePin) : p))
      );
    } else {
      const newDev: HardwarePin = {
        id: `pin-${Date.now()}`,
        floorId: editingDevice.floorId || 'floor-1',
        code: editingDevice.code || `DEV-${Math.floor(Math.random() * 900 + 100)}`,
        name: editingDevice.name,
        category: editingDevice.category || 'pc',
        status: editingDevice.status || 'online',
        x: 50,
        y: 50,
        room: editingDevice.room || 'R. SIMRS IT',
        ipAddress: editingDevice.ipAddress || '10.10.1.150',
        macAddress: editingDevice.macAddress || '00:1A:2B:3C:4D:5E',
        vlan: editingDevice.vlan || 'VLAN 10 (Utama)',
        brandModel: editingDevice.brandModel || 'Standard IT Equipment',
        installedDate: new Date().toISOString().substring(0, 10),
      };
      setDynamicPins((prev) => [newDev, ...prev]);
    }
    setEditingDevice(null);
  };

  const handleDeleteDevice = (id: string) => {
    setDynamicPins((prev) => prev.filter((p) => p.id !== id));
  };

  // Add History Log Handler
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogDescription || !newLogTechnician) return;

    const matchedDeviceName =
      isps.find((i) => i.id === newLogDeviceId)?.name ||
      firewalls.find((f) => f.id === newLogDeviceId)?.name ||
      dynamicPins.find((p) => p.id === newLogDeviceId)?.name ||
      'Perangkat Network';

    const newLogItem: DeviceLogItem = {
      id: `log-${Date.now()}`,
      deviceId: newLogDeviceId || 'general',
      deviceName: matchedDeviceName,
      deviceType: 'switch',
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      technician: newLogTechnician,
      category: newLogCategory,
      description: newLogDescription,
    };

    setDeviceLogs((prev) => [newLogItem, ...prev]);
    setNewLogDescription('');
    setNewLogTechnician('');
  };

  // Generate React Flow Nodes & Edges dynamically
  const { initialNodes, initialEdges, switchPortsMap, stats } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const portsMap: Record<string, { port: number; device: HardwarePin | null; vlan: string }[]> = {};

    const filteredPins = dynamicPins.filter((p) => {
      const matchFloor = selectedFloorId === 'all' || p.floorId === selectedFloorId;
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || p.status === selectedStatus;
      const matchSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.ipAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.room.toLowerCase().includes(searchQuery.toLowerCase());

      return matchFloor && matchCat && matchStatus && matchSearch;
    });

    const isTB = layoutDirection === 'TB';

    // 1. WAN / ISP NODES
    const ispSpacing = 240;
    const startIspX = isTB ? 500 - ((isps.length - 1) * ispSpacing) / 2 : 50;
    const startIspY = isTB ? 40 : 100;

    isps.forEach((isp, idx) => {
      const ispNodeId = `node-${isp.id}`;
      const posX = isTB ? startIspX + idx * ispSpacing : startIspX;
      const posY = isTB ? startIspY : startIspY + idx * 120;

      nodes.push({
        id: ispNodeId,
        type: 'ispNode',
        position: { x: posX, y: posY },
        data: {
          id: isp.id,
          label: isp.name,
          bandwidth: isp.bandwidth,
          ipPublic: isp.ipPublic,
          status: isp.status,
          sla: isp.sla,
          onOpenHistory: (id: string, name: string, type: string) => handleOpenHistory(id, name, type),
        },
      });
    });

    // 2. FIREWALL NODES
    const fwY = isTB ? 180 : 350;
    const fwMainX = isTB ? 380 : 320;
    const fwBackupX = isTB ? 620 : 320;

    firewalls.forEach((fw, idx) => {
      const isMain = fw.type === 'main';
      const posX = isTB ? (isMain ? fwMainX : fwBackupX) : 320;
      const posY = isTB ? fwY : fwY + idx * 120;

      nodes.push({
        id: fw.id,
        type: 'firewallNode',
        position: { x: posX, y: posY },
        data: {
          id: fw.id,
          label: fw.name,
          ipAddress: fw.ipAddress,
          isMain,
          isMainActive: isMainFirewallActive,
          onOpenHistory: (id: string, name: string, type: string) => handleOpenHistory(id, name, type),
        },
      });
    });

    // Connect Active ISPs -> Active Firewall
    isps.forEach((isp) => {
      const ispNodeId = `node-${isp.id}`;
      const isActive = isp.status === 'active_primary' || isp.status === 'active_secondary';
      const targetFw = isMainFirewallActive ? 'fw-main' : firewalls[0]?.id || 'fw-main';

      edges.push({
        id: `e-${ispNodeId}-${targetFw}`,
        source: ispNodeId,
        target: targetFw,
        animated: isActive,
        style: {
          stroke: isp.status === 'active_primary' ? '#06b6d4' : isp.status === 'active_secondary' ? '#10b981' : '#475569',
          strokeWidth: isActive ? 2.5 : 1,
        },
      });
    });

    // 3. DISTRIBUTOR SWITCH & WLC
    const distY = isTB ? 320 : 350;
    const distCoreX = isTB ? 500 : 600;

    nodes.push({
      id: 'net-dist-switch-main',
      type: 'switchNode',
      position: { x: distCoreX, y: distY },
      data: {
        id: 'net-dist-switch-main',
        label: 'Distributor Core Switch Cisco 9300',
        ipAddress: '10.10.0.1',
        status: 'online',
        isDistributor: true,
        portCapacity: 48,
        connectedCount: filteredPins.length,
        onOpenPorts: (id: string, name: string, count: number) => setActivePortModal({ switchId: id, switchName: name, portsCount: count }),
        onOpenHistory: (id: string, name: string, type: string) => handleOpenHistory(id, name, type),
      },
    });

    const activeFwId = isMainFirewallActive ? 'fw-main' : firewalls[0]?.id || 'fw-main';
    edges.push({
      id: `e-fw-dist`,
      source: activeFwId,
      target: 'net-dist-switch-main',
      animated: true,
      style: { stroke: '#ef4444', strokeWidth: 3 },
    });

    // WLC 1 & WLC 2
    const wlcY = isTB ? 320 : 200;
    const wlc1X = isTB ? 180 : 600;
    const wlc2X = isTB ? 820 : 600;

    nodes.push({
      id: 'wlc-1',
      type: 'wlcNode',
      position: { x: wlc1X, y: wlcY },
      data: {
        id: 'wlc-1',
        label: 'Cisco 3504 WLC Primary',
        ipAddress: '10.10.0.20',
        isPrimary: true,
        onOpenHistory: (id: string, name: string, type: string) => handleOpenHistory(id, name, type),
      },
    });

    nodes.push({
      id: 'wlc-2',
      type: 'wlcNode',
      position: { x: wlc2X, y: wlcY },
      data: {
        id: 'wlc-2',
        label: 'Cisco 3504 WLC Secondary HA',
        ipAddress: '10.10.0.21',
        isPrimary: false,
        onOpenHistory: (id: string, name: string, type: string) => handleOpenHistory(id, name, type),
      },
    });

    edges.push({
      id: 'e-dist-wlc1',
      source: 'net-dist-switch-main',
      target: 'wlc-1',
      animated: true,
      style: { stroke: '#f59e0b', strokeWidth: 2 },
    });

    edges.push({
      id: 'e-dist-wlc2',
      source: 'net-dist-switch-main',
      target: 'wlc-2',
      animated: false,
      style: { stroke: '#64748b', strokeWidth: 1.5 },
    });

    // 4. PER-FLOOR 48-PORT SWITCH HUBS
    const floorSwitchConfigs = [
      { floorId: 'floor-1', name: 'Lantai 1 (Lobby & Medis)', switches: [
        { id: 'sw-fl1-a', label: 'Switch Hub Lt.1-A', ip: '10.10.1.1' },
        { id: 'sw-fl1-b', label: 'Switch Hub Lt.1-B', ip: '10.10.1.2' },
      ]},
      { floorId: 'floor-2', name: 'Lantai 2 (Poliklinik)', switches: [
        { id: 'sw-fl2-a', label: 'Switch Hub Lt.2', ip: '10.10.2.1' },
      ]},
      { floorId: 'floor-3', name: 'Lantai 3 (Rawat Inap)', switches: [
        { id: 'sw-fl3-a', label: 'Switch Hub Lt.3', ip: '10.10.3.1' },
      ]},
      { floorId: 'floor-4', name: 'Lantai 4 (Manajemen)', switches: [
        { id: 'sw-fl4-a', label: 'Switch Hub Lt.4', ip: '10.10.4.1' },
      ]},
      { floorId: 'floor-5', name: 'Lantai 5 (Server Room)', switches: [
        { id: 'sw-fl5-a', label: 'Switch Hub Lt.5', ip: '10.10.5.1' },
      ]},
    ];

    const activeFloorConfigs = selectedFloorId === 'all'
      ? floorSwitchConfigs
      : floorSwitchConfigs.filter((fc) => fc.floorId === selectedFloorId);

    const floorGroupXSpacing = 320;
    const startFloorGroupX = isTB ? 500 - ((activeFloorConfigs.length - 1) * floorGroupXSpacing) / 2 : 900;
    const startFloorY = isTB ? 520 : 100;

    activeFloorConfigs.forEach((fGroup, groupIdx) => {
      const floorPins = filteredPins.filter((p) => (p.floorId || 'floor-1') === fGroup.floorId);

      fGroup.switches.forEach((sw, swIdx) => {
        const posX = isTB ? startFloorGroupX + groupIdx * floorGroupXSpacing + swIdx * 140 : startFloorGroupX;
        const posY = isTB ? startFloorY : startFloorY + groupIdx * 240 + swIdx * 100;

        const pinsForThisSwitch = fGroup.switches.length > 1
          ? floorPins.filter((_, idx) => idx % fGroup.switches.length === swIdx)
          : floorPins;

        const hasSearchMatch = searchQuery ? pinsForThisSwitch.some(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.ipAddress.toLowerCase().includes(searchQuery.toLowerCase())
        ) : false;

        nodes.push({
          id: sw.id,
          type: 'switchNode',
          position: { x: posX, y: posY },
          selected: hasSearchMatch,
          data: {
            id: sw.id,
            label: sw.label,
            ipAddress: sw.ip,
            status: 'online',
            isCore: false,
            floorName: fGroup.name,
            portCapacity: 48,
            connectedCount: pinsForThisSwitch.length,
            onOpenPorts: (id: string, name: string, count: number) => setActivePortModal({ switchId: id, switchName: name, portsCount: count }),
            onOpenHistory: (id: string, name: string, type: string) => handleOpenHistory(id, name, type),
          },
        });

        edges.push({
          id: `e-dist-${sw.id}`,
          source: 'net-dist-switch-main',
          target: sw.id,
          animated: true,
          style: { stroke: '#3b82f6', strokeWidth: 2 },
        });

        // Ports Mapping Table
        const ports: { port: number; device: HardwarePin | null; vlan: string }[] = [];
        for (let p = 1; p <= 48; p++) {
          const assignedPin = pinsForThisSwitch[p - 1] || null;
          ports.push({
            port: p,
            device: assignedPin,
            vlan: assignedPin?.vlan || `VLAN 10 (${fGroup.name})`,
          });
        }
        portsMap[sw.id] = ports;
      });
    });

    // Populate Ports Map for Distributor Switch
    const distPorts: { port: number; device: HardwarePin | null; vlan: string }[] = [];
    for (let p = 1; p <= 48; p++) {
      const assignedPin = dynamicPins[p - 1] || null;
      distPorts.push({
        port: p,
        device: assignedPin,
        vlan: assignedPin?.vlan || 'VLAN 1 (Management Core)',
      });
    }
    portsMap['net-dist-switch-main'] = distPorts;

    // Telemetry Stats
    const totalOnline = dynamicPins.filter((p) => p.status === 'online').length;
    const totalOffline = dynamicPins.filter((p) => p.status === 'offline').length;
    const totalMaint = dynamicPins.filter((p) => p.status === 'maintenance').length;
    const activeIspsCount = isps.filter((i) => i.status !== 'idle_backup').length;
    const totalSwitches = dynamicPins.filter((p) => p.category === 'switch').length + 7;

    return {
      initialNodes: nodes,
      initialEdges: edges,
      switchPortsMap: portsMap,
      stats: {
        totalPins: dynamicPins.length,
        totalOnline,
        totalOffline,
        totalMaint,
        activeIspsCount,
        totalSwitches,
      },
    };
  }, [dynamicPins, floors, selectedFloorId, selectedCategory, selectedStatus, searchQuery, layoutDirection, isps, firewalls, isMainFirewallActive, handleOpenHistory]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (node.id.startsWith('pin-') && node.data?.pinData) {
        onSelectPin(node.data.pinData as HardwarePin);
      }
    },
    [onSelectPin]
  );

  return (
    <div className="flex flex-col h-full bg-slate-950 text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden min-h-[800px]">
      
      {/* 1. TOP ENTERPRISE HEADER TOOLBAR */}
      <div className="p-4 bg-[#0F131D] border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-lg">
            <Share2 size={22} className="animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              TOPOLOGI JARINGAN RSU HERMINA (CRUD &amp; RIWAYAT)
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-mono text-[10px]">
                LIVE LOG
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 font-medium">
              5 Provider ISP • Dual Firewall HA • Cisco Core Switch • Audit Log &amp; Maintenance History
            </p>
          </div>
        </div>

        {/* Action Controls Header */}
        <div className="flex flex-wrap items-center gap-2">
          
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 text-xs">
            <Globe size={14} className="text-cyan-400" />
            <span className="text-slate-400">ISP Active:</span>
            <span className="font-mono font-bold text-cyan-400">{stats.activeIspsCount} / {isps.length}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 text-xs">
            <Shield size={14} className="text-red-400" />
            <span className="text-slate-400">Firewall:</span>
            <span className="font-mono font-bold text-emerald-400">
              {isMainFirewallActive ? 'Main Active' : 'Backup Active'}
            </span>
          </div>

          <button
            onClick={() => setIsManagerModalOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <Plus size={16} /> Kelola Perangkat &amp; CRUD ({stats.totalPins + isps.length})
          </button>

          <button
            onClick={() => {
              setManagerTab('history');
              setIsManagerModalOpen(true);
            }}
            className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <History size={16} /> Riwayat Log ({deviceLogs.length})
          </button>

        </div>

      </div>

      {/* 2. FILTER & TOPOLOGY CONTROL TOOLBAR */}
      <div className="px-4 py-3 bg-[#0B0E17] border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari Device / IP / Ruang..."
              className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-48"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <Layers size={14} className="text-amber-500 ml-1.5" />
            <select
              className="bg-transparent text-xs font-bold text-slate-200 outline-none cursor-pointer pr-1"
              value={selectedFloorId}
              onChange={(e) => setSelectedFloorId(e.target.value)}
            >
              <option value="all" className="bg-slate-900 text-white">Semua Lantai Gedung</option>
              {floors.map((fl) => (
                <option key={fl.id} value={fl.id} className="bg-slate-900 text-white">
                  {fl.name} ({fl.description})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsMainFirewallActive(!isMainFirewallActive)}
            className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Shield size={14} className="animate-pulse" />
            <span>Switch Failover Firewall ({isMainFirewallActive ? 'Main ➔ Backup' : 'Backup ➔ Main'})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setLayoutDirection('TB')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[10.5px] transition ${
                layoutDirection === 'TB' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400'
              }`}
            >
              Vertikal (TB)
            </button>
            <button
              onClick={() => setLayoutDirection('LR')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[10.5px] transition ${
                layoutDirection === 'LR' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400'
              }`}
            >
              Horizontal (LR)
            </button>
          </div>

          <button
            onClick={() => fitView({ duration: 600 })}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 size={14} /> Reset View
          </button>
        </div>

      </div>

      {/* 3. REACT FLOW CANVAS */}
      <div className="flex-1 w-full h-full relative bg-[#07090E]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          colorMode="dark"
          defaultEdgeOptions={{
            type: 'smoothstep',
            animated: true,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#38bdf8',
            },
          }}
        >
          <Background color="#1e293b" variant={BackgroundVariant.Dots} gap={24} size={1.5} />
          <Controls className="!bg-slate-900 !border-slate-800 !text-white rounded-xl shadow-2xl" />
          <MiniMap
            className="!bg-slate-900/90 !border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            nodeColor={(node) => {
              if (node.type === 'ispNode') return '#06b6d4';
              if (node.type === 'firewallNode') return '#ef4444';
              if (node.type === 'wlcNode') return '#f59e0b';
              if (node.type === 'switchNode') return '#3b82f6';
              if (node.type === 'apNode') return '#eab308';
              return '#10b981';
            }}
            maskColor="rgba(15, 23, 42, 0.7)"
          />

          <Panel position="bottom-left" className="m-4">
            <div className="p-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl text-[11px] text-slate-300 space-y-1.5 max-w-sm">
              <div className="font-bold text-white flex items-center justify-between">
                <span className="flex items-center gap-1.5"><Wifi size={14} className="text-amber-400" /> Segment Wi-Fi &amp; VLAN:</span>
                <span className="text-[10px] text-emerald-400 font-mono">10.20.0.0/22</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-1 rounded bg-slate-950 border border-slate-800">
                  <span className="text-amber-400 font-bold block">VLAN 20 (Staff)</span>
                  <span className="font-mono text-slate-400">10.20.1.1 - 254</span>
                </div>
                <div className="p-1 rounded bg-slate-950 border border-slate-800">
                  <span className="text-cyan-400 font-bold block">VLAN 30 (Pasien)</span>
                  <span className="font-mono text-slate-400">10.30.1.1 - 254</span>
                </div>
              </div>
            </div>
          </Panel>
        </ReactFlow>
      </div>

      {/* 4. MODAL: FULL DEVICE MANAGER & CRUD + AUDIT LOG HISTORY */}
      {isManagerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 bg-[#121824] border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Cpu size={22} />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">MANAJEMEN PERANGKAT NETWORK &amp; AUDIT LOG</h3>
                  <p className="text-xs text-slate-400">Kelola Provider ISP, Firewall HA, Switch, Device, dan Catatan Riwayat Maintenance</p>
                </div>
              </div>
              <button
                onClick={() => setIsManagerModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-6 py-2 bg-slate-950 border-b border-slate-800 flex items-center gap-2 text-xs overflow-x-auto">
              <button
                onClick={() => setManagerTab('isps')}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
                  managerTab === 'isps' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Globe size={14} /> Provider ISP ({isps.length})
              </button>

              <button
                onClick={() => setManagerTab('firewalls')}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
                  managerTab === 'firewalls' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Shield size={14} /> Firewall HA ({firewalls.length})
              </button>

              <button
                onClick={() => setManagerTab('devices')}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
                  managerTab === 'devices' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Server size={14} /> Switch &amp; Endpoints ({dynamicPins.length})
              </button>

              <button
                onClick={() => setManagerTab('history')}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
                  managerTab === 'history' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                <History size={14} /> Riwayat Maintenance &amp; Log ({deviceLogs.length})
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">

              {/* TAB 1: ISPs CRUD */}
              {managerTab === 'isps' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase text-cyan-400 tracking-wider">Daftar Provider Internet Service Provider (ISP)</h4>
                    <button
                      onClick={() => setEditingIsp({ name: '', bandwidth: '100 Mbps', ipPublic: '180.200.1.1', status: 'idle_backup', sla: '99.0%' })}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> Tambah ISP Baru
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {isps.map((isp) => (
                      <div key={isp.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h5 className="text-sm font-bold text-white">{isp.name}</h5>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                              isp.status === 'active_primary' ? 'bg-cyan-500 text-slate-950' :
                              isp.status === 'active_secondary' ? 'bg-emerald-500 text-slate-950' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {isp.status === 'active_primary' ? 'Utama' : isp.status === 'active_secondary' ? 'Secondary' : 'Idle Backup'}
                            </span>
                          </div>
                          <p className="text-xs font-mono text-cyan-400">{isp.bandwidth} • Gateway: {isp.ipPublic}</p>
                          <p className="text-[11px] text-slate-400">No. Pelanggan: {isp.accountNumber || '-'} | Kontak: {isp.contactPerson || '-'}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingIsp(isp)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition cursor-pointer"
                            title="Edit ISP"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteIsp(isp.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition cursor-pointer"
                            title="Hapus ISP"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Form Edit/Add ISP */}
                  {editingIsp && (
                    <form onSubmit={handleSaveIsp} className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-4">
                      <h5 className="text-xs font-black text-cyan-400 uppercase">{editingIsp.id ? 'Edit Provider ISP' : 'Tambah Provider ISP Baru'}</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-slate-400 mb-1">Nama Provider</label>
                          <input
                            type="text"
                            value={editingIsp.name || ''}
                            onChange={(e) => setEditingIsp({ ...editingIsp, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Kapasitas Bandwidth</label>
                          <input
                            type="text"
                            value={editingIsp.bandwidth || ''}
                            onChange={(e) => setEditingIsp({ ...editingIsp, bandwidth: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">IP Public Gateway</label>
                          <input
                            type="text"
                            value={editingIsp.ipPublic || ''}
                            onChange={(e) => setEditingIsp({ ...editingIsp, ipPublic: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Status Router</label>
                          <select
                            value={editingIsp.status || 'idle_backup'}
                            onChange={(e) => setEditingIsp({ ...editingIsp, status: e.target.value as ISPItem['status'] })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-cyan-500"
                          >
                            <option value="active_primary">Active Primary (Utama)</option>
                            <option value="active_secondary">Active Secondary (Cadangan Aktiv)</option>
                            <option value="idle_backup">Idle Backup (Standby)</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditingIsp(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold">Batal</button>
                        <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs">Simpan ISP</button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 2: FIREWALLS CRUD */}
              {managerTab === 'firewalls' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase text-red-400 tracking-wider">Perangkat Firewall Security (HA Cluster)</h4>
                    <button
                      onClick={() => setEditingFw({ name: '', model: 'FortiGate 80F', ipAddress: '192.168.1.10', type: 'backup', status: 'standby' })}
                      className="px-3 py-1.5 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 font-bold text-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> Tambah Firewall Baru
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {firewalls.map((fw) => (
                      <div key={fw.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h5 className="text-sm font-bold text-white">{fw.name}</h5>
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-red-500/20 text-red-400 border border-red-500/30">
                              {fw.type === 'main' ? 'Primary' : 'Secondary HA'}
                            </span>
                          </div>
                          <p className="text-xs font-mono text-slate-400">IP: {fw.ipAddress} • Model: {fw.model}</p>
                          <p className="text-[11px] text-slate-500">SN: {fw.serialNumber || '-'} | Firmware: {fw.firmwareVersion || '-'}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditingFw(fw)} className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition cursor-pointer">
                            <Edit3 size={15} />
                          </button>
                          <button onClick={() => handleDeleteFirewall(fw.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition cursor-pointer">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {editingFw && (
                    <form onSubmit={handleSaveFirewall} className="p-5 rounded-2xl bg-slate-950 border border-red-500/40 space-y-4">
                      <h5 className="text-xs font-black text-red-400 uppercase">{editingFw.id ? 'Edit Firewall' : 'Tambah Firewall Baru'}</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-slate-400 mb-1">Nama Device</label>
                          <input type="text" value={editingFw.name || ''} onChange={(e) => setEditingFw({ ...editingFw, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-red-500" required />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Model Hardware</label>
                          <input type="text" value={editingFw.model || ''} onChange={(e) => setEditingFw({ ...editingFw, model: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-red-500" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">IP Address</label>
                          <input type="text" value={editingFw.ipAddress || ''} onChange={(e) => setEditingFw({ ...editingFw, ipAddress: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-red-500" />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Tipe HA Cluster</label>
                          <select value={editingFw.type || 'backup'} onChange={(e) => setEditingFw({ ...editingFw, type: e.target.value as FirewallItem['type'] })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-red-500">
                            <option value="main">Main Primary Active</option>
                            <option value="backup">Backup Standby HA</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditingFw(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold">Batal</button>
                        <button type="submit" className="px-5 py-2 rounded-xl bg-red-500 text-slate-950 font-black text-xs">Simpan Firewall</button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 3: DEVICES & ENDPOINTS CRUD */}
              {managerTab === 'devices' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase text-blue-400 tracking-wider">Perangkat Network &amp; Endpoints Terhubung</h4>
                    <button
                      onClick={() => setEditingDevice({ name: '', category: 'pc', status: 'online', floorId: 'floor-1', room: 'R. SIMRS IT' })}
                      className="px-3 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> Tambah Device Baru
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                        <tr>
                          <th className="p-3">Kode / Nama Device</th>
                          <th className="p-3">Kategori</th>
                          <th className="p-3">Lantai / Ruangan</th>
                          <th className="p-3">IP Address</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                        {dynamicPins.slice(0, 15).map((pin) => (
                          <tr key={pin.id} className="hover:bg-slate-800/40">
                            <td className="p-3">
                              <span className="font-bold text-white block">{pin.name}</span>
                              <span className="text-[10px] font-mono text-slate-500">{pin.code}</span>
                            </td>
                            <td className="p-3 uppercase font-mono text-[10px] text-cyan-400">{pin.category}</td>
                            <td className="p-3 text-slate-300">{pin.room || 'Lantai 1'}</td>
                            <td className="p-3 font-mono text-emerald-400">{pin.ipAddress || '-'}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                pin.status === 'online' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                              }`}>
                                {pin.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button onClick={() => handleDeleteDevice(pin.id)} className="p-1 rounded text-slate-400 hover:text-red-400 cursor-pointer">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {editingDevice && (
                    <form onSubmit={handleSaveDevice} className="p-5 rounded-2xl bg-slate-950 border border-blue-500/40 space-y-4">
                      <h5 className="text-xs font-black text-blue-400 uppercase">Tambah Perangkat Komputer / Device Baru</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="block text-slate-400 mb-1">Nama Perangkat</label>
                          <input type="text" value={editingDevice.name || ''} onChange={(e) => setEditingDevice({ ...editingDevice, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" required />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">Kategori</label>
                          <select value={editingDevice.category || 'pc'} onChange={(e) => setEditingDevice({ ...editingDevice, category: e.target.value as HardwareCategory })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white">
                            <option value="pc">PC Desktop</option>
                            <option value="ap_wifi">Access Point Wi-Fi</option>
                            <option value="switch">Switch Network</option>
                            <option value="printer">Printer / Passbook</option>
                            <option value="cctv">Modul CCTV</option>
                            <option value="alat_kesehatan">Alat Kesehatan IT</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1">IP Address</label>
                          <input type="text" value={editingDevice.ipAddress || ''} onChange={(e) => setEditingDevice({ ...editingDevice, ipAddress: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white" />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setEditingDevice(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold">Batal</button>
                        <button type="submit" className="px-5 py-2 rounded-xl bg-blue-500 text-slate-950 font-black text-xs">Simpan Perangkat</button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 4: AUDIT LOG HISTORY */}
              {managerTab === 'history' && (
                <div className="space-y-6">
                  {/* Add New History Log Form */}
                  <form onSubmit={handleAddLog} className="p-4 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-3">
                    <h5 className="text-xs font-black text-amber-400 uppercase flex items-center gap-1.5">
                      <Plus size={14} /> Catat Riwayat Pemeliharaan &amp; Aktivitas Baru
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-400 mb-1">Pilih Perangkat</label>
                        <select
                          value={newLogDeviceId}
                          onChange={(e) => setNewLogDeviceId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="">-- Pilih Perangkat Target --</option>
                          <optgroup label="ISP Providers">
                            {isps.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                          </optgroup>
                          <optgroup label="Firewalls">
                            {firewalls.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                          </optgroup>
                          <optgroup label="Switches & Hardware">
                            <option value="net-dist-switch-main">Distributor Core Switch Cisco 9300</option>
                            <option value="wlc-1">Cisco 3504 WLC Primary</option>
                            {dynamicPins.slice(0, 10).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.room})</option>)}
                          </optgroup>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1">Kategori Aktivitas</label>
                        <select
                          value={newLogCategory}
                          onChange={(e) => setNewLogCategory(e.target.value as DeviceLogItem['category'])}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="Maintenance">Maintenance Rutin</option>
                          <option value="Installation">Pemasangan Baru</option>
                          <option value="Upgrade Firmware">Upgrade Firmware / Konfigurasi</option>
                          <option value="Perbaikan / Incident">Perbaikan / Trouble Resolution</option>
                          <option value="Pemeriksaan Rutin">Pemeriksaan Rutin</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1">Nama Teknisi / Petugas IT</label>
                        <input
                          type="text"
                          placeholder="Contoh: Ahmad S. (Teknisi IT)"
                          value={newLogTechnician}
                          onChange={(e) => setNewLogTechnician(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 text-xs">Catatan / Detail Pekerjaan</label>
                      <textarea
                        rows={2}
                        placeholder="Tuliskan ringkasan hasil pekerjaan, komponen yang diganti, atau perubahan setting..."
                        value={newLogDescription}
                        onChange={(e) => setNewLogDescription(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>

                    <div className="flex justify-end">
                      <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition shadow-lg cursor-pointer">
                        Simpan Catatan Riwayat
                      </button>
                    </div>
                  </form>

                  {/* History Logs List Timeline */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-black uppercase text-slate-400 tracking-wider">Aktivitas &amp; Log Riwayat Pemeliharaan Infrastruktur</h5>
                    <div className="space-y-2.5">
                      {deviceLogs.map((log) => (
                        <div key={log.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                            <Clock size={16} />
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white">{log.deviceName}</span>
                              <span className="text-[10px] font-mono text-slate-500">{log.date}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-amber-300">
                                {log.category}
                              </span>
                              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                <User size={10} /> {log.technician}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed pt-1">{log.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* 5. MODAL: SPECIFIC DEVICE HISTORY LOG DRAWER */}
      {activeHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <History size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">RIWAYAT &amp; LOG PERANGKAT</span>
                  <h3 className="text-sm font-black text-white">{activeHistoryModal.name}</h3>
                </div>
              </div>
              <button onClick={() => setActiveHistoryModal(null)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {deviceLogs
                .filter((l) => l.deviceId === activeHistoryModal.id || l.deviceName.toLowerCase().includes(activeHistoryModal.name.toLowerCase()))
                .map((log) => (
                  <div key={log.id} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-white">
                      <span className="text-amber-400">{log.category}</span>
                      <span className="text-[10px] font-mono text-slate-500">{log.date}</span>
                    </div>
                    <p className="text-xs text-slate-300">{log.description}</p>
                    <p className="text-[10px] text-slate-500">Teknisi: {log.technician}</p>
                  </div>
                ))}

              {deviceLogs.filter((l) => l.deviceId === activeHistoryModal.id || l.deviceName.toLowerCase().includes(activeHistoryModal.name.toLowerCase())).length === 0 && (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Belum ada catatan riwayat khusus untuk perangkat ini. Tambahkan catatan melalui menu Manajemen Perangkat.
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button onClick={() => setActiveHistoryModal(null)} className="px-5 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: SWITCH PORT MATRIX INSPECTOR */}
      {activePortModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100 max-h-[85vh]">
            
            <div className="p-5 bg-[#121824] border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <Server size={22} />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">
                    PORT MATRIX INSPECTOR (48-PORT HUB)
                  </span>
                  <h3 className="text-base font-black text-white">{activePortModal.switchName}</h3>
                </div>
              </div>
              <button
                onClick={() => setActivePortModal(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-xs text-blue-300 flex items-center justify-between">
                <span>
                  Menampilkan status alokasi port <strong>48 Port RJ-45 Gigabit PoE+</strong> pada switch hub ini.
                </span>
                <span className="font-mono font-bold text-emerald-400">
                  Active Connected: {switchPortsMap[activePortModal.switchId]?.filter((p) => p.device).length || 0} / {activePortModal.portsCount}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {(switchPortsMap[activePortModal.switchId] || []).map((pt) => {
                  const hasDevice = Boolean(pt.device);
                  const device = pt.device;

                  return (
                    <div
                      key={pt.port}
                      onClick={() => {
                        if (device) {
                          onSelectPin(device);
                          setActivePortModal(null);
                        }
                      }}
                      className={`p-2.5 rounded-xl border transition text-xs flex flex-col justify-between min-h-[90px] ${
                        hasDevice
                          ? 'bg-slate-800/80 border-slate-700 hover:border-cyan-400 cursor-pointer shadow-md'
                          : 'bg-slate-950/50 border-slate-800/60 opacity-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-black text-[10px] px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700 text-cyan-400">
                          P-{pt.port}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            hasDevice
                              ? device?.status === 'online'
                                ? 'bg-emerald-400 animate-pulse'
                                : 'bg-red-500'
                              : 'bg-slate-700'
                          }`}
                        />
                      </div>

                      {hasDevice ? (
                        <div className="space-y-0.5">
                          <span className="font-bold text-white text-[10.5px] truncate block leading-tight">
                            {device?.name}
                          </span>
                          <span className="text-[9px] font-mono text-cyan-400 block truncate">
                            {device?.ipAddress || 'LAN'}
                          </span>
                          <span className="text-[8.5px] text-slate-400 block truncate">{device?.room}</span>
                        </div>
                      ) : (
                        <span className="text-[9.5px] font-mono text-slate-600 block text-center py-2">
                          [PORT KOSONG]
                        </span>
                      )}

                      <div className="mt-1 pt-1 border-t border-slate-800 text-[8px] font-mono text-slate-500 truncate">
                        {pt.vlan}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export const NetworkTopologyView: React.FC<NetworkTopologyViewProps> = (props) => (
  <ReactFlowProvider>
    <NetworkTopologyInner {...props} />
  </ReactFlowProvider>
);
