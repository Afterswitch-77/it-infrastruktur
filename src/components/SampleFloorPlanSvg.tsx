import React from 'react';

interface SampleFloorPlanSvgProps {
  level?: number;
  floorName?: string;
}

export const SampleFloorPlanSvg: React.FC<SampleFloorPlanSvgProps> = ({ level = 1, floorName = 'Lantai 1' }) => {
  return (
    <svg
      viewBox="0 0 1200 1600"
      className="w-full h-full bg-[#0B0D11] text-slate-300 select-none transition-colors duration-200"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeOpacity="0.25" strokeWidth="1" />
        </pattern>
        <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#0f766e" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Background Grid */}
      <rect width="1200" height="1600" fill="url(#gridPattern)" />

      {/* Main Outer Wall Frame */}
      <rect x="120" y="100" width="960" height="1380" fill="none" stroke="#475569" strokeWidth="4" strokeOpacity="0.8" />
      <rect x="126" y="106" width="948" height="1368" fill="none" stroke="#334155" strokeWidth="1.5" strokeOpacity="0.4" />

      {/* Grid Axis Labels - Top Letters A..H */}
      {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((letter, idx) => (
        <g key={`col-${letter}`} transform={`translate(${180 + idx * 115}, 70)`}>
          <text textAnchor="middle" fontSize="18" fontWeight="700" fill="#94a3b8">{letter}</text>
          <line x1="0" y1="15" x2="0" y2="30" stroke="#475569" strokeWidth="2" />
        </g>
      ))}

      {/* Grid Axis Labels - Left Numbers 1..7 */}
      {[1, 2, 3, 4, 5, 6, 7].map((num, idx) => (
        <g key={`row-${num}`} transform={`translate(80, ${1420 - idx * 210})`}>
          <text textAnchor="middle" fontSize="18" fontWeight="700" fill="#94a3b8">{num}</text>
          <line x1="15" y1="0" x2="30" y2="0" stroke="#475569" strokeWidth="2" />
        </g>
      ))}

      {/* Header Stamp - Hospital Title & Logo */}
      <g transform="translate(820, 130)">
        <rect x="0" y="0" width="240" height="180" fill="url(#headerGrad)" stroke="#f59e0b" strokeWidth="1.5" strokeOpacity="0.5" rx="8" />
        <circle cx="120" cy="55" r="30" fill="#f59e0b" fillOpacity="0.1" stroke="#f59e0b" strokeWidth="2" />
        <text x="120" y="62" textAnchor="middle" fontSize="24" fontWeight="900" fill="#f59e0b">H</text>
        <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="800" fill="#f8fafc" letterSpacing="1">HERMINA</text>
        <text x="120" y="118" textAnchor="middle" fontSize="11" fontWeight="600" fill="#94a3b8">KENDARI</text>
        <line x1="20" y1="130" x2="220" y2="130" stroke="#334155" strokeWidth="1" />
        <text x="120" y="152" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f59e0b">{floorName.toUpperCase()}</text>
        <text x="120" y="168" textAnchor="middle" fontSize="10" fill="#64748b">SKALA 1 : 200</text>
      </g>

      {/* Dynamic Room Content based on Level */}
      {level === 1 && (
        <>
          {/* LANTAI 1 ARCHITECTURE */}
          <g>
            <rect x="140" y="800" width="240" height="280" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="200" y="860" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e2e8f0">R. CT SCAN</text>
            <text x="320" y="860" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e2e8f0">R. OPERATOR</text>
            <text x="260" y="990" textAnchor="middle" fontSize="14" fontWeight="800" fill="#38bdf8">R. RADIOLOGI</text>
          </g>
          <g>
            <rect x="140" y="580" width="240" height="200" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="260" y="680" textAnchor="middle" fontSize="14" fontWeight="800" fill="#f59e0b">KASIR RAWAT JALAN</text>
          </g>
          <g>
            <rect x="140" y="320" width="240" height="240" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="260" y="440" textAnchor="middle" fontSize="15" fontWeight="800" fill="#38bdf8">POLI REGULER</text>
          </g>
          <g>
            <rect x="140" y="140" width="340" height="160" fill="#1e293b" fillOpacity="0.5" stroke="#475569" strokeWidth="2" />
            <text x="260" y="220" textAnchor="middle" fontSize="15" fontWeight="800" fill="#2dd4bf">R. LABORATORIUM</text>
          </g>
          <g>
            <rect x="500" y="140" width="200" height="160" fill="#3b82f6" fillOpacity="0.1" stroke="#3b82f6" strokeWidth="2" />
            <text x="600" y="220" textAnchor="middle" fontSize="14" fontWeight="800" fill="#60a5fa">R. PANEL SERVER 1</text>
          </g>
          <g>
            <rect x="400" y="880" width="280" height="200" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="540" y="980" textAnchor="middle" fontSize="15" fontWeight="800" fill="#2dd4bf">R. FARMASI DEPO</text>
          </g>
          <g>
            <rect x="700" y="880" width="220" height="280" fill="#ef4444" fillOpacity="0.1" stroke="#ef4444" strokeWidth="2.5" />
            <text x="810" y="960" textAnchor="middle" fontSize="18" fontWeight="900" fill="#f87171">R. IGD EMERGENCY</text>
          </g>
          <g>
            <rect x="360" y="1120" width="320" height="220" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="520" y="1230" textAnchor="middle" fontSize="16" fontWeight="900" fill="#f59e0b">LOBBY UTAMA & ABSENSI</text>
          </g>
        </>
      )}

      {level === 2 && (
        <>
          {/* LANTAI 2 ARCHITECTURE */}
          <g>
            <rect x="140" y="140" width="400" height="400" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="340" y="340" textAnchor="middle" fontSize="16" fontWeight="800" fill="#38bdf8">RAWAT INAP VIP (ROOM 201 - 212)</text>
          </g>
          <g>
            <rect x="580" y="140" width="340" height="400" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="750" y="340" textAnchor="middle" fontSize="16" fontWeight="800" fill="#f59e0b">POLI SPESIALIS JANTUNG & DALAM</text>
          </g>
          <g>
            <rect x="140" y="600" width="780" height="300" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="530" y="750" textAnchor="middle" fontSize="18" fontWeight="900" fill="#2dd4bf">NURSE STATION LANTAI 2 & POLIKLINIK</text>
          </g>
          <g>
            <rect x="140" y="940" width="780" height="400" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="530" y="1140" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e2e8f0">RAWAT INAP KELAS 1 & KELAS 2</text>
          </g>
        </>
      )}

      {level === 3 && (
        <>
          {/* LANTAI 3 ARCHITECTURE */}
          <g>
            <rect x="140" y="140" width="450" height="500" fill="#ef4444" fillOpacity="0.08" stroke="#ef4444" strokeWidth="2" />
            <text x="365" y="380" textAnchor="middle" fontSize="18" fontWeight="900" fill="#f87171">RUANG OPERASI (OK 1, OK 2, OK 3, OK 4)</text>
          </g>
          <g>
            <rect x="620" y="140" width="300" height="500" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="770" y="380" textAnchor="middle" fontSize="16" fontWeight="800" fill="#f59e0b">RUANG BERSALIN (VK)</text>
          </g>
          <g>
            <rect x="140" y="680" width="780" height="660" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="530" y="1000" textAnchor="middle" fontSize="18" fontWeight="900" fill="#38bdf8">RUANG ICU, HCU & NICU / PICU</text>
          </g>
        </>
      )}

      {level === 4 && (
        <>
          {/* LANTAI 4 ARCHITECTURE */}
          <g>
            <rect x="140" y="140" width="350" height="400" fill="#3b82f6" fillOpacity="0.1" stroke="#3b82f6" strokeWidth="2.5" />
            <text x="315" y="330" textAnchor="middle" fontSize="18" fontWeight="900" fill="#60a5fa">DATA CENTER & SERVER CENTRAL</text>
          </g>
          <g>
            <rect x="520" y="140" width="400" height="400" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="720" y="330" textAnchor="middle" fontSize="16" fontWeight="800" fill="#f59e0b">KANTOR DIREKSI & DIREKTUR RS</text>
          </g>
          <g>
            <rect x="140" y="580" width="780" height="760" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="530" y="960" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e2e8f0">DIVISI IT, HRD, KEUANGAN & SIMRS OFFICE</text>
          </g>
        </>
      )}

      {level >= 5 && (
        <>
          {/* LANTAI 5 ARCHITECTURE */}
          <g>
            <rect x="140" y="140" width="780" height="600" fill="#1e293b" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
            <text x="530" y="440" textAnchor="middle" fontSize="20" fontWeight="900" fill="#f59e0b">AUDITORIUM & RUANG SERBAGUNA</text>
          </g>
          <g>
            <rect x="140" y="780" width="400" height="560" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="340" y="1060" textAnchor="middle" fontSize="16" fontWeight="800" fill="#38bdf8">RUANG GENSET & UTILITY POWER</text>
          </g>
          <g>
            <rect x="560" y="780" width="360" height="560" fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
            <text x="740" y="1060" textAnchor="middle" fontSize="16" fontWeight="800" fill="#2dd4bf">HELIPAD ACCESS & ROOFTOP FACILITIES</text>
          </g>
        </>
      )}

      {/* Walking Corridors */}
      <path d="M 390 140 L 390 1320 M 590 320 L 590 860 M 390 700 L 920 700" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="6 6" strokeOpacity="0.4" />
      <text x="480" y="705" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b" letterSpacing="2">KORIDOR SIMETRIS {floorName.toUpperCase()}</text>
    </svg>
  );
};
