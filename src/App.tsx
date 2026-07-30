import React, { useState, useRef } from 'react';
import { 
  HardwarePin, 
  FloorPlan, 
  FloorItem,
  CATEGORY_CONFIG, 
  HardwareCategory, 
  HardwareStatus,
  PinDisplayMode
} from './types';
import { INITIAL_FLOOR_PLAN, INITIAL_PINS, INITIAL_FLOORS } from './data/samplePins';
import { SampleFloorPlanSvg } from './components/SampleFloorPlanSvg';
import { PinMarker } from './components/PinMarker';
import { HardwareDetailModal } from './components/HardwareDetailModal';
import { AddPinModal } from './components/AddPinModal';
import { AddFloorModal } from './components/AddFloorModal';
import { InventoryTableView } from './components/InventoryTableView';
import { ReportPrintView } from './components/ReportPrintView';
import { ExportPdfModal } from './components/ExportPdfModal';
import { HerminaLogo } from './components/HerminaLogo';
import { NetworkTopologyView } from './components/NetworkTopologyView';

import { 
  MapPin, 
  Plus, 
  Move, 
  Search, 
  Upload, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Grid, 
  FileText, 
  Filter, 
  CheckCircle2, 
  AlertCircle,
  Activity, 
  Wifi, 
  Server, 
  Monitor, 
  Sun, 
  Moon, 
  Eye,
  EyeOff,
  Building2,
  Trash2,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sliders,
  Sparkles,
  Layers,
  Database,
  ShieldCheck,
  Network,
  Fingerprint,
  Video,
  Printer,
  Laptop
} from 'lucide-react';

