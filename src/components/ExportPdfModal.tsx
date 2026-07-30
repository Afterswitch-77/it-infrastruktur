import React, { useState, useRef } from 'react';
import { HardwarePin, FloorItem, CATEGORY_CONFIG, HardwareCategory, PinDisplayMode } from '../types';
import { HerminaLogo } from './HerminaLogo';
import { X, Download, Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface ExportPdfModalProps {
  currentFloor: FloorItem;
  floors: FloorItem[];
  pins: HardwarePin[];
  pinScale?: number;
  pinDisplayMode?: PinDisplayMode;
  onClose: () => void;
}

export const ExportPdfModal: React.FC<ExportPdfModalProps> = ({
  currentFloor,
  floors,
  pins,
  pinScale = 0.8,
  pinDisplayMode = 'badge',
  onClose,
}) => {
  const [selectedFloorId, setSelectedFloorId] = useState<string>(currentFloor.id);
  const [pdfOrientation, setPdfOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [activePinScale, setActivePinScale] = useState<number>(pinScale);
  const [activePinMode, setActivePinMode] = useState<PinDisplayMode>(pinDisplayMode);

  const [hospitalName] = useState('RSU HERMINA KENDARI');
  const [hospitalSub] = useState('UNIT SIMRS (SISTEM INFORMASI MANAJEMEN RS)');
  const [itSupportName, setItSupportName] = useState('Chadek Windy Septyawan');
  const [itSupportNip, setItSupportNip] = useState('Staff IT Support');
  const [kaSimrsName, setKaSimrsName] = useState('Andi Prawirawan, S.Kom');
  const [kaSimrsNip, setKaSimrsNip] = useState('Kepala Unit SIMRS');
  const [direkturName, setDirekturName] = useState('dr. Yulita Basir, MARS');
  const [direkturTitle, setDirekturTitle] = useState('Direktur RSU Hermina Kendari');
  
  const [isExporting, setIsExporting] = useState(false);
  const page1Ref = useRef<HTMLDivElement>(null);
  const page2Ref = useRef<HTMLDivElement>(null);

  // Active floor object
  const activeFloor = floors.find((f) => f.id === selectedFloorId) || currentFloor;

  // Filter pins for the selected floor
  const floorPins = pins.filter((p) => (p.floorId || 'floor-1') === activeFloor.id);

  // Compute category counts for this floor
  const categoryCounts = (Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).reduce((acc, cat) => {
    acc[cat] = floorPins.filter((p) => p.category === cat).length;
    return acc;
  }, {} as Record<HardwareCategory, number>);

  const onlineCount = floorPins.filter((p) => p.status === 'online').length;
  const offlineCount = floorPins.filter((p) => p.status === 'offline').length;
  const maintenanceCount = floorPins.filter((p) => p.status === 'maintenance').length;

  // Helper to fix oklch colors for html2canvas
  const sanitizeOklchForCanvas = (clonedDoc: Document, clonedEl: HTMLElement) => {
    const canvas = clonedDoc.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const convertColor = (colorStr: string): string => {
      if (!colorStr || !colorStr.includes('oklch')) return colorStr;
      if (!ctx) return '#1e293b';
      try {
        ctx.fillStyle = '#000000';
        ctx.fillStyle = colorStr;
        const res = ctx.fillStyle;
        return res.includes('oklch') ? '#1e293b' : res;
      } catch {
        return '#1e293b';
      }
    };

    // 1. Sanitize style tags
    const styleTags = clonedDoc.querySelectorAll('style');
    styleTags.forEach((styleTag) => {
      if (styleTag.textContent && styleTag.textContent.includes('oklch')) {
        styleTag.textContent = styleTag.textContent.replace(/oklch\([^)]+\)/g, (match) => convertColor(match));
      }
    });

    // 2. Sanitize inline elements
    const allNodes = [clonedEl, ...Array.from(clonedEl.querySelectorAll('*'))];
    allNodes.forEach((node) => {
      const el = node as HTMLElement;
      if (el.getAttribute && el.getAttribute('style')) {
        const styleAttr = el.getAttribute('style') || '';
        if (styleAttr.includes('oklch')) {
          const cleanedAttr = styleAttr.replace(/oklch\([^)]+\)/g, (match) => convertColor(match));
          el.setAttribute('style', cleanedAttr);
        }
      }

      try {
        const computed = window.getComputedStyle(el);
        ['color', 'backgroundColor', 'borderColor', 'outlineColor', 'fill', 'stroke'].forEach((prop) => {
          const val = computed.getPropertyValue(prop);
          if (val && val.includes('oklch')) {
            const converted = convertColor(val);
            el.style.setProperty(prop, converted, 'important');
          }
        });
      } catch {
        // ignore
      }
    });
  };

  // Generate and download 2-Page A4 PDF (Portrait or Landscape)
  const handleDownloadPdf = async () => {
    if (!page1Ref.current) return;
    setIsExporting(true);

    try {
      const isPortrait = pdfOrientation === 'portrait';
      const pdf = new jsPDF({
        orientation: pdfOrientation,
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = isPortrait ? 210 : 297;
      const pdfHeight = isPortrait ? 297 : 210;

      // PAGE 1 CAPTURE
      const canvas1 = await html2canvas(page1Ref.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc, clonedEl) => {
          sanitizeOklchForCanvas(clonedDoc, clonedEl);
        },
      });
      const imgData1 = canvas1.toDataURL('image/jpeg', 0.95);
      pdf.addImage(imgData1, 'JPEG', 0, 0, pdfWidth, pdfHeight);

      // PAGE 2 CAPTURE
      if (page2Ref.current) {
        pdf.addPage('a4', pdfOrientation);
        const canvas2 = await html2canvas(page2Ref.current, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          onclone: (clonedDoc, clonedEl) => {
            sanitizeOklchForCanvas(clonedDoc, clonedEl);
          },
        });
        const imgData2 = canvas2.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData2, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save(`Denah_RSU_Hermina_Kendari_${activeFloor.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF', err);
      window.print();
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-6xl text-white shadow-2xl flex flex-col max-h-[95vh]">
        
        {/* Modal Top Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/90 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <HerminaLogo className="w-9 h-9" showText={false} />
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                Export PDF Denah & Rekap Hardware RSU Hermina Kendari
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono border border-cyan-500/30">
                  2 Halaman A4 Landscape
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Halaman 1: Denah Layout Full A4 + Keterangan + TTD • Halaman 2: Daftar Perangkat + TTD
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition border border-slate-700"
            >
              <Printer size={15} /> Print
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-black flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
            >
              <Download size={16} />
              {isExporting ? 'Proses PDF...' : 'Download PDF (2 Halaman)'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Controls Bar */}
        <div className="p-4 overflow-y-auto space-y-5 flex-1">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-2.5 p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs">
            
            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Lantai Denah:</label>
              <select
                value={selectedFloorId}
                onChange={(e) => setSelectedFloorId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold text-xs focus:ring-2 focus:ring-cyan-500"
              >
                {floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({pins.filter((p) => (p.floorId || 'floor-1') === f.id).length} pin)
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Orientasi PDF:</label>
              <select
                value={pdfOrientation}
                onChange={(e) => setPdfOrientation(e.target.value as 'portrait' | 'landscape')}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-emerald-500/60 text-emerald-400 font-extrabold text-xs focus:ring-2 focus:ring-emerald-500"
              >
                <option value="portrait">📱 Potret (210x297mm - Denah Besar)</option>
                <option value="landscape">🖥️ Landscape (297x210mm)</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Model Pin Export:</label>
              <select
                value={activePinMode}
                onChange={(e) => setActivePinMode(e.target.value as PinDisplayMode)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 font-bold text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value="badge">Lengkap (Badge)</option>
                <option value="compact">Ringkas (Kode)</option>
                <option value="dot">Dot Micro (Titik)</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Ukuran Pin Map:</label>
              <select
                value={activePinScale}
                onChange={(e) => setActivePinScale(parseFloat(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-400 font-bold font-mono text-xs focus:ring-2 focus:ring-cyan-500"
              >
                <option value={0.3}>0.3x (Micro)</option>
                <option value={0.5}>0.5x (Kecil)</option>
                <option value={0.8}>0.8x (Standar)</option>
                <option value={1.0}>1.0x (Besar)</option>
                <option value={1.3}>1.3x (Extra)</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Nama IT Support:</label>
              <input
                type="text"
                value={itSupportName}
                onChange={(e) => setItSupportName(e.target.value)}
                className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Nama Ka SIMRS:</label>
              <input
                type="text"
                value={kaSimrsName}
                onChange={(e) => setKaSimrsName(e.target.value)}
                className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-slate-400 mb-1">Nama Direktur:</label>
              <input
                type="text"
                value={direkturName}
                onChange={(e) => setDirekturName(e.target.value)}
                className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
              />
            </div>

          </div>

          {/* PREVIEW CONTAINER FOR 2 A4 LANDSCAPE PAGES */}
          <div className="space-y-8 overflow-x-auto p-2 bg-slate-950/70 rounded-2xl border border-slate-800">
            
            {/* ======================================================== */}
            {/* PAGE 1: DENAH LAYOUT FULL PAGE A4 + KETERANGAN + TTD */}
            {/* ======================================================== */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-cyan-400 mb-1.5 self-start px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
                📄 HALAMAN 1: DENAH LAYOUT FULL A4 ({pdfOrientation === 'portrait' ? 'POTRET' : 'LANDSCAPE'}) + REKAP HARDWARE & TTD
              </span>

              <div
                ref={page1Ref}
                className="bg-white text-slate-900 p-5 mx-auto shadow-2xl rounded-sm font-sans flex flex-col justify-between shrink-0 box-border overflow-hidden"
                style={{
                  width: pdfOrientation === 'portrait' ? '210mm' : '297mm',
                  height: pdfOrientation === 'portrait' ? '297mm' : '210mm',
                }}
              >
                {/* 1. KOP SURAT RSU HERMINA KENDARI */}
                <div className="border-b-2 border-emerald-800 pb-2 mb-2 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <HerminaLogo className="w-11 h-11" showText={false} />
                    <div>
                      <h1 className="text-lg font-black uppercase tracking-wider text-emerald-800 leading-tight">
                        {hospitalName}
                      </h1>
                      <p className="text-[10.5px] font-bold text-slate-800 tracking-wide uppercase">
                        {hospitalSub}
                      </p>
                      <p className="text-[9px] text-slate-500 font-medium">
                        Jl. Hermina No. 1 Kendari, Sulawesi Tenggara • Email: simrs@herminahospitals.com
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="px-3 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-900 font-mono font-black text-xs inline-block mb-0.5">
                      {activeFloor.name.toUpperCase()}
                    </div>
                    <p className="text-[10px] font-black text-slate-800">DENAH LOKASI PERANGKAT IT</p>
                    <p className="text-[9px] text-slate-500 font-mono">
                      Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                {/* 2. BODY CONTENT: PORTRAIT STACKED VS LANDSCAPE SIDE-BY-SIDE */}
                {pdfOrientation === 'portrait' ? (
                  /* ================= PORTRAIT LAYOUT (DENAH IMAGE SANGAT BESAR ~185mm HEIGHT) ================= */
                  <div className="flex flex-col flex-1 min-h-0 justify-between space-y-2 mb-1">
                    
                    {/* DENAH IMAGE FRAME FULL PORTRAIT WIDTH & MAXIMUM HEIGHT */}
                    <div className="border-2 border-slate-800 rounded-xl overflow-hidden bg-slate-950 relative shadow-sm flex items-center justify-center flex-1 w-full min-h-0">
                      {activeFloor.imageUrl ? (
                        <img
                          src={activeFloor.imageUrl}
                          alt={activeFloor.name}
                          className="w-full h-full object-contain opacity-95 max-h-[185mm]"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[170mm] flex flex-col items-center justify-center text-slate-400 bg-slate-900/90 text-xs font-mono font-bold">
                          <span>Layout Vector Denah {activeFloor.name}</span>
                          <span className="text-[10px] text-slate-500 font-normal">RSU Hermina Kendari</span>
                        </div>
                      )}

                      {/* Hardware Pins Overlay */}
                      {floorPins.map((pin) => {
                        const cfg = CATEGORY_CONFIG[pin.category] || CATEGORY_CONFIG.pc;
                        return (
                          <div
                            key={pin.id}
                            className="absolute shrink-0 select-none pointer-events-none"
                            style={{
                              left: `${pin.x}%`,
                              top: `${pin.y}%`,
                              transform: `translate(-50%, -50%) scale(${activePinScale})`,
                              transformOrigin: 'center center',
                            }}
                          >
                            {activePinMode === 'dot' ? (
                              <div
                                className="w-3.5 h-3.5 rounded-full border border-white shadow-md flex items-center justify-center text-[7px] font-mono font-black text-white"
                                style={{ backgroundColor: cfg.color }}
                              >
                                <span className="scale-75">{pin.code.substring(0, 2)}</span>
                              </div>
                            ) : activePinMode === 'compact' ? (
                              <div
                                className="px-1.5 py-0.5 rounded-full text-[8.5px] font-mono font-black text-white shadow-md border border-white/90 flex items-center gap-1"
                                style={{ backgroundColor: cfg.color }}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pin.status === 'online' ? 'bg-emerald-300' : 'bg-red-300'}`} />
                                <span>{pin.code}</span>
                              </div>
                            ) : (
                              <div
                                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8.5px] font-mono font-black text-white shadow-md border border-white/90 shrink-0"
                                style={{ backgroundColor: cfg.color }}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pin.status === 'online' ? 'bg-emerald-300 animate-pulse' : 'bg-red-300'}`} />
                                <span>{pin.code}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <div className="absolute bottom-1.5 left-2 bg-slate-900/90 text-white px-2 py-0.5 rounded text-[9px] font-bold backdrop-blur border border-slate-700/60 flex items-center gap-2">
                        <span>Denah: {activeFloor.name}</span>
                        <span>•</span>
                        <span>{floorPins.length} Pin Terpasang</span>
                      </div>
                    </div>

                    {/* REKAP PERANGKAT HORIZONTAL GRID (PORTRAIT MODE) */}
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-200 shrink-0">
                      <div className="pb-1 mb-1 border-b border-slate-300 flex justify-between items-center text-[10px] font-black uppercase text-slate-800">
                        <span>REKAP PERANGKAT TERPASANG ({activeFloor.name.toUpperCase()})</span>
                        <div className="flex gap-2">
                          <span className="text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded font-mono">Online: {onlineCount}</span>
                          <span className="text-red-800 bg-red-100 px-1.5 py-0.2 rounded font-mono">Offline: {offlineCount + maintenanceCount}</span>
                          <span className="text-slate-900 bg-slate-200 px-1.5 py-0.2 rounded font-mono">Total: {floorPins.length} Unit</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-1 text-[9px]">
                        {(Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).map((catKey) => {
                          const cfg = CATEGORY_CONFIG[catKey];
                          const count = categoryCounts[catKey] || 0;
                          return (
                            <div
                              key={catKey}
                              className="flex items-center justify-between px-1.5 py-0.5 rounded border"
                              style={{
                                backgroundColor: count > 0 ? `${cfg.color}15` : '#ffffff',
                                borderColor: count > 0 ? `${cfg.color}50` : '#e2e8f0',
                              }}
                            >
                              <div className="flex items-center gap-1 min-w-0">
                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
                                <span className="text-slate-800 font-semibold truncate">{cfg.label}</span>
                              </div>
                              <span className="font-mono font-black text-slate-900 text-[9.5px] ml-1">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                ) : (
                  /* ================= LANDSCAPE LAYOUT (SIDE BY SIDE) ================= */
                  <div className="grid grid-cols-12 gap-3 items-stretch flex-1 min-h-0 mb-2">
                    
                    {/* LEFT: DENAH LAYOUT GAMBAR */}
                    <div className="col-span-8 md:col-span-9 border-2 border-slate-800 rounded-xl overflow-hidden bg-slate-950 relative shadow-sm flex items-center justify-center h-full">
                      {activeFloor.imageUrl ? (
                        <img
                          src={activeFloor.imageUrl}
                          alt={activeFloor.name}
                          className="w-full h-full object-contain opacity-95 max-h-[136mm]"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-900/90 text-xs font-mono font-bold">
                          <span>Layout Vector Denah {activeFloor.name}</span>
                          <span className="text-[10px] text-slate-500 font-normal">RSU Hermina Kendari</span>
                        </div>
                      )}

                      {/* Hardware Pins Overlay */}
                      {floorPins.map((pin) => {
                        const cfg = CATEGORY_CONFIG[pin.category] || CATEGORY_CONFIG.pc;
                        return (
                          <div
                            key={pin.id}
                            className="absolute shrink-0 select-none pointer-events-none"
                            style={{
                              left: `${pin.x}%`,
                              top: `${pin.y}%`,
                              transform: `translate(-50%, -50%) scale(${activePinScale})`,
                              transformOrigin: 'center center',
                            }}
                          >
                            {activePinMode === 'dot' ? (
                              <div
                                className="w-3.5 h-3.5 rounded-full border border-white shadow-md flex items-center justify-center text-[7px] font-mono font-black text-white"
                                style={{ backgroundColor: cfg.color }}
                              >
                                <span className="scale-75">{pin.code.substring(0, 2)}</span>
                              </div>
                            ) : activePinMode === 'compact' ? (
                              <div
                                className="px-1.5 py-0.5 rounded-full text-[8.5px] font-mono font-black text-white shadow-md border border-white/90 flex items-center gap-1"
                                style={{ backgroundColor: cfg.color }}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pin.status === 'online' ? 'bg-emerald-300' : 'bg-red-300'}`} />
                                <span>{pin.code}</span>
                              </div>
                            ) : (
                              <div
                                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8.5px] font-mono font-black text-white shadow-md border border-white/90 shrink-0"
                                style={{ backgroundColor: cfg.color }}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pin.status === 'online' ? 'bg-emerald-300 animate-pulse' : 'bg-red-300'}`} />
                                <span>{pin.code}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <div className="absolute bottom-1.5 left-2 bg-slate-900/90 text-white px-2 py-0.5 rounded text-[9px] font-bold backdrop-blur border border-slate-700/60 flex items-center gap-2">
                        <span>Denah: {activeFloor.name}</span>
                        <span>•</span>
                        <span>{floorPins.length} Pin ({activePinMode} • {activePinScale}x)</span>
                      </div>
                    </div>

                    {/* RIGHT: KETERANGAN JUMLAH SETIAP HARDWARE */}
                    <div className="col-span-4 md:col-span-3 flex flex-col justify-between h-full bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div className="space-y-1.5">
                        <div className="pb-1 border-b-2 border-emerald-700 flex justify-between items-center">
                          <span className="text-[11px] font-black uppercase text-slate-800 tracking-wider">REKAP PERANGKAT</span>
                          <span className="text-emerald-800 font-mono text-xs font-black bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">
                            {floorPins.length} Unit
                          </span>
                        </div>

                        <div className="space-y-1">
                          {(Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).map((catKey) => {
                            const cfg = CATEGORY_CONFIG[catKey];
                            const count = categoryCounts[catKey] || 0;
                            return (
                              <div
                                key={catKey}
                                className="flex items-center justify-between px-2 py-0.5 rounded border text-[10px] font-semibold"
                                style={{
                                  backgroundColor: count > 0 ? `${cfg.color}15` : '#ffffff',
                                  borderColor: count > 0 ? `${cfg.color}50` : '#e2e8f0',
                                }}
                              >
                                <div className="flex items-center gap-1 min-w-0">
                                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
                                  <span className="text-slate-800 text-[9.5px] truncate">{cfg.label}</span>
                                </div>
                                <span className="font-mono font-black text-slate-900 text-[10.5px] shrink-0">
                                  {count} <span className="text-[8px] font-normal text-slate-500">unit</span>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-1 pt-1.5 border-t border-slate-200 grid grid-cols-2 gap-1 text-center">
                        <div className="p-1 bg-emerald-100/90 rounded border border-emerald-300">
                          <span className="text-[8px] font-bold uppercase text-emerald-800 block">ONLINE</span>
                          <span className="text-[11px] font-black text-emerald-900 font-mono">{onlineCount} Unit</span>
                        </div>
                        <div className="p-1 bg-red-100/90 rounded border border-red-300">
                          <span className="text-[8px] font-bold uppercase text-red-800 block">OFFLINE / MAINT</span>
                          <span className="text-[11px] font-black text-red-900 font-mono">{offlineCount + maintenanceCount} Unit</span>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* 3. PEJABAT TANDA TANGAN (TTD IT SUPPORT, KEPALA SIMRS, DIREKTUR RS) */}
                <div className="pt-1.5 border-t-2 border-slate-800 shrink-0">
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    
                    {/* TTD 1: IT Support */}
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] text-slate-500">Petugas Pembuat,</p>
                      <p className="font-black text-slate-900 text-[10px] mb-6">STAFF IT SUPPORT</p>
                      <div className="w-32 border-b border-slate-900 mb-0.5" />
                      <p className="font-bold text-slate-900 text-[10px]">{itSupportName}</p>
                      <p className="text-[8.5px] text-slate-500">{itSupportNip}</p>
                    </div>

                    {/* TTD 2: Kepala SIMRS */}
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] text-slate-500">Diverifikasi Oleh,</p>
                      <p className="font-black text-slate-900 text-[10px] mb-6">KEPALA UNIT SIMRS</p>
                      <div className="w-32 border-b border-slate-900 mb-0.5" />
                      <p className="font-bold text-slate-900 text-[10px]">{kaSimrsName}</p>
                      <p className="text-[8.5px] text-slate-500">{kaSimrsNip}</p>
                    </div>

                    {/* TTD 3: Direktur RS */}
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] text-slate-500">Disetujui Oleh,</p>
                      <p className="font-black text-slate-900 text-[10px] mb-6">DIREKTUR RUMAH SAKIT</p>
                      <div className="w-32 border-b border-slate-900 mb-0.5" />
                      <p className="font-bold text-slate-900 text-[10px]">{direkturName}</p>
                      <p className="text-[8.5px] text-slate-500">{direkturTitle}</p>
                    </div>

                  </div>
                </div>

              </div>
            </div>

            {/* ======================================================== */}
            {/* PAGE 2: DAFTAR LENGKAP HARDWARE + TANDA TANGAN PEJABAT   */}
            {/* ======================================================== */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-cyan-400 mb-1.5 self-start px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
                📋 HALAMAN 2: DAFTAR LENGKAP HARDWARE ({pdfOrientation === 'portrait' ? 'POTRET' : 'LANDSCAPE'}) - DENAH {activeFloor.name.toUpperCase()}
              </span>

              <div
                ref={page2Ref}
                className="bg-white text-slate-900 p-5 mx-auto shadow-2xl rounded-sm font-sans flex flex-col justify-between shrink-0 box-border overflow-hidden"
                style={{
                  width: pdfOrientation === 'portrait' ? '210mm' : '297mm',
                  height: pdfOrientation === 'portrait' ? '297mm' : '210mm',
                }}
              >
                {/* KOP SURAT HALAMAN 2 */}
                <div>
                  <div className="border-b-2 border-emerald-800 pb-2 mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <HerminaLogo className="w-11 h-11" showText={false} />
                      <div>
                        <h1 className="text-lg font-black uppercase tracking-wider text-emerald-800 leading-tight">
                          {hospitalName}
                        </h1>
                        <p className="text-[10px] font-bold text-slate-800 tracking-wide uppercase">
                          {hospitalSub}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-black text-slate-900 uppercase">
                        LAMPIRAN DAFTAR HARDWARE TERDAFTAR
                      </p>
                      <p className="text-[10px] text-emerald-800 font-bold font-mono">
                        DENAH: {activeFloor.name.toUpperCase()} • TOTAL {floorPins.length} UNIT
                      </p>
                    </div>
                  </div>

                  {/* TABLE OF ALL HARDWARE ON THIS FLOOR */}
                  <div className="border-2 border-slate-800 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-[9.5px] border-collapse">
                      <thead>
                        <tr className="bg-emerald-800 text-white font-bold uppercase tracking-wider">
                          <th className="p-1.5 border-r border-emerald-700 w-10 text-center">No</th>
                          <th className="p-1.5 border-r border-emerald-700 w-16">Kode Pin</th>
                          <th className="p-1.5 border-r border-emerald-700">Nama Perangkat / Device</th>
                          <th className="p-1.5 border-r border-emerald-700">Kategori Perangkat</th>
                          <th className="p-1.5 border-r border-emerald-700">Lokasi Ruangan</th>
                          <th className="p-1.5 border-r border-emerald-700">IP Address</th>
                          <th className="p-1.5 border-r border-emerald-700">MAC Address / Model</th>
                          <th className="p-1.5 text-center w-16">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {floorPins.length > 0 ? (
                          floorPins.map((p, idx) => (
                            <tr
                              key={p.id}
                              className={`border-b border-slate-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}
                            >
                              <td className="p-1 border-r border-slate-200 text-center font-mono font-bold text-slate-600">
                                {idx + 1}
                              </td>
                              <td className="p-1 border-r border-slate-200 font-mono font-black text-slate-900 bg-slate-100/80">
                                {p.code}
                              </td>
                              <td className="p-1 border-r border-slate-200 font-bold text-slate-800">
                                {p.name}
                              </td>
                              <td className="p-1 border-r border-slate-200 font-semibold text-slate-700">
                                {CATEGORY_CONFIG[p.category]?.label || p.category}
                              </td>
                              <td className="p-1 border-r border-slate-200 font-medium text-slate-800">
                                {p.room}
                              </td>
                              <td className="p-1 border-r border-slate-200 font-mono text-cyan-900 font-bold">
                                {p.ipAddress || '-'}
                              </td>
                              <td className="p-1 border-r border-slate-200 font-mono text-slate-600 text-[9px]">
                                {p.macAddress || p.specifications?.substring(0, 24) || '-'}
                              </td>
                              <td className="p-1 text-center font-bold uppercase text-[8.5px]">
                                <span
                                  className={`px-1 py-0.2 rounded ${
                                    p.status === 'online'
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                      : p.status === 'offline'
                                      ? 'bg-red-100 text-red-800 border border-red-300'
                                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                                  }`}
                                >
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="p-4 text-center text-slate-500 font-italic">
                              Belum ada hardware pin yang terpasang pada {activeFloor.name}.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* PAGE 2 PEJABAT TANDA TANGAN (TTD OFFICIAL HALAMAN 2) */}
                <div className="pt-2 border-t-2 border-slate-800">
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    
                    {/* TTD 1: IT Support */}
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] text-slate-500">Petugas Pembuat,</p>
                      <p className="font-black text-slate-900 text-[10px] mb-6">STAFF IT SUPPORT</p>
                      <div className="w-32 border-b border-slate-900 mb-0.5" />
                      <p className="font-bold text-slate-900 text-[10px]">{itSupportName}</p>
                      <p className="text-[8.5px] text-slate-500">{itSupportNip}</p>
                    </div>

                    {/* TTD 2: Kepala SIMRS */}
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] text-slate-500">Diverifikasi Oleh,</p>
                      <p className="font-black text-slate-900 text-[10px] mb-6">KEPALA UNIT SIMRS</p>
                      <div className="w-32 border-b border-slate-900 mb-0.5" />
                      <p className="font-bold text-slate-900 text-[10px]">{kaSimrsName}</p>
                      <p className="text-[8.5px] text-slate-500">{kaSimrsNip}</p>
                    </div>

                    {/* TTD 3: Direktur RS */}
                    <div className="flex flex-col items-center">
                      <p className="text-[9px] text-slate-500">Disetujui Oleh,</p>
                      <p className="font-black text-slate-900 text-[10px] mb-6">DIREKTUR RUMAH SAKIT</p>
                      <div className="w-32 border-b border-slate-900 mb-0.5" />
                      <p className="font-bold text-slate-900 text-[10px]">{direkturName}</p>
                      <p className="text-[8.5px] text-slate-500">{direkturTitle}</p>
                    </div>

                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/90 rounded-b-2xl text-xs text-slate-400">
          <span>
            Halaman 1: Denah Layout Full + Rekap + TTD • Halaman 2: Tabel Perangkat + TTD Lengkap.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition"
            >
              Tutup
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-black flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition cursor-pointer"
            >
              <Download size={15} /> {isExporting ? 'Proses PDF...' : 'Export PDF (2 Halaman)'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
