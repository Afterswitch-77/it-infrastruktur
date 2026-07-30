import React, { useState } from 'react';
import { HardwarePin, HardwareCategory, CATEGORY_CONFIG, HardwareStatus } from '../types';
import { X, Plus, MapPin, Sparkles } from 'lucide-react';

interface AddPinModalProps {
  initialX?: number;
  initialY?: number;
  coords?: { x: number; y: number };
  currentFloorId?: string;
  onClose: () => void;
  onAddPin: (newPin: HardwarePin) => void;
}

export const AddPinModal: React.FC<AddPinModalProps> = ({
  initialX,
  initialY,
  coords,
  currentFloorId = 'floor-1',
  onClose,
  onAddPin,
}) => {
  const xVal = initialX ?? coords?.x ?? 50;
  const yVal = initialY ?? coords?.y ?? 50;

  const [category, setCategory] = useState<HardwareCategory>('pc');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [room, setRoom] = useState('R. RADIOLOGI');
  const [status, setStatus] = useState<HardwareStatus>('online');
  const [ipAddress, setIpAddress] = useState('192.168.20.');
  const [macAddress, setMacAddress] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [specSummary, setSpecSummary] = useState('');
  const [switchPort, setSwitchPort] = useState('Switch 1 - Port ');
  const [vlan, setVlan] = useState('VLAN 20 - SIMRS');
  const [assignedUser, setAssignedUser] = useState('');
  const [notes, setNotes] = useState('');

  const config = CATEGORY_CONFIG[category];

  const handleCategoryChange = (cat: HardwareCategory) => {
    setCategory(cat);
    const catConfig = CATEGORY_CONFIG[cat];
    if (!code || code.startsWith(config.defaultPrefix)) {
      setCode(`${catConfig.defaultPrefix}${Math.floor(Math.random() * 80) + 1}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newPin: HardwarePin = {
      id: `pin-${Date.now()}`,
      code: code || `${config.defaultPrefix}${Math.floor(Math.random() * 90) + 10}`,
      name: name || `${config.label} ${room}`,
      category,
      status,
      x: parseFloat((xVal ?? 50).toFixed(2)),
      y: parseFloat((yVal ?? 50).toFixed(2)),
      floorId: currentFloorId,
      room,
      ipAddress,
      macAddress,
      brandModel,
      specSummary,
      switchPort,
      vlan,
      assignedUser,
      installedDate: new Date().toISOString().split('T')[0],
      lastMaintenance: new Date().toISOString().split('T')[0],
      notes,
    };

    onAddPin(newPin);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-800 dark:text-slate-100">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-xl">
              <Plus size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold">Penandaan Hardware Baru</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MapPin size={12} className="text-cyan-500" /> Koordinat Denah: X {(xVal ?? 50).toFixed(1)}%, Y {(yVal ?? 50).toFixed(1)}%
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          
          {/* Category Selector Grid */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Pilih Kategori Perangkat
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
              {(Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).map((cat) => {
                const info = CATEGORY_CONFIG[cat];
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`p-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 ring-2 ring-cyan-500/30'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: info.color }} />
                    <span className="truncate">{info.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Kode Pin / Label (e.g. 51, AP-11, SW-03)</label>
              <input
                type="text"
                required
                placeholder="misal: PC-51 atau AP-11"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-cyan-500 outline-none"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Perangkat / Label Lokasi</label>
              <input
                type="text"
                required
                placeholder="misal: PC Operator Radiologi"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Ruangan / Zone</label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              >
                <option value="R. RADIOLOGI">R. RADIOLOGI</option>
                <option value="R. FARMASI">R. FARMASI</option>
                <option value="POLI REGULER">POLI REGULER</option>
                <option value="PENDAFTARAN BPJS">PENDAFTARAN BPJS</option>
                <option value="R. PANEL / SERVER">R. PANEL / SERVER</option>
                <option value="MEDICAL RECORD">MEDICAL RECORD</option>
                <option value="R. LABORATORIUM">R. LABORATORIUM</option>
                <option value="POLI OBSGYN">POLI OBSGYN</option>
                <option value="POLI ANAK">POLI ANAK</option>
                <option value="R. IGD">R. IGD</option>
                <option value="LOBBY UTAMA">LOBBY UTAMA</option>
                <option value="MEJA INFORMASI">MEJA INFORMASI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Status Operasional</label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                value={status}
                onChange={(e) => setStatus(e.target.value as HardwareStatus)}
              >
                <option value="online">Online (Aktif)</option>
                <option value="offline">Offline (Terputus)</option>
                <option value="maintenance">Maintenance (Perbaikan)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">IP Address</label>
              <input
                type="text"
                placeholder="192.168.20.150"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-cyan-500 outline-none"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Port Switch & VLAN</label>
              <input
                type="text"
                placeholder="Switch 1 - Port 18 (VLAN 20)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                value={switchPort}
                onChange={(e) => setSwitchPort(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Merk / Tipe Model Hardware</label>
            <input
              type="text"
              placeholder="misal: Dell OptiPlex 3090 SFF / Aruba AP-505"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
              value={brandModel}
              onChange={(e) => setBrandModel(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Spesifikasi Detail (Prosesor, RAM, SSD)</label>
            <textarea
              rows={2}
              placeholder="Core i5-10500, 16GB RAM, 512GB SSD NVMe"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
              value={specSummary}
              onChange={(e) => setSpecSummary(e.target.value)}
            />
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white shadow flex items-center gap-1.5"
            >
              <Plus size={16} /> Pasang Pin Hardware
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
