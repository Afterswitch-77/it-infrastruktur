import React, { useState } from 'react';
import { FloorItem } from '../types';
import { X, Layers, Plus, Upload, Image as ImageIcon } from 'lucide-react';

interface AddFloorModalProps {
  onClose: () => void;
  onAddFloor: (newFloor: FloorItem) => void;
  nextLevel: number;
}

export const AddFloorModal: React.FC<AddFloorModalProps> = ({
  onClose,
  onAddFloor,
  nextLevel,
}) => {
  const [name, setName] = useState(`Lantai ${nextLevel}`);
  const [level, setLevel] = useState<number>(nextLevel);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImageUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newFloor: FloorItem = {
      id: `floor-${Date.now()}`,
      name: name || `Lantai ${level}`,
      level,
      description: description || `Area Operasional ${name}`,
      buildingName: 'Rumah Sakit Hermina Kendari',
      imageUrl,
      scaleRatio: '1 : 200',
    };
    onAddFloor(newFloor);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0F1115] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#0D0F12]">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <Layers size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-amber-500">Opsi Tambah Lantai Baru</h3>
              <p className="text-xs text-slate-400">Tambahkan denah dan manajemen lantai perusahaan</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Nama Lantai
              </label>
              <input
                type="text"
                required
                placeholder="misal: Lantai 6"
                className="w-full px-3 py-2 rounded-xl bg-[#121418] border border-slate-800 text-sm focus:border-amber-500 outline-none font-semibold text-white"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Level / Urutan Lantai
              </label>
              <input
                type="number"
                min={1}
                max={20}
                required
                className="w-full px-3 py-2 rounded-xl bg-[#121418] border border-slate-800 text-sm focus:border-amber-500 outline-none font-mono font-bold text-white"
                value={level}
                onChange={(e) => setLevel(parseInt(e.target.value) || 1)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Deskripsi Ruangan / Zona
            </label>
            <textarea
              rows={2}
              placeholder="misal: Ruang Lab Khusus, VIP Suite, Ruang Dokter Spesialis"
              className="w-full px-3 py-2 rounded-xl bg-[#121418] border border-slate-800 text-sm focus:border-amber-500 outline-none text-slate-300"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Upload Gambar Denah Lantai Ini (Opsional)
            </label>
            
            <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-800 hover:border-amber-500/50 rounded-xl bg-[#121418] cursor-pointer transition text-center group">
              {imageUrl ? (
                <div className="space-y-2">
                  <img src={imageUrl} alt="Preview" className="h-28 object-contain mx-auto rounded border border-slate-700" />
                  <p className="text-[11px] text-amber-500 font-bold">Gambar Terpilih • Klik untuk ganti</p>
                </div>
              ) : (
                <div className="space-y-1.5 py-2">
                  <ImageIcon size={24} className="mx-auto text-slate-500 group-hover:text-amber-500 transition" />
                  <p className="text-xs text-slate-300 font-medium">Klik untuk upload denah PNG, JPG, atau SVG</p>
                  <p className="text-[10px] text-slate-500">Gunakan denah resolusi tinggi agar pining presisi</p>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold rounded-xl text-slate-400 hover:bg-slate-800 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-lg shadow-amber-500/20 transition"
            >
              <Plus size={16} /> Simpan Lantai Baru
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
