import React, { useState, useRef } from 'react';
import { HardwarePin, CATEGORY_CONFIG, PinDisplayMode } from '../types';
import { 
  Monitor, 
  Wifi, 
  Server, 
  Network, 
  Fingerprint, 
  Laptop, 
  Activity, 
  Video, 
  Printer 
} from 'lucide-react';

interface PinMarkerProps {
  pin: HardwarePin;
  isSelected: boolean;
  isEditMode: boolean;
  onClick: () => void;
  onDragEnd?: (pinId: string, newX: number, newY: number) => void;
  showLabels?: boolean;
  pinScale?: number;
  pinDisplayMode?: PinDisplayMode;
}

export const PinMarker: React.FC<PinMarkerProps> = ({
  pin,
  isSelected,
  isEditMode,
  onClick,
  onDragEnd,
  showLabels = true,
  pinScale = 1.0,
  pinDisplayMode = 'badge',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef<{ x: number; y: number } | null>(null);
  const hasMoved = useRef<boolean>(false);

  const config = CATEGORY_CONFIG[pin.category] || CATEGORY_CONFIG.pc;

  const renderIcon = () => {
    const size = 12;
    switch (pin.category) {
      case 'ap_wifi':
        return <Wifi size={size} />;
      case 'switch':
        return <Server size={size} />;
      case 'modul_lan':
        return <Network size={size} />;
      case 'mesin_absen':
        return <Fingerprint size={size} />;
      case 'desktop_wifi':
        return <Laptop size={size} />;
      case 'alat_kesehatan':
        return <Activity size={size} />;
      case 'cctv':
        return <Video size={size} />;
      case 'printer':
        return <Printer size={size} />;
      case 'pc':
      default:
        return <Monitor size={size} />;
    }
  };

  // Status pulse colors
  const statusBgColor = 
    pin.status === 'online' ? 'bg-emerald-500' :
    pin.status === 'offline' ? 'bg-red-500' : 'bg-amber-500';

  // Pointer Dragging for ultra-smooth drag in edit mode across all platforms
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isEditMode) return;
    e.stopPropagation();
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    hasMoved.current = false;
    setIsDragging(true);
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !isEditMode || !dragStartPos.current) return;
    
    const dx = Math.abs(e.clientX - dragStartPos.current.x);
    const dy = Math.abs(e.clientY - dragStartPos.current.y);
    if (dx > 3 || dy > 3) {
      hasMoved.current = true;
    }

    if (hasMoved.current && onDragEnd) {
      const parent = (e.currentTarget as HTMLElement).closest('.floor-plan-container');
      if (parent) {
        const rect = parent.getBoundingClientRect();
        const x = Math.max(1, Math.min(99, ((e.clientX - rect.left) / rect.width) * 100));
        const y = Math.max(1, Math.min(99, ((e.clientY - rect.top) / rect.height) * 100));
        onDragEnd(pin.id, parseFloat(x.toFixed(2)), parseFloat(y.toFixed(2)));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isEditMode && !isDragging) return;
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!hasMoved.current) {
        onClick();
      }
      dragStartPos.current = null;
    }
  };

  // Fallback HTML5 Drag
  const handleDragStart = (e: React.DragEvent) => {
    if (!isEditMode) return;
    setIsDragging(true);
    e.dataTransfer.setData('text/plain', pin.id);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setIsDragging(false);
    if (!isEditMode || !onDragEnd) return;
    const parent = (e.target as HTMLElement).closest('.floor-plan-container');
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const x = Math.max(1, Math.min(99, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(1, Math.min(99, ((e.clientY - rect.top) / rect.height) * 100));

    if (x > 0 && y > 0) {
      onDragEnd(pin.id, parseFloat(x.toFixed(2)), parseFloat(y.toFixed(2)));
    }
  };

  return (
    <div
      style={{ 
        left: `${pin.x}%`, 
        top: `${pin.y}%`,
        transform: `translate(-50%, -50%) scale(${pinScale * (isDragging || isSelected ? 1.25 : 1.0)})`,
      }}
      className={`absolute z-10 cursor-pointer group transition-transform duration-150 origin-center select-none ${
        isDragging ? 'opacity-90 z-50 ring-4 ring-amber-400 rounded-full shadow-2xl' : 'hover:brightness-110'
      } ${isSelected ? 'z-20' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        if (!isEditMode || !hasMoved.current) {
          onClick();
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      draggable={isEditMode}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Pulse effect indicator */}
      <span className="absolute -inset-1 rounded-full opacity-75 animate-ping" style={{ backgroundColor: config.color, animationDuration: '3s' }} />

      {/* Outer Glow Ring when selected */}
      {isSelected && (
        <span className="absolute -inset-2 rounded-full border-2 border-cyan-400 dark:border-cyan-300 animate-pulse bg-cyan-400/20" />
      )}

      {/* Main Pin Container based on pinDisplayMode */}
      {pinDisplayMode === 'dot' ? (
        <div
          className={`relative flex items-center justify-center w-5 h-5 rounded-full shadow-md border transition-all duration-200 select-none text-white ${
            isEditMode ? 'ring-2 ring-amber-400 cursor-move bg-amber-600' : ''
          }`}
          style={{
            backgroundColor: config.color,
            borderColor: isSelected ? '#38bdf8' : 'rgba(255, 255, 255, 0.6)',
          }}
          title={`${pin.code} - ${pin.name}`}
        >
          {/* Status Indicator Dot on top-right */}
          <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-slate-900 ${statusBgColor} shrink-0`} />
          <span className="text-[9px] font-black font-mono leading-none truncate max-w-[16px] text-center">{pin.code.substring(0, 3)}</span>
        </div>
      ) : pinDisplayMode === 'compact' ? (
        <div
          className={`relative flex items-center gap-1 px-1.5 py-0.5 rounded-full shadow-md border text-[10px] font-bold transition-all duration-200 select-none text-white ${
            isEditMode ? 'ring-2 ring-amber-400 cursor-move bg-amber-600' : ''
          }`}
          style={{
            backgroundColor: config.color,
            borderColor: isSelected ? '#38bdf8' : 'rgba(255, 255, 255, 0.4)',
          }}
        >
          <span className={`w-1.5 h-1.5 rounded-full border border-white ${statusBgColor} shrink-0`} />
          <span className="truncate max-w-[45px] font-mono tracking-tight">{pin.code}</span>
        </div>
      ) : (
        <div
          className={`relative flex items-center gap-1 px-2 py-1 rounded-full shadow-lg border text-xs font-bold transition-all duration-200 select-none text-white ${
            isEditMode ? 'ring-2 ring-amber-400 cursor-move bg-amber-600' : ''
          }`}
          style={{
            backgroundColor: config.color,
            borderColor: isSelected ? '#38bdf8' : 'rgba(255, 255, 255, 0.4)',
          }}
        >
          {/* Status Indicator Dot */}
          <span className={`w-2 h-2 rounded-full border border-white ${statusBgColor} shrink-0`} />

          {/* Category Icon */}
          <span className="shrink-0">{renderIcon()}</span>

          {/* Pin Code (e.g., 1, AP1, SW-01, p1, 74) */}
          <span className="truncate max-w-[60px] font-mono tracking-tight">{pin.code}</span>
        </div>
      )}

      {/* Optional Persistent Pin Label (Device Name or Room) */}
      {showLabels && !isHovered && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-0.5 pointer-events-none whitespace-nowrap bg-slate-900/85 dark:bg-slate-950/90 text-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium shadow border border-slate-700/50 backdrop-blur-sm truncate max-w-[110px]">
          {pin.code} - {(pin.room || '').split('/')[0]}
        </div>
      )}

      {/* Interactive Hover Card Tooltip */}
      {isHovered && !isDragging && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 p-2.5 bg-slate-900 text-white rounded-lg shadow-2xl border border-slate-700 text-xs z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md">
          <div className="flex items-center justify-between gap-1 mb-1 border-b border-slate-800 pb-1">
            <span className="font-bold text-slate-200 truncate">{pin.code} • {pin.name}</span>
            <span className={`px-1.5 py-0.2 rounded text-[9px] uppercase font-bold text-white ${statusBgColor}`}>
              {pin.status}
            </span>
          </div>

          <div className="space-y-0.5 text-[11px] text-slate-300">
            <p><span className="text-slate-400 font-medium">Ruangan:</span> {pin.room}</p>
            <p><span className="text-slate-400 font-medium">IP Addr:</span> <span className="font-mono text-cyan-300">{pin.ipAddress || '-'}</span></p>
            <p><span className="text-slate-400 font-medium">Model:</span> {pin.brandModel || config.label}</p>
          </div>

          <div className="mt-1.5 pt-1 border-t border-slate-800 text-[10px] text-cyan-400 font-medium flex justify-between items-center">
            <span>{isEditMode ? 'Geser pin untuk memindahkan' : 'Klik untuk detail spesifikasi'}</span>
            <span>→</span>
          </div>
        </div>
      )}
    </div>
  );
};
