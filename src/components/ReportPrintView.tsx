import React from 'react';
import { HardwarePin, FloorItem, CATEGORY_CONFIG, HardwareCategory } from '../types';
import { HerminaLogo } from './HerminaLogo';
import { Printer, ArrowLeft } from 'lucide-react';

interface ReportPrintViewProps {
  pins: HardwarePin[];
  floors?: FloorItem[];
  currentFloorName?: string;
  onBack: () => void;
}

export const ReportPrintView: React.FC<ReportPrintViewProps> = ({ 
  pins, 
  floors = [], 
  currentFloorName = 'Semua Lantai', 
  onBack 
}) => {
  // Compute counts per category
  const categoryCounts = (Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).reduce((acc, cat) => {
    acc[cat] = pins.filter((p) => p.category === cat).length;
    return acc;
  }, {} as Record<HardwareCategory, number>);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 sm:p-6 bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200">
      {/* Top Controls Bar (Hidden during actual print) */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 print:hidden">
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-2 transition"
        >
          <ArrowLeft size={16} /> Kembali ke Denah
        </button>

        <button
          onClick={handlePrint}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-2 shadow-lg transition"
        >
          <Printer size={16} /> Cetak Laporan PDF / Print
        </button>
      </div>

      {/* Printable Report Document Body */}
      <div className="p-8 space-y-6 border border-slate-300 rounded-lg bg-white font-sans">
        
        {/* Document Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
          <div className="flex items-center gap-4">
            <HerminaLogo className="w-14 h-14" showText={false} />
            <div>
              <h1 className="text-xl font-black uppercase tracking-wide text-slate-900">RSU HERMINA KENDARI</h1>
              <p className="text-xs text-slate-600 font-medium">Jl. Hermina No. 1 Kendari, Sulawesi Tenggara • Email: simrs@herminahospitals.com</p>
              <p className="text-xs font-bold text-emerald-800">UNIT SIMRS (SISTEM INFORMASI MANAJEMEN RS)</p>
            </div>
          </div>

          <div className="text-right">
            <h2 className="text-sm font-bold uppercase text-slate-800">DOKUMEN INVENTARIS HARDWARE</h2>
            <p className="text-xs text-amber-600 font-mono font-bold uppercase">{currentFloorName} - LAPORAN PERANGKAT</p>
            <p className="text-xs text-slate-500">Tanggal: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        {/* Inventory Summary Legend Grid */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">REKAPITULASI JUMLAH HARDWARE LANTAI 1</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(Object.keys(CATEGORY_CONFIG) as HardwareCategory[]).map((cat) => {
              const info = CATEGORY_CONFIG[cat];
              const count = categoryCounts[cat] || 0;
              return (
                <div key={cat} className="p-2.5 rounded border border-slate-300 bg-slate-50 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: info.color }} />
                    <span className="font-semibold text-slate-700">{info.label}</span>
                  </div>
                  <strong className="font-mono text-sm text-slate-900">{count}</strong>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Hardware List Table */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">RINCIAN ALOKASI HARDWARE PER RUANGAN</h3>
          <table className="w-full text-left text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-800 font-bold">
                <th className="p-2 border border-slate-300">Kode Pin</th>
                <th className="p-2 border border-slate-300">Nama Hardware</th>
                <th className="p-2 border border-slate-300">Kategori</th>
                <th className="p-2 border border-slate-300">Ruangan</th>
                <th className="p-2 border border-slate-300">IP Address</th>
                <th className="p-2 border border-slate-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {pins.map((p) => (
                <tr key={p.id} className="border-b border-slate-200">
                  <td className="p-2 border border-slate-300 font-mono font-bold text-slate-900">{p.code}</td>
                  <td className="p-2 border border-slate-300 font-medium">{p.name}</td>
                  <td className="p-2 border border-slate-300">{CATEGORY_CONFIG[p.category]?.label}</td>
                  <td className="p-2 border border-slate-300">{p.room}</td>
                  <td className="p-2 border border-slate-300 font-mono">{p.ipAddress || '-'}</td>
                  <td className="p-2 border border-slate-300 font-bold uppercase text-[10px]">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Official Signatures Block (Matching PDF Format) */}
        <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs border-t border-slate-300">
          <div>
            <p className="text-slate-500 mb-1">Kendari, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="font-bold text-slate-800 mb-12">IT Support</p>
            <p className="font-bold underline text-slate-900">Chadek Windy Septyawan</p>
            <p className="text-[10px] text-slate-500">NIP / ID IT-0982</p>
          </div>

          <div>
            <p className="text-slate-500 mb-1">&nbsp;</p>
            <p className="font-bold text-slate-800 mb-12">Penanggung Jawab SIMRS</p>
            <p className="font-bold underline text-slate-900">Andi Prawirawan</p>
            <p className="text-[10px] text-slate-500">PJ SIMRS & Infrastruktur</p>
          </div>

          <div>
            <p className="text-slate-500 mb-1">&nbsp;</p>
            <p className="font-bold text-slate-800 mb-12">Mengetahui, Direktur</p>
            <p className="font-bold underline text-slate-900">dr. Yulita Basir, MARS</p>
            <p className="text-[10px] text-slate-500">Direktur RS Hermina Kendari</p>
          </div>
        </div>

      </div>
    </div>
  );
};