export default function App() {
  const [pins, setPins] = useState<HardwarePin[]>(INITIAL_PINS);
  const [floors, setFloors] = useState<FloorItem[]>(INITIAL_FLOORS);
  const [currentFloorId, setCurrentFloorId] = useState<string>('floor-1');
  const [isAddFloorModalOpen, setIsAddFloorModalOpen] = useState<boolean>(false);

  const [floorPlan, setFloorPlan] = useState<FloorPlan>(INITIAL_FLOOR_PLAN);

  // Active View Tab: 'map' | 'table' | 'report' | 'topology'
  const [activeTab, setActiveTab] = useState<'map' | 'table' | 'report' | 'topology'>('map');

  // Sidebar Open State (Responsive / Collapsible)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Interactive Modes & Modals
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [selectedPin, setSelectedPin] = useState<HardwarePin | null>(null);
  const [addPinCoords, setAddPinCoords] = useState<{ x: number; y: number } | null>(null);
  const [isExportPdfOpen, setIsExportPdfOpen] = useState<boolean>(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [showPinLabels, setShowPinLabels] = useState<boolean>(true);
  const [isFilterExpanded, setIsFilterExpanded] = useState<boolean>(false);

  // Pin Size Scale & Display Style Controls
  const [pinScale, setPinScale] = useState<number>(0.8);
  const [pinDisplayMode, setPinDisplayMode] = useState<PinDisplayMode>('badge');

  // Canvas Layout Orientation State ('portrait' for tall floor plans, 'landscape' for wide)
  const [canvasOrientation, setCanvasOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [canvasFitMode, setCanvasFitMode] = useState<'contain' | 'cover'>('contain');

  // Map Zoom & Pan State
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panPosition, setPanPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Dark Theme Toggle (Default to dark cyber aesthetic)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  const canvasRef = useRef<HTMLDivElement>(null);

  const currentFloor = floors.find((f) => f.id === currentFloorId) || floors[0];

  // Filter Pins based on user selections and currentFloorId
  const filteredPins = pins.filter((p) => {
    const matchesFloor = currentFloorId === 'all' || (p.floorId || 'floor-1') === currentFloorId;
    const matchesSearch = 
      (p.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.room || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.ipAddress || '').includes(searchQuery) ||
      (p.macAddress || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    const matchesRoom = selectedRoom === 'all' || p.room.includes(selectedRoom);

    return matchesFloor && matchesSearch && matchesCat && matchesStatus && matchesRoom;
  });

  // Calculate Hardware Counts for active floor or overall
  const currentFloorPins = currentFloorId === 'all' ? pins : pins.filter(p => (p.floorId || 'floor-1') === currentFloorId);
  const counts = {
    total: currentFloorPins.length,
    online: currentFloorPins.filter((p) => p.status === 'online').length,
    offline: currentFloorPins.filter((p) => p.status === 'offline').length,
    pc: currentFloorPins.filter((p) => p.category === 'pc').length,
    ap: currentFloorPins.filter((p) => p.category === 'ap_wifi').length,
    switch: currentFloorPins.filter((p) => p.category === 'switch').length,
    med: currentFloorPins.filter((p) => p.category === 'alat_kesehatan').length,
    absen: currentFloorPins.filter((p) => p.category === 'mesin_absen').length,
    lan: currentFloorPins.filter((p) => p.category === 'modul_lan').length,
    cctv: currentFloorPins.filter((p) => p.category === 'cctv').length,
    printer: currentFloorPins.filter((p) => p.category === 'printer').length,
  };

  // Add Floor Handler
  const handleAddFloor = (newFloor: FloorItem) => {
    setFloors((prev) => [...prev, newFloor]);
    setCurrentFloorId(newFloor.id);
  };

  // Handle Canvas Click to Add Pin in Edit Mode
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(1, Math.min(99, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(1, Math.min(99, ((e.clientY - rect.top) / rect.height) * 100));

    setAddPinCoords({ x: parseFloat(x.toFixed(2)), y: parseFloat(y.toFixed(2)) });
  };

  // Drag Canvas Handler (Pan Map)
  const handleMouseDownCanvas = (e: React.MouseEvent) => {
    if (isEditMode) return; // Prevent canvas dragging in pin edit mode
    setIsDraggingCanvas(true);
    setDragStart({ x: e.clientX - panPosition.x, y: e.clientY - panPosition.y });
  };

  const handleMouseMoveCanvas = (e: React.MouseEvent) => {
    if (!isDraggingCanvas) return;
    setPanPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUpCanvas = () => {
    setIsDraggingCanvas(false);
  };

  // Pin Reposition Handler
  const handleDragPinEnd = (pinId: string, newX: number, newY: number) => {
    setPins((prev) =>
      prev.map((p) => (p.id === pinId ? { ...p, x: newX, y: newY } : p))
    );
  };

  // Add Pin Handler
  const handleAddPin = (newPin: HardwarePin) => {
    const pinWithFloor = { ...newPin, floorId: newPin.floorId || (currentFloorId === 'all' ? 'floor-1' : currentFloorId) };
    setPins((prev) => [pinWithFloor, ...prev]);
    setSelectedPin(pinWithFloor);
  };

  // Update Pin Handler
  const handleUpdatePin = (updatedPin: HardwarePin) => {
    setPins((prev) => prev.map((p) => (p.id === updatedPin.id) ? updatedPin : p));
    setSelectedPin(updatedPin);
  };

  // Delete Pin Handler
  const handleDeletePin = (pinId: string) => {
    setPins((prev) => prev.filter((p) => p.id !== pinId));
  };

  // Upload Custom Denah Floor Plan Image for active floor
  const handleFloorImageUpload = (e: React.ChangeEvent<HTMLInputElement>, targetFloorId?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const floorToUpdate = targetFloorId || (currentFloorId === 'all' ? floors[0].id : currentFloorId);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setFloors((prev) =>
        prev.map((f) => (f.id === floorToUpdate ? { ...f, imageUrl: base64 } : f))
      );
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Remove Custom Denah Image for active floor (return to Vector SVG)
  const handleRemoveFloorImage = (targetFloorId?: string) => {
    const floorToUpdate = targetFloorId || (currentFloorId === 'all' ? floors[0].id : currentFloorId);
    setFloors((prev) =>
      prev.map((f) => (f.id === floorToUpdate ? { ...f, imageUrl: undefined } : f))
    );
  };

  const resetView = () => {
    setZoomScale(1);
    setPanPosition({ x: 0, y: 0 });
  };

  return (
    <div className={`min-h-screen font-sans flex flex-col lg:flex-row transition-colors duration-200 ${
      isDarkMode ? 'dark bg-[#0A0C10] text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      
      {/* Mobile/Tablet Backdrop Overlay */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      {/* ========================================== */}
      {/* LEFT SIDEBAR NAVBAR PANEL (ULTRA MODERN 2026) */}
      {/* ========================================== */}
      <aside className={`fixed lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white/95 dark:bg-[#0F131D]/95 backdrop-blur-2xl border-r border-slate-200 dark:border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 shadow-2xl lg:shadow-none ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        
        {/* Top Branding Section */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800/80 space-y-4">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <HerminaLogo className="w-11 h-11 shrink-0" showText={false} />
              <div>
                <h1 className="text-xs font-black tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-1.5 leading-snug">
                  RSU HERMINA KENDARI
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse glow-emerald" title="Server Online" />
                </h1>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  DIVISI IT • UNIT SIMRS
                </p>
              </div>
            </div>

            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Telemetry Status Badge */}
          <div className="px-3 py-2 bg-slate-100 dark:bg-[#151B28] rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-bold">
              <ShieldCheck size={14} className="text-cyan-400" /> SIMRS Network
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              ● REALTIME
            </span>
          </div>

        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">

          {/* 1. Main Navigation Views */}
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 px-3 block mb-2">
              Menu Utama Aplikasi
            </span>

            <button
              onClick={() => { setActiveTab('map'); setIsSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition-all ${
                activeTab === 'map'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 glow-amber'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Grid size={16} /> Denah Interaktif Map
              </span>
              <ChevronRight size={14} className={activeTab === 'map' ? 'text-slate-950' : 'text-slate-500'} />
            </button>

            <button
              onClick={() => { setActiveTab('table'); setIsSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition-all ${
                activeTab === 'table'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 glow-amber'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Database size={16} /> Tabel Inventaris Hardware
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-black/20">
                {pins.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('report'); setIsSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition-all ${
                activeTab === 'report'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 glow-amber'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FileText size={16} /> Laporan Tabel Audit
              </span>
              <ChevronRight size={14} className={activeTab === 'report' ? 'text-slate-950' : 'text-slate-500'} />
            </button>

            <button
              onClick={() => { setActiveTab('topology'); setIsSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition-all ${
                activeTab === 'topology'
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 glow-amber'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Network size={16} /> Topologi Jaringan
              </span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 font-black text-[9px] uppercase">
                REACT FLOW
              </span>
            </button>

            <button
              onClick={() => { setIsExportPdfOpen(true); setIsSidebarOpen(false); }}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 flex items-center justify-between transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <FileText size={16} /> Export PDF Denah Layout
              </span>
              <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 font-black text-[9px] uppercase">
                PDF
              </span>
            </button>
          </div>

          {/* 2. Floor Selector (Navigasi Per Lantai Gedung) */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center justify-between px-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Building2 size={13} className="text-amber-500" /> Filter Lantai Gedung
              </span>
              <button
                onClick={() => setIsAddFloorModalOpen(true)}
                className="text-[10px] font-bold text-amber-500 hover:text-amber-400 flex items-center gap-0.5"
                title="Tambah Lantai Baru"
              >
                <Plus size={12} /> Tambah
              </button>
            </div>

            <div className="space-y-1">
              <button
                onClick={() => { setCurrentFloorId('all'); setIsSidebarOpen(false); }}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                  currentFloorId === 'all'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Layers size={14} /> Semua Lantai RS
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {pins.length}
                </span>
              </button>

              {floors.map((f) => {
                const count = pins.filter(p => (p.floorId || 'floor-1') === f.id).length;
                const isSelected = currentFloorId === f.id;

                return (
                  <button
                    key={f.id}
                    onClick={() => { setCurrentFloorId(f.id); setIsSidebarOpen(false); }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                      isSelected
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {f.imageUrl && (
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" title="Denah gambar terpasang" />
                      )}
                      <div className="text-left truncate">
                        <div className="truncate text-slate-900 dark:text-slate-200 font-extrabold">{f.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{f.description}</div>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                      isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Quick Denah Canvas Tools */}
          {activeTab === 'map' && (
            <div className="p-3.5 bg-slate-100/80 dark:bg-[#141A26] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-400 flex items-center gap-1.5">
                <Sliders size={13} className="text-cyan-400" /> Kontrol Denah ({currentFloor.name})
              </span>

              {/* Upload / Ganti Denah Image */}
              <div className="space-y-1.5">
                <label className="w-full py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
                  <Upload size={14} className="text-amber-500" />
                  <span>{currentFloor.imageUrl ? 'Ganti Denah Gambar' : 'Upload Denah Gambar'}</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => handleFloorImageUpload(e, currentFloor.id)} 
                    className="hidden" 
                  />
                </label>

                {currentFloor.imageUrl && (
                  <button
                    onClick={() => handleRemoveFloorImage(currentFloor.id)}
                    className="w-full py-1.5 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[11px] font-bold flex items-center justify-center gap-1.5 transition border border-red-500/20"
                  >
                    <Trash2 size={13} /> Reset ke SVG Blueprint
                  </button>
                )}
              </div>

              {/* Style Tampilan Pin Mode */}
              <div className="space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>Bentuk Tampilan Pin</span>
                  <span className="text-amber-400 font-mono capitalize">{pinDisplayMode}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] font-bold">
                  <button
                    onClick={() => setPinDisplayMode('badge')}
                    className={`py-1 rounded-lg transition ${
                      pinDisplayMode === 'badge' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Lengkap
                  </button>
                  <button
                    onClick={() => setPinDisplayMode('compact')}
                    className={`py-1 rounded-lg transition ${
                      pinDisplayMode === 'compact' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Ringkas
                  </button>
                  <button
                    onClick={() => setPinDisplayMode('dot')}
                    className={`py-1 rounded-lg transition ${
                      pinDisplayMode === 'dot' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Model Titik Kecil (Mencegah Penumpukan Pin di Ruangan Sempit)"
                  >
                    Dot Micro
                  </button>
                </div>
              </div>

              {/* Pin Scale Controls */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>Ukuran Pin Map</span>
                  <span className="text-cyan-400 font-mono">{pinScale.toFixed(2)}x</span>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPinScale((prev) => Math.max(0.2, parseFloat((prev - 0.1).toFixed(2))))}
                    className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-lg text-xs font-mono font-bold"
                  >
                    -
                  </button>
                  <input
                    type="range"
                    min="0.2"
                    max="2.0"
                    step="0.05"
                    value={pinScale}
                    onChange={(e) => setPinScale(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <button
                    onClick={() => setPinScale((prev) => Math.min(2.0, parseFloat((prev + 0.1).toFixed(2))))}
                    className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-lg text-xs font-mono font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Preset Buttons for Ultra Fast Adjusting */}
                <div className="grid grid-cols-4 gap-1 pt-0.5">
                  <button
                    onClick={() => setPinScale(0.3)}
                    className={`py-0.5 px-1 rounded text-[10px] font-mono font-bold border ${
                      pinScale === 0.3 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    0.3x
                  </button>
                  <button
                    onClick={() => setPinScale(0.5)}
                    className={`py-0.5 px-1 rounded text-[10px] font-mono font-bold border ${
                      pinScale === 0.5 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    0.5x
                  </button>
                  <button
                    onClick={() => setPinScale(0.8)}
                    className={`py-0.5 px-1 rounded text-[10px] font-mono font-bold border ${
                      pinScale === 0.8 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    0.8x
                  </button>
                  <button
                    onClick={() => setPinScale(1.0)}
                    className={`py-0.5 px-1 rounded text-[10px] font-mono font-bold border ${
                      pinScale === 1.0 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    1.0x
                  </button>
                </div>
              </div>

              {/* Label & Drag Mode Toggles */}
              <div className="pt-1 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Tampilkan Label</span>
                <button
                  onClick={() => setShowPinLabels(!showPinLabels)}
                  className={`p-1.5 rounded-lg transition ${
                    showPinLabels ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {showPinLabels ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400">Mode Drag Posisi</span>
                <button
                  onClick={() => setIsEditMode(!isEditMode)}
                  className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 text-[11px] ${
                    isEditMode ? 'bg-amber-500 text-slate-950 glow-amber' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Move size={12} /> {isEditMode ? 'Aktif' : 'Off'}
                </button>
              </div>

              <button
                onClick={resetView}
                className="w-full py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
              >
                <RotateCcw size={13} /> Reset Zoom Canvas
              </button>
            </div>
          )}

        </div>

        {/* Sidebar Footer System Info */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-[#0B0E16] text-[11px] space-y-1">
          <div className="flex items-center justify-between text-slate-400 font-bold">
            <span>Unit Pengelola:</span>
            <span className="text-emerald-500 font-extrabold">Unit SIMRS Kendari</span>
          </div>
          <div className="flex items-center justify-between text-slate-500">
            <span>Server Build:</span>
            <span className="font-mono">v2.6.4 Cyber-Pro</span>
          </div>
        </div>

      </aside>

      {/* ========================================== */}
      {/* MAIN RIGHT DISPLAY AREA */}
      {/* ========================================== */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">

        {/* TOP COMMAND HEADER BAR */}
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0F131D]/95 backdrop-blur-2xl border-b border-slate-200 dark:border-slate-800/80 px-3 sm:px-6 py-2.5 space-y-2.5">
          
          {/* ROW 1: BRANDING / TITLE & RIGHT ACTION CONTROLS */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            
            {/* Left: Menu Trigger & Floor Title / Status Summary */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0"
                title="Toggle Menu Sidebar"
              >
                <Menu size={20} />
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
                    {currentFloorId === 'all' ? 'RSU HERMINA KENDARI' : currentFloor.name}
                  </span>
                  <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">
                    {currentFloorId === 'all' ? 'Seluruh Gedung & Fasilitas SIMRS' : currentFloor.description}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 font-medium truncate">
                  {counts.total} Unit Perangkat • <span className="text-emerald-500 font-bold">{counts.online} Online</span> • <span className="text-red-400 font-bold">{counts.offline} Offline</span>
                </p>
              </div>
            </div>

            {/* Right: Search Input & Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap md:flex-nowrap justify-between md:justify-end">
              
              {/* Live Instant Search */}
              <div className="relative flex-1 md:w-60 lg:w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari Kode, Nama, IP, MAC, Ruang..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-xl border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Header Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                
                {/* Export PDF */}
                <button
                  onClick={() => setIsExportPdfOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-black bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition cursor-pointer"
                >
                  <FileText size={15} />
                  <span className="hidden sm:inline">Export PDF</span>
                  <span className="sm:hidden">PDF</span>
                </button>

                {/* Add Hardware */}
                <button
                  onClick={() => setAddPinCoords({ x: 50, y: 50 })}
                  className="px-3 py-1.5 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-md shadow-amber-500/20 glow-amber transition cursor-pointer"
                >
                  <Plus size={15} />
                  <span className="hidden sm:inline">Tambah</span> Hardware
                </button>

                {/* Theme Toggle */}
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0"
                  title="Toggle Light/Dark Theme"
                >
                  {isDarkMode ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} className="text-slate-700" />}
                </button>

              </div>

            </div>

          </div>

        </header>

        {/* MAIN DISPLAY BODY CONTENT */}
        <main className="flex-1 p-4 lg:p-6 space-y-4 max-w-full overflow-x-hidden">

          {/* VIEW 1: INTERACTIVE MAP CANVAS */}
          {activeTab === 'map' && (
            <div className="space-y-4">
              
              {/* Collapsible Category & Status Filter Panel */}
              <div className="bg-white dark:bg-[#0F131D] rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm overflow-hidden transition-all">
                {/* Compact Bar Header (Always Visible) */}
                <div className="p-2.5 px-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Filter size={15} className="text-amber-500" />
                      <span>Filter &amp; Kategori Perangkat</span>
                      <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isFilterExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Active Filter Badges Preview when Minimized */}
                    {!isFilterExpanded && (
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-[11px] text-slate-700 dark:text-slate-300">
                          Kategori: {selectedCategory === 'all' ? 'Semua' : CATEGORY_CONFIG[selectedCategory as HardwareCategory]?.label || selectedCategory}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-[11px] text-slate-700 dark:text-slate-300">
                          Status: {selectedStatus === 'all' ? 'Semua' : selectedStatus === 'online' ? '● Online' : '● Offline'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {(selectedCategory !== 'all' || selectedStatus !== 'all' || searchQuery !== '') && (
                      <button
                        onClick={() => {
                          setSelectedCategory('all');
                          setSelectedStatus('all');
                          setSearchQuery('');
                        }}
                        className="text-[11px] font-black text-amber-500 hover:text-amber-400 underline transition"
                      >
                        Reset Filter
                      </button>
                    )}

                    <button
                      onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                      className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition"
                    >
                      {isFilterExpanded ? 'Tutup Filter ▲' : 'Buka Filter ▼'}
                    </button>
                  </div>
                </div>

                {/* Expanded Filter Details */}
                {isFilterExpanded && (
                  <div className="p-3 pt-2 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/30 animate-in fade-in duration-200">
                    
                    {/* Category Chips */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => setSelectedCategory('all')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                          selectedCategory === 'all'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>Semua Kategori</span>
                        <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-slate-900/20 dark:bg-slate-100/20 font-mono">
                          {currentFloorPins.length}
                        </span>
                      </button>

                      {(Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).map((catKey) => {
                        const cfg = CATEGORY_CONFIG[catKey];
                        const isSelected = selectedCategory === catKey;
                        const catCount = currentFloorPins.filter((p) => p.category === catKey).length;

                        return (
                          <button
                            key={catKey}
                            onClick={() => setSelectedCategory(catKey)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                              isSelected
                                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                                : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span>{cfg.label}</span>
                            <span className={`px-1.5 py-0.2 text-[10px] rounded-full font-mono ${
                              isSelected ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                            }`}>
                              {catCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Status Filter Toggle */}
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs font-bold">
                      <button
                        onClick={() => setSelectedStatus('all')}
                        className={`px-2.5 py-1 rounded-lg transition ${
                          selectedStatus === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'
                        }`}
                      >
                        Semua
                      </button>
                      <button
                        onClick={() => setSelectedStatus('online')}
                        className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 ${
                          selectedStatus === 'online' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm' : 'text-emerald-500'
                        }`}
                      >
                        ● Online
                      </button>
                      <button
                        onClick={() => setSelectedStatus('offline')}
                        className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 ${
                          selectedStatus === 'offline' ? 'bg-red-500 text-white font-extrabold shadow-sm' : 'text-red-400'
                        }`}
                      >
                        ● Offline
                      </button>
                    </div>

                  </div>
                )}

              </div>

              {/* CANVAS CONTROLS TOOLBAR (ORIENTASI, PIN MODE, UKURAN, FIT LAYOUT) */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-slate-900/90 dark:bg-[#0F131D]/90 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-white shadow-lg mb-3">
                
                {/* Left Controls: Orientasi Layout & Mode Pin */}
                <div className="flex flex-wrap items-center gap-2.5">
                  
                  {/* Layout Orientation */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Orientasi:</span>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <button
                        onClick={() => setCanvasOrientation('portrait')}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold transition flex items-center gap-1 ${
                          canvasOrientation === 'portrait' ? 'bg-emerald-500 text-slate-950 font-black shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        title="Tampilan Potret Tegak (Membesarkan gambar denah vertikal/potret)"
                      >
                        📱 Potret (Besar)
                      </button>
                      <button
                        onClick={() => setCanvasOrientation('landscape')}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold transition flex items-center gap-1 ${
                          canvasOrientation === 'landscape' ? 'bg-emerald-500 text-slate-950 font-black shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        title="Tampilan Landscape Mendatar"
                      >
                        🖥️ Landscape
                      </button>
                    </div>
                  </div>

                  <span className="text-slate-300 dark:text-slate-700 hidden md:inline">|</span>

                  {/* Pin Display Mode */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Mode Pin:</span>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <button
                        onClick={() => setPinDisplayMode('badge')}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-bold transition ${
                          pinDisplayMode === 'badge' ? 'bg-amber-500 text-slate-950 font-black shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Lengkap
                      </button>
                      <button
                        onClick={() => setPinDisplayMode('compact')}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-bold transition ${
                          pinDisplayMode === 'compact' ? 'bg-amber-500 text-slate-950 font-black shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Ringkas
                      </button>
                      <button
                        onClick={() => setPinDisplayMode('dot')}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-bold transition ${
                          pinDisplayMode === 'dot' ? 'bg-amber-500 text-slate-950 font-black shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        title="Model Titik Micro (Menghemat ruang untuk denah/ruangan kecil)"
                      >
                        ● Dot Micro
                      </button>
                    </div>
                  </div>

                </div>

                {/* Right Controls: Ukuran Pin & Fit Mode */}
                <div className="flex flex-wrap items-center gap-2.5">
                  
                  {/* Pin Scale */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Ukuran Pin:</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setPinScale(0.3)}
                        className={`px-2 py-0.5 rounded-lg text-[10.5px] font-mono font-bold transition border ${
                          pinScale === 0.3 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-600 dark:text-cyan-300 font-extrabold' : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        0.3x
                      </button>
                      <button
                        onClick={() => setPinScale(0.5)}
                        className={`px-2 py-0.5 rounded-lg text-[10.5px] font-mono font-bold transition border ${
                          pinScale === 0.5 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-600 dark:text-cyan-300 font-extrabold' : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        0.5x
                      </button>
                      <button
                        onClick={() => setPinScale(1.0)}
                        className={`px-2 py-0.5 rounded-lg text-[10.5px] font-mono font-bold transition border ${
                          pinScale === 1.0 ? 'bg-cyan-500/20 border-cyan-400 text-cyan-600 dark:text-cyan-300 font-extrabold' : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        1.0x
                      </button>
                    </div>
                  </div>

                  <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

                  {/* Fit Mode */}
                  <button
                    onClick={() => setCanvasFitMode(canvasFitMode === 'contain' ? 'cover' : 'contain')}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold transition border ${
                      canvasFitMode === 'cover' ? 'bg-purple-500/20 border-purple-400 text-purple-600 dark:text-purple-300' : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title="Alihkan mode Pas (Contain) vs Penuh Canvas (Cover)"
                  >
                    {canvasFitMode === 'cover' ? 'Penuh Canvas (Cover)' : 'Fit Layout (Contain)'}
                  </button>

                </div>

              </div>

              {/* Interactive Floor Plan Canvas Frame (CYBERNETIC VIEWPORT WITH ORIENTATION CONTROLS) */}
              <div className={`relative bg-[#090B10] rounded-3xl border border-slate-800/90 overflow-hidden shadow-2xl select-none group scanline transition-all duration-300 ${
                canvasOrientation === 'portrait'
                  ? 'w-full max-w-4xl mx-auto h-[850px] sm:h-[1050px] lg:h-[1200px]'
                  : 'w-full h-[650px] sm:h-[780px] lg:h-[880px]'
              }`}>
                
                {/* Floating Canvas Quick Overlay Controls (ZOOM & RESET) */}
                <div className="absolute top-4 right-4 z-30 flex flex-col gap-2 bg-[#0F131D]/90 backdrop-blur-md p-2 rounded-2xl border border-slate-700/80 shadow-2xl text-white">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[9px] font-black uppercase text-amber-500 tracking-wider">Zoom</span>
                    <button
                      onClick={() => setZoomScale((prev) => Math.min(3.5, prev + 0.25))}
                      className="p-1.5 hover:bg-slate-800 rounded-xl transition text-slate-200"
                      title="Zoom In"
                    >
                      <ZoomIn size={16} />
                    </button>
                    <div className="text-[10px] font-mono font-black text-amber-400">
                      {Math.round(zoomScale * 100)}%
                    </div>
                    <button
                      onClick={() => setZoomScale((prev) => Math.max(0.6, prev - 0.25))}
                      className="p-1.5 hover:bg-slate-800 rounded-xl transition text-slate-200"
                      title="Zoom Out"
                    >
                      <ZoomOut size={16} />
                    </button>
                  </div>

                  <div className="border-t border-slate-800 my-0.5"></div>

                  <button
                    onClick={resetView}
                    className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition"
                    title="Reset Posisi & Zoom"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>

                {/* Edit Mode Active Banner (ONLY SHOWS WHEN EDITING) */}
                {isEditMode && (
                  <div className="absolute top-4 left-4 z-30 px-3.5 py-2 bg-amber-500 text-slate-950 font-black rounded-2xl shadow-xl border border-amber-300 text-xs flex items-center gap-2 animate-bounce glow-amber">
                    <Move size={15} /> Mode Edit Aktif: Klik denah untuk pasang pin baru atau seret pin yang ada di {currentFloor.name}.
                  </div>
                )}

                {/* Zoom & Drag Container Canvas */}
                <div
                  ref={canvasRef}
                  className={`floor-plan-container w-full h-full relative cursor-grab active:cursor-grabbing transition-transform duration-75 ${
                    isEditMode ? 'cursor-crosshair' : ''
                  }`}
                  style={{
                    transform: `scale(${zoomScale}) translate(${panPosition.x}px, ${panPosition.y}px)`,
                    transformOrigin: 'center center',
                  }}
                  onClick={handleCanvasClick}
                  onMouseDown={handleMouseDownCanvas}
                  onMouseMove={handleMouseMoveCanvas}
                  onMouseUp={handleMouseUpCanvas}
                  onMouseLeave={handleMouseUpCanvas}
                >
                  {/* Floor Plan Layer: Custom Uploaded Floor Image OR Vector Blueprint SVG */}
                  {currentFloor.imageUrl ? (
                    <img
                      src={currentFloor.imageUrl}
                      alt={currentFloor.name}
                      className={`w-full h-full pointer-events-none ${
                        canvasFitMode === 'cover' ? 'object-cover' : 'object-contain'
                      }`}
                    />
                  ) : (
                    <SampleFloorPlanSvg level={currentFloor.level} floorName={currentFloor.name} />
                  )}

                  {/* Render All Filtered Interactive Pins */}
                  {filteredPins.map((pin) => (
                    <PinMarker
                      key={pin.id}
                      pin={pin}
                      isSelected={selectedPin?.id === pin.id}
                      isEditMode={isEditMode}
                      onClick={() => setSelectedPin(pin)}
                      onDragEnd={handleDragPinEnd}
                      showLabels={showPinLabels}
                      pinScale={pinScale}
                      pinDisplayMode={pinDisplayMode}
                    />
                  ))}
                </div>

                {/* Bottom Canvas Footer Bar */}
                <div className="absolute bottom-4 left-4 right-4 z-20 p-3 bg-[#0F131D]/90 backdrop-blur-xl rounded-2xl border border-slate-800 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2 shadow-2xl">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-amber-400">📍 {currentFloor?.name || 'Denah Lantai'}</span>
                    <span>•</span>
                    <span>Terdaftar <strong>{filteredPins.length}</strong> unit pin hardware</span>
                    <span>•</span>
                    <span>Skala Pin: <strong>{(pinScale || 1.0).toFixed(1)}x</strong></span>
                  </div>

                  <div className="text-[11px] text-slate-400 font-medium">
                    Arahkan cursor ke pin untuk detail • Klik pin untuk spesifikasi lengkap
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* VIEW 2: TABLE INVENTORY VIEW */}
          {activeTab === 'table' && (
            <InventoryTableView
              pins={pins}
              floors={floors}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
              selectedFloor={currentFloorId}
              setSelectedFloor={setCurrentFloorId}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onSelectPin={(pin) => {
                setSelectedPin(pin);
              }}
              onImportData={(newPins) => {
                setPins(newPins);
              }}
            />
          )}

          {/* VIEW 3: PRINT / REPORT PDF VIEW */}
          {activeTab === 'report' && (
            <ReportPrintView
              pins={pins}
              floors={floors}
              currentFloorName={currentFloorId === 'all' ? 'Semua Lantai Gedung' : currentFloor.name}
              onBack={() => setActiveTab('map')}
            />
          )}

          {/* VIEW 4: NETWORK TOPOLOGY DYNAMIC REACT FLOW VIEW */}
          {activeTab === 'topology' && (
            <NetworkTopologyView
              pins={pins}
              floors={floors}
              onSelectPin={(pin) => setSelectedPin(pin)}
            />
          )}

        </main>

      </div>

      {/* MODAL 1: Hardware Detail Modal */}
      {selectedPin && (
        <HardwareDetailModal
          pin={selectedPin}
          floors={floors}
          onClose={() => setSelectedPin(null)}
          onUpdate={handleUpdatePin}
          onDelete={handleDeletePin}
        />
      )}

      {/* MODAL 2: Add New Hardware Pin Modal */}
      {addPinCoords && (
        <AddPinModal
          coords={addPinCoords}
          currentFloorId={currentFloorId === 'all' ? 'floor-1' : currentFloorId}
          onClose={() => setAddPinCoords(null)}
          onAddPin={handleAddPin}
        />
      )}

      {/* MODAL 3: Add New Floor Modal */}
      {isAddFloorModalOpen && (
        <AddFloorModal
          onClose={() => setIsAddFloorModalOpen(false)}
          onAddFloor={handleAddFloor}
          nextLevel={floors.length + 1}
        />
      )}

      {/* MODAL 4: Export PDF Report Modal */}
      {isExportPdfOpen && (
        <ExportPdfModal
          currentFloor={currentFloor}
          floors={floors}
          pins={pins}
          pinScale={pinScale}
          pinDisplayMode={pinDisplayMode}
          onClose={() => setIsExportPdfOpen(false)}
        />
      )}

    </div>
  );
}
