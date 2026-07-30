import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 5173;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Simulated ping endpoint for hardware verification
  app.post('/api/ping', (req, res) => {
    const { ip } = req.body;
    if (!ip) {
      return res.status(400).json({ error: 'IP address required' });
    }

    // Simulate network latency & status
    const isOnline = Math.random() > 0.08; // 92% uptime simulation
    const latency = isOnline ? Math.floor(Math.random() * 25) + 2 : 0;

    setTimeout(() => {
      res.json({
        ip,
        status: isOnline ? 'online' : 'offline',
        latencyMs: latency,
        lastChecked: new Date().toISOString(),
        packetLoss: isOnline ? 0 : 100
      });
    }, 400);
  });

  // Server-side Gemini AI Hardware Assistant endpoint
  app.post('/api/ai/suggest-specs', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: 'GEMINI_API_KEY environment variable is not configured.'
        });
      }

      const { deviceType, roomName, deviceCode, customNotes } = req.body;
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `Anda adalah Spesialis Infrastructure IT Rumah Sakit & Enterprise.
Berikan estimasi spesifikasi teknis lengkap yang realistis dan saran troubleshooting dalam bahasa Indonesia untuk perangkat hardware dengan detail berikut:
- Tipe/Kategori Perangkat: ${deviceType || 'PC Desktop'}
- Kode Perangkat: ${deviceCode || 'PC-01'}
- Lokasi/Ruangan: ${roomName || 'Ruang SIMRS'}
- Catatan Tambahan: ${customNotes || 'Perangkat standar rumah sakit'}

Kembalikan format JSON persis tanpa markdown codeblock seperti ini:
{
  "recommendedModel": "Merk & Tipe Perangkat (contoh: HP ProDesk 400 G7 SFF / Aruba AP-505 / Cisco Catalyst 2960)",
  "cpuRamStorage": "Spesifikasi Ringkas (contoh: Core i5-10500, 16GB RAM, 512GB NVMe SSD)",
  "operatingSystem": "Sistem Operasi (contoh: Windows 11 Pro Enterprise LTSC / Firmware v8.10)",
  "networkPort": "Rekomendasi Port Switch & Speed (contoh: Port Gigabit PoE+ VLAN 20 - Medis)",
  "recommendedVlan": "VLAN ID (contoh: VLAN 10 - Management / VLAN 20 - SIMRS)",
  "troubleshootingTips": [
    "Langkah periksa konektivitas 1",
    "Langkah periksa kabel & IP 2",
    "Langkah periksa konfigurasi port switch 3"
  ],
  "maintenanceCycleMonths": 6
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const responseText = response.text || '';
      // Clean possible markdown backticks
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      let parsed = {};
      try {
        parsed = JSON.parse(cleaned);
      } catch (e) {
        parsed = { rawText: responseText };
      }

      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error('Error generating AI specs:', error);
      res.status(500).json({ error: error.message || 'Gagal menghasilkan rekomendasi AI' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
