import React, { useState } from 'react';
import { HardwarePin, FloorItem, CATEGORY_CONFIG, HardwareCategory, HardwareStatus } from '../types';
import { 
  Search, 
  Download, 
  Upload, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  ArrowUpDown,
  Filter,
  Monitor,
  Layers
} from 'lucide-react';

interface InventoryTableViewProps {
  pins: HardwarePin[];
  floors?: FloorItem[];
  onSelectPin: (pin: HardwarePin) => void;
  onImportData: (newPins: HardwarePin[]) => void;
  selectedCategory?: string;
  setSelectedCategory?: (cat: string) => void;
  selectedStatus?: string;
  setSelectedStatus?: (st: string) => void;
  selectedFloor?: string;
  setSelectedFloor?: (fl: string) => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
}

export const InventoryTableView: React.FC<InventoryTableViewProps> = ({
  pins,
  floors = [],
  onSelectPin,
  onImportData,
  selectedCategory: extCategory,
  setSelectedCategory: setExtCategory,
  selectedStatus: extStatus,
  setSelectedStatus: setExtStatus,
  selectedFloor: extFloor,
  setSelectedFloor: setExtFloor,
  searchQuery: extSearch,
  setSearchQuery: setExtSearch,
}) => {
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [internalSelectedCategory, setInternalSelectedCategory] = useState<string>('all');
  const [internalSelectedStatus, setInternalSelectedStatus] = useState<string>('all');
  const [internalSelectedFloor, setInternalSelectedFloor] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof HardwarePin>('code');
  const [sortAsc, setSortAsc] = useState(true);

  const searchQuery = extSearch !== undefined ? extSearch : internalSearchQuery;
  const setSearchQuery = setExtSearch || setInternalSearchQuery;

  const selectedCategory = extCategory !== undefined ? extCategory : internalSelectedCategory;
  const setSelectedCategory = setExtCategory || setInternalSelectedCategory;

  const selectedStatus = extStatus !== undefined ? extStatus : internalSelectedStatus;
  const setSelectedStatus = setExtStatus || setInternalSelectedStatus;

  const selectedFloor = extFloor !== undefined ? extFloor : internalSelectedFloor;
  const setSelectedFloor = setExtFloor || setInternalSelectedFloor;


  // Filter Pins
  const filteredPins = pins.filter((p) => {
    const matchesSearch = 
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.ipAddress && p.ipAddress.includes(searchQuery)) ||
      (p.brandModel && p.brandModel.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    const matchesFloor = selectedFloor === 'all' || (p.floorId || 'floor-1') === selectedFloor;

    return matchesSearch && matchesCat && matchesStatus && matchesFloor;
  });

  // Sort Pins
  const sortedPins = [...filteredPins].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';

    // Handle alphanumeric code sort properly (e.g., 1, 2, 10 instead of 1, 10, 2)
    if (sortField === 'code') {
      return sortAsc 
        ? valA.toString().localeCompare(valB.toString(), undefined, { numeric: true, sensitivity: 'base' })
        : valB.toString().localeCompare(valA.toString(), undefined, { numeric: true, sensitivity: 'base' });
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const handleSort = (field: keyof HardwarePin) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  // Export to CSV
  const handleExportCsv = () => {
    const headers = ['Kode', 'Nama Perangkat', 'Kategori', 'Ruangan', 'Status', 'IP Address', 'MAC Address', 'Merk/Model', 'Port Switch', 'VLAN'];
    const rows = pins.map((p) => [
      `"${p.code}"`,
      `"${p.name}"`,
      `"${CATEGORY_CONFIG[p.category]?.label || p.category}"`,
      `"${p.room}"`,
      `"${p.status}"`,
      `"${p.ipAddress || ''}"`,
      `"${p.macAddress || ''}"`,
      `"${p.brandModel || ''}"`,
      `"${p.switchPort || ''}"`,
      `"${p.vlan || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Inventory_Hardware_Denah_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import JSON configuration
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          onImportData(imported);
          alert(`Berhasil mengimpor ${imported.length} perangkat hardware.`);
        } else {
          alert('Format JSON tidak valid.');
        }
      } catch (err) {
        alert('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      {/* Table Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari kode, nama, IP address, atau ruangan..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-cyan-500 outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Floor Filter */}
          {floors.length > 0 && (
            <select
              className="px-3 py-2 rounded-xl text-xs font-semibold border border-amber-500/30 bg-amber-500/10 text-amber-500 outline-none"
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
            >
              <option value="all" className="bg-slate-900 text-slate-200">Semua Lantai ({floors.length})</option>
              {floors.map((fl) => (
                <option key={fl.id} value={fl.id} className="bg-slate-900 text-slate-200">
                  {fl.name}
                </option>
              ))}
            </select>
          )}

          <select
            className="px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">Semua Kategori</option>
            {(Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_CONFIG[cat].label}
              </option>
            ))}
          </select>

          <select
            className="px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="all">Semua Status</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <label className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer flex items-center gap-1.5 transition">
            <Upload size={14} /> Impor Data JSON
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-1.5 shadow transition"
          >
            <Download size={14} /> Ekspor CSV
          </button>
        </div>

      </div>

      {/* Hardware Data Grid Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5 cursor-pointer hover:text-cyan-500" onClick={() => handleSort('code')}>
                  <div className="flex items-center gap-1">Kode Pin <ArrowUpDown size={12} /></div>
                </th>
                <th className="p-3.5 cursor-pointer hover:text-cyan-500" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">Nama Perangkat <ArrowUpDown size={12} /></div>
                </th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 cursor-pointer hover:text-cyan-500" onClick={() => handleSort('room')}>
                  <div className="flex items-center gap-1">Ruangan / Lokasi <ArrowUpDown size={12} /></div>
                </th>
                <th className="p-3.5 cursor-pointer hover:text-cyan-500" onClick={() => handleSort('ipAddress')}>
                  <div className="flex items-center gap-1">IP Address <ArrowUpDown size={12} /></div>
                </th>
                <th className="p-3.5">Port / VLAN</th>
                <th className="p-3.5 cursor-pointer hover:text-cyan-500" onClick={() => handleSort('status')}>
                  <div className="flex items-center gap-1">Status <ArrowUpDown size={12} /></div>
                </th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {sortedPins.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Tidak ada data perangkat yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                sortedPins.map((p) => {
                  const catConfig = CATEGORY_CONFIG[p.category] || CATEGORY_CONFIG.pc;
                  return (
                    <tr 
                      key={p.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition cursor-pointer"
                      onClick={() => onSelectPin(p)}
                    >
                      <td className="p-3.5 font-bold font-mono text-cyan-600 dark:text-cyan-400">
                        <span 
                          className="px-2 py-0.5 rounded text-white font-bold inline-block mr-1"
                          style={{ backgroundColor: catConfig.color }}
                        >
                          {p.code}
                        </span>
                      </td>
                      <td className="p-3.5 font-medium text-slate-800 dark:text-slate-100">
                        {p.name}
                        {p.brandModel && (
                          <span className="block text-[10px] text-slate-400 font-normal">{p.brandModel}</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${catConfig.badgeBg}`}>
                          {catConfig.label}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300 font-medium">
                        {p.room}
                      </td>
                      <td className="p-3.5 font-mono text-slate-700 dark:text-slate-300 font-bold">
                        {p.ipAddress || '-'}
                      </td>
                      <td className="p-3.5 text-slate-500 text-[11px]">
                        <div>{p.switchPort || '-'}</div>
                        <div className="text-indigo-500 font-semibold">{p.vlan || ''}</div>
                      </td>
                      <td className="p-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-white ${
                          p.status === 'online' ? 'bg-emerald-600' :
                          p.status === 'offline' ? 'bg-red-600' : 'bg-amber-600'
                        }`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPin(p);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 transition"
                          title="Lihat Detail"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary Bar */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
          <span>Menampilkan <strong>{sortedPins.length}</strong> dari <strong>{pins.length}</strong> total perangkat hardware</span>
          <span>Sistem Denah Lokasi IT Infrastructure</span>
        </div>
      </div>
    </div>
  );
};
