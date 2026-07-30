import React, { useState } from 'react';
import { HardwarePin, CATEGORY_CONFIG, HardwareStatus, FloorItem } from '../types';
import { 
  X, 
  Activity, 
  Sparkles, 
  Edit, 
  Trash2, 
  Wifi, 
  Server, 
  Cpu, 
  MapPin, 
  User, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Clock, 
  HelpCircle,
  Save,
  RotateCcw,
  Layers
} from 'lucide-react';

interface HardwareDetailModalProps {
  pin: HardwarePin;
  floors?: FloorItem[];
  onClose: () => void;
  onUpdate?: (updatedPin: HardwarePin) => void;
  onUpdatePin?: (updatedPin: HardwarePin) => void;
  onDelete?: (pinId: string) => void;
  onDeletePin?: (pinId: string) => void;
}

export const HardwareDetailModal: React.FC<HardwareDetailModalProps> = ({
  pin,
  floors = [],
  onClose,
  onUpdate,
  onUpdatePin,
  onDelete,
  onDeletePin,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<HardwarePin>({ ...pin });
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Ping Test States
  const [isPinging, setIsPinging] = useState(false);
  const [pingResult, setPingResult] = useState<{
    status: 'online' | 'offline';
    latencyMs: number;
    packetLoss: number;
    lastChecked: string;
  } | null>(null);

  // AI Suggestions States
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiData, setAiData] = useState<{
    recommendedModel?: string;
    cpuRamStorage?: string;
    operatingSystem?: string;
    networkPort?: string;
    recommendedVlan?: string;
    troubleshootingTips?: string[];
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const config = CATEGORY_CONFIG[pin.category] || CATEGORY_CONFIG.pc;

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Perform Simulated Network Ping
  const handlePingTest = async () => {
    setIsPinging(true);
    try {
      const res = await fetch('/api/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip: pin.ipAddress || '192.168.1.1' }),
      });
      const data = await res.json();
      setPingResult(data);
      // Auto update status if ping succeeded
      if (data.status) {
        const updateFn = onUpdate || onUpdatePin;
        if (updateFn) updateFn({ ...pin, status: data.status });
      }
    } catch (err) {
      setPingResult({
        status: 'offline',
        latencyMs: 0,
        packetLoss: 100,
        lastChecked: new Date().toLocaleTimeString(),
      });
    } finally {
      setIsPinging(false);
    }
  };

  // Fetch AI Spec Advice from Gemini Server-side
  const handleFetchAiSpecs = async () => {
    setIsLoadingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/suggest-specs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceType: config.label,
          deviceCode: pin.code,
          roomName: pin.room,
          customNotes: pin.notes || pin.brandModel,
        }),
      });
      const result = await res.json();
      if (result.success && result.data) {
        setAiData(result.data);
      } else {
        setAiError(result.error || 'Gagal memperoleh data AI');
      }
    } catch (err: any) {
      setAiError(err.message || 'Koneksi AI Gagal');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const updateFn = onUpdate || onUpdatePin;
    if (updateFn) updateFn(formData);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm(`Hapus hardware ${pin.code} - ${pin.name}?`)) {
      const deleteFn = onDelete || onDeletePin;
      if (deleteFn) deleteFn(pin.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-800 dark:text-slate-100">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <span 
              className="px-3 py-1 rounded-full text-white font-bold text-sm shadow"
              style={{ backgroundColor: config.color }}
            >
              {pin.code}
            </span>
            <div>
              <h3 className="text-lg font-bold truncate max-w-md">{pin.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <MapPin size={13} className="text-cyan-500" /> {pin.room}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                title="Edit Spesifikasi & Relokasi"
              >
                <Edit size={18} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Body Scroll Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {isEditing ? (
            /* EDIT FORM MODE */
            <form onSubmit={handleSaveEdit} className="space-y-4">
              
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-800 dark:text-amber-300 font-medium flex items-center gap-2">
                <Layers size={16} className="shrink-0 text-amber-500" />
                <span>
                  <strong>Fitur Mutasi Hardware:</strong> Anda dapat memindahkan lokasi perangkat ke <strong>Lantai</strong> &amp; <strong>Ruangan Baru</strong>. Pin akan otomatis berpindah ke denah lantai tujuan.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Kode / ID Perangkat</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Perangkat</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                {/* RELOKASI LANTAI DENAH */}
                <div>
                  <label className="block text-xs font-bold text-cyan-600 dark:text-cyan-400 mb-1 flex items-center gap-1">
                    <Layers size={13} /> Lantai Denah (Mutasi Posisi)
                  </label>
                  <select
                    className="w-full px-3 py-2 rounded-lg border-2 border-cyan-500/60 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.floorId || 'floor-1'}
                    onChange={(e) => setFormData({ ...formData, floorId: e.target.value })}
                  >
                    {floors.length > 0 ? (
                      floors.map((fl) => (
                        <option key={fl.id} value={fl.id}>
                          {fl.name} ({fl.description})
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="floor-1">Lantai 1</option>
                        <option value="floor-2">Lantai 2</option>
                        <option value="floor-3">Lantai 3</option>
                        <option value="floor-4">Lantai 4</option>
                        <option value="floor-5">Lantai 5</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Ruangan / Lokasi Spesifik</label>
                  <input
                    type="text"
                    required
                    placeholder="misal: POLI REHAB MEDIK"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.room}
                    onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Status Operasional</label>
                  <select
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as HardwareStatus })}
                  >
                    <option value="online">Online (Aktif)</option>
                    <option value="offline">Offline (Tidak Aktif / Terputus)</option>
                    <option value="maintenance">Maintenance (Perbaikan)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">IP Address</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.ipAddress || ''}
                    onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">MAC Address</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.macAddress || ''}
                    onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Merk & Tipe Model</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.brandModel || ''}
                    onChange={(e) => setFormData({ ...formData, brandModel: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Port Switch & VLAN</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    value={formData.switchPort || ''}
                    onChange={(e) => setFormData({ ...formData, switchPort: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Spesifikasi Hardware Singkat</label>
                <textarea
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                  value={formData.specSummary || ''}
                  onChange={(e) => setFormData({ ...formData, specSummary: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Catatan Tambahan / History</label>
                <textarea
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-1.5 shadow"
                >
                  <Save size={16} /> Simpan Perubahan
                </button>
              </div>
            </form>
          ) : (
            /* DISPLAY DETAILS MODE */
            <>
              {/* Quick Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-100 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/50">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-white ${
                    pin.status === 'online' ? 'bg-emerald-600' :
                    pin.status === 'offline' ? 'bg-red-600' : 'bg-amber-600'
                  }`}>
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    {pin.status}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Kategori: <strong className="text-slate-700 dark:text-slate-200">{config.label}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePingTest}
                    disabled={isPinging}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow transition disabled:opacity-50"
                  >
                    <Activity size={14} className={isPinging ? 'animate-spin' : ''} />
                    {isPinging ? 'Pinging...' : 'Test Ping IP'}
                  </button>

                  <button
                    onClick={handleFetchAiSpecs}
                    disabled={isLoadingAi}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white flex items-center gap-1.5 shadow transition disabled:opacity-50"
                  >
                    <Sparkles size={14} className={isLoadingAi ? 'animate-bounce' : ''} />
                    {isLoadingAi ? 'Menganalisis...' : 'Analisis AI'}
                  </button>
                </div>
              </div>

              {/* Ping Result Banner */}
              {pingResult && (
                <div className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                  pingResult.status === 'online'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                }`}>
                  <div className="flex items-center gap-2">
                    {pingResult.status === 'online' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                    <span>
                      Hasil Ping ({pin.ipAddress}): <strong>{pingResult.status.toUpperCase()}</strong> • Response Latency: <strong>{pingResult.latencyMs} ms</strong>
                    </span>
                  </div>
                  <span className="text-[10px] opacity-75">{pingResult.lastChecked}</span>
                </div>
              )}

              {/* Network & Device Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Network Settings */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                    <Wifi size={14} /> Informasi Jaringan & IP
                  </h4>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-slate-500">IP Address:</span>
                      <div className="flex items-center gap-1 font-mono font-bold text-slate-800 dark:text-slate-100">
                        {pin.ipAddress || '-'}
                        {pin.ipAddress && (
                          <button 
                            onClick={() => copyToClipboard(pin.ipAddress, 'ip')}
                            className="text-slate-400 hover:text-cyan-500 p-0.5"
                          >
                            {copiedField === 'ip' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-slate-500">MAC Address:</span>
                      <span className="font-mono text-slate-700 dark:text-slate-300">{pin.macAddress || '-'}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-slate-500">Port Switch:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{pin.switchPort || '-'}</span>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <span className="text-slate-500">VLAN Segment:</span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">{pin.vlan || '-'}</span>
                    </div>
                  </div>
                </div>

                {/* Hardware Specs */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                    <Cpu size={14} /> Spesifikasi & Serial
                  </h4>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-slate-500">Merk / Model:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">{pin.brandModel || '-'}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-slate-500">Serial Number:</span>
                      <span className="font-mono text-slate-700 dark:text-slate-300">{pin.serialNumber || '-'}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                      <span className="text-slate-500">Pengguna / User:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{pin.assignedUser || '-'}</span>
                    </div>

                    <div className="flex items-center justify-between py-1">
                      <span className="text-slate-500">Tgl Pemeliharaan:</span>
                      <span className="text-slate-700 dark:text-slate-300">{pin.lastMaintenance || '-'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hardware Spec Summary Text Box */}
              {pin.specSummary && (
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="text-slate-500 font-bold block mb-1">Rincian Komponen & Sistem:</span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-mono">{pin.specSummary}</p>
                </div>
              )}

              {/* Notes / Remarks */}
              {pin.notes && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                  <strong className="block mb-0.5">Catatan Teknis:</strong>
                  {pin.notes}
                </div>
              )}

              {/* AI Spec & Troubleshooting Output Panel */}
              {aiData && (
                <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/40 text-xs space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-purple-600 dark:text-purple-300 flex items-center gap-1.5 text-sm">
                      <Sparkles size={16} /> Rekomendasi Standardisasi AI Gemini
                    </h5>
                    <span className="text-[10px] text-purple-400">Enterprise Hardware Standard</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700 dark:text-slate-300">
                    <div><strong>Model Disarankan:</strong> {aiData.recommendedModel || '-'}</div>
                    <div><strong>Sistem Operasi:</strong> {aiData.operatingSystem || '-'}</div>
                    <div><strong>Port & PoE:</strong> {aiData.networkPort || '-'}</div>
                    <div><strong>VLAN Segment:</strong> {aiData.recommendedVlan || '-'}</div>
                  </div>

                  {aiData.troubleshootingTips && aiData.troubleshootingTips.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-purple-500/20">
                      <strong className="text-purple-600 dark:text-purple-300 block mb-1">Panduan Checklist Maintenance & Support:</strong>
                      <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
                        {aiData.troubleshootingTips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {aiError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                  {aiError}
                </div>
              )}
            </>
          )}

        </div>

        {/* Modal Footer Actions */}
        {!isEditing && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
            <button
              onClick={() => {
                if (confirm(`Apakah Anda yakin ingin menghapus pin ${pin.code}?`)) {
                  onDeletePin(pin.id);
                  onClose();
                }
              }}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg text-red-600 hover:bg-red-500/10 border border-red-500/30 transition flex items-center gap-1.5"
            >
              <Trash2 size={14} /> Hapus Pin
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition"
            >
              Tutup
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
