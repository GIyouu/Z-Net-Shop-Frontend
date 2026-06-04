# 🔌 Panduan Integrasi Frontend ↔ Backend

## 📖 Cara Baca Kode Frontend

Semua file yang perlu diubah untuk integrasi backend ditandai dengan komentar khusus:

| Tag | Arti | Action |
|-----|------|--------|
| `[DUMMY-MODE]` | Kode aktif sekarang (pakai data palsu) | **HAPUS/COMMENT** saat integrasi |
| `[API-MODE]` | Kode untuk connect ke backend | **UNCOMMENT** saat integrasi |
| `[TODO-BACKEND]` | Catatan khusus untuk backend dev | **BACA & SESUAIKAN** |

---

## 🚀 Cara Mengaktifkan Mode Backend

### Step 1: Edit `src/config.js`
```javascript
// UBAH DARI:
export const APP_MODE = 'dummy';

// MENJADI:
export const APP_MODE = 'api';